
import { supabase } from '../lib/supabase';

const CUSTOMER_LOCATION_KEY = 'tavila-customer-location';

export type CustomerCoordinates = {
  latitude: number;
  longitude: number;
};

export type NearbyStore = {
  id: string;
  name: string;
  latitude: number | null;
  longitude: number | null;
  isSubscribed: boolean;
  isActive: boolean;
  canOrder: boolean;
};

type SavedCustomerLocation = {
  address?: string;
  latitude: number | null;
  longitude: number | null;
  method?: 'gps' | 'manual';
};

type MerchantStoreRow = {
  id: string;
  store_name: string;
  latitude: number | null;
  longitude: number | null;
  is_approved: boolean;
  is_open: boolean;
};

function getCustomerCoordinates(): CustomerCoordinates | null {
  try {
    const saved = localStorage.getItem(CUSTOMER_LOCATION_KEY);

    if (!saved) return null;

    const location = JSON.parse(saved) as SavedCustomerLocation;

    if (
      typeof location.latitude !== 'number' ||
      typeof location.longitude !== 'number' ||
      !Number.isFinite(location.latitude) ||
      !Number.isFinite(location.longitude)
    ) {
      return null;
    }

    return {
      latitude: location.latitude,
      longitude: location.longitude
    };
  } catch {
    return null;
  }
}

function calculateDistance(
  first: CustomerCoordinates,
  second: CustomerCoordinates
): number {
  const earthRadiusKm = 6371;
  const toRadians = (value: number) => (value * Math.PI) / 180;

  const latitudeDifference = toRadians(
    second.latitude - first.latitude
  );

  const longitudeDifference = toRadians(
    second.longitude - first.longitude
  );

  const a =
    Math.sin(latitudeDifference / 2) ** 2 +
    Math.cos(toRadians(first.latitude)) *
      Math.cos(toRadians(second.latitude)) *
      Math.sin(longitudeDifference / 2) ** 2;

  return (
    2 *
    earthRadiusKm *
    Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  );
}

function sortStoresByProximity(
  stores: NearbyStore[],
  customerCoordinates: CustomerCoordinates | null
): NearbyStore[] {
  if (!customerCoordinates) return stores;

  return [...stores].sort((first, second) => {
    const firstHasCoordinates =
      first.latitude !== null && first.longitude !== null;

    const secondHasCoordinates =
      second.latitude !== null && second.longitude !== null;

    if (!firstHasCoordinates && !secondHasCoordinates) return 0;
    if (!firstHasCoordinates) return 1;
    if (!secondHasCoordinates) return -1;

    const firstDistance = calculateDistance(customerCoordinates, {
      latitude: first.latitude!,
      longitude: first.longitude!
    });

    const secondDistance = calculateDistance(customerCoordinates, {
      latitude: second.latitude!,
      longitude: second.longitude!
    });

    return firstDistance - secondDistance;
  });
}

/**
 * تحميل المتاجر الشريكة المعتمدة فقط.
 * صلاحية العرض العامة في Supabase تسمح بقراءة المتاجر المعتمدة.
 * لا نحاول تجاوز RLS أو قراءة طلبات الشراكة الخاصة.
 */
export async function getNearbyStores(): Promise<NearbyStore[]> {
  const { data, error } = await supabase
    .from('merchant_stores')
    .select(
      'id, store_name, latitude, longitude, is_approved, is_open'
    )
    .eq('is_approved', true);

  if (error) {
    console.error('TAVILA stores loading error:', error);
    throw new Error('تعذر تحميل المتاجر حاليًا.');
  }

  const rows = (data || []) as MerchantStoreRow[];

  const stores: NearbyStore[] = rows.map(store => {
    const isSubscribed = store.is_approved === true;
    const isActive = isSubscribed && store.is_open === true;

    return {
      id: store.id,
      name: store.store_name,
      latitude: store.latitude,
      longitude: store.longitude,
      isSubscribed,
      isActive,
      canOrder: isActive
    };
  });

  return sortStoresByProximity(
    stores,
    getCustomerCoordinates()
  );
}

/**
 * المتاجر التي يمكن للعميل الطلب منها فقط.
 */
export async function getOrderableStores(): Promise<NearbyStore[]> {
  const stores = await getNearbyStores();

  return stores.filter(store => store.canOrder);
}

/**
 * معرفة هل توجد إحداثيات محفوظة للعميل.
 * لا يطلب إذن الموقع بنفسه.
 */
export function hasCustomerCoordinates(): boolean {
  return getCustomerCoordinates() !== null;
}
