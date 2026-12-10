
import { supabase } from '../lib/supabase';
import { sessionOnlyGet, sessionOnlySet } from '../lib/sessionOnlyStorage';

const CUSTOMER_LOCATION_KEY = 'tavila-customer-location';
const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as
  | string
  | undefined;

const GOOGLE_PLACES_RADIUS_METERS = 5000;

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
  googlePlaceMatched?: boolean;
  googlePlaceId?: string | null;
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

type GooglePlaceResult = {
  id?: string;
  displayName?: string | { text?: string };
  location?: {
    lat?: () => number;
    lng?: () => number;
    latitude?: number;
    longitude?: number;
  };
};

type GooglePlacesResponse = {
  places?: GooglePlaceResult[];
};

type GooglePlacesLibrary = {
  Place: {
    searchNearby: (
      request: Record<string, unknown>
    ) => Promise<GooglePlacesResponse>;
  };
};

type GoogleMapsWindow = Window & {
  google?: {
    maps?: {
      importLibrary?: (
        libraryName: string
      ) => Promise<unknown>;
    };
  };
};

let googleMapsLoadPromise: Promise<GooglePlacesLibrary | null> | null =
  null;

function getCustomerCoordinates(): CustomerCoordinates | null {
  try {
    const saved = sessionOnlyGet(CUSTOMER_LOCATION_KEY);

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

function saveCustomerCoordinates(
  coordinates: CustomerCoordinates
): void {
  try {
    const previousValue = sessionOnlyGet(CUSTOMER_LOCATION_KEY);

    let previousLocation: Record<string, unknown> = {};

    if (previousValue) {
      try {
        previousLocation = JSON.parse(previousValue) as Record<
          string,
          unknown
        >;
      } catch {
        previousLocation = {};
      }
    }

    const updatedLocation: SavedCustomerLocation = {
      ...previousLocation,
      latitude: coordinates.latitude,
      longitude: coordinates.longitude,
      method: 'gps'
    };

    sessionOnlySet(
      CUSTOMER_LOCATION_KEY,
      JSON.stringify(updatedLocation)
    );
  } catch (error) {
    console.warn(
      'TAVILA: Could not save customer coordinates.',
      error
    );
  }
}

/**
 * يطلب موقع العميل بعد استدعائه من تفاعل مباشر معه.
 * لا يتم طلب الموقع تلقائيًا عند فتح الصفحة.
 */
export function requestCustomerLocation(): Promise<CustomerCoordinates> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(
        new Error('المتصفح لا يدعم تحديد الموقع الجغرافي.')
      );
      return;
    }

    navigator.geolocation.getCurrentPosition(
      position => {
        const coordinates: CustomerCoordinates = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude
        };

        saveCustomerCoordinates(coordinates);
        resolve(coordinates);
      },
      error => {
        if (error.code === error.PERMISSION_DENIED) {
          reject(
            new Error('لم يتم السماح بالوصول إلى موقعك.')
          );
          return;
        }

        if (error.code === error.TIMEOUT) {
          reject(
            new Error('انتهت مهلة تحديد الموقع.')
          );
          return;
        }

        reject(
          new Error('تعذر تحديد موقعك حاليًا.')
        );
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 60000
      }
    );
  });
}

function calculateDistance(
  first: CustomerCoordinates,
  second: CustomerCoordinates
): number {
  const earthRadiusKm = 6371;
  const toRadians = (value: number) =>
    (value * Math.PI) / 180;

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

function normalizeStoreName(value: string): string {
  return value
    .toLocaleLowerCase()
    .normalize('NFKD')
    .replace(/[\u064B-\u065F\u0670]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/[^\p{L}\p{N}]/gu, '');
}

function getGooglePlaceName(
  place: GooglePlaceResult
): string {
  if (typeof place.displayName === 'string') {
    return place.displayName;
  }

  return place.displayName?.text ?? '';
}

function getGooglePlaceCoordinates(
  place: GooglePlaceResult
): CustomerCoordinates | null {
  const location = place.location;

  if (!location) return null;

  const latitude =
    typeof location.lat === 'function'
      ? location.lat()
      : location.latitude;

  const longitude =
    typeof location.lng === 'function'
      ? location.lng()
      : location.longitude;

  if (
    typeof latitude !== 'number' ||
    typeof longitude !== 'number' ||
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude)
  ) {
    return null;
  }

  return { latitude, longitude };
}

function loadGooglePlacesLibrary(): Promise<GooglePlacesLibrary | null> {
  if (!GOOGLE_MAPS_API_KEY?.trim()) {
    return Promise.resolve(null);
  }

  if (googleMapsLoadPromise) {
    return googleMapsLoadPromise;
  }

  googleMapsLoadPromise = new Promise(resolve => {
    const mapsWindow = window as GoogleMapsWindow;

    const importPlacesLibrary = async () => {
      try {
        if (!mapsWindow.google?.maps?.importLibrary) {
          resolve(null);
          return;
        }

        const library =
          await mapsWindow.google.maps.importLibrary('places');

        resolve(library as GooglePlacesLibrary);
      } catch (error) {
        console.warn(
          'TAVILA: Google Places library could not be loaded.',
          error
        );
        resolve(null);
      }
    };

    if (mapsWindow.google?.maps?.importLibrary) {
      void importPlacesLibrary();
      return;
    }

    const existingScript = document.querySelector(
      'script[data-tavila-google-maps="true"]'
    );

    if (existingScript) {
      existingScript.addEventListener(
        'load',
        () => void importPlacesLibrary(),
        { once: true }
      );

      existingScript.addEventListener(
        'error',
        () => resolve(null),
        { once: true }
      );

      return;
    }

    const script = document.createElement('script');

    script.dataset.tavilaGoogleMaps = 'true';
    script.src =
      'https://maps.googleapis.com/maps/api/js?key=' +
      encodeURIComponent(GOOGLE_MAPS_API_KEY) +
      '&v=weekly';

    script.async = true;
    script.defer = true;

    script.onload = () => {
      void importPlacesLibrary();
    };

    script.onerror = () => {
      console.warn(
        'TAVILA: Google Maps script could not be loaded.'
      );
      resolve(null);
    };

    document.head.appendChild(script);
  });

  return googleMapsLoadPromise;
}

/**
 * البحث في Google Places للاستفادة من نتائج الأماكن القريبة.
 * نتائج Google لا تعتبر متاجر TAVILA ولا يتم عرضها كشركاء.
 */
async function searchGoogleNearbyPlaces(
  coordinates: CustomerCoordinates
): Promise<GooglePlaceResult[]> {
  try {
    const library = await loadGooglePlacesLibrary();

    if (!library) return [];

    const response = await library.Place.searchNearby({
      fields: ['id', 'displayName', 'location'],
      locationRestriction: {
        center: {
          lat: coordinates.latitude,
          lng: coordinates.longitude
        },
        radius: GOOGLE_PLACES_RADIUS_METERS
      },
      maxResultCount: 20,
      rankPreference: 'DISTANCE'
    });

    return response.places ?? [];
  } catch (error) {
    console.warn(
      'TAVILA: Google nearby places search failed.',
      error
    );

    return [];
  }
}

function matchStoreWithGooglePlace(
  store: NearbyStore,
  places: GooglePlaceResult[]
): GooglePlaceResult | null {
  const storeName = normalizeStoreName(store.name);

  if (!storeName) return null;

  for (const place of places) {
    const placeName = normalizeStoreName(
      getGooglePlaceName(place)
    );

    if (!placeName) continue;

    if (
      placeName === storeName ||
      (
        Math.min(placeName.length, storeName.length) >= 5 &&
        (
          placeName.includes(storeName) ||
          storeName.includes(placeName)
        )
      )
    ) {
      return place;
    }
  }

  return null;
}

function sortStoresByProximity(
  stores: NearbyStore[],
  customerCoordinates: CustomerCoordinates | null
): NearbyStore[] {
  if (!customerCoordinates) return stores;

  return [...stores].sort((first, second) => {
    const firstHasCoordinates =
      first.latitude !== null &&
      first.longitude !== null;

    const secondHasCoordinates =
      second.latitude !== null &&
      second.longitude !== null;

    if (!firstHasCoordinates && !secondHasCoordinates) {
      return 0;
    }

    if (!firstHasCoordinates) return 1;
    if (!secondHasCoordinates) return -1;

    const firstDistance = calculateDistance(
      customerCoordinates,
      {
        latitude: first.latitude!,
        longitude: first.longitude!
      }
    );

    const secondDistance = calculateDistance(
      customerCoordinates,
      {
        latitude: second.latitude!,
        longitude: second.longitude!
      }
    );

    return firstDistance - secondDistance;
  });
}

/**
 * تحميل المتاجر المعتمدة من جدول merchant_stores.
 *
 * is_approved = حالة الاشتراك/اعتماد الشراكة.
 * is_open = حالة نشاط المتجر حاليًا.
 *
 * Google Places يستخدم للمطابقة المساعدة فقط.
 */
export async function getNearbyStores(
  suppliedCoordinates?: CustomerCoordinates | null
): Promise<NearbyStore[]> {
  const customerCoordinates =
    suppliedCoordinates ?? getCustomerCoordinates();

  const { data, error } = await supabase
    .from('merchant_stores')
    .select(
      'id, store_name, latitude, longitude, is_approved, is_open'
    )
    .eq('is_approved', true);

  if (error) {
    console.error(
      'TAVILA stores loading error:',
      error
    );

    throw new Error('تعذر تحميل المتاجر حاليًا.');
  }

  const rows = (data || []) as MerchantStoreRow[];

  let googlePlaces: GooglePlaceResult[] = [];

  if (customerCoordinates) {
    googlePlaces = await searchGoogleNearbyPlaces(
      customerCoordinates
    );
  }

  const stores: NearbyStore[] = rows.map(store => {
    const nearbyGooglePlace = matchStoreWithGooglePlace(
      {
        id: store.id,
        name: store.store_name,
        latitude: store.latitude,
        longitude: store.longitude,
        isSubscribed: store.is_approved === true,
        isActive: store.is_open === true,
        canOrder:
          store.is_approved === true &&
          store.is_open === true
      },
      googlePlaces
    );

    return {
      id: store.id,
      name: store.store_name,
      latitude: store.latitude,
      longitude: store.longitude,
      isSubscribed: store.is_approved === true,
      isActive: store.is_open === true,
      canOrder:
        store.is_approved === true &&
        store.is_open === true,
      googlePlaceMatched: nearbyGooglePlace !== null,
      googlePlaceId: nearbyGooglePlace?.id ?? null
    };
  });

  return sortStoresByProximity(
    stores,
    customerCoordinates
  );
}

/**
 * المتاجر المعتمدة والمفتوحة التي يمكن الطلب منها.
 */
export async function getOrderableStores(): Promise<NearbyStore[]> {
  const stores = await getNearbyStores();

  return stores.filter(store => store.canOrder);
}

/**
 * معرفة هل توجد إحداثيات محفوظة للعميل.
 */
export function hasCustomerCoordinates(): boolean {
  return getCustomerCoordinates() !== null;
}

/**
 * إرجاع الإحداثيات المحفوظة دون طلب إذن جديد.
 */
export function getSavedCustomerCoordinates():
  | CustomerCoordinates
  | null {
  return getCustomerCoordinates();
}

/**
 * هل مفتاح Google Maps موجود في إعدادات المشروع؟
 */
export function isGoogleMapsConfigured(): boolean {
  return Boolean(GOOGLE_MAPS_API_KEY?.trim());
}
