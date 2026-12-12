// src/lib/catalogDb.ts
// الكتالوج بقى في قاعدة البيانات بدل ما يكون في متصفح كل زائر:
// القراءة للزوار من جدول catalog_products، والكتابة للموظفين بس (RLS).
// الـ localStorage فضل موجود ككاش للعرض السريع ولما الشبكة تقطع.
import { hasConfiguredSupabase, productImageUrl, supabase } from './supabase';
import type { CatalogRecord } from './catalogStore';

export type CatalogDbRow = {
  id: string;
  name: string;
  section: string | null;
  subdivision: string | null;
  brand: string | null;
  size: string | null;
  price: number | string | null;
  price_source_url: string | null;
  price_confidence: string | null;
  price_note: string | null;
  image: string | null;
  image_source_url: string | null;
  stock: string | null;
  status: string | null;
  referencePrice: number | string | null;
  referenceSourceUrl: string | null;
  referenceDate: string | null;
  image_note: string | null;
  image_neutral?: boolean | null;
  position: number | null;
  updated_at?: string | null;
};

const num = (value: number | string | null | undefined): number | null => {
  if (value === null || value === undefined || value === '') return null;
  const parsed = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : null;
};

/** صف قاعدة البيانات ← نفس شكل CatalogRecord اللي كل الشاشات بتقراه. */
export const dbRowToRecord = (row: CatalogDbRow): CatalogRecord => {
  const price = num(row.price);
  return {
    id: row.id,
    name: row.name,
    description: row.subdivision || '',
    price,
    category: row.section || '',
    subcategory: row.subdivision || 'عام',
    // الصورة: ملفنا المحفوظ أولًا، وبعده رابط الصورة الأصلية من المتجر —
    // من غير كده المنتجات اللي جاية من الكتالوج بتظهر من غير صورة في القوائم.
    image: row.image ? productImageUrl(row.image) : row.image_source_url || '',
    brand: row.brand || 'تافيلا',
    variant: row.subdivision || '',
    packSize: row.size || 'متوفر',
    availability:
      row.stock === 'out_of_stock'
        ? 'out_of_stock'
        : price !== null && price > 0
          ? 'available'
          : 'price_pending',
    stockCount: row.stock === 'out_of_stock' ? 0 : 12,
    position: typeof row.position === 'number' ? row.position : undefined,
    isDemo: false,
    priceConfidence:
      (row.price_confidence as CatalogRecord['priceConfidence']) || undefined,
    priceNote: row.price_note || '',
    priceSourceUrl: row.price_source_url || '',
    imageSourceUrl: row.image_source_url || '',
    imageNeutral: row.image_neutral === true,
    referencePrice: num(row.referencePrice),
    referenceSourceUrl: row.referenceSourceUrl || '',
    referenceDate: row.referenceDate || '',
    updatedAt: row.updated_at || undefined
  };
};

/** CatalogRecord ← صف قاعدة البيانات. الصور المحلية المؤقتة مش بتتخزن. */
export const recordToDbRow = (record: CatalogRecord) => {
  const image = (record.image || '').trim();
  return {
    id: record.id,
    name: record.name,
    section: record.category || '',
    subdivision: record.subcategory || '',
    brand: record.brand || '',
    size: record.packSize || '',
    price: typeof record.price === 'number' ? record.price : null,
    price_source_url: record.priceSourceUrl || '',
    price_confidence: record.priceConfidence || '',
    price_note: record.priceNote || '',
    image: /^(data:|blob:)/i.test(image) ? '' : image,
    image_source_url: record.imageSourceUrl || '',
    stock: record.availability === 'out_of_stock' ? 'out_of_stock' : 'in_stock',
    status: 'active',
    referencePrice:
      typeof record.referencePrice === 'number' ? record.referencePrice : null,
    referenceSourceUrl: record.referenceSourceUrl || '',
    referenceDate: record.referenceDate || '',
    position: typeof record.position === 'number' ? record.position : null,
    updated_at: new Date().toISOString()
  };
};

/**
 * قراءة الكتالوج من قاعدة البيانات.
 * null معناها «مقدرتش أقرأ» (مفيش إعدادات أو الشبكة وقعت) — وقتها المتجر
 * بيفضل على الكاش المحلي بدل ما يبقى فاضي.
 */
export const fetchCatalogFromDb = async (): Promise<CatalogRecord[] | null> => {
  if (!hasConfiguredSupabase) return null;
  try {
    // الكتالوج بقى آلاف الصفوف، فبنقراه على صفحات لحد ما يخلص.
    // الحد القديم ٢٠٠٠ كان بيقطع الكتالوج في نصه ويسيب منتجات مش ظاهرة.
    const PAGE = 1000;
    const rows: CatalogDbRow[] = [];
    for (let from = 0; ; from += PAGE) {
      const { data, error } = await supabase
        .from('catalog_products')
        .select(
          'id,name,section,subdivision,brand,size,price,price_source_url,price_confidence,price_note,image,image_source_url,stock,status,"referencePrice","referenceSourceUrl","referenceDate",image_note,image_neutral,position,updated_at'
        )
        .eq('status', 'active')
        .order('position', { ascending: true })
        .order('id', { ascending: true })
        .range(from, from + PAGE - 1);
      if (error) {
        console.warn('catalog: read failed', error.message);
        return rows.length ? rows.map(dbRowToRecord) : null;
      }
      const page = (data || []) as unknown as CatalogDbRow[];
      rows.push(...page);
      if (page.length < PAGE) break;
    }
    if (rows.length === 0) return null;
    return rows.map(dbRowToRecord);
  } catch (error) {
    console.warn('catalog: read failed', error);
    return null;
  }
};

/** رفع منتج واحد (إضافة أو تعديل) — RLS بترفض غير الموظفين. */
export const pushCatalogRecord = async (
  record: CatalogRecord
): Promise<string | null> => {
  if (!hasConfiguredSupabase) return null;
  try {
    const { error } = await supabase
      .from('catalog_products')
      .upsert(recordToDbRow(record), { onConflict: 'id' });
    if (error) {
      console.warn('catalog: save failed', error.message);
      return error.message;
    }
    return null;
  } catch (error) {
    console.warn('catalog: save failed', error);
    return String(error);
  }
};

/** حذف منتج من قاعدة البيانات. */
export const deleteCatalogRecordRow = async (
  id: string
): Promise<string | null> => {
  if (!hasConfiguredSupabase) return null;
  try {
    const { error } = await supabase
      .from('catalog_products')
      .delete()
      .eq('id', id);
    if (error) {
      console.warn('catalog: delete failed', error.message);
      return error.message;
    }
    return null;
  } catch (error) {
    console.warn('catalog: delete failed', error);
    return String(error);
  }
};
