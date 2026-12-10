/**
 * إعدادات Supabase من متغيرات البيئة، من غير ما نحمّل مكتبة Supabase نفسها.
 * المتجر بيحتاج يعرف بس: متظبطة ولا لأ. المكتبة كلها بتتحمّل لوحدها أول ما
 * يبقى فيه نداء حقيقي (تسجيل دخول أو رفع صورة).
 */
const envObj: Record<string, string | undefined> =
  typeof import.meta !== 'undefined' &&
  (import.meta as unknown as { env?: Record<string, string | undefined> }).env
    ? (import.meta as unknown as { env: Record<string, string | undefined> }).env
    : {};

export const supabaseUrl = (envObj.VITE_SUPABASE_URL || '').trim();

export const supabaseAnonKey = (
  envObj.VITE_SUPABASE_ANON_KEY ||
  envObj.VITE_SUPABASE_PUBLISHABLE_KEY ||
  ''
).trim();

export const hasConfiguredSupabase: boolean = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    /^https:\/\/[a-zA-Z0-9-]+\.supabase\.co$/i.test(supabaseUrl)
);
