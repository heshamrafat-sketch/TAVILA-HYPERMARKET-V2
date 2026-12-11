/**
 * سجل اهتمام العميل: أساس ترتيب الأقسام.
 *
 * اللي بيتسجل (كل حاجة بتتحوّل لاسم قسم مطبَّع):
 * - قسم فتحه
 * - منتج فتحه (بيتحسب على قسمه)
 * - كلمة بحث كتبها (بتتحسب على الأقسام اللي نتايجها طلعت)
 * - منتج ضافه للسلة
 * - منتج اشتراه
 *
 * اللي بيتخزن: اسم القسم، كود المنتج، وكلمة البحث زي ما اتكتبت. مفيش اسم
 * عميل ولا تليفون ولا عنوان ولا إحداثيات ولا أي بيانات دفع. المكان: متصفح
 * الزائر نفسه (localStorage) زي سجل «شوفته قبل كده» وسجل البحث اللي مالاقاش
 * حاجة، ومفيش أي حاجة بتتبعت لسيرفر.
 *
 * مدة الحفظ: ٣٠ يوم، وبعدها الحدث بيتشال لوحده أول ما السجل يتقرا. السجل
 * مسقوف بـ ٣٠٠ حدث، وزر «خروج» بيمسحه كله.
 */

export type InterestKind =
  | 'category_view'
  | 'product_view'
  | 'search'
  | 'cart_add'
  | 'order';

export type InterestEvent = {
  kind: InterestKind;
  /** اسم القسم بعد التطبيع. */
  category: string;
  productId?: string;
  /** كلمة البحث زي ما العميل كتبها (أول ٦٠ حرف). */
  query?: string;
  at: number;
};

export const CATEGORY_INTEREST_KEY = 'tavila-category-interest-v1';
export const INTEREST_RETENTION_DAYS = 30;
export const INTEREST_MAX_EVENTS = 300;
export const INTEREST_HALF_LIFE_DAYS = 14;

/** وزن كل نوع إشارة: الشراء أقوى من الفتح، والفتح أقوى من مجرد ظهور. */
const INTEREST_WEIGHTS: Record<InterestKind, number> = {
  category_view: 40,
  product_view: 12,
  search: 25,
  cart_add: 30,
  order: 60
};

/**
 * سقف عدد المرات اللي بتتحسب من كل نوع لكل قسم: عشان زائر يلف على قسم واحد
 * عشرين مرة ما يقلبش الصفحة كلها عليه.
 */
const KIND_COUNT_CAP: Record<InterestKind, number> = {
  category_view: 5,
  product_view: 12,
  search: 5,
  cart_add: 5,
  order: 5
};

const RETENTION_MS = INTEREST_RETENTION_DAYS * 24 * 60 * 60 * 1000;
/**
 * نفس الإشارة لنفس القسم خلال الفترة دي مش بتتكرر: بتحمي من ضغطة مزدوجة أو
 * إعادة رسم، ومش بتمنع إن العميل يرجع يفتح القسم تاني بعد شوية.
 */
const DUPLICATE_WINDOW_MS = 5 * 1000;

const KINDS: InterestKind[] = [
  'category_view',
  'product_view',
  'search',
  'cart_add',
  'order'
];

const isKind = (value: unknown): value is InterestKind =>
  typeof value === 'string' && (KINDS as string[]).includes(value);

const readRaw = (): InterestEvent[] => {
  try {
    const raw = window.localStorage.getItem(CATEGORY_INTEREST_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (row): row is InterestEvent =>
          Boolean(row) &&
          typeof row === 'object' &&
          isKind((row as InterestEvent).kind) &&
          typeof (row as InterestEvent).category === 'string' &&
          (row as InterestEvent).category.trim() !== '' &&
          typeof (row as InterestEvent).at === 'number'
      )
      .map((row) => ({
        kind: row.kind,
        category: row.category,
        productId:
          typeof row.productId === 'string' && row.productId
            ? row.productId
            : undefined,
        query:
          typeof row.query === 'string' && row.query ? row.query : undefined,
        at: row.at
      }));
  } catch {
    return [];
  }
};

const writeRaw = (events: InterestEvent[]): void => {
  try {
    window.localStorage.setItem(CATEGORY_INTEREST_KEY, JSON.stringify(events));
  } catch {
    // التخزين مقفول: الترتيب بيرجع لمؤشر السوق، والموقع شغال عادي.
  }
};

/** الأحداث الصالحة بس: اللي لسه في المدة، وآخر ٣٠٠ حدث. */
const prune = (events: InterestEvent[], nowMs: number): InterestEvent[] =>
  events
    .filter((event) => nowMs - event.at <= RETENTION_MS)
    .sort((a, b) => a.at - b.at)
    .slice(-INTEREST_MAX_EVENTS);

export const readInterestEvents = (nowMs: number = Date.now()): InterestEvent[] =>
  prune(readRaw(), nowMs);

export const recordInterest = (
  event: Omit<InterestEvent, 'at'> & { at?: number }
): InterestEvent[] => {
  const category = (event.category || '').trim();
  if (!category) return readInterestEvents();
  const at = event.at ?? Date.now();
  const events = prune(readRaw(), at);
  const newest = events[events.length - 1];
  const duplicate =
    newest &&
    newest.kind === event.kind &&
    newest.category === category &&
    (newest.productId || '') === (event.productId || '') &&
    at - newest.at < DUPLICATE_WINDOW_MS;
  if (duplicate) return events;

  const next = prune(
    [
      ...events,
      {
        kind: event.kind,
        category,
        productId: event.productId || undefined,
        query: event.query ? event.query.slice(0, 60) : undefined,
        at
      }
    ],
    at
  );
  writeRaw(next);
  return next;
};

export const clearCategoryInterest = (): void => {
  try {
    window.localStorage.removeItem(CATEGORY_INTEREST_KEY);
  } catch {
    // تجاهل
  }
};

/**
 * نقاط الاهتمام لكل قسم: وزن كل إشارة × تناقص بالوقت (نص الوزن كل ١٤ يوم)،
 * بسقف لعدد المرات من كل نوع. النتيجة أرقام موجبة، والقسم اللي مالوش سجل
 * ما بيظهرش خالص (نقطته صفر).
 */
export const categoryInterestScores = (
  events: InterestEvent[],
  nowMs: number = Date.now()
): Record<string, number> => {
  const byCategory = new Map<string, InterestEvent[]>();
  events.forEach((event) => {
    if (nowMs - event.at > RETENTION_MS) return;
    const list = byCategory.get(event.category) || [];
    list.push(event);
    byCategory.set(event.category, list);
  });

  const scores: Record<string, number> = {};
  byCategory.forEach((list, category) => {
    const newestFirst = [...list].sort((a, b) => b.at - a.at);
    let total = 0;
    KINDS.forEach((kind) => {
      const matching = newestFirst
        .filter((event) => event.kind === kind)
        .slice(0, KIND_COUNT_CAP[kind]);
      matching.forEach((event) => {
        const ageDays = Math.max(0, nowMs - event.at) / (24 * 60 * 60 * 1000);
        const decay = Math.pow(0.5, ageDays / INTEREST_HALF_LIFE_DAYS);
        total += INTEREST_WEIGHTS[kind] * decay;
      });
    });
    if (total > 0) scores[category] = Math.round(total);
  });

  return scores;
};

/** أعلى الأقسام اهتمامًا عند الزائر — بتستخدمها اللوحة في الشرح والتشخيص. */
export const topInterestCategories = (
  events: InterestEvent[],
  nowMs: number = Date.now(),
  limit = 5
): Array<{ category: string; score: number }> =>
  Object.entries(categoryInterestScores(events, nowMs))
    .map(([category, score]) => ({ category, score }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
