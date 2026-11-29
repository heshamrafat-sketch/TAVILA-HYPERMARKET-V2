
export type ProductAvailability =
  | 'available'
  | 'out_of_stock'
  | 'coming_soon'
  | 'price_pending';

export type TavilaProduct = {
  id: string;
  category: string;
  subcategory: string;
  name: string;
  brand: string;
  variant: string;
  packSize: string;
  imageUrl: string | null;
  retailPrice: number | null;
  wholesalePrice: number | null;
  currency: 'EGP';
  priceSourceName: string | null;
  priceSourceUrl: string | null;
  priceUpdatedAt: string | null;
  productPageUrl: string | null;
  availability: ProductAvailability;
};

export const products: TavilaProduct[] = [];
