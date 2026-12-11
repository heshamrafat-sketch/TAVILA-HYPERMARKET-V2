/**
 * رسوم التوصيل الرسمية: بتتقرا من جدول delivery_fee_rules على السيرفر.
 * الرقم اللي العميل بيدفعه بييجي من هنا، مش من إعدادات المتصفح.
 * إعدادات المتصفح فضلت محرر للمدير العام، لكنها مش مصدر السعر.
 */
import { hasConfiguredSupabase, supabase } from './supabase';

export type DeliveryFeeRule = {
  areaName: string;
  flatFee: number;
};

/** اسم المنطقة للمقارنة: بدون مسافات زايدة وبدون فرق في التشكيل. */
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

export const mapFeeRules = (rows: unknown): DeliveryFeeRule[] => {
  if (!Array.isArray(rows)) return [];
  const out: DeliveryFeeRule[] = [];
  for (const row of rows) {
    const item = (row || {}) as { area_name?: unknown; flat_fee?: unknown };
    const name = typeof item.area_name === 'string' ? item.area_name.trim() : '';
    const fee = parseFee(item.flat_fee);
    if (!name || fee === null) continue;
    out.push({ areaName: name, flatFee: fee });
  }
  return out;
};

/**
 * رسوم المنطقة من القواعد الرسمية. مفيش مطابقة = null، والطلب بيترفض.
 * مفيش رقم افتراضي ومفيش أقرب اسم.
 */
export const feeForAreaName = (
  rules: DeliveryFeeRule[],
  areaName: string
): number | null => {
  const target = normalizeAreaName(areaName);
  if (!target) return null;
  const match = rules.find((rule) => normalizeAreaName(rule.areaName) === target);
  return match ? match.flatFee : null;
};

export const readActiveFeeRules = async (): Promise<{
  ok: boolean;
  rules: DeliveryFeeRule[];
  reason?: string;
}> => {
  if (!hasConfiguredSupabase) return { ok: false, rules: [], reason: 'not_configured' };
  try {
    const { data, error } = await supabase
      .from('delivery_fee_rules')
      .select('area_name, flat_fee')
      .eq('active', true);
    if (error) return { ok: false, rules: [], reason: error.message };
    return { ok: true, rules: mapFeeRules(data) };
  } catch (err) {
    return {
      ok: false,
      rules: [],
      reason: err instanceof Error ? err.message : 'network'
    };
  }
};

/** حفظ قاعدة من لوحة المدير العام: نفس القائمة، والسعر بيتحفظ على السيرفر. */
export const upsertFeeRule = async (
  areaName: string,
  flatFee: number | null
): Promise<{ ok: boolean; reason?: string }> => {
  if (!hasConfiguredSupabase) return { ok: false, reason: 'not_configured' };
  const name = areaName.trim();
  if (!name) return { ok: false, reason: 'empty_name' };
  if (flatFee === null) {
    // بدون رسوم: القاعدة بتتشال، فالسيرفر بيرفض الطلبات للمنطقة دي.
    const { error } = await supabase
      .from('delivery_fee_rules')
      .delete()
      .eq('area_name', name);
    return error ? { ok: false, reason: error.message } : { ok: true };
  }
  const { error } = await supabase
    .from('delivery_fee_rules')
    .upsert(
      { area_name: name, flat_fee: flatFee, active: true },
      { onConflict: 'area_name' }
    );
  return error ? { ok: false, reason: error.message } : { ok: true };
};
