/**
 * سجل البحث اللي مالاقاش حاجة.
 *
 * القاموس اللي في `productSearch.ts` مكتوب بإيد، وكل منتج جديد بيدخل بكلمة
 * مش في القاموس. السجل ده بيخلّي القاموس يكبر من اللي العميل كتبه فعلًا، مش
 * من تخمين. بيتسجل على الجهاز بس (localStorage) لحد ما تبقى فيه قاعدة بيانات،
 * يعني بيعرض بحث الجهاز اللي انت فاتح منه اللوحة.
 */
import { normalizeSearch } from './productSearch';

export const SEARCH_MISS_KEY = 'tavila-search-misses-v1';
const MAX_ENTRIES = 300;

export type SearchMiss = {
  /** الكلمة زي ما العميل كتبها. */
  query: string;
  /** نفس الكلمة بعد التطبيع، عشان التجميع. */
  normalized: string;
  /** كام مرة اتكتبت. */
  count: number;
  /** آخر مرة اتكتبت. */
  lastAt: string;
  /** فين اتكتبت: صفحة المنتجات أو مربع البحث. */
  where: string;
  /** أول نتيجة لو رجعناها، أو null لو مفيش نتائج خالص. */
  results: number;
};

const read = (): SearchMiss[] => {
  try {
    const raw = window.localStorage.getItem(SEARCH_MISS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as SearchMiss[]) : [];
  } catch {
    return [];
  }
};

const write = (entries: SearchMiss[]): void => {
  try {
    window.localStorage.setItem(SEARCH_MISS_KEY, JSON.stringify(entries));
  } catch {
    // التخزين مقفول: مفيش حاجة نقدر نعملها، والبحث نفسه شغال.
  }
};

/**
 * بيتنادى لما البحث يرجّع صفر نتيجة. بيتجاهل الكلمات الأقصر من حرفين
 * (مش كلمة أصلًا)، وبيجمع نفس الكلمة بدل ما يكتبها ٢٠ مرة.
 */
export const logSearchMiss = (
  query: string,
  where: string,
  results = 0
): void => {
  const typed = (query || '').trim().replace(/\s+/g, ' ');
  const normalized = normalizeSearch(typed);
  if (normalized.length < 2) return;

  const entries = read();
  const existing = entries.find((entry) => entry.normalized === normalized);
  const now = new Date().toISOString();

  if (existing) {
    existing.count += 1;
    existing.lastAt = now;
    existing.query = typed;
    existing.where = where;
    existing.results = results;
  } else {
    entries.push({
      query: typed,
      normalized,
      count: 1,
      lastAt: now,
      where,
      results
    });
  }

  entries.sort((a, b) => (a.lastAt < b.lastAt ? 1 : -1));
  write(entries.slice(0, MAX_ENTRIES));
};

/** الأعلى تكرارًا الأول. */
export const readSearchMisses = (): SearchMiss[] =>
  read().sort((a, b) => b.count - a.count);

export const clearSearchMisses = (): void => write([]);

/** نص جاهز للنسخ والإرسال عشان القاموس يتوسّع منه. */
export const searchMissesAsText = (): string =>
  readSearchMisses()
    .map(
      (entry) =>
        `${entry.query}\t${entry.count}\t${entry.lastAt.slice(0, 10)}\t${entry.where}`
    )
    .join('\n');
