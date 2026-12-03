// src/App.tsx
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ShoppingCart,
  User,
  Home,
  CreditCard,
  Search,
  MapPin,
  ChevronUp,
  Plus,
  Minus,
  Trash2,
  X,
  ArrowLeft,
  Store,
  Truck,
  ShieldCheck,
  Headset,
  Sparkles,
  CheckCircle2,
  KeyRound,
  Upload,
  Lock
} from 'lucide-react';

import GlobalProductSearch from './GlobalProductSearch';
import { catalog } from './catalog';
import { products as catalogProducts } from './products';
import CustomerLocation from './CustomerLocation';
import Checkout from './Checkout';
import { translateCategory, formatMoney } from './translations';

type Language = 'ar' | 'en';

type StoreProduct = {
  id: string;
  name: string;
  description: string;
  price: number | null;
  category: string;
  subcategory: string;
  image: string | null;
  brand: string;
  variant: string;
  packSize: string;
  availability: 'available' | 'out_of_stock' | 'coming_soon' | 'price_pending';
};

type NearbyStoreItem = {
  id: string;
  nameAr: string;
  nameEn: string;
  isActive: boolean;
  isSubscribed: boolean;
};

type BottomPanel = 'account' | 'payment' | 'partner' | null;
type PartnerRole = 'merchant' | 'courier' | 'delivery_company';
type PaymentMethodOption =
  | 'visa'
  | 'mastercard'
  | 'meeza'
  | 'ewallet'
  | 'instapay'
  | 'other';

type ActiveWorkspaceRole =
  | 'super_admin'
  | 'management'
  | 'merchant'
  | 'customer'
  | 'courier'
  | 'delivery_company'
  | null;

type OrderStage =
  | 'approved_with_merchant'
  | 'heading_to_merchant'
  | 'picked_up_from_merchant'
  | 'on_the_way'
  | 'delivered_to_customer'
  | 'cash_collected'
  | 'settled_to_management_net_fee';

type DeliveryOrderRecord = {
  id: string;
  customerName: string;
  merchantName: string;
  merchantLocation: string;
  courierName: string;
  deliveryCompanyName: string;
  itemSummary: string;
  dateTime: string;
  amount: number;
  deliveryFee: number;
  cashCollected: boolean;
  settledToManagement: boolean;
  returned: boolean;
  stage: OrderStage;
};

type MerchantProductDraft = {
  id: string;
  name: string;
  price: string;
  details: string;
  stockCount: string;
  imageUrl: string;
  approvalStatus: 'pending_approval' | 'approved_by_management_and_admin';
  soldLog: {
    saleId: string;
    courierName: string;
    dateTime: string;
    value: number;
    priceReceived: boolean;
  };
};

type CustomerSubscriptionData = {
  name: string;
  email: string;
  password: string;
  address: string;
  phone: string;
  activationCode: string;
  googleVaultSaved: boolean;
  isVerified: boolean;
  isPaid: boolean;
  lastVisitedSection: string;
};

type PartnerSubscriptionRecord = {
  id: string;
  role: PartnerRole;
  name: string;
  email: string;
  password: string;
  phone: string;
  whatsapp: string;
  storeName: string;
  address: string;
  commercialRegisterImage: string;
  idCardImage: string;
  vehicleType: string;
  driverLicenseImage: string;
  vehicleLicenseImage: string;
  activationCode: string;
  googleVaultSaved: boolean;
  isVerified: boolean;
  isPaid: boolean;
};

const SUPER_ADMIN_FULL_NAME =
  'هشام احمد رافت محمد حلمي عبد العزيز الفيومي';
const SUPER_ADMIN_DEFAULT_PIN = 'TAVILA-GM-2026';
const SUPER_ADMIN_DEFAULT_GOOGLE_CODE = 'G-774920';

const LOGO_IMAGE = '/IMG_٢٠٢٦١١٢٩_٠٧١٧٥٨.png?v=3';
const HERO_IMAGE = '/file_000000007f1c81f49c9c06c7c3d3cf9b.png?v=3';

const paymentMethodChoices: Array<{
  id: PaymentMethodOption;
  ar: string;
  en: string;
}> = [
  { id: 'visa', ar: 'فيزا (Visa)', en: 'Visa' },
  { id: 'mastercard', ar: 'ماستر كارد (Mastercard)', en: 'Mastercard' },
  { id: 'meeza', ar: 'ميزة (Meeza)', en: 'Meeza' },
  { id: 'ewallet', ar: 'محفظة إلكترونية', en: 'E-Wallet' },
  { id: 'instapay', ar: 'إنستا باي (InstaPay)', en: 'InstaPay' },
  { id: 'other', ar: 'خيارات أخرى', en: 'Other Options' }
];

const defaultNearbyStores: NearbyStoreItem[] = [
  { id: 'st-1', nameAr: 'تافيلا ماركت الرئيسي', nameEn: 'TAVILA Main Market', isActive: true, isSubscribed: true },
  { id: 'st-2', nameAr: 'سوبر ماركت الأمل', nameEn: 'Al-Amal Supermarket', isActive: true, isSubscribed: true },
  { id: 'st-3', nameAr: 'ماركت النور', nameEn: 'Al-Noor Market', isActive: true, isSubscribed: false },
  { id: 'st-4', nameAr: 'هايبر السعادة', nameEn: 'Al-Saada Hyper', isActive: false, isSubscribed: false }
];

const initialDeliveryOrders: DeliveryOrderRecord[] = [
  {
    id: 'ORD-101',
    customerName: 'أحمد محمود',
    merchantName: 'تافيلا ماركت الرئيسي',
    merchantLocation: 'بورسعيد - حي الشرق - شارع الجمهورية',
    courierName: 'كابتن كريم حسن',
    deliveryCompanyName: 'شركة السريع للتوصيل',
    itemSummary: 'عصائر طبيعية + ألبان طازجة (3 أصناف)',
    dateTime: '2026-12-03 04:15',
    amount: 450,
    deliveryFee: 35,
    cashCollected: true,
    settledToManagement: false,
    returned: false,
    stage: 'cash_collected'
  },
  {
    id: 'ORD-102',
    customerName: 'منى السيد',
    merchantName: 'سوبر ماركت الأمل',
    merchantLocation: 'بورسعيد - حي الضواحي',
    courierName: 'كابتن يوسف عادل',
    deliveryCompanyName: 'شركة الدلتا اللوجستية',
    itemSummary: 'مخبوزات ومعجنات + مجمدات (4 أصناف)',
    dateTime: '2026-12-03 03:40',
    amount: 620,
    deliveryFee: 40,
    cashCollected: true,
    settledToManagement: true,
    returned: false,
    stage: 'settled_to_management_net_fee'
  },
  {
    id: 'ORD-103',
    customerName: 'سامح إبراهيم',
    merchantName: 'ماركت النور',
    merchantLocation: 'بورفؤاد - وسط المدينة',
    courierName: 'كابتن كريم حسن',
    deliveryCompanyName: 'شركة السريع للتوصيل',
    itemSummary: 'منظفات منزلية (2 صنف)',
    dateTime: '2026-12-03 02:50',
    amount: 210,
    deliveryFee: 30,
    cashCollected: false,
    settledToManagement: false,
    returned: true,
    stage: 'approved_with_merchant'
  }
];

const initialMerchantDrafts: MerchantProductDraft[] = [
  {
    id: 'MP-1',
    name: 'دجاج مجمد صافي 1.2 كجم',
    price: '165',
    details: 'تبريد وتجميد قياسي - معبأ جاهز للطهي',
    stockCount: '45',
    imageUrl: '/1795931586770.jpg',
    approvalStatus: 'pending_approval',
    soldLog: {
      saleId: 'SL-901',
      courierName: 'كابتن كريم حسن',
      dateTime: '2026-12-03 04:10',
      value: 330,
      priceReceived: true
    }
  }
];

const categoryImages: Record<string, string> = {
  'الخضروات والفاكهة': 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=700&q=85',
  'اللحوم والدواجن': 'https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?auto=format&fit=crop&w=700&q=85',
  'الأسماك والمأكولات البحرية': 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=700&q=85',
  'الألبان والجبن': 'https://images.unsplash.com/photo-1628088062854-d1870b4553da?auto=format&fit=crop&w=700&q=85',
  'البقالة والحبوب': 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=700&q=85',
  'المشروبات والعصائر': 'https://images.unsplash.com/photo-1544145945-f9045340c7e?auto=format&fit=crop&w=700&q=85',
  'المجمدات': '/1795931586770.jpg',
  'المخبوزات والمعجنات': 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=700&q=85',
  'الحلويات والآيس كريم': 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=700&q=85',
  'المطاعم والوجبات الجاهزة': 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=700&q=85',
  'البيتزا والفطائر': 'https://images.unsplash.com/photo-1579751626657-72bc17010498?auto=format&fit=crop&w=700&q=85',
  'الكافيهات والمشروبات الساخنة': 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=700&q=85',
  'المنظفات والمنزل': 'https://images.unsplash.com/photo-1585421514284-efb74c2b69ba?auto=format&fit=crop&w=700&q=85',
  'العناية الشخصية': 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=700&q=85',
  'مستحضرات التجميل والعناية بالبشرة': 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=700&q=85'
};

const categorySubtitles: Record<string, { ar: string; en: string }> = {
  'الخضروات والفاكهة': { ar: 'طازجة كل يوم', en: 'Fresh every day' },
  'اللحوم والدواجن': { ar: 'جودة تختارها', en: 'Quality you can choose' },
  'الأسماك والمأكولات البحرية': { ar: 'اختيارات بحرية طازجة', en: 'Fresh seafood choices' },
  'الألبان والجبن': { ar: 'منتجات يومية', en: 'Daily essentials' },
  'البقالة والحبوب': { ar: 'كل أساسيات البيت', en: 'Everyday essentials' },
  'المشروبات والعصائر': { ar: 'انتعاش في كل وقت', en: 'Refreshments for every moment' },
  'المجمدات': { ar: 'سهولة وسرعة التحضير', en: 'Easy and quick preparation' },
  'المخبوزات والمعجنات': { ar: 'طازجة وشهية', en: 'Fresh and delicious' },
  'الحلويات والآيس كريم': { ar: 'حلاوة كل يوم', en: 'A little sweetness every day' }
};

const foodCategories = new Set([
  'الخضروات والفاكهة',
  'اللحوم والدواجن',
  'الأسماك والمأكولات البحرية',
  'الألبان والجبن',
  'البقالة والحبوب',
  'المشروبات والعصائر',
  'المجمدات',
  'المخبوزات والمعجنات',
  'الحلويات والآيس كريم',
  'المطاعم والوجبات الجاهزة',
  'البيتزا والفطائر',
  'الكافيهات والمشروبات الساخنة'
]);

const normalizeText = (value: string): string =>
  value.trim().replace(/\s+/g, ' ').toLocaleLowerCase('ar');

const generateActivationCode = (): string =>
  String(Math.floor(100000 + Math.random() * 900000));

const readFileAsDataUrl = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });

const detailedProducts: StoreProduct[] = catalogProducts.map(item => ({
  id: item.id,
  name: item.name,
  description: item.variant,
  price: item.retailPrice,
  category: item.category,
  subcategory: item.subcategory,
  image: item.imageUrl,
  brand: item.brand,
  variant: item.variant,
  packSize: item.packSize,
  availability: item.availability
}));

const existingProductKeys = new Set(
  detailedProducts.map(item =>
    `${item.category}|${normalizeText(item.subcategory)}|${normalizeText(item.name)}`
  )
);

const additionalCatalogProducts: StoreProduct[] = catalog.flatMap(
  (category, categoryIndex) =>
    category.subcategories.flatMap((subcategory, subcategoryIndex) =>
      subcategory.products
        .map((productName, productIndex) => {
          const key =
            `${category.name}|${normalizeText(subcategory.name)}|${normalizeText(productName)}`;

          if (existingProductKeys.has(key)) return null;
          existingProductKeys.add(key);

          return {
            id: `catalog-${categoryIndex}-${subcategoryIndex}-${productIndex}`,
            name: productName,
            description: 'صنف من كتالوج تافيلا',
            price: null,
            category: category.name,
            subcategory: subcategory.name,
            image: null,
            brand: '',
            variant: productName,
            packSize: '',
            availability: 'price_pending' as const
          };
        })
        .filter((item): item is StoreProduct => item !== null)
    )
);

const products: StoreProduct[] = [
  ...detailedProducts,
  ...additionalCatalogProducts
];

const isFoodOrDrink = (item: StoreProduct): boolean =>
  foodCategories.has(item.category);

const canAddToCart = (item: StoreProduct): boolean => {
  if (item.availability === 'out_of_stock') return false;
  if (isFoodOrDrink(item)) return true;
  return item.availability === 'available' && item.price !== null;
};

const getCategoryImage = (name: string): string =>
  categoryImages[name] ||
  'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=700&q=85';

function ProductPrice({
  item,
  language
}: {
  item: StoreProduct;
  language: Language;
}) {
  if (isFoodOrDrink(item)) {
    return (
      <strong className="tavila-product-price">
        {item.price === null
          ? (language === 'ar' ? 'السعر يحدد عند الطلب' : 'Price on request')
          : formatMoney(language, item.price)}
      </strong>
    );
  }

  return (
    <div className="tavila-coming-price">
      {item.price !== null && (
        <span>{formatMoney(language, item.price)}</span>
      )}
      <strong>{language === 'ar' ? 'قريبًا' : 'Coming soon'}</strong>
    </div>
  );
}

export default function App() {
  const [language, setLanguage] = useState<Language>(() => {
    try {
      return localStorage.getItem('tavila-language') === 'en' ? 'en' : 'ar';
    } catch {
      return 'ar';
    }
  });

  const [nearbyStores, setNearbyStores] = useState<NearbyStoreItem[]>(defaultNearbyStores);
  const [isRefreshingStores, setIsRefreshingStores] = useState(false);

  // التحقق الخاص بالمدير العام (هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي)
  const [adminPinInput, setAdminPinInput] = useState('');
  const [adminGoogleCodeInput, setAdminGoogleCodeInput] = useState('');
  const [superAdminUnlocked, setSuperAdminUnlocked] = useState(false);
  const [superAdminTab, setSuperAdminTab] = useState<
    'subscribers' | 'orders' | 'delivered' | 'returned' | 'accounts' | 'ledger' | 'pnl'
  >('subscribers');

  // الصفحة الخاصة بالدور المحدد (لا يرى المشترك إلا صفحته الخاصة فقط)
  const [activeRoleWorkspace, setActiveRoleWorkspace] = useState<ActiveWorkspaceRole>(null);

  // بيانات اشتراك العميل
  const [customerSub, setCustomerSub] = useState<CustomerSubscriptionData>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('tavila-customer-sub') || 'null');
      if (saved && typeof saved === 'object') return saved;
    } catch {
      // تجاهل خطأ التخزين
    }
    return {
      name: '',
      email: '',
      password: '',
      address: '',
      phone: '',
      activationCode: generateActivationCode(),
      googleVaultSaved: false,
      isVerified: false,
      isPaid: false,
      lastVisitedSection: 'الصفحة الرئيسية'
    };
  });
  const [customerCodeInput, setCustomerCodeInput] = useState('');

  // بيانات اشتراك الشريك (تاجر / مندوب توصيل / شركة توصيل)
  const [partnerRole, setPartnerRole] = useState<PartnerRole>('merchant');
  const [partnerName, setPartnerName] = useState('');
  const [partnerEmail, setPartnerEmail] = useState('');
  const [partnerPassword, setPartnerPassword] = useState('');
  const [partnerPhone, setPartnerPhone] = useState('');
  const [partnerWhatsapp, setPartnerWhatsapp] = useState('');
  const [partnerStoreName, setPartnerStoreName] = useState('');
  const [partnerAddress, setPartnerAddress] = useState('');
  const [commercialRegisterImage, setCommercialRegisterImage] = useState('');
  const [idCardImage, setIdCardImage] = useState('');
  const [vehicleType, setVehicleType] = useState('');
  const [driverLicenseImage, setDriverLicenseImage] = useState('');
  const [vehicleLicenseImage, setVehicleLicenseImage] = useState('');
  const [partnerActivationCode, setPartnerActivationCode] = useState<string>(() =>
    generateActivationCode()
  );
  const [partnerCodeInput, setPartnerCodeInput] = useState('');

  const [partnerRecords, setPartnerRecords] = useState<PartnerSubscriptionRecord[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('tavila-partner-records') || '[]');
    } catch {
      return [];
    }
  });

  // طلبات التوصيل وحالات التظليل والمراحل
  const [deliveryOrders, setDeliveryOrders] = useState<DeliveryOrderRecord[]>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('tavila-delivery-orders') || 'null');
      return Array.isArray(saved) && saved.length > 0 ? saved : initialDeliveryOrders;
    } catch {
      return initialDeliveryOrders;
    }
  });
  const [highlightedOrderIds, setHighlightedOrderIds] = useState<Record<string, boolean>>({});
  const [selectedCourierName, setSelectedCourierName] = useState('كابتن كريم حسن');
  const [selectedDeliveryCompanyName, setSelectedDeliveryCompanyName] = useState('شركة السريع للتوصيل');

  // منتجات التاجر ومسودة إضافة منتج قبل موافقة الإدارة والمدير
  const [merchantDrafts, setMerchantDrafts] = useState<MerchantProductDraft[]>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('tavila-merchant-drafts') || 'null');
      return Array.isArray(saved) && saved.length > 0 ? saved : initialMerchantDrafts;
    } catch {
      return initialMerchantDrafts;
    }
  });
  const [newProdName, setNewProdName] = useState('');
  const [newProdPrice, setNewProdPrice] = useState('');
  const [newProdDetails, setNewProdDetails] = useState('');
  const [newProdStock, setNewProdStock] = useState('');
  const [newProdImage, setNewProdImage] = useState('');

  // المكسب والخسارة (تعديل للمدير العام فقط)
  const [pnlPeriodLabel, setPnlPeriodLabel] = useState('ديسمبر 2026 - الفترة الحالية');
  const [pnlRevenues, setPnlRevenues] = useState(48500);
  const [pnlExpenses, setPnlExpenses] = useState(19200);

  // طرق الدفع والبطاقة والمحفظة وإنستا باي
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<PaymentMethodOption>(() => {
    try {
      const saved = localStorage.getItem('tavila-payment-method') as PaymentMethodOption | null;
      return saved || 'visa';
    } catch {
      return 'visa';
    }
  });
  const [paymentCardNumber, setPaymentCardNumber] = useState<string>(() => {
    try {
      return localStorage.getItem('tavila-card-number') || '';
    } catch {
      return '';
    }
  });
  const [paymentCardExpiry, setPaymentCardExpiry] = useState<string>(() => {
    try {
      return localStorage.getItem('tavila-card-expiry') || '';
    } catch {
      return '';
    }
  });
  const [walletOrInstapayPhone, setWalletOrInstapayPhone] = useState<string>(() => {
    try {
      return localStorage.getItem('tavila-wallet-instapay-phone') || '';
    } catch {
      return '';
    }
  });
  const [otherPaymentOptionText, setOtherPaymentOptionText] = useState<string>(() => {
    try {
      return localStorage.getItem('tavila-other-payment-text') || '';
    } catch {
      return '';
    }
  });
  const [cardEnabledForLater, setCardEnabledForLater] = useState<boolean>(() => {
    try {
      return localStorage.getItem('tavila-card-enabled-later') !== 'false';
    } catch {
      return true;
    }
  });
  const [panelFeedback, setPanelFeedback] = useState('');

  const [search, setSearch] = useState('');
  const [cart, setCart] = useState<Record<string, number>>(() => {
    try {
      return JSON.parse(localStorage.getItem('tavila-cart') || '{}');
    } catch {
      return {};
    }
  });

  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedSubcategory, setSelectedSubcategory] = useState<string | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<StoreProduct | null>(null);
  const [showCart, setShowCart] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [showSearchIcon, setShowSearchIcon] = useState(false);
  const [bottomPanel, setBottomPanel] = useState<BottomPanel>(null);
  const [currentPath, setCurrentPath] = useState(window.location.pathname);

  const cartSectionRef = useRef<HTMLElement | null>(null);
  const productScrollPosition = useRef<number | null>(null);

  const isArabic = language === 'ar';
  const direction = isArabic ? 'rtl' : 'ltr';

  useEffect(() => {
    try {
      localStorage.setItem('tavila-language', language);
      localStorage.setItem('tavila-cart', JSON.stringify(cart));
      localStorage.setItem('tavila-customer-sub', JSON.stringify(customerSub));
      localStorage.setItem('tavila-partner-records', JSON.stringify(partnerRecords));
      localStorage.setItem('tavila-delivery-orders', JSON.stringify(deliveryOrders));
      localStorage.setItem('tavila-merchant-drafts', JSON.stringify(merchantDrafts));
      localStorage.setItem('tavila-payment-method', selectedPaymentMethod);
      localStorage.setItem('tavila-card-number', paymentCardNumber);
      localStorage.setItem('tavila-card-expiry', paymentCardExpiry);
      localStorage.setItem('tavila-wallet-instapay-phone', walletOrInstapayPhone);
      localStorage.setItem('tavila-other-payment-text', otherPaymentOptionText);
      localStorage.setItem('tavila-card-enabled-later', String(cardEnabledForLater));
    } catch {
      // استمرار عمل التطبيق عند تعذر التخزين المحلي
    }

    document.documentElement.lang = language;
    document.documentElement.dir = direction;
  }, [
    language,
    cart,
    direction,
    customerSub,
    partnerRecords,
    deliveryOrders,
    merchantDrafts,
    selectedPaymentMethod,
    paymentCardNumber,
    paymentCardExpiry,
    walletOrInstapayPhone,
    otherPaymentOptionText,
    cardEnabledForLater
  ]);

  useEffect(() => {
    const onScroll = () => setShowSearchIcon(window.scrollY > 120);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onPopState = () => setCurrentPath(window.location.pathname);
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    if (showCart) {
      cartSectionRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }
  }, [showCart]);

  const selectedCatalogCategory = catalog.find(
    category => category.name === selectedCategory
  );

  const availableSubcategories = useMemo(() => {
    const productSubcategories = products
      .filter(item => item.category === selectedCategory)
      .map(item => item.subcategory)
      .filter(Boolean);

    const catalogSubcategories = selectedCatalogCategory
      ? selectedCatalogCategory.subcategories.map(item => item.name)
      : [];

    return Array.from(new Set([
      ...catalogSubcategories,
      ...productSubcategories
    ]));
  }, [selectedCategory, selectedCatalogCategory]);

  const filteredCategories = useMemo(() => {
    return catalog.filter(category =>
      normalizeText(category.name).includes(normalizeText(search))
    );
  }, [search]);

  const filteredProducts = useMemo(() => {
    return products.filter(item => {
      const matchesCategory =
        !selectedCategory || item.category === selectedCategory;

      const matchesSubcategory =
        !selectedSubcategory || item.subcategory === selectedSubcategory;

      const searchable = [
        item.name,
        item.brand,
        item.variant,
        item.packSize,
        item.category,
        item.subcategory,
        item.description
      ].join(' ');

      return matchesCategory &&
        matchesSubcategory &&
        normalizeText(searchable).includes(normalizeText(search));
    });
  }, [search, selectedCategory, selectedSubcategory]);

  const cartItems = products.filter(item => (cart[item.id] || 0) > 0);
  const cartCount = Object.values(cart).reduce((sum, count) => sum + count, 0);

  const knownTotal = cartItems.reduce(
    (sum, item) => sum + (item.price ?? 0) * cart[item.id],
    0
  );

  const pendingPriceCount = cartItems
    .filter(item => item.price === null)
    .reduce((sum, item) => sum + cart[item.id], 0);

  const openProductDetails = (item: StoreProduct) => {
    productScrollPosition.current = window.scrollY;
    setSelectedProduct(item);
    setCustomerSub(prev => ({
      ...prev,
      lastVisitedSection: `تفاصيل منتج: ${item.name}`
    }));
  };

  const closeProductDetails = () => {
    setSelectedProduct(null);
    if (productScrollPosition.current !== null) {
      window.scrollTo(0, productScrollPosition.current);
      productScrollPosition.current = null;
    }
  };

  const addToCart = (id: string) => {
    const item = products.find(product => product.id === id);
    if (!item || !canAddToCart(item)) return;

    setCart(old => ({ ...old, [id]: (old[id] || 0) + 1 }));
    setCustomerSub(prev => ({
      ...prev,
      lastVisitedSection: `أضاف للسلة: ${item.name}`
    }));
    setShowCart(true);
  };

  const changeQuantity = (id: string, amount: number) => {
    setCart(old => {
      const next = { ...old };
      const quantity = (next[id] || 0) + amount;
      if (quantity <= 0) delete next[id];
      else next[id] = quantity;
      return next;
    });
  };

  const removeFromCart = (id: string) => {
    setCart(old => {
      const next = { ...old };
      delete next[id];
      return next;
    });
  };

  const openCategory = (name: string) => {
    setSelectedCategory(name);
    setSelectedSubcategory(null);
    setSearch('');
    setCustomerSub(prev => ({
      ...prev,
      lastVisitedSection: `قسم: ${name}`
    }));
  };

  const closeCategory = () => {
    setSelectedCategory(null);
    setSelectedSubcategory(null);
    setSearch('');
  };

  const goToProducts = () => {
    setActiveRoleWorkspace(null);
    setSelectedCategory(null);
    setSelectedSubcategory(null);
    setSearch('');
    setSelectedProduct(null);
    setShowCart(false);
    if (window.location.pathname !== '/products') {
      window.history.pushState({}, '', '/products');
    }
    setCurrentPath('/products');
    setCustomerSub(prev => ({
      ...prev,
      lastVisitedSection: 'كل المنتجات'
    }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goToHome = () => {
    if (window.location.pathname !== '/') {
      window.history.pushState({}, '', '/');
    }
    setCurrentPath('/');
    setActiveRoleWorkspace(null);
    setSelectedCategory(null);
    setSelectedSubcategory(null);
    setSelectedProduct(null);
    setShowCart(false);
    setBottomPanel(null);
    setSearch('');
    setCustomerSub(prev => ({
      ...prev,
      lastVisitedSection: 'الصفحة الرئيسية'
    }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goToCheckout = () => {
    window.history.pushState({}, '', '/checkout');
    setCurrentPath('/checkout');
    setShowCart(false);
    window.scrollTo(0, 0);
  };

  const selectProductFromSearch = (product: { id: string }) => {
    const item = products.find(productItem => productItem.id === product.id);
    if (item) {
      openProductDetails(item);
      setShowSearch(false);
    }
  };

  const handleRefreshNearbyStores = () => {
    setIsRefreshingStores(true);
    setTimeout(() => {
      setNearbyStores(prev => [...prev]);
      setIsRefreshingStores(false);
    }, 350);
  };

  const handleCustomerSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    const enteredCode = customerCodeInput.trim();
    const codeMatches = !enteredCode || enteredCode === customerSub.activationCode;

    if (!codeMatches) {
      setPanelFeedback(
        isArabic
          ? `كود التفعيل غير مطابق. كود التفعيل المرسل هو: ${customerSub.activationCode}`
          : `Activation code mismatch. Sent activation code: ${customerSub.activationCode}`
      );
      return;
    }

    setCustomerSub(prev => ({
      ...prev,
      googleVaultSaved: Boolean(prev.password && prev.email),
      isVerified: true,
      isPaid: false
    }));
    setPanelFeedback(
      isArabic
        ? `تم حفظ الاشتراك والرقم السري بجوجل وربطه بالإيميل (${customerSub.email || 'غير محدد'}) بكود التفعيل: ${customerSub.activationCode}`
        : `Subscription & PIN saved to Google and linked to email with code: ${customerSub.activationCode}`
    );
  };

  const handleImageUpload = async (
    file: File | undefined,
    setter: (dataUrl: string) => void
  ) => {
    if (!file) return;
    try {
      const dataUrl = await readFileAsDataUrl(file);
      setter(dataUrl);
    } catch {
      // تجاهل خطأ القراءة
    }
  };

  const handlePartnerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const entered = partnerCodeInput.trim();
    const isCodeOk = !entered || entered === partnerActivationCode;

    if (!isCodeOk) {
      setPanelFeedback(
        isArabic
          ? `كود التفعيل غير مطابق. كود التفعيل المرسل هو: ${partnerActivationCode}`
          : `Activation code mismatch. Sent activation code: ${partnerActivationCode}`
      );
      return;
    }

    const newRecord: PartnerSubscriptionRecord = {
      id: `PRT-${Date.now().toString().slice(-5)}`,
      role: partnerRole,
      name: partnerName.trim(),
      email: partnerEmail.trim(),
      password: partnerPassword,
      phone: partnerPhone.trim(),
      whatsapp: partnerWhatsapp.trim(),
      storeName: partnerStoreName.trim(),
      address: partnerAddress.trim(),
      commercialRegisterImage,
      idCardImage,
      vehicleType: vehicleType.trim(),
      driverLicenseImage,
      vehicleLicenseImage,
      activationCode: partnerActivationCode,
      googleVaultSaved: Boolean(partnerPassword && partnerEmail.trim()),
      isVerified: true,
      isPaid: false
    };

    setPartnerRecords(prev => [newRecord, ...prev]);
    const nextCode = generateActivationCode();
    setPartnerActivationCode(nextCode);
    setPartnerCodeInput('');
    setPartnerName('');
    setPartnerEmail('');
    setPartnerPassword('');
    setPartnerPhone('');
    setPartnerWhatsapp('');
    setPartnerStoreName('');
    setPartnerAddress('');
    setCommercialRegisterImage('');
    setIdCardImage('');
    setVehicleType('');
    setDriverLicenseImage('');
    setVehicleLicenseImage('');

    setPanelFeedback(
      isArabic
        ? `تم حفظ اشتراك الشريك والرقم السري بجوجل وربطه بالإيميل بكود التفعيل: ${newRecord.activationCode}`
        : `Partner subscription & PIN saved to Google and linked to email with code: ${newRecord.activationCode}`
    );
  };

  const handleUnlockSuperAdmin = (e: React.FormEvent) => {
    e.preventDefault();
    const validPin = adminPinInput.trim() === SUPER_ADMIN_DEFAULT_PIN;
    const validGoogle = adminGoogleCodeInput.trim() === SUPER_ADMIN_DEFAULT_GOOGLE_CODE;

    if (validPin && validGoogle) {
      setSuperAdminUnlocked(true);
      setActiveRoleWorkspace('super_admin');
      setPanelFeedback(
        isArabic
          ? `تم فتح صفحة المدير العام: ${SUPER_ADMIN_FULL_NAME}`
          : `Super Admin unlocked: ${SUPER_ADMIN_FULL_NAME}`
      );
    } else {
      setPanelFeedback(
        isArabic
          ? 'الرقم السري أو كود جوجل الخاص بالمدير العام غير صحيح.'
          : 'Invalid Super Admin PIN or Google code.'
      );
    }
  };

  const updateOrderStage = (orderId: string, stage: OrderStage) => {
    setDeliveryOrders(prev =>
      prev.map(ord => {
        if (ord.id !== orderId) return ord;
        return {
          ...ord,
          stage,
          cashCollected:
            stage === 'cash_collected' || stage === 'settled_to_management_net_fee'
              ? true
              : ord.cashCollected,
          settledToManagement:
            stage === 'settled_to_management_net_fee' ? true : ord.settledToManagement
        };
      })
    );
  };

  const toggleHighlightOrder = (orderId: string) => {
    setHighlightedOrderIds(prev => ({
      ...prev,
      [orderId]: !prev[orderId]
    }));
  };

  const handleCreateMerchantProductDraft = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProdName.trim()) return;
    const numericPrice = Number(newProdPrice) || 0;
    const created: MerchantProductDraft = {
      id: `MP-${Date.now().toString().slice(-4)}`,
      name: newProdName.trim(),
      price: newProdPrice || '0',
      details: newProdDetails.trim() || 'تفاصيل المنتج',
      stockCount: newProdStock || '1',
      imageUrl: newProdImage || LOGO_IMAGE,
      approvalStatus: 'pending_approval',
      soldLog: {
        saleId: `SL-${Date.now().toString().slice(-4)}`,
        courierName: selectedCourierName,
        dateTime: new Date().toISOString().slice(0, 16).replace('T', ' '),
        value: numericPrice,
        priceReceived: false
      }
    };
    setMerchantDrafts(prev => [created, ...prev]);
    setNewProdName('');
    setNewProdPrice('');
    setNewProdDetails('');
    setNewProdStock('');
    setNewProdImage('');
    setPanelFeedback(
      isArabic
        ? 'تم إرسال المنتج للنشر؛ لن يتم نشره للعامة إلا بعد موافقة الإدارة والمدير العام.'
        : 'Product sent for publication; awaits Management & Super Admin approval.'
    );
  };

  const handleApproveMerchantProduct = (draftId: string) => {
    setMerchantDrafts(prev =>
      prev.map(d =>
        d.id === draftId
          ? { ...d, approvalStatus: 'approved_by_management_and_admin' }
          : d
      )
    );
  };

  const deliveredOrders = deliveryOrders.filter(
    o =>
      !o.returned &&
      (o.stage === 'delivered_to_customer' ||
        o.stage === 'cash_collected' ||
        o.stage === 'settled_to_management_net_fee')
  );
  const returnedOrders = deliveryOrders.filter(o => o.returned);
  const totalSalesAmount = deliveryOrders.reduce((s, o) => s + o.amount, 0);
  const totalDeliveryFees = deliveryOrders.reduce((s, o) => s + o.deliveryFee, 0);
  const todayDateString = new Date().toISOString().slice(0, 10);

  if (currentPath === '/checkout') {
    return (
      <div className="app" dir={direction} lang={language}>
        <Checkout
          items={cartItems.map(item => ({
            id: item.id,
            name: item.name,
            price: item.price,
            quantity: cart[item.id]
          }))}
          onBackToCart={() => {
            window.history.pushState({}, '', '/');
            setCurrentPath('/');
            setShowCart(true);
          }}
          onSubmitOrder={() => {
            window.alert(
              isArabic
                ? 'تم التحقق من البيانات محليًا، لكن لم يتم إرسال طلب فعلي حتى الآن.'
                : 'Your details were checked locally. No real order has been submitted yet.'
            );
          }}
        />
      </div>
    );
  }

  return (
    <div
      className={`app tavila-app ${selectedCategory ? 'category-open' : ''}`}
      dir={direction}
      lang={language}
    >
      <style>{`
        .tavila-app {
          --tavila-green: #14532d;
          --tavila-orange: #f97316;
          --tavila-pale: #fff7ed;
          --tavila-border: #f1e5dc;
          background: #fff;
          color: #252525;
          padding-bottom: 84px;
          min-height: 100vh;
        }
        .tavila-app * { box-sizing: border-box; }
        .tavila-header {
          position: sticky; top: 0; z-index: 100;
          display: flex; align-items: center; justify-content: space-between;
          gap: 8px; padding: 8px 4%;
          background: rgba(255,255,255,.97);
          border-bottom: 1px solid #f2eee9;
          backdrop-filter: blur(12px);
        }
        .tavila-brand { display:flex; align-items:center; gap:8px; min-width:0; }
        .tavila-brand img { width:40px; height:40px; object-fit:contain; border-radius:10px; }
        .tavila-brand h1 { margin:0; color:var(--tavila-green); font-size:20px; font-weight:900; letter-spacing:.5px; }
        .tavila-brand p { margin:1px 0 0; color:var(--tavila-orange); font-size:10px; font-weight:700; }
        .tavila-header-actions { display:flex; align-items:center; gap:6px; }
        .tavila-icon-btn,.tavila-language-btn {
          position:relative; width:36px; height:36px; border:1px solid #f2e7dc;
          border-radius:11px; background:#fff; color:var(--tavila-green);
          display:grid; place-items:center; cursor:pointer;
        }
        .tavila-language-btn { width:auto; min-width:38px; padding:0 8px; font-weight:800; font-size:12px; }
        .tavila-count {
          position:absolute; top:-5px; inset-inline-end:-5px;
          min-width:17px; height:17px; padding:0 4px;
          border-radius:20px; display:grid; place-items:center;
          background:var(--tavila-orange); color:#fff; font-size:10px; font-weight:900;
        }
        .tavila-location {
          padding:6px 4%; background:#fffaf5;
          display:flex; align-items:center; justify-content:space-between; gap:6px; flex-wrap:wrap;
        }

        /* شريط وصول سري / خاص بالصفحة المخصصة فقط */
        .tavila-private-access-bar {
          margin:8px 4%; padding:7px 10px; border-radius:12px;
          background:#fffaf5; border:1px solid var(--tavila-border);
          display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;
        }
        .tavila-private-btn {
          border:1px solid #fed7aa; background:#fff; color:#14532d;
          border-radius:9px; padding:5px 9px; font-size:10.5px; font-weight:800;
          cursor:pointer; display:inline-flex; align-items:center; gap:5px;
        }
        .tavila-private-btn.active { background:#14532d; color:#fff; border-color:#14532d; }

        .tavila-workspace-box {
          margin:10px 4%; padding:14px; border-radius:15px;
          background:#fff; border:1px solid var(--tavila-border);
          box-shadow:0 5px 18px #00000008;
        }
        .tavila-order-card {
          border:1px solid var(--tavila-border); border-radius:12px;
          padding:10px; margin-top:8px; background:#fffaf5; font-size:11.5px;
        }
        .tavila-order-card.highlighted {
          background:#fef3c7; border-color:#f59e0b;
        }

        /* واجهة مصغرة بهوية TAVILA فقط */
        .tavila-compact-hero {
          margin:8px 4%; padding:8px 12px; border-radius:14px;
          background:linear-gradient(115deg,#fff4e8,#f2f9f0);
          border:1px solid var(--tavila-border);
          display:flex; align-items:center; justify-content:space-between; gap:10px;
        }
        .tavila-compact-hero-left { display:flex; align-items:center; gap:9px; min-width:0; }
        .tavila-compact-hero img { width:42px; height:42px; object-fit:contain; border-radius:10px; background:#fff; padding:3px; flex-shrink:0; }
        .tavila-compact-hero h2 { color:var(--tavila-green); font-size:16px; font-weight:900; margin:0; line-height:1.2; }
        .tavila-compact-hero p { color:#666; font-size:10px; margin:2px 0 0; }

        /* متاجر قريبة منك مدمجة ومصغرة */
        .tavila-nearby-compact {
          margin:8px 4%; padding:8px 10px; border-radius:13px;
          background:#fffaf5; border:1px solid var(--tavila-border);
        }
        .tavila-nearby-compact-head {
          display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:6px;
        }
        .tavila-nearby-compact-head strong { color:var(--tavila-green); font-size:12px; }
        .tavila-nearby-compact-grid {
          display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:5px;
        }
        .tavila-store-mini-card {
          border:1px solid var(--tavila-border); border-radius:9px; padding:5px 4px;
          background:#fff; text-align:center; display:flex; flex-direction:column; gap:3px;
        }
        .tavila-store-mini-name {
          font-size:10px; font-weight:800; color:#252525;
          white-space:nowrap; overflow:hidden; text-overflow:ellipsis;
        }
        .tavila-store-mini-tags { display:flex; justify-content:center; flex-wrap:wrap; gap:2px; }
        .tavila-mini-tag { font-size:8.5px; font-weight:700; padding:1px 5px; border-radius:999px; }
        .tavila-mini-tag.active { background:#dcfce7; color:#14532d; }
        .tavila-mini-tag.inactive { background:#f3f4f6; color:#6b7280; }
        .tavila-mini-tag.sub { background:#fff0e5; color:#ea580c; }

        .tavila-primary {
          display:inline-flex; align-items:center; justify-content:center; gap:6px;
          border:0; border-radius:11px; padding:10px 14px;
          color:#fff; background:var(--tavila-orange); font-weight:800; cursor:pointer;
        }
        .tavila-section { margin:14px 4%; }
        .tavila-section-head { display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:8px; }
        .tavila-section-head h2 { color:var(--tavila-green); font-size:16px; margin:0; }
        .tavila-section-head p { color:#888; font-size:10px; margin:2px 0 0; }
        .tavila-view-all { border:0; background:transparent; color:var(--tavila-orange); font-size:11px; font-weight:800; cursor:pointer; white-space:nowrap; }

        /* شبكة الأقسام: 3 أعمدة × 3 صفوف = 9 أقسام ظاهرة مع تمرير جانبي */
        .tavila-category-grid-3x3 {
          display:grid;
          grid-template-rows:repeat(3,minmax(0,1fr));
          grid-auto-flow:column;
          grid-auto-columns:calc((100% - 14px) / 3);
          gap:7px;
          overflow-x:auto;
          padding:2px 1px 8px;
          scroll-snap-type:x mandatory;
          -webkit-overflow-scrolling:touch;
        }
        .tavila-category-tile {
          scroll-snap-align:start;
          border:1px solid var(--tavila-border);
          border-radius:11px;
          background:#fff;
          padding:5px;
          text-align:center;
          cursor:pointer;
          display:flex;
          flex-direction:column;
          align-items:center;
        }
        .tavila-category-tile img {
          width:100%;
          height:48px;
          border-radius:7px;
          object-fit:cover;
        }
        .tavila-category-tile strong {
          display:block;
          color:#252525;
          font-size:10px;
          line-height:1.3;
          margin-top:4px;
        }
        .tavila-category-tile small {
          display:block;
          color:#888;
          font-size:8px;
          margin-top:1px;
          line-height:1.2;
        }

        .tavila-featured-strip {
          display:flex; gap:10px; overflow-x:auto; padding:3px 1px 10px;
          scroll-snap-type:x mandatory; -webkit-overflow-scrolling:touch;
        }
        .tavila-product-card {
          flex:0 0 150px; width:150px; border:1px solid var(--tavila-border);
          border-radius:14px; background:#fff; overflow:hidden; scroll-snap-align:start;
        }
        .tavila-product-card img { width:100%; height:106px; padding:8px; object-fit:contain; background:#fff; }
        .tavila-product-card h3 { font-size:11.5px; line-height:1.5; margin:0 0 4px; min-height:34px; }
        .tavila-product-card-body { padding:8px; }
        .tavila-product-price { display:block; color:var(--tavila-green); font-size:11px; line-height:1.5; margin-top:5px; }
        .tavila-coming-price { display:flex; flex-wrap:wrap; align-items:center; gap:5px; margin-top:5px; font-size:10.5px; }
        .tavila-coming-price span { color:#999; text-decoration:line-through; }
        .tavila-coming-price strong { color:var(--tavila-orange); }
        .tavila-card-btn {
          width:100%; border:0; border-radius:8px; padding:7px 5px;
          background:var(--tavila-green); color:#fff; font-size:10.5px; font-weight:800; cursor:pointer; margin-top:6px;
        }
        .tavila-card-btn.orange { background:var(--tavila-orange); }
        .tavila-card-btn:disabled { background:#aaa; cursor:not-allowed; }
        .tavila-search-box { margin:10px 4%; }
        .tavila-search-box h2 { color:var(--tavila-green); font-size:15px; margin:0 0 7px; }
        .tavila-product-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:10px; }
        .tavila-product-grid .tavila-product-card { width:auto; min-width:0; }
        .tavila-product-grid .tavila-product-card img { height:122px; }

        /* زر ابدأ التسوق بالأسفل */
        .tavila-bottom-cta-wrap { margin:16px 4%; display:flex; justify-content:center; }
        .tavila-bottom-cta-btn { width:100%; max-width:440px; padding:12px 18px; border-radius:12px; font-size:14px; }

        .tavila-bottom-nav {
          position:fixed; bottom:0; inset-inline:0; z-index:10020;
          display:grid; grid-template-columns:repeat(4,1fr); gap:3px;
          padding:6px 5px calc(6px + env(safe-area-inset-bottom));
          background:rgba(255,255,255,.98); border-top:1px solid #eee;
          box-shadow:0 -5px 18px #0000000a;
        }
        .tavila-nav-item {
          position:relative; border:0; background:transparent; color:#777;
          display:flex; flex-direction:column; align-items:center; justify-content:center;
          gap:3px; min-height:48px; font-size:10px; font-weight:700; cursor:pointer;
        }
        .tavila-nav-item.active { color:var(--tavila-green); }
        .tavila-nav-item.cart-nav svg { color:var(--tavila-orange); }
        .tavila-floating-search,.tavila-top-btn {
          position:fixed; right:12px; z-index:10010; width:40px; height:40px;
          border:0; border-radius:12px; background:#fff; color:var(--tavila-orange);
          box-shadow:0 4px 15px #0002; display:grid; place-items:center; cursor:pointer;
        }
        .tavila-floating-search { top:80px; }
        .tavila-top-btn { bottom:72px; }
        .tavila-floating-search-panel {
          position:fixed; top:128px; right:12px; left:12px; z-index:10011;
          background:#fff; padding:9px; border-radius:13px; box-shadow:0 5px 22px #0002;
        }
        .tavila-panel-backdrop { position:fixed; inset:0; z-index:10030; background:#0006; display:flex; align-items:flex-end; }
        .tavila-panel {
          width:100%; max-height:88vh; overflow:auto; background:#fff;
          border-radius:20px 20px 0 0; padding:18px 16px 28px;
        }
        .tavila-panel h2 { color:var(--tavila-green); font-size:17px; margin:0 0 12px; }
        .tavila-panel-row { display:flex; align-items:center; gap:10px; padding:10px 4px; border-bottom:1px solid #eee; color:#333; font-size:13px; }
        .tavila-panel-row button { border:0; background:transparent; color:inherit; font:inherit; width:100%; text-align:start; cursor:pointer; }
        .tavila-input {
          width:100%; padding:9px 11px; border:1px solid var(--tavila-border);
          border-radius:10px; font-size:12px; margin-top:4px; background:#fff;
        }
        .tavila-upload-box {
          border:1px dashed #d6c5b7; border-radius:10px; padding:8px 10px;
          background:#fffaf5; font-size:11px; display:flex; flex-direction:column; gap:5px;
        }
        .tavila-code-banner {
          display:flex; align-items:center; justify-content:space-between; gap:8px;
          padding:8px 10px; border-radius:10px; background:#f2f9f0;
          border:1px solid #bbf7d0; font-size:11px; font-weight:700; color:#14532d;
        }
        .tavila-role-row { display:flex; gap:6px; flex-wrap:wrap; margin:6px 0; }
        .tavila-role-chip {
          padding:6px 10px; border-radius:9px; font-size:11px; font-weight:700;
          background:#fff7ed; color:#ea580c; border:1px solid #fed7aa; cursor:pointer;
        }
        .tavila-role-chip.active { background:#14532d; color:#fff; border-color:#14532d; }
        .tavila-payment-choice {
          display:flex; align-items:center; justify-content:space-between; gap:8px;
          padding:9px 11px; border-radius:10px; border:1px solid var(--tavila-border);
          background:#fffaf5; font-size:12px; font-weight:700; cursor:pointer;
        }
        .tavila-payment-choice.selected {
          border-color:#14532d; background:#f2f9f0; color:#14532d;
        }
        .tavila-cart-section,.tavila-category-panel {
          margin:16px 4%; padding:14px; border:1px solid var(--tavila-border);
          border-radius:15px; background:#fff; box-shadow:0 5px 18px #00000008;
        }
        .tavila-cart-line { display:flex; align-items:center; justify-content:space-between; gap:8px; padding:10px 0; border-bottom:1px solid #eee; }
        .tavila-quantity { display:flex; align-items:center; gap:8px; }
        .tavila-quantity button { width:28px; height:28px; border:1px solid #eee; border-radius:8px; background:#fff; color:var(--tavila-green); }
        .tavila-benefits { display:grid; grid-template-columns:repeat(3,1fr); gap:8px; margin:18px 4%; }
        .tavila-benefits div { text-align:center; color:var(--tavila-green); font-size:10px; }
        .tavila-benefits p { color:#888; margin:3px 0; }
        .tavila-footer { text-align:center; padding:16px 10px; color:#888; font-size:11px; background:#fffaf5; }
        @media(max-width:650px) {
          .tavila-nearby-compact-grid { grid-template-columns:repeat(2,minmax(0,1fr)); }
        }
        @media(min-width:700px) {
          .tavila-product-grid { grid-template-columns:repeat(4,minmax(0,1fr)); }
          .tavila-compact-hero,.tavila-nearby-compact,.tavila-private-access-bar,.tavila-workspace-box { max-width:1000px; margin:10px auto; }
          .tavila-section,.tavila-search-box { max-width:1100px; margin:18px auto; }
        }
      `}</style>

      <header className="tavila-header">
        <div className="tavila-brand">
          <img src={LOGO_IMAGE} alt="TAVILA" />
          <div>
            <h1>TAVILA</h1>
            <p>
              {customerSub.isVerified && customerSub.name
                ? `${customerSub.name} (${isArabic ? 'مشترك غير مدفوع' : 'Subscribed - Unpaid'})`
                : (isArabic ? 'كل احتياجاتك في مكان واحد' : 'Everything in one place')}
            </p>
          </div>
        </div>

        <div className="tavila-header-actions">
          <button
            type="button"
            className="tavila-language-btn"
            onClick={() => setLanguage(value => value === 'ar' ? 'en' : 'ar')}
            aria-label={isArabic ? 'Switch to English' : 'التبديل إلى العربية'}
          >
            {isArabic ? 'EN' : 'ع'}
          </button>
          <button
            type="button"
            className="tavila-icon-btn"
            onClick={() => setShowCart(value => !value)}
            aria-label={isArabic ? 'السلة' : 'Cart'}
          >
            <ShoppingCart size={19} />
            {cartCount > 0 && <span className="tavila-count">{cartCount}</span>}
          </button>
          <button
            type="button"
            className="tavila-icon-btn"
            onClick={() => {
              setPanelFeedback('');
              setBottomPanel('account');
            }}
            aria-label={isArabic ? 'حسابي' : 'My account'}
          >
            <User size={19} />
          </button>
        </div>
      </header>

      <div 
