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
  /** مرجع سوق مؤرخ: أرخص سعر سلسلة كبيرة، بتاريخه ومصدره. من غيرهم مفيش شارة. */
  referencePrice?: number | null;
  referenceSourceUrl?: string;
  referenceDate?: string;
  /**
   * السعر ده اتعدّل بإيد من اللوحة، فمزامنة أسعار الملف مش بتلمسه.
   * بيتشال لما يلغى التثبيت من اللوحة.
   */
  pricePinned?: boolean;
  imageSourceUrl?: string;
  /** الصورة من دفعة الصور المحايدة (من غير ماركة) — بتترتب الأول في العرض. */
  imageNeutral?: boolean;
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

// من غير الحاجز ده: معالج الحدث في App بيكتب الكتالوج، والكتابة بتنبّه نفس الحدث،
// فالمعالج بيندخل جوه نفسه لحد ما الصفحة تتعلّق (حلقة رندر متزامنة).
let dispatchingCatalogUpdate = false;

const writeRaw = (records: CatalogRecord[]): CatalogRecord[] => {
  try {
    const serialized = JSON.stringify(records);
    // نفس النص اللي متخزّن؟ مفيش تغيير، فمفيش كتابة ومفيش تنبيه.
    if (window.localStorage.getItem(CATALOG_STORAGE_KEY) === serialized) {
      return records;
    }
    window.localStorage.setItem(CATALOG_STORAGE_KEY, serialized);
    if (!dispatchingCatalogUpdate) {
      dispatchingCatalogUpdate = true;
      try {
        window.dispatchEvent(new Event(CATALOG_UPDATED_EVENT));
      } finally {
        dispatchingCatalogUpdate = false;
      }
    }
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

/** مخزن تعديلات اللوحة على المنتج (سعر/توفر/صورة). نفس المفتاح اللي محرر
 * المنتجات في مركز التحكم بيكتب فيه، والعميل بيقراه وبيغلب سعر الكتالوج. */
export const CATALOG_PANEL_OVERRIDES_KEY = 'tavila_catalog_overrides_v1';

type PanelPriceOverride = {
  price?: number | null;
  pricePinned?: boolean;
  [key: string]: unknown;
};

const readPanelOverrides = (): Record<string, PanelPriceOverride> => {
  try {
    const raw = window.localStorage.getItem(CATALOG_PANEL_OVERRIDES_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object'
      ? (parsed as Record<string, PanelPriceOverride>)
      : {};
  } catch {
    return {};
  }
};

const writePanelOverrides = (
  overrides: Record<string, PanelPriceOverride>
): void => {
  try {
    window.localStorage.setItem(
      CATALOG_PANEL_OVERRIDES_KEY,
      JSON.stringify(overrides)
    );
  } catch {
    /* التخزين مش متاح */
  }
};

/**
 * مزامنة أسعار الملف على المتصفح اللي استورد نسخة قديمة من الكتالوج.
 * بتشتغل لما بصمة الملف تتغير، وبتحدّث السعر وملاحظته ومصدره بس: الصور
 * والترتيب والأقسام وأي تعديل تاني من اللوحة بيفضلوا زي ما هم، والمزامنة
 * التانية على نفس الملف مفيش عندها حاجة تعملها.
 * السعر اللي اتعدّل بإيد (pricePinned، سواء على المنتج أو في تعديلات اللوحة)
 * مش بتلمسه؛ ولو السعر في اللوحة مش مثبّت، بتحدّثه هو كمان عشان العميل يشوف
 * سعر الملف مش سعر قديم متخلف في تعديلات اللوحة.
 */
export type CatalogPriceMap = Record<
  string,
  {
    price: number;
    priceNote?: string;
    priceSourceUrl?: string;
    referencePrice?: number | null;
    referenceSourceUrl?: string;
    referenceDate?: string;
    image?: string | null;
  }
>;

export type PriceSyncResult = {
  applied: boolean;
  changed: number;
  skippedPinned: number;
};

export const syncCatalogPrices = (
  prices: CatalogPriceMap,
  stampKey: string,
  stamp: string
): PriceSyncResult => {
  const nothing: PriceSyncResult = {
    applied: false,
    changed: 0,
    skippedPinned: 0
  };
  try {
    if (window.localStorage.getItem(stampKey) === stamp) return nothing;
  } catch {
    return nothing;
  }
  const current = readRaw();
  if (!current || current.length === 0) return nothing;

  const overrides = readPanelOverrides();
  let overridesChanged = false;
  let changed = 0;
  let skippedPinned = 0;
  const now = new Date().toISOString();

  const next = current.map((item) => {
    const entry = prices[item.id];
    if (!entry || typeof entry.price !== 'number') return item;
    const override = overrides[item.id];
    const pinned = item.pricePinned === true || override?.pricePinned === true;
    if (pinned) {
      skippedPinned += 1;
      return item;
    }
    if (
      override &&
      override.price !== undefined &&
      override.price !== entry.price
    ) {
      overrides[item.id] = { ...override, price: entry.price };
      overridesChanged = true;
    }
    // الصورة بتتزامن لوحدها: لو الملف شالها، بتتشال حتى لو السعر مثبّت من اللوحة.
    const entryImage =
      entry.image === undefined ? undefined : entry.image ?? '';
    const imageChanged =
      entryImage !== undefined && (item.image || '') !== entryImage;
    if (pinned) {
      skippedPinned += 1;
      if (!imageChanged) return item;
      changed += 1;
      return { ...item, image: entryImage as string, updatedAt: now };
    }
    const samePrice = item.price === entry.price;
    const sameNote = (item.priceNote || '') === (entry.priceNote || '');
    const sameSource =
      (item.priceSourceUrl || '') === (entry.priceSourceUrl || '');
    const sameRef =
      (item.referencePrice ?? null) === (entry.referencePrice ?? null) &&
      (item.referenceSourceUrl || '') === (entry.referenceSourceUrl || '') &&
      (item.referenceDate || '') === (entry.referenceDate || '');
    if (samePrice && sameNote && sameSource && sameRef && !imageChanged) {
      return item;
    }
    changed += 1;
    return {
      ...item,
      ...(entryImage !== undefined ? { image: entryImage } : {}),
      price: entry.price,
      priceNote: entry.priceNote || '',
      priceSourceUrl: entry.priceSourceUrl || '',
      referencePrice: entry.referencePrice ?? null,
      referenceSourceUrl: entry.referenceSourceUrl || '',
      referenceDate: entry.referenceDate || '',
      availability:
        item.availability === 'price_pending' ? 'available' : item.availability,
      updatedAt: now
    };
  });

  if (changed > 0) writeRaw(next);
  if (overridesChanged) writePanelOverrides(overrides);
  try {
    window.localStorage.setItem(stampKey, stamp);
  } catch {
    /* التخزين مش متاح */
  }
  return { applied: changed > 0, changed, skippedPinned };
};

/**
 * حذف منتجات من الكتالوج المحفوظ مرة واحدة: بيشيل السجلات من الكتالوج ومن
 * تعديلات اللوحة، وبيسيب أي حاجة تانية زي ما هي. العلم بيتحفظ بعد أول تشغيل،
 * فمش بيتنفذ تاني ولا بيمسح حاجة تانية.
 */
export const removeCatalogProductsOnce = (
  ids: string[],
  flagKey: string
): { removed: number; ran: boolean } => {
  try {
    if (window.localStorage.getItem(flagKey) === '1') {
      return { removed: 0, ran: false };
    }
  } catch {
    return { removed: 0, ran: false };
  }
  const wanted = new Set(ids);
  const current = readRaw();
  let removed = 0;
  if (current && current.length > 0) {
    const next = current.filter((item) => !wanted.has(item.id));
    removed = current.length - next.length;
    if (removed > 0) writeRaw(next);
  }
  const overrides = readPanelOverrides();
  let overridesChanged = false;
  Object.keys(overrides).forEach((id) => {
    if (wanted.has(id)) {
      delete overrides[id];
      overridesChanged = true;
    }
  });
  if (overridesChanged) writePanelOverrides(overrides);
  try {
    window.localStorage.setItem(flagKey, '1');
  } catch {
    /* التخزين مش متاح */
  }
  return { removed, ran: true };
};

/**
 * إلغاء تثبيت سعر: بيمشي سعر الملف على المنتج فورًا في الاتنين، المنتج نفسه
 * وتعديلات اللوحة، من غير ما يستنى ملف جديد.
 */
export const unpinCatalogPrice = (
  id: string,
  prices: CatalogPriceMap
): CatalogRecord[] => {
  const records = readRaw() || [];
  const entry = prices[id];
  const now = new Date().toISOString();
  const next = writeRaw(
    records.map((item) => {
      if (item.id !== id) return item;
      if (!entry) return { ...item, pricePinned: false };
      return {
        ...item,
        pricePinned: false,
        price: entry.price,
        priceNote: entry.priceNote || '',
        priceSourceUrl: entry.priceSourceUrl || '',
        availability:
          item.availability === 'price_pending' ? 'available' : item.availability,
        updatedAt: now
      };
    })
  );
  const overrides = readPanelOverrides();
  const override = overrides[id];
  if (override) {
    overrides[id] = entry
      ? { ...override, pricePinned: false, price: entry.price }
      : { ...override, pricePinned: false };
    writePanelOverrides(overrides);
  }
  return next;
};
