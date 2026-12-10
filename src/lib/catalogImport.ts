/**
 * ملف أسعار وصور الكتالوج (٤٣١ منتج حقيقي) من وكيل بحث الأسعار.
 * السعر في الملف هو سعر البيع النهائي بعد الزيادة، فبيدخل الكتالوج زي ما هو
 * ومفيش أي زيادة تتحسب عليه تاني. كل id زي ما هو، ومفيش إعادة ترقيم.
 */
import rows from '../data/catalogExport.json';
import type { CatalogRecord } from './catalogStore';

export type ExportPriceConfidence =
  | 'sourced'
  | 'scaled'
  | 'catalog_existing'
  | 'category_estimate';

export type CatalogExportRow = {
  id: string;
  name: string;
  section: string;
  subdivision: string;
  brand: string;
  size: string;
  price: number | null;
  price_source_url: string | null;
  price_confidence: ExportPriceConfidence;
  price_note: string | null;
  image: string | null;
  image_source_url: string | null;
  stock: string;
  status: string;
};

export const CATALOG_EXPORT_ROWS = rows as CatalogExportRow[];

export const EXPORT_IMPORT_FLAG = 'tavila-catalog-export-v3';

export const PRICE_CONFIDENCE_LABELS: Record<ExportPriceConfidence, string> = {
  sourced: 'سعر من صفحة المنتج',
  scaled: 'سعر محسوب من عبوة تانية',
  catalog_existing: 'سعر من الكتالوج الحالي',
  category_estimate: 'تقدير من الفئة (محتاج تأكيد)'
};

export const exportRowToRecord = (
  row: CatalogExportRow,
  index: number
): CatalogRecord => ({
  id: row.id,
  name: row.name,
  description: row.subdivision,
  // السعر النهائي زي ما هو: الزيادة محسوبة جوه الملف، مفيش جمع تاني.
  price: typeof row.price === 'number' ? row.price : null,
  category: row.section,
  subcategory: row.subdivision || 'عام',
  image: row.image || '',
  brand: row.brand || 'تافيلا',
  variant: row.subdivision || '',
  packSize: row.size || 'متوفر',
  availability:
    row.stock === 'out_of_stock'
      ? 'out_of_stock'
      : typeof row.price === 'number' && row.price > 0
        ? 'available'
        : 'price_pending',
  stockCount: row.stock === 'out_of_stock' ? 0 : 12,
  position: index + 1,
  isDemo: false,
  priceConfidence: row.price_confidence,
  priceNote: row.price_note || '',
  priceSourceUrl: row.price_source_url || '',
  imageSourceUrl: row.image_source_url || ''
});

export const catalogExportSeed = (): CatalogRecord[] =>
  CATALOG_EXPORT_ROWS.map(exportRowToRecord);

/**
 * أسعار السوق اللي اترفعت بعد أول استيراد للكتالوج. المتصفح اللي استورد نسخة
 * قديمة مش هيشوفها من غير ترحيل، لأن الاستيراد بيحصل مرة واحدة بس.
 */
export const MARKET_PRICE_FLAG = 'tavila-catalog-market-prices-v1';

export const MARKET_PRICE_IDS = [
  'beef-steak-500',
  'butter-almarai',
  'cheese-domty-feta',
  'cheese-mozzarella',
  'chicken-fillet-koki-900',
  'chicken-shahd-whole',
  'milk-juhayna-lactose',
  'ostrich-meat-500',
  'yogurt-almarai-greek',
  'yogurt-almarai-natural'
];

/** الأسعار من ملف التصدير نفسه، مش أرقام مكتوبة هنا. */
export const marketPriceOverrides = (): Record<
  string,
  { price: number; priceNote?: string; priceSourceUrl?: string }
> => {
  const wanted = new Set(MARKET_PRICE_IDS);
  const out: Record<
    string,
    { price: number; priceNote?: string; priceSourceUrl?: string }
  > = {};
  CATALOG_EXPORT_ROWS.forEach((row) => {
    if (!wanted.has(row.id) || typeof row.price !== 'number') return;
    out[row.id] = {
      price: row.price,
      priceNote: row.price_note || undefined,
      priceSourceUrl: row.price_source_url || undefined
    };
  });
  return out;
};
