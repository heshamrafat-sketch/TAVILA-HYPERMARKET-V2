/**
 * رسوم التوصيل الرسمية: بتتقرا من دالة السيرفر list_delivery_areas()،
 * والجدول نفسه مقفول على الطاقم. الرقم اللي العميل بيدفعه بييجي من هنا.
 *
 * شكل القراءة: area_name (نص أو null للافتراضي)، flat_fee، is_default.
 * الافتراضي بيرجع area_name = null، والواجهة بتبعت null ومبتخترعش اسم.
 */
import { hasConfiguredSupabase, supabase } from './supabase';

export type DeliveryAreaRule = {
  /** null معناه القاعدة الافتراضية للمحافظة (بقت للتوافق بس). */
  areaName: string | null;
  /** null معناه المنطقة ممنوعة من التوصيل خالص. */
  flatFee: number | null;
  isDefault: boolean;
  /** منطقة مفيش توصيل لها: مش بتتختار، والطلب عليها بيترفض. */
  isExcluded: boolean;
};

/** اسم المنطقة للمقارنة: بدون مسافات زايدة وبدون تشكيل. */
export const normalizeAreaName = (value: string): string =>
  (value || '')
    .replace(/[\u064B-\u0652\u0640]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

const parseFee = (value: unknown): number | null => {
  if (value === null || value === undefined || value === '') return null;
  const parsed = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(parsed) || parsed < 0) return null;
  return Math.round(parsed * 100) / 100;
};

export const mapAreaRules = (rows: unknown): DeliveryAreaRule[] => {
  if (!Array.isArray(rows)) return [];
  const out: DeliveryAreaRule[] = [];
  for (const row of rows) {
    const item = (row || {}) as {
      area_name?: unknown;
      flat_fee?: unknown;
      is_default?: unknown;
    };
    const raw = (row || {}) as Record<string, unknown>;
    const isDefault = item.is_default === true;
    const name =
      typeof item.area_name === 'string' ? item.area_name.trim() : '';
    if (!isDefault && !name) continue;
    // مفيش سعر: يا إما المنطقة ممنوعة من التوصيل، يا إما الرسوم لسه متحددتش.
    // الدالة لو رجّعت علامة صريحة بنمشي عليها، وإلا null معناها ممنوع.
    const fee = parseFee(item.flat_fee);
    const deliverableFlag = raw.is_deliverable ?? raw.deliverable ?? raw.is_served;
    const isExcluded =
      fee === null &&
      (deliverableFlag === false || deliverableFlag === undefined || deliverableFlag === null);
    out.push({
      areaName: isDefault ? null : name,
      flatFee: fee,
      isDefault,
      isExcluded
    });
  }
  return out;
};

/** الرسوم الافتراضية للمحافظة، أو null لو مفيش قاعدة افتراضية. */
export const defaultAreaFee = (rules: DeliveryAreaRule[]): number | null => {
  const rule = rules.find((row) => row.isDefault);
  return rule && rule.flatFee !== null ? rule.flatFee : null;
};

/**
 * أسماء أخطاء السيرفر زي ما اتفق عليها مع وكيل قاعدة البيانات. ده المكان الوحيد
 * اللي بيتحدد فيه الاسم، وأي اسم جديد بيتضاف هنا وبس.
 */
export const SERVER_ERROR_NAMES = {
  noDeliveryForArea: 'no_delivery_for_area',
  deliveryAreaRequired: 'delivery_area_required'
} as const;

export const isUncoveredAreaError = (reason?: string | null): boolean =>
  (reason || '').trim() === SERVER_ERROR_NAMES.noDeliveryForArea;

/** المنطقة ممنوعة من التوصيل (زي الجنوب وغرب بورسعيد وشرق بورسعيد). */
export const isAreaExcluded = (
  rules: DeliveryAreaRule[],
  areaName: string
): boolean => {
  const target = normalizeAreaName(areaName);
  if (!target) return false;
  const match = rules.find(
    (rule) => rule.areaName !== null && normalizeAreaName(rule.areaName) === target
  );
  return Boolean(match && match.isExcluded);
};

/**
 * رسوم منطقة بالاسم من القواعد الرسمية. مفيش مطابقة = null.
 * مفيش رقم افتراضي ومفيش أقرب اسم؛ الافتراضي بيختاره العميل بنفسه.
 */
export const feeForAreaName = (
  rules: DeliveryAreaRule[],
  areaName: string
): number | null => {
  const target = normalizeAreaName(areaName);
  if (!target) return null;
  const match = rules.find(
    (rule) => rule.areaName !== null && normalizeAreaName(rule.areaName) === target
  );
  return match && match.flatFee !== null ? match.flatFee : null;
};

export const readDeliveryAreaRules = async (): Promise<{
  ok: boolean;
  rules: DeliveryAreaRule[];
  reason?: string;
}> => {
  if (!hasConfiguredSupabase) return { ok: false, rules: [], reason: 'not_configured' };
  try {
    const { data, error } = await supabase.rpc('list_delivery_areas');
    if (error) return { ok: false, rules: [], reason: error.message };
    return { ok: true, rules: mapAreaRules(data) };
  } catch (err) {
    return {
      ok: false,
      rules: [],
      reason: err instanceof Error ? err.message : 'network'
    };
  }
};

/** حفظ رسوم منطقة من لوحة المدير العام: دالة السيرفر بتتحقق إنه GM. */
export const setDeliveryFee = async (
  areaName: string,
  flatFee: number | null
): Promise<{ ok: boolean; reason?: string }> => {
  if (!hasConfiguredSupabase) return { ok: false, reason: 'not_configured' };
  const name = areaName.trim();
  if (!name) return { ok: false, reason: 'empty_name' };
  try {
    const { error } = await supabase.rpc('set_delivery_fee', {
      p_area: name,
      p_flat_fee: flatFee
    });
    return error ? { ok: false, reason: error.message } : { ok: true };
  } catch (err) {
    return { ok: false, reason: err instanceof Error ? err.message : 'network' };
  }
};

/** تشغيل/إيقاف منطقة من نفس مسار المدير العام. */
export const setDeliveryAreaActive = async (
  areaName: string,
  active: boolean
): Promise<{ ok: boolean; reason?: string }> => {
  if (!hasConfiguredSupabase) return { ok: false, reason: 'not_configured' };
  const name = areaName.trim();
  if (!name) return { ok: false, reason: 'empty_name' };
  try {
    const { error } = await supabase.rpc('set_delivery_area_active', {
      p_area: name,
      p_active: active
    });
    return error ? { ok: false, reason: error.message } : { ok: true };
  } catch (err) {
    return { ok: false, reason: err instanceof Error ? err.message : 'network' };
  }
};
