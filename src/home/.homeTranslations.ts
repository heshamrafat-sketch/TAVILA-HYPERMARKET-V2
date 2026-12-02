import type { HomeLanguage } from './homeData';

export const homeTranslations = {
  ar: {
    welcome: 'أهلاً بك في TAVILA',
    tagline: 'كل احتياجاتك في مكان واحد',
    search: 'ابحث عن المنتجات والمتاجر...',
    nearbyStores: 'متاجر قريبة من موقعك',
    categories: 'تسوق حسب الأقسام',
    featuredProducts: 'منتجات تهمك',
    allProducts: 'عرض كل المنتجات',
    startShopping: 'ابدأ التسوق',
    home: 'الرئيسية',
    paymentMethods: 'طرق الدفع',
    cart: 'السلة',
    account: 'حسابي',
    emptyStores: 'سيتم عرض المتاجر القريبة منك قريبًا',
    emptyProducts: 'لا توجد منتجات للعرض حاليًا',
    available: 'متاح',
    outOfStock: 'نفد المخزون',
    comingSoon: 'قريبًا',
    pricePending: 'السعر يحدد عند الطلب',
    currency: 'جنيه',
    language: 'English',
    location: 'حدد موقعك',
    allCategories: 'جميع الأقسام',
  },
  en: {
    welcome: 'Welcome to TAVILA',
    tagline: 'Everything you need in one place',
    search: 'Search products and stores...',
    nearbyStores: 'Stores Near You',
    categories: 'Shop by Category',
    featuredProducts: 'Products You May Like',
    allProducts: 'View All Products',
    startShopping: 'Start Shopping',
    home: 'Home',
    paymentMethods: 'Payment Methods',
    cart: 'Cart',
    account: 'Account',
    emptyStores: 'Nearby stores will appear here soon',
    emptyProducts: 'No products available right now',
    available: 'Available',
    outOfStock: 'Out of Stock',
    comingSoon: 'Coming Soon',
    pricePending: 'Price on request',
    currency: 'EGP',
    language: 'العربية',
    location: 'Set Your Location',
    allCategories: 'All Categories',
  },
} as const;

export type HomeTranslationKey =
  keyof typeof homeTranslations.ar;

export const getHomeText = (
  language: HomeLanguage,
  key: HomeTranslationKey,
): string => homeTranslations[language][key];
