// استقبال رسايل واتساب Cloud API من ميتا.
// - GET: تحقق الـwebhook (hub.mode / hub.verify_token / hub.challenge).
// - POST: تحقق من توقيع X-Hub-Signature-256 بالـapp secret، وبعدها بيكتب
//   الرسايل الواردة في whatsapp_messages ويربطها بالمحادثة والعميل.
// مفيش أي تسجيل أو ضبط على ميتا من هنا — الدالة بتستقبل بس.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const enc = new TextEncoder();

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' }
  });

const clean = (value: unknown, max = 500): string =>
  typeof value === 'string' ? value.trim().slice(0, max) : '';

async function hmacHex(secret: string, payload: Uint8Array): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, payload);
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

const timingSafeEqual = (a: string, b: string): boolean => {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
};

Deno.serve(async (req) => {
  const url = new URL(req.url);
  const svc = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    { auth: { persistSession: false } }
  );

  const { data: settings } = await svc
    .from('whatsapp_settings')
    .select('*')
    .eq('id', 'default')
    .maybeSingle();

  const verifyToken = Deno.env.get('WHATSAPP_VERIFY_TOKEN') || settings?.verify_token || '';
  const appSecret = Deno.env.get('WHATSAPP_APP_SECRET') || settings?.app_secret || '';

  // ===== تحقق الـwebhook (بتعملها ميتا مرة واحدة وقت الربط) =====
  if (req.method === 'GET') {
    const mode = url.searchParams.get('hub.mode');
    const token = url.searchParams.get('hub.verify_token');
    const challenge = url.searchParams.get('hub.challenge') || '';
    if (mode === 'subscribe' && verifyToken && token === verifyToken) {
      return new Response(challenge, { status: 200, headers: { 'Content-Type': 'text/plain' } });
    }
    return json({ error: 'forbidden' }, 403);
  }

  if (req.method !== 'POST') return json({ error: 'method_not_allowed' }, 405);

  // ===== توقيع ميتا =====
  const raw = new Uint8Array(await req.arrayBuffer());
  const signatureHeader = req.headers.get('x-hub-signature-256') || '';
  if (!appSecret) return json({ error: 'app_secret_missing' }, 503);
  const expected = 'sha256=' + (await hmacHex(appSecret, raw));
  if (!signatureHeader || !timingSafeEqual(signatureHeader, expected)) {
    return json({ error: 'bad_signature' }, 401);
  }

  let payload: any;
  try {
    payload = JSON.parse(new TextDecoder().decode(raw));
  } catch {
    return json({ error: 'bad_json' }, 400);
  }

  // ===== استخراج الرسايل =====
  const received: { phone: string; name: string; text: string; waId: string; at: string }[] = [];
  for (const entry of payload?.entry ?? []) {
    for (const change of entry?.changes ?? []) {
      const value = change?.value ?? {};
      const contacts = value?.contacts ?? [];
      for (const message of value?.messages ?? []) {
        if (message?.type !== 'text' && message?.type !== 'button' && message?.type !== 'interactive') {
          continue;
        }
        const phone = clean(message?.from, 40);
        if (!phone) continue;
        const text =
          clean(message?.text?.body, 4000) ||
          clean(message?.button?.text, 4000) ||
          clean(message?.interactive?.button_reply?.title, 4000) ||
          clean(message?.interactive?.list_reply?.title, 4000);
        const name = clean(contacts.find((c: any) => c?.wa_id === phone)?.profile?.name, 120);
        const ts = message?.timestamp
          ? new Date(Number(message.timestamp) * 1000).toISOString()
          : new Date().toISOString();
        received.push({ phone, name, text: text || '(رسالة غير نصية)', waId: clean(message?.id, 120), at: ts });
      }
    }
  }

  if (received.length === 0) return json({ ok: true, stored: 0 });

  let stored = 0;
  for (const item of received) {
    // المحادثة بتفتح بالرقم لو مش موجودة، والعميل بيتطابق من orders لو لقيناه.
    let conversationId: string | null = null;
    const { data: existing } = await svc
      .from('whatsapp_conversations')
      .select('id, customer_name')
      .eq('customer_phone', item.phone)
      .maybeSingle();

    if (existing?.id) {
      conversationId = existing.id;
    } else {
      const { data: created } = await svc
        .from('whatsapp_conversations')
        .insert({
          id: crypto.randomUUID(),
          customer_phone: item.phone,
          customer_name: item.name || null,
          status: 'open'
        })
        .select('id')
        .single();
      conversationId = created?.id ?? null;
    }
    if (!conversationId) continue;

    const { error: insertError } = await svc.from('whatsapp_messages').insert({
      id: crypto.randomUUID(),
      conversation_id: conversationId,
      direction: 'in',
      body: item.text,
      created_at: item.at
    });
    if (insertError) continue;

    await svc
      .from('whatsapp_conversations')
      .update({
        last_message: item.text,
        last_message_at: item.at,
        updated_at: new Date().toISOString()
      })
      .eq('id', conversationId);

    stored += 1;
  }

  // إشعار فوري للطاقم على الموبايل — النداء مش بيوقف رد ميتا.
  if (stored > 0) {
    const last = received[received.length - 1];
    const pushPromise = fetch(`${Deno.env.get('SUPABASE_URL')}/functions/v1/push-send`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-push-key': Deno.env.get('PUSH_KEY') || '',
        Authorization: `Bearer ${Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')}`
      },
      body: JSON.stringify({
        title: last.name ? `رسالة من ${last.name}` : 'رسالة واتساب جديدة',
        body: last.text.slice(0, 160),
        url: '/enter/admin',
        tag: `wa-${last.phone}`
      })
    }).catch(() => undefined);
    // بنستنى النداء عشان الـworker ما يتقفلش قبل ما يبعت، بس بحد أقصى قصير.
    await Promise.race([pushPromise, new Promise((resolve) => setTimeout(resolve, 2500))]);
  }

  // ميتا لازم تاخد 200 بسرعة، وإلا بتعيد الإرسال.
  return json({ ok: true, stored });
});
