// src/lib/supabase.ts
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import {
  SUPABASE_PUBLIC_ANON_KEY_FALLBACK,
  SUPABASE_PUBLIC_URL_FALLBACK
} from './supabasePublicConfig';

export type NormalizedPhoneResult = {
  raw: string;
  digits: string;
  e164: string;
  telHref: string;
  isValid: boolean;
};

const envObj: Record<string, string | undefined> =
  typeof import.meta !== 'undefined' &&
  (import.meta as unknown as { env?: Record<string, string | undefined> }).env
    ? (import.meta as unknown as { env: Record<string, string | undefined> }).env
    : {};

// متغيرات البيئة أولاً، وبعدها الإعدادات العامة الملتزمة في الكود، عشان
// البناء على Vercel من غير Environment Variables يفضل متصل بقاعدة البيانات.
const supabaseUrl = (
  envObj.VITE_SUPABASE_URL ||
  SUPABASE_PUBLIC_URL_FALLBACK ||
  ''
).trim();
const supabaseAnonKey = (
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

// جلسة الدخول بتتحفظ في sessionStorage بتاع التاب، مش في localStorage.
// التوكن في localStorage بيفضل على الجهاز بعد ما الصفحة تتقفل، ومعه إيميل
// صاحب الحساب، وأي حد يفتح المتصفح ده بيقدر يستخدمه. في sessionStorage
// الجلسة بتخلص مع التاب، وإيميل الموظف مش بيفضل متخزن على الجهاز.
const tabSessionStorage = {
  getItem: (key: string): string | null => {
    try {
      return window.sessionStorage.getItem(key);
    } catch {
      return null;
    }
  },
  setItem: (key: string, value: string): void => {
    try {
      window.sessionStorage.setItem(key, value);
    } catch {
      // التخزين مقفول: الجلسة بتفضل في الذاكرة
    }
  },
  removeItem: (key: string): void => {
    try {
      window.sessionStorage.removeItem(key);
    } catch {
      // التخزين مقفول
    }
  }
};

const createSafeClient = (): SupabaseClient | null => {
  if (!hasConfiguredSupabase) return null;
  try {
    return createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        storage: tabSessionStorage
      }
    });
  } catch {
    return null;
  }
};

export const supabase: SupabaseClient =
  createSafeClient() ||
  (new Proxy(
    {},
    {
      get() {
        return () =>
          Promise.resolve({
            data: null,
            error: { message: 'Supabase is not configured in environment variables.' }
          });
      }
    }
  ) as unknown as SupabaseClient);

export const normalizeInternationalPhone = (
  rawInput: string | null | undefined,
  defaultCountryCode = '20'
): NormalizedPhoneResult => {
  const raw = String(rawInput || '').trim();
  const digitsOnly = raw.replace(/\D/g, '');

  if (!digitsOnly) {
    return {
      raw,
      digits: '',
      e164: '',
      telHref: '',
      isValid: false
    };
  }

  let normalizedDigits = digitsOnly;
  if (normalizedDigits.startsWith('00')) {
    normalizedDigits = normalizedDigits.slice(2);
  } else if (
    defaultCountryCode === '20' &&
    /^01[0125][0-9]{8}$/.test(normalizedDigits)
  ) {
    normalizedDigits = `20${normalizedDigits.slice(1)}`;
  } else if (
    defaultCountryCode === '20' &&
    /^1[0125][0-9]{8}$/.test(normalizedDigits)
  ) {
    normalizedDigits = `20${normalizedDigits}`;
  }

  const isValid = /^[1-9][0-9]{7,14}$/.test(normalizedDigits);
  const e164 = isValid ? `+${normalizedDigits}` : '';

  return {
    raw,
    digits: normalizedDigits,
    e164,
    telHref: isValid ? `tel:${e164}` : '',
    isValid
  };
};

export const PRODUCT_IMAGE_BUCKET = 'product-images';

const dataUrlToBlob = (dataUrl: string): Blob => {
  const match = /^data:([^;,]+)?(;base64)?,(.*)$/s.exec(dataUrl);
  if (!match) {
    throw new Error('تعذر قراءة الصورة الملتقطة. حاول التصوير مرة أخرى.');
  }
  const mime = match[1] || 'image/jpeg';
  const isBase64 = Boolean(match[2]);
  const payload = match[3] || '';
  if (!isBase64) {
    return new Blob([decodeURIComponent(payload)], { type: mime });
  }
  const binary = atob(payload);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return new Blob([bytes], { type: mime });
};

const extensionForMime = (mime: string): string => {
  if (mime.includes('png')) return 'png';
  if (mime.includes('webp')) return 'webp';
  if (mime.includes('gif')) return 'gif';
  return 'jpg';
};

// يرفع الصورة إلى bucket صور المنتجات ويعيد الرابط العام.
// إن لم يكن Supabase مضبوطاً في متغيرات البيئة يرمي الخطأ نفسه الذي كان يرميه
// من قبل، حتى يظل السلوك واضحاً لمن يستدعيه.
export const uploadDocumentToSupabaseStorage = async (
  fileOrDataUrl: File | string,
  folder = 'identity-docs',
  bucket: string = PRODUCT_IMAGE_BUCKET
): Promise<string> => {
  if (!hasConfiguredSupabase) {
    throw new Error(
      'Supabase is not configured. Document upload is unavailable until Supabase is configured.'
    );
  }

  const client = createSafeClient();
  if (!client) {
    throw new Error('تعذر تهيئة اتصال Supabase. راجع بيانات المشروع في متغيرات البيئة.');
  }

  const blob =
    typeof fileOrDataUrl === 'string'
      ? dataUrlToBlob(fileOrDataUrl)
      : fileOrDataUrl;

  if (!blob || !blob.size) {
    throw new Error('الملف فارغ أو غير صالح.');
  }

  const mime = blob.type || 'image/jpeg';
  const safeFolder = (folder || 'products').replace(/[^a-zA-Z0-9/_-]/g, '');
  const path = `${safeFolder}/${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 8)}.${extensionForMime(mime)}`;

  const { error } = await client.storage.from(bucket).upload(path, blob, {
    contentType: mime,
    cacheControl: '31536000',
    upsert: false
  });

  if (error) {
    throw new Error(`تعذر رفع الصورة إلى التخزين: ${error.message}`);
  }

  const { data } = client.storage.from(bucket).getPublicUrl(path);
  if (!data || !data.publicUrl) {
    throw new Error('تم الرفع لكن تعذر الحصول على رابط عام للصورة.');
  }

  return data.publicUrl;
};
