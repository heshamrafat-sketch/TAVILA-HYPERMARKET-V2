/**
 * حاجتين صغيرين بيقعدوا تحت السعر في الكارت وصفحة المنتج:
 * سعر الوحدة (الكيلو/اللتر) وشارة التوفير من مرجع سوق مؤرخ.
 *
 * القاعدة الأساسية: لو الحساب مش نظيف، منعرضش حاجة. سعر كيلو غلط أسوأ من
 * إننا نسيب المكان فاضي.
 */

const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';

const toLatinDigits = (input: string): string =>
  input.replace(/[٠-٩]/g, (d) => String(AR_DIGITS.indexOf(d)));

type PackParse = { baseAmount: number; unit: 'كجم' | 'لتر' };

const UNIT_PATTERNS: Array<{
  re: RegExp;
  unit: 'كجم' | 'لتر';
  factor: number;
}> = [
  { re: /^(كجم|كج|كيلو|كيلوجرام|كيلوجرامات)$/, unit: 'كجم', factor: 1000 },
  { re: /^(جم|جرام|جرامات|غرام)$/, unit: 'كجم', factor: 1 },
  { re: /^(لتر|لترات|ليتر)$/, unit: 'لتر', factor: 1000 },
  { re: /^(مل|ملي|مليلتر|مليلترات|مليليتر)$/, unit: 'لتر', factor: 1 }
];

/**
 * بتقرا حجم العبوة من نص زي «1 لتر» أو «500 مل» أو «12 × 105 جم».
 * بترجع null لأي حاجة مش واضحة: المدى (850–1000 جم)، من غير وحدة، أو وحدة
 * مش وزن/سائل.
 */
export const parsePackSize = (
  raw: string | null | undefined
): PackParse | null => {
  if (!raw) return null;
  const text = toLatinDigits(String(raw))
    .replace(/[،,]/g, '.')
    .replace(/\s+/g, ' ')
    .trim();
  if (!text) return null;
  // المدى مش عبوة محددة، فمفيش سعر وحدة.
  if (/[–—\-]/.test(text)) return null;

  const single = text.match(/^(\d+(?:\.\d+)?)\s*([^\d\s].*)$/);
  const multi = text.match(
    /^(\d+)\s*[x×]\s*(\d+(?:\.\d+)?)\s*([^\d\s].*)$/
  );

  const readUnit = (label: string) => {
    const clean = label.trim().replace(/\.$/, '');
    return UNIT_PATTERNS.find((entry) => entry.re.test(clean)) || null;
  };

  if (multi) {
    const count = Number(multi[1]);
    const each = Number(multi[2]);
    const unit = readUnit(multi[3]);
    if (!unit || !Number.isFinite(count) || !Number.isFinite(each)) return null;
    if (count <= 0 || each <= 0) return null;
    return { baseAmount: count * each * unit.factor, unit: unit.unit };
  }

  if (single) {
    const amount = Number(single[1]);
    const unit = readUnit(single[2]);
    if (!unit || !Number.isFinite(amount) || amount <= 0) return null;
    return { baseAmount: amount * unit.factor, unit: unit.unit };
  }

  return null;
};

const trimMoney = (value: number): string =>
  Number.isInteger(value)
    ? String(value)
    : value.toFixed(2).replace(/\.?0+$/, '');

/**
 * «الكيلو بـ 48.99 ج» أو «اللتر بـ 12.5 ج»، أو null لو العبوة مش واضحة.
 * السعر لازم يكون سعر البيع الفعلي اللي هيتحسب، مش سعر الرف.
 */
/**
 * هل المنتج ده بيتباع بالوزن أصلاً؟
 * سعر الكيلو معناه حاجة واحدة بس: المنتج بيتوزن. المنتج بالقطعة أو العلبة أو
 * الطقم (بيرونة رضاعة ٢٥٠ مل، طقم أكواب، طقم طاسات) ملوش سعر كيلو، وحسابه
 * بيطلع رقم غلط على الشاشة.
 */
// القسم الفرعي هو اللي بيقول إن الصنف بيتوزن (خضار/فاكهة/لحوم/دواجن/سمك)،
// لأن القسم الكبير بيجمع معاهم المعلبات والعبوات.
const WEIGHT_SUBDIVISION =
  /(خضروات|فاكهة|لحوم|دواجن|أسماك|سمك|مكسرات|بقوليات)/;

/** كلمات بتقول إن البيع بالقطعة/العلبة/الطقم مهما كان الحجم مكتوب. */
const PIECE_WORDS = /(قطعة|قطع|طقم|عبوة|علبة|كرتونة|باكت|عدد|×|x\s*\d)/;

export const soldByWeight = (
  subdivision: string | null | undefined,
  name: string | null | undefined,
  packSize: string | null | undefined
): boolean => {
  const clean = String(subdivision || '').trim();
  if (!WEIGHT_SUBDIVISION.test(clean)) return false;
  const haystack = `${name || ''} ${packSize || ''}`;
  if (PIECE_WORDS.test(haystack)) return false;
  return true;
};

export const unitPriceLabel = (
  price: number | null | undefined,
  packSize: string | null | undefined,
  context?: { subdivision?: string | null; name?: string | null }
): string | null => {
  if (typeof price !== 'number' || !(price > 0)) return null;
  if (!soldByWeight(context?.subdivision, context?.name, packSize)) return null;
  const pack = parsePackSize(packSize);
  if (!pack) return null;
  const perUnit = (price / pack.baseAmount) * 1000;
  if (!Number.isFinite(perUnit) || perUnit <= 0) return null;
  const label = pack.unit === 'كجم' ? 'الكيلو' : 'اللتر';
  return `${label} بـ ${trimMoney(perUnit)} ج`;
};

export type ReferencePriceFacts = {
  price: number | null | undefined;
  referencePrice?: number | null;
  referenceSourceUrl?: string | null;
  referenceDate?: string | null;
};

export type SavingsBadge = { saving: number; text: string };

/**
 * شارة التوفير: بترجع حاجة بس لو المرجع موجود بالكامل (سعر + مصدر + تاريخ)
 * والمرجع أغلى من سعرنا. أي نقص، أو إننا مش أرخص، معناها مفيش شارة خالص.
 * مفيش رقم بيتألف هنا ولا سعر مرجع بيتقدر.
 */
export const savingsBadge = (
  facts: ReferencePriceFacts
): SavingsBadge | null => {
  const { price, referencePrice, referenceSourceUrl, referenceDate } = facts;
  if (typeof price !== 'number' || !(price > 0)) return null;
  if (typeof referencePrice !== 'number' || !(referencePrice > 0)) return null;
  if (!referenceSourceUrl || !String(referenceSourceUrl).trim()) return null;
  if (!referenceDate || !String(referenceDate).trim()) return null;
  const saving = referencePrice - price;
  if (!(saving > 0)) return null;
  return { saving, text: `وفّر ${trimMoney(saving)} ج` };
};
