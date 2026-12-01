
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
