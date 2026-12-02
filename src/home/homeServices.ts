import { supabase } from '../lib/supabase';
import {
  fallbackStores,
  fallbackCategories,
  fallbackProducts,
  type HomeStore,
  type HomeCategory,
  type HomeProduct
} from './homeData';

type QueryResult<T> = { data: T[]; error: string | null; usedFallback: boolean };

function imageUrl(value: unknown): string | null {
  if (typeof value !== 'string' || !value.trim()) return null;
  if (/^https?:\/\//i.test(value)) return value;
  const { data } = supabase.storage.from('product-images').getPublicUrl(value);
  return data.publicUrl || null;
}

export async function getHomeStores(): Promise<QueryResult<HomeStore>> {
  const result = await supabase.from('stores')
    .select('id,name,name_ar,name_en,distance_km,image_url')
    .eq('is_active', true)
    .limit(8);

  if (result.error || !result.data?.length) {
    return { data: fallbackStores, error: result.error?.message ?? null, usedFallback: true };
  }

  const data = result.data.map((row: any) => ({
    id: String(row.id),
    name: row.name ?? row.name_ar ?? row.name_en ?? '',
    name_ar: row.name_ar ?? row.name ?? '',
    name_en: row.name_en ?? row.name ?? '',
    distance_km: Number(row.distance_km ?? 0),
    image_url: imageUrl(row.image_url)
  }));
  return { data, error: null, usedFallback: false };
}

export async function getHomeCategories(): Promise<QueryResult<HomeCategory>> {
  const result = await supabase.from('categories')
    .select('id,name,name_ar,name_en,image_url,slug,sort_order,is_active')
    .eq('is_active', true)
    .order('sort_order', { ascending: true })
    .limit(100);

  if (result.error || !result.data?.length) {
    return { data: fallbackCategories, error: result.error?.message ?? null, usedFallback: true };
  }

  const data = result.data.map((row: any) => ({
    id: String(row.id),
    name: row.name ?? row.name_ar ?? row.name_en ?? '',
    name_ar: row.name_ar ?? row.name ?? '',
    name_en: row.name_en ?? row.name ?? '',
    image_url: imageUrl(row.image_url),
    slug: row.slug ?? String(row.id),
    sort_order: Number(row.sort_order ?? 0)
  }));
  return { data, error: null, usedFallback: false };
}

export async function getHomeProducts(): Promise<QueryResult<HomeProduct>> {
  const result = await supabase.from('products')
    .select('id,name,name_ar,name_en,price,image_url,category_id,status,featured,is_active')
    .eq('is_active', true)
    .limit(100);

  if (result.error || !result.data?.length) {
    return { data: fallbackProducts, error: result.error?.message ?? null, usedFallback: true };
  }

  const mapped = result.data.map((row: any) => ({
    id: String(row.id),
    name: row.name ?? row.name_ar ?? row.name_en ?? '',
    name_ar: row.name_ar ?? row.name ?? '',
    name_en: row.name_en ?? row.name ?? '',
    price: row.price === null || row.price === undefined ? null : Number(row.price),
    image_url: imageUrl(row.image_url),
    category_id: row.category_id ? String(row.category_id) : null,
    status: row.status ?? 'available',
    featured: Boolean(row.featured)
  }));

  const featured = mapped.filter((product: HomeProduct) => product.featured);
  return {
    data: (featured.length ? featured : mapped).slice(0, 12),
    error: null,
    usedFallback: false
  };
}
