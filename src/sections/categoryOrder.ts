/**
 * ترتيب الأقسام في واجهة المتجر.
 *
 * القاعدة اللي العميل طلبها في ١١ ديسمبر ٢٠٢٦: «عاوز الاصناف اماكنها تتعير كل
 * شوية ويتعمل ظهور حسب اهتمامات العميل ودايما نظهر الاحتياجات اليوميه.»
 *
 * يعني أربع حاجات:
 * ١) الاحتياجات اليومية دايمًا الأول، بترتيب ثابت لكل الزوار.
 * ٢) الأقسام الباقية مكانها بيتغيّر كل فترة بدل ما تتجمّد.
 * ٣) الترتيب بيطلع حسب اهتمام العميل نفسه: اللي بحث عنه، اللي فتحه، اللي
 *    ضافه للسلة أو اشتراه، والأقسام المتوفرة في منطقته.
 * ٤) الزائر الجديد اللي مالوش أي سجل بياخد ترتيب معقول من مؤشر السوق،
 *    مش ترتيب فاضي ولا عشوائي.
 *
 * الدالة هنا حساب صافي (pure): بتاخد الأسماء والأرقام والوقت، وبترجّع الترتيب
 * ومعاه سبب كل قسم. مفيش أي قراءة من المتصفح ولا أي كتابة فيه.
 */

/**
 * الاحتياجات اليومية بترتيبها الثابت: الماركت الأول، بعده الوجبات الجاهزة،
 * وبعده المنزل والمنظفات. دي أسماء الأقسام زي ما هي في شجرة الأقسام
 * (الشجرة بتدمج الأسماء القديمة زي «اللحوم والدواجن» جوّه «الماركت»).
 */
export const DAILY_NEEDS_ORDER: string[] = [
  'الماركت والاحتياجات اليومية',
  'المطاعم والوجبات الجاهزة',
  'المنزل والمنظفات والأدوات المنزلية'
];

/** كل كام ساعة يتغيّر ترتيب الأقسام الباقية. */
export const ROTATION_WINDOW_HOURS = 6;
export const ROTATION_WINDOW_MS = ROTATION_WINDOW_HOURS * 60 * 60 * 1000;

/**
 * أقصى دفعة من الدوران: ٢٤٩ نقطة، أقل من خطوة واحدة في مؤشر السوق (٢٥ نقطة
 * × ١٠). يعني الدوران بيعيد ترتيب الأقسام اللي مستواها قريب من بعض، والأقسام
 * القوية في السوق تفضل في المقدمة، فمفيش قفزة غريبة من زيارة لزيارة.
 */
export const ROTATION_JITTER_MAX = 249;

/** أقصى دفعة من اهتمام العميل نفسه. */
export const INTEREST_BOOST_MAX = 600;

/**
 * أقل نقاط عشان القسم يتحسب «قسم بيهتم بيه العميل» ويطلع بعد اليوميات مباشرة.
 * ٦٠ نقطة ≈ فتحتين للقسم، أو بحث + فتحة، أو ضغطة شراء واحدة. الضغطة الغلط
 * الواحدة مش كفاية تحرك حاجة.
 */
export const INTEREST_MIN_BAND = 60;

/** أقصى دفعة من توفر القسم في منطقة العميل. */
export const AREA_BOOST_MAX = 60;

export type CategoryOrderInput = {
  /** أسماء الأقسام المتاحة، بأي ترتيب ابتدائي. */
  categories: string[];
  /** مؤشر السوق لكل قسم (الأعلى مبيعًا + تعديلات اللوحة). */
  baseScores: Record<string, number>;
  /** نقاط اهتمام العميل لكل قسم، من سجل البحث والفتح والشراء. */
  interestScores: Record<string, number>;
  /** نسبة الأقسام الفرعية المتوفرة في منطقة العميل (٠ لـ ١) لكل قسم. */
  areaStockRatio?: Record<string, number>;
  nowMs: number;
  rotationWindowMs?: number;
};

export type CategoryOrderEntry = {
  name: string;
  /** قسم من الاحتياجات اليومية؟ */
  dailyNeed: boolean;
  /** العميل بيهتم بالقسم ده بجد؟ (نقاطه فوق الحد) */
  interested: boolean;
  /** الترتيب النهائي داخل مجموعته: أعلى = أقرب للمقدمة. */
  score: number;
  baseScore: number;
  interestBoost: number;
  areaBoost: number;
  rotationJitter: number;
};

/** بصمة نصية ثابتة (FNV-1a) عشان الدوران يبقى واحد لكل الزوار في نفس الفترة. */
const hashString = (value: string): number => {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
};

/** رقم الفترة الحالية للدوران. */
export const categoryRotationBucket = (
  nowMs: number,
  rotationWindowMs: number = ROTATION_WINDOW_MS
): number => {
  if (!Number.isFinite(nowMs) || rotationWindowMs <= 0) return 0;
  return Math.floor(nowMs / rotationWindowMs);
};

/**
 * دفعة الدوران لقسم في فترة معينة: نفس القسم في نفس الفترة بياخد نفس الرقم
 * عند كل الزوار، والرقم بيتغيّر أول ما الفترة تتغيّر.
 */
export const rotationJitterFor = (
  categoryName: string,
  bucket: number
): number => {
  const raw = hashString(`${categoryName}|${bucket}`);
  return (raw % 1000) / 1000 * ROTATION_JITTER_MAX;
};

const clampRatio = (value: unknown): number => {
  const parsed = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0) return 0;
  return Math.min(parsed, 1);
};

const dailyNeedRank = new Map<string, number>(
  DAILY_NEEDS_ORDER.map((name, index) => [name, index])
);

export const isDailyNeedCategory = (name: string): boolean =>
  dailyNeedRank.has(name);

/**
 * الترتيب النهائي:
 * ١) الاحتياجات اليومية بترتيبها الثابت.
 * ٢) الأقسام اللي العميل بيهتم بيها (اهتمامه فوق الحد) — الأقوى اهتمامًا الأول.
 * ٣) باقي الأقسام بنقاط = مؤشر السوق + دفعة الدوران + توفر المنطقة.
 */
export const buildCategoryOrder = (
  input: CategoryOrderInput
): CategoryOrderEntry[] => {
  const bucket = categoryRotationBucket(
    input.nowMs,
    input.rotationWindowMs ?? ROTATION_WINDOW_MS
  );

  const entries = input.categories.map((name) => {
    const baseScore = input.baseScores[name] ?? 500;
    const interestBoost = Math.min(
      Math.max(input.interestScores[name] ?? 0, 0),
      INTEREST_BOOST_MAX
    );
    const areaBoost =
      clampRatio(input.areaStockRatio?.[name] ?? 0) * AREA_BOOST_MAX;
    const jitter = rotationJitterFor(name, bucket);
    return {
      name,
      dailyNeed: dailyNeedRank.has(name),
      interested: interestBoost >= INTEREST_MIN_BAND,
      score: baseScore + interestBoost + areaBoost + jitter,
      baseScore,
      interestBoost,
      areaBoost,
      rotationJitter: jitter
    };
  });

  const daily = entries
    .filter((entry) => entry.dailyNeed)
    .sort(
      (a, b) =>
        (dailyNeedRank.get(a.name) ?? 0) - (dailyNeedRank.get(b.name) ?? 0)
    );

  const rest = entries.filter((entry) => !entry.dailyNeed);
  const interested = rest
    .filter((entry) => entry.interested)
    .sort(
      (a, b) =>
        b.interestBoost - a.interestBoost ||
        b.baseScore - a.baseScore ||
        a.name.localeCompare(b.name, 'ar')
    );
  const others = rest
    .filter((entry) => !entry.interested)
    .sort(
      (a, b) =>
        b.score - a.score ||
        b.baseScore - a.baseScore ||
        a.name.localeCompare(b.name, 'ar')
    );

  return [...daily, ...interested, ...others];
};
