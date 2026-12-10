/**
 * مناطق التوصيل ورسومها: قائمة بيملكها المدير العام من لوحة التحكم.
 * محفوظة في نفس كائن إعدادات اللوحة (ADMIN_SETTINGS_STORAGE_KEY) عشان تفضل
 * بعد إعادة التحميل، ومش مرتبطة بالمتصفح اللي اتظبطت منه.
 */
import { ADMIN_SETTINGS_STORAGE_KEY } from '../platformSettings';

export type DeliveryArea = {
  id: string;
  name: string;
  /**
   * رسوم التوصيل بالجنيه للمنطقة دي زي ما الإدارة كتبتها.
   * null يعني الإدارة لسه ما حددتش رسوم، والمنطقة دي مش بتتختار في الدفع.
   */
  fee: number | null;
};

/**
 * الرسوم زي ما الإدارة كتبتها بالظبط: مفيش سقف ولا أرضية ولا رقم افتراضي.
 * أي قيمة مش رقم أو سالبة بترجع null، وnull معناها «الرسوم لسه متحددتش»،
 * مش إن الكود يحط رقم من عنده.
 */
export const parseAreaFee = (value: unknown): number | null => {
  if (value === null || value === undefined || value === '') return null;
  const parsed = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(parsed) || parsed < 0) return null;
  return Math.round(parsed * 100) / 100;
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
        fee: parseAreaFee(item.fee)
      };
    })
    .filter((row): row is DeliveryArea => row !== null);
};

export const writeDeliveryAreas = (areas: DeliveryArea[]): DeliveryArea[] => {
  const clean = areas
    .map((area, index) => ({
      id: area.id || `area-${index + 1}`,
      name: area.name.trim(),
      fee: parseAreaFee(area.fee)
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

/**
 * رسوم التوصيل بتتحصل على كل طلب. مفيش توصيل مجاني على أي مبلغ، ومفيش
 * استثناء: الحافز بيكو�� نقاط، ومش هنا.
 */
export const deliveryFeeFor = (
  area: DeliveryArea | null
): { fee: number | null } => {
  if (!area) return { fee: null };
  return { fee: parseAreaFee(area.fee) };
};
