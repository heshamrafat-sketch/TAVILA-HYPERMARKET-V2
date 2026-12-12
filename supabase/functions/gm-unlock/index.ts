// gm-unlock: التحقق من كود المدير العام على السيرفر.
// مفيش أي كود بيتخزن أو بيتقارن في المتصفح. البصمة بس هي اللي بتتخزن،
// والجدول مقفول بالكامل (RLS مفعّل ومفيش أي policy) فالوصول بمفتاح الخدمة فقط.
// من غير أي مكتبات خارجية: fetch مباشر على Auth و REST عشان الدالة تقوم من غير مشاكل.

const OWNER_EMAILS = ['hesham.rafat@gmail.com'];
const PBKDF2_ITERATIONS = 210000;
const TOKEN_TTL_SECONDS = 30 * 60;
// حد المحاولات: ٥ محاولات غلط في ١٥ دقيقة → قفل ١٠ دقايق لنفس المصدر.
// القفل بالـIP وبالحساب لو موجود، عشان سكربت ما يفضلش يخمّن.
// سلّم المحاولات (نفس سلّم نقطة حالة الطلب): ٣ محاولات في الدقيقة، وبعدها
// انتظار متصاعد دقيقة → ٥ دقايق → ساعة → تحويل لمراجعة الحساب.
const LADDER_WAITS_SECONDS = [60, 300, 3600];
const ATTEMPT_WINDOW_MS = 60 * 1000;
const LADDER_DECAY_MS = 24 * 60 * 60 * 1000;

const enc = new TextEncoder();

// عنوان الموقع العام: من متغير بيئة واحد، عشان تغيير الدومين ما يحتاجش
// تعديل كود. الافتراضي هو دومين الإنتاج الحالي.
const SITE_URL = (Deno.env.get('PUBLIC_SITE_URL') || 'https://tavila-hypermarket-v2.vercel.app').replace(/\/$/, '');

const toHex = (buf: Uint8Array) =>
  [...buf].map((b) => b.toString(16).padStart(2, '0')).join('');

const fromHex = (hex: string) => {
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i += 1) {
    out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
};

async function derive(secret: string, salt: Uint8Array) {
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations: PBKDF2_ITERATIONS, hash: 'SHA-256' },
    key,
    256
  );
  return toHex(new Uint8Array(bits));
}

async function makeHash(secret: string) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const hash = await derive(secret, salt);
  return `pbkdf2$${PBKDF2_ITERATIONS}$${toHex(salt)}$${hash}`;
}

async function verifyHash(secret: string, stored: string) {
  const parts = stored.split('$');
  if (parts.length !== 4 || parts[0] !== 'pbkdf2') return false;
  const salt = fromHex(parts[2]);
  const expected = parts[3];
  const actual = await derive(secret, salt);
  if (actual.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < actual.length; i += 1) {
    diff |= actual.charCodeAt(i) ^ expected.charCodeAt(i);
  }
  return diff === 0;
}

async function signToken(secret: string, version: number) {
  const exp = Math.floor(Date.now() / 1000) + TOKEN_TTL_SECONDS;
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign(
    'HMAC',
    key,
    enc.encode(`gm:${exp}:${version}`)
  );
  return {
    token: `${exp}.${version}.${toHex(new Uint8Array(sig))}`,
    expiresAt: exp,
  };
}

// الصفحة بتنده الدالة من المتصفح، فلازم ترويسات CORS على كل رد (ومن غيرها
// المتصفح بيرفض قراءة الرد حتى لو الدالة ردت صح).
const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};


// نفس مسار إيميلات الأكواد: SMTP مباشر على جيميل من غير مكتبات.
async function sendMail(to: string, link: string, loginCode?: string) {
  const user = Deno.env.get('GMAIL_USER')!;
  const pass = Deno.env.get('GMAIL_APP_PASS')!;
  const conn = await Deno.connectTls({ hostname: 'smtp.gmail.com', port: 465 });
  const reader = conn.readable.getReader();
  const writer = conn.writable.getWriter();
  const dec = new TextDecoder();
  let buf = '';
  const readLine = async (): Promise<string> => {
    while (!buf.includes('\n')) {
      const { value, done } = await reader.read();
      if (done) break;
      buf += dec.decode(value, { stream: true });
    }
    const i = buf.indexOf('\n');
    const line = buf.slice(0, i + 1);
    buf = buf.slice(i + 1);
    return line.trimEnd();
  };
  const expect = async (codes: string[]) => {
    let line = await readLine();
    while (/^\d{3}-/.test(line)) line = await readLine();
    const code3 = line.slice(0, 3);
    if (!codes.includes(code3)) throw new Error(`smtp ${code3}`);
    return line;
  };
  const send = async (line: string) => {
    await writer.write(enc.encode(line + '\r\n'));
  };
  await expect(['220']);
  await send('EHLO tavila'); await expect(['250']);
  await send('AUTH LOGIN'); await expect(['334']);
  await send(btoa(user)); await expect(['334']);
  await send(btoa(pass)); await expect(['235']);
  await send(`MAIL FROM:<${user}>`); await expect(['250']);
  await send(`RCPT TO:<${to}>`); await expect(['250', '251']);
  await send('DATA'); await expect(['354']);
  const subject = loginCode
    ? `=?UTF-8?B?${btoa(unescape(encodeURIComponent('كود الدخول — تافيلا')))}?=`
    : `=?UTF-8?B?${btoa(unescape(encodeURIComponent('لينك تعيين كود المدير العام — تافيلا')))}?=`;
  if (loginCode) {
    const codeHtml =
      `<div dir="rtl" style="font-family:Tahoma,Arial,sans-serif;background:#fffaf6;padding:24px;text-align:right">` +
      `<div style="max-width:520px;margin:0 auto;background:#fff;border:1px solid #f1e5dc;border-radius:16px;overflow:hidden">` +
      `<div style="background:#14532d;color:#fff;padding:18px 22px"><div style="font-size:20px;font-weight:800">تافيلا</div>` +
      `<div style="font-size:12px;color:#dcfce7">كود الدخول للوحة المدير</div></div>` +
      `<div style="padding:22px"><p style="font-size:14px;line-height:1.8;margin:0 0 14px">الكود بتاعك:</p>` +
      `<p style="text-align:center;margin:18px 0;font-size:30px;letter-spacing:6px;font-weight:900;color:#14532d;direction:ltr">${loginCode}</p>` +
      `<p style="font-size:13px;color:#555;margin:0">صلاحيته ١٠ دقايق، وبيتستخدم مرة واحدة. لو مش انت اللي طلبت الكود، اتجاهله.</p></div>` +
      `<div style="background:#fffaf6;border-top:1px solid #f1e5dc;padding:12px 22px;font-size:11px;color:#777">تافيلا — رسالة آلية، مش محتاجة رد.</div>` +
      `</div></div>`;
    const codeMsg = `From: TAVILA <${user}>\r\nTo: <${to}>\r\nSubject: ${subject}\r\nMIME-Version: 1.0\r\nContent-Type: text/html; charset=UTF-8\r\n\r\n${codeHtml}\r\n.\r\n`;
    await writer.write(enc.encode(codeMsg));
    await expect(['250']);
    await send('QUIT');
    try { await writer.close(); await conn.close(); } catch { /* مقفول */ }
    return;
  }
  const html =
    `<div dir="rtl" style="font-family:Tahoma,Arial,sans-serif;background:#fffaf6;padding:24px;text-align:right">` +
    `<div style="max-width:520px;margin:0 auto;background:#fff;border:1px solid #f1e5dc;border-radius:16px;overflow:hidden">` +
    `<div style="background:#14532d;color:#fff;padding:18px 22px"><div style="font-size:20px;font-weight:800">تافيلا</div>` +
    `<div style="font-size:12px;color:#dcfce7">تعيين كود المدير العام</div></div>` +
    `<div style="padding:22px"><p style="font-size:14px;line-height:1.8;margin:0 0 14px">اطلب منك لينك لتعيين كود المدير العام. اللينك بيستخدم مرة واحدة وبينتهي بعد ٢٤ ساعة:</p>` +
    `<p style="text-align:center;margin:18px 0"><a href="${link}" style="background:#14532d;color:#fff;text-decoration:none;padding:12px 20px;border-radius:10px;font-size:14px;font-weight:800;display:inline-block">تعيين الكود</a></p>` +
    `<p style="font-size:12px;color:#555;margin:0;direction:ltr;word-break:break-all">${link}</p>` +
    `<p style="font-size:13px;color:#555;margin:16px 0 0">لو مش انت اللي طلبت اللينك، اتجاهل الرسالة — ومش هيحصل حاجة.</p></div>` +
    `<div style="background:#fffaf6;border-top:1px solid #f1e5dc;padding:12px 22px;font-size:11px;color:#777">تافيلا — رسالة آلية، مش محتاجة رد.</div>` +
    `</div></div>`;
  const msg = `From: TAVILA <${user}>\r\nTo: <${to}>\r\nSubject: ${subject}\r\nMIME-Version: 1.0\r\nContent-Type: text/html; charset=UTF-8\r\n\r\n${html}\r\n.\r\n`;
  await writer.write(enc.encode(msg));
  await expect(['250']);
  await send('QUIT');
  try { await writer.close(); await conn.close(); } catch { /* مقفول */ }
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS_HEADERS, 'content-type': 'application/json' },
  });

// التحقق من توكن المدير الموقّع (بيطلع بعد فتح الصفحة بالكود).
async function verifyToken(
  secret: string,
  token: string
): Promise<{ ok: boolean; version: number }> {
  const parts = token.split('.');
  if (parts.length !== 3) return { ok: false, version: 0 };
  const [expStr, verStr, sigHex] = parts;
  const exp = Number(expStr);
  const version = Number(verStr);
  if (!Number.isFinite(exp) || exp * 1000 < Date.now()) {
    return { ok: false, version };
  }
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign(
    'HMAC',
    key,
    enc.encode(`gm:${exp}:${version}`)
  );
  return { ok: toHex(new Uint8Array(sig)) === sigHex, version };
}


// ---------- روابط الإسناد ----------
const CODE_TTL_MINUTES = 10;
const SESSION_TTL_HOURS = { partner: 1, admin: 168 } as const;

const newToken = (bytes = 24) =>
  toHex(crypto.getRandomValues(new Uint8Array(bytes)));

const sha256Hex = async (value: string) => {
  const digest = await crypto.subtle.digest('SHA-256', enc.encode(value));
  return toHex(new Uint8Array(digest));
};

const logActivity = async (
  url: string,
  serviceKey: string,
  row: Record<string, unknown>
) => {
  await fetch(`${url}/rest/v1/access_activity`, {
    method: 'POST',
    headers: {
      apikey: serviceKey,
      Authorization: `Bearer ${serviceKey}`,
      'content-type': 'application/json',
      Prefer: 'return=minimal',
    },
    body: JSON.stringify(row),
  });
};

// حد أقصى 5 إشعارات دخول في الساعة: حتى لو حصلت دخولات كتير، البريد
// مايتغرقش ويتقفل ويقفل معاه أكواد الطاقم.
const OWNER_MAIL_KEY = 'mail:gm-notify';
const OWNER_MAIL_PER_HOUR = 5;

const canSendOwnerMail = async (url: string, serviceKey: string): Promise<boolean> => {
  const headers = { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` };
  const readRes = await fetch(
    `${url}/rest/v1/access_ladder?key=eq.${encodeURIComponent(OWNER_MAIL_KEY)}&select=attempts,window_started_at`,
    { headers }
  );
  const rows = readRes.ok ? await readRes.json() : [];
  const row = Array.isArray(rows) ? rows[0] : null;
  const now = Date.now();
  const windowStart = row?.window_started_at ? new Date(row.window_started_at).getTime() : 0;
  const fresh = windowStart && now - windowStart < 60 * 60 * 1000;
  const attempts = fresh ? row?.attempts || 0 : 0;
  if (attempts >= OWNER_MAIL_PER_HOUR) return false;
  await fetch(`${url}/rest/v1/access_ladder?on_conflict=key`, {
    method: 'POST',
    headers: { ...headers, 'content-type': 'application/json', Prefer: 'resolution=merge-duplicates' },
    body: JSON.stringify({
      key: OWNER_MAIL_KEY,
      kind: 'mail_cap',
      attempts: attempts + 1,
      window_started_at: fresh ? new Date(windowStart).toISOString() : new Date(now).toISOString(),
      last_attempt_at: new Date(now).toISOString(),
      updated_at: new Date(now).toISOString()
    })
  });
  return true;
};

const notifyOwner = async (
  url: string,
  serviceKey: string,
  line: string
) => {
  try {
    const listRes = await fetch(`${url}/auth/v1/admin/users?per_page=200`, {
      headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` },
    });
    const list = listRes.ok ? await listRes.json() : { users: [] };
    const owner = (list?.users || []).find((u: { email?: string }) =>
      OWNER_EMAILS.includes((u?.email || '').toLowerCase())
    );
    if (!owner?.email) return;
    await sendTextMail(owner.email, 'حركة دخول على صفحة المدير', line);
  } catch {
    /* الإيميل مش حرج */
  }
};

async function sendTextMail(to: string, subject: string, body: string) {
  const user = Deno.env.get('GMAIL_USER')!;
  const pass = Deno.env.get('GMAIL_APP_PASS')!;
  const conn = await Deno.connectTls({ hostname: 'smtp.gmail.com', port: 465 });
  const reader = conn.readable.getReader();
  const writer = conn.writable.getWriter();
  const dec = new TextDecoder();
  let buf = '';
  const readLine = async (): Promise<string> => {
    while (!buf.includes('\n')) {
      const { value, done } = await reader.read();
      if (done) break;
      buf += dec.decode(value, { stream: true });
    }
    const i = buf.indexOf('\n');
    const line = buf.slice(0, i + 1);
    buf = buf.slice(i + 1);
    return line.trimEnd();
  };
  const expect = async (codes: string[]) => {
    let line = await readLine();
    while (/^\d{3}-/.test(line)) line = await readLine();
    const code3 = line.slice(0, 3);
    if (!codes.includes(code3)) throw new Error(`smtp ${code3}`);
  };
  const send = async (line: string) => {
    await writer.write(enc.encode(line + '\r\n'));
  };
  await expect(['220']);
  await send('EHLO tavila'); await expect(['250']);
  await send('AUTH LOGIN'); await expect(['334']);
  await send(btoa(user)); await expect(['334']);
  await send(btoa(pass)); await expect(['235']);
  await send(`MAIL FROM:<${user}>`); await expect(['250']);
  await send(`RCPT TO:<${to}>`); await expect(['250', '251']);
  await send('DATA'); await expect(['354']);
  const subjectEnc = `=?UTF-8?B?${btoa(unescape(encodeURIComponent(subject)))}?=`;
  const html = `<div dir="rtl" style="font-family:Tahoma,Arial,sans-serif;line-height:1.9;font-size:14px">${body}</div>`;
  const msg = `From: TAVILA <${user}>\r\nTo: <${to}>\r\nSubject: ${subjectEnc}\r\nMIME-Version: 1.0\r\nContent-Type: text/html; charset=UTF-8\r\n\r\n${html}\r\n.\r\n`;
  await writer.write(enc.encode(msg));
  await expect(['250']);
  await send('QUIT');
  try { await writer.close(); await conn.close(); } catch { /* مقفول */ }
}

// علامة الاختبار: الهيدر لازم يطابق سر في إعدادات الدالة، فمحدش يقدر
// يسكّت التنبيهات بمفتاح في الـbody. الاختبار بيتسجل في السجل بعلامة،
// ومابيتبعتش عنه إيميل.
const isTestRequest = (req: Request): boolean => {
  const marker = Deno.env.get('TEST_MARKER');
  return Boolean(marker) && req.headers.get('x-tavila-test') === marker;
};

const clientIp = (req: Request): string => {
  const forwarded = req.headers.get('x-forwarded-for') || '';
  const first = forwarded.split(',')[0].trim();
  return first || req.headers.get('x-real-ip') || 'unknown';
};

const lockKeyFor = (req: Request, subject: string): string => {
  const ip = clientIp(req);
  return subject ? `${ip}|${subject}` : `${ip}|anon`;
};

const ladderKeyFor = (key: string) => `gm:${key}`;

const waitLabel = (seconds: number): string => {
  if (seconds <= 90) return 'دقيقة';
  if (seconds <= 330) return '٥ دقايق';
  return 'ساعة';
};

const isLocked = async (url: string, key: string, serviceKey: string) => {
  const res = await fetch(
    `${url}/rest/v1/access_ladder?key=eq.${encodeURIComponent(ladderKeyFor(key))}&select=blocked_until`,
    { headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` } }
  );
  if (!res.ok) return { locked: false, retryAfter: 0, message: '' };
  const rows = await res.json();
  const row = Array.isArray(rows) ? rows[0] : null;
  if (!row?.blocked_until) return { locked: false, retryAfter: 0, message: '' };
  const until = new Date(row.blocked_until).getTime();
  const now = Date.now();
  if (until <= now) return { locked: false, retryAfter: 0, message: '' };
  const retryAfter = Math.ceil((until - now) / 1000);
  return {
    locked: true,
    retryAfter,
    message: `محاولات كتير. استنى ${waitLabel(retryAfter)} وجرّب تاني.`
  };
};

const recordFailure = async (
  url: string,
  key: string,
  serviceKey: string
): Promise<{ retryAfter: number; message: string; review: boolean }> => {
  const ladderKey = ladderKeyFor(key);
  const headers = { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` };
  const readRes = await fetch(
    `${url}/rest/v1/access_ladder?key=eq.${encodeURIComponent(ladderKey)}&select=step,attempts,window_started_at,last_attempt_at`,
    { headers }
  );
  const rows = readRes.ok ? await readRes.json() : [];
  const row = Array.isArray(rows) ? rows[0] : null;

  const now = Date.now();
  let step = row?.step || 0;
  let attempts = row?.attempts || 0;
  const windowStart = row?.window_started_at ? new Date(row.window_started_at).getTime() : now;
  const lastAttempt = row?.last_attempt_at ? new Date(row.last_attempt_at).getTime() : now;

  if (row && now - lastAttempt > LADDER_DECAY_MS) {
    step = Math.max(0, step - 1);
    attempts = 0;
  }
  if (now - windowStart > ATTEMPT_WINDOW_MS) attempts = 0;
  attempts += 1;

  const write = (payload: Record<string, unknown>) =>
    fetch(`${url}/rest/v1/access_ladder?on_conflict=key`, {
      method: 'POST',
      headers: { ...headers, 'content-type': 'application/json', Prefer: 'resolution=merge-duplicates' },
      body: JSON.stringify({ key: ladderKey, kind: 'gm_pin', updated_at: new Date(now).toISOString(), ...payload })
    });

  if (attempts > 3) {
    if (step >= LADDER_WAITS_SECONDS.length) {
      await fetch(`${url}/rest/v1/access_review_queue`, {
        method: 'POST',
        headers: { ...headers, 'content-type': 'application/json' },
        body: JSON.stringify({
          key: ladderKey,
          kind: 'gm_pin',
          subject: key,
          note: 'تجاوز سلّم محاولات كود المدير — محتاج مراجعة'
        })
      });
      await write({ step, attempts: 0, window_started_at: new Date(now).toISOString(), last_attempt_at: new Date(now).toISOString() });
      return {
        retryAfter: 3600,
        message: 'محاولات كتير على كود المدير. حوّلنا الحالة للمراجعة، وحد من الإدارة هيتواصل معاك.',
        review: true
      };
    }
    const waitSeconds = LADDER_WAITS_SECONDS[step];
    await write({
      step: step + 1,
      attempts: 0,
      window_started_at: new Date(now).toISOString(),
      blocked_until: new Date(now + waitSeconds * 1000).toISOString(),
      last_attempt_at: new Date(now).toISOString()
    });
    return {
      retryAfter: waitSeconds,
      message: `محاولات كتير. استنى ${waitLabel(waitSeconds)} وجرّب تاني.`,
      review: false
    };
  }

  await write({
    step,
    attempts,
    window_started_at: row && now - windowStart <= ATTEMPT_WINDOW_MS ? row.window_started_at : new Date(now).toISOString(),
    blocked_until: null,
    last_attempt_at: new Date(now).toISOString()
  });
  return { retryAfter: 0, message: '', review: false };
};

const clearFailures = async (url: string, key: string, serviceKey: string) => {
  // نجاح حقيقي بيصفّر السلّم: المدير اللي دخل صح مش متعاقب على غلطة قديمة.
  await fetch(
    `${url}/rest/v1/access_ladder?key=eq.${encodeURIComponent(ladderKeyFor(key))}`,
    { method: 'DELETE', headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` } }
  );
  await fetch(
    `${url}/rest/v1/gm_unlock_attempts?key=eq.${encodeURIComponent(key)}`,
    {
      method: 'DELETE',
      headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` },
    }
  );
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: CORS_HEADERS });
  }
  if (req.method !== 'POST') return json({ error: 'method_not_allowed' }, 405);

  const url = Deno.env.get('SUPABASE_URL')!;
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
  const auth = req.headers.get('Authorization') || '';
  const jwt = auth.replace(/^Bearer\s+/i, '');
  if (!jwt) return json({ error: 'unauthorized' }, 401);

  let payload: {
    action?: string;
    pin?: string;
    googleCode?: string;
    token?: string;
    commissionPercent?: number;
    linkRole?: string;
    governorates?: string[];
    merchantStoreId?: string | null;
    displayName?: string;
    linkId?: string;
    purpose?: string;
    linkToken?: string;
    code?: string;
    device?: string;
    adId?: string;
    ad?: {
      slots?: string[];
      imageUrl?: string;
      title?: string;
      subtitle?: string;
      badgeText?: string;
      discountLabel?: string;
      startsAt?: string;
      endsAt?: string;
    };
  } = {};
  try {
    payload = await req.json();
  } catch {
    return json({ error: 'bad_body' }, 400);
  }

  const action =
    payload.action === 'set'
      ? 'set'
      : payload.action === 'set_with_token'
        ? 'set_with_token'
        : payload.action === 'change'
          ? 'change'
          : payload.action === 'request_reset'
            ? 'request_reset'
            : payload.action === 'set_commission'
              ? 'set_commission'
              : payload.action === 'save_ad' || payload.action === 'delete_ad'
                ? payload.action
                : [
                      'list_links',
                      'create_link',
                      'rotate_code',
                      'revoke_link',
                      'redeem_code',
                      'email_login_status',
                      'request_login_code',
                      'set_email_login',
                      // الاتنين دول كانوا متعرّفين جوه الدالة بس مش في القايمة،
                      // فكانوا بيقعوا على 'unlock' ويرجعوا 401 invalid:
                      // - verify_manager: جلسة المدير مكانت بترجع بعد الريفريش
                      // - owner_check: هوية صاحب المتجر مكانت بتتأكد أصلاً
                      'verify_manager',
                      'owner_check',
                      'site_info',
                    ].includes(String(payload.action))
                  ? (payload.action as string)
                  : 'unlock';
  // الدومين الحالي اللي الموقع شغال عليه، من متغير البيئة الوحيد.
  // معلومة عامة (مفيش فيها أي سر) وبتستخدمها شاشة «الدومين والـDNS».
  if (action === 'site_info') {
    return json({ ok: true, siteUrl: SITE_URL });
  }
  const pin = (payload.pin || '').trim();
  const googleCode = (payload.googleCode || '').trim();

  // ---------- روابط الإسناد ----------
  const managerGuard = async () => {
    const check = await verifyToken(serviceKey, (payload.token || '').trim());
    if (!check.ok) return { ok: false as const };
    const credRes = await fetch(
      `${url}/rest/v1/owner_access_credentials?select=token_version,owner_user_id`,
      { headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` } }
    );
    const credRows = credRes.ok ? await credRes.json() : [];
    const cred = Array.isArray(credRows) ? credRows[0] : null;
    if (!cred || check.version !== (cred.token_version || 0)) {
      return { ok: false as const };
    }
    return { ok: true as const, ownerId: cred.owner_user_id as string };
  };

  if (action === 'list_links') {
    const guard = await managerGuard();
    if (!guard.ok) return json({ error: 'unauthorized' }, 401);
    const linksRes = await fetch(
      `${url}/rest/v1/access_links?select=id,role,governorate_ids,merchant_store_id,display_name,created_at,revoked_at,link_token&order=created_at.desc`,
      { headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` } }
    );
    const links = linksRes.ok ? await linksRes.json() : [];
    const actRes = await fetch(
      `${url}/rest/v1/access_activity?select=role,result,reason,device,created_at,is_test&order=created_at.desc&limit=30`,
      { headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` } }
    );
    const activity = actRes.ok ? await actRes.json() : [];
    return json({
      ok: true,
      links: (Array.isArray(links) ? links : []).map(
        (l: { link_token: string } & Record<string, unknown>) => ({
          ...l,
          url: `${SITE_URL}/enter/link?t=${l.link_token}`,
          link_token: undefined,
        })
      ),
      activity,
    });
  }

  if (action === 'create_link') {
    const guard = await managerGuard();
    if (!guard.ok) return json({ error: 'unauthorized' }, 401);
    const role = String(payload.linkRole || '').toUpperCase();
    const allowed = ['ADMIN', 'CALL_CENTER', 'SERVICE', 'COURIER', 'MERCHANT', 'PARTNER'];
    if (!allowed.includes(role)) return json({ error: 'bad_role' }, 400);
    const governorates = Array.isArray(payload.governorates)
      ? payload.governorates.filter((g: unknown) => typeof g === 'string')
      : [];
    if (role === 'MERCHANT' && !payload.merchantStoreId) {
      return json({ error: 'store_required' }, 400);
    }
    const token = newToken();
    const write = await fetch(`${url}/rest/v1/access_links`, {
      method: 'POST',
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
        'content-type': 'application/json',
        Prefer: 'return=representation',
      },
      body: JSON.stringify({
        link_token: token,
        role,
        governorate_ids: governorates,
        merchant_store_id: payload.merchantStoreId || null,
        display_name: payload.displayName || null,
        created_by: guard.ownerId,
        session_ttl_hours: role === 'PARTNER' || role === 'MERCHANT' ? 1 : 168,
      }),
    });
    if (!write.ok) return json({ error: 'store_failed' }, 500);
    const rows = await write.json();
    const link = Array.isArray(rows) ? rows[0] : null;
    return json({
      ok: true,
      linkId: link?.id,
      url: `${SITE_URL}/enter/link?t=${token}`,
    });
  }

  if (action === 'rotate_code') {
    const guard = await managerGuard();
    if (!guard.ok) return json({ error: 'unauthorized' }, 401);
    const linkId = String(payload.linkId || '');
    const linkRes = await fetch(
      `${url}/rest/v1/access_links?id=eq.${linkId}&select=id,role,revoked_at`,
      { headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` } }
    );
    const linkRows = linkRes.ok ? await linkRes.json() : [];
    const link = Array.isArray(linkRows) ? linkRows[0] : null;
    if (!link || link.revoked_at) return json({ error: 'bad_link' }, 400);
    // أي كود قديم لسه ما استخدمش بيبطل.
    await fetch(
      `${url}/rest/v1/access_codes?link_id=eq.${linkId}&used_at=is.null`,
      {
        method: 'PATCH',
        headers: {
          apikey: serviceKey,
          Authorization: `Bearer ${serviceKey}`,
          'content-type': 'application/json',
          Prefer: 'return=minimal',
        },
        body: JSON.stringify({ used_at: new Date().toISOString() }),
      }
    );
    const code = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1000000).padStart(6, '0');
    const kind = ['PARTNER', 'MERCHANT'].includes(link.role) ? 'partner' : 'admin';
    const expiresAt = new Date(Date.now() + CODE_TTL_MINUTES * 60 * 1000).toISOString();
    const write = await fetch(`${url}/rest/v1/access_codes`, {
      method: 'POST',
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
        'content-type': 'application/json',
        Prefer: 'return=minimal',
      },
      body: JSON.stringify({
        link_id: linkId,
        code_hash: await sha256Hex(code),
        kind,
        purpose: payload.purpose || null,
        expires_at: expiresAt,
      }),
    });
    if (!write.ok) return json({ error: 'store_failed' }, 500);
    return json({ ok: true, code, expiresAt, kind });
  }

  if (action === 'revoke_link') {
    const guard = await managerGuard();
    if (!guard.ok) return json({ error: 'unauthorized' }, 401);
    const linkId = String(payload.linkId || '');
    await fetch(`${url}/rest/v1/access_codes?link_id=eq.${linkId}&used_at=is.null`, {
      method: 'PATCH',
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
        'content-type': 'application/json',
        Prefer: 'return=minimal',
      },
      body: JSON.stringify({ used_at: new Date().toISOString() }),
    });
    const revoke = await fetch(`${url}/rest/v1/access_links?id=eq.${linkId}`, {
      method: 'PATCH',
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
        'content-type': 'application/json',
        Prefer: 'return=minimal',
      },
      body: JSON.stringify({
        revoked_at: new Date().toISOString(),
        revoked_by: guard.ownerId,
      }),
    });
    if (!revoke.ok) return json({ error: 'store_failed' }, 500);
    return json({ ok: true });
  }

  if (action === 'redeem_code') {
    const linkToken = String(payload.linkToken || '').trim();
    const code = String(payload.code || '').trim();
    const device = String(payload.device || '').slice(0, 120);
    const ip = clientIp(req);
    const testRequest = isTestRequest(req);
    const fail = async (reason: string) => {
      await logActivity(url, serviceKey, {
        result: 'refused',
        reason,
        device,
        ip,
        role: null,
        is_test: testRequest,
      });
      // مفيش إيميل على الرفض: أي حد يقدر يولّد رفض بلينك بايظ ويغرق بريد
      // الإدارة. الإشعار بيتبعت بعد دخول حقيقي بس (تحت)، وبحد أقصى في الساعة.
      return json({ error: reason }, 401);
    };
    const linkRes = await fetch(
      `${url}/rest/v1/access_links?link_token=eq.${encodeURIComponent(linkToken)}&select=id,role,governorate_ids,merchant_store_id,revoked_at,session_ttl_hours`,
      { headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` } }
    );
    const linkRows = linkRes.ok ? await linkRes.json() : [];
    const link = Array.isArray(linkRows) ? linkRows[0] : null;
    if (!link) return await fail('bad_link');
    if (link.revoked_at) return await fail('revoked_link');
    const codeHash = await sha256Hex(code);
    const codeRes = await fetch(
      `${url}/rest/v1/access_codes?link_id=eq.${link.id}&code_hash=eq.${codeHash}&used_at=is.null&select=id,expires_at,kind,purpose`,
      { headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` } }
    );
    const codeRows = codeRes.ok ? await codeRes.json() : [];
    const codeRow = Array.isArray(codeRows) ? codeRows[0] : null;
    if (!codeRow) return await fail('bad_code');
    if (new Date(codeRow.expires_at).getTime() < Date.now()) {
      return await fail('code_expired');
    }
    await fetch(`${url}/rest/v1/access_codes?id=eq.${codeRow.id}`, {
      method: 'PATCH',
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
        'content-type': 'application/json',
        Prefer: 'return=minimal',
      },
      body: JSON.stringify({ used_at: new Date().toISOString() }),
    });
    const sessionExpiresAt = new Date(
      Date.now() + (link.session_ttl_hours || 168) * 3600 * 1000
    ).toISOString();
    await logActivity(url, serviceKey, {
      link_id: link.id,
      role: link.role,
      device,
      result: 'success',
      ip,
      is_test: testRequest,
    });
    if (!testRequest && (await canSendOwnerMail(url, serviceKey))) {
      await notifyOwner(
        url,
        serviceKey,
        `دخول ناجح<br>الدور: ${link.role}<br>الجهاز: ${device || 'غير معروف'}<br>الوقت: ${new Date().toISOString()}<br>ينتهي: ${sessionExpiresAt}`
      );
    }
    return json({
      ok: true,
      role: link.role,
      governorates: link.governorate_ids,
      merchantStoreId: link.merchant_store_id,
      sessionExpiresAt,
    });
  }

  // هل البيانات دي بتاعة صاحب المتجر؟ المقارنة على السيرفر، عشان اسمه
  // وأرقامه ما يبقوش في الباندل. مفيش تفاصيل بترجع، أيوة أو لأ بس.
  if (action === 'owner_check') {
    const email = String(payload.email || '').trim().toLowerCase();
    const phone = String(payload.phone || '').replace(/\D/g, '');
    const name = String(payload.name || '').trim();
    if (!email && !phone && !name) return json({ match: false });
    const ladder = await isLocked(url, 'owner-check', serviceKey);
    if (ladder.locked) {
      return json({ match: false, error: 'locked', message: ladder.message }, 423);
    }
    const idRes = await fetch(
      `${url}/rest/v1/tavila_owner_identity?id=eq.1&select=full_name,emails,phones`,
      { headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` } }
    );
    const idRows = idRes.ok ? await idRes.json() : [];
    const identity = Array.isArray(idRows) ? idRows[0] : null;
    if (!identity) return json({ match: false });
    const emails = (identity.emails || []).map((v: string) => String(v).toLowerCase());
    const phones = (identity.phones || []).map((v: string) => String(v).replace(/\D/g, ''));
    const nameMatch = Boolean(name) && String(identity.full_name || '').trim() === name;
    const match = (Boolean(email) && emails.includes(email)) || (Boolean(phone) && phones.includes(phone)) || nameMatch;
    if (!match) await recordFailure(url, 'owner-check', serviceKey);
    return json({ match });
  }

  // التحقق من جلسة المدير: الواجهة بتسأل السيرفر «الجلسة دي صح؟» قبل ما
  // تعرض أي شاشة إدارة. وجود مفتاح في sessionStorage مش دليل على حاجة.
  if (action === 'verify_manager') {
    const token = (payload.token || '').trim();
    if (!token) return json({ ok: false, error: 'no_token' }, 401);
    const check = await verifyToken(serviceKey, token);
    if (!check.ok) return json({ ok: false, error: 'unauthorized' }, 401);
    const credRes = await fetch(
      `${url}/rest/v1/owner_access_credentials?select=token_version`,
      { headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` } }
    );
    const credRows = credRes.ok ? await credRes.json() : [];
    const cred = Array.isArray(credRows) ? credRows[0] : null;
    if (!cred || check.version !== (cred.token_version || 0)) {
      return json({ ok: false, error: 'unauthorized' }, 401);
    }
    // اسم صاحب المتجر بيتقرا من قاعدة البيانات ويتبعت للمدير المتحقق بس.
    const idRes = await fetch(
      `${url}/rest/v1/tavila_owner_identity?id=eq.1&select=full_name`,
      { headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` } }
    );
    const idRows = idRes.ok ? await idRes.json() : [];
    const identity = Array.isArray(idRows) ? idRows[0] : null;
    return json({ ok: true, fullName: identity?.full_name || '' });
  }

  // إعلانات الواجهة: الحفظ والمسح محتاجين توكن مدير ساري.
  if (action === 'save_ad' || action === 'delete_ad') {
    const token = (payload.token || '').trim();
    const check = await verifyToken(serviceKey, token);
    if (!check.ok) return json({ error: 'unauthorized' }, 401);
    const credRes = await fetch(
      `${url}/rest/v1/owner_access_credentials?select=token_version,owner_user_id`,
      { headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` } }
    );
    const credRows = credRes.ok ? await credRes.json() : [];
    const cred = Array.isArray(credRows) ? credRows[0] : null;
    if (!cred || check.version !== (cred.token_version || 0)) {
      return json({ error: 'unauthorized' }, 401);
    }
    if (action === 'delete_ad') {
      const adId = (payload.adId || '').trim();
      if (!adId) return json({ error: 'bad_ad' }, 400);
      const del = await fetch(
        `${url}/rest/v1/storefront_ads?id=eq.${adId}`,
        {
          method: 'DELETE',
          headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` },
        }
      );
      if (!del.ok) return json({ error: 'store_failed' }, 500);
      return json({ ok: true });
    }
    const ad = payload.ad || {};
    const slots = Array.isArray(ad.slots) ? ad.slots : [];
    if (slots.length === 0 || !ad.imageUrl) {
      return json({ error: 'bad_ad' }, 400);
    }
    const rows = slots.map((slot: string) => ({
      slot,
      title: ad.title || null,
      subtitle: ad.subtitle || null,
      badge_text: ad.badgeText || null,
      discount_label: ad.discountLabel || null,
      image_url: ad.imageUrl,
      starts_at: ad.startsAt || new Date().toISOString(),
      ends_at: ad.endsAt || null,
      link_kind: ad.linkKind || null,
      link_value: ad.linkValue || null,
      link_sub: ad.linkSub || null,
      active: true,
      created_by: cred.owner_user_id,
    }));
    const write = await fetch(`${url}/rest/v1/storefront_ads`, {
      method: 'POST',
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
        'content-type': 'application/json',
        Prefer: 'return=minimal',
      },
      body: JSON.stringify(rows),
    });
    if (!write.ok) return json({ error: 'store_failed' }, 500);
    return json({ ok: true, created: rows.length });
  }

  // تعديل نسبة العمولة: محتاج توكن مدير ساري (اللي بيطلع بعد فتح الصفحة بالكود).
  if (action === 'set_commission') {
    const token = (payload.token || '').trim();
    const check = await verifyToken(serviceKey, token);
    if (!check.ok) return json({ error: 'unauthorized' }, 401);
    const listRes = await fetch(`${url}/auth/v1/admin/users?per_page=200`, {
      headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` },
    });
    const list = listRes.ok ? await listRes.json() : { users: [] };
    const owner = (list?.users || []).find((u: { email?: string }) =>
      OWNER_EMAILS.includes((u?.email || '').toLowerCase())
    );
    if (!owner) return json({ error: 'forbidden' }, 403);
    const credRes = await fetch(
      `${url}/rest/v1/owner_access_credentials?owner_user_id=eq.${owner.id}&select=token_version`,
      { headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` } }
    );
    const credRows = credRes.ok ? await credRes.json() : [];
    const currentVersion = Array.isArray(credRows)
      ? (credRows[0]?.token_version ?? 0)
      : 0;
    if (check.version !== currentVersion) {
      return json({ error: 'unauthorized' }, 401);
    }
    const percent = Number(payload.commissionPercent);
    if (!Number.isFinite(percent) || percent < 0 || percent > 100) {
      return json({ error: 'bad_percent' }, 400);
    }
    const write = await fetch(
      `${url}/rest/v1/platform_settings?on_conflict=key`,
      {
        method: 'POST',
        headers: {
          apikey: serviceKey,
          Authorization: `Bearer ${serviceKey}`,
          'content-type': 'application/json',
          Prefer: 'resolution=merge-duplicates',
        },
        body: JSON.stringify({
          key: 'commission',
          commission_percent: percent,
          updated_at: new Date().toISOString(),
        }),
      }
    );
    if (!write.ok) return json({ error: 'store_failed' }, 500);
    return json({ ok: true, commissionPercent: percent });
  }

  // «نسيت الكود»: اللينك بيروح لإيميل المالك المعتمد بس، والرد واحد دايمًا
  // سواء الإيميل موجود أو لأ، عشان الشاشة ما تتستخدمش لمعرفة مين المالك.
  if (action === 'request_reset') {
    try {
      const listRes = await fetch(`${url}/auth/v1/admin/users?per_page=200`, {
        headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` },
      });
      if (listRes.ok) {
        const list = await listRes.json();
        const owner = (list?.users || []).find((u: { email?: string }) =>
          OWNER_EMAILS.includes((u?.email || '').toLowerCase())
        );
        if (owner?.email) {
          // أي لينك قديم لسه ما استخدمش بيبطل.
          await fetch(
            `${url}/rest/v1/owner_setup_tokens?owner_user_id=eq.${owner.id}&used_at=is.null`,
            {
              method: 'PATCH',
              headers: {
                apikey: serviceKey,
                Authorization: `Bearer ${serviceKey}`,
                'content-type': 'application/json',
                Prefer: 'return=minimal',
              },
              body: JSON.stringify({ used_at: new Date().toISOString() }),
            }
          );
          const raw = toHex(crypto.getRandomValues(new Uint8Array(24)));
          const digest = await crypto.subtle.digest('SHA-256', enc.encode(raw));
          const tokenHash = toHex(new Uint8Array(digest));
          const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
          await fetch(`${url}/rest/v1/owner_setup_tokens`, {
            method: 'POST',
            headers: {
              apikey: serviceKey,
              Authorization: `Bearer ${serviceKey}`,
              'content-type': 'application/json',
              Prefer: 'return=minimal',
            },
            body: JSON.stringify({
              owner_user_id: owner.id,
              token_hash: tokenHash,
              expires_at: expiresAt,
            }),
          });
          const link = `${SITE_URL}/enter/manager/code?t=${raw}`;
          await sendMail(owner.email, link);
        }
      }
    } catch {
      /* نفس الرد في كل الحالات */
    }
    return json({ ok: true });
  }

  // مسار التعيين الأول: توكن لمرة واحدة وبينتهي، بيشتغل من غير جلسة،
  // وبس بيعيّن الكود ومش بيفتح أي حاجة تانية.
  let ownerEmail = '';
  let ownerId = '';
  if (action === 'set_with_token') {
    const token = (payload.token || '').trim();
    if (!token) return json({ error: 'invalid_token' }, 401);
    const digest = await crypto.subtle.digest('SHA-256', enc.encode(token));
    const tokenHash = toHex(new Uint8Array(digest));
    const tokenRes = await fetch(
      `${url}/rest/v1/owner_setup_tokens?token_hash=eq.${tokenHash}&used_at=is.null&expires_at=gt.${new Date().toISOString()}&select=id,owner_user_id`,
      {
        headers: {
          apikey: serviceKey,
          Authorization: `Bearer ${serviceKey}`,
        },
      }
    );
    if (!tokenRes.ok) return json({ error: 'read_failed' }, 500);
    const tokenRows = await tokenRes.json();
    const tokenRow = Array.isArray(tokenRows) ? tokenRows[0] : null;
    if (!tokenRow) return json({ error: 'invalid_token' }, 401);
    ownerId = tokenRow.owner_user_id;
    payload.action = 'set';
    (payload as { setupTokenId?: string }).setupTokenId = tokenRow.id;
  } else {
    const userRes = await fetch(`${url}/auth/v1/user`, {
      headers: { Authorization: `Bearer ${jwt}`, apikey: serviceKey },
    });
    if (userRes.ok) {
      const user = await userRes.json();
      const email = (user?.email || '').toLowerCase();
      if (!email || !OWNER_EMAILS.includes(email)) {
        return json({ error: 'forbidden' }, 403);
      }
      ownerId = user.id;
    } else if (
      action === 'unlock' ||
      action === 'change' ||
      action === 'email_login_status' ||
      action === 'request_login_code' ||
      action === 'set_email_login'
    ) {
      // الكود نفسه هو المفتاح: لو مفيش جلسة، بندور على حساب المالك المعتمد
      // الوحيد على السيرفر ونقارن الكود بتاعه. مفيش أي كود بيتقارن في المتصفح.
      const listRes = await fetch(
        `${url}/auth/v1/admin/users?per_page=200`,
        { headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` } }
      );
      if (!listRes.ok) return json({ error: 'unauthorized' }, 401);
      const list = await listRes.json();
      const owner = (list?.users || []).find((u: { email?: string }) =>
        OWNER_EMAILS.includes((u?.email || '').toLowerCase())
      );
      if (!owner) return json({ error: 'forbidden' }, 403);
      ownerId = owner.id;
      ownerEmail = (owner.email || '').toLowerCase();
    } else {
      return json({ error: 'unauthorized' }, 401);
    }
  }

  const restHeaders = {
    apikey: serviceKey,
    Authorization: `Bearer ${serviceKey}`,
    'content-type': 'application/json',
  };

  if (action === 'set' || action === 'set_with_token') {
    if (pin.length < 6) return json({ error: 'pin_too_short' }, 400);
    const row = {
      owner_user_id: ownerId,
      pin_hash: await makeHash(pin),
      google_code_hash: googleCode ? await makeHash(googleCode) : null,
      updated_at: new Date().toISOString(),
    };
    const writeRes = await fetch(
      `${url}/rest/v1/owner_access_credentials?on_conflict=owner_user_id`,
      {
        method: 'POST',
        headers: { ...restHeaders, Prefer: 'resolution=merge-duplicates' },
        body: JSON.stringify(row),
      }
    );
    if (!writeRes.ok) return json({ error: 'store_failed' }, 500);
    const setupTokenId = (payload as { setupTokenId?: string }).setupTokenId;
    if (setupTokenId) {
      await fetch(`${url}/rest/v1/owner_setup_tokens?id=eq.${setupTokenId}`, {
        method: 'PATCH',
        headers: { ...restHeaders, Prefer: 'return=minimal' },
        body: JSON.stringify({ used_at: new Date().toISOString() }),
      });
    }
    return json({ ok: true, configured: true });
  }

  const readRes = await fetch(
    `${url}/rest/v1/owner_access_credentials?owner_user_id=eq.${ownerId}&select=pin_hash,google_code_hash,token_version,email_login_enabled,email_login_changed_at,email_login_changed_by`,
    { headers: restHeaders }
  );
  if (!readRes.ok) return json({ error: 'read_failed' }, 500);
  const rows = await readRes.json();
  const record = Array.isArray(rows) ? rows[0] : null;
  if (!record) return json({ error: 'not_configured' }, 409);

  if (action === 'change') {
    const currentPin = (payload.currentPin || '').trim();
    const newPin = (payload.newPin || '').trim();
    if (newPin.length < 6) return json({ error: 'pin_too_short' }, 400);
    const lockKeyChange = lockKeyFor(req, ownerId);
    const lockChange = await isLocked(url, lockKeyChange, serviceKey);
    if (lockChange.locked) {
      return json(
        { ok: false, error: 'locked', retryAfter: lockChange.retryAfter },
        423
      );
    }
    if (record.google_code_hash && googleCode.length === 0) {
      return json({ ok: false, error: 'google_required' }, 401);
    }
    const currentOk =
      currentPin.length > 0 && (await verifyHash(currentPin, record.pin_hash));
    const codeOkChange =
      !record.google_code_hash ||
      (googleCode.length > 0 &&
        (await verifyHash(googleCode, record.google_code_hash)));
    if (!currentOk || !codeOkChange) {
      const failure = await recordFailure(url, lockKeyChange, serviceKey);
      if (failure.retryAfter > 0) {
        return json({ ok: false, error: 'locked', retryAfter: failure.retryAfter, message: failure.message }, 423);
      }
      return json({ ok: false, error: 'invalid' }, 401);
    }
    const nextVersion = (record.token_version || 0) + 1;
    const patchRes = await fetch(
      `${url}/rest/v1/owner_access_credentials?owner_user_id=eq.${ownerId}`,
      {
        method: 'PATCH',
        headers: { ...restHeaders, Prefer: 'return=minimal' },
        body: JSON.stringify({
          pin_hash: await makeHash(newPin),
          google_code_hash: googleCode
            ? await makeHash(googleCode)
            : record.google_code_hash,
          token_version: nextVersion,
          updated_at: new Date().toISOString(),
        }),
      }
    );
    if (!patchRes.ok) return json({ error: 'store_failed' }, 500);
    await clearFailures(url, lockKeyChange, serviceKey);
    const changed = await signToken(serviceKey, nextVersion);
    return json({ ok: true, token: changed.token, expiresAt: changed.expiresAt });
  }

  // ===== دخول المدير بكود على الإيميل (مقفول افتراضيًا) =====
  // القرار بيتاخد على السيرفر من الجدول، والمتصفح بيقرا الحالة بس.
  if (action === 'email_login_status') {
    return json({
      ok: true,
      enabled: Boolean(record.email_login_enabled),
      changedAt: record.email_login_changed_at || null,
      changedBy: record.email_login_changed_by || null
    });
  }

  if (action === 'set_email_login') {
    // لازم توكن مدير ساري — يعني حد دخل بالكود فعلاً.
    const token = (payload.token || '').trim();
    const check = token ? await verifyToken(serviceKey, token) : { ok: false, version: 0 };
    if (!check.ok) return json({ ok: false, error: 'unauthorized' }, 401);
    const enable = Boolean(payload.enabled);
    const actor = (payload.actor || 'المدير العام').slice(0, 80);

    const patch = await fetch(
      `${url}/rest/v1/owner_access_credentials?owner_user_id=eq.${ownerId}`,
      {
        method: 'PATCH',
        headers: { ...restHeaders, Prefer: 'return=minimal' },
        body: JSON.stringify({
          email_login_enabled: enable,
          email_login_changed_at: new Date().toISOString(),
          email_login_changed_by: actor
        })
      }
    );
    if (!patch.ok) return json({ ok: false, error: 'store_failed' }, 500);

    // أول ما يتفعّل: بنولّد ٨ أكواد رجوع (تتعرض مرة واحدة) عشان لو الإيميل وقع.
    let recoveryCodes: string[] = [];
    if (enable) {
      const alphabet = 'abcdefghjkmnpqrstuvwxyz23456789';
      const codes: string[] = [];
      for (let i = 0; i < 8; i += 1) {
        let code = '';
        const bytes = crypto.getRandomValues(new Uint8Array(10));
        for (const b of bytes) code += alphabet[b % alphabet.length];
        codes.push(code.slice(0, 5) + '-' + code.slice(5, 10));
      }
      await fetch(`${url}/rest/v1/owner_recovery_codes?owner_user_id=eq.${ownerId}`, {
        method: 'DELETE',
        headers: { ...restHeaders, Prefer: 'return=minimal' }
      });
      const rows = [];
      for (const code of codes) {
        rows.push({ owner_user_id: ownerId, code_hash: await makeHash(code) });
      }
      const ins = await fetch(`${url}/rest/v1/owner_recovery_codes`, {
        method: 'POST',
        headers: { ...restHeaders, Prefer: 'return=minimal' },
        body: JSON.stringify(rows)
      });
      if (!ins.ok) return json({ ok: false, error: 'recovery_failed' }, 500);
      recoveryCodes = codes;
    }
    return json({ ok: true, enabled: enable, recoveryCodes });
  }

  if (action === 'request_login_code') {
    if (!record.email_login_enabled) return json({ ok: false, error: 'not_enabled' }, 409);
    const lockKeyReq = lockKeyFor(req, ownerId) + ':email';
    const locked = await isLocked(url, lockKeyReq, serviceKey);
    if (locked.locked) {
      return json({ ok: false, error: 'locked', retryAfter: locked.retryAfter, message: locked.message }, 423);
    }
    const code = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1000000).padStart(6, '0');
    const expires = new Date(Date.now() + CODE_TTL_MINUTES * 60 * 1000).toISOString();
    const ins = await fetch(`${url}/rest/v1/owner_login_email_codes`, {
      method: 'POST',
      headers: { ...restHeaders, Prefer: 'return=minimal' },
      body: JSON.stringify({
        owner_user_id: ownerId,
        code_hash: await makeHash(code),
        expires_at: expires
      })
    });
    if (!ins.ok) return json({ ok: false, error: 'store_failed' }, 500);
    try {
      await sendMail(ownerEmail || OWNER_EMAILS[0], '', code);
    } catch {
      return json({ ok: false, error: 'mail_failed' }, 502);
    }
    return json({ ok: true, expiresAt: expires });
  }

  const lockKey = lockKeyFor(req, ownerId);
  const lock = await isLocked(url, lockKey, serviceKey);
  if (lock.locked) {
    return json(
      { ok: false, error: 'locked', retryAfter: lock.retryAfter, message: lock.message },
      423
    );
  }

  // كود جوجل اختياري: لو مفيش كود محفوظ، الكود السري لوحده كفاية.
  // ولو محفوظ، لازم يتكتب صح — مش بيعدّي فاضي.
  if (record.google_code_hash && googleCode.length === 0) {
    return json({ ok: false, error: 'google_required' }, 401);
  }

  // لو الدخول بالإيميل مفعّل، الكود الثابت ما يبقاش مقبول: لازم كود الإيميل
  // أو كود رجوع (كل واحد استخدام واحد).
  if (record.email_login_enabled) {
    const emailCode = (payload.emailCode || '').trim();
    if (!emailCode) return json({ ok: false, error: 'email_code_required' }, 401);

    const nowIso = new Date().toISOString();
    const codesRes = await fetch(
      `${url}/rest/v1/owner_login_email_codes?owner_user_id=eq.${ownerId}&used_at=is.null&expires_at=gt.${nowIso}&order=created_at.desc&limit=5&select=id,code_hash,attempts`,
      { headers: restHeaders }
    );
    const pending = codesRes.ok ? await codesRes.json() : [];
    let matchedId: string | null = null;
    for (const row of Array.isArray(pending) ? pending : []) {
      if (await verifyHash(emailCode, row.code_hash)) {
        matchedId = row.id;
        break;
      }
    }
    if (!matchedId) {
      // كود رجوع؟
      const recRes = await fetch(
        `${url}/rest/v1/owner_recovery_codes?owner_user_id=eq.${ownerId}&used_at=is.null&select=id,code_hash`,
        { headers: restHeaders }
      );
      const recs = recRes.ok ? await recRes.json() : [];
      for (const row of Array.isArray(recs) ? recs : []) {
        if (await verifyHash(emailCode, row.code_hash)) {
          await fetch(`${url}/rest/v1/owner_recovery_codes?id=eq.${row.id}`, {
            method: 'PATCH',
            headers: { ...restHeaders, Prefer: 'return=minimal' },
            body: JSON.stringify({ used_at: nowIso })
          });
          matchedId = 'recovery';
          break;
        }
      }
    }
    if (!matchedId) {
      const failure = await recordFailure(url, lockKey, serviceKey);
      if (failure.retryAfter > 0) {
        return json({ ok: false, error: 'locked', retryAfter: failure.retryAfter, message: failure.message }, 423);
      }
      return json({ ok: false, error: 'invalid' }, 401);
    }
    if (matchedId !== 'recovery') {
      // استخدام واحد: الكود بيتعلّم مستخدم فورًا.
      await fetch(`${url}/rest/v1/owner_login_email_codes?id=eq.${matchedId}`, {
        method: 'PATCH',
        headers: { ...restHeaders, Prefer: 'return=minimal' },
        body: JSON.stringify({ used_at: nowIso })
      });
    }
    await clearFailures(url, lockKey, serviceKey);
    const { token: emailToken, expiresAt: emailExp } = await signToken(
      serviceKey,
      record.token_version || 0
    );
    return json({ ok: true, token: emailToken, expiresAt: emailExp, method: 'email' });
  }

  const pinOk = pin.length > 0 && (await verifyHash(pin, record.pin_hash));
  const codeOk =
    !record.google_code_hash ||
    (googleCode.length > 0 &&
      (await verifyHash(googleCode, record.google_code_hash)));

  if (!pinOk || !codeOk) {
    const failure = await recordFailure(url, lockKey, serviceKey);
    if (failure.retryAfter > 0) {
      return json({ ok: false, error: 'locked', retryAfter: failure.retryAfter, message: failure.message }, 423);
    }
    return json({ ok: false, error: 'invalid' }, 401);
  }

  await clearFailures(url, lockKey, serviceKey);
  const { token, expiresAt } = await signToken(
    serviceKey,
    record.token_version || 0
  );

  // جلسة حقيقية: بعد ما الكود يتأكد على السيرفر، بنولّد رابط داخلي لحساب
  // المالك وبنستبدله بجلسة Supabase كاملة. المتصفح بياخد الجلسة بس —
  // مفيش مفتاح خدمة ولا كود بيوصل للمتصفح.
  let session: { access_token: string; refresh_token: string } | null = null;
  try {
    const email = ownerEmail || OWNER_EMAILS[0];
    const linkRes = await fetch(`${url}/auth/v1/admin/generate_link`, {
      method: 'POST',
      headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}`, 'content-type': 'application/json' },
      body: JSON.stringify({ type: 'magiclink', email })
    });
    const linkData = linkRes.ok ? await linkRes.json() : null;
    const hashedToken = linkData?.hashed_token;
    if (hashedToken) {
      const verifyRes = await fetch(`${url}/auth/v1/verify`, {
        method: 'POST',
        headers: { apikey: serviceKey, 'content-type': 'application/json' },
        body: JSON.stringify({ type: 'magiclink', token_hash: hashedToken })
      });
      if (verifyRes.ok) {
        const sessionData = await verifyRes.json();
        if (sessionData?.access_token && sessionData?.refresh_token) {
          session = {
            access_token: sessionData.access_token,
            refresh_token: sessionData.refresh_token
          };
        }
      }
    }
  } catch {
    // الجلسة فشلت — الكود لسه صح، وبنرجع توكن المدير عادي.
    session = null;
  }

  return json({ ok: true, token, expiresAt, session });
});
