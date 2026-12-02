export type HomeLanguage = 'ar' | 'en';

export type HomeTranslationKey =
  | 'welcome' | 'heroTitle' | 'heroDescription' | 'search'
  | 'searchPlaceholder' | 'nearbyStores' | 'viewAll' | 'distance'
  | 'categories' | 'featuredProducts' | 'addToCart' | 'addedToCart'
  | 'cart' | 'account' | 'paymentMethods' | 'home' | 'loading'
  | 'loadError' | 'emptyStores' | 'emptyCategories' | 'emptyProducts'
  | 'retry' | 'currency' | 'language' | 'meat' | 'dairy'
  | 'vegetables' | 'fruits' | 'drinks' | 'cleaners' | 'frozen'
  | 'freshBeef' | 'fullFatMilk' | 'localOrange' | 'freshTomatoes';

export const homeTranslations: Record<HomeLanguage, Record<HomeTranslationKey, string>> = {
  ar: {
    welcome: 'أهلاً بك في TAVILA',
    heroTitle: 'كل احتياجاتك في مكان واحد',
    heroDescription: 'تسوق احتياجاتك اليومية من أجود المنتجات في مكان واحد.',
    search: 'بحث',
    searchPlaceholder: 'ابحث عن منتج...',
    nearbyStores: 'متاجر قريبة من موقعك',
    viewAll: 'عرض الكل',
    distance: 'كم',
    categories: 'الأقسام',
    featuredProducts: 'منتجات تهمك',
    addToCart: 'أضف للسلة',
    addedToCart: 'تمت الإضافة للسلة',
    cart: 'السلة',
    account: 'حسابي',
    paymentMethods: 'طرق الدفع',
    home: 'الرئيسية',
    loading: 'جارٍ تحميل البيانات...',
    loadError: 'تعذر تحميل البيانات حاليًا.',
    emptyStores: 'لا توجد متاجر قريبة متاحة حاليًا.',
    emptyCategories: 'لا توجد أقسام متاحة حاليًا.',
    emptyProducts: 'لا توجد منتجات متاحة حاليًا.',
    retry: 'إعادة المحاولة',
    currency: 'ج.م',
    language: 'English',
    meat: 'لحوم',
    dairy: 'ألبان',
    vegetables: 'خضروات',
    fruits: 'فواكه',
    drinks: 'مشروبات',
    cleaners: 'منظفات',
    frozen: 'مجمدات',
    freshBeef: 'لحم بقري طازج',
    fullFatMilk: 'حليب كامل الدسم',
    localOrange: 'برتقال بلدي',
    freshTomatoes: 'طماطم طازجة'
  },
  en: {
    welcome: 'Welcome to TAVILA',
    heroTitle: 'Everything You Need in One Place',
    heroDescription: 'Shop your daily essentials and quality products in one place.',
    search: 'Search',
    searchPlaceholder: 'Search for a product...',
    nearbyStores: 'Stores Near Your Location',
    viewAll: 'View All',
    distance: 'km',
    categories: 'Categories',
    featuredProducts: 'Featured Products',
    addToCart: 'Add to Cart',
    addedToCart: 'Added to Cart',
    cart: 'Cart',
    account: 'My Account',
    paymentMethods: 'Payment Methods',
    home: 'Home',
    loading: 'Loading data...',
    loadError: 'Unable to load data right now.',
    emptyStores: 'No nearby stores are currently available.',
    emptyCategories: 'No categories are currently available.',
    emptyProducts: 'No products are currently available.',
    retry: 'Try Again',
    currency: 'EGP',
    language: 'العربية',
    meat: 'Meat',
    dairy: 'Dairy',
    vegetables: 'Vegetables',
    fruits: 'Fruits',
    drinks: 'Drinks',
    cleaners: 'Cleaning Supplies',
    frozen: 'Frozen Foods',
    freshBeef: 'Fresh Beef',
    fullFatMilk: 'Full-Fat Milk',
    localOrange: 'Local Oranges',
    freshTomatoes: 'Fresh Tomatoes'
  }
};

export function getHomeTranslation(language: HomeLanguage, key: HomeTranslationKey): string {
  return homeTranslations[language][key];
}

export function getHomeDirection(language: HomeLanguage): 'rtl' | 'ltr' {
  return language === 'ar' ? 'rtl' : 'ltr';
}

export function getHomeLanguage(): HomeLanguage {
  if (typeof window === 'undefined') return 'ar';
  try {
    const saved = window.localStorage.getItem('tavila-language');
    if (saved === 'ar' || saved === 'en') return saved;
  } catch {
    // Keep Arabic as the default if browser storage is unavailable.
  }
  return 'ar';
}

export function saveHomeLanguage(language: HomeLanguage): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem('tavila-language', language);
  } catch {
    // The active React state can still retain the language.
  }
}

export function getLocalizedName(
  language: HomeLanguage,
  value: { name?: string | null; name_ar?: string | null; name_en?: string | null }
): string {
  if (language === 'ar') return value.name_ar || value.name || value.name_en || '';
  return value.name_en || value.name || value.name_ar || '';
}

export function formatHomePrice(price: number | null | undefined, language: HomeLanguage): string {
  if (price === null || price === undefined || !Number.isFinite(price)) {
    return language === 'ar' ? 'السعر يحدد عند الطلب' : 'Price on request';
  }
  const formatted = new Intl.NumberFormat(language === 'ar' ? 'ar-EG' : 'en-EG', {
    maximumFractionDigits: 2
  }).format(price);
  return `${formatted} ${language === 'ar' ? 'ج.م' : 'EGP'}`;
}
