// الموافقة على طلب شريك وإصدار كود التفعيل — على السيرفر بس.
// مفيش أي مسار من المتصفح بيصدر كود: الموافقة نفسها هي اللي بتصدر الكود،
// واللي بيوافق لازم يكون مدير عام نشط (staff_profiles.role = 'GM').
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

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const CODE_TTL_DAYS = 30;

const randomBlock = (length: number): string => {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  let out = '';
  for (const byte of bytes) out += CODE_ALPHABET[byte % CODE_ALPHABET.length];
  return out;
};

const makeCode = (): string => `TVL-${randomBlock(4)}-${randomBlock(4)}`;

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json({ error: 'method' }, 405);

  const jwt = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '');
  if (!jwt) return json({ error: 'no_auth' }, 401);

  const svc = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    { auth: { persistSession: false } }
  );

  const { data: who, error: whoErr } = await svc.auth.getUser(jwt);
  if (whoErr || !who?.user) return json({ error: 'no_auth' }, 401);

  const { data: profile } = await svc
    .from('staff_profiles')
    .select('role, active')
    .eq('user_id', who.user.id)
    .maybeSingle();

  if (!profile || profile.role !== 'GM' || profile.active !== true) {
    return json({ error: 'not_allowed' }, 403);
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return json({ error: 'bad_json' }, 400);
  }

  const reference = typeof body.reference === 'string' ? body.reference.trim() : '';
  const decision = String(body.decision ?? '');
  if (!reference) return json({ error: 'missing_reference' }, 400);
  if (decision !== 'approve' && decision !== 'reject') {
    return json({ error: 'bad_decision' }, 400);
  }

  const { data: request, error: requestErr } = await svc
    .from('partner_requests')
    .select('id, reference, status, whatsapp, applicant_name')
    .eq('reference', reference)
    .maybeSingle();

  if (requestErr) return json({ error: 'read_failed', detail: requestErr.message }, 500);
  if (!request) return json({ error: 'not_found' }, 404);
  if (request.status !== 'pending') {
    return json({ error: 'already_decided', status: request.status }, 409);
  }

  const now = new Date().toISOString();

  if (decision === 'reject') {
    const reason =
      typeof body.reason === 'string' ? body.reason.trim().slice(0, 500) : '';
    const { error } = await svc
      .from('partner_requests')
      .update({
        status: 'rejected',
        decided_by: who.user.id,
        decided_at: now,
        rejection_reason: reason || null
      })
      .eq('id', request.id);
    if (error) return json({ error: 'save_failed', detail: error.message }, 500);
    return json({ ok: true, reference: request.reference, status: 'rejected' });
  }

  // الموافقة = إصدار الكود. مفيش كود قبل كده ومفيش كود من المتصفح.
  const expiresAt = new Date(Date.now() + CODE_TTL_DAYS * 24 * 60 * 60 * 1000).toISOString();

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const code = makeCode();
    const { data: inserted, error: codeErr } = await svc
      .from('partner_activation_codes')
      .insert({
        code,
        request_id: request.id,
        expires_at: expiresAt
      })
      .select('code, expires_at')
      .single();

    if (codeErr) {
      if (/duplicate key|unique/i.test(codeErr.message)) continue;
      return json({ error: 'code_failed', detail: codeErr.message }, 500);
    }

    const { error: approveErr } = await svc
      .from('partner_requests')
      .update({ status: 'approved', decided_by: who.user.id, decided_at: now })
      .eq('id', request.id);

    if (approveErr) return json({ error: 'save_failed', detail: approveErr.message }, 500);

    return json({
      ok: true,
      reference: request.reference,
      status: 'approved',
      code: inserted.code,
      expires_at: inserted.expires_at
    });
  }

  return json({ error: 'code_failed' }, 500);
});
