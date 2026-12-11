// كود دخول الطاقم: الإرسال والتحقق بيمر على دالة السيرفر (staff-code) اللي
// بتعرف لوحدها إذا كان الإيميل ده بتاع موظف، وبترد نفس الرد في كل الحالات.
// المتصفح هنا مش بيعرف ولا بيسأل "هل ده موظف؟" — بيسأل "ابعت كود" بس.
import { supabase } from '../lib/supabase';
import { supabaseUrl, supabaseAnonKey } from '../lib/supabaseEnv';

const endpoint = `${supabaseUrl}/functions/v1/staff-code`;

const call = async (payload: Record<string, unknown>) => {
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: supabaseAnonKey,
        Authorization: `Bearer ${supabaseAnonKey}`
      },
      body: JSON.stringify(payload)
    });
    if (!res.ok) return null;
    return (await res.json()) as { ok?: boolean; token_hash?: string | null };
  } catch {
    return null;
  }
};

// بيتبعت الكود لو الإيميل بتاع موظف نشط. الرد نفسه في كل الحالات.
export const requestStaffCode = async (email: string): Promise<void> => {
  const clean = email.trim();
  if (!clean) return;
  await call({ action: 'request', email: clean });
};

// التحقق: لو الكود صح، السيرفر بيرجع توكن لمرة واحدة والمتصفح بيبدله بجلسة حقيقية.
export const verifyStaffCode = async (
  email: string,
  code: string
): Promise<{ ok: boolean; reason?: string }> => {
  const clean = email.trim();
  const digits = code.replace(/\D/g, '').slice(0, 6);
  if (!clean || digits.length !== 6) return { ok: false, reason: 'invalid' };
  const res = await call({ action: 'verify', email: clean, code: digits });
  if (!res || !res.ok || !res.token_hash) return { ok: false, reason: 'rejected' };
  const { error } = await supabase.auth.verifyOtp({
    token_hash: res.token_hash,
    type: 'magiclink'
  });
  if (error) return { ok: false, reason: error.message };
  return { ok: true };
};
