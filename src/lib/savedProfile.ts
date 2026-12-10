/**
 * بيانات التوصيل المحفوظة للعميل: تتفضل تلقائيًا في الشيك أوت، وتخلي الطلب
 * الجاي خطوة واحدة. محفوظة على المتصفح ده بس (localStorage) لحد ما يبقى فيه
 * حساب عميل على السيرفر.
 */

export type SavedDeliveryProfile = {
  name: string;
  phone: string;
  governorate: string;
  city: string;
  district: string;
  street: string;
  building: string;
  landmark: string;
  latitude: number | null;
  longitude: number | null;
  updatedAt: string;
};

export const SAVED_PROFILE_KEY = 'tavila-saved-delivery-profile-v1';

const clean = (value: unknown): string =>
  typeof value === 'string' ? value.trim() : '';

export const readSavedProfile = (): SavedDeliveryProfile | null => {
  try {
    const raw = localStorage.getItem(SAVED_PROFILE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedDeliveryProfile>;
    const profile: SavedDeliveryProfile = {
      name: clean(parsed.name),
      phone: clean(parsed.phone),
      governorate: clean(parsed.governorate),
      city: clean(parsed.city),
      district: clean(parsed.district),
      street: clean(parsed.street),
      building: clean(parsed.building),
      landmark: clean(parsed.landmark),
      latitude:
        typeof parsed.latitude === 'number' ? parsed.latitude : null,
      longitude:
        typeof parsed.longitude === 'number' ? parsed.longitude : null,
      updatedAt: clean(parsed.updatedAt)
    };

    if (!profile.name || !profile.phone || !profile.city) return null;
    return profile;
  } catch {
    return null;
  }
};

export const saveProfile = (
  profile: Omit<SavedDeliveryProfile, 'updatedAt'>
): SavedDeliveryProfile | null => {
  const next: SavedDeliveryProfile = {
    ...profile,
    updatedAt: new Date().toISOString()
  };
  try {
    localStorage.setItem(SAVED_PROFILE_KEY, JSON.stringify(next));
    return next;
  } catch {
    return null;
  }
};

export const clearSavedProfile = (): void => {
  try {
    localStorage.removeItem(SAVED_PROFILE_KEY);
  } catch {
    // تجاهل: مفيش حاجة نقدر نعملها لو التخزين مقفول.
  }
};

/** العنوان في سطر واحد للعرض المختصر. */
export const profileAddressLine = (profile: SavedDeliveryProfile): string =>
  [profile.district, profile.street, profile.building]
    .filter(Boolean)
    .join('، ') || [profile.city, profile.governorate].filter(Boolean).join('، ');
