// src/lib/supabase.ts
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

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

const supabaseUrl = (envObj.VITE_SUPABASE_URL || '').trim();
const supabaseAnonKey = (
  envObj.VITE_SUPABASE_ANON_KEY ||
  envObj.VITE_SUPABASE_PUBLISHABLE_KEY ||
  ''
).trim();

export const hasConfiguredSupabase: boolean = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    /^https:\/\/[a-zA-Z0-9-]+\.supabase\.co$/i.test(supabaseUrl)
);

const createSafeClient = (): SupabaseClient | null => {
  if (!hasConfiguredSupabase) return null;
  try {
    return createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true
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

export const uploadDocumentToSupabaseStorage = async (
  _fileOrDataUrl: File | string,
  _folder = 'identity-docs'
): Promise<string> => {
  if (!hasConfiguredSupabase) {
    throw new Error(
      'Supabase is not configured. Document upload is unavailable until Supabase is configured.'
    );
  }

  throw new Error(
    'Document storage is not configured yet. Secure Storage setup will be completed in the final Supabase stage.'
  );
};
