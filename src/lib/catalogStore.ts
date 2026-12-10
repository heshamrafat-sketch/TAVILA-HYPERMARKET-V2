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
  merchantId?: string;
  isDemo?: boolean;
  createdAt?: string;
  updatedAt?: string;
};

export const CATALOG_STORAGE_KEY = 'tavila-catalog-v1';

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
  } catch {
    /* التخزين مش متاح */
  }
  return records;
};

/**
 * بترجع الكتالوج المحفوظ. أول مرة بتحفظ النسخة اللي جاية من الملف.
 * ولو الملف زاد منتجات جديدة بعد كده، بتضيفها من غير ما تمسح تعديلات اللوحة.
 */
export const readCatalog = (seed: CatalogRecord[]): CatalogRecord[] => {
  const stored = readRaw();
  if (!stored || stored.length === 0) {
    if (seed.length === 0) return [];
    return writeRaw(seed.map((item) => ({ ...item })));
  }
  const storedIds = new Set(stored.map((item) => item.id));
  const missing = seed.filter((item) => !storedIds.has(item.id));
  if (missing.length === 0) return stored;
  return writeRaw([...stored, ...missing.map((item) => ({ ...item }))]);
};

export const writeCatalog = (records: CatalogRecord[]): CatalogRecord[] =>
  writeRaw(records);

export const upsertCatalogProduct = (
  record: CatalogRecord
): CatalogRecord[] => {
  const records = readRaw() || [];
  const now = new Date().toISOString();
  const existing = records.find((item) => item.id === record.id);
  const next: CatalogRecord = {
    ...existing,
    ...record,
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
