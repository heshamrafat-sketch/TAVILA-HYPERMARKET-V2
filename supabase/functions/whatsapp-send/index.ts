// إرسال رسالة واتساب عبر Cloud API (Graph).
// - نص، صورة، وكارت منتج (صورة + كابشن فيه الاسم والمقاس والسعر).
// - التوكن: متغير بيئة WHATSAPP_TOKEN، ولو مش موجود بيتقرا من whatsapp_settings.
// - الدالة مقفولة على الطاقم: لازم جلسة موظف مفعّل، والتوكن نفسه عمره ما بيرجع للعميل.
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

const clean = (value: unknown, max = 2000): string =>
  typeof value === 'string' ? value.trim().slice(0, max) : '';

const GRAPH = 'https://graph.facebook.com/v21.0';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json({ error: 'method_not_allowed' }, 405);

  const authHeader = req.headers.get('Authorization') || '';
  if (!authHeader.startsWith('Bearer ')) return json({ error: 'unauthorized' }, 401);

  const svc = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    { auth: { persistSession: false } }
  );

  // لازم يكون موظف مفعّل — التوكن مش بيرجع لأي حد تاني.
  const userClient = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_ANON_KEY')!,
    { global: { headers: { Authorization: authHeader } }, auth: { persistSession: false } }
  );
  const { data: staffOk } = await userClient.rpc('is_active_staff');
  if (staffOk !== true) return json({ error: 'forbidden' }, 403);

  const { data: settings } = await svc
    .from('whatsapp_settings')
    .select('phone_number_id, access_token, enabled')
    .eq('id', 'default')
    .maybeSingle();


  const phoneNumberId = Deno.env.get('WHATSAPP_PHONE_NUMBER_ID') || settings?.phone_number_id || '';
  const token = Deno.env.get('WHATSAPP_TOKEN') || settings?.access_token || '';
  if (!phoneNumberId || !token) return json({ error: 'not_configured' }, 503);

  let body: any;
  try {
    body = await req.json();
  } catch {
    return json({ error: 'bad_json' }, 400);
  }

  // اختبار الاتصال: بنسأل ميتا عن بيانات الرقم نفسه بدل ما نبعت رسالة لحد.
  if (clean(body.kind, 20) === 'test') {
    const res = await fetch(
      `${GRAPH}/${phoneNumberId}?fields=display_phone_number,verified_name,quality_rating`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return json(
        {
          error: 'graph_failed',
          status: res.status,
          message: data?.error?.message || 'test_failed',
          code: data?.error?.code || null
        },
        502
      );
    }
    return json({
      ok: true,
      display_phone_number: data?.display_phone_number || null,
      verified_name: data?.verified_name || null,
      quality_rating: data?.quality_rating || null
    });
  }

  // مفتاح التفعيل: مقفول افتراضيًا. طالما مقفول، مفيش أي رسالة بتتبعت من
  // السيرفر حتى لو البيانات كلها متسجلة. القرار من الداتابيز مش من المتصفح.
  if (settings?.enabled !== true) return json({ error: 'sending_disabled' }, 503);

  const to = clean(body.to, 40).replace(/[^\d]/g, '');
  if (to.length < 8) return json({ error: 'bad_recipient' }, 400);
  const kind = clean(body.kind, 20) || 'text';

  let payload: any;
  if (kind === 'text') {
    const text = clean(body.text, 4000);
    if (!text) return json({ error: 'empty_text' }, 400);
    payload = { messaging_product: 'whatsapp', to, type: 'text', text: { body: text } };
  } else if (kind === 'image') {
    const link = clean(body.imageUrl, 1000);
    if (!link) return json({ error: 'empty_image' }, 400);
    payload = {
      messaging_product: 'whatsapp',
      to,
      type: 'image',
      image: { link, caption: clean(body.caption, 900) || undefined }
    };
  } else if (kind === 'product') {
    // كارت منتج: صورة المنتج + كابشن فيه الاسم والمقاس والسعر.
    const link = clean(body.imageUrl, 1000);
    const name = clean(body.name, 200);
    const size = clean(body.size, 60);
    const price = Number(body.price);
    if (!link || !name) return json({ error: 'product_incomplete' }, 400);
    const caption = [
      name,
      size ? `المقاس: ${size}` : '',
      Number.isFinite(price) && price > 0
        ? `السعر: ${price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} جنيه`
        : ''
    ]
      .filter(Boolean)
      .join('\n');
    payload = {
      messaging_product: 'whatsapp',
      to,
      type: 'image',
      image: { link, caption }
    };
  } else {
    return json({ error: 'bad_kind' }, 400);
  }

  const res = await fetch(`${GRAPH}/${phoneNumberId}/messages`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    // أخطاء ميتا بترجع رسالة واضحة (تمبليت مش معتمد، رقم مش مسجل…).
    return json(
      {
        error: 'graph_failed',
        status: res.status,
        message: data?.error?.message || 'send_failed',
        code: data?.error?.code || null
      },
      502
    );
  }

  const waMessageId = data?.messages?.[0]?.id || null;

  // بنسجل الرسالة الصادرة في المحادثة لو الرقم معروف عندنا.
  const { data: conversation } = await svc
    .from('whatsapp_conversations')
    .select('id')
    .eq('customer_phone', to)
    .maybeSingle();
  if (conversation?.id) {
    await svc.from('whatsapp_messages').insert({
      id: crypto.randomUUID(),
      conversation_id: conversation.id,
      direction: 'out',
      body: kind === 'text' ? clean(body.text, 4000) : clean(body.caption || body.name, 4000),
      created_at: new Date().toISOString()
    });
    await svc
      .from('whatsapp_conversations')
      .update({ last_message: clean(body.text || body.name, 200), last_message_at: new Date().toISOString() })
      .eq('id', conversation.id);
  }

  return json({ ok: true, message_id: waMessageId });
});
