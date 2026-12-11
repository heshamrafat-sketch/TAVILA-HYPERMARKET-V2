// gm-unlock: التحقق من كود المدير العام على السيرفر.
// مفيش أي كود بيتخزن أو بيتقارن في المتصفح. البصمة بس هي اللي بتتخزن،
// والجدول مقفول بالكامل (RLS مفعّل ومفيش أي policy) فالوصول بمفتاح الخدمة فقط.
// من غير أي مكتبات خارجية: fetch مباشر على Auth و REST عشان الدالة تقوم من غير مشاكل.

const OWNER_EMAILS = ['hesham.rafat@gmail.com'];
const PBKDF2_ITERATIONS = 210000;
const TOKEN_TTL_SECONDS = 30 * 60;
// حد المحاولات: ٥ محاولات غلط في ١٥ دقيقة → قفل ١٠ دقايق لنفس المصدر.
// القفل بالـIP وبالحساب لو موجود، عشان سكربت ما يفضلش يخمّن.
const MAX_FAILURES = 5;
const FAILURE_WINDOW_MS = 15 * 60 * 1000;
const LOCK_MS = 10 * 60 * 1000;

const enc = new TextEncoder();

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
async function sendMail(to: string, link: string) {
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
  const subject = `=?UTF-8?B?${btoa(unescape(encodeURIComponent('لينك تعيين كود المدير العام — تافيلا')))}?=`;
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

const clientIp = (req: Request): string => {
  const forwarded = req.headers.get('x-forwarded-for') || '';
  const first = forwarded.split(',')[0].trim();
  return first || req.headers.get('x-real-ip') || 'unknown';
};

const lockKeyFor = (req: Request, subject: string): string => {
  const ip = clientIp(req);
  return subject ? `${ip}|${subject}` : `${ip}|anon`;
};

const isLocked = async (url: string, key: string, serviceKey: string) => {
  const res = await fetch(
    `${url}/rest/v1/gm_unlock_attempts?key=eq.${encodeURIComponent(key)}&select=locked_until`,
    { headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` } }
  );
  if (!res.ok) return { locked: false, retryAfter: 0 };
  const rows = await res.json();
  const row = Array.isArray(rows) ? rows[0] : null;
  if (!row?.locked_until) return { locked: false, retryAfter: 0 };
  const until = new Date(row.locked_until).getTime();
  const now = Date.now();
  return until > now
    ? { locked: true, retryAfter: Math.ceil((until - now) / 1000) }
    : { locked: false, retryAfter: 0 };
};

const recordFailure = async (
  url: string,
  key: string,
  serviceKey: string
) => {
  const readRes = await fetch(
    `${url}/rest/v1/gm_unlock_attempts?key=eq.${encodeURIComponent(key)}&select=attempts,last_attempt_at,locked_until`,
    { headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` } }
  );
  const rows = readRes.ok ? await readRes.json() : [];
  const row = Array.isArray(rows) ? rows[0] : null;
  const now = Date.now();
  const last = row?.last_attempt_at ? new Date(row.last_attempt_at).getTime() : 0;
  const withinWindow = last && now - last < FAILURE_WINDOW_MS;
  const attempts = withinWindow ? (row?.attempts || 0) + 1 : 1;
  const lockedUntil =
    attempts >= MAX_FAILURES ? new Date(now + LOCK_MS).toISOString() : null;
  await fetch(`${url}/rest/v1/gm_unlock_attempts?on_conflict=key`, {
    method: 'POST',
    headers: {
      apikey: serviceKey,
      Authorization: `Bearer ${serviceKey}`,
      'content-type': 'application/json',
      Prefer: 'resolution=merge-duplicates',
    },
    body: JSON.stringify({
      key,
      attempts: lockedUntil ? 0 : attempts,
      last_attempt_at: new Date(now).toISOString(),
      locked_until: lockedUntil,
    }),
  });
};

const clearFailures = async (url: string, key: string, serviceKey: string) => {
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
                : 'unlock';
  const pin = (payload.pin || '').trim();
  const googleCode = (payload.googleCode || '').trim();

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
          const link = `https://tavila-hypermarket-v2.vercel.app/enter/manager/code?t=${raw}`;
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
    } else if (action === 'unlock' || action === 'change') {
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
    `${url}/rest/v1/owner_access_credentials?owner_user_id=eq.${ownerId}&select=pin_hash,google_code_hash,token_version`,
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
      await recordFailure(url, lockKeyChange, serviceKey);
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

  const lockKey = lockKeyFor(req, ownerId);
  const lock = await isLocked(url, lockKey, serviceKey);
  if (lock.locked) {
    return json(
      { ok: false, error: 'locked', retryAfter: lock.retryAfter },
      423
    );
  }

  // كود جوجل اختياري: لو مفيش كود محفوظ، الكود السري لوحده كفاية.
  // ولو محفوظ، لازم يتكتب صح — مش بيعدّي فاضي.
  if (record.google_code_hash && googleCode.length === 0) {
    return json({ ok: false, error: 'google_required' }, 401);
  }

  const pinOk = pin.length > 0 && (await verifyHash(pin, record.pin_hash));
  const codeOk =
    !record.google_code_hash ||
    (googleCode.length > 0 &&
      (await verifyHash(googleCode, record.google_code_hash)));

  if (!pinOk || !codeOk) {
    await recordFailure(url, lockKey, serviceKey);
    return json({ ok: false, error: 'invalid' }, 401);
  }

  await clearFailures(url, lockKey, serviceKey);
  const { token, expiresAt } = await signToken(
    serviceKey,
    record.token_version || 0
  );
  return json({ ok: true, token, expiresAt });
});
