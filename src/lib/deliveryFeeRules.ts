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
  areaName: string;
  /** null معناه المنطقة ممنوعة من التوصيل خالص. */
  flatFee: number | null;
  /** is_deliverable من السيرفر: false معناها مفيش توصيل للمنطقة. */
  isDeliverable: boolean;
  /** نفس القيمة بشكل واضح للواجهة: منطقة ممنوعة من التوصيل. */
  isExcluded: boolean;
};

/**
 * اسم المنطقة للمقارنة: بدون مسافات زايدة وبدون تشكيل، وبدون كلمة «حي» أو
 * «مدينة» في الأول. العنوان المحفوظ عند العميل بيكتب «حي الضواحي»، والقاعدة
 * اسمها «الضواحي»، فبنشيل الكلمة الزايدة قبل المطابقة. المطابقة نفسها باقية
 * بالاسم الكامل بعد التنضيف، مش بحث بالجزء.
 */
export const normalizeAreaName = (value: string): string =>
  (value || '')
    .replace(/[\u064B-\u0652\u0640]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^(?:حي|مدينة)(?:\s+|$)/u, '')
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
    };
    const raw = (row || {}) as Record<string, unknown>;
    const name =
      typeof item.area_name === 'string' ? item.area_name.trim() : '';
    if (!name) continue;
    // is_deliverable هي اللي بتقول المنطقة ليها توصيل ولا لأ. الرسوم null معناها
    // «لسه متحددتش»، وده مش نفس «مفيش توصيل». لو العلامة مش موجودة بنعتبر
    // المنطقة متاحة، عشان الصفوف القديمة ما تختفيش من القايمة.
    const fee = parseFee(item.flat_fee);
    const isDeliverable = raw.is_deliverable !== false;
    out.push({
      areaName: name,
      flatFee: fee,
      isDeliverable,
      isExcluded: !isDeliverable
    });
  }
  return out;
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

/** المنطقة ممنوعة من التوصيل (زي الجنوب والغرب وشرق بورسعيد). */
export const isAreaExcluded = (
  rules: DeliveryAreaRule[],
  areaName: string
): boolean => {
  const target = normalizeAreaName(areaName);
  if (!target) return false;
  const match = rules.find(
    (rule) => normalizeAreaName(rule.areaName) === target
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
    (rule) => normalizeAreaName(rule.areaName) === target
  );
  if (!match || !match.isDeliverable) return null;
  return match.flatFee !== null ? match.flatFee : null;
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
