// إرسال Web Push لاشتراكات الطاقم (VAPID + aes128gcm).
// بيتنادى من webhook واتساب لما رسالة جديدة تدخل، ومن أي مكان تاني محتاج
// إشعار. المفاتيح من متغيرات بيئة (VAPID_PRIVATE_KEY / VAPID_PUBLIC_KEY /
// VAPID_SUBJECT) — مش في الكود ومش في الداتابيز.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS'
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });

const b64uDecode = (value: string): Uint8Array => {
  const pad = value.length % 4 === 0 ? '' : '='.repeat(4 - (value.length % 4));
  const raw = atob((value + pad).replace(/-/g, '+').replace(/_/g, '/'));
  return new Uint8Array([...raw].map((c) => c.charCodeAt(0)));
};
const b64uEncode = (bytes: Uint8Array): string =>
  btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

const concat = (...parts: Uint8Array[]): Uint8Array => {
  const total = parts.reduce((sum, part) => sum + part.length, 0);
  const out = new Uint8Array(total);
  let offset = 0;
  for (const part of parts) {
    out.set(part, offset);
    offset += part.length;
  }
  return out;
};

// JWT بسيط لـVAPID (ES256)
async function vapidJwt(audience: string, subject: string, privateKeyB64: string, publicKeyB64: string) {
  const header = { typ: 'JWT', alg: 'ES256' };
  const now = Math.floor(Date.now() / 1000);
  const payload = { aud: audience, exp: now + 12 * 60 * 60, sub: subject };
  const encode = (obj: unknown) => b64uEncode(new TextEncoder().encode(JSON.stringify(obj)));
  const signingInput = `${encode(header)}.${encode(payload)}`;

  const jwk = {
    kty: 'EC',
    crv: 'P-256',
    d: privateKeyB64,
    x: b64uEncode(b64uDecode(publicKeyB64).slice(1, 33)),
    y: b64uEncode(b64uDecode(publicKeyB64).slice(33, 65))
  };
  const key = await crypto.subtle.importKey(
    'jwk',
    jwk as JsonWebKey,
    { name: 'ECDSA', namedCurve: 'P-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign(
    { name: 'ECDSA', hash: 'SHA-256' },
    key,
    new TextEncoder().encode(signingInput)
  );
  return `${signingInput}.${b64uEncode(new Uint8Array(sig))}`;
}

// تشفير الحمولة (aes128gcm) للاشتراك
async function encryptPayload(
  payload: string,
  p256dh: string,
  authSecret: string
): Promise<Uint8Array> {
  const userPublic = b64uDecode(p256dh);
  const authBytes = b64uDecode(authSecret);

  const serverKeys = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, [
    'deriveBits'
  ]);
  const serverPublicRaw = new Uint8Array(
    await crypto.subtle.exportKey('raw', serverKeys.publicKey)
  );

  const userKey = await crypto.subtle.importKey(
    'raw',
    userPublic,
    { name: 'ECDH', namedCurve: 'P-256' },
    false,
    []
  );
  const shared = new Uint8Array(
    await crypto.subtle.deriveBits({ name: 'ECDH', public: userKey }, serverKeys.privateKey, 256)
  );

  const prk = await crypto.subtle.sign('HMAC', await crypto.subtle.importKey('raw', authBytes, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']), shared);
  const keyInfo = concat(new TextEncoder().encode('WebPush: info\0'), userPublic, serverPublicRaw);
  const ikm = await crypto.subtle.sign('HMAC', await crypto.subtle.importKey('raw', new Uint8Array(prk), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']), keyInfo);

  const salt = crypto.getRandomValues(new Uint8Array(16));
  const cekInfo = new TextEncoder().encode('Content-Encoding: aes128gcm\0');
  const prkKey = await crypto.subtle.sign('HMAC', await crypto.subtle.importKey('raw', new Uint8Array(ikm), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']), salt);
  const cek = new Uint8Array(
    await crypto.subtle.sign('HMAC', await crypto.subtle.importKey('raw', new Uint8Array(prkKey), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']), cekInfo)
  ).slice(0, 16);

  const nonceInfo = new TextEncoder().encode('Content-Encoding: nonce\0');
  const nonce = new Uint8Array(
    await crypto.subtle.sign('HMAC', await crypto.subtle.importKey('raw', new Uint8Array(prkKey), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']), nonceInfo)
  ).slice(0, 12);

  const plaintext = concat(new TextEncoder().encode(payload), new Uint8Array([2]));
  const aesKey = await crypto.subtle.importKey('raw', cek, { name: 'AES-GCM' }, false, ['encrypt']);
  const cipher = new Uint8Array(
    await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, aesKey, plaintext)
  );

  // ترويسة aes128gcm: salt(16) + rs(4) + idlen(1) + keyid(65)
  const rs = new Uint8Array([0x00, 0x00, 0x10, 0x00]);
  const idlen = new Uint8Array([serverPublicRaw.length]);
  return concat(salt, rs, idlen, serverPublicRaw, cipher);
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json({ error: 'method_not_allowed' }, 405);

  const privateKey = Deno.env.get('VAPID_PRIVATE_KEY') || '';
  const publicKey = Deno.env.get('VAPID_PUBLIC_KEY') || '';
  const subject = Deno.env.get('VAPID_SUBJECT') || 'mailto:store@tavila.eg';
  if (!privateKey || !publicKey) return json({ error: 'vapid_missing' }, 503);

  // مين يقدر يبعت إشعار: الخدمة نفسها (service role) أو موظف مفعّل بس.
  const authHeader = req.headers.get('Authorization') || '';
  const bearer = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '';
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
  // الطريقة الأساسية: مفتاح مشترك في ترويسة x-push-key (بيستخدمه الـwebhook).
  // ولو النداء جاي من موظف بجلسة حقيقية، بنقبل برضه.
  const pushKey = Deno.env.get('PUSH_KEY') || '';
  const headerKey = req.headers.get('x-push-key') || '';
  const isService = Boolean(pushKey) && headerKey === pushKey;
  if (!isService) {
    if (!bearer) return json({ error: 'unauthorized' }, 401);
    const userClient = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_ANON_KEY')!,
      { global: { headers: { Authorization: `Bearer ${bearer}` } }, auth: { persistSession: false } }
    );
    const { data: staffOk } = await userClient.rpc('is_active_staff');
    if (staffOk !== true) return json({ error: 'forbidden' }, 403);
  }

  let body: any = {};
  try {
    body = await req.json();
  } catch {
    body = {};
  }
  const title = typeof body.title === 'string' ? body.title.slice(0, 120) : 'تافيلا';
  const message = typeof body.body === 'string' ? body.body.slice(0, 300) : 'فيه جديد على تافيلا';
  const url = typeof body.url === 'string' ? body.url.slice(0, 300) : '/';
  const payload = JSON.stringify({ title, body: message, url, tag: body.tag || 'tavila' });

  const svc = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    { auth: { persistSession: false } }
  );

  const { data: subs } = await svc.from('push_subscriptions').select('id, endpoint, p256dh, auth');
  const rows = subs ?? [];
  let sent = 0;
  const gone: string[] = [];

  for (const sub of rows) {
    try {
      const endpoint = new URL(sub.endpoint);
      const jwt = await vapidJwt(`${endpoint.protocol}//${endpoint.host}`, subject, privateKey, publicKey);
      const encrypted = await encryptPayload(payload, sub.p256dh, sub.auth);
      const res = await fetch(sub.endpoint, {
        method: 'POST',
        headers: {
          Authorization: `vapid t=${jwt}, k=${publicKey}`,
          'Content-Encoding': 'aes128gcm',
          'Content-Type': 'application/octet-stream',
          TTL: '3600',
          Urgency: 'high'
        },
        body: encrypted
      });
      if (res.status === 201 || res.status === 200) sent += 1;
      else if (res.status === 404 || res.status === 410) gone.push(sub.id);
    } catch {
      /* اشتراك بايظ — بيتشال تحت */
    }
  }

  if (gone.length > 0) {
    await svc.from('push_subscriptions').delete().in('id', gone);
  }

  return json({ ok: true, total: rows.length, sent, removed: gone.length });
});
