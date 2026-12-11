// طلب فني: العميل بيطلب مهنة (سباك، كهربائي، …) من المتجر، والطلب بيتسجل على
// السيرفر برقم مرجعي. مفيش كتابة من المتصفح على الجدول: الجدول مقفول للطاقم بس،
// والدالة دي هي الباب الوحيد، وبحد أقصى 5 طلبات في الساعة لكل IP.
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

// نفس قايمة المهن اللي في الواجهة (src/lib/homeServiceTrades.ts). أي مهنة
// مش في القايمة بترجع خطأ، عشان الجدول ما يتلوثش بأي نص.
const TRADES = [
  'electrician',
  'plumber',
  'carpenter',
  'hvac',
  'aluminium',
  'painter',
  'tiling',
  'moving',
  'pest_control',
  'cleaning'
];

const normalizeMobile = (raw: unknown): string | null => {
  const text = clean(raw, 40).replace(/[\s\-()]/g, '');
  if (!text) return null;
  const digits = text.startsWith('+') ? text.slice(1) : text.startsWith('00') ? text.slice(2) : text;
  if (!/^\d{8,15}$/.test(digits)) return null;
  if (/^01\d{9}$/.test(digits)) return `+20${digits.slice(1)}`;
  if (/^20\d{10}$/.test(digits)) return `+${digits}`;
  if (/^[1-9]\d{7,14}$/.test(digits)) return `+${digits}`;
  return null;
};

const makeReference = (): string => {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let tail = '';
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  for (const byte of bytes) tail += alphabet[byte % alphabet.length];
  return `SRV-${tail}`;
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

  const svc = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    { auth: { persistSession: false } }
  );

  // حد أقصى 5 طلبات في الساعة لكل IP.
  const ip =
    (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() ||
    req.headers.get('x-real-ip') ||
    'unknown';
  const hourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
  const { count: recent } = await svc
    .from('service_request_hits')
    .select('id', { count: 'exact', head: true })
    .eq('ip', ip)
    .gte('created_at', hourAgo);

  if ((recent ?? 0) >= 5) {
    return json(
      {
        error: 'too_many_requests',
        message: 'وصلنا منك طلبات كتير في وقت قصير. استنى شوية وجرّب تاني.'
      },
      429
    );
  }
  await svc.from('service_request_hits').insert({ ip });

  const trade = clean(body.trade, 40);
  const customerName = clean(body.customer_name, 120);
  const mobile = normalizeMobile(body.mobile);
  const address = clean(body.address, 300);
  // المحافظة: من الطلب لو موجودة ومفعّلة، وإلا من نص العنوان، وإلا (لو فيه
  // محافظة واحدة شغالة بس) نستخدمها. مفيش افتراض ثابت لبورسعيد.
  const requestedGov = clean(body.governorate_id, 80);
  let governorateId: string | null = null;
  const { data: activeGovs } = await svc
    .from('governorates')
    .select('id, name')
    .eq('active', true);
  const govList = (activeGovs ?? []) as { id: string; name: string }[];
  if (requestedGov && govList.some((gov) => gov.id === requestedGov)) {
    governorateId = requestedGov;
  }
  const preferredTime = clean(body.preferred_time, 120) || null;
  const notes = clean(body.notes, 1000) || null;

  if (!TRADES.includes(trade)) return json({ error: 'bad_trade' }, 400);
  if (customerName.length < 3) return json({ error: 'bad_name' }, 400);
  if (!mobile) return json({ error: 'bad_mobile' }, 400);
  if (address.length < 5) return json({ error: 'bad_address' }, 400);

  if (!governorateId) {
    const byName = govList.find((gov) => address.includes(gov.name));
    if (byName) governorateId = byName.id;
    else if (govList.length === 1) governorateId = govList[0].id;
  }
  if (!governorateId) return json({ error: 'bad_governorate' }, 400);

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const ref = makeReference();
    const { data, error } = await svc
      .from('service_requests')
      .insert({
        ref,
        trade,
        customer_name: customerName,
        mobile,
        address,
        governorate_id: governorateId,
        preferred_time: preferredTime,
        notes,
        status: 'new'
      })
      .select('ref, status, trade, created_at')
      .single();

    if (!error && data) return json({ ok: true, request: data });
    if (error && !/duplicate key|unique/i.test(error.message)) {
      return json({ error: 'save_failed', detail: error.message }, 500);
    }
  }

  return json({ error: 'reference_failed' }, 500);
});
