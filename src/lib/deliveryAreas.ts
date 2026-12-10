/**
 * مناطق التوصيل ورسومها: قائمة بيملكها المدير العام من لوحة التحكم.
 * محفوظة في نفس كائن إعدادات اللوحة (ADMIN_SETTINGS_STORAGE_KEY) عشان تفضل
 * بعد إعادة التحميل، ومش مرتبطة بالمتصفح اللي اتظبطت منه.
 */
import { ADMIN_SETTINGS_STORAGE_KEY } from '../platformSettings';

export type DeliveryArea = {
  id: string;
  name: string;
  /** رسوم التوصيل بالجنيه للمنطقة دي. */
  fee: number;
};

export const DELIVERY_FEE_MIN = 35;
export const DELIVERY_FEE_MAX = 55;
export const DELIVERY_FEE_DEFAULT = 45;

/** فوق الرقم ده التوصيل مجاني. الرقم على إجمالي البضاعة بعد الخصم. */
export const FREE_DELIVERY_THRESHOLD = 1000;

export const normalizeAreaFee = (value: unknown): number => {
  const parsed = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(parsed)) return DELIVERY_FEE_DEFAULT;
  return Math.min(DELIVERY_FEE_MAX, Math.max(DELIVERY_FEE_MIN, Math.round(parsed * 100) / 100));
};

const readStore = (): Record<string, unknown> => {
  try {
    const raw = localStorage.getItem(ADMIN_SETTINGS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {};
  } catch {
    return {};
  }
};

export const readDeliveryAreas = (): DeliveryArea[] => {
  const stored = readStore().deliveryAreas;
  if (!Array.isArray(stored)) return [];
  return stored
    .map((row, index) => {
      const item = (row || {}) as Partial<DeliveryArea>;
      const name = typeof item.name === 'string' ? item.name.trim() : '';
      if (!name) return null;
      return {
        id: typeof item.id === 'string' && item.id ? item.id : `area-${index + 1}`,
        name,
        fee: normalizeAreaFee(item.fee)
      };
    })
    .filter((row): row is DeliveryArea => row !== null);
};

export const writeDeliveryAreas = (areas: DeliveryArea[]): DeliveryArea[] => {
  const clean = areas
    .map((area, index) => ({
      id: area.id || `area-${index + 1}`,
      name: area.name.trim(),
      fee: normalizeAreaFee(area.fee)
    }))
    .filter((area) => area.name !== '');
  try {
    const existing = readStore();
    localStorage.setItem(
      ADMIN_SETTINGS_STORAGE_KEY,
      JSON.stringify({ ...existing, deliveryAreas: clean })
    );
    window.dispatchEvent(new Event('tavila-delivery-areas-updated'));
  } catch {
    /* التخزين مش متاح */
  }
  return clean;
};

export const makeDeliveryAreaId = (): string =>
  `area-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

/** رسوم التوصيل الفعلية: صفر لو الطلب وصل حد التوصيل المجاني. */
export const deliveryFeeFor = (
  area: DeliveryArea | null,
  goodsTotalAfterDiscount: number | null
): { fee: number | null; free: boolean } => {
  if (goodsTotalAfterDiscount !== null && goodsTotalAfterDiscount >= FREE_DELIVERY_THRESHOLD) {
    return { fee: 0, free: true };
  }
  if (!area) return { fee: null, free: false };
  return { fee: normalizeAreaFee(area.fee), free: false };
};
