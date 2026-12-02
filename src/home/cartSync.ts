import { supabase } from '../lib/supabase';

export interface LocalCartItem {
  productId: string;
  quantity: number;
}

const CART_STORAGE_KEY = 'tavila-cart';

export function readLocalCart(): LocalCartItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is LocalCartItem =>
      item && typeof item.productId === 'string' &&
      Number.isFinite(item.quantity) && item.quantity > 0
    );
  } catch {
    return [];
  }
}

export function saveLocalCart(items: LocalCartItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Cart state remains usable in memory if storage is unavailable.
  }
}

/**
 * Sync is opt-in and only runs for an authenticated session.
 * The cart_items table must match the documented columns before enabling this.
 */
export async function syncCartToSupabase(items: LocalCartItem[]): Promise<void> {
  const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
  if (sessionError || !sessionData.session?.user) return;

  const userId = sessionData.session.user.id;
  const rows = items.map(item => ({
    user_id: userId,
    product_id: item.productId,
    quantity: item.quantity
  }));

  if (!rows.length) return;

  const { error } = await supabase.from('cart_items').upsert(rows, {
    onConflict: 'user_id,product_id'
  });

  if (error) {
    console.warn('TAVILA cart sync skipped:', error.message);
  }
}
