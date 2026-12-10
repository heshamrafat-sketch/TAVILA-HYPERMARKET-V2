/**
 * النقاط بتتعرض فلوس، مش رقم لوحده: ٥٠ نقطة = ١ جنيه.
 * المستخدم بيشوف «١٢٣ نقطة = ٢.٤٦ ج».
 * لسه مفيش مكان في واجهة العميل بيعرض نقاط، فالدالة دي جاهزة لأول مكان
 * يظهر فيه، ومحسومة من مكان واحد بدل ما كل شاشة تحسب لوحدها.
 */

export const POINTS_PER_POUND = 50;

const trimMoney = (value: number): string =>
  Number.isInteger(value)
    ? String(value)
    : value.toFixed(2).replace(/\.?0+$/, '');

/** قيمة النقاط بالجنيه، من غير تقريب مخفي. */
export const pointsToMoney = (points: number): number => {
  if (!Number.isFinite(points) || points <= 0) return 0;
  return points / POINTS_PER_POUND;
};

/** «١٢٣ نقطة = ٢.٤٦ ج» أو null لو مفيش نقاط تستاهل العرض. */
export const pointsWithMoney = (
  points: number | null | undefined
): string | null => {
  if (typeof points !== 'number' || !Number.isFinite(points) || points <= 0) {
    return null;
  }
  const rounded = Math.floor(points);
  if (rounded <= 0) return null;
  return `${rounded} نقطة = ${trimMoney(pointsToMoney(rounded))} ج`;
};
