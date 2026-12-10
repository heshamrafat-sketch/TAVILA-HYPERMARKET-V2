export type TavilaLang = 'ar' | 'en';

export interface TavilaDictionary {
  brandName: string;
  tagline: string;
  searchLabel: string;
  searchPlaceholder: string;
  nearbyStoresTitle: string;
  nearbyStoresAction: string;
  viewAll: string;
  categoriesTitle: string;
  featuredProductsTitle: string;
  addToCart: string;
  startShoppingBottom: string;
  activeStatus: string;
  inactiveStatus: string;
  subscribedStatus: string;
  unsubscribedStatus: string;
  navHome: string;
  navPayment: string;
  navCart: string;
  navAccount: string;
}

export const TAVILA_DICTIONARY: Record<TavilaLang, TavilaDictionary> = {
  ar: {
    brandName: 'تافيلا | TAVILA',
    tagline: 'كل احتياجاتك في مكان واحد',
    searchLabel: 'ابحث عن أي منتج في تافيلا TAVILA',
    searchPlaceholder: 'اكتب اسم المنتج أو العلامة التجارية...',
    nearbyStoresTitle: 'متاجر قريبة منك',
    nearbyStoresAction: 'تحديد عبر الخرائط',
    viewAll: 'عرض الكل ←',
    categoriesTitle: 'كل الأقسام الرئيسية',
    featuredProductsTitle: 'منتجات تهمك',
    addToCart: '+ أضف للسلة',
    startShoppingBottom: 'ابدأ التسوق',
    activeStatus: 'نشط',
    inactiveStatus: 'غير نشط',
    subscribedStatus: 'مشترك',
    unsubscribedStatus: 'غير مشترك',
    navHome: 'الرئيسية',
    navPayment: 'طرق الدفع',
    navCart: 'السلة',
    navAccount: 'حسابي',
  },
  en: {
    brandName: 'TAVILA',
    tagline: 'All your needs in one place',
    searchLabel: 'Search any product in Tavila',
    searchPlaceholder: 'Type product name or brand...',
    nearbyStoresTitle: 'Stores Near You',
    nearbyStoresAction: 'Locate on Maps',
    viewAll: 'View All →',
    categoriesTitle: 'Main Categories',
    featuredProductsTitle: 'Products For You',
    addToCart: '+ Add to Cart',
    startShoppingBottom: 'Start Shopping',
    activeStatus: 'Active',
    inactiveStatus: 'Inactive',
    subscribedStatus: 'Subscribed',
    unsubscribedStatus: 'Unsubscribed',
    navHome: 'Home',
    navPayment: 'Payment',
    navCart: 'Cart',
    navAccount: 'Account',
  },
};
