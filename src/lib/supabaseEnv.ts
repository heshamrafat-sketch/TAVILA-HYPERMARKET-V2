/**
 * إعدادات Supabase من متغيرات البيئة، من غير ما نحمّل مكتبة Supabase نفسها.
 * المتجر بيحتاج يعرف بس: متظبطة ولا لأ. المكتبة كلها بتتحمّل لوحدها أول ما
 * يبقى فيه نداء حقيقي (تسجيل دخول أو رفع صورة).
 */
import {
  SUPABASE_PUBLIC_ANON_KEY_FALLBACK,
  SUPABASE_PUBLIC_URL_FALLBACK
} from './supabasePublicConfig';

const envObj: Record<string, string | undefined> =
  typeof import.meta !== 'undefined' &&
  (import.meta as unknown as { env?: Record<string, string | undefined> }).env
    ? (import.meta as unknown as { env: Record<string, string | undefined> }).env
    : {};

// متغيرات البيئة أولاً، وبعدها الإعدادات العامة الملتزمة في الكود، عشان البناء
// على Vercel من غير Environment Variables يفضل متصل بقاعدة البيانات.
export const supabaseUrl = (
  envObj.VITE_SUPABASE_URL ||
  SUPABASE_PUBLIC_URL_FALLBACK ||
  ''
).trim();

export const supabaseAnonKey = (
  envObj.VITE_SUPABASE_ANON_KEY ||
  envObj.VITE_SUPABASE_PUBLISHABLE_KEY ||
  SUPABASE_PUBLIC_ANON_KEY_FALLBACK ||
  ''
).trim();

export const hasConfiguredSupabase: boolean = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    /^https:\/\/[a-zA-Z0-9-]+\.supabase\.co$/i.test(supabaseUrl)
);
