/**
 * كتالوج المنتجات: مصدر الحقيقة بقى بيانات محفوظة بتُدار من اللوحة.
 * ملف `src/products.ts` بقى بيانات أول تشغيل بس: أول مرة بنستورد كل المنتجات
 * بنفس الـ id، وبعد كده اللوحة هي اللي بتضيف وتعدل.
 */

export type CatalogAvailability =
  | 'available'
  | 'out_of_stock'
  | 'coming_soon'
  | 'price_pending';

export type CatalogRecord = {
  id: string;
  name: string;
  description?: string;
  price: number | null;
  category: string;
  subcategory: string;
  image: string;
  brand: string;
  variant: string;
  packSize: string;
  availability: CatalogAvailability;
  stockCount?: number;
  /** ترتيب المنتج داخل قسمه. رقم صريح محفوظ، مش ترتيب الليستة. */
  position?: number;
  /** عقدة الشجرة اللي المنتج فيها (تقسيم فرعي). القسم الرئيسي بيتحسب من الشجرة. */
  sectionId?: string;
  /** من ملف الأسعار: درجة الثقة في السعر ومصدره. */
  priceConfidence?: 'sourced' | 'scaled' | 'catalog_existing' | 'category_estimate';
  priceNote?: string;
  priceSourceUrl?: string;
  imageSourceUrl?: string;
  merchantId?: string;
  isDemo?: boolean;
  createdAt?: string;
  updatedAt?: string;
};

export const CATALOG_STORAGE_KEY = 'tavila-catalog-v1';
export const CATALOG_UPDATED_EVENT = 'tavila-catalog-updated';

/** بلاسهولدر محايد للمنتج اللي لسه من غير صورة: مربع كريمي، مش لوجو. */
export const PRODUCT_IMAGE_PLACEHOLDER = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" role="img">' +
    '<rect width="400" height="300" fill="#f7f4ee"/>' +
    '<rect x="1" y="1" width="398" height="298" rx="18" fill="none" stroke="#ece6da"/>' +
    '<circle cx="200" cy="130" r="62" fill="#e9efe7"/>' +
    '<path d="M172 124h56l-7 40a11 11 0 0 1-10.8 9h-20.4a11 11 0 0 1-10.8-9z" fill="#14532d" opacity="0.8"/>' +
    '<path d="M186 124c0-14 6-23 14-23s14 9 14 23" fill="none" stroke="#14532d" stroke-width="6" stroke-linecap="round" opacity="0.45"/>' +
    '<text x="200" y="222" text-anchor="middle" font-family="system-ui,-apple-system,Segoe UI,Tahoma,sans-serif" font-size="19" font-weight="700" fill="#14532d" opacity="0.45">تافيلا</text>' +
    '</svg>'
)}`;

const readRaw = (): CatalogRecord[] | null => {
  try {
    const raw = window.localStorage.getItem(CATALOG_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as CatalogRecord[]) : null;
  } catch {
    return null;
  }
};

const writeRaw = (records: CatalogRecord[]): CatalogRecord[] => {
  try {
    window.localStorage.setItem(CATALOG_STORAGE_KEY, JSON.stringify(records));
    window.dispatchEvent(new Event(CATALOG_UPDATED_EVENT));
  } catch {
    /* التخزين مش متاح */
  }
  return records;
};

const positionOf = (item: CatalogRecord, fallback: number): number =>
  typeof item.position === 'number' && Number.isFinite(item.position)
    ? item.position
    : fallback;

/** بيدي كل منتج رقم ترتيب صريح لو لسه من غير واحد. */
const ensurePositions = (records: CatalogRecord[]): CatalogRecord[] => {
  let cursor = records.reduce(
    (max, item) => Math.max(max, positionOf(item, 0)),
    0
  );
  let changed = false;
  const next = records.map((item) => {
    if (typeof item.position === 'number' && Number.isFinite(item.position)) {
      return item;
    }
    cursor += 1;
    changed = true;
    return { ...item, position: cursor };
  });
  return changed ? next : records;
};

/** ترتيب المتجر: رقم الترتيب المحفوظ، وبعده الاسم. */
export const sortCatalog = (records: CatalogRecord[]): CatalogRecord[] =>
  records
    .map((item, index) => ({ item, pos: positionOf(item, index) }))
    .sort(
      (a, b) =>
        a.pos - b.pos || a.item.name.localeCompare(b.item.name, 'ar')
    )
    .map((entry) => entry.item);

export const groupCatalogKey = (item: {
  category?: string | null;
  subcategory?: string | null;
}): string =>
  `${(item.category || '').trim()}||${(item.subcategory || '').trim()}`;

/**
 * بترجع الكتالوج المحفوظ. أول مرة بتحفظ النسخة اللي جاية من الملف.
 * ولو الملف زاد منتجات جديدة بعد كده، بتضيفها من غير ما تمسح تعديلات اللوحة.
 */
export const readCatalog = (seed: CatalogRecord[]): CatalogRecord[] => {
  const stored = readRaw();
  if (!stored || stored.length === 0) {
    if (seed.length === 0) return [];
    return sortCatalog(writeRaw(ensurePositions(seed.map((item) => ({ ...item })))));
  }
  const storedIds = new Set(stored.map((item) => item.id));
  const missing = seed.filter((item) => !storedIds.has(item.id));
  const merged = ensurePositions([
    ...stored,
    ...missing.map((item) => ({ ...item }))
  ]);
  if (missing.length === 0 && merged === stored) return sortCatalog(stored);
  return sortCatalog(writeRaw(merged));
};

export const writeCatalog = (records: CatalogRecord[]): CatalogRecord[] =>
  writeRaw(records);

export const upsertCatalogProduct = (
  record: CatalogRecord
): CatalogRecord[] => {
  const records = readRaw() || [];
  const now = new Date().toISOString();
  const existing = records.find((item) => item.id === record.id);
  const maxPosition = records.reduce(
    (max, item) => Math.max(max, positionOf(item, 0)),
    0
  );
  const next: CatalogRecord = {
    ...existing,
    ...record,
    position:
      existing?.position ??
      record.position ??
      maxPosition + 1,
    createdAt: existing?.createdAt || record.createdAt || now,
    updatedAt: now
  };
  const merged = existing
    ? records.map((item) => (item.id === record.id ? next : item))
    : [next, ...records];
  return writeRaw(merged);
};

export const patchCatalogProduct = (
  id: string,
  patch: Partial<CatalogRecord>
): CatalogRecord[] => {
  const records = readRaw() || [];
  return writeRaw(
    records.map((item) =>
      item.id === id
        ? { ...item, ...patch, id: item.id, updatedAt: new Date().toISOString() }
        : item
    )
  );
};

export const deleteCatalogProduct = (id: string): CatalogRecord[] =>
  writeRaw((readRaw() || []).filter((item) => item.id !== id));

export const makeCatalogId = (): string =>
  `prod-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

export const CATALOG_AVAILABILITY_LABELS: Record<CatalogAvailability, string> = {
  available: 'متوفر',
  out_of_stock: 'خلص',
  coming_soon: 'قريبًا',
  price_pending: 'السعر لسه'
};

export const catalogSeedCount = (): number => (readRaw() || []).length;

/**
 * تحريك منتج بين الأقسام أو التقسيمات: بيغيّر القسم/التقسيم ويديله رقم ترتيب
 * في المكان الجديد (أول القسم أو آخره) من غير ما يلخبط ترتيب باقي المنتجات.
 */
export const moveCatalogProduct = (
  records: CatalogRecord[],
  id: string,
  target: {
    category: string;
    subcategory: string;
    sectionId?: string;
    place?: 'top' | 'end';
  }
): CatalogRecord[] => {
  const sorted = sortCatalog(records);
  const item = sorted.find((entry) => entry.id === id);
  if (!item) return records;
  const category = target.category.trim();
  const subcategory = target.subcategory.trim() || 'عام';
  if (!category) return records;
  const targetKey = groupCatalogKey({ category, subcategory });
  const members = sorted.filter(
    (entry) => entry.id !== id && groupCatalogKey(entry) === targetKey
  );
  const maxPosition = sorted.reduce(
    (max, entry) => Math.max(max, positionOf(entry, 0)),
    0
  );
  const pool = [
    ...members.map((entry, index) => positionOf(entry, index + 1)),
    maxPosition + 1
  ].sort((a, b) => a - b);
  const order =
    target.place === 'top' ? [item, ...members] : [...members, item];
  const positionById = new Map<string, number>(
    order.map((entry, index) => [entry.id, pool[index]])
  );
  const now = new Date().toISOString();
  return writeRaw(
    records.map((entry) => {
      const position = positionById.get(entry.id);
      if (position === undefined) return entry;
      if (entry.id === id) {
        return {
          ...entry,
          category,
          subcategory,
          sectionId: target.sectionId ?? entry.sectionId,
          position,
          updatedAt: now
        };
      }
      return { ...entry, position, updatedAt: now };
    })
  );
};

/** ترتيب منتج جوه قسمه: لأعلى، لأسفل، أو أول القسم. */
export const reorderCatalogProduct = (
  records: CatalogRecord[],
  id: string,
  mode: 'up' | 'down' | 'top'
): CatalogRecord[] => {
  const sorted = sortCatalog(records);
  const item = sorted.find((entry) => entry.id === id);
  if (!item) return records;
  const key = groupCatalogKey(item);
  const group = sorted.filter((entry) => groupCatalogKey(entry) === key);
  const index = group.findIndex((entry) => entry.id === id);
  const targetIndex =
    mode === 'top'
      ? 0
      : mode === 'up'
        ? Math.max(0, index - 1)
        : Math.min(group.length - 1, index + 1);
  if (targetIndex === index) return records;
  const pool = group
    .map((entry, entryIndex) => positionOf(entry, entryIndex + 1))
    .sort((a, b) => a - b);
  const order = group.slice();
  order.splice(index, 1);
  order.splice(targetIndex, 0, item);
  const positionById = new Map<string, number>(
    order.map((entry, orderIndex) => [entry.id, pool[orderIndex]])
  );
  const now = new Date().toISOString();
  return writeRaw(
    records.map((entry) => {
      const position = positionById.get(entry.id);
      return position === undefined
        ? entry
        : { ...entry, position, updatedAt: now };
    })
  );
};

/**
 * استيراد ملف الأسعار والصور مرة واحدة: بيحدّث السعر والصورة والثقة لكل منتج
 * بنفس الـ id، وبيضيف اللي مش موجود، وبيسيب ترتيب اللوحة زي ما هو.
 */
export const mergeCatalogSeed = (
  incoming: CatalogRecord[],
  flagKey: string
): CatalogRecord[] => {
  const current = readRaw() || [];
  let already = false;
  try {
    already = window.localStorage.getItem(flagKey) === '1';
  } catch {
    already = false;
  }
  if (already) return sortCatalog(current);
  const byId = new Map<string, CatalogRecord>();
  current.forEach((item) => byId.set(item.id, item));
  incoming.forEach((item) => {
    const existing = byId.get(item.id);
    byId.set(
      item.id,
      existing
        ? { ...existing, ...item, position: existing.position ?? item.position }
        : item
    );
  });
  const next = writeRaw(Array.from(byId.values()));
  try {
    window.localStorage.setItem(flagKey, '1');
  } catch {
    /* التخزين مش متاح */
  }
  return sortCatalog(next);
};

/**
 * ترحيل أسعار السوق على متصفح استورد نسخة قديمة من ملف الأسعار.
 * الاستيراد نفسه بيحصل مرة واحدة (mergeCatalogSeed)، فأي متصفح فتح الموقع قبل
 * كده محتفظ بالأسعار القديمة ومش هيشوف الملف الجديد. الترحيل ده بيغيّر سعر
 * المنتجات المذكورة وبس، وبيسيب الصور وأي تعديل تاني من اللوحة زي ما هو.
 */
export const applyPriceOverrides = (
  overrides: Record<string, { price: number; priceNote?: string; priceSourceUrl?: string }>,
  flagKey: string
): boolean => {
  try {
    if (window.localStorage.getItem(flagKey) === '1') return false;
  } catch {
    return false;
  }
  const current = readRaw();
  if (!current || current.length === 0) return false;

  let changed = 0;
  const next = current.map((item) => {
    const override = overrides[item.id];
    if (!override || typeof override.price !== 'number') return item;
    if (item.price === override.price) return item;
    changed += 1;
    return {
      ...item,
      price: override.price,
      priceNote: override.priceNote ?? item.priceNote,
      priceSourceUrl: override.priceSourceUrl ?? item.priceSourceUrl,
      availability: override.price > 0 ? 'available' : item.availability,
      updatedAt: new Date().toISOString()
    };
  });

  if (changed > 0) writeRaw(next);
  try {
    window.localStorage.setItem(flagKey, '1');
  } catch {
    /* التخزين مش متاح */
  }
  return changed > 0;
};
