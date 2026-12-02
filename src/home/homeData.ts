import type { HomeLanguage } from './homeTranslations';

export interface HomeStore {
  id: string;
  name: string;
  name_ar: string;
  name_en: string;
  distance_km: number;
  image_url: string | null;
}

export interface HomeCategory {
  id: string;
  name: string;
  name_ar: string;
  name_en: string;
  image_url: string | null;
  slug: string;
  sort_order: number;
}

export interface HomeProduct {
  id: string;
  name: string;
  name_ar: string;
  name_en: string;
  price: number | null;
  image_url: string | null;
  category_id: string | null;
  status: string;
  featured: boolean;
}

export const fallbackStores: HomeStore[] = [
  { id: 'fallback-store-1', name: 'سوبر ماركت النور', name_ar: 'سوبر ماركت النور', name_en: 'Al Noor Supermarket', distance_km: 2.5, image_url: null },
  { id: 'fallback-store-2', name: 'هايبر بورسعيد', name_ar: 'هايبر بورسعيد', name_en: 'Port Said Hypermarket', distance_km: 1.1, image_url: null },
  { id: 'fallback-store-3', name: 'أسواق المدينة', name_ar: 'أسواق المدينة', name_en: 'City Markets', distance_km: 1.8, image_url: null },
  { id: 'fallback-store-4', name: 'متجر الخير', name_ar: 'متجر الخير', name_en: 'Al Khair Store', distance_km: 1.2, image_url: null }
];

export const fallbackCategories: HomeCategory[] = [
  { id: 'fallback-cat-meat', name: 'لحوم', name_ar: 'لحوم', name_en: 'Meat', image_url: null, slug: 'meat', sort_order: 1 },
  { id: 'fallback-cat-dairy', name: 'ألبان', name_ar: 'ألبان', name_en: 'Dairy', image_url: null, slug: 'dairy', sort_order: 2 },
  { id: 'fallback-cat-vegetables', name: 'خضروات', name_ar: 'خضروات', name_en: 'Vegetables', image_url: null, slug: 'vegetables', sort_order: 3 },
  { id: 'fallback-cat-fruits', name: 'فواكه', name_ar: 'فواكه', name_en: 'Fruits', image_url: null, slug: 'fruits', sort_order: 4 },
  { id: 'fallback-cat-drinks', name: 'مشروبات', name_ar: 'مشروبات', name_en: 'Drinks', image_url: null, slug: 'drinks', sort_order: 5 },
  { id: 'fallback-cat-cleaners', name: 'منظفات', name_ar: 'منظفات', name_en: 'Cleaning Supplies', image_url: null, slug: 'cleaners', sort_order: 6 },
  { id: 'fallback-cat-frozen', name: 'مجمدات', name_ar: 'مجمدات', name_en: 'Frozen Foods', image_url: null, slug: 'frozen', sort_order: 7 }
];

export const fallbackProducts: HomeProduct[] = [
  { id: 'fallback-product-beef', name: 'لحم بقري طازج', name_ar: 'لحم بقري طازج', name_en: 'Fresh Beef', price: 220, image_url: null, category_id: 'fallback-cat-meat', status: 'available', featured: true },
  { id: 'fallback-product-milk', name: 'حليب كامل الدسم', name_ar: 'حليب كامل الدسم', name_en: 'Full-Fat Milk', price: 34, image_url: null, category_id: 'fallback-cat-dairy', status: 'available', featured: true },
  { id: 'fallback-product-orange', name: 'برتقال بلدي', name_ar: 'برتقال بلدي', name_en: 'Local Oranges', price: 25, image_url: null, category_id: 'fallback-cat-fruits', status: 'available', featured: true },
  { id: 'fallback-product-tomato', name: 'طماطم طازجة', name_ar: 'طماطم طازجة', name_en: 'Fresh Tomatoes', price: 15, image_url: null, category_id: 'fallback-cat-vegetables', status: 'available', featured: true }
];

export function localizedFallbackName(
  language: HomeLanguage,
  item: { name: string; name_ar: string; name_en: string }
): string {
  return language === 'ar' ? item.name_ar || item.name : item.name_en || item.name;
}
