// محرك حساب النقاط: كل الحسابات هنا، ومفيش أي رقم محسوب في الكومبوننتس.
// النقاط بتتولد من الطلب المسلّم بس، وبتتصرف على حساب تافيلا.
// المعدل: كل ١ جنيه = نقطة، والنقطة = ٠٫٠٢ جنيه عند الاستبدال، يعني ٢٪ رجوع.
import type { PointsSettings } from './pointsSettings';
import { roundMoney } from './pointsFormat';

export type PointsEntryKind = 'earn' | 'redeem';

export type PointsReason =
  | 'welcome'
  | 'first_order'
  | 'order'
  | 'review'
  | 'invite'
  | 'invitee'
  | 'redeem_discount';

export type PointsLedgerEntry = {
  id: string;
  date: string;
  kind: PointsEntryKind;
  reason: PointsReason;
  points: number;
  labelAr: string;
  labelEn: string;
  orderRef?: string;
  demo?: boolean;
};

export const roundEgp = roundMoney;

/** نقاط الطلب = قيمة الطلب ÷ كل كام جنيه للنقطة، لأقل عدد صحيح. */
export const pointsForOrderTotal = (
  orderTotal: number,
  settings: PointsSettings
): number => {
  if (!Number.isFinite(orderTotal) || orderTotal <= 0) return 0;
  if (settings.egpPerPoint <= 0) return 0;
  return Math.floor(orderTotal / settings.egpPerPoint);
};

/** قيمة النقاط بالجنيه عند الاستبدال. */
export const egpValueOfPoints = (
  points: number,
  settings: PointsSettings
): number => {
  if (!Number.isFinite(points) || points <= 0) return 0;
  return roundEgp(points * settings.pointValueEgp);
};

/** كام نقطة محتاجة عشان تغطي مبلغ معين. */
export const pointsForEgp = (egp: number, settings: PointsSettings): number => {
  if (!Number.isFinite(egp) || egp <= 0 || settings.pointValueEgp <= 0) return 0;
  return Math.ceil(egp / settings.pointValueEgp);
};

/** نسبة الرجوع الفعلية للعميل: قيمة النقطة ÷ الجنيه المطلوب للنقطة. */
export const effectiveCashbackPercent = (settings: PointsSettings): number => {
  if (settings.egpPerPoint <= 0) return 0;
  return Number(
    ((settings.pointValueEgp / settings.egpPerPoint) * 100).toFixed(2)
  );
};

/** كام نقطة بتطلع من طلب مسلّم، وكام بتساوي بالجنيه. */
export type OrderPointsReward = {
  orderTotal: number;
  points: number;
  valueEgp: number;
  /** قيمة النقاط كنسبة من الطلب */
  percentOfOrder: number;
};

export const orderPointsReward = (
  orderTotal: number,
  settings: PointsSettings
): OrderPointsReward => {
  const safeTotal = Number.isFinite(orderTotal) && orderTotal > 0 ? orderTotal : 0;
  const points = pointsForOrderTotal(safeTotal, settings);
  const valueEgp = egpValueOfPoints(points, settings);
  return {
    orderTotal: safeTotal,
    points,
    valueEgp,
    percentOfOrder:
      safeTotal > 0 ? Number(((valueEgp / safeTotal) * 100).toFixed(2)) : 0
  };
};

/** مكافأة أول طلب: نقاط ثابتة، مش نسبة خصم. */
export type FirstOrderBonus = {
  points: number;
  valueEgp: number;
  /** نقاط الطلب نفسه (من غير الهدية) */
  orderPoints: number;
  /** إجمالي النقاط اللي بتطلع من أول طلب */
  totalPoints: number;
  totalValueEgp: number;
};

export const firstOrderBonusFor = (
  orderTotal: number,
  settings: PointsSettings
): FirstOrderBonus => {
  const orderPoints = pointsForOrderTotal(orderTotal, settings);
  const points = Math.max(0, settings.firstOrderBonusPoints);
  const totalPoints = orderPoints + points;
  return {
    points,
    valueEgp: egpValueOfPoints(points, settings),
    orderPoints,
    totalPoints,
    totalValueEgp: egpValueOfPoints(totalPoints, settings)
  };
};

/** تكلفة استبدال بالنقاط: كام بتطلع من جيب تافيلا. */
export type RedemptionCost = {
  points: number;
  valueEgp: number;
  /** قيمة الاستبدال كنسبة من متوسط طلب، للعرض في لوحة الإدارة */
  percentOfOrder: number;
};

export const redemptionCost = (
  points: number,
  orderTotal: number,
  settings: PointsSettings
): RedemptionCost => {
  const valueEgp = egpValueOfPoints(points, settings);
  return {
    points,
    valueEgp,
    percentOfOrder:
      orderTotal > 0 ? Number(((valueEgp / orderTotal) * 100).toFixed(2)) : 0
  };
};

export type PointsSummary = {
  earned: number;
  redeemed: number;
  balance: number;
  redeemedEgp: number;
  /** تكلفة النقاط على تافيلا بالجنيه: اللي اتصرف + اللي لسه رصيد */
  costToTavilaEgp: number;
  /** النقاط مش بتتحمّل على التاجر، فالرقم ده دايمًا صفر */
  merchantCostEgp: number;
};

export const summarizePoints = (
  entries: PointsLedgerEntry[],
  settings: PointsSettings
): PointsSummary => {
  const earned = entries
    .filter((entry) => entry.kind === 'earn')
    .reduce((total, entry) => total + entry.points, 0);
  const redeemed = entries
    .filter((entry) => entry.kind === 'redeem')
    .reduce((total, entry) => total + entry.points, 0);
  const balance = earned - redeemed;
  return {
    earned,
    redeemed,
    balance,
    redeemedEgp: egpValueOfPoints(redeemed, settings),
    costToTavilaEgp: egpValueOfPoints(earned, settings),
    merchantCostEgp: 0
  };
};

export const pointsBalance = (entries: PointsLedgerEntry[]): number =>
  entries.reduce(
    (total, entry) =>
      entry.kind === 'earn' ? total + entry.points : total - entry.points,
    0
  );

/**
 * هل العرض بيتطبق على القسم ده؟
 * القايمة فاضية = كل الأقسام. القايمة نفسها بتتكتب من لوحة الإدارة،
 * ومفيش أقسام متحددة في الكود.
 */
export const rewardAppliesToCategory = (
  category: string | null | undefined,
  settings: PointsSettings
): boolean => {
  const scope = settings.rewardCategoryScope;
  if (!scope.length) return true;
  if (!category) return false;
  const key = category.trim().toLowerCase();
  return scope.some((item) => item.trim().toLowerCase() === key);
};

/** كل الأقسام اللي العرض شغال عليها، للعرض في لوحة الإدارة. */
export const rewardScopeLabel = (settings: PointsSettings): string => {
  if (!settings.rewardCategoryScope.length) return 'كل الأقسام';
  return settings.rewardCategoryScope.join(' · ');
};
