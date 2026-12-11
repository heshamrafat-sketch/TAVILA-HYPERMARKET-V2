// طلب انضمام شريك: بيتعمل على السيرفر بس، وبيرجّع رقم مرجعي.
// المتصفح بيبعت البيانات ومش بيعمل ولا بيعرف أكواد تفعيل — الكود بيتصدر من
// دالة تانية بعد موافقة الإدارة على الطلب ده بالذات.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS'
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS, 'Content-Type': 'application/json' }
  });

const clean = (value: unknown, max = 200): string =>
  typeof value === 'string' ? value.trim().slice(0, max) : '';

/**
 * رقم واتساب دولي: بنشيل المسافات والشرطات والأقواس، وبنقبل:
 * - مصري محلي 01xxxxxxxxx → 201xxxxxxxxx
 * - أي رقم دولي مكتوب بكوده (+971..., 966..., إلخ)
 * بيرجّع الرقم بصيغة دولية من غير +، أو null لو مش رقم سليم.
 */
export const normalizeWhatsapp = (raw: unknown): string | null => {
  const text = clean(raw, 40).replace(/[\s\-()]/g, '');
  if (!text) return null;
  const withPlus = text.startsWith('+') ? text : text.startsWith('00') ? `+${text.slice(2)}` : text;
  const digits = withPlus.replace(/^\+/, '');

  if (!/^\d{8,15}$/.test(digits)) return null;

  // مصري محلي: 01 + 9 أرقام
  if (/^01\d{9}$/.test(digits)) return `20${digits.slice(1)}`;
  // مصري بالكود من غير +
  if (/^20\d{10}$/.test(digits)) return digits;
  // دولي: لازم يبدأ بكود دولة (مش صفر) وطوله معقول
  if (/^[1-9]\d{7,14}$/.test(digits)) return digits;
  return null;
};

const makeReference = (): string => {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let tail = '';
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  for (const byte of bytes) tail += alphabet[byte % alphabet.length];
  return `TVL-${tail}`;
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json({ error: 'method' }, 405);

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return json({ error: 'bad_json' }, 400);
  }

  // حد أقصى 3 طلبات في الساعة لكل IP: الطلبات العامة ما تبقاش باب لإغراق
  // طابور الإدارة ودفن طلب حقيقي.
  const ip =
    (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() ||
    req.headers.get('x-real-ip') ||
    'unknown';
  const svcForLimit = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    { auth: { persistSession: false } }
  );
  const hourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
  const { count: recent } = await svcForLimit
    .from('partner_request_hits')
    .select('id', { count: 'exact', head: true })
    .eq('ip', ip)
    .gte('created_at', hourAgo);

  if ((recent ?? 0) >= 3) {
    return json(
      {
        error: 'too_many_requests',
        message: 'وصلنا منك طلبات كتير في وقت قصير. استنى ساعة وجرّب تاني، أو كلّمنا على واتساب.'
      },
      429
    );
  }
  await svcForLimit.from('partner_request_hits').insert({ ip });

  const name = clean(body.applicant_name, 120);
  const phone = clean(body.phone, 40);
  const whatsappRaw = body.whatsapp ?? body.phone;
  const whatsapp = normalizeWhatsapp(whatsappRaw);

  if (!name) return json({ error: 'missing_name' }, 400);
  if (!whatsapp) return json({ error: 'bad_whatsapp' }, 400);

  const svc = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    { auth: { persistSession: false } }
  );

  // رقم مرجعي فريد — بنحاول كذا مرة لو حصل تصادم
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const reference = makeReference();
    const { data, error } = await svc
      .from('partner_requests')
      .insert({
        reference,
        applicant_name: name,
        business_name: clean(body.business_name, 160) || null,
        trade: clean(body.trade, 120) || null,
        governorate: clean(body.governorate, 80) || null,
        phone,
        whatsapp,
        email: clean(body.email, 160) || null,
        notes: clean(body.notes, 1000) || null,
        status: 'pending'
      })
      .select('reference, status, created_at, whatsapp')
      .single();

    if (!error && data) return json({ ok: true, request: data });
    if (error && !/duplicate key|unique/i.test(error.message)) {
      return json({ error: 'save_failed', detail: error.message }, 500);
    }
  }

  return json({ error: 'reference_failed' }, 500);
});
