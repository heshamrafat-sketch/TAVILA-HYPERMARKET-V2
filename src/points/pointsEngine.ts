// محرك حساب النقاط: كل الحسابات هنا، ومفيش أي رقم محسوب في الكومبوننتس.
// النقاط بتتولد من الطلب المسلّم بس، وبتتصرف على حساب تافيلا.
import type { PointsSettings } from './pointsSettings';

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

export const roundEgp = (value: number): number =>
  Math.round((Number.isFinite(value) ? value : 0) * 100) / 100;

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

/** النقاط اللي بياخدها العميل على طلب مسلّم، مع مكافأة أول طلب لو ده أول طلب. */
export const pointsForDeliveredOrder = (
  orderTotal: number,
  isFirstOrder: boolean,
  settings: PointsSettings
): { base: number; firstOrder: number; total: number } => {
  const base = pointsForOrderTotal(orderTotal, settings);
  const firstOrder = isFirstOrder ? settings.firstOrderBonus : 0;
  return { base, firstOrder, total: base + firstOrder };
};
