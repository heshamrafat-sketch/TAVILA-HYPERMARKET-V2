// -----------------------------------------------------------------------------
// Backward-compatible exports used by src/App.tsx.
// -----------------------------------------------------------------------------

/** Legacy name retained for App.tsx compatibility. */
export const initialCatalog: CatalogCategory[] = catalog;

/**
 * Safe image fallback for categories that do not yet have a dedicated image.
 * Category images are presentation-only; no product or price data is inferred.
 */
const DEFAULT_CATEGORY_IMAGE =
  'https://images.unsplash.com/photo-1604719312566-8912e9227c6a?auto=format&fit=crop&w=800&q=80';

export const categoryImages: Record<string, string> = Object.fromEntries(
  catalog.map((category) => [category.name, DEFAULT_CATEGORY_IMAGE])
);

/** Returns a valid category image, including for custom/merged categories. */
export const getCategoryImage = (categoryName: string): string => {
  const key = String(categoryName ?? '').trim();
  return categoryImages[key] || DEFAULT_CATEGORY_IMAGE;
};

/**
 * Legacy compatibility only. No verified market prices are defined here.
 * Actual product prices must continue to come from product/merchant records.
 */
export const defaultMarketPriceByCategory: Record<string, number> = {};
