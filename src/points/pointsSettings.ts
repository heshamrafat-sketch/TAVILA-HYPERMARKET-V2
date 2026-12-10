// إعدادات نظام نقاط TAVILA.
// النقاط على حساب تافيلا وليست على حساب التاجر: مفيش أي خصم بيتحمّله تاجر،
// ومفيش عمولة بتتخصم منه بسبب النقاط. كل رقم هنا يتعدّل من لوحة الإدارة
// (تبويب التسويق) بدون لمس الكود، والأرقام دي هي القيم الافتراضية.

export const POINTS_SETTINGS_STORAGE_KEY = 'tavila_points_settings_v1';

export type PointsSettings = {
  enabled: boolean;
  /** كل كام جنيه في الطلب المسلّم = نقطة واحدة */
  egpPerPoint: number;
  /** قيمة النقطة الواحدة بالجنيه عند الاستبدال */
  pointValueEgp: number;
  /** نسبة هامش الطلب. قيمة مبدئية لحد ما تتأكد من حسابه. */
  orderMarginPercent: number;
  /** حصة الخصم من هامش الطلب. القاعدة: نص الهامش، وقابلة للتغيير. */
  firstOrderMarginSharePercent: number;
  /** الحد اللي فوقه التوصيل مجاني لأي طلب. التوصيل مش عرض أول طلب. */
  freeDeliveryThresholdEgp: number;
  /** مضاعف نقاط أول طلب */
  firstOrderPointsMultiplier: number;
  /** أقل رسم توصيل بيوصل للمندوب، حسب المنطقة */
  deliveryFeeMinEgp: number;
  /** أعلى رسم توصيل بيوصل للمندوب، حسب المنطقة */
  deliveryFeeMaxEgp: number;
  /** مكافأة تقييم الطلب */
  reviewBonus: number;
  /** مكافأة اللي دعا صديق، بعد أول طلب للصديق */
  inviteFriendBonus: number;
  /** مكافأة الصديق المدعو على أول طلب */
  inviteeWelcomeBonus: number;
  /** أقل عدد نقاط يقدر العميل يستبدله */
  minRedeemPoints: number;
  /** عدد النقاط اللي تساوي توصيل مجاني */
  freeDeliveryPoints: number;
  /** أقصى نسبة من قيمة الطلب تقدر النقاط تغطيها */
  maxRedeemShareOfOrder: number;
  updatedAt: string | null;
};

export const DEFAULT_POINTS_SETTINGS: PointsSettings = {
  enabled: true,
  egpPerPoint: 10,
  pointValueEgp: 0.05,
  orderMarginPercent: 15,
  firstOrderMarginSharePercent: 50,
  freeDeliveryThresholdEgp: 1000,
  firstOrderPointsMultiplier: 2,
  deliveryFeeMinEgp: 35,
  deliveryFeeMaxEgp: 55,
  reviewBonus: 10,
  inviteFriendBonus: 50,
  inviteeWelcomeBonus: 25,
  minRedeemPoints: 100,
  freeDeliveryPoints: 150,
  maxRedeemShareOfOrder: 50,
  updatedAt: null
};

const clampNumber = (
  value: unknown,
  fallback: number,
  min: number,
  max: number,
  decimals = 2
): number => {
  const parsed = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(parsed)) return fallback;
  const clamped = Math.min(Math.max(parsed, min), max);
  return Number(clamped.toFixed(decimals));
};

export const normalizePointsSettings = (
  input?: Partial<PointsSettings> | null
): PointsSettings => {
  const source = input ?? {};
  return {
    enabled: source.enabled !== false,
    egpPerPoint: clampNumber(
      source.egpPerPoint,
      DEFAULT_POINTS_SETTINGS.egpPerPoint,
      1,
      1000,
      0
    ),
    pointValueEgp: clampNumber(
      source.pointValueEgp,
      DEFAULT_POINTS_SETTINGS.pointValueEgp,
      0.01,
      10,
      3
    ),
    orderMarginPercent: clampNumber(
      source.orderMarginPercent,
      DEFAULT_POINTS_SETTINGS.orderMarginPercent,
      0,
      100,
      0
    ),
    firstOrderMarginSharePercent: clampNumber(
      source.firstOrderMarginSharePercent,
      DEFAULT_POINTS_SETTINGS.firstOrderMarginSharePercent,
      0,
      100,
      0
    ),
    freeDeliveryThresholdEgp: clampNumber(
      source.freeDeliveryThresholdEgp,
      DEFAULT_POINTS_SETTINGS.freeDeliveryThresholdEgp,
      0,
      100000,
      0
    ),
    firstOrderPointsMultiplier: clampNumber(
      source.firstOrderPointsMultiplier,
      DEFAULT_POINTS_SETTINGS.firstOrderPointsMultiplier,
      1,
      10,
      1
    ),
    deliveryFeeMinEgp: clampNumber(
      source.deliveryFeeMinEgp,
      DEFAULT_POINTS_SETTINGS.deliveryFeeMinEgp,
      0,
      1000,
      0
    ),
    deliveryFeeMaxEgp: clampNumber(
      source.deliveryFeeMaxEgp,
      DEFAULT_POINTS_SETTINGS.deliveryFeeMaxEgp,
      0,
      1000,
      0
    ),
    reviewBonus: clampNumber(
      source.reviewBonus,
      DEFAULT_POINTS_SETTINGS.reviewBonus,
      0,
      100000,
      0
    ),
    inviteFriendBonus: clampNumber(
      source.inviteFriendBonus,
      DEFAULT_POINTS_SETTINGS.inviteFriendBonus,
      0,
      100000,
      0
    ),
    inviteeWelcomeBonus: clampNumber(
      source.inviteeWelcomeBonus,
      DEFAULT_POINTS_SETTINGS.inviteeWelcomeBonus,
      0,
      100000,
      0
    ),
    minRedeemPoints: clampNumber(
      source.minRedeemPoints,
      DEFAULT_POINTS_SETTINGS.minRedeemPoints,
      1,
      100000,
      0
    ),
    freeDeliveryPoints: clampNumber(
      source.freeDeliveryPoints,
      DEFAULT_POINTS_SETTINGS.freeDeliveryPoints,
      0,
      100000,
      0
    ),
    maxRedeemShareOfOrder: clampNumber(
      source.maxRedeemShareOfOrder,
      DEFAULT_POINTS_SETTINGS.maxRedeemShareOfOrder,
      0,
      100,
      0
    ),
    updatedAt: typeof source.updatedAt === 'string' ? source.updatedAt : null
  };
};

export const readPointsSettings = (): PointsSettings => {
  try {
    const raw = localStorage.getItem(POINTS_SETTINGS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_POINTS_SETTINGS };
    return normalizePointsSettings(JSON.parse(raw) as Partial<PointsSettings>);
  } catch {
    return { ...DEFAULT_POINTS_SETTINGS };
  }
};

export const writePointsSettings = (
  patch: Partial<PointsSettings>
): PointsSettings => {
  const next = normalizePointsSettings({
    ...readPointsSettings(),
    ...patch,
    updatedAt: new Date().toISOString()
  });
  try {
    localStorage.setItem(POINTS_SETTINGS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // تجاهل أخطاء التخزين المحلي
  }
  return next;
};

export const resetPointsSettings = (): PointsSettings => {
  const next: PointsSettings = {
    ...DEFAULT_POINTS_SETTINGS,
    updatedAt: new Date().toISOString()
  };
  try {
    localStorage.setItem(POINTS_SETTINGS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // تجاهل أخطاء التخزين المحلي
  }
  return next;
};
