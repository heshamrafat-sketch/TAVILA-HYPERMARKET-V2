import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.warn(
    'TAVILA: Supabase environment variables are not configured.'
  );
}

export const supabase = createClient(
  supabaseUrl || 'https://lvljbyyrkhczevxkebsm.supabase.co',
  supabaseKey || 'MISSING_PUBLISHABLE_KEY'
);

export const hasConfiguredSupabase = Boolean(
  supabaseUrl && supabaseKey && supabaseKey !== 'MISSING_PUBLISHABLE_KEY'
);

/**
 * تنسيق والتحقق من رقم الهاتف الدولي أو المصري قبل إنشاء روابط الاتصال وواتساب
 */
export function normalizeInternationalPhone(rawPhone: string): {
  isValid: boolean;
  e164Digits: string;
  telHref: string;
  whatsappHref: (message?: string) => string;
} {
  const digitsOnly = (rawPhone || '').replace(/\D/g, '');
  if (!digitsOnly || digitsOnly.length < 10 || digitsOnly.length > 15) {
    return {
      isValid: false,
      e164Digits: '',
      telHref: '',
      whatsappHref: () => ''
    };
  }

  let e164 = digitsOnly;
  if (e164.startsWith('00')) {
    e164 = e164.slice(2);
  } else if (e164.startsWith('01') && e164.length === 11) {
    e164 = `20${e164.slice(1)}`;
  } else if (e164.startsWith('0') && e164.length >= 10) {
    e164 = `20${e164.slice(1)}`;
  }

  return {
    isValid: e164.length >= 11 && e164.length <= 15,
    e164Digits: e164,
    telHref: `tel:+${e164}`,
    whatsappHref: (message?: string) => {
      const base = `https://wa.me/${e164}`;
      return message && message.trim()
        ? `${base}?text=${encodeURIComponent(message.trim())}`
        : base;
    }
  };
}

/**
 * تحويل DataURL إلى Blob لرفعه إلى Supabase Storage
 */
function dataUrlToBlob(dataUrl: string): Blob {
  const [header, base64Data] = dataUrl.split(',');
  const mimeMatch = header?.match(/:(.*?);/);
  const mime = mimeMatch ? mimeMatch[1] : 'image/jpeg';
  const binary = atob(base64Data || '');
  const array = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    array[i] = binary.charCodeAt(i);
  }
  return new Blob([array], { type: mime });
}

/**
 * رفع صورة أو مستند إلى Supabase Storage (bucket: tavila-documents)
 * مع العودة الآمنة إلى DataURL في حال عدم تفعيل مفتاح Supabase بعد
 */
export async function uploadDocumentToSupabaseStorage(
  fileOrDataUrl: File | string,
  folder = 'general'
): Promise<string> {
  const readLocalDataUrl = (): Promise<string> => {
    if (typeof fileOrDataUrl === 'string') return Promise.resolve(fileOrDataUrl);
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(fileOrDataUrl);
    });
  };

  const localFallback = await readLocalDataUrl();
  if (!hasConfiguredSupabase) {
    return localFallback;
  }

  try {
    const blob =
      typeof fileOrDataUrl === 'string'
        ? dataUrlToBlob(fileOrDataUrl)
        : fileOrDataUrl;
    const ext =
      typeof fileOrDataUrl === 'string'
        ? 'jpg'
        : fileOrDataUrl.name.split('.').pop() || 'jpg';
    const filePath = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

    const { error } = await supabase.storage
      .from('tavila-documents')
      .upload(filePath, blob, {
        cacheControl: '3600',
        upsert: false
      });

    if (error) {
      return localFallback;
    }

    const { data } = supabase.storage
      .from('tavila-documents')
      .getPublicUrl(filePath);

    return data?.publicUrl || localFallback;
  } catch {
    return localFallback;
  }
}
