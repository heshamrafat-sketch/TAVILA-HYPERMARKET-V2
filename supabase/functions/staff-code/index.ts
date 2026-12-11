// دالة كود دخول الطاقم: بتولّد كود ٦ أرقام، تخزن هاشه بس مع صلاحية ١٠ دقايق
// واستخدام واحد، تحسب المحاولات الغلط وتقفل بعد ٥، ومبتقولش أبداً إذا كان
// الإيميل ده بتاع طاقم أو لأ. الكود نفسه مش بيتسجل في أي لوج.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });

const enc = new TextEncoder();
async function sha256(text: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', enc.encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
const randomCode = () => {
  const n = crypto.getRandomValues(new Uint32Array(1))[0] % 1000000;
  return String(n).padStart(6, '0');
};

// SMTP مباشر على جيميل (465/TLS) — مفيش مكتبات خارجية.
async function sendMail(to: string, code: string) {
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
    while (/^\d{3}-/.test(line)) line = await readLine(); // ردود متعددة السطور
    const code3 = line.slice(0, 3);
    if (!codes.includes(code3)) throw new Error(`smtp ${code3}`);
    return line;
  };
  const send = async (line: string) => { await writer.write(enc.encode(line + '\r\n')); };
  await expect(['220']);
  await send('EHLO tavila'); await expect(['250']);
  await send('AUTH LOGIN'); await expect(['334']);
  await send(btoa(user)); await expect(['334']);
  await send(btoa(pass)); await expect(['235']);
  await send(`MAIL FROM:<${user}>`); await expect(['250']);
  await send(`RCPT TO:<${to}>`); await expect(['250', '251']);
  await send('DATA'); await expect(['354']);
  const subject = `=?UTF-8?B?${btoa(unescape(encodeURIComponent('كود الدخول إلى تافيلا')))}?=`;
  const html = `<div dir="rtl" style="font-family:Tahoma,Arial,sans-serif;background:#fffaf6;padding:24px;text-align:right">` +
    `<div style="max-width:520px;margin:0 auto;background:#fff;border:1px solid #f1e5dc;border-radius:16px;overflow:hidden">` +
    `<div style="background:#14532d;color:#fff;padding:18px 22px"><div style="font-size:20px;font-weight:800">تافيلا</div>` +
    `<div style="font-size:12px;color:#dcfce7">كود الدخول لحساب الطاقم</div></div>` +
    `<div style="padding:22px"><p style="font-size:14px;line-height:1.8;margin:0 0 14px">أهلاً بك. الكود اللي بيدخلك على لوحة تافيلا هو:</p>` +
    `<div style="direction:ltr;text-align:center;background:#fff0e5;border:1px solid #fdba74;border-radius:12px;padding:16px;font-size:34px;font-weight:800;letter-spacing:10px;color:#14532d">${code}</div>` +
    `<p style="font-size:13px;color:#555;margin:16px 0 0">الكود صالح ١٠ دقايق وبس، وبيتستخدم مرة واحدة.</p>` +
    `<p style="font-size:13px;color:#555;margin:6px 0 0">لو مش انت اللي طلبت الكود، اتجاهل الرسالة دي.</p></div>` +
    `<div style="background:#fffaf6;border-top:1px solid #f1e5dc;padding:12px 22px;font-size:11px;color:#777">تافيلا — رسالة آلية، مش محتاجة رد.</div>` +
    `</div></div>`;
  const msg = `From: TAVILA <${user}>\r\nTo: <${to}>\r\nSubject: ${subject}\r\nMIME-Version: 1.0\r\nContent-Type: text/html; charset=UTF-8\r\n\r\n${html}\r\n.\r\n`;
  await writer.write(enc.encode(msg));
  await expect(['250']);
  await send('QUIT');
  try { await writer.close(); await conn.close(); } catch { /* مقفول */ }
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json({ ok: false }, 405);
  let body: { action?: string; email?: string; code?: string };
  try { body = await req.json(); } catch { return json({ ok: true }); }
  const email = (body.email ?? '').trim().toLowerCase();
  if (!email) return json({ ok: true });

  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
    auth: { persistSession: false },
  });

  const { data: userId } = await admin.rpc('staff_lookup_email', { p_email: email });
  const staffId = typeof userId === 'string' ? userId : null;

  if (body.action === 'request') {
    // نفس الرد دايماً، سواء الإيميل بتاع طاقم أو لأ.
    if (staffId) {
      const code = randomCode();
      const hash = await sha256(`${staffId}:${code}`);
      await admin.from('staff_login_codes').delete().eq('user_id', staffId);
      const { error } = await admin.from('staff_login_codes').insert({
        user_id: staffId,
        code_hash: hash,
        expires_at: new Date(Date.now() + 10 * 60 * 1000).toISOString(),
      });
      if (!error) {
        try { await sendMail(email, code); } catch { /* الإرسال فشل: نفس الرد بالظبط */ }
      }
    }
    return json({ ok: true });
  }

  if (body.action === 'verify') {
    if (!staffId) return json({ ok: false });
    const { data: row } = await admin
      .from('staff_login_codes')
      .select('id, code_hash, expires_at, used_at, attempts')
      .eq('user_id', staffId)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();
    if (!row) return json({ ok: false });
    if (row.used_at || row.attempts >= 5) return json({ ok: false });
    if (new Date(row.expires_at).getTime() < Date.now()) return json({ ok: false });
    const hash = await sha256(`${staffId}:${(body.code ?? '').trim()}`);
    if (hash !== row.code_hash) {
      await admin.from('staff_login_codes').update({ attempts: row.attempts + 1 }).eq('id', row.id);
      return json({ ok: false });
    }
    await admin.from('staff_login_codes').update({ used_at: new Date().toISOString() }).eq('id', row.id);
    const { data: link } = await admin.auth.admin.generateLink({ type: 'magiclink', email });
    return json({ ok: true, token_hash: link?.properties?.hashed_token ?? null });
  }

  return json({ ok: false });
});
