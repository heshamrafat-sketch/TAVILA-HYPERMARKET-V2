// تنسيق أرقام النقاط والفلوس في مكان واحد، عشان كل الشاشات تقرا من نفس الدالة.
// الجنيه بيتقرب لأقرب قرش (منزلتين عشريتين) بالتقريب النص لفوق:
// 6.545 تصبح 6.55، و6.554 تصبح 6.55، و6.555 تصبح 6.56.
// الفلوس بتتعرض بأرقام لاتينية عشان تبقى واضحة ومطابقة للوحة الإدارة،
// والنقاط بتتعرض بأرقام عربية في الواجهة العربية.

export const MONEY_ROUNDING_NOTE =
  'round half up to the nearest piastre (2 decimals)';

export const roundMoney = (value: number): number => {
  if (!Number.isFinite(value)) return 0;
  const sign = value < 0 ? -1 : 1;
  const absolute = Math.abs(value);
  return (sign * Math.round((absolute + Number.EPSILON) * 100)) / 100;
};

/** عدد النقاط: أرقام عربية في الواجهة العربية، ولاتينية في الإنجليزية. */
export const formatPoints = (value: number, language: 'ar' | 'en' = 'ar'): string => {
  const safe = Number.isFinite(value) ? value : 0;
  return safe.toLocaleString(language === 'ar' ? 'ar-EG' : 'en-US');
};

/**
 * المبالغ بالجنيه: منزلتين على الأكثر، والرقم الصحيح من غير كسور.
 * كل الأرقام بأرقام عربية في الواجهة العربية، ولاتينية في الإنجليزية.
 */
export const formatMoney = (value: number, language: 'ar' | 'en' = 'ar'): string => {
  const rounded = roundMoney(value);
  const hasFraction = Math.abs(rounded - Math.round(rounded)) >= 0.005;
  return rounded.toLocaleString(language === 'ar' ? 'ar-EG' : 'en-US', {
    minimumFractionDigits: hasFraction ? 2 : 0,
    maximumFractionDigits: hasFraction ? 2 : 0
  });
};

/** مبلغ + حرف الجر «ج». */
export const formatMoneyEgp = (value: number, language: 'ar' | 'en' = 'ar'): string =>
  `${formatMoney(value, language)} ج`;

/** مدى مبلغ: رقم واحد لو الطرفين زي بعض، وغير كده «من X لـ Y» بالعربي. */
export const formatMoneyRange = (
  min: number,
  max: number,
  language: 'ar' | 'en' = 'ar'
): string => {
  const lo = formatMoney(Math.min(min, max), language);
  const hi = formatMoney(Math.max(min, max), language);
  if (lo === hi) return lo;
  return language === 'ar' ? `من ${lo} لـ ${hi}` : `${lo}–${hi}`;
};

/** نفس الحاجة لعدد النقاط. */
export const formatPointsRange = (
  min: number,
  max: number,
  language: 'ar' | 'en' = 'ar'
): string => {
  const lo = formatPoints(Math.min(min, max), language);
  const hi = formatPoints(Math.max(min, max), language);
  if (lo === hi) return lo;
  return language === 'ar' ? `من ${lo} لـ ${hi}` : `${lo}–${hi}`;
};
