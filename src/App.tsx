// src/App.tsx
import React, { useEffect, useMemo, useRef, useState } from 'react';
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
  Upload,
  Lock,
  Eye,
  Package,
  LogOut,
  KeyRound,
  Mail,
  MessageCircle,
  PhoneCall,
  Megaphone,
  UserCheck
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
  category: string;
  subcategory: string;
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
  isVerified: boolean;
  isPaid: boolean;
};

type SecurityAlertItem = {
  id: string;
  time: string;
  message: string;
};

const SUPER_ADMIN_FULL_NAME =
  'هشام احمد رافت محمد حلمي عبد العزيز الفيومي';
const SUPER_ADMIN_DEFAULT_PIN = 'TAVILA-GM-2026';
const SUPER_ADMIN_DEFAULT_GOOGLE_CODE = 'G-774920';
const INITIAL_MANAGEMENT_CODE = 'TAVILA-MGR-2026';

const SPLASH_BANNER_IMAGE = '/1000252655.png';
const LOGO_IMAGE = '/IMG_٢٠٢٦١١٢٩_٠٧١٧٥٨.png?v=3';
const HERO_IMAGE = '/file_000000007f1c81f49c9c06c7c3d3cf9b.png?v=3';
const SPLASH_SESSION_KEY = 'tavila-welcome-shown-session-v1';

const sanitizeInput = (val: string): string =>
  val.replace(/[<>]/g, '').slice(0, 240);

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
    category: 'المجمدات',
    subcategory: 'دواجن مجمدة',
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
  image: item.imageUrl || categoryImages[item.category] || null,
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
            image: categoryImages[category.name] || null,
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

  const [showWelcomeSplash, setShowWelcomeSplash] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(SPLASH_SESSION_KEY) !== '1';
    } catch {
      return true;
    }
  });

  const dismissWelcomeSplash = () => {
    try {
      sessionStorage.setItem(SPLASH_SESSION_KEY, '1');
    } catch {
      // ignore storage error
    }
    setShowWelcomeSplash(false);
  };

  const [nearbyStores] = useState<NearbyStoreItem[]>(defaultNearbyStores);
  const [isRefreshingStores, setIsRefreshingStores] = useState(false);

  const [authenticatedMemberRole, setAuthenticatedMemberRole] =
    useState<ActiveWorkspaceRole>(null);

  const [superAdminProfile] = useState({
    fullName: SUPER_ADMIN_FULL_NAME,
    isFirstSubscriber: true,
    isSoleGeneralManager: true,
    financialApprovalRequired: true
  });

  const [adminPinInput, setAdminPinInput] = useState('');
  const [adminGoogleCodeInput, setAdminGoogleCodeInput] = useState('');
  const [superAdminUnlocked, setSuperAdminUnlocked] = useState(false);
  const [superAdminTab, setSuperAdminTab] = useState<
    'subscribers' | 'orders' | 'delivered' | 'returned' | 'accounts' | 'ledger' | 'pnl' | 'ads' | 'security'
  >('subscribers');

  const [managementCode, setManagementCode] = useState<string>(() => {
    try {
      return localStorage.getItem('tavila-management-code') || INITIAL_MANAGEMENT_CODE;
    } catch {
      return INITIAL_MANAGEMENT_CODE;
    }
  });
  const [managementCodeInput, setManagementCodeInput] = useState('');
  const [managementUnlocked, setManagementUnlocked] = useState(false);
  const [newManagementCodeDraft, setNewManagementCodeDraft] = useState('');
  const [gmailApprovalEmail, setGmailApprovalEmail] = useState('');
  const [pendingGmailApprovalCode, setPendingGmailApprovalCode] = useState('');
  const [gmailApprovalTokenInput, setGmailApprovalTokenInput] = useState('');

  const [promoteTargetName, setPromoteTargetName] = useState('');
  const [promoteTargetRole, setPromoteTargetRole] = useState<
    'management' | 'merchant' | 'courier' | 'delivery_company'
  >('merchant');
  const [promotedMembers, setPromotedMembers] = useState<
    Array<{ id: string; name: string; role: string }>
  >([]);

  const [adminBannerText, setAdminBannerText] = useState(
    'عروض تافيلا اليومية — توصيل سريع وطلبات متكاملة بأسلوب طلبات وأمازون'
  );
  const [adminPromoTag, setAdminPromoTag] = useState('الأكثر مبيعاً في تافيلا');

  const [failedAttempts, setFailedAttempts] = useState(0);
  const [securityAlerts, setSecurityAlerts] = useState<SecurityAlertItem[]>([
    {
      id: 'SEC-1',
      time: new Date().toISOString().slice(0, 16).replace('T', ' '),
      message: 'تم تفعيل المدير العام (هشام احمد رافت محمد حلمي عبد العزيز الفيومي) كأول مشترك ومدير عام وحيد.'
    }
  ]);

  const [activeRoleWorkspace, setActiveRoleWorkspace] =
    useState<ActiveWorkspaceRole>(null);

  const [customerSub, setCustomerSub] = useState<CustomerSubscriptionData>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('tavila-customer-sub') || 'null');
      if (saved && typeof saved === 'object') return saved;
    } catch {
      // ignore storage error
    }
    return {
      name: '',
      email: '',
      password: '',
      address: '',
      phone: '',
      activationCode: generateActivationCode(),
      isVerified: false,
      isPaid: false,
      lastVisitedSection: 'الصفحة الرئيسية'
    };
  });
  const [customerCodeInput, setCustomerCodeInput] = useState('');
  const [customerConfirmedWelcome, setCustomerConfirmedWelcome] = useState(false);
  const [welcomeSearchQuery, setWelcomeSearchQuery] = useState('');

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
  const [newProdStock, setNewProdStock] = useState('10');
  const [newProdCategory, setNewProdCategory] = useState(catalog[0]?.name || 'البقالة والحبوب');
  const [newProdSubcategory, setNewProdSubcategory] = useState(
    catalog[0]?.subcategories[0]?.name || 'أساسيات'
  );
  const [newProdImage, setNewProdImage] = useState('');

  const [pnlPeriodLabel, setPnlPeriodLabel] = useState('ديسمبر 2026 - الفترة الحالية');
  const [pnlRevenues, setPnlRevenues] = useState(48500);
  const [pnlExpenses, setPnlExpenses] = useState(19200);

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
      localStorage.setItem('tavila-management-code', managementCode);
      localStorage.setItem('tavila-payment-method', selectedPaymentMethod);
      localStorage.setItem('tavila-card-number', paymentCardNumber);
      localStorage.setItem('tavila-card-expiry', paymentCardExpiry);
      localStorage.setItem('tavila-wallet-instapay-phone', walletOrInstapayPhone);
      localStorage.setItem('tavila-other-payment-text', otherPaymentOptionText);
      localStorage.setItem('tavila-card-enabled-later', String(cardEnabledForLater));
    } catch {
      // ignore storage error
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
    managementCode,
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

  const recordSecurityAlert = (message: string) => {
    setSecurityAlerts(prev => [
      {
        id: `SEC-${Date.now().toString().slice(-4)}`,
        time: new Date().toISOString().slice(0, 16).replace('T', ' '),
        message
      },
      ...prev.slice(0, 19)
    ]);
  };

  const handleLogoutMember = () => {
    setAuthenticatedMemberRole(null);
    setActiveRoleWorkspace(null);
    setSuperAdminUnlocked(false);
    setManagementUnlocked(false);
    setCustomerConfirmedWelcome(false);
    setPanelFeedback(isArabic ? 'تم تسجيل الخروج بأمان.' : 'Logged out safely.');
  };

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

  const merchantSubcategories = useMemo(() => {
    return (
      catalog.find(cat => cat.name === newProdCategory)?.subcategories.map(s => s.name) ||
      []
    );
  }, [newProdCategory]);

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
    setCustomerConfirmedWelcome(false);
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
    setCustomerConfirmedWelcome(false);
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
      setIsRefreshingStores(false);
    }, 350);
  };

  const handleSendActivationCode = (
    currentCode: string,
    setCode: (code: string) => void,
    setInput: (code: string) => void,
    phoneValue: string,
    emailValue: string
  ) => {
    const freshCode = currentCode || generateActivationCode();
    setCode(freshCode);
    setInput(freshCode);

    const cleanPhone = phoneValue.replace(/\D/g, '');
    if (cleanPhone) {
      window.open(
        `https://wa.me/${cleanPhone}?text=${encodeURIComponent(`كود تفعيل تافيلا: ${freshCode}`)}`,
        '_blank',
        'noopener,noreferrer'
      );
    } else if (emailValue.trim()) {
      window.location.href = `mailto:${encodeURIComponent(emailValue.trim())}?subject=${encodeURIComponent('كود تفعيل تافيلا')}&body=${encodeURIComponent(`كود التفعيل الخاص بك: ${freshCode}`)}`;
    }

    setPanelFeedback(
      isArabic
        ? `تم إرسال/توليد كود التفعيل المجاني: ${freshCode}`
        : `Free activation code generated/sent: ${freshCode}`
    );
  };

  const handleCustomerSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    const enteredCode = customerCodeInput.trim();
    const codeMatches = !enteredCode || enteredCode === customerSub.activationCode;

    if (!codeMatches) {
      setFailedAttempts(prev => prev + 1);
      recordSecurityAlert('محاولة إدخال كود تفعيل غير صحيح في اشتراك العميل.');
      setPanelFeedback(
        isArabic
          ? `كود التفعيل غير مطابق (${customerSub.activationCode})`
          : `Activation code mismatch (${customerSub.activationCode})`
      );
      return;
    }

    setCustomerSub(prev => ({
      ...prev,
      name: sanitizeInput(prev.name),
      email: sanitizeInput(prev.email),
      address: sanitizeInput(prev.address),
      phone: sanitizeInput(prev.phone),
      isVerified: true,
      isPaid: false
    }));
    setAuthenticatedMemberRole('customer');
    setWelcomeSearchQuery('');
    setCustomerConfirmedWelcome(true);
    setPanelFeedback('');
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
      // ignore read error
    }
  };

  const handlePartnerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const entered = partnerCodeInput.trim();
    const isCodeOk = !entered || entered === partnerActivationCode;

    if (!isCodeOk) {
      setFailedAttempts(prev => prev + 1);
      recordSecurityAlert('محاولة إدخال كود تفعيل غير صحيح في اشتراك الشريك.');
      setPanelFeedback(
        isArabic
          ? `كود التفعيل غير مطابق (${partnerActivationCode})`
          : `Activation code mismatch (${partnerActivationCode})`
      );
      return;
    }

    const newRecord: PartnerSubscriptionRecord = {
      id: `PRT-${Date.now().toString().slice(-5)}`,
      role: partnerRole,
      name: sanitizeInput(partnerName.trim()),
      email: sanitizeInput(partnerEmail.trim()),
      password: partnerPassword,
      phone: sanitizeInput(partnerPhone.trim()),
      whatsapp: sanitizeInput(partnerWhatsapp.trim()),
      storeName: sanitizeInput(partnerStoreName.trim()),
      address: sanitizeInput(partnerAddress.trim()),
      commercialRegisterImage,
      idCardImage,
      vehicleType: sanitizeInput(vehicleType.trim()),
      driverLicenseImage,
      vehicleLicenseImage,
      activationCode: partnerActivationCode,
      isVerified: true,
      isPaid: false
    };

    setPartnerRecords(prev => [newRecord, ...prev]);
    setAuthenticatedMemberRole(partnerRole);
    setActiveRoleWorkspace(partnerRole);
    setBottomPanel(null);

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
    setPanelFeedback('');
  };

  const handleUnlockSuperAdmin = (e: React.FormEvent) => {
    e.preventDefault();
    const validPin = adminPinInput.trim() === SUPER_ADMIN_DEFAULT_PIN;
    const validGoogle = adminGoogleCodeInput.trim() === SUPER_ADMIN_DEFAULT_GOOGLE_CODE;

    if (validPin && validGoogle) {
      setSuperAdminUnlocked(true);
      setAuthenticatedMemberRole('super_admin');
      setActiveRoleWorkspace('super_admin');
      setPanelFeedback('');
      recordSecurityAlert(`دخول ناجح للمدير العام: ${SUPER_ADMIN_FULL_NAME}`);
    } else {
      setFailedAttempts(prev => prev + 1);
      recordSecurityAlert('محاولة دخول غير صحيحة لصفحة المدير العام.');
      setPanelFeedback(
        isArabic
          ? 'الرقم السري أو كود جوجل الخاص بالمدير العام غير صحيح.'
          : 'Invalid Super Admin PIN or Google code.'
      );
    }
  };

  const handleRequestGmailApprovalForManagementCode = () => {
    if (!newManagementCodeDraft.trim() || !gmailApprovalEmail.trim()) {
      setPanelFeedback(
        isArabic
          ? 'أدخل الكود الجديد وبريد Gmail المعتمد للموافقة.'
          : 'Enter the new code and approving Gmail address.'
      );
      return;
    }
    const token = generateActivationCode();
    setPendingGmailApprovalCode(token);
    window.location.href = `mailto:${encodeURIComponent(gmailApprovalEmail.trim())}?subject=${encodeURIComponent('موافقة تغيير كود دخول الإدارة - TAVILA')}&body=${encodeURIComponent(`رمز الموافقة لتغيير كود الإدارة إلى (${newManagementCodeDraft.trim()}): ${token}`)}`;
    setPanelFeedback(
      isArabic
        ? `تم إرسال طلب الموافقة إلى Gmail (${gmailApprovalEmail.trim()}). رمز الموافقة: ${token}`
        : `Approval sent to Gmail (${gmailApprovalEmail.trim()}). Approval token: ${token}`
    );
  };

  const handleConfirmManagementCodeChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !newManagementCodeDraft.trim() ||
      !pendingGmailApprovalCode ||
      gmailApprovalTokenInput.trim() !== pendingGmailApprovalCode
    ) {
      setPanelFeedback(
        isArabic
          ? 'يلزم تأكيد الموافقة المرسلة إلى بريد Gmail أولاً.'
          : 'Gmail approval token confirmation is required first.'
      );
      return;
    }

    const updatedCode = sanitizeInput(newManagementCodeDraft.trim());
    setManagementCode(updatedCode);
    setNewManagementCodeDraft('');
    setPendingGmailApprovalCode('');
    setGmailApprovalTokenInput('');
    recordSecurityAlert(`تم تحديث كود دخول الإدارة بعد موافقة Gmail (${gmailApprovalEmail}).`);
    setPanelFeedback(
      isArabic
        ? `تم اعتماد كود الإدارة الجديد بنجاح: ${updatedCode}`
        : `New management code approved: ${updatedCode}`
    );
  };

  const handleUnlockManagement = (e: React.FormEvent) => {
    e.preventDefault();
    if (managementCodeInput.trim() === managementCode) {
      setManagementUnlocked(true);
      setAuthenticatedMemberRole('management');
      setActiveRoleWorkspace('management');
      setPanelFeedback('');
    } else {
      setFailedAttempts(prev => prev + 1);
      recordSecurityAlert('محاولة دخول بكود إدارة غير صحيح.');
      setPanelFeedback(
        isArabic
          ? `كود الإدارة غير صحيح (الكود المبدئي: ${INITIAL_MANAGEMENT_CODE}).`
          : `Incorrect management code (initial code: ${INITIAL_MANAGEMENT_CODE}).`
      );
    }
  };

  const handlePromoteCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    const target = sanitizeInput(promoteTargetName.trim());
    if (!target) return;
    setPromotedMembers(prev => [
      { id: `PRM-${Date.now().toString().slice(-4)}`, name: target, role: promoteTargetRole },
      ...prev
    ]);
    setPromoteTargetName('');
    setPanelFeedback(
      isArabic
        ? `تمت ترقية (${target}) إلى (${promoteTargetRole}) بنجاح.`
        : `Promoted (${target}) to (${promoteTargetRole}).`
    );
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
      name: sanitizeInput(newProdName.trim()),
      price: newProdPrice || '0',
      details: sanitizeInput(newProdDetails.trim() || 'تفاصيل المنتج للعميل'),
      stockCount: newProdStock || '1',
      category: newProdCategory,
      subcategory: newProdSubcategory,
      imageUrl: newProdImage || categoryImages[newProdCategory] || LOGO_IMAGE,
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
    setNewProdStock('10');
    setNewProdImage('');
    setPanelFeedback(
      isArabic
        ? 'تم إرسال المنتج للنشر؛ لن يتم نشره للعميل إلا بعد موافقة الإدارة والمدير العام.'
        : 'Product sent for publication; awaits Management & General Manager approval.'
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

        .tavila-splash-overlay {
          position: fixed; inset: 0; z-index: 10090;
          background: linear-gradient(155deg, #fffaf5 0%, #f2f9f0 100%);
          display: grid; place-items: center; padding: 18px;
        }
        .tavila-splash-card {
          width: 100%; max-width: 440px;
          background: #fff; border: 1px solid var(--tavila-border);
          border-radius: 22px; padding: 18px; text-align: center;
          box-shadow: 0 14px 36px rgba(20, 83, 45, 0.12);
          display: grid; gap: 12px;
        }
        .tavila-splash-card img {
          width: 100%; max-height: 240px; object-fit: contain;
          border-radius: 14px; background: #fff;
        }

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
        .tavila-brand h1 { margin:0; color:var(--tavila-green); font-size:20px; font-weight:900; letter-spacing:.5px; text-align:center; }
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

        .tavila-top-quick-cats {
          display: flex; align-items: center; gap: 7px;
          overflow-x: auto; padding: 7px 4%;
          background: #fffaf5; border-bottom: 1px solid var(--tavila-border);
          -webkit-overflow-scrolling: touch;
        }
        .tavila-quick-cat-pill {
          flex: 0 0 auto; display: inline-flex; align-items: center; gap: 5px;
          padding: 5px 10px; border-radius: 999px;
          border: 1px solid #fed7aa; background: #fff;
          color: #14532d; font-size: 10.5px; font-weight: 800;
          cursor: pointer; white-space: nowrap;
        }
        .tavila-quick-cat-pill img {
          width: 18px; height: 18px; border-radius: 50%; object-fit: cover;
        }

        .tavila-location {
          padding:6px 4%; background:#fffaf5;
          display:flex; align-items:center; justify-content:space-between; gap:6px; flex-wrap:wrap;
        }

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

        .tavila-market-banner {
          margin:8px 4%; padding:10px 14px; border-radius:14px;
          background:linear-gradient(120deg, #14532d 0%, #1e6b3b 65%, #f97316 100%);
          color:#fff; text-align:center;
          display:grid; gap:4px;
        }
        .tavila-market-banner strong { font-size:13px; font-weight:900; }
        .tavila-market-banner span { font-size:10.5px; opacity:0.95; }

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
        .tavila-section-head h2 { color:var(--tavila-green); font-size:16px; margin:0; text-align:center; }
        .tavila-section-head p { color:#888; font-size:10px; margin:2px 0 0; text-align:center; }
        .tavila-view-all { border:0; background:transparent; color:var(--tavila-orange); font-size:11px; font-weight:800; cursor:pointer; white-space:nowrap; }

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
          border-radius:12px;
          background:linear-gradient(180deg, #ffffff 0%, #fffaf5 100%);
          padding:6px;
          text-align:center;
          cursor:pointer;
          display:flex;
          flex-direction:column;
          align-items:center;
          justify-content:center;
        }
        .tavila-category-tile img {
          width:100%;
          height:48px;
          border-radius:8px;
          object-fit:cover;
        }
        .tavila-category-tile strong {
          display:block;
          color:#14532d;
          font-size:10px;
          font-weight:8
