/**
 * Compatibility bridge for the legacy App.tsx import.
 * The canonical Supabase client remains in src/lib/supabase.ts.
 */
export {
  supabase,
  hasConfiguredSupabase,
  normalizeInternationalPhone,
} from './lib/supabase';

export type { NormalizedPhoneResult } from './lib/supabase';
