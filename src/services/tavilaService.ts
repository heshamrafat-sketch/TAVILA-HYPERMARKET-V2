import { supabase } from '../lib/supabase';

export type StoreSubscriptionStatus = 'subscribed' | 'unsubscribed';

export interface NearbyStoreItem {
  id: string;
  nameAr: string;
  nameEn: string;
  isActive: boolean;
  isSubscribed: boolean;
  lat?: number;
  lng?: number;
}

export interface CategoryItem {
  id: string;
  nameAr: string;
  nameEn: string;
  descriptionAr?: string;
  descriptionEn?: string;
  imageUrl: string;
  badgeAr?: string;
  badgeEn?: string;
}

export interface ProductItem {
  id: string;
  nameAr: string;
  nameEn: string;
  categoryId: string;
  imageUrl: string;
  tradingPrice: number;
  currencyAr: string;
  currencyEn: string;
  isAvailable: boolean;
}

export interface CartEntry {
  productId: string;
  nameAr: string;
  nameEn: string;
  imageUrl: string;
  unitPrice: number;
  quantity: number;
}

export const FALLBACK_STORES: NearbyStoreItem[] = [
  {
    id: 'store-1',
    nameAr: 'سوبر ماركت النور',
    nameEn: 'Al-Nour Supermarket',
    isActive: true,
    isSubscribed: true,
  },
  {
    id: 'store-2',
    nameAr: 'هايبر بورسعيد',
    nameEn: 'Port Said Hyper',
    isActive: true,
    isSubscribed: true,
  },
  {
    id: 'store-3',
    nameAr: 'أسواق المدينة',
    nameEn: 'City Markets',
    isActive: false,
    isSubscribed: true,
  },
  {
    id: 'store-4',
    nameAr: 'متجر الخير',
    nameEn: 'Al-Khair Store',
    isActive: true,
    isSubscribed: false,
  },
];

export const FALLBACK_CATEGORIES: CategoryItem[] = [
  {
    id: 'meats',
    nameAr: 'اللحوم والدواجن',
    nameEn: 'Meats & Poultry',
    descriptionAr: 'جودة تختارها يومياً',
    descriptionEn: 'Daily selected quality',
    imageUrl:
      'https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'produce',
    nameAr: 'الخضروات والفاكهة',
    nameEn: 'Fruits & Vegetables',
    descriptionAr: 'طازجة كل يوم',
    descriptionEn: 'Fresh every day',
    imageUrl:
      'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'dairy',
    nameAr: 'الألبان والمشروبات',
    nameEn: 'Dairy & Beverages',
    descriptionAr: 'أصناف طازجة ومبردة',
    descriptionEn: 'Fresh and chilled items',
    imageUrl:
      'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'frozen',
    nameAr: 'المجمدات',
    nameEn: 'Frozen Foods',
    descriptionAr: 'دواجن وبط ولحوم وبرجر وسجق',
    descriptionEn: 'Poultry, duck, meats, burgers & sausage',
    imageUrl:
      'https://images.unsplash.com/photo-1604503468506-a8da13d82791?auto=format&fit=crop&w=800&q=80',
  },
];

export const FALLBACK_PRODUCTS: ProductItem[] = [
  {
    id: 'prod-juhayna-milk',
    nameAr: 'لبن جهينة كامل الدسم',
    nameEn: 'Juhayna Full Cream Milk',
    categoryId: 'dairy',
    imageUrl:
      'https://images.unsplash.com/photo-1563636619-e9143da7973b?auto=format&fit=crop&w=800&q=80',
    tradingPrice: 38,
    currencyAr: 'ج.م',
    currencyEn: 'EGP',
    isAvailable: true,
  },
  {
    id: 'prod-almaraei-milk',
    nameAr: 'لبن المراعي كامل الدسم',
    nameEn: 'Almarai Full Cream Milk',
    categoryId: 'dairy',
    imageUrl:
      'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=800&q=80',
    tradingPrice: 40,
    currencyAr: 'ج.م',
    currencyEn: 'EGP',
    isAvailable: true,
  },
  {
    id: 'prod-fresh-beef',
    nameAr: 'لحم بقري طازج',
    nameEn: 'Fresh Beef Cuts',
    categoryId: 'meats',
    imageUrl:
      'https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?auto=format&fit=crop&w=800&q=80',
    tradingPrice: 380,
    currencyAr: 'ج.م',
    currencyEn: 'EGP',
    isAvailable: true,
  },
  {
    id: 'prod-fresh-tomato',
    nameAr: 'طماطم طازجة',
    nameEn: 'Fresh Tomatoes',
    categoryId: 'produce',
    imageUrl:
      'https://images.unsplash.com/photo-1546094096-0df4bcaaa337?auto=format&fit=crop&w=800&q=80',
    tradingPrice: 18,
    currencyAr: 'ج.م',
    currencyEn: 'EGP',
    isAvailable: true,
  },
];

export async function getCurrentUserLocation(): Promise<{ lat: number; lng: number } | null> {
  if (typeof navigator === 'undefined' || !navigator.geolocation) {
    return null;
  }

  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => resolve(null),
      { enableHighAccuracy: true, timeout: 7000 }
    );
  });
}

export async function fetchGoogleMapsSuggestedStores(
  lat: number,
  lng: number
): Promise<string[]> {
  const apiKey =
    (import.meta as unknown as { env?: Record<string, string | undefined> }).env
      ?.VITE_GOOGLE_MAPS_API_KEY;

  if (!apiKey) {
    return [];
  }

  try {
    const endpoint = `https://maps.googleapis.com/maps/api/place/nearbysearch/json?location=${lat},${lng}&radius=5000&type=supermarket&key=${encodeURIComponent(
      apiKey
    )}`;
    const response = await fetch(endpoint);
    if (!response.ok) {
      return [];
    }
    const data = await response.json();
    const results: Array<{ name?: string }> = Array.isArray(data?.results)
      ? data.results
      : [];
    return results
      .map((item) => (item.name || '').trim())
      .filter((name) => name.length > 0);
  } catch {
    return [];
  }
}

export async function fetchNearbyStoresWithMapsAndSupabase(): Promise<NearbyStoreItem[]> {
  const coords = await getCurrentUserLocation();
  const mapsNames = coords
    ? await fetchGoogleMapsSuggestedStores(coords.lat, coords.lng)
    : [];

  try {
    const { data, error } = await supabase
      .from('stores')
      .select('id, name_ar, name_en, is_active, is_subscribed, lat, lng');

    if (!error && Array.isArray(data) && data.length > 0) {
      const mapped: NearbyStoreItem[] = data.map((row: Record<string, unknown>, idx: number) => ({
        id: String(row.id ?? `store-${idx + 1}`),
        nameAr: String(row.name_ar ?? row.name ?? `متجر ${idx + 1}`),
        nameEn: String(row.name_en ?? row.name ?? `Store ${idx + 1}`),
        isActive: Boolean(row.is_active ?? true),
        isSubscribed: Boolean(row.is_subscribed ?? false),
        lat: typeof row.lat === 'number' ? row.lat : undefined,
        lng: typeof row.lng === 'number' ? row.lng : undefined,
      }));

      if (mapsNames.length > 0) {
        const lowerSet = new Set(mapsNames.map((n) => n.toLowerCase()));
        const matched = mapped.filter(
          (s) => lowerSet.has(s.nameAr.toLowerCase()) || lowerSet.has(s.nameEn.toLowerCase())
        );
        if (matched.length > 0) {
          return matched;
        }
      }

      return mapped;
    }
  } catch {
    // Fallback handled below
  }

  if (mapsNames.length > 0) {
    return mapsNames.slice(0, 4).map((name, index) => ({
      id: `maps-store-${index + 1}`,
      nameAr: name,
      nameEn: name,
      isActive: true,
      isSubscribed: false,
    }));
  }

  return FALLBACK_STORES;
}

export async function fetchCategoriesFromSupabase(): Promise<CategoryItem[]> {
  try {
    const { data, error } = await supabase
      .from('categories')
      .select('id, name_ar, name_en, description_ar, description_en, image_url, badge_ar, badge_en');

    if (!error && Array.isArray(data) && data.length > 0) {
      return data.map((row: Record<string, unknown>, idx: number) => ({
        id: String(row.id ?? `cat-${idx + 1}`),
        nameAr: String(row.name_ar ?? `قسم ${idx + 1}`),
        nameEn: String(row.name_en ?? `Category ${idx + 1}`),
        descriptionAr: row.description_ar ? String(row.description_ar) : undefined,
        descriptionEn: row.description_en ? String(row.description_en) : undefined,
        imageUrl: String(row.image_url ?? FALLBACK_CATEGORIES[idx % FALLBACK_CATEGORIES.length].imageUrl),
        badgeAr: row.badge_ar ? String(row.badge_ar) : undefined,
        badgeEn: row.badge_en ? String(row.badge_en) : undefined,
      }));
    }
  } catch {
    // Fallback handled below
  }

  return FALLBACK_CATEGORIES;
}

export async function fetchProductsWithLiveTradingPrices(): Promise<ProductItem[]> {
  try {
    const { data, error } = await supabase
      .from('products')
      .select(
        'id, name_ar, name_en, category_id, image_url, trading_price, price, currency_ar, currency_en, is_available'
      );

    if (!error && Array.isArray(data) && data.length > 0) {
      return data.map((row: Record<string, unknown>, idx: number) => {
        const rawPrice = Number(row.trading_price ?? row.price ?? 0);
        const fallback = FALLBACK_PRODUCTS[idx % FALLBACK_PRODUCTS.length];
        return {
          id: String(row.id ?? `prod-${idx + 1}`),
          nameAr: String(row.name_ar ?? fallback.nameAr),
          nameEn: String(row.name_en ?? fallback.nameEn),
          categoryId: String(row.category_id ?? fallback.categoryId),
          imageUrl: String(row.image_url ?? fallback.imageUrl),
          tradingPrice: Number.isFinite(rawPrice) && rawPrice > 0 ? rawPrice : fallback.tradingPrice,
          currencyAr: String(row.currency_ar ?? 'ج.م'),
          currencyEn: String(row.currency_en ?? 'EGP'),
          isAvailable: Boolean(row.is_available ?? true),
        };
      });
    }
  } catch {
    // Fallback handled below
  }

  return FALLBACK_PRODUCTS;
}
