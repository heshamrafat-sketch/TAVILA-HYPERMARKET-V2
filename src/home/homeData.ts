export type HomeLanguage = 'ar' | 'en';

export interface HomeStore {
  id: string;
  name_ar: string;
  name_en: string;
  image_url: string;
  distance_km?: number;
  is_active: boolean;
}

export interface HomeCategory {
  id: string;
  name_ar: string;
  name_en: string;
  image_url: string;
  slug: string;
}

export interface HomeProduct {
  id: string;
  name_ar: string;
  name_en: string;
  image_url: string;
  price: number | null;
  category_id?: string;
  availability: 'available' | 'out_of_stock' | 'coming_soon' | 'price_pending';
}

export const fallbackStores: HomeStore[] = [];

export const fallbackCategories: HomeCategory[] = [
  {
    id: 'meat',
    name_ar: 'اللحوم',
    name_en: 'Meat',
    image_url: '',
    slug: 'meat',
  },
  {
    id: 'dairy',
    name_ar: 'الألبان',
    name_en: 'Dairy',
    image_url: '',
    slug: 'dairy',
  },
  {
    id: 'vegetables',
    name_ar: 'الخضروات',
    name_en: 'Vegetables',
    image_url: '',
    slug: 'vegetables',
  },
  {
    id: 'fruits',
    name_ar: 'الفواكه',
    name_en: 'Fruits',
    image_url: '',
    slug: 'fruits',
  },
  {
    id: 'drinks',
    name_ar: 'المشروبات',
    name_en: 'Drinks',
    image_url: '',
    slug: 'drinks',
  },
  {
    id: 'frozen',
    name_ar: 'المجمدات',
    name_en: 'Frozen Food',
    image_url: '',
    slug: 'frozen',
  },
  {
    id: 'cleaning',
    name_ar: 'المنظفات',
    name_en: 'Cleaning',
    image_url: '',
    slug: 'cleaning',
  },
];

export const fallbackProducts: HomeProduct[] = [];
