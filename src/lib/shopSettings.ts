/**
 * إعدادات صفحة التسوق: كل حاجة هنا بتتقرأ من التخزين وبتتعدل من اللوحة،
 * مش مكتوبة في الصفحة. أي قسم/شريط/فلتر جديد يتضاف كإعداد مش كود.
 */

export type ShopPriceBand = {
  id: string;
  label: string;
  min: number | null;
  max: number | null;
};

export type ShopPageSettings = {
  /** شرائح السعر المعروضة فوق. لو فاضية مفيش فلتر سعر. */
  priceBands: ShopPriceBand[];
  showPriceFilter: boolean;
  showCategoryFilter: boolean;
  showMerchantFilter: boolean;
  showSortOptions: boolean;
  showReorderStrip: boolean;
  showOffersStrip: boolean;
  /** حد أقصى لعدد المنتجات المعروضة في الصفحة الواحدة. 0 يعني الكل. */
  productsPerPage: number;
  /** عنوان قسم المنتجات. */
  productsSectionTitle: string;
};

export const SHOP_PAGE_SETTINGS_KEY = 'tavila-shop-page-settings-v1';

export const DEFAULT_SHOP_PAGE_SETTINGS: ShopPageSettings = {
  priceBands: [
    { id: 'under50', label: 'أقل من ٥٠', min: null, max: 50 },
    { id: '50to100', label: 'من ٥٠ لـ ١٠٠', min: 50, max: 100 },
    { id: '100to250', label: 'من ١٠٠ لـ ٢٥٠', min: 100, max: 250 },
    { id: 'above250', label: 'أكثر من ٢٥٠', min: 250, max: null }
  ],
  showPriceFilter: true,
  showCategoryFilter: true,
  showMerchantFilter: true,
  showSortOptions: true,
  showReorderStrip: true,
  showOffersStrip: true,
  productsPerPage: 0,
  productsSectionTitle: 'كل المنتجات'
};

const readJson = <T,>(key: string): T | null => {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
};

const writeJson = (key: string, value: unknown): void => {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* التخزين مش متاح */
  }
};

export const readShopPageSettings = (): ShopPageSettings => {
  const stored = readJson<Partial<ShopPageSettings>>(SHOP_PAGE_SETTINGS_KEY);
  if (!stored || typeof stored !== 'object') {
    return { ...DEFAULT_SHOP_PAGE_SETTINGS, priceBands: [...DEFAULT_SHOP_PAGE_SETTINGS.priceBands] };
  }
  const bands = Array.isArray(stored.priceBands)
    ? stored.priceBands.filter(
        (band): band is ShopPriceBand =>
          Boolean(band) && typeof band.label === 'string' && band.label.trim() !== ''
      )
    : DEFAULT_SHOP_PAGE_SETTINGS.priceBands;
  return {
    ...DEFAULT_SHOP_PAGE_SETTINGS,
    ...stored,
    priceBands: bands.map((band, index) => ({
      id: band.id || `band-${index}`,
      label: band.label,
      min: typeof band.min === 'number' ? band.min : null,
      max: typeof band.max === 'number' ? band.max : null
    }))
  };
};

export const saveShopPageSettings = (
  settings: ShopPageSettings
): ShopPageSettings => {
  writeJson(SHOP_PAGE_SETTINGS_KEY, settings);
  return settings;
};

export const bandMatchesPrice = (
  band: ShopPriceBand,
  price: number | null
): boolean => {
  if (typeof price !== 'number') return false;
  if (band.min !== null && price < band.min) return false;
  if (band.max !== null && price > band.max) return false;
  return true;
};

export const describeBand = (band: ShopPriceBand): string => {
  if (band.min === null && band.max === null) return 'أي سعر';
  if (band.min === null) return `أقل من ${band.max}`;
  if (band.max === null) return `أكثر من ${band.min}`;
  return `من ${band.min} لـ ${band.max}`;
};
