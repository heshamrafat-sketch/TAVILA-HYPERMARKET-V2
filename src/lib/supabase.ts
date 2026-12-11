// src/lib/supabase.ts
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import {
  hasConfiguredSupabase,
  supabaseAnonKey,
  supabaseUrl
} from './supabaseEnv';

// الإعدادات والأرقام اتنقلوا لملفات صغيرة مستقلة، والتصدير هنا للتوافق مع
// أي ملف قديم بيستوردهم من المكان ده.
export { hasConfiguredSupabase } from './supabaseEnv';
export { normalizeInternationalPhone } from './phone';
export type { NormalizedPhoneResult } from './phone';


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

export const PRODUCT_IMAGE_BUCKET = 'product-images';

/**
 * رابط صورة المنتج من مخزننا: الملف بيتخزن في الكتالوج باسمه بس
 * (`<code>.jpg` في جذر الباكِت)، والرابط العام بيتولد هنا. أي قيمة كاملة
 * (http أو data) بتعدي زي ما هي، والفاضي بيرجع فاضي عشان الكارت يحط بديله.
 */
export const productImageUrl = (value: string | null | undefined): string => {
  const clean = (value || '').trim();
  if (!clean) return '';
  if (/^(https?:)?\/\//i.test(clean) || clean.startsWith('data:') || clean.startsWith('blob:')) {
    return clean;
  }
  if (!hasConfiguredSupabase) return '';
  try {
    const { data } = supabase.storage.from(PRODUCT_IMAGE_BUCKET).getPublicUrl(clean);
    return data?.publicUrl || '';
  } catch {
    return '';
  }
};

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
