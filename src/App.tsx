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
  LayoutDashboard,
  Briefcase,
  Bike,
  Building2,
  Users
} from 'lucide-react';

import GlobalProductSearch from './GlobalProductSearch';
import { catalog } from './catalog';
import { products as catalogProducts } from './products';
import CustomerLocation from './CustomerLocation';
import Checkout from './Checkout';
import {
  translateCategory,
  formatMoney
} from './translations';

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

type RolePage =
  | 'super_admin'
  | 'management'
  | 'merchant'
  | 'customer'
  | 'courier'
  | 'delivery_company'
  | null;

type CustomerSubscriptionData = {
  name: string;
  address: string;
  phone: string;
  verificationCode: string;
  isVerified: boolean;
  isPaid: boolean;
};

type PartnerSubscriptionRecord = {
  role: PartnerRole;
  name: string;
  phone: string;
  whatsapp: string;
  storeName: string;
  address: string;
  commercialRegisterImage: string;
  idCardImage: string;
  vehicleType: string;
  driverLicenseImage: string;
  vehicleLicenseImage: string;
  verificationCode: string;
  isVerified: boolean;
  isPaid: boolean;
};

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
  { id: 'ewallet', ar: 'محفظة إلكترونية (فودافون كاش / محافظ البنوك)', en: 'E-Wallet (Vodafone Cash / Wallets)' },
  { id: 'instapay', ar: 'إنستا باي (InstaPay)', en: 'InstaPay' },
  { id: 'other', ar: 'خيارات أخرى (عند الاستلام / فوري / أمان)', en: 'Other Options (COD / Fawry / Aman)' }
];

const defaultNearbyStores: NearbyStoreItem[] = [
  { id: 'st-1', nameAr: 'تافيلا ماركت الرئيسي', nameEn: 'TAVILA Main Market', isActive: true, isSubscribed: true },
  { id: 'st-2', nameAr: 'سوبر ماركت الأمل', nameEn: 'Al-Amal Supermarket', isActive: true, isSubscribed: true },
  { id: 'st-3', nameAr: 'ماركت النور', nameEn: 'Al-Noor Market', isActive: true, isSubscribed: false },
  { id: 'st-4', nameAr: 'هايبر السعادة', nameEn: 'Al-Saada Hyper', isActive: false, isSubscribed: false }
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

const generateFreeVerificationCode = (): string =>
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

  // الصفحة المستقلة للدور المختار
  const [activeRolePage, setActiveRolePage] = useState<RolePage>(null);
  const [courierAvailable, setCourierAvailable] = useState(true);
  const [managementNote, setManagementNote] = useState('');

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
      address: '',
      phone: '',
      verificationCode: generateFreeVerificationCode(),
      isVerified: false,
      isPaid: false
    };
  });
  const [customerCodeInput, setCustomerCodeInput] = useState('');

  // بيانات اشتراك الشريك (تاجر / مندوب توصيل / شركة توصيل)
  const [partnerRole, setPartnerRole] = useState<PartnerRole>('merchant');
  const [partnerName, setPartnerName] = useState('');
  const [partnerPhone, setPartnerPhone] = useState('');
  const [partnerWhatsapp, setPartnerWhatsapp] = useState('');
  const [partnerStoreName, setPartnerStoreName] = useState('');
  const [partnerAddress, setPartnerAddress] = useState('');
  const [commercialRegisterImage, setCommercialRegisterImage] = useState('');
  const [idCardImage, setIdCardImage] = useState('');
  const [vehicleType, setVehicleType] = useState('');
  const [driverLicenseImage, setDriverLicenseImage] = useState('');
  const [vehicleLicenseImage, setVehicleLicenseImage] = useState('');
  const [partnerSuggestedCode, setPartnerSuggestedCode] = useState<string>(() =>
    generateFreeVerificationCode()
  );
  const [partnerCodeInput, setPartnerCodeInput] = useState('');

  const [partnerRecords, setPartnerRecords] = useState<PartnerSubscriptionRecord[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('tavila-partner-records') || '[]');
    } catch {
      return [];
    }
  });

  // خيارات الدفع المصرية وتفعيل البطاقة فيما بعد
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<PaymentMethodOption>(() => {
    try {
      const saved = localStorage.getItem('tavila-payment-method') as PaymentMethodOption | null;
      return saved || 'visa';
    } catch {
      return 'visa';
    }
  });
  const [cardEnabledForLater, setCardEnabledForLater] = useState<boolean>(() => {
    try {
      return localStorage.getItem('tavila-card-enabled-later') !== 'false';
    } catch {
      return true;
    }
  });
  const [cardLastFour, setCardLastFour] = useState<string>(() => {
    try {
      return localStorage.getItem('tavila-card-last4') || '';
    } catch {
      return '';
    }
  });
  const [otherPaymentNote, setOtherPaymentNote] = useState<string>(() => {
    try {
      return localStorage.getItem('tavila-other-payment-note') || '';
    } catch {
      return '';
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
      localStorage.setItem('tavila-payment-method', selectedPaymentMethod);
      localStorage.setItem('tavila-card-enabled-later', String(cardEnabledForLater));
      localStorage.setItem('tavila-card-last4', cardLastFour);
      localStorage.setItem('tavila-other-payment-note', otherPaymentNote);
    } catch {
      // استمرار عمل التطبيق حتى إذا تعذر التخزين المحلي.
    }

    document.documentElement.lang = language;
    document.documentElement.dir = direction;
  }, [
    language,
    cart,
    direction,
    customerSub,
    partnerRecords,
    selectedPaymentMethod,
    cardEnabledForLater,
    cardLastFour,
    otherPaymentNote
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
  };

  const closeCategory = () => {
    setSelectedCategory(null);
    setSelectedSubcategory(null);
    setSearch('');
  };

  const goToProducts = () => {
    setActiveRolePage(null);
    setSelectedCategory(null);
    setSelectedSubcategory(null);
    setSearch('');
    setSelectedProduct(null);
    setShowCart(false);
    if (window.location.pathname !== '/products') {
      window.history.pushState({}, '', '/products');
    }
    setCurrentPath('/products');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goToHome = () => {
    if (window.location.pathname !== '/') {
      window.history.pushState({}, '', '/');
    }
    setCurrentPath('/');
    setActiveRolePage(null);
    setSelectedCategory(null);
    setSelectedSubcategory(null);
    setSelectedProduct(null);
    setShowCart(false);
    setBottomPanel(null);
    setSearch('');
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

  const toggleStoreActiveStatus = (id: string) => {
    setNearbyStores(prev =>
      prev.map(st => (st.id === id ? { ...st, isActive: !st.isActive } : st))
    );
  };

  const toggleStoreSubscriptionStatus = (id: string) => {
    setNearbyStores(prev =>
      prev.map(st => (st.id === id ? { ...st, isSubscribed: !st.isSubscribed } : st))
    );
  };

  const handleCustomerSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    const enteredCode = customerCodeInput.trim();
    const codeMatches = !enteredCode || enteredCode === customerSub.verificationCode;

    if (!codeMatches) {
      setPanelFeedback(
        isArabic
          ? `كود التحقق غير مطابق. الكود المقترح هو: ${customerSub.verificationCode}`
          : `Verification code mismatch. Suggested code: ${customerSub.verificationCode}`
      );
      return;
    }

    setCustomerSub(prev => ({
      ...prev,
      isVerified: true,
      isPaid: false
    }));
    setPanelFeedback(
      isArabic
        ? `تم تسجيل اشتراك العميل بنجاح (غير مدفوع) بكود التحقق: ${customerSub.verificationCode}`
        : `Customer subscription registered (unpaid) with code: ${customerSub.verificationCode}`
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
    const isCodeOk = !entered || entered === partnerSuggestedCode;

    if (!isCodeOk) {
      setPanelFeedback(
        isArabic
          ? `كود التحقق غير مطابق. الكود المقترح هو: ${partnerSuggestedCode}`
          : `Verification code mismatch. Suggested code: ${partnerSuggestedCode}`
      );
      return;
    }

    const newRecord: PartnerSubscriptionRecord = {
      role: partnerRole,
      name: partnerName.trim(),
      phone: partnerPhone.trim(),
      whatsapp: partnerWhatsapp.trim(),
      storeName: partnerStoreName.trim(),
      address: partnerAddress.trim(),
      commercialRegisterImage,
      idCardImage,
      vehicleType: vehicleType.trim(),
      driverLicenseImage,
      vehicleLicenseImage,
      verificationCode: partnerSuggestedCode,
      isVerified: true,
      isPaid: false
    };

    setPartnerRecords(prev => [newRecord, ...prev]);
    const nextCode = generateFreeVerificationCode();
    setPartnerSuggestedCode(nextCode);
    setPartnerCodeInput('');
    setPartnerName('');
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
        ? `تم حفظ اشتراك الشريك بنجاح بكود التحقق: ${newRecord.verificationCode}`
        : `Partner subscription saved with code: ${newRecord.verificationCode}`
    );
  };

  const openRolePage = (role: RolePage) => {
    setActiveRolePage(role);
    setSelectedCategory(null);
    setSelectedSubcategory(null);
    setBottomPanel(null);
    setPanelFeedback('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const selectedMethodObj = paymentMethodChoices.find(m => m.id === selectedPaymentMethod);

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

        /* شريط صفحات الأدوار الستة المستقلة */
        .tavila-roles-bar {
          margin:8px 4%; padding:7px 8px; border-radius:12px;
          background:#fffaf5; border:1px solid var(--tavila-border);
          display:flex; gap:6px; overflow-x:auto; -webkit-overflow-scrolling:touch;
        }
        .tavila-role-nav-btn {
          border:1px solid #fed7aa; background:#fff; color:#14532d;
          border-radius:9px; padding:5px 9px; font-size:10.5px; font-weight:800;
          cursor:pointer; white-space:nowrap; display:inline-flex; align-items:center; gap:5px;
        }
        .tavila-role-nav-btn.active {
          background:#14532d; color:#fff; border-color:#14532d;
        }
        .tavila-role-page {
          margin:12px 4%; padding:15px; border-radius:16px;
          background:#fff; border:1px solid var(--tavila-border);
          box-shadow:0 5px 18px #00000008;
        }
        .tavila-role-stats {
          display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:8px; margin:10px 0;
        }
        .tavila-stat-box {
          border:1px solid var(--tavila-border); border-radius:11px; padding:9px;
          background:#fffaf5; text-align:center;
        }
        .tavila-stat-box strong { display:block; color:#14532d; font-size:15px; }
        .tavila-stat-box span { color:#666; font-size:10px; }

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
          width:100%; max-height:86vh; overflow:auto; background:#fff;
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
          .tavila-compact-hero,.tavila-nearby-compact,.tavila-roles-bar,.tavila-role-page { max-width:1000px; margin:10px auto; }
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

      <div className="tavila-location">
        <CustomerLocation />
      </div>

      {/* شريط الوصول السريع لصفحات الأدوار الستة المستقلة */}
      <div className="tavila-roles-bar" aria-label={isArabic ? 'صفحات الأدوار' : 'Role pages'}>
        <button
          type="button"
          className={`tavila-role-nav-btn ${activeRolePage === 'super_admin' ? 'active' : ''}`}
          onClick={() => openRolePage('super_admin')}
        >
          <LayoutDashboard size={12} /> {isArabic ? 'المدير الرئيسي' : 'Super Admin'}
        </button>
        <button
          type="button"
          className={`tavila-role-nav-btn ${activeRolePage === 'management' ? 'active' : ''}`}
          onClick={() => openRolePage('management')}
        >
          <Briefcase size={12} /> {isArabic ? 'الإدارة' : 'Management'}
        </button>
        <button
          type="button"
          className={`tavila-role-nav-btn ${activeRolePage === 'merchant' ? 'active' : ''}`}
          onClick={() => openRolePage('merchant')}
        >
          <Store size={12} /> {isArabic ? 'التاجر' : 'Merchant'}
        </button>
        <button
          type="button"
          className={`tavila-role-nav-btn ${activeRolePage === 'customer' ? 'active' : ''}`}
          onClick={() => openRolePage('customer')}
        >
          <Users size={12} /> {isArabic ? 'العميل' : 'Customer'}
        </button>
        <button
          type="button"
          className={`tavila-role-nav-btn ${activeRolePage === 'courier' ? 'active' : ''}`}
          onClick={() => openRolePage('courier')}
        >
          <Bike size={12} /> {isArabic ? 'مندوب التوصيل' : 'Courier'}
        </button>
        <button
          type="button"
          className={`tavila-role-nav-btn ${activeRolePage === 'delivery_company' ? 'active' : ''}`}
          onClick={() => openRolePage('delivery_company')}
        >
          <Building2 size={12} /> {isArabic ? 'شركة التوصيل' : 'Delivery Co.'}
        </button>
      </div>

      {/* صفحة مستقلة لكل دور */}
      {activeRolePage && (
        <section className="tavila-role-page" aria-live="polite">
          <div className="tavila-section-head">
            <div>
              <h2>
                {activeRolePage === 'super_admin' && (isArabic ? 'صفحة المدير الرئيسي' : 'Super Admin Page')}
                {activeRolePage === 'management' && (isArabic ? 'صفحة الإدارة' : 'Management Page')}
                {activeRolePage === 'merchant' && (isArabic ? 'صفحة التاجر' : 'Merchant Page')}
                {activeRolePage === 'customer' && (isArabic ? 'صفحة العميل' : 'Customer Page')}
                {activeRolePage === 'courier' && (isArabic ? 'صفحة مندوب التوصيل' : 'Courier Page')}
                {activeRolePage === 'delivery_company' && (isArabic ? 'صفحة شركة التوصيل' : 'Delivery Company Page')}
              </h2>
              <p>{isArabic ? 'لوحة مستقلة خاصة بالدور المحدد' : 'Dedicated workspace for selected role'}</p>
            </div>
            <button type="button" className="tavila-view-all" onClick={() => setActiveRolePage(null)}>
              {isArabic ? 'العودة للتسوق' : 'Back to shop'} <X size={14} />
            </button>
          </div>

          {activeRolePage === 'super_admin' && (
            <>
              <div className="tavila-role-stats">
                <div className="tavila-stat-box">
                  <strong>{nearbyStores.length}</strong>
                  <span>{isArabic ? 'المتاجر' : 'Stores'}</span>
                </div>
                <div className="tavila-stat-box">
                  <strong>{partnerRecords.length}</strong>
                  <span>{isArabic ? 'الشركاء' : 'Partners'}</span>
                </div>
                <div className="tavila-stat-box">
                  <strong>{products.length}</strong>
                  <span>{isArabic ? 'المنتجات' : 'Products'}</span>
                </div>
              </div>
              {nearbyStores.map(store => (
                <div className="tavila-panel-row" key={store.id} style={{ justifyContent: 'space-between' }}>
                  <strong>{isArabic ? store.nameAr : store.nameEn}</strong>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button
                      type="button"
                      className="tavila-role-chip"
                      style={{ width: 'auto' }}
                      onClick={() => toggleStoreActiveStatus(store.id)}
                    >
                      {store.isActive ? (isArabic ? 'نشط' : 'Active') : (isArabic ? 'غير نشط' : 'Inactive')}
                    </button>
                    <button
                      type="button"
                      className="tavila-role-chip"
                      style={{ width: 'auto' }}
                      onClick={() => toggleStoreSubscriptionStatus(store.id)}
                    >
                      {store.isSubscribed ? (isArabic ? 'مشترك' : 'Subscribed') : (isArabic ? 'غير مشترك' : 'Unsubscribed')}
                    </button>
                  </div>
                </div>
              ))}
            </>
          )}

          {activeRolePage === 'management' && (
            <div style={{ display: 'grid', gap: 8 }}>
              <p style={{ fontSize: 12, color: '#555', margin: 0 }}>
                {isArabic
                  ? 'متابعة العمليات والطلبات والمنتجات وملاحظات التشغيل اليومية:'
                  : 'Monitor operations, orders, products, and daily notes:'}
              </p>
              <input
                type="text"
                className="tavila-input"
                value={managementNote}
                onChange={e => setManagementNote(e.target.value)}
                placeholder={isArabic ? 'اكتب قرار أو ملاحظة إدارية للتشغيل...' : 'Enter management note...'}
              />
              <button
                type="button"
                className="tavila-primary"
                onClick={() =>
                  setPanelFeedback(
                    isArabic
                      ? `تم حفظ الملاحظة الإدارية: ${managementNote || 'متابعة التشغيل'}`
                      : `Management note saved: ${managementNote || 'Operations check'}`
                  )
                }
              >
                {isArabic ? 'حفظ المتابعة الإدارية' : 'Save Management Update'}
              </button>
            </div>
          )}

          {activeRolePage === 'merchant' && (
            <div style={{ display: 'grid', gap: 8 }}>
              <p style={{ fontSize: 12, color: '#555', margin: 0 }}>
                {isArabic
                  ? 'إدارة بيانات التاجر والمتجر والسجل التجاري والبطاقة وكود التحقق:'
                  : 'Manage merchant store, commercial register, ID card, and code:'}
              </p>
              <button
                type="button"
                className="tavila-primary"
                onClick={() => {
                  setPartnerRole('merchant');
                  setBottomPanel('partner');
                }}
              >
                {isArabic ? 'فتح نموذج اشتراك وبيانات التاجر' : 'Open Merchant Form'}
              </button>
            </div>
          )}

          {activeRolePage === 'customer' && (
            <div style={{ display: 'grid', gap: 8 }}>
              <p style={{ fontSize: 12, color: '#555', margin: 0 }}>
                {isArabic
                  ? `الاسم: ${customerSub.name || 'غير مسجل'} | العنوان: ${customerSub.address || 'غير مسجل'} | الهاتف: ${customerSub.phone || 'غير مسجل'}`
                  : `Name: ${customerSub.name || '-'} | Address: ${customerSub.address || '-'} | Phone: ${customerSub.phone || '-'}`}
              </p>
              <p style={{ fontSize: 12, fontWeight: 700, color: '#14532d', margin: 0 }}>
                {isArabic
                  ? `كود التحقق (غير مدفوع): ${customerSub.verificationCode}`
                  : `Verification Code (Unpaid): ${customerSub.verificationCode}`}
              </p>
              <button type="button" className="tavila-primary" onClick={() => setBottomPanel('account')}>
                {isArabic ? 'تعديل اشتراك العميل' : 'Edit Customer Subscription'}
              </button>
            </div>
          )}

          {activeRolePage === 'courier' && (
            <div style={{ display: 'grid', gap: 8 }}>
              <p style={{ fontSize: 12, color: '#555', margin: 0 }}>
                {isArabic
                  ? `حالة المندوب الحالية: ${courierAvailable ? 'متاح لاستلام التوصيل' : 'غير متاح حالياً'}`
                  : `Courier status: ${courierAvailable ? 'Available' : 'Unavailable'}`}
              </p>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="tavila-role-chip active"
                  onClick={() => setCourierAvailable(prev => !prev)}
                >
                  {courierAvailable ? (isArabic ? 'تحويل إلى غير متاح' : 'Set Unavailable') : (isArabic ? 'تحويل إلى متاح' : 'Set Available')}
                </button>
                <button
                  type="button"
                  className="tavila-role-chip"
                  onClick={() => {
                    setPartnerRole('courier');
                    setBottomPanel('partner');
                  }}
                >
                  {isArabic ? 'بيانات المركبة والرخص والبطاقة' : 'Courier Docs & Vehicle'}
                </button>
              </div>
            </div>
          )}

          {activeRolePage === 'delivery_company' && (
            <div style={{ display: 'grid', gap: 8 }}>
              <p style={{ fontSize: 12, color: '#555', margin: 0 }}>
                {isArabic
                  ? 'إدارة اشتراك شركة التوصيل والمناديب والمركبات والوثائق:'
                  : 'Manage delivery company subscription, couriers, vehicles, and documents:'}
              </p>
              <button
                type="button"
                className="tavila-primary"
                onClick={() => {
                  setPartnerRole('delivery_company');
                  setBottomPanel('partner');
                }}
              >
                {isArabic ? 'فتح نموذج اشتراك شركة التوصيل' : 'Open Delivery Company Form'}
              </button>
            </div>
          )}

          {panelFeedback && (
            <p style={{ marginTop: 10, fontSize: 12, fontWeight: 700, color: '#14532d' }}>
              {panelFeedback}
            </p>
          )}
        </section>
      )}

      {!activeRolePage && currentPath !== '/products' && !selectedCategory && (
        <section className="tavila-compact-hero" aria-label="TAVILA">
          <div className="tavila-compact-hero-left">
            <img src={HERO_IMAGE} alt="TAVILA" />
            <div>
              <h2>
                <Sparkles size={13} style={{ verticalAlign: 'middle', color: '#f97316' }} />{' '}
                TAVILA
              </h2>
              <p>{isArabic ? 'كل احتياجاتك في مكان واحد' : 'Everything in one place'}</p>
            </div>
          </div>
        </section>
      )}

      {!activeRolePage && currentPath !== '/products' && !selectedCategory && (
        <section className="tavila-nearby-compact" aria-label={isArabic ? 'متاجر قريبة منك' : 'Nearby stores'}>
          <div className="tavila-nearby-compact-head">
            <strong>
              <MapPin size={12} style={{ verticalAlign: 'middle', color: '#f97316' }} />{' '}
              {isArabic ? 'متاجر قريبة منك' : 'Nearby stores'}
            </strong>
            <button type="button" className="tavila-view-all" onClick={handleRefreshNearbyStores}>
              {isRefreshingStores
                ? (isArabic ? 'جارٍ التحديث...' : 'Updating...')
                : (isArabic ? 'تحديث' : 'Refresh')}
            </button>
          </div>
          <div className="tavila-nearby-compact-grid">
            {nearbyStores.map(store => (
              <div className="tavila-store-mini-card" key={store.id}>
                <div className="tavila-store-mini-name">
                  {isArabic ? store.nameAr : store.nameEn}
                </div>
                <div className="tavila-store-mini-tags">
                  <span className={`tavila-mini-tag ${store.isActive ? 'active' : 'inactive'}`}>
                    {store.isActive
                      ? (isArabic ? 'نشط' : 'Active')
                      : (isArabic ? 'غير نشط' : 'Inactive')}
                  </span>
                  <span className={`tavila-mini-tag ${store.isSubscribed ? 'sub' : 'inactive'}`}>
                    {store.isSubscribed
                      ? (isArabic ? 'مشترك' : 'Subscribed')
                      : (isArabic ? 'غير مشترك' : 'Unsubscribed')}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {!activeRolePage && currentPath !== '/products' && (
        <section className="tavila-search-box">
          <h2>{isArabic ? 'ابحث عن أي منتج في تافيلا' : 'Search TAVILA products'}</h2>
          <GlobalProductSearch
            products={products}
            value={search}
            onChange={setSearch}
            onSelect={selectProductFromSearch}
            placeholder={isArabic ? 'اكتب اسم المنتج أو العلامة التجارية...' : 'Product name or brand...'}
          />
        </section>
      )}

      {!activeRolePage && currentPath !== '/products' && !selectedCategory && (
        <section className="tavila-section">
          <div className="tavila-section-head">
            <div>
              <h2>{isArabic ? 'كل الأقسام الرئيسية' : 'Main Categories'}</h2>
              <p>{isArabic ? 'شبكة 3×3 مع تمرير جانبي لكل الأقسام' : '3×3 grid with horizontal scroll'}</p>
            </div>
            <button type="button" className="tavila-view-all" onClick={() => setSearch('')}>
              {isArabic ? 'عرض الكل' : 'View all'}
            </button>
          </div>

          <div className="tavila-category-grid-3x3">
            {filteredCategories.map(category => {
              const subtitle = categorySubtitles[category.name];
              return (
                <button
                  type="button"
                  className="tavila-category-tile"
                  key={category.name}
                  onClick={() => openCategory(category.name)}
                >
                  <img src={getCategoryImage(category.name)} alt={category.name} loading="lazy" />
                  <strong>{translateCategory(language, category.name)}</strong>
                  <small>
                    {subtitle
                      ? subtitle[language]
                      : (isArabic ? 'اكتشف المنتجات' : 'Explore products')}
                  </small>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {!activeRolePage && selectedCategory && (
        <section className="tavila-category-panel">
          <div className="tavila-section-head">
            <div>
              <h2>{translateCategory(language, selectedCategory)}</h2>
              <p>{isArabic ? 'اختر القسم الفرعي أو تصفح كل المنتجات' : 'Choose a subcategory or browse all products'}</p>
            </div>
            <button type="button" className="tavila-view-all" onClick={closeCategory}>
              {isArabic ? 'إغلاق' : 'Close'} <X size={14} />
            </button>
          </div>

          <div style={{ display: 'flex', gap: 8, overflowX: 'auto', padding: '5px 0 12px' }}>
            <button
              type="button"
              className="tavila-primary"
              style={{
                background: selectedSubcategory ? '#fff7ed' : '#14532d',
                color: selectedSubcategory ? '#14532d' : '#fff',
                whiteSpace: 'nowrap'
              }}
              onClick={() => setSelectedSubcategory(null)}
            >
              {isArabic ? 'كل منتجات القسم' : 'All products'}
            </button>
            {availableSubcategories.map(subcategory => (
              <button
                type="button"
                key={subcategory}
                className="tavila-primary"
                style={{
                  background: selectedSubcategory === subcategory ? '#14532d' : '#fff7ed',
                  color: selectedSubcategory === subcategory ? '#fff' : '#14532d',
                  whiteSpace: 'nowrap'
                }}
                onClick={() => setSelectedSubcategory(subcategory)}
              >
                {subcategory}
              </button>
            ))}
          </div>

          <GlobalProductSearch
            products={products}
            value={search}
            onChange={setSearch}
            onSelect={selectProductFromSearch}
            placeholder={isArabic ? 'ابحث في منتجات تافيلا...' : 'Search TAVILA products...'}
          />
        </section>
      )}

      {!activeRolePage && (
        <section className="tavila-section" id="products">
          <div className="tavila-section-head">
            <div>
              <h2>
                {currentPath === '/products'
                  ? (isArabic ? 'كل منتجات تافيلا' : 'All TAVILA Products')
                  : selectedSubcategory || (selectedCategory
                    ? (isArabic ? `منتجات ${selectedCategory}` : selectedCategory)
                    : (isArabic ? 'منتجات تهمك' : 'Products for you'))}
              </h2>
              <p>
                {filteredProducts.length.toLocaleString(isArabic ? 'ar-EG' : 'en-US')}{' '}
                {isArabic ? 'منتج في الكتالوج' : 'catalog products'}
              </p>
            </div>
            {currentPath === '/products' ? (
              <button type="button" className="tavila-view-all" onClick={goToHome}>
                {isArabic ? 'الرئيسية' : 'Home'}
              </button>
            ) : (
              <button type="button" className="tavila-view-all" onClick={goToProducts}>
                {isArabic ? 'عرض الكل' : 'View all'} <ArrowLeft size={14} />
              </button>
            )}
          </div>

          {currentPath !== '/products' && !selectedCategory && !search && (
            <div className="tavila-featured-strip">
              {filteredProducts.slice(0, 12).map(item => (
                <article className="tavila-product-card" key={`featured-${item.id}`}>
                  <img
                    src={item.image || LOGO_IMAGE}
                    alt={item.name}
                    loading="lazy"
                    onError={event => { event.currentTarget.src = LOGO_IMAGE; }}
                  />
                  <div className="tavila-product-card-body">
                    <h3>{item.name}</h3>
                    <ProductPrice item={item} language={language} />
                    <button
                      type="button"
                      className="tavila-card-btn orange"
                      disabled={!canAddToCart(item)}
                      onClick={() => addToCart(item.id)}
                    >
                      <Plus size={13} style={{ verticalAlign: 'middle' }} />{' '}
                      {canAddToCart(item)
                        ? (isArabic ? 'أضف للسلة' : 'Add to cart')
                        : (isArabic ? 'غير متاح' : 'Unavailable')}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}

          {(currentPath === '/products' || selectedCategory || search) && (
            <div className="tavila-product-grid">
              {filteredProducts.map(item => (
                <article className="tavila-product-card" key={item.id}>
                  <img
                    src={item.image || LOGO_IMAGE}
                    alt={item.name}
                    loading="lazy"
                    onError={event => { event.currentTarget.src = LOGO_IMAGE; }}
                  />
                  <div className="tavila-product-card-body">
                    <h3>{item.name}</h3>
                    <p style={{ color: '#888', fontSize: 10, margin: '3px 0' }}>
                      {[item.brand, item.packSize].filter(Boolean).join(' • ')}
                    </p>
                    <ProductPrice item={item} language={language} />
                    <button
                      type="button"
                      className="tavila-card-btn"
                      onClick={() => openProductDetails(item)}
                    >
                      {isArabic ? 'تفاصيل المنتج' : 'Product details'}
                    </button>
                    <button
                      type="button"
                      className="tavila-card-btn orange"
                      disabled={!canAddToCart(item)}
                      onClick={() => addToCart(item.id)}
                    >
                      <Plus size={13} style={{ verticalAlign: 'middle' }} />{' '}
                      {canAddToCart(item)
                        ? (isArabic ? 'أضف للسلة' : 'Add to cart')
                        : (item.availability === 'out_of_stock'
                          ? (isArabic ? 'غير متاح حاليًا' : 'Out of stock')
                          : (isArabic ? 'قريبًا' : 'Coming soon'))}
                    </button>
                  </div>
                </article>
              ))}
              {filteredProducts.length === 0 && (
                <p style={{ gridColumn: '1/-1', color: '#888', textAlign: 'center', padding: 20 }}>
                  {isArabic ? 'لا توجد منتجات مطابقة للبحث الحالي.' : 'No products match your search.'}
                </p>
              )}
            </div>
          )}
        </section>
      )}

      {!activeRolePage && currentPath !== '/products' && (
        <div className="tavila-bottom-cta-wrap">
          <button
            type="button"
            className="tavila-primary tavila-bottom-cta-btn"
            onClick={goToProducts}
          >
            {isArabic ? 'ابدأ التسوق' : 'Start Shopping'} <ArrowLeft size={16} />
          </button>
        </div>
      )}

      {selectedProduct && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={isArabic ? 'تفاصيل المنتج' : 'Product details'}
          onClick={event => {
            if (event.target === event.currentTarget) closeProductDetails();
          }}
          style={{
            position: 'fixed', inset: 0, zIndex: 10040,
            background: '#0008', display: 'grid', placeItems: 'center', padding: 16
          }}
        >
          <div style={{
            width: '100%', maxWidth: 430, maxHeight: '88vh', overflowY: 'auto',
            background: '#fff', borderRadius: 18, padding: 18
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ color: '#14532d', fontSize: 19 }}>
                {isArabic ? 'تفاصيل المنتج' : 'Product details'}
              </h2>
              <button type="button" onClick={closeProductDetails} aria-label={isArabic ? 'إغلاق' : 'Close'}>
                <X />
              </button>
            </div>
            <img
              src={selectedProduct.image || LOGO_IMAGE}
              alt={selectedProduct.name}
              onError={event => { event.currentTarget.src = LOGO_IMAGE; }}
              style={{ width: '100%', height: 190, objectFit: 'contain', background: '#fafafa', borderRadius: 12 }}
            />
            <h3 style={{ marginTop: 13 }}>{selectedProduct.name}</h3>
            <p style={{ color: '#777', lineHeight: 1.9, fontSize: 13 }}>
              {isArabic ? 'القسم: ' : 'Category: '}{translateCategory(language, selectedProduct.category)}
              <br />
              {isArabic ? 'القسم الفرعي: ' : 'Subcategory: '}{selectedProduct.subcategory || (isArabic ? 'غير محدد' : 'Not specified')}
              <br />
              {isArabic ? 'العلامة التجارية: ' : 'Brand: '}{selectedProduct.brand || (isArabic ? 'غير محددة' : 'Not specified')}
              <br />
              {isArabic ? 'العبوة / الوزن: ' : 'Pack / Weight: '}{selectedProduct.packSize || (isArabic ? 'غير محدد' : 'Not specified')}
            </p>
            <ProductPrice item={selectedProduct} language={language} />
            <button
              type="button"
              className="tavila-primary"
              style={{ width: '100%', marginTop: 15 }}
              disabled={!canAddToCart(selectedProduct)}
              onClick={() => {
                addToCart(selectedProduct.id);
                closeProductDetails();
              }}
            >
              <Plus size={16} /> {canAddToCart(selectedProduct)
                ? (isArabic ? 'أضف للسلة' : 'Add to cart')
                : (isArabic ? 'غير متاح حاليًا' : 'Currently unavailable')}
            </button>
          </div>
        </div>
      )}

      {showCart && (
        <section className="tavila-cart-section" ref={cartSectionRef} id="cart">
          <div className="tavila-section-head">
            <h2>{isArabic ? 'سلة مشترياتك' : 'Your cart'}</h2>
            <button type="button" className="tavila-view-all" onClick={() => setShowCart(false)}>
              {isArabic ? 'إغلاق' : 'Close'} <X size={14} />
            </button>
          </div>

          {cartItems.length === 0 ? (
            <p style={{ color: '#777' }}>
              {isArabic ? 'السلة فارغة حاليًا. أضف بعض المنتجات لتبدأ التسوق.' : 'Your cart is empty. Add products to start shopping.'}
            </p>
          ) : (
            <>
              {cartItems.map(item => (
                <div className="tavila-cart-line" key={item.id}>
                  <div style={{ minWidth: 0 }}>
                    <strong style={{ fontSize: 13 }}>{item.name}</strong>
                    <p style={{ color: '#14532d', fontSize: 12, margin: '5px 0' }}>
                      {item.price === null
                        ? (isArabic ? 'السعر يحدد عند الطلب' : 'Price on request')
                        : formatMoney(language, item.price * cart[item.id])}
                    </p>
                  </div>
                  <div className="tavila-quantity">
                    <button type="button" onClick={() => changeQuantity(item.id, -1)} aria-label={isArabic ? 'تقليل' : 'Decrease'}>
                      <Minus size={14} />
                    </button>
                    <strong>{cart[item.id]}</strong>
                    <button type="button" onClick={() => changeQuantity(item.id, 1)} aria-label={isArabic ? 'زيادة' : 'Increase'}>
                      <Plus size={14} />
                    </button>
                    <button type="button" onClick={() => removeFromCart(item.id)} aria-label={isArabic ? 'حذف' : 'Remove'} style={{ border: 0, color: '#dc2626', background: 'transparent' }}>
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}

              <h3 style={{ color: '#14532d', marginTop: 16, fontSize: 15 }}>
                {isArabic ? 'إجمالي المنتجات محددة السعر: ' : 'Priced products total: '}
                {formatMoney(language, knownTotal)}
              </h3>

              {pendingPriceCount > 0 && (
                <p style={{ color: '#9a3412', background: '#fff0e5', padding: 11, borderRadius: 10, fontSize: 12, lineHeight: 1.8 }}>
                  {isArabic
                    ? `يوجد ${pendingPriceCount} قطعة بانتظار تحديد السعر. الإجمالي النهائي غير محسوب بعد.`
                    : `${pendingPriceCount} item(s) are awaiting price confirmation. The final total is not calculated yet.`}
                </p>
              )}

              <button type="button" className="tavila-primary" style={{ width: '100%', marginTop: 12 }} onClick={goToCheckout}>
                {isArabic ? 'استكمال بيانات الطلب' : 'Continue to checkout'} <ArrowLeft size={16} />
              </button>
            </>
          )}
        </section>
      )}

      <section className="tavila-benefits">
        <div><Truck size={20} /><strong>{isArabic ? 'توصيل سهل' : 'Easy delivery'}</strong><p>{isArabic ? 'إلى عنوانك' : 'To your address'}</p></div>
        <div><ShieldCheck size={20} /><strong>{isArabic ? 'تسوق بثقة' : 'Shop with confidence'}</strong><p>{isArabic ? 'اختيارات متنوعة' : 'More choices'}</p></div>
        <div><Headset size={20} /><strong>{isArabic ? 'خدمة العملاء' : 'Customer care'}</strong><p>{isArabic ? 'دعم ومساعدة' : 'Help and support'}</p></div>
      </section>

      <footer className="tavila-footer">
        <strong style={{ color: '#14532d', fontSize: 15 }}>TAVILA | تافيلا</strong>
        <p>{isArabic ? 'كل احتياجاتك في مكان واحد' : 'Everything you need in one place'}</p>
        <p>© TAVILA</p>
      </footer>

      {showSearchIcon && (
        <button
          type="button"
          className="tavila-floating-search"
          aria-label={isArabic ? 'فتح البحث' : 'Open search'}
          aria-expanded={showSearch}
          onClick={() => setShowSearch(value => !value)}
        >
          <Search size={20} />
        </button>
      )}

      {showSearch && showSearchIcon && (
        <div className="tavila-floating-search-panel">
          <GlobalProductSearch
            products={products}
            value={search}
            onChange={setSearch}
            onSelect={selectProductFromSearch}
            compact
            placeholder={isArabic ? 'ابحث عن منتج...' : 'Search products...'}
          />
        </div>
      )}

      <button
        type="button"
        className="tavila-top-btn"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label={isArabic ? 'العودة لأعلى الصفحة' : 'Back to top'}
      >
        <ChevronUp size={21} />
      </button>

      <nav className="tavila-bottom-nav" aria-label={isArabic ? 'التنقل الرئيسي' : 'Main navigation'}>
        <button type="button" className={`tavila-nav-item ${currentPath === '/' && !showCart ? 'active' : ''}`} onClick={goToHome}>
          <Home size={20} />
          <span>{isArabic ? 'الرئيسية' : 'Home'}</span>
        </button>
        <button
          type="button"
          className="tavila-nav-item"
          onClick={() => {
            setPanelFeedback('');
            setBottomPanel('payment');
          }}
        >
          <CreditCard size={20} />
          <span>{isArabic ? 'طرق الدفع' : 'Payment'}</span>
        </button>
        <button type="button" className="tavila-nav-item cart-nav" onClick={() => setShowCart(value => !value)}>
          <ShoppingCart size={21} />
          {cartCount > 0 && <span className="tavila-count">{cartCount}</span>}
          <span>{isArabic ? 'السلة' : 'Cart'}</span>
        </button>
        <button
          type="button"
          className="tavila-nav-item"
          onClick={() => {
            setPanelFeedback('');
            setBottomPanel('account');
          }}
        >
          <User size={20} />
          <span>{isArabic ? 'حسابي' : 'Account'}</span>
        </button>
      </nav>

      {bottomPanel && (
        <div className="tavila-panel-backdrop" onClick={() => setBottomPanel(null)}>
          <div className="tavila-panel" dir={direction} onClick={event => event.stopPropagation()}>
            <div className="tavila-section-head">
              <h2>
                {bottomPanel === 'account'
                  ? (isArabic ? 'اشتراك العميل' : 'Customer Subscription')
                  : bottomPanel === 'payment'
                    ? (isArabic ? 'طرق الدفع والبطاقة' : 'Payment & Card')
                    : (isArabic ? 'اشتراك الشريك' : 'Partner Subscription')}
              </h2>
              <button type="button" className="tavila-view-all" onClick={() => setBottomPanel(null)}>
                <X size={18} />
              </button>
            </div>

            {bottomPanel === 'account' && (
              <>
                <form onSubmit={handleCustomerSubscribe} style={{ display: 'grid', gap: 8 }}>
                  <div className="tavila-code-banner">
                    <span>
                      <KeyRound size={14} style={{ verticalAlign: 'middle' }} />{' '}
                      {isArabic
                        ? `مقترح كود التحقق (غير مدفوع): ${customerSub.verificationCode}`
                        : `Suggested Verification Code (Unpaid): ${customerSub.verificationCode}`}
                    </span>
                    <button
                      type="button"
                      className="tavila-view-all"
                      onClick={() => {
                        const freshCode = generateFreeVerificationCode();
                        setCustomerSub(prev => ({ ...prev, verificationCode: freshCode, isVerified: false }));
                        setCustomerCodeInput(freshCode);
                      }}
                    >
                      {isArabic ? 'كود جديد' : 'New code'}
                    </button>
                  </div>

                  <input
                    type="text"
                    required
                    className="tavila-input"
                    value={customerSub.name}
                    onChange={e => setCustomerSub(prev => ({ ...prev, name: e.target.value }))}
                    placeholder={isArabic ? 'الاسم' : 'Name'}
                  />
                  <input
                    type="text"
                    required
                    className="tavila-input"
                    value={customerSub.address}
                    onChange={e => setCustomerSub(prev => ({ ...prev, address: e.target.value }))}
                    placeholder={isArabic ? 'العنوان' : 'Address'}
                  />
                  <input
                    type="tel"
                    required
                    className="tavila-input"
                    value={customerSub.phone}
                    onChange={e => setCustomerSub(prev => ({ ...prev, phone: e.target.value }))}
                    placeholder={isArabic ? 'رقم الهاتف' : 'Phone number'}
                  />
                  <input
                    type="text"
                    className="tavila-input"
                    value={customerCodeInput}
                    onChange={e => setCustomerCodeInput(e.target.value)}
                    placeholder={
                      isArabic
                        ? `أدخل كود التحقق (المقترح: ${customerSub.verificationCode})`
                        : `Enter verification code (Suggested: ${customerSub.verificationCode})`
                    }
                  />

                  <button type="submit" className="tavila-primary">
                    <CheckCircle2 size={15} />{' '}
                    {isArabic ? 'تأكيد اشتراك العميل (غير مدفوع)' : 'Confirm Customer Subscription (Unpaid)'}
                  </button>
                </form>

                <div className="tavila-panel-row" style={{ marginTop: 10 }}>
                  <Store size={17} color="#f97316" />
                  <button
                    type="button"
                    onClick={() => {
                      setPanelFeedback('');
                      setBottomPanel('partner');
                    }}
                  >
                    {isArabic ? 'اشتراك شريك (تاجر / مندوب توصيل / شركة توصيل)' : 'Partner Subscription (Merchant / Courier / Delivery Company)'}
                  </button>
                </div>
              </>
            )}

            {bottomPanel === 'payment' && (
              <div style={{ display: 'grid', gap: 8 }}>
                <p style={{ color: '#666', lineHeight: 1.7, fontSize: 12, margin: 0 }}>
                  {isArabic
                    ? 'اختر وسيلة الدفع المناسبة، مع تفعيل وضع البطاقة للتشغيل اللاحق:'
                    : 'Choose payment method, with card mode enabled for later activation:'}
                </p>

                {paymentMethodChoices.map(choice => (
                  <button
                    type="button"
                    key={choice.id}
                    className={`tavila-payment-choice ${selectedPaymentMethod === choice.id ? 'selected' : ''}`}
                    onClick={() => setSelectedPaymentMethod(choice.id)}
                  >
                    <span>{isArabic ? choice.ar : choice.en}</span>
                    <span>{selectedPaymentMethod === choice.id ? '✓' : ''}</span>
                  </button>
                ))}

                {(selectedPaymentMethod === 'visa' ||
                  selectedPaymentMethod === 'mastercard' ||
                  selectedPaymentMethod === 'meeza') && (
                  <input
                    type="text"
                    maxLength={4}
                    className="tavila-input"
                    value={cardLastFour}
                    onChange={e => setCardLastFour(e.target.value.replace(/\D/g, ''))}
                    placeholder={isArabic ? 'آخر 4 أرقام للبطاقة (للتفعيل اللاحق)' : 'Last 4 card digits (for later)'}
                  />
                )}

                {selectedPaymentMethod === 'other' && (
                  <input
                    type="text"
                    className="tavila-input"
                    value={otherPaymentNote}
                    onChange={e => setOtherPaymentNote(e.target.value)}
                    placeholder={isArabic ? 'اكتب تفاصيل خيار الدفع الآخر (مثل: فوري / عند الاستلام)' : 'Enter other payment option details'}
                  />
                )}

                <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, fontWeight: 700, marginTop: 2 }}>
                  <input
                    type="checkbox"
                    checked={cardEnabledForLater}
                    onChange={e => setCardEnabledForLater(e.target.checked)}
                  />
                  {isArabic
                    ? 'تفعيل التعامل بالبطاقة فيما بعد'
                    : 'Enable card payment for later'}
                </label>

                <button
                  type="button"
                  className="tavila-primary"
                  onClick={() =>
                    setPanelFeedback(
                      isArabic
                        ? `تم حفظ خيار الدفع (${selectedMethodObj?.ar || ''}) وتفعيل البطاقة فيما بعد.`
                        : `Saved payment method (${selectedMethodObj?.en || ''}) and card later mode.`
                    )
                  }
                >
                  {isArabic ? 'حفظ خيار الدفع' : 'Save Payment Selection'}
                </button>
              </div>
            )}

            {bottomPanel === 'partner' && (
              <form onSubmit={handlePartnerSubmit} style={{ display: 'grid', gap: 8 }}>
                <div className="tavila-role-row">
                  <button
                    type="button"
                    className={`tavila-role-chip ${partnerRole === 'merchant' ? 'active' : ''}`}
                    onClick={() => setPartnerRole('merchant')}
                  >
                    {isArabic ? 'تاجر' : 'Merchant'}
                  </button>
                  <button
                    type="button"
                    className={`tavila-role-chip ${partnerRole === 'courier' ? 'active' : ''}`}
                    onClick={() => setPartnerRole('courier')}
                  >
                    {isArabic ? 'مندوب توصيل' : 'Courier'}
                  </button>
                  <button
                    type="button"
                    className={`tavila-role-chip ${partnerRole === 'delivery_company' ? 'active' : ''}`}
                    onClick={() => setPartnerRole('delivery_company')}
                  >
                    {isArabic ? 'شركة توصيل' : 'Delivery company'}
                  </button>
                </div>

                {partnerRole === 'merchant' ? (
                  <>
                    <input
                      type="text"
                      required
                      className="tavila-input"
                      value={partnerName}
                      onChange={e => setPartnerName(e.target.value)}
                      placeholder={isArabic ? 'الاسم' : 'Name'}
                    />
                    <input
                      type="tel"
                      required
                      className="tavila-input"
                      value={partnerPhone}
                      onChange={e => setPartnerPhone(e.target.value)}
                      placeholder={isArabic ? 'رقم الهاتف' : 'Phone number'}
                    />
                    <input
                      type="text"
                      required
                      className="tavila-input"
                      value={partnerStoreName}
                      onChange={e => setPartnerStoreName(e.target.value)}
                      placeholder={isArabic ? 'اسم المتجر' : 'Store name'}
                    />
                    <input
                      type="text"
                      required
                      className="tavila-input"
                      value={partnerAddress}
                      onChange={e => setPartnerAddress(e.target.value)}
                      placeholder={isArabic ? 'عنوانه' : 'Store address'}
                    />

                    <label className="tavila-upload-box">
                      <span>
                        <Upload size={13} style={{ verticalAlign: 'middle' }} />{' '}
                        {isArabic ? 'صورة السجل التجاري (اختياري)' : 'Commercial register image (optional)'}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={e => handleImageUpload(e.target.files?.[0], setCommercialRegisterImage)}
                      />
                      {commercialRegisterImage && (
                        <span style={{ color: '#14532d', fontWeight: 700 }}>
                          {isArabic ? 'تم إرفاق صورة السجل التجاري' : 'Commercial register attached'}
                        </span>
                      )}
                    </label>

                    <label className="tavila-upload-box">
                      <span>
                        <Upload size={13} style={{ verticalAlign: 'middle' }} />{' '}
                        {isArabic ? 'صورة البطاقة' : 'ID card image'}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        required
                        onChange={e => handleImageUpload(e.target.files?.[0], setIdCardImage)}
                      />
                      {idCardImage && (
                        <span style={{ color: '#14532d', fontWeight: 700 }}>
                          {isArabic ? 'تم إرفاق صورة البطاقة' : 'ID card image attached'}
                        </span>
                      )}
                    </label>
                  </>
                ) : (
                  <>
                    <input
                      type="text"
                      required
                      className="tavila-input"
                      value={partnerName}
                      onChange={e => setPartnerName(e.target.value)}
                      placeholder={
                        isArabic
                          ? 'اسم الشركة أو الكابتن (المندوب)'
                          : 'Company or Captain (Courier) Name'
                      }
                    />
                    <input
                      type="tel"
                      required
                      className="tavila-input"
                      value={partnerPhone}
                      onChange={e => setPartnerPhone(e.target.value)}
                      placeholder={isArabic ? 'رقم الهاتف' : 'Phone number'}
                    />
                    <input
                      type="tel"
                      required
                      className="tavila-input"
                      value={partnerWhatsapp}
                      onChange={e => setPartnerWhatsapp(e.target.value)}
                      placeholder={isArabic ? 'رقم واتس اب' : 'WhatsApp number'}
                    />
                    <input
                      type="text"
                      required
                      className="tavila-input"
                      value={partnerAddress}
                      onChange={e => setPartnerAddress(e.target.value)}
                      placeholder={isArabic ? 'العنوان' : 'Address'}
                    />

                    <label className="tavila-upload-box">
                      <span>
                        <Upload size={13} style={{ verticalAlign: 'middle' }} />{' '}
                        {isArabic ? 'رفع / صورة البطاقة' : 'Upload / ID card image'}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        required
                        onChange={e => handleImageUpload(e.target.files?.[0], setIdCardImage)}
                      />
                      {idCardImage && (
                        <span style={{ color: '#14532d', fontWeight: 700 }}>
                          {isArabic ? 'تم إرفاق صورة البطاقة' : 'ID card attached'}
                        </span>
                      )}
                    </label>

                    <input
                      type="text"
                      required
                      className="tavila-input"
                      value={vehicleType}
                      onChange={e => setVehicleType(e.target.value)}
                      placeholder={isArabic ? 'نوع المركبة' : 'Vehicle type'}
                    />

                    <label className="tavila-upload-box">
                      <span>
                        <Upload size={13} style={{ verticalAlign: 'middle' }} />{' '}
                        {isArabic ? 'رفع صورة رخصة القيادة' : 'Upload driver license image'}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        required
                        onChange={e => handleImageUpload(e.target.files?.[0], setDriverLicenseImage)}
                      />
                      {driverLicenseImage && (
                        <span style={{ color: '#14532d', fontWeight: 700 }}>
                          {isArabic ? 'تم إرفاق رخصة القيادة' : 'Driver license attached'}
                        </span>
                      )}
                    </label>

                    <label className="tavila-upload-box">
                      <span>
                        <Upload size={13} style={{ verticalAlign: 'middle' }} />{' '}
                        {isArabic ? 'رفع رخصة المركبة' : 'Upload vehicle license'}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        required
                        onChange={e => handleImageUpload(e.target.files?.[0], setVehicleLicenseImage)}
                      />
                      {vehicleLicenseImage && (
                        <span style={{ color: '#14532d', fontWeight: 700 }}>
                          {isArabic ? 'تم إرفاق رخصة المركبة' : 'Vehicle license attached'}
                        </span>
                      )}
                    </label>
                  </>
                )}

                <div className="tavila-code-banner">
                  <span>
                    <KeyRound size={14} style={{ verticalAlign: 'middle' }} />{' '}
                    {isArabic
                      ? `مقترح كود التحقق (غير مدفوع): ${partnerSuggestedCode}`
                      : `Suggested Verification Code (Unpaid): ${partnerSuggestedCode}`}
                  </span>
                  <button
                    type="button"
                    className="tavila-view-all"
                    onClick={() => {
                      const next = generateFreeVerificationCode();
                      setPartnerSuggestedCode(next);
                      setPartnerCodeInput(next);
                    }}
                  >
                    {isArabic ? 'كود جديد' : 'New code'}
                  </button>
                </div>

                <input
                  type="text"
                  className="tavila-input"
                  value={partnerCodeInput}
                  onChange={e => setPartnerCodeInput(e.target.value)}
                  placeholder={
                    isArabic
                      ? `كود التحقق (المقترح: ${partnerSuggestedCode})`
                      : `Verification code (Suggested: ${partnerSuggestedCode})`
                  }
                />

                <button type="submit" className="tavila-primary">
                  {isArabic ? 'تفعيل اشتراك الشريك' : 'Activate Partner Subscription'}
                </button>

                {partnerRecords.length > 0 && (
                  <div style={{ marginTop: 6, fontSize: 11, color: '#14532d', fontWeight: 700 }}>
                    {isArabic
                      ? `عدد طلبات الشركاء المسجلة: ${partnerRecords.length}`
                      : `Saved partner subscriptions: ${partnerRecords.length}`}
                  </div>
                )}
              </form>
            )}

            {panelFeedback && (
              <p style={{ marginTop: 10, fontSize: 12, fontWeight: 700, color: '#14532d' }}>
                {panelFeedback}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
