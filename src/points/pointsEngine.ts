// محرك حساب النقاط: كل الحسابات هنا، ومفيش أي رقم محسوب في الكومبوننتس.
// النقاط بتتولد من الطلب المسلّم بس، وبتتصرف على حساب تافيلا.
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
  | 'redeem_discount'
  | 'redeem_delivery';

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
export const pointsForEgp = (
  egp: number,
  settings: PointsSettings
): number => {
  if (!Number.isFinite(egp) || egp <= 0 || settings.pointValueEgp <= 0) return 0;
  return Math.ceil(egp / settings.pointValueEgp);
};

export const pointsBalance = (entries: PointsLedgerEntry[]): number =>
  entries.reduce(
    (total, entry) =>
      entry.kind === 'earn' ? total + entry.points : total - entry.points,
    0
  );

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

export type FirstOrderReward = {
  /** قيمة الطلب اللي بنحسب عليه */
  orderTotal: number;
  /** هامش الطلب بالجنيه */
  marginEgp: number;
  /** حصة الخصم من الهامش كنسبة */
  marginSharePercent: number;
  /** الخصم الفعلي بالجنيه = هامش الطلب × حصة الخصم */
  discountEgp: number;
  /** نسبة الخصم من قيمة الطلب، محسوبة من الهامش، للعرض للعميل */
  discountPercentOfOrder: number;
  /** الطلب فوق حد التوصيل المجاني، فالتوصيل مجاني زي أي طلب */
  freeDelivery: boolean;
  /** الحد اللي فوقه التوصيل مجاني، من الإعدادات */
  freeDeliveryThresholdEgp: number;
  /** العميل بيدفع التوصيل في الحالة دي (الطلب تحت الحد) */
  customerPaysDelivery: boolean;
  /** تكلفة التوصيل اللي تافيلا بتتحمّلها لو التوصيل مجاني، من أرخص منطقة */
  deliveryCostMinEgp: number;
  /** نفس التكلفة من أغلى منطقة */
  deliveryCostMaxEgp: number;
  /** نقاط الطلب قبل المضاعفة */
  basePoints: number;
  /** نقاط الطلب بعد المضاعفة */
  earnedPoints: number;
  /** النقاط الزيادة اللي جت من المضاعفة */
  bonusPoints: number;
  /** قيمة النقاط الزيادة بالجنيه */
  bonusPointsValueEgp: number;
  /** إجمالي اللي بيتحمّله تافيلا على أول طلب (بأغلى رسم توصيل) */
  costToTavilaEgp: number;
  /** نفس الإجمالي بأرخص رسم توصيل */
  costToTavilaMinEgp: number;
  /** نص الهامش اللي بيفضل لتافيلا بعد الخصم */
  keptMarginEgp: number;
  /** الهامش الباقي فعليًا بعد الخصم والتوصيل والنقاط */
  marginAfterCostEgp: number;
  /** هل تكلفة أول طلب عدّت هامش الطلب */
  exceedsMargin: boolean;
};

/** التوصيل مجاني لأي طلب فوق الحد، وده مش عرض خاص بأول طلب. */
export const qualifiesForFreeDelivery = (
  orderTotal: number,
  settings: PointsSettings
): boolean => {
  const threshold = settings.freeDeliveryThresholdEgp;
  if (!Number.isFinite(threshold) || threshold <= 0) return true;
  return orderTotal >= threshold;
};

/**
 * عرض أول طلب: الخصم = نص هامش الطلب (٥٠٪ من الهامش، والنسبة دي إعداد)،
 * والنص التاني بيفضل لتافيلا. ومعاه نقاط مضاعفة بس.
 * التوصيل مش جزء من عرض أول طلب: أي طلب فوق حد التوصيل المجاني بيتوصّل مجانًا،
 * وأول طلب تحت الحد بيدفع التوصيل زي أي طلب.
 */
export const firstOrderRewardFor = (
  orderTotal: number,
  settings: PointsSettings
): FirstOrderReward => {
  const safeTotal = Number.isFinite(orderTotal) && orderTotal > 0 ? orderTotal : 0;
  const marginEgp = roundEgp((safeTotal * settings.orderMarginPercent) / 100);
  const sharePercent = Math.min(
    Math.max(settings.firstOrderMarginSharePercent, 0),
    100
  );
  const discountEgp = roundEgp((marginEgp * sharePercent) / 100);
  const basePoints = pointsForOrderTotal(safeTotal, settings);
  const multiplier = Math.max(1, settings.firstOrderPointsMultiplier);
  const earnedPoints = Math.round(basePoints * multiplier);
  const bonusPoints = earnedPoints - basePoints;
  const bonusPointsValueEgp = egpValueOfPoints(bonusPoints, settings);
  const freeDelivery = qualifiesForFreeDelivery(safeTotal, settings);
  const feeMin = Math.min(settings.deliveryFeeMinEgp, settings.deliveryFeeMaxEgp);
  const feeMax = Math.max(settings.deliveryFeeMinEgp, settings.deliveryFeeMaxEgp);
  const deliveryCostMinEgp = freeDelivery ? feeMin : 0;
  const deliveryCostMaxEgp = freeDelivery ? feeMax : 0;
  const costToTavilaMinEgp = roundEgp(
    discountEgp + deliveryCostMinEgp + bonusPointsValueEgp
  );
  const costToTavilaEgp = roundEgp(
    discountEgp + deliveryCostMaxEgp + bonusPointsValueEgp
  );
  return {
    orderTotal: safeTotal,
    marginEgp,
    marginSharePercent: sharePercent,
    discountEgp,
    discountPercentOfOrder:
      safeTotal > 0 ? Number(((discountEgp / safeTotal) * 100).toFixed(1)) : 0,
    freeDelivery,
    freeDeliveryThresholdEgp: settings.freeDeliveryThresholdEgp,
    customerPaysDelivery: !freeDelivery,
    deliveryCostMinEgp,
    deliveryCostMaxEgp,
    basePoints,
    earnedPoints,
    bonusPoints,
    bonusPointsValueEgp,
    costToTavilaEgp,
    costToTavilaMinEgp,
    keptMarginEgp: roundEgp(marginEgp - discountEgp),
    marginAfterCostEgp: roundEgp(marginEgp - costToTavilaEgp),
    exceedsMargin: costToTavilaEgp > marginEgp
  };
};

export type DeliveryRewardEconomics = {
  /** عدد النقاط اللي بتتشال مقابل توصيل مجاني */
  points: number;
  /** قيمة النقاط دي بالجنيه */
  pointsValueEgp: number;
  /** اللي التوصيل بيكلفه فعلاً، حسب المنطقة */
  feeMinEgp: number;
  feeMaxEgp: number;
  /** عدد النقاط العادل لو الرس = أرخص/أغلى منطقة */
  fairPointsMin: number;
  fairPointsMax: number;
  /** الفرق بين اللي بيتحمّله تافيلا وقيمة النقاط المخصومة */
  gapMinEgp: number;
  gapMaxEgp: number;
};

/** اقتصاد مكافأة التوصيل المجاني: بتكلف تافيلا رسم المندوب، وبتوفر للعميل نفس الرسم. */
export const deliveryRewardEconomics = (
  settings: PointsSettings
): DeliveryRewardEconomics => {
  const points = Math.max(0, settings.freeDeliveryPoints);
  const feeMin = Math.min(settings.deliveryFeeMinEgp, settings.deliveryFeeMaxEgp);
  const feeMax = Math.max(settings.deliveryFeeMinEgp, settings.deliveryFeeMaxEgp);
  const pointsValueEgp = egpValueOfPoints(points, settings);
  return {
    points,
    pointsValueEgp,
    feeMinEgp: feeMin,
    feeMaxEgp: feeMax,
    fairPointsMin: pointsForEgp(feeMin, settings),
    fairPointsMax: pointsForEgp(feeMax, settings),
    gapMinEgp: roundEgp(feeMin - pointsValueEgp),
    gapMaxEgp: roundEgp(feeMax - pointsValueEgp)
  };
};

/** نسبة الخصم من قيمة أول طلب، محسوبة من هامش الطلب وحصته، للعرض للعميل. */
export const firstOrderDiscountPercentOfOrder = (
  settings: PointsSettings
): number => {
  const sharePercent = Math.min(
    Math.max(settings.firstOrderMarginSharePercent, 0),
    100
  );
  const percent =
    (Math.max(settings.orderMarginPercent, 0) * sharePercent) / 100;
  return Number(percent.toFixed(1));
};

/** النقاط اللي بياخدها العميل على طلب مسلّم، ومضاعفتها لو ده أول طلب. */
export const pointsForDeliveredOrder = (
  orderTotal: number,
  isFirstOrder: boolean,
  settings: PointsSettings
): { base: number; multiplier: number; total: number } => {
  const base = pointsForOrderTotal(orderTotal, settings);
  const multiplier = isFirstOrder
    ? Math.max(1, settings.firstOrderPointsMultiplier)
    : 1;
  return { base, multiplier, total: Math.round(base * multiplier) };
};
