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


// سلّم المحاولات: ٣ محاولات في الدقيقة، وبعدها انتظار متصاعد — دقيقة،
// ٥ دقايق، ساعة، وبعدها تحويل لمراجعة الحساب. كل خطوة بتصفّر عدّاد المحاولات
// لكن السلّم بيفضل فاكر الخطوة، فاللي بيستنى ما بيرجعش للدقيقة تاني.
// السلّم بينزل درجة لوحده بعد ٢٤ ساعة من غير محاولات.
const LADDER_WAITS_SECONDS = [60, 300, 3600];
const LADDER_DECAY_MS = 24 * 60 * 60 * 1000;

type LadderState = {
  key: string;
  kind: string;
  step: number;
  attempts: number;
  window_started_at: string;
  blocked_until: string | null;
  last_attempt_at: string;
};

const waitLabel = (seconds: number): string => {
  if (seconds <= 90) return 'دقيقة';
  if (seconds <= 330) return '٥ دقايق';
  return 'ساعة';
};

/** بيرجّع إما سماح (مع تحديث العدّاد) أو منع برسالة عربية. */
const ladderCheck = async (
  svc: any,
  key: string,
  kind: string,
  subject: string | null,
  ip: string | null
): Promise<{ blocked: true; message: string; retryAfter: number } | { blocked: false }> => {
  const now = Date.now();
  const { data: row } = await svc
    .from('access_ladder')
    .select('key, kind, step, attempts, window_started_at, blocked_until, last_attempt_at')
    .eq('key', key)
    .maybeSingle();

  const state = row as LadderState | null;

  if (state) {
    if (state.blocked_until && new Date(state.blocked_until).getTime() > now) {
      const retryAfter = Math.ceil((new Date(state.blocked_until).getTime() - now) / 1000);
      return {
        blocked: true,
        retryAfter,
        message: `محاولات كتير. استنى ${waitLabel(retryAfter)} وجرّب تاني، أو كلّمنا على واتساب.`
      };
    }
  }

  // نافذة الدقيقة: لو عدّت، بنبدأ عدّاد جديد بنفس الخطوة
  let step = state?.step ?? 0;
  let attempts = state?.attempts ?? 0;
  const windowStart = state ? new Date(state.window_started_at).getTime() : now;
  const lastAttempt = state ? new Date(state.last_attempt_at).getTime() : now;

  // نزول درجة بعد ٢٤ ساعة هدوء
  if (state && now - lastAttempt > LADDER_DECAY_MS) {
    step = Math.max(0, step - 1);
    attempts = 0;
  }

  if (now - windowStart > 60_000) attempts = 0;

  attempts += 1;

  if (attempts > 3) {
    if (step >= LADDER_WAITS_SECONDS.length) {
      // آخر درجة: تحويل لمراجعة الحساب
      await svc.from('access_review_queue').insert({
        key,
        kind,
        subject,
        ip,
        note: 'تجاوز سلّم المحاولات — محتاج مراجعة'
      });
      await svc
        .from('access_ladder')
        .update({
          step,
          attempts: 0,
          window_started_at: new Date(now).toISOString(),
          last_attempt_at: new Date(now).toISOString(),
          updated_at: new Date(now).toISOString()
        })
        .eq('key', key);
      return {
        blocked: true,
        retryAfter: 3600,
        message: 'محاولات كتير على نفس الطلب. حوّلنا الحالة للمراجعة، وهنكلمك على واتساب.'
      };
    }

    const waitSeconds = LADDER_WAITS_SECONDS[step];
    const blockedUntil = new Date(now + waitSeconds * 1000).toISOString();
    const nextStep = step + 1;
    const payload = {
      key,
      kind,
      step: nextStep,
      attempts: 0,
      window_started_at: new Date(now).toISOString(),
      blocked_until: blockedUntil,
      last_attempt_at: new Date(now).toISOString(),
      updated_at: new Date(now).toISOString()
    };
    await svc.from('access_ladder').upsert(payload, { onConflict: 'key' });
    return {
      blocked: true,
      retryAfter: waitSeconds,
      message: `محاولات كتير. استنى ${waitLabel(waitSeconds)} وجرّب تاني، أو كلّمنا على واتساب.`
    };
  }

  await svc.from('access_ladder').upsert(
    {
      key,
      kind,
      step,
      attempts,
      window_started_at: state && now - windowStart <= 60_000 ? state.window_started_at : new Date(now).toISOString(),
      blocked_until: null,
      last_attempt_at: new Date(now).toISOString(),
      updated_at: new Date(now).toISOString()
    },
    { onConflict: 'key' }
  );

  return { blocked: false };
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

  const ip =
    (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() ||
    req.headers.get('x-real-ip') ||
    'unknown';
  const rawReference =
    typeof body.reference === 'string' ? body.reference.trim().toUpperCase() : '';

  const svc = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    { auth: { persistSession: false } }
  );

  // سلّم على الرقم المرجعي نفسه، وسلّم تاني على الـIP (كذا عميل بيشتركوا في IP).
  const refLadder = await ladderCheck(svc, `status:ref:${rawReference || 'none'}`, 'status', rawReference || null, ip);
  if (refLadder.blocked) {
    return new Response(
      JSON.stringify({ error: 'too_many_requests', message: refLadder.message }),
      { status: 429, headers: { ...CORS, 'Content-Type': 'application/json', 'Retry-After': String(refLadder.retryAfter) } }
    );
  }
  const ipLadder = await ladderCheck(svc, `status:ip:${ip}`, 'status_ip', null, ip);
  if (ipLadder.blocked) {
    return new Response(
      JSON.stringify({ error: 'too_many_requests', message: ipLadder.message }),
      { status: 429, headers: { ...CORS, 'Content-Type': 'application/json', 'Retry-After': String(ipLadder.retryAfter) } }
    );
  }

  const reference = typeof body.reference === 'string' ? body.reference.trim().toUpperCase() : '';
  const whatsapp = normalizeWhatsapp(body.whatsapp);
  if (!reference) return json({ error: 'missing_reference' }, 400);
  if (!whatsapp) return json({ error: 'bad_whatsapp' }, 400);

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
