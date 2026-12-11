// إعدادات نظام نقاط TAVILA.
// النقاط على حساب تافيلا وليست على حساب التاجر: مفيش أي خصم بيتحمّله تاجر،
// ومفيش عمولة بتتخصم منه بسبب النقاط. كل رقم هنا يتعدّل من لوحة الإدارة
// (تبويب التسويق) بدون لمس الكود، والأرقام دي هي القيم الافتراضية.
//
// المعدل الحالي: كل ١ جنيه في الطلب المسلّم = نقطة، و٥٠ نقطة = ١ جنيه خصم،
// يعني ٢٪ رجوع للعميل. الـ٢٪ على حساب تافيلا، مش على هامش التاجر ومش على
// العمولة، والتوصيل بيتحسب على العميل في كل الحالات.

export const POINTS_SETTINGS_STORAGE_KEY = 'tavila_points_settings_v2';

export type PointsSettings = {
  enabled: boolean;
  /** كل كام جنيه في الطلب المسلّم = نقطة واحدة */
  egpPerPoint: number;
  /** قيمة النقطة الواحدة بالجنيه عند الاستبدال */
  pointValueEgp: number;
  /** أقل عدد نقاط يقدر العميل يستبدله */
  minRedeemPoints: number;
  /** أقصى نسبة من قيمة الطلب تقدر النقاط تغطيها */
  maxRedeemShareOfOrder: number;
  /** مكافأة أول طلب: نقاط ثابتة، مش نسبة خصم */
  firstOrderBonusPoints: number;
  /** مكافأة تقييم الطلب */
  reviewBonus: number;
  /** مكافأة اللي دعا صديق، بعد أول طلب للصديق */
  inviteFriendBonus: number;
  /** مكافأة الصديق المدعو على أول طلب */
  inviteeWelcomeBonus: number;
  /** الأقسام اللي العروض بتشتغل عليها. فاضية = كل الأقسام. */
  rewardCategoryScope: string[];
  updatedAt: string | null;
};

export const DEFAULT_POINTS_SETTINGS: PointsSettings = {
  enabled: true,
  egpPerPoint: 1,
  pointValueEgp: 0.02,
  minRedeemPoints: 250,
  maxRedeemShareOfOrder: 50,
  firstOrderBonusPoints: 250,
  reviewBonus: 50,
  inviteFriendBonus: 250,
  inviteeWelcomeBonus: 250,
  rewardCategoryScope: [],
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

const normalizeScope = (value: unknown): string[] => {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  value.forEach((item) => {
    if (typeof item !== 'string') return;
    const name = item.trim();
    if (!name) return;
    const key = name.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    out.push(name);
  });
  return out;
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
      0.1,
      1000,
      2
    ),
    pointValueEgp: clampNumber(
      source.pointValueEgp,
      DEFAULT_POINTS_SETTINGS.pointValueEgp,
      0.001,
      10,
      3
    ),
    minRedeemPoints: clampNumber(
      source.minRedeemPoints,
      DEFAULT_POINTS_SETTINGS.minRedeemPoints,
      1,
      1000000,
      0
    ),
    maxRedeemShareOfOrder: clampNumber(
      source.maxRedeemShareOfOrder,
      DEFAULT_POINTS_SETTINGS.maxRedeemShareOfOrder,
      0,
      100,
      0
    ),
    firstOrderBonusPoints: clampNumber(
      source.firstOrderBonusPoints,
      DEFAULT_POINTS_SETTINGS.firstOrderBonusPoints,
      0,
      1000000,
      0
    ),
    reviewBonus: clampNumber(
      source.reviewBonus,
      DEFAULT_POINTS_SETTINGS.reviewBonus,
      0,
      1000000,
      0
    ),
    inviteFriendBonus: clampNumber(
      source.inviteFriendBonus,
      DEFAULT_POINTS_SETTINGS.inviteFriendBonus,
      0,
      1000000,
      0
    ),
    inviteeWelcomeBonus: clampNumber(
      source.inviteeWelcomeBonus,
      DEFAULT_POINTS_SETTINGS.inviteeWelcomeBonus,
      0,
      1000000,
      0
    ),
    rewardCategoryScope: normalizeScope(source.rewardCategoryScope),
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
