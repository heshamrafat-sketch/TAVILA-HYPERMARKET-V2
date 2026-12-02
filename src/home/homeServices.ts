
import { supabase } from '../lib/supabase';

import type {
  HomeStore,
  HomeProduct,
} from './homeData';

export interface HomeDataResult {
  stores: HomeStore[];
  products: HomeProduct[];
}

export async function getHomeStores(): Promise<HomeStore[]> {
  const { data, error } = await supabase
    .from('merchant_stores')
    .select(`
      id,
      store_name,
      latitude,
      longitude,
      is_approved,
      is_open
    `)
    .eq('is_approved', true)
    .eq('is_open', true)
    .order('created_at', { ascending: false })
    .limit(20);

  if (error) {
    console.error('TAVILA stores loading error:', error);
    return [];
  }

  return (data || []).map((store) => ({
    id: store.id,
    name_ar: store.store_name || '',
    name_en: store.store_name || '',
    image_url: '',
    is_active: Boolean(store.is_approved && store.is_open),
  }));
}

export async function getHomeProducts(): Promise<HomeProduct[]> {
  const { data, error } = await supabase
    .from('products')
    .select(`
      id,
      name,
      category,
      image_url,
      price,
      stock_quantity,
      is_available,
      is_approved
    `)
    .eq('is_approved', true)
    .eq('is_available', true)
    .gt('stock_quantity', 0)
    .order('created_at', { ascending: false })
    .limit(30);

  if (error) {
    console.error('TAVILA products loading error:', error);
    return [];
  }

  return (data || []).map((product) => ({
    id: product.id,
    name_ar: product.name || '',
    name_en: product.name || '',
    image_url: product.image_url || '',
    price: product.price === null
      ? null
      : Number(product.price),
    category_id: product.category || '',
    availability: product.price === null
      ? 'price_pending'
      : 'available',
  }));
}

export async function getHomeData(): Promise<HomeDataResult> {
  const [stores, products] = await Promise.all([
    getHomeStores(),
    getHomeProducts(),
  ]);

  return {
    stores,
    products,
  };
}
