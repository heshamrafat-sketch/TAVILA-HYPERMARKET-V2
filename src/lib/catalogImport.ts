/**
 * ملف أسعار وصور الكتالوج (٤٣١ منتج حقيقي) من وكيل بحث الأسعار.
 * السعر في الملف هو سعر البيع النهائي بعد الزيادة، فبيدخل الكتالوج زي ما هو
 * ومفيش أي زيادة تتحسب عليه تاني. كل id زي ما هو، ومفيش إعادة ترقيم.
 */
import rows from '../data/catalogExport.json';
import type { CatalogRecord } from './catalogStore';
import { productImageUrl } from './supabase';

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
  /** مرجع سوق مؤرخ (أرخص سعر سلسلة كبيرة). مش موجود في كل ملف أسعار. */
  referencePrice?: number | null;
  referenceSourceUrl?: string | null;
  referenceDate?: string | null;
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
  // الصورة في الملف باسم الملف في مخزننا، والرابط العام بيتولد من getPublicUrl.
  image: productImageUrl(row.image),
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
  imageSourceUrl: row.image_source_url || '',
  referencePrice:
    typeof row.referencePrice === 'number' && row.referencePrice > 0
      ? row.referencePrice
      : null,
  referenceSourceUrl: row.referenceSourceUrl || '',
  referenceDate: row.referenceDate || ''
});

export const catalogExportSeed = (): CatalogRecord[] =>
  CATALOG_EXPORT_ROWS.map(exportRowToRecord);

/**
 * مفتاح بصمة الأسعار المحفوظة على المتصفح. الاستيراد بيحصل مرة واحدة بس، فأي
 * متصفح فتح الموقع قبل ملف أسعار جديد محتفظ بالأسعار القديمة. المزامنة بتقارن
 * البصمة: لو الملف اتغير بتحدّث السعر وملاحظته ومصدره بس.
 */
export const PRICE_SYNC_STAMP_KEY = 'tavila-catalog-price-stamp-v1';

const fnv1a = (input: string): string => {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, '0');
};

export type CatalogFilePrice = {
  price: number;
  priceNote?: string;
  priceSourceUrl?: string;
  referencePrice?: number | null;
  referenceSourceUrl?: string;
  referenceDate?: string;
  /**
   * صورة الملف. null معناها إن الصورة اتشالت من الملف (صورة منتج تاني)،
   * فالمزامنة لازم تنزّل الصورة من المتصفح اللي عنده الكتالوج قديم.
   */
  image?: string | null;
};

/**
 * أسعار الملف نفسه: id ← السعر وملاحظته ومصدره. مفيش قايمة ids مكتوبة بإيد،
 * فأي ملف أسعار جديد بيشتغل من غير تعديل كود.
 */
export const catalogFilePrices = (): Record<string, CatalogFilePrice> => {
  const out: Record<string, CatalogFilePrice> = {};
  CATALOG_EXPORT_ROWS.forEach((row) => {
    if (typeof row.price !== 'number' || !(row.price > 0)) return;
    out[row.id] = {
      price: row.price,
      priceNote: row.price_note || undefined,
      priceSourceUrl: row.price_source_url || undefined,
      referencePrice:
        typeof row.referencePrice === 'number' && row.referencePrice > 0
          ? row.referencePrice
          : null,
      referenceSourceUrl: row.referenceSourceUrl || '',
      referenceDate: row.referenceDate || '',
      // نفس تحويل الصورة اللي في السيد: الملف فيه اسم الملف بس.
      image: row.image ? productImageUrl(row.image) : null
    };
  });
  return out;
};

/**
 * بصمة بتتحسب وقت البناء من السعر وملاحظته ومصدره لكل منتج. بتتغير بس لما
 * بيانات السعر في الملف تتغير، وهي اللي بتخلي المزامنة تشتغل مرة واحدة لكل ملف.
 */
export const CATALOG_PRICE_STAMP = (() => {
  const prices = catalogFilePrices();
  const fingerprint = Object.keys(prices)
    .sort()
    .map((id) => {
      const entry = prices[id];
      return `${id}=${entry.price}|${entry.priceNote || ''}|${
        entry.priceSourceUrl || ''
      }|${entry.referencePrice || ''}|${entry.referenceSourceUrl || ''}|${
        entry.referenceDate || ''
      }|${entry.image || ''}`;
    })
    .join('\n');
  return fnv1a(fingerprint);
})();

/**
 * منتجات إيزيس اللي اتشالت بقرار الإدارة (البراند مش موزع في كل المحافظات).
 * القايمة دي بتتشال من الكتالوج المحفوظ مرة واحدة على المتصفحات القديمة.
 */
export const REMOVED_ISIS_IDS: string[] = [
  'isis-anise',
  'isis-artichoke',
  'isis-barley',
  'isis-barley-mix',
  'isis-black-pepper',
  'isis-blackseed-oil',
  'isis-caraway',
  'isis-chamomile',
  'isis-chickpeas',
  'isis-cinnamon',
  'isis-cinnamon-ginger',
  'isis-coriander',
  'isis-cumin',
  'isis-curry-tea',
  'isis-dates-pitted',
  'isis-dates-stuffed',
  'isis-flaxseed-oil',
  'isis-ginger-lemon',
  'isis-green-tea',
  'isis-green-tea-mint',
  'isis-herbal-salt',
  'isis-hibiscus',
  'isis-honey-black',
  'isis-honey-blackseed',
  'isis-honey-pure',
  'isis-jinseng',
  'isis-lentils',
  'isis-marjoram',
  'isis-matcha',
  'isis-mint',
  'isis-moringa',
  'isis-olive-oil',
  'isis-peanut-oil',
  'isis-sesame-oil',
  'isis-tahini',
  'isis-thyme',
  'isis-tilia',
  'isis-white-beans'
];

export const ISIS_REMOVAL_FLAG = 'tavila-catalog-isis-removal-v1';

/**
 * تنضيف تاني بعد إيزيس: أربع منتجات أعشاب من غير براند اتشالت من ملف الأسعار
 * بقرار الإدارة، وبتتشال من الكتالوج المحفوظ مرة واحدة.
 */
export const REMOVED_HERB_IDS: string[] = [
  'tea-anise',
  'tea-hibiscus',
  'tea-chamomile',
  'tea-cinnamon'
];

export const HERB_REMOVAL_FLAG = 'tavila-catalog-herbs-removal-v2';
