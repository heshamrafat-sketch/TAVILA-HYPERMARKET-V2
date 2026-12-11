// حالة طلب الشريك: العميل بيسأل بالرقم المرجعي + رقم الواتساب اللي كتبه،
// وبيرجع الحالة، والكود بس لو الطلب مقبول والكود لسه صالح ومستخدمش.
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

const normalizeWhatsapp = (raw: unknown): string | null => {
  const text = typeof raw === 'string' ? raw.trim().slice(0, 40).replace(/[\s\-()]/g, '') : '';
  if (!text) return null;
  const withPlus = text.startsWith('+') ? text : text.startsWith('00') ? `+${text.slice(2)}` : text;
  const digits = withPlus.replace(/^\+/, '');
  if (!/^\d{8,15}$/.test(digits)) return null;
  if (/^01\d{9}$/.test(digits)) return `20${digits.slice(1)}`;
  if (/^20\d{10}$/.test(digits)) return digits;
  if (/^[1-9]\d{7,14}$/.test(digits)) return digits;
  return null;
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

  // حدّان: 10 محاولات في الساعة لكل IP، و5 محاولات في الساعة لنفس الرقم
  // المرجعي. التاني بيحمي المرجع الواحد من التخمين من غير ما يعاقب شبكة
  // مشغّل واحد فيها كذا عميل حقيقي.
  const ip =
    (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() ||
    req.headers.get('x-real-ip') ||
    'unknown';
  const rawReference =
    typeof body.reference === 'string' ? body.reference.trim().toUpperCase() : '';
  const svcForLimit = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    { auth: { persistSession: false } }
  );
  const hourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();

  const { count: ipHits } = await svcForLimit
    .from('partner_status_hits')
    .select('id', { count: 'exact', head: true })
    .eq('ip', ip)
    .gte('created_at', hourAgo);

  const { count: refHits } = rawReference
    ? await svcForLimit
        .from('partner_status_hits')
        .select('id', { count: 'exact', head: true })
        .eq('reference', rawReference)
        .gte('created_at', hourAgo)
    : { count: 0 };

  // نفس الرد في الحالتين ونفس الرد لو المرجع مش موجود: مفيش أي تفريق.
  if ((ipHits ?? 0) >= 10 || (refHits ?? 0) >= 5) {
    return json(
      {
        error: 'too_many_requests',
        message:
          'محاولات كتير في وقت قصير. استنى ساعة وجرّب تاني، أو كلّمنا على واتساب وحدد معاك الطلب.'
      },
      429
    );
  }

  await svcForLimit.from('partner_status_hits').insert({ ip, reference: rawReference || null });
  if (Math.random() < 0.05) {
    await svcForLimit
      .from('partner_status_hits')
      .delete()
      .lt('created_at', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString());
  }

  const reference = typeof body.reference === 'string' ? body.reference.trim().toUpperCase() : '';
  const whatsapp = normalizeWhatsapp(body.whatsapp);
  if (!reference) return json({ error: 'missing_reference' }, 400);
  if (!whatsapp) return json({ error: 'bad_whatsapp' }, 400);

  const svc = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    { auth: { persistSession: false } }
  );

  const { data: request, error } = await svc
    .from('partner_requests')
    .select('id, reference, status, whatsapp, applicant_name, rejection_reason, decided_at, created_at')
    .eq('reference', reference)
    .maybeSingle();

  if (error) return json({ error: 'read_failed', detail: error.message }, 500);
  // رقم غلط أو مرجع غلط: نفس الرد، عشان محدش يجسّ المراجع.
  if (!request || request.whatsapp !== whatsapp) return json({ error: 'not_found' }, 404);

  const base = {
    reference: request.reference,
    status: request.status,
    applicant_name: request.applicant_name,
    whatsapp: request.whatsapp,
    created_at: request.created_at,
    decided_at: request.decided_at,
    rejection_reason: request.rejection_reason
  };

  if (request.status !== 'approved') return json({ ok: true, request: base });

  const { data: code } = await svc
    .from('partner_activation_codes')
    .select('code, used, used_at, expires_at')
    .eq('request_id', request.id)
    .maybeSingle();

  if (!code) {
    return json({ ok: true, request: base, code: null, code_state: 'missing' });
  }

  const expired = new Date(code.expires_at).getTime() < Date.now();
  const state = code.used ? 'used' : expired ? 'expired' : 'active';

  return json({
    ok: true,
    request: base,
    code: state === 'active' ? code.code : null,
    code_state: state,
    expires_at: code.expires_at
  });
});
