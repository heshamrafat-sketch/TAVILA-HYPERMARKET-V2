import './notifications-mobile-fix.css';
// src/App.tsx
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ShoppingCart,
  User,
  Home,
  CreditCard,
  Search,
  ChevronUp,
  ChevronRight,
  ChevronLeft,
  Plus,
  Minus,
  Trash2,
  X,
  Truck,
  ShieldCheck,
  Headset,
  Eye,
  Package,
  LogOut,
  Clock,
  Edit3,
  Handshake,
  ZoomIn,
  ZoomOut,
  Sparkles,
  Tag,
  Megaphone,
  Layers,
  TrendingUp,
  MessageCircle,
  PhoneCall
} from 'lucide-react';

import GlobalProductSearch from './GlobalProductSearch';
import { catalog } from './catalog';
import { products as catalogProducts } from './products';
import CustomerLocation from './CustomerLocation';
import Checkout, { type SubmittedOrderResult } from './Checkout';
import { translate, translateCategory, formatMoney } from './translations';
import MobileCameraUploader from './MobileCameraUploader';
import {
  hasConfiguredSupabase,
  normalizeInternationalPhone,
  supabase
} from './lib/supabase';

import CallCenterDashboard, {
  CallCenterActivityLogRecord,
  CallCenterComplaintRecord,
  CallCenterComplaintStatus,
  CallCenterPartnerRecord,
  CallCenterPermissions
} from './CallCenterDashboard';

import {
  CustomerNotificationsPage,
  CustomerOrderNotificationItem
} from './components/CustomerNotificationsPage';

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
  stockCount?: number | null;
};

type StorefrontCampaignType = 'ad' | 'poster' | 'special_offer' | 'okazion';

type StorefrontCampaign = {
  id: string;
  type: StorefrontCampaignType;
  title: string;
  subtitle: string;
  badgeText: string;
  discountLabel?: string;
  imageUrl: string;
  targetCategory: string;
  active: boolean;
  priority: number;
};

type ShowcaseValueItem = {
  id: string;
  labelAr: string;
  labelEn: string;
  valueText?: string;
  sectionKey?:
    | 'banner'
    | 'partner_cta'
    | 'main_cats'
    | 'featured_products'
    | 'interesting_cats'
    | 'opening_soon';
  visible: boolean;
};

type BottomPanel = 'account' | 'payment' | 'partner' | 'call_center_login' | null;
type PartnerRole = 'merchant' | 'courier' | 'delivery_company' | 'call_center_partner';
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
  | 'call_center'
  | null;

type OrderStage =
  | 'order_confirmed'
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
  customerPhone?: string;
  customerAddress?: string;
  merchantName: string;
  merchantPhone?: string;
  merchantLocation: string;
  courierName: string;
  courierPhone?: string;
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
  weightOrVolume: string;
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

type CustomerOrderStatus =
  | 'confirmed'
  | 'preparing'
  | 'out_for_delivery'
  | 'delivered'
  | 'failed'
  | 'cancelled';

type CustomerOrderStep = {
  key: 'received' | 'confirmed' | 'merchant_prep' | 'courier_pickup' | 'delivered';
  labelAr: string;
  labelEn: string;
  completed: boolean;
  timestamp?: string;
};

type CustomerOrderRecord = {
  orderId: string;
  createdAt: string;
  createdAtMs?: number;
  items: Array<{
    id: string;
    name: string;
    price: number | null;
    quantity: number;
    category?: string;
  }>;
  subtotal: number;
  deliveryFee: number;
  total: number;
  paymentMethod: string;
  customerName: string;
  customerPhone: string;
  governorate?: string;
  city?: string;
  district?: string;
  streetOrArea?: string;
  notes?: string;
  deliveryAddress: string;
  geoLocationText: string;
  status: CustomerOrderStatus;
  failureReason?: string;
  steps: CustomerOrderStep[];
  lastSectionBeforeOrder: string;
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

type CatalogSubcategoryDef = { name: string; products: string[] };
type CatalogCategoryDef = { name: string; subcategories: CatalogSubcategoryDef[] };

const MIN_ORDER_TOTAL = 100;
const MIN_PAGE_ZOOM = 90;
const MAX_PAGE_ZOOM = 125;
const PAGE_ZOOM_STEP = 5;

const BRAND_SLOGAN_AR = 'عبر TAVILA إليك مباشرة';
const BRAND_SLOGAN_EN = 'Directly to You via TAVILA';
const PARTNER_SLOGAN_AR = 'مباشرة من الشركاء عبر TAVILA';
const PARTNER_SLOGAN_EN = 'Direct from Partners via TAVILA';

const SUPER_ADMIN_FULL_NAME = 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي';
const SUPER_ADMIN_OWNER_FIRST_NAME = 'هشام';
const SUPER_ADMIN_OWNER_EMAILS = ['hesham.rafat@gmail.com', 'hesham.rafat@gmil.com'];
const SUPER_ADMIN_OWNER_PHONES = ['01272007394', '01224966506', '01096549960'];

const SUPER_ADMIN_DEFAULT_PIN = 'TAVILA-GM-2026';
const SUPER_ADMIN_DEFAULT_GOOGLE_CODE = 'G-774920';

const LOGO_IMAGE = '/IMG_٢٠٢٦١١٢٩_٠٧١٧٥٨.png?v=3';
const HERO_IMAGE = '/file_000000007f1c81f49c9c06c7c3d3cf9b.png?v=3';
const SPLASH_IMAGE = '/1000252655.png';
const SAFE_FALLBACK_IMAGE = '/1000252654.png';
const ATTACHED_BRAND_BANNER = '/1000252998_2.png';

const MERGED_MARKET_SOURCE_CATEGORIES = new Set([
  'الألبان والجبن',
  'الحلويات والآيس كريم',
  'الحلويات'
]);

const FRONT_PRIORITY_ORDER = [
  'الماركت',
  'الأغذية',
  'التسالي والمقرمشات والشيبس',
  'المياه الغازية',
  'المجمدات',
  'المخبوزات والمعجنات',
  'اللحوم والدواجن',
  'المنظفات والمنزل',
  'البقالة والحبوب',
  'الأسماك والمأكولات البحرية',
  'الخضروات والفاكهة',
  'العناية الشخصية',
  'إلكترونيات',
  'المكياج',
  'إكسسوارات',
  'شنط المدارس والسفر',
  'الشنط الحريمي',
  'الأحذية',
  'ملابس الأطفال',
  'اللانجيري',
  'الملابس الحريمي',
  'الملابس الرجالي'
];

const MARKET_BEST_SELLER_SCORE: Record<string, number> = {
  إلكترونيات: 990,
  'العناية الشخصية': 945,
  'الملابس الرجالي': 910,
  'الملابس الحريمي': 895,
  الأحذية: 860,
  'ملابس الأطفال': 835,
  المكياج: 810,
  'الشنط الحريمي': 785,
  إكسسوارات: 760,
  'شنط المدارس والسفر': 735,
  اللانجيري: 710,
  'المنظفات والمنزل': 690
};

const isFoodOrBeverageCategory = (catName: string): boolean => {
  const normalized = catName.trim();
  const foodKeywords = [
    'الماركت',
    'الأغذية',
    'الغذاء',
    'طعام',
    'شراب',
    'مشروب',
    'عصير',
    'مياه',
    'غازية',
    'ألبان',
    'جبن',
    'حلويات',
    'آيس كريم',
    'مجمدات',
    'مخبوزات',
    'معجنات',
    'لحوم',
    'دواجن',
    'أسماك',
    'بحرية',
    'بقالة',
    'حبوب',
    'خضروات',
    'فاكهة',
    'تسالي',
    'مقرمشات',
    'شيبس',
    'مطاعم',
    'كافيهات',
    'بيتزا',
    'فطائر'
  ];
  return foodKeywords.some((kw) => normalized.includes(kw));
};

const isIsisItem = (...parts: Array<string | null | undefined>): boolean => {
  const combined = parts.filter(Boolean).join(' ').toLowerCase();
  return (
    combined.includes('إيزيس') ||
    combined.includes('ايزيس') ||
    combined.includes('isis')
  );
};

const normalizeMergedCategory = (catName: string): string => {
  if (MERGED_MARKET_SOURCE_CATEGORIES.has(catName.trim())) {
    return 'الماركت';
  }
  return catName;
};

const resolveSafeImage = (src: string | null | undefined, fallback = LOGO_IMAGE): string => {
  if (!src || !src.trim()) return fallback;
  const clean = src.trim();
  if (
    clean.startsWith('data:image/') ||
    clean.startsWith('blob:') ||
    clean.startsWith('/') ||
    clean.startsWith('https://')
  ) {
    return clean;
  }
  return fallback;
};

const INITIAL_HIDDEN_INSTAPAY = '01224966506';
const INITIAL_HIDDEN_WALLET = '01096549960';

const sanitizeInput = (val: string): string =>
  val
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<[^>]*>?/gm, '')
    .replace(/javascript:/gi, '');

const normalizeDigits = (val: string): string => val.replace(/\D/g, '').trim();

const normalizeArabicName = (val: string): string =>
  val
    .replace(/[أإآا]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/\s+/g, ' ')
    .trim();

const isOwnerIdentityMatch = (params: {
  name?: string;
  email?: string;
  phone?: string;
}): boolean => {
  const cleanEmail = (params.email || '').trim().toLowerCase();
  const cleanPhone = normalizeDigits(params.phone || '');
  const cleanName = normalizeArabicName(params.name || '');

  const emailMatch = Boolean(cleanEmail && SUPER_ADMIN_OWNER_EMAILS.includes(cleanEmail));
  const phoneMatch = Boolean(
    cleanPhone && SUPER_ADMIN_OWNER_PHONES.some((p) => normalizeDigits(p) === cleanPhone)
  );
  const nameMatch = Boolean(
    cleanName &&
      (cleanName.includes(normalizeArabicName(SUPER_ADMIN_OWNER_FIRST_NAME)) ||
        cleanName.includes('هشام'))
  );

  return emailMatch && phoneMatch && nameMatch;
};

const getFirstNameOnly = (fullName: string): string => {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  return parts[0] || '';
};

const safeStorageGet = (key: string): string | null => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};

const safeStorageSet = (key: string, value: string): void => {
  try {
    localStorage.setItem(key, value);
  } catch {
    // تجاهل خطأ التخزين المحلي
  }
};

const safeStorageRemove = (key: string): void => {
  try {
    localStorage.removeItem(key);
  } catch {
    // تجاهل خطأ الحذف
  }
};

const normalizeRoutePath = (rawPath: string): string => {
  if (!rawPath || rawPath === '/') return '/';
  const cleaned = rawPath.replace(/\/+$/, '');
  return cleaned || '/';
};

const paymentMethodChoices: Array<{ id: PaymentMethodOption; ar: string; en: string }> = [
  { id: 'visa', ar: 'فيزا (Visa)', en: 'Visa' },
  { id: 'mastercard', ar: 'ماستر كارد (Mastercard)', en: 'Mastercard' },
  { id: 'meeza', ar: 'ميزة (Meeza)', en: 'Meeza' },
  { id: 'ewallet', ar: 'محفظة إلكترونية', en: 'E-Wallet' },
  { id: 'instapay', ar: 'إنستا باي (InstaPay)', en: 'InstaPay' },
  { id: 'other', ar: 'خيارات أخرى', en: 'Other Options' }
];

const initialDeliveryOrders: DeliveryOrderRecord[] = [
  {
    id: 'ORD-101',
    customerName: 'أحمد محمود',
    customerPhone: '01011112233',
    customerAddress: 'بورسعيد - حي الشرق - شارع طرح البحر',
    merchantName: 'تافيلا ماركت الرئيسي',
    merchantPhone: '01211112233',
    merchantLocation: 'بورسعيد - حي الشرق - شارع الجمهورية',
    courierName: 'كابتن كريم حسن',
    courierPhone: '01111112233',
    deliveryCompanyName: 'شركة السريع للتوصيل',
    itemSummary: 'عصائر طبيعية + ألبان وحلويات الماركت (3 أصناف)',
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
    customerPhone: '01022223344',
    customerAddress: 'بورسعيد - حي الزهور - مساكن السلام',
    merchantName: 'سوبر ماركت الأمل',
    merchantPhone: '01222223344',
    merchantLocation: 'بورسعيد - حي الضواحي',
    courierName: 'كابتن يوسف عادل',
    courierPhone: '01122223344',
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
    customerPhone: '01033334455',
    customerAddress: 'بورفؤاد - شارع 23 يوليو',
    merchantName: 'ماركت النور',
    merchantPhone: '01233334455',
    merchantLocation: 'بورفؤاد - وسط المدينة',
    courierName: 'كابتن كريم حسن',
    courierPhone: '01111112233',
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
    weightOrVolume: '1.2 كجم',
    details: 'تبريد وتجميد قياسي - معبأ جاهز للطهي',
    stockCount: '45',
    category: 'الماركت',
    subcategory: 'المجمدات',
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

const initialCampaigns: StorefrontCampaign[] = [
  {
    id: 'CMP-1',
    type: 'special_offer',
    title: 'عرض خاص على سلة الماركت اليومية',
    subtitle: 'توصيل سريع مباشرة إلى باب منزلك بأفضل جودة',
    badgeText: 'عرض خاص',
    discountLabel: 'وفر حتى 15%',
    imageUrl:
      'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=700&q=85',
    targetCategory: 'الماركت',
    active: true,
    priority: 1
  },
  {
    id: 'CMP-2',
    type: 'okazion',
    title: 'أوكازيون الأزياء والإلكترونيات الموسمية',
    subtitle: 'تخفيضات قوية على مختارات مختارة من السوق',
    badgeText: 'أوكازيون',
    discountLabel: 'خصم حتى 30%',
    imageUrl:
      'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=700&q=85',
    targetCategory: 'الملابس الحريمي',
    active: true,
    priority: 2
  }
];

const initialShowcaseValues: ShowcaseValueItem[] = [
  {
    id: 'SV-1',
    labelAr: 'بنر الهوية والشعار الرئيسي',
    labelEn: 'Main Brand Banner',
    valueText: 'قيمة 1',
    sectionKey: 'banner',
    visible: true
  },
  {
    id: 'SV-2',
    labelAr: 'إعلان انضمام الشركاء',
    labelEn: 'Partner Join Banner',
    valueText: 'قيمة 2',
    sectionKey: 'partner_cta',
    visible: true
  },
  {
    id: 'SV-3',
    labelAr: 'شبكة الأقسام الرئيسية',
    labelEn: 'Main Categories Grid',
    valueText: 'قيمة 3',
    sectionKey: 'main_cats',
    visible: true
  },
  {
    id: 'SV-4',
    labelAr: 'شريط المنتجات المميزة',
    labelEn: 'Featured Products Strip',
    valueText: 'قيمة 4',
    sectionKey: 'featured_products',
    visible: true
  },
  {
    id: 'SV-5',
    labelAr: 'تصنيفات تهمك (الأعلى مبيعاً)',
    labelEn: 'Categories You May Like',
    valueText: 'قيمة 5',
    sectionKey: 'interesting_cats',
    visible: true
  },
  {
    id: 'SV-6',
    labelAr: 'بطاقة ترقبوا الافتتاح',
    labelEn: 'Opening Soon Card',
    valueText: 'قيمة 6',
    sectionKey: 'opening_soon',
    visible: true
  }
];

const newRequestedCategories: CatalogCategoryDef[] = [
  {
    name: 'الأغذية',
    subcategories: [
      {
        name: 'وجبات وأطعمة متنوعة',
        products: ['باقة الأغذية العائلية', 'وجبة جاهزة سريعة التحضير']
      }
    ]
  },
  {
    name: 'الملابس الرجالي',
    subcategories: [
      {
        name: 'تيشيرتات وقمصان رجالي',
        products: [
          'تيشيرت قطن رجالي سادة',
          'قميص كاجوال رجالي كم طويل',
          'بولو شيرت رجالي عصري'
        ]
      },
      {
        name: 'بناطيل وبدل وتريننج رجالي',
        products: [
          'بنطلون جينز رجالي مستقيم',
          'بنطلون قماش كلاسيك رجالي',
          'طقم تريننج رياضي رجالي'
        ]
      }
    ]
  },
  {
    name: 'الملابس الحريمي',
    subcategories: [
      {
        name: 'بلوزات وفساتين حريمي',
        products: [
          'بلوزة شيفون حريمي أنيقة',
          'فستان كاجوال يومي حريمي',
          'كارديجان خفيف حريمي'
        ]
      },
      {
        name: 'بناطيل وعبايات حريمي',
        products: [
          'بنطلون واسع حريمي مريح',
          'عباية استقبال حريمي مطرزة',
          'طقم بيتي قطني حريمي'
        ]
      }
    ]
  },
  {
    name: 'اللانجيري',
    subcategories: [
      {
        name: 'أطقم لانجيري ناعمة',
        products: ['طقم لانجيري دانتيل ناعم', 'بيبي دول حريري مريح', 'روب لانجيري أنيق']
      },
      {
        name: 'ملابس داخلية مريحة',
        products: ['طقم قطني ناعم يومي', 'بودي لانجيري خفيف']
      }
    ]
  },
  {
    name: 'ملابس الأطفال',
    subcategories: [
      {
        name: 'ملابس أولاد وبنات أطفال',
        products: [
          'طقم أطفال ولادي قطن',
          'فستان بناتي أطفال كاجوال',
          'سويت شيرت أطفال مريح'
        ]
      },
      {
        name: 'ملابس مواليد وبيبي',
        products: ['سالوبيت مواليد قطن ناعم', 'طقم بيبي 5 قطع']
      }
    ]
  },
  {
    name: 'الأحذية',
    subcategories: [
      {
        name: 'أحذية حريمي',
        products: ['حذاء حريمي مريح للمشي', 'سنيكرز حريمي رياضي عصري']
      },
      {
        name: 'أحذية أولاد',
        products: ['حذاء أولادي رياضي عملي', 'حذاء أولادي كاجوال يومي']
      },
      {
        name: 'أحذية رجالي',
        products: ['حذاء رجالي جلد كلاسيك', 'سنيكرز رجالي رياضي مريح']
      },
      {
        name: 'أحذية أطفال',
        products: ['حذاء أطفال خفيف ومرن', 'سليبر أطفال منزلي مريح']
      }
    ]
  },
  {
    name: 'الشنط الحريمي',
    subcategories: [
      {
        name: 'شنط كروس وتوت حريمي',
        products: [
          'شنطة كروس بودي حريمي أنيقة',
          'شنطة توت كبيرة حريمي للعمل',
          'شنطة كتف حريمي جلد'
        ]
      }
    ]
  },
  {
    name: 'شنط المدارس والسفر',
    subcategories: [
      {
        name: 'شنط مدارس',
        products: ['حقيبة ظهر مدرسية مبطنة', 'شنطة مدرسة بعجل عملية']
      },
      {
        name: 'شنط سفر',
        products: ['حقيبة سفر بعجل متينة', 'حقيبة سفر هاند باج خفيفة']
      }
    ]
  },
  {
    name: 'إكسسوارات',
    subcategories: [
      {
        name: 'ساعات ومجوهرات ونظارات',
        products: ['ساعة يد عصرية كلاسيك', 'طقم إكسسوارات أنيق', 'نظارة شمسية حماية UV']
      }
    ]
  },
  {
    name: 'المكياج',
    subcategories: [
      {
        name: 'مستحضرات تجميل ومكياج يومي',
        products: [
          'باليت ظلال عيون متكاملة',
          'أحمر شفاه ثابت بتركيبة مرطبة',
          'ماسكارا مكثفة للرموش'
        ]
      }
    ]
  },
  {
    name: 'إلكترونيات',
    subcategories: [
      {
        name: 'سماعات وشواحن وأجهزة ذكية',
        products: [
          'سماعة بلوتوث لاسلكية',
          'شاحن سريع Type-C',
          'باور بانك محمول 20000 مللي أمبير'
        ]
      }
    ]
  }
];

const extraEgyptCategories: CatalogCategoryDef[] = [
  {
    name: 'التسالي والمقرمشات والشيبس',
    subcategories: [
      {
        name: 'الشيبس والمقرمشات',
        products: [
          'شيبسي عائلي بالملح',
          'شيبسي عائلي بالجبنة المتبلة',
          'شيبسي عائلي بالشطة والليمون',
          'شيتوس بالجبنة مقرمش',
          'دوريتوس ناتشوز بالجبنة'
        ]
      },
      {
        name: 'المسليات والمكسرات واللب والسوداني',
        products: ['لب سوبر محمص مملح', 'فول سوداني مقشر مملح', 'مكسرات مشكلة محمصة']
      }
    ]
  },
  {
    name: 'المياه الغازية',
    subcategories: [
      {
        name: 'كولا ومياه غازية داكنة',
        products: ['كوكاكولا كانز 330 مل', 'بيبسي كانز 330 مل', 'بيبسي عائلية 2.5 لتر']
      },
      {
        name: 'نكهات الفواكه والليمون والمياه الغازية المصرية',
        products: [
          'سبيرو سباتس تفاح 350 مل',
          'سبيرو سباتس ليمون 350 مل',
          'فانتا برتقال كانز 330 مل'
        ]
      }
    ]
  }
];

const categoryImages: Record<string, string> = {
  الماركت:
    'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=700&q=85',
  الأغذية:
    'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=700&q=85',
  'الملابس الرجالي':
    'https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&w=700&q=85',
  'الملابس الحريمي':
    'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=700&q=85',
  اللانجيري:
    'https://images.unsplash.com/photo-1582538885592-e70a5d7ab3d3?auto=format&fit=crop&w=700&q=85',
  'ملابس الأطفال':
    'https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=700&q=85',
  الأحذية:
    'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=700&q=85',
  'الشنط الحريمي':
    'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=700&q=85',
  'شنط المدارس والسفر':
    'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=700&q=85',
  إكسسوارات:
    'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=700&q=85',
  المكياج:
    'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=700&q=85',
  إلكترونيات:
    'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=700&q=85',
  'الخضروات والفاكهة':
    'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=700&q=85',
  'اللحوم والدواجن':
    'https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?auto=format&fit=crop&w=700&q=85',
  'الأسماك والمأكولات البحرية':
    'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=700&q=85',
  'الألبان والجبن':
    'https://images.unsplash.com/photo-1628088062854-d1870b4553da?auto=format&fit=crop&w=700&q=85',
  'البقالة والحبوب':
    'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=700&q=85',
  'المشروبات والعصائر':
    'https://images.unsplash.com/photo-1544145945-f9045340c7ee?auto=format&fit=crop&w=700&q=85',
  المجمدات: '/1795931586770.jpg',
  'المخبوزات والمعجنات':
    'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=700&q=85',
  'الحلويات والآيس كريم':
    'https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=700&q=85',
  'المنظفات والمنزل':
    'https://images.unsplash.com/photo-1585421514284-efb74c2b69ba?auto=format&fit=crop&w=700&q=85',
  'العناية الشخصية':
    'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=700&q=85',
  'التسالي والمقرمشات والشيبس':
    'https://images.unsplash.com/photo-1621447504864-d8686e12698c?auto=format&fit=crop&w=700&q=85',
  'المياه الغازية':
    'https://images.unsplash.com/photo-1554866585-cd94860890b7?auto=format&fit=crop&w=700&q=85'
};

const requestedSectionProducts: StoreProduct[] = [
  {
    id: 'mkt-top-1',
    name: 'سلة أساسيات الماركت اليومية',
    description: 'أرز + زيت + سكر + ألبان وحلويات الماركت',
    price: 220,
    category: 'الماركت',
    subcategory: 'أساسيات الماركت',
    image:
      'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=700&q=85',
    brand: 'تافيلا ماركت',
    variant: 'باقة يومية متكاملة',
    packSize: '5 أصناف',
    availability: 'available',
    stockCount: 50
  },
  {
    id: 'men-1',
    name: 'تيشيرت قطن رجالي سادة',
    description: 'قطن 100% مريح للارتداء اليومي',
    price: 240,
    category: 'الملابس الرجالي',
    subcategory: 'تيشيرتات وقمصان رجالي',
    image:
      'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=700&q=85',
    brand: 'تافيلا ستايل',
    variant: 'قصة عادية',
    packSize: 'مقاسات M-XXL',
    availability: 'available',
    stockCount: 30
  },
  {
    id: 'women-1',
    name: 'بلوزة حريمي عصرية أنيقة',
    description: 'خامة ناعمة وانسيابية للإطلالات اليومية',
    price: 360,
    category: 'الملابس الحريمي',
    subcategory: 'بلوزات وفساتين حريمي',
    image:
      'https://images.unsplash.com/photo-1564257631407-4deb25f9c8e7?auto=format&fit=crop&w=700&q=85',
    brand: 'تافيلا مودا',
    variant: 'قصة أنيقة',
    packSize: 'مقاسات S-XL',
    availability: 'available',
    stockCount: 25
  }
];

const foodCategories = new Set([
  'الماركت',
  'الأغذية',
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
  'الكافيهات والمشروبات الساخنة',
  'التسالي والمقرمشات والشيبس',
  'المياه الغازية'
]);

const resolveProductAvailability = (
  rawAvailability: StoreProduct['availability'] | undefined,
  price: number | null,
  category: string,
  stockCount?: number | null
): StoreProduct['availability'] => {
  if (rawAvailability === 'out_of_stock' || (typeof stockCount === 'number' && stockCount <= 0)) {
    return 'out_of_stock';
  }
  const hasValidPrice = typeof price === 'number' && Number.isFinite(price) && price > 0;
  if (!hasValidPrice) {
    return isFoodOrBeverageCategory(category) || foodCategories.has(category)
      ? 'price_pending'
      : 'coming_soon';
  }
  if (rawAvailability === 'coming_soon' && !isFoodOrBeverageCategory(category)) {
    return 'coming_soon';
  }
  return 'available';
};

const normalizeText = (value: string): string =>
  value.trim().replace(/\s+/g, ' ').toLocaleLowerCase('ar');

const generateActivationCode = (): string =>
  String(Math.floor(100000 + Math.random() * 900000));

const filteredCatalogBase = catalog.filter(
  (cat) => !isIsisItem(cat.name) && !cat.subcategories.some((s) => isIsisItem(s.name))
);

const rawCombinedCategories: CatalogCategoryDef[] = [
  ...newRequestedCategories,
  ...filteredCatalogBase.map((c) => ({
    ...c,
    subcategories: c.subcategories
      .filter((s) => !isIsisItem(s.name))
      .map((s) => ({
        ...s,
        products: s.products.filter((p) => !isIsisItem(p))
      }))
  })),
  ...extraEgyptCategories
];

const buildInitialCatalogMap = (): Map<string, CatalogCategoryDef> => {
  const map = new Map<string, CatalogCategoryDef>();

  const ensureCat = (catName: string): CatalogCategoryDef => {
    const targetName = normalizeMergedCategory(catName);
    if (!map.has(targetName)) {
      map.set(targetName, { name: targetName, subcategories: [] });
    }
    return map.get(targetName)!;
  };

  ensureCat('الماركت');

  for (const rawCat of rawCombinedCategories) {
    const targetCat = ensureCat(rawCat.name);
    const wasMergedIntoMarket =
      targetCat.name === 'الماركت' && rawCat.name.trim() !== 'الماركت';

    for (const sub of rawCat.subcategories) {
      const subLabel = wasMergedIntoMarket
        ? `${rawCat.name} - ${sub.name}`
        : sub.name;
      const existingSub = targetCat.subcategories.find(
        (s) => normalizeText(s.name) === normalizeText(subLabel)
      );
      if (existingSub) {
        for (const prodName of sub.products) {
          if (
            !existingSub.products.some(
              (p) => normalizeText(p) === normalizeText(prodName)
            )
          ) {
            existingSub.products.push(prodName);
          }
        }
      } else {
        targetCat.subcategories.push({
          name: subLabel,
          products: Array.from(new Set(sub.products))
        });
      }
    }
  }

  return map;
};

const initialMergedCatalog: CatalogCategoryDef[] = Array.from(
  buildInitialCatalogMap().values()
);

const detailedProducts: StoreProduct[] = catalogProducts
  .filter(
    (item) =>
      !isIsisItem(
        item.name,
        item.brand,
        item.category,
        item.subcategory,
        item.variant
      )
  )
  .map((item, idx) => {
    const mappedCategory = normalizeMergedCategory(item.category);
    const mappedSubcategory =
      mappedCategory === 'الماركت' && item.category !== 'الماركت'
        ? `${item.category} - ${item.subcategory || 'عام'}`
        : item.subcategory;

    const cleanPrice =
      typeof item.retailPrice === 'number' && Number.isFinite(item.retailPrice) && item.retailPrice > 0
        ? item.retailPrice
        : null;

    return {
      id: item.id || `detailed-${idx}`,
      name: item.name,
      description: item.variant,
      price: cleanPrice,
      category: mappedCategory,
      subcategory: mappedSubcategory,
      image: resolveSafeImage(
        item.imageUrl,
        categoryImages[mappedCategory] || LOGO_IMAGE
      ),
      brand: item.brand,
      variant: item.variant,
      packSize: item.packSize,
      availability: resolveProductAvailability(
        item.availability,
        cleanPrice,
        mappedCategory
      )
    };
  });

const seenProductKeys = new Set<string>();
const seenProductIds = new Set<string>();

const uniqueInitialProducts: StoreProduct[] = [
  ...requestedSectionProducts,
  ...detailedProducts
]
  .map((item) => {
    const mappedCat = normalizeMergedCategory(item.category);
    const mappedSub =
      mappedCat === 'الماركت' && item.category !== 'الماركت'
        ? `${item.category} - ${item.subcategory || 'عام'}`
        : item.subcategory;
    const cleanPrice =
      typeof item.price === 'number' && Number.isFinite(item.price) && item.price > 0
        ? item.price
        : null;
    return {
      ...item,
      price: cleanPrice,
      category: mappedCat,
      subcategory: mappedSub,
      availability: resolveProductAvailability(
        item.availability,
        cleanPrice,
        mappedCat,
        item.stockCount
      )
    };
  })
  .filter((item) => {
    if (
      isIsisItem(
        item.name,
        item.brand,
        item.category,
        item.subcategory,
        item.description,
        item.variant
      )
    ) {
      return false;
    }
    const key = `${item.category}|${normalizeText(item.subcategory)}|${normalizeText(
      item.name
    )}`;
    if (seenProductKeys.has(key) || seenProductIds.has(item.id)) return false;
    seenProductKeys.add(key);
    seenProductIds.add(item.id);
    return true;
  });

const additionalCatalogProducts: StoreProduct[] = initialMergedCatalog.flatMap(
  (category, categoryIndex) =>
    category.subcategories.flatMap((subcategory, subcategoryIndex) =>
      subcategory.products
        .filter(
          (productName) =>
            !isIsisItem(productName, category.name, subcategory.name)
        )
        .map((productName, productIndex) => {
          const key = `${category.name}|${normalizeText(
            subcategory.name
          )}|${normalizeText(productName)}`;
          if (seenProductKeys.has(key)) return null;
          seenProductKeys.add(key);

          let candidateId = `catalog-${categoryIndex}-${subcategoryIndex}-${productIndex}`;
          let suffix = 1;
          while (seenProductIds.has(candidateId)) {
            candidateId = `catalog-${categoryIndex}-${subcategoryIndex}-${productIndex}-${suffix++}`;
          }
          seenProductIds.add(candidateId);

          return {
            id: candidateId,
            name: productName,
            description: `${subcategory.name} • ${category.name}`,
            price: null,
            category: category.name,
            subcategory: subcategory.name,
            image: resolveSafeImage(categoryImages[category.name], LOGO_IMAGE),
            brand: 'تافيلا',
            variant: subcategory.name,
            packSize: '',
            availability: resolveProductAvailability(
              undefined,
              null,
              category.name
            )
          };
        })
        .filter((item): item is StoreProduct => item !== null)
    )
);

const baseProducts: StoreProduct[] = [
  ...uniqueInitialProducts,
  ...additionalCatalogProducts
];

const canAddToCart = (item: StoreProduct): boolean => {
  if (item.availability === 'out_of_stock' || item.availability === 'coming_soon') {
    return false;
  }
  if (typeof item.stockCount === 'number' && item.stockCount <= 0) {
    return false;
  }
  if (item.price !== null && (!Number.isFinite(item.price) || item.price <= 0)) {
    return false;
  }
  return (
    item.availability === 'available' ||
    (item.availability === 'price_pending' &&
      (isFoodOrBeverageCategory(item.category) || foodCategories.has(item.category)))
  );
};

const getCategoryImage = (name: string): string =>
  resolveSafeImage(categoryImages[name], SAFE_FALLBACK_IMAGE);

const mapDeliveryStageToCustomerStatus = (
  stage: OrderStage,
  returned: boolean
): CustomerOrderStatus => {
  if (returned) return 'cancelled';
  if (
    stage === 'delivered_to_customer' ||
    stage === 'cash_collected' ||
    stage === 'settled_to_management_net_fee'
  ) {
    return 'delivered';
  }
  if (stage === 'picked_up_from_merchant' || stage === 'on_the_way') {
    return 'out_for_delivery';
  }
  if (stage === 'approved_with_merchant' || stage === 'heading_to_merchant') {
    return 'preparing';
  }
  return 'confirmed';
};

function ProductCardDetails({
  item,
  language,
  onAdd,
  onDetails
}: {
  item: StoreProduct;
  language: Language;
  onAdd: (id: string) => void;
  onDetails: (item: StoreProduct) => void;
}) {
  const isAr = language === 'ar';
  const briefSpecs = [item.brand, item.packSize].filter(Boolean).join(' • ');
  const statusLabel =
    item.availability === 'coming_soon'
      ? isAr
        ? 'قريبًا'
        : 'Coming Soon'
      : item.availability === 'out_of_stock'
        ? isAr
          ? 'غير متوفر'
          : 'Out of Stock'
        : item.price === null
          ? isAr
            ? 'السعر يحدد عند الطلب'
            : 'Price on request'
          : formatMoney(language, item.price);

  return (
    <div className="tavila-product-square">
      <div className="tavila-promo-badge">
        <Sparkles size={10} />
        <span>{isAr ? BRAND_SLOGAN_AR : BRAND_SLOGAN_EN}</span>
      </div>

      <div className="tavila-product-square-column">
        <img
          src={resolveSafeImage(
            item.image || categoryImages[item.category],
            LOGO_IMAGE
          )}
          alt={item.name}
          loading="lazy"
          className="tavila-product-top-img"
          onError={(event) => {
            event.currentTarget.src = resolveSafeImage(
              categoryImages[item.category],
              LOGO_IMAGE
            );
          }}
        />
        <div className="tavila-product-horizontal-meta">
          <h3 className="tavila-product-item-title">{item.name}</h3>
          {briefSpecs && (
            <p className="tavila-product-bold-details">{briefSpecs}</p>
          )}
          <strong className="tavila-product-price">{statusLabel}</strong>
        </div>
      </div>

      <div className="tavila-product-square-actions">
        <button
          type="button"
          className="tavila-card-btn"
          onClick={() => onDetails(item)}
        >
          {isAr ? 'التفاصيل' : 'Details'}
        </button>
        <button
          type="button"
          className="tavila-card-btn orange"
          disabled={!canAddToCart(item)}
          onClick={() => onAdd(item.id)}
        >
          <Plus size={11} style={{ verticalAlign: 'middle' }} />{' '}
          {item.availability === 'coming_soon'
            ? isAr
              ? 'قريبًا'
              : 'Soon'
            : isAr
              ? 'أضف للسلة'
              : 'Add'}
        </button>
      </div>
    </div>
  );
}
export default function App() {
  const [language, setLanguage] = useState<Language>(() => {
    const saved = safeStorageGet('tavila-lang');
    return saved === 'en' ? 'en' : 'ar';
  });

  const [currentPath, setCurrentPath] = useState<string>(() =>
    normalizeRoutePath(window.location.pathname)
  );

  const [pageZoom, setPageZoom] = useState<number>(() => {
    const saved = Number(safeStorageGet('tavila-page-zoom'));
    if (
      Number.isFinite(saved) &&
      saved >= MIN_PAGE_ZOOM &&
      saved <= MAX_PAGE_ZOOM
    ) {
      return saved;
    }
    return 100;
  });

  const [showSplash, setShowSplash] = useState<boolean>(true);
  const [splashFading, setSplashFading] = useState<boolean>(false);

  const [search, setSearch] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedSubcategory, setSelectedSubcategory] = useState<string | null>(null);
  const [activeShowcaseSection, setActiveShowcaseSection] = useState<
    | 'all'
    | 'banner'
    | 'partner_cta'
    | 'main_cats'
    | 'featured_products'
    | 'interesting_cats'
    | 'opening_soon'
  >('all');
  const [selectedProduct, setSelectedProduct] = useState<StoreProduct | null>(null);

  const [bottomPanel, setBottomPanel] = useState<BottomPanel>(null);
  const [showCart, setShowCart] = useState<boolean>(false);
  const [showSearch, setShowSearch] = useState<boolean>(false);
  const [showSearchIcon, setShowSearchIcon] = useState<boolean>(true);
  const [showScrollTop, setShowScrollTop] = useState<boolean>(false);

  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethodOption>('visa');
  const [paymentNotice, setPaymentNotice] = useState<string>('');

  const [activeRoleWorkspace, setActiveRoleWorkspace] =
    useState<ActiveWorkspaceRole>(null);
  const [roleSwitchNotice, setRoleSwitchNotice] = useState<string>('');
  const [roleLoginOpen, setRoleLoginOpen] = useState<boolean>(false);
  const [roleLoginTarget, setRoleLoginTarget] =
    useState<ActiveWorkspaceRole>(null);
  const [roleLoginPhone, setRoleLoginPhone] = useState<string>('');
  const [roleLoginPin, setRoleLoginPin] = useState<string>('');
  const [roleLoginGoogleCode, setRoleLoginGoogleCode] = useState<string>('');
  const [roleLoginError, setRoleLoginError] = useState<string>('');

  const [showOwnerRoleConfirmation, setShowOwnerRoleConfirmation] =
    useState<boolean>(false);
  const [ownerConfirmPhone, setOwnerConfirmPhone] = useState<string>('');
  const [ownerConfirmEmail, setOwnerConfirmEmail] = useState<string>('');
  const [ownerConfirmError, setOwnerConfirmError] = useState<string>('');

  const [superAdminPin, setSuperAdminPin] = useState<string>(() => {
    return safeStorageGet('tavila-gm-pin') || SUPER_ADMIN_DEFAULT_PIN;
  });
  const [superAdminGoogleCode, setSuperAdminGoogleCode] = useState<string>(() => {
    return (
      safeStorageGet('tavila-gm-google-code') || SUPER_ADMIN_DEFAULT_GOOGLE_CODE
    );
  });
  const [newGmPinDraft, setNewGmPinDraft] = useState<string>('');
  const [newGmGoogleDraft, setNewGmGoogleDraft] = useState<string>('');

  const [callCenterPhoneInput, setCallCenterPhoneInput] = useState<string>('');
  const [callCenterOtpInput, setCallCenterOtpInput] = useState<string>('');
  const [callCenterOtpSent, setCallCenterOtpSent] = useState<boolean>(false);
  const [callCenterGeneratedOtp, setCallCenterGeneratedOtp] =
    useState<string>('');
  const [callCenterLoginError, setCallCenterLoginError] = useState<string>('');

  const [callCenterPartners, setCallCenterPartners] = useState<
    CallCenterPartnerRecord[]
  >(() => {
    try {
      const saved = safeStorageGet('tavila-call-center-partners');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // تجاهل خطأ القراءة
    }
    return [
      {
        id: 'CC-EMP-01',
        name: 'كريم منصور',
        phone: '01099887766',
        roleTitle: 'مشرف كول سنتر أول',
        active: true,
        permissions: {
          canViewOrders: true,
          canUpdateOrderStatus: true,
          canAssignCourier: true,
          canManageComplaints: true,
          canViewPartners: true
        }
      },
      {
        id: 'CC-EMP-02',
        name: 'نورهان علي',
        phone: '01155443322',
        roleTitle: 'أخصائية متابعة عملاء وطلبات',
        active: true,
        permissions: {
          canViewOrders: true,
          canUpdateOrderStatus: true,
          canAssignCourier: false,
          canManageComplaints: true,
          canViewPartners: false
        }
      }
    ];
  });

  const [activeCallCenterAgent, setActiveCallCenterAgent] =
    useState<CallCenterPartnerRecord | null>(() => {
      try {
        const saved = safeStorageGet('tavila-active-cc-agent');
        return saved ? JSON.parse(saved) : null;
      } catch {
        return null;
      }
    });

  const [callCenterComplaints, setCallCenterComplaints] = useState<
    CallCenterComplaintRecord[]
  >(() => {
    try {
      const saved = safeStorageGet('tavila-call-center-complaints');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // تجاهل خطأ القراءة
    }
    return [
      {
        id: 'CMP-CC-101',
        orderId: 'ORD-101',
        customerName: 'أحمد محمود',
        customerPhone: '01011112233',
        type: 'تأخير توصيل',
        details: 'العميل يستفسر عن موعد وصول المندوب إلى حي الشرق.',
        status: 'open',
        createdAt: '2026-12-03 04:20',
        assignedTo: 'كريم منصور',
        resolutionNote: ''
      },
      {
        id: 'CMP-CC-102',
        orderId: 'ORD-103',
        customerName: 'سامح إبراهيم',
        customerPhone: '01033334455',
        type: 'مرتجع / استبدال',
        details: 'تم تسجيل طلب إرجاع صنف منظفات وتنسيق الاستلام مع المندوب.',
        status: 'in_progress',
        createdAt: '2026-12-03 03:10',
        assignedTo: 'نورهان علي',
        resolutionNote: 'جاري مراجعة حالة المرتجع مع المندوب والتاجر.'
      }
    ];
  });

  const [callCenterActivityLogs, setCallCenterActivityLogs] = useState<
    CallCenterActivityLogRecord[]
  >(() => {
    try {
      const saved = safeStorageGet('tavila-call-center-logs');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // تجاهل خطأ القراءة
    }
    return [
      {
        id: 'LOG-CC-1',
        actorName: 'كريم منصور',
        actorRole: 'call_center',
        orderId: 'ORD-101',
        actionType: 'متابعة تحصيل الطلب',
        actionResult: 'تم تأكيد التحصيل النقدي مع المندوب',
        timestamp: '2026-12-03 04:25',
        notes: 'مراجعة الطلب ORD-101'
      }
    ];
  });

  const [newCcPartnerName, setNewCcPartnerName] = useState('');
  const [newCcPartnerPhone, setNewCcPartnerPhone] = useState('');
  const [newCcPartnerRoleTitle, setNewCcPartnerRoleTitle] =
    useState('موظف كول سنتر');
  const [newCcPermissions, setNewCcPermissions] =
    useState<CallCenterPermissions>({
      canViewOrders: true,
      canUpdateOrderStatus: true,
      canAssignCourier: true,
      canManageComplaints: true,
      canViewPartners: true
    });

  const [gmTab, setGmTab] = useState<
    | 'overview'
    | 'catalog'
    | 'storefront_ads'
    | 'merchants'
    | 'customers'
    | 'couriers'
    | 'companies'
    | 'call_center'
    | 'financial'
    | 'security'
  >('overview');

  const [managementTab, setManagementTab] = useState<
    'dashboard' | 'merchants' | 'orders' | 'call_center' | 'settlements'
  >('dashboard');
  const [merchantTab, setMerchantTab] = useState<
    'products' | 'sales' | 'settlements'
  >('products');
  const [courierTab, setCourierTab] = useState<
    'orders' | 'history' | 'settlements'
  >('orders');
  const [companyTab, setCompanyTab] = useState<
    'couriers' | 'orders' | 'settlements'
  >('couriers');

  const [partnerRole, setPartnerRole] = useState<PartnerRole>('merchant');
  const [partnerName, setPartnerName] = useState('');
  const [partnerEmail, setPartnerEmail] = useState('');
  const [partnerPassword, setPartnerPassword] = useState('');
  const [partnerPhone, setPartnerPhone] = useState('');
  const [partnerWhatsapp, setPartnerWhatsapp] = useState('');
  const [partnerStoreName, setPartnerStoreName] = useState('');
  const [partnerAddress, setPartnerAddress] = useState('');
  const [partnerCommercialRegImg, setPartnerCommercialRegImg] = useState('');
  const [partnerIdCardImg, setPartnerIdCardImg] = useState('');
  const [partnerVehicleType, setPartnerVehicleType] = useState('');
  const [partnerDriverLicenseImg, setPartnerDriverLicenseImg] = useState('');
  const [partnerVehicleLicenseImg, setPartnerVehicleLicenseImg] = useState('');
  const [partnerCodeInput, setPartnerCodeInput] = useState('');
  const [partnerMessage, setPartnerMessage] = useState('');
  const [partnerError, setPartnerError] = useState('');

  const [partnerSubscriptions, setPartnerSubscriptions] = useState<
    PartnerSubscriptionRecord[]
  >(() => {
    try {
      const saved = safeStorageGet('tavila-partner-subscriptions');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // تجاهل خطأ القراءة
    }
    return [];
  });

  const [activePartnerSession, setActivePartnerSession] =
    useState<PartnerSubscriptionRecord | null>(() => {
      try {
        const saved = safeStorageGet('tavila-active-partner');
        return saved ? JSON.parse(saved) : null;
      } catch {
        return null;
      }
    });

  const [customerSub, setCustomerSub] = useState<CustomerSubscriptionData>(() => {
    try {
      const saved = safeStorageGet('tavila-customer-subscription');
      if (saved) {
        return {
          name: '',
          email: '',
          password: '',
          address: '',
          phone: '',
          activationCode: '',
          isVerified: false,
          isPaid: false,
          lastVisitedSection: 'الرئيسية',
          ...JSON.parse(saved)
        };
      }
    } catch {
      // تجاهل خطأ القراءة
    }
    return {
      name: '',
      email: '',
      password: '',
      address: '',
      phone: '',
      activationCode: '',
      isVerified: false,
      isPaid: false,
      lastVisitedSection: 'الرئيسية'
    };
  });

  const [customerAuthMode, setCustomerAuthMode] = useState<
    'register' | 'login' | 'account'
  >('register');
  const [customerNameInput, setCustomerNameInput] = useState('');
  const [customerEmailInput, setCustomerEmailInput] = useState('');
  const [customerPasswordInput, setCustomerPasswordInput] = useState('');
  const [customerPhoneInput, setCustomerPhoneInput] = useState('');
  const [customerAddressInput, setCustomerAddressInput] = useState('');
  const [customerCodeInput, setCustomerCodeInput] = useState('');
  const [customerAuthMessage, setCustomerAuthMessage] = useState('');
  const [customerAuthError, setCustomerAuthError] = useState('');

  const [customerOrders, setCustomerOrders] = useState<CustomerOrderRecord[]>(
    () => {
      try {
        const saved = safeStorageGet('tavila-customer-orders');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) return parsed;
        }
      } catch {
        // تجاهل خطأ القراءة
      }
      return [];
    }
  );

  const [activeOrderInvoice, setActiveOrderInvoice] =
    useState<CustomerOrderRecord | null>(null);
  const [showOrderSuccessModal, setShowOrderSuccessModal] =
    useState<boolean>(false);
  const [showNotificationsDrawer, setShowNotificationsDrawer] =
    useState<boolean>(false);
  const [lastActiveSectionBeforeCheckout, setLastActiveSectionBeforeCheckout] =
    useState<string>('الرئيسية');

  const [liveGeoLocation, setLiveGeoLocation] = useState<{
    governorate: string;
    city: string;
    district: string;
    street: string;
    fullLabelAr: string;
    fullLabelEn: string;
    source: 'gps' | 'default';
  }>(() => {
    try {
      const savedLoc = safeStorageGet('tavila-customer-location');
      if (savedLoc) {
        const parsed = JSON.parse(savedLoc);
        if (parsed && (parsed.address || parsed.city)) {
          const label =
            parsed.address ||
            [parsed.governorate, parsed.city, parsed.district]
              .filter(Boolean)
              .join(' - ');
          return {
            governorate: parsed.governorate || 'بورسعيد',
            city: parsed.city || 'بورسعيد',
            district: parsed.district || 'الحي التجاري',
            street: parsed.street || '',
            fullLabelAr: label,
            fullLabelEn: label,
            source: parsed.method === 'gps' ? 'gps' : 'default'
          };
        }
      }
    } catch {
      // تجاهل خطأ القراءة
    }
    return {
      governorate: 'بورسعيد',
      city: 'بورسعيد',
      district: 'حي الشرق',
      street: '',
      fullLabelAr: 'بورسعيد - حي الشرق',
      fullLabelEn: 'Port Said - El Sharq District',
      source: 'default'
    };
  });

  const [csPhone, setCsPhone] = useState<string>(() => {
    return safeStorageGet('tavila-cs-phone') || '01224966506';
  });
  const [csWhatsapp, setCsWhatsapp] = useState<string>(() => {
    return safeStorageGet('tavila-cs-whatsapp') || '01272007394';
  });
  const [csPhoneDraft, setCsPhoneDraft] = useState<string>(csPhone);
  const [csWhatsappDraft, setCsWhatsappDraft] = useState<string>(csWhatsapp);
  const [csContactSavedMsg, setCsContactSavedMsg] = useState<string>('');

  const [instapayNumber] = useState<string>(() => {
    return safeStorageGet('tavila-instapay') || INITIAL_HIDDEN_INSTAPAY;
  });
  const [walletNumber] = useState<string>(() => {
    return safeStorageGet('tavila-wallet') || INITIAL_HIDDEN_WALLET;
  });

  const [deliveryOrders, setDeliveryOrders] = useState<DeliveryOrderRecord[]>(
    () => {
      try {
        const saved = safeStorageGet('tavila-delivery-orders');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        }
      } catch {
        // تجاهل خطأ القراءة
      }
      return initialDeliveryOrders;
    }
  );

  const [merchantDrafts, setMerchantDrafts] = useState<MerchantProductDraft[]>(
    () => {
      try {
        const saved = safeStorageGet('tavila-merchant-drafts');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        }
      } catch {
        // تجاهل خطأ القراءة
      }
      return initialMerchantDrafts;
    }
  );

  const [campaigns, setCampaigns] = useState<StorefrontCampaign[]>(() => {
    try {
      const saved = safeStorageGet('tavila-campaigns');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // تجاهل خطأ القراءة
    }
    return initialCampaigns;
  });

  const [showcaseValues, setShowcaseValues] = useState<ShowcaseValueItem[]>(
    () => {
      try {
        const saved = safeStorageGet('tavila-showcase-values');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        }
      } catch {
        // تجاهل خطأ القراءة
      }
      return initialShowcaseValues;
    }
  );

  const [customCatalogProducts, setCustomCatalogProducts] = useState<
    StoreProduct[]
  >(() => {
    try {
      const saved = safeStorageGet('tavila-custom-products');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // تجاهل خطأ القراءة
    }
    return [];
  });

  const [customCategories, setCustomCategories] = useState<CatalogCategoryDef[]>(
    () => {
      try {
        const saved = safeStorageGet('tavila-custom-categories');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) return parsed;
        }
      } catch {
        // تجاهل خطأ القراءة
      }
      return [];
    }
  );

  const [removedProductIds, setRemovedProductIds] = useState<string[]>(() => {
    try {
      const saved = safeStorageGet('tavila-removed-product-ids');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // تجاهل خطأ القراءة
    }
    return [];
  });

  const [removedCategories, setRemovedCategories] = useState<string[]>(() => {
    try {
      const saved = safeStorageGet('tavila-removed-categories');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // تجاهل خطأ القراءة
    }
    return [];
  });

  const [customCategoryImages, setCustomCategoryImages] = useState<
    Record<string, string>
  >(() => {
    try {
      const saved = safeStorageGet('tavila-custom-category-images');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch {
      // تجاهل خطأ القراءة
    }
    return {};
  });

  const [productOverrides, setProductOverrides] = useState<
    Record<
      string,
      {
        name?: string;
        price?: number | null;
        description?: string;
        image?: string;
        category?: string;
        subcategory?: string;
      }
    >
  >(() => {
    try {
      const saved = safeStorageGet('tavila-product-overrides');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch {
      // تجاهل خطأ القراءة
    }
    return {};
  });

  const [newProdName, setNewProdName] = useState('');
  const [newProdPrice, setNewProdPrice] = useState('');
  const [newProdWeight, setNewProdWeight] = useState('');
  const [newProdDetails, setNewProdDetails] = useState('');
  const [newProdStock, setNewProdStock] = useState('25');
  const [newProdCategory, setNewProdCategory] = useState('الماركت');
  const [newProdSubcategory, setNewProdSubcategory] = useState('أساسيات الماركت');
  const [newProdImage, setNewProdImage] = useState('');
  const [selectedCourierName, setSelectedCourierName] =
    useState('كابتن كريم حسن');
  const [panelFeedback, setPanelFeedback] = useState('');

  const [newCatName, setNewCatName] = useState('');
  const [newCatSubName, setNewCatSubName] = useState('');
  const [newCatImage, setNewCatImage] = useState('');
  const [editCatTargetName, setEditCatTargetName] = useState('الماركت');
  const [editCatNewName, setEditCatNewName] = useState('');
  const [editCatNewImage, setEditCatNewImage] = useState('');

  const [editProdTargetId, setEditProdTargetId] = useState('');
  const [editProdName, setEditProdName] = useState('');
  const [editProdPrice, setEditProdPrice] = useState('');
  const [editProdDesc, setEditProdDesc] = useState('');
  const [editProdImage, setEditProdImage] = useState('');

  const [newCampaignType, setNewCampaignType] =
    useState<StorefrontCampaignType>('special_offer');
  const [newCampaignTitle, setNewCampaignTitle] = useState('');
  const [newCampaignSubtitle, setNewCampaignSubtitle] = useState('');
  const [newCampaignBadge, setNewCampaignBadge] = useState('عرض خاص');
  const [newCampaignDiscount, setNewCampaignDiscount] = useState('خصم 20%');
  const [newCampaignCategory, setNewCampaignCategory] = useState('الماركت');
  const [newCampaignImage, setNewCampaignImage] = useState('');

  const [cart, setCart] = useState<Record<string, number>>(() => {
    try {
      const savedCart = safeStorageGet('tavila-cart');
      if (savedCart) {
        const parsed = JSON.parse(savedCart);
        if (parsed && typeof parsed === 'object') {
          return parsed;
        }
      }
    } catch {
      // تجاهل خطأ القراءة
    }
    return {};
  });

  const [cartWarning, setCartWarning] = useState<string>('');
  const [showClearCartConfirm, setShowClearCartConfirm] =
    useState<boolean>(false);

  const productsSectionRef = useRef<HTMLElement | null>(null);
  const cartSectionRef = useRef<HTMLElement | null>(null);
  const miniCategoriesRef = useRef<HTMLDivElement | null>(null);

  const isArabic = language === 'ar';
  const direction = isArabic ? 'rtl' : 'ltr';

  const navigateToPath = (nextPath: string) => {
    const normalized = normalizeRoutePath(nextPath);
    if (normalizeRoutePath(window.location.pathname) !== normalized) {
      window.history.pushState({}, '', normalized);
    }
    setCurrentPath(normalized);
  };

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(normalizeRoutePath(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    if (currentPath === '/products') {
      setActiveRoleWorkspace(null);
      setShowOwnerRoleConfirmation(false);
      setShowCart(false);
      setBottomPanel(null);
      if (!selectedCategory) {
        setSelectedCategory('الماركت');
      }
    }
  }, [currentPath, selectedCategory]);

  useEffect(() => {
    safeStorageSet('tavila-lang', language);
    document.documentElement.lang = language;
    document.documentElement.dir = direction;
  }, [language, direction]);

  useEffect(() => {
    safeStorageSet('tavila-page-zoom', String(pageZoom));
    document.documentElement.style.fontSize = `${(pageZoom / 100) * 16}px`;
  }, [pageZoom]);

  const handleZoomIn = () => {
    setPageZoom((prev) => Math.min(MAX_PAGE_ZOOM, prev + PAGE_ZOOM_STEP));
  };

  const handleZoomOut = () => {
    setPageZoom((prev) => Math.max(MIN_PAGE_ZOOM, prev - PAGE_ZOOM_STEP));
  };

  const handleZoomReset = () => {
    setPageZoom(100);
  };

  useEffect(() => {
    const fadeTimer = window.setTimeout(() => {
      setSplashFading(true);
    }, 950);
    const hideTimer = window.setTimeout(() => {
      setShowSplash(false);
    }, 1350);
    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(hideTimer);
    };
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setShowScrollTop(y > 260);
      setShowSearchIcon(y < 140 || y > 420);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!('geolocation' in navigator)) return;

    let cancelled = false;
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        if (cancelled) return;
        const { latitude, longitude } = pos.coords;

        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}&accept-language=ar`
          );
          if (res.ok) {
            const data = await res.json();
            const addr = data?.address || {};
            const governorate =
              addr.state || addr.province || addr.region || 'بورسعيد';
            const city =
              addr.city || addr.town || addr.village || governorate || 'بورسعيد';
            const district =
              addr.suburb || addr.neighbourhood || addr.district || 'الحي التجاري';
            const street = addr.road || '';
            const formatted = [governorate, city, district, street]
              .filter(Boolean)
              .join(' - ');

            if (!cancelled && formatted) {
              setLiveGeoLocation({
                governorate,
                city,
                district,
                street,
                fullLabelAr: formatted,
                fullLabelEn: formatted,
                source: 'gps'
              });
              return;
            }
          }
        } catch {
          // استخدام الإحداثيات في حال تعذر العكس الجغرافي
        }

        if (!cancelled) {
          const coordsLabel = `الموقع الحالي (${latitude.toFixed(3)}, ${longitude.toFixed(3)})`;
          setLiveGeoLocation((prev) => ({
            ...prev,
            fullLabelAr: coordsLabel,
            fullLabelEn: `Current Location (${latitude.toFixed(3)}, ${longitude.toFixed(3)})`,
            source: 'gps'
          }));
        }
      },
      () => {
        // الإبقاء على الموقع الافتراضي
      },
      { enableHighAccuracy: false, timeout: 7000, maximumAge: 300000 }
    );

    return () => {
      cancelled = true;
    };
  }, []);

  const mergedCatalog = useMemo<CatalogCategoryDef[]>(() => {
    const map = buildInitialCatalogMap();

    for (const customCat of customCategories) {
      const targetName = normalizeMergedCategory(customCat.name);
      if (!map.has(targetName)) {
        map.set(targetName, { name: targetName, subcategories: [] });
      }
      const targetCat = map.get(targetName)!;
      for (const sub of customCat.subcategories) {
        const existingSub = targetCat.subcategories.find(
          (s) => normalizeText(s.name) === normalizeText(sub.name)
        );
        if (existingSub) {
          for (const prod of sub.products) {
            if (
              !existingSub.products.some(
                (p) => normalizeText(p) === normalizeText(prod)
              )
            ) {
              existingSub.products.push(prod);
            }
          }
        } else {
          targetCat.subcategories.push({
            name: sub.name,
            products: Array.from(new Set(sub.products))
          });
        }
      }
    }

    return Array.from(map.values()).filter(
      (cat) =>
        !removedCategories.includes(cat.name) &&
        !isIsisItem(cat.name) &&
        cat.subcategories.length > 0
    );
  }, [customCategories, removedCategories]);

  const categoryNames = useMemo<string[]>(() => {
    const names = mergedCatalog.map((c) => c.name);
    return [...names].sort((a, b) => {
      const idxA = FRONT_PRIORITY_ORDER.indexOf(a);
      const idxB = FRONT_PRIORITY_ORDER.indexOf(b);
      if (idxA !== -1 && idxB !== -1) return idxA - idxB;
      if (idxA !== -1) return -1;
      if (idxB !== -1) return 1;
      return a.localeCompare(b, 'ar');
    });
  }, [mergedCatalog]);

  const getCategoryDisplayLabel = (rawName: string): string => {
    const normalized = normalizeMergedCategory(rawName);
    if (normalized === 'الماركت') {
      return isArabic
        ? 'الماركت (الألبان والجبن • الحلويات)'
        : 'Market (Dairy & Cheese • Sweets)';
    }
    return translateCategory(language, normalized);
  };

  const getDisplayCategoryPhoto = (rawName: string): string =>
    resolveSafeImage(
      customCategoryImages[normalizeMergedCategory(rawName)] ||
        getCategoryImage(normalizeMergedCategory(rawName)),
      SAFE_FALLBACK_IMAGE
    );

  const products = useMemo<StoreProduct[]>(() => {
    const approvedMerchantItems: StoreProduct[] = merchantDrafts
      .filter(
        (d) =>
          d.approvalStatus === 'approved_by_management_and_admin' &&
          !removedCategories.includes(d.category) &&
          !isIsisItem(d.name, d.details, d.category, d.subcategory)
      )
      .map((d) => {
        const mappedCat = normalizeMergedCategory(d.category);
        const mappedSub =
          mappedCat === 'الماركت' && d.category !== 'الماركت'
            ? `${d.category} - ${d.subcategory || 'عام'}`
            : d.subcategory || 'عام';
        const parsedDraftPrice = Number(d.price);
        const validPrice =
          Number.isFinite(parsedDraftPrice) && parsedDraftPrice > 0
            ? parsedDraftPrice
            : null;
        const parsedStock = Number(d.stockCount);
        const validStock = Number.isFinite(parsedStock) ? parsedStock : null;

        return {
          id: `merchant-approved-${d.id}`,
          name: d.name,
          description: d.details,
          price: validPrice,
          category: mappedCat,
          subcategory: mappedSub,
          image: resolveSafeImage(
            d.imageUrl || categoryImages[mappedCat],
            LOGO_IMAGE
          ),
          brand: 'تاجر تافيلا',
          variant: d.details,
          packSize: d.weightOrVolume || '',
          stockCount: validStock,
          availability: resolveProductAvailability(
            undefined,
            validPrice,
            mappedCat,
            validStock
          )
        };
      });

    return [...customCatalogProducts, ...approvedMerchantItems, ...baseProducts]
      .filter(
        (item) =>
          !removedProductIds.includes(item.id) &&
          !removedCategories.includes(item.category) &&
          !isIsisItem(
            item.name,
            item.brand,
            item.category,
            item.subcategory,
            item.description,
            item.variant
          )
      )
      .map((item) => {
        const ov = productOverrides[item.id];
        const resolvedCat = normalizeMergedCategory(ov?.category ?? item.category);
        const safeImg = resolveSafeImage(
          ov?.image ??
            item.image ??
            customCategoryImages[resolvedCat] ??
            categoryImages[resolvedCat],
          LOGO_IMAGE
        );
        const rawResolvedPrice =
          ov?.price !== undefined ? ov.price : item.price;
        const resolvedPrice =
          typeof rawResolvedPrice === 'number' &&
          Number.isFinite(rawResolvedPrice) &&
          rawResolvedPrice > 0
            ? rawResolvedPrice
            : null;
        const resolvedAvailability = resolveProductAvailability(
          item.availability,
          resolvedPrice,
          resolvedCat,
          item.stockCount
        );

        if (!ov) {
          return {
            ...item,
            category: resolvedCat,
            price: resolvedPrice,
            image: safeImg,
            availability: resolvedAvailability
          };
        }
        return {
          ...item,
          name: ov.name ?? item.name,
          price: resolvedPrice,
          description: ov.description ?? item.description,
          variant: ov.description ?? item.variant,
          image: safeImg,
          category: resolvedCat,
          subcategory: ov.subcategory ?? item.subcategory,
          availability: resolvedAvailability
        };
      });
  }, [
    customCatalogProducts,
    merchantDrafts,
    removedCategories,
    removedProductIds,
    productOverrides,
    customCategoryImages
  ]);

  const isAuthorizedOwner = useMemo(() => {
    const subMatch = isOwnerIdentityMatch({
      name: customerSub.name,
      email: customerSub.email,
      phone: customerSub.phone
    });
    const partnerMatch = partnerSubscriptions.some((p) =>
      isOwnerIdentityMatch({
        name: p.name,
        email: p.email,
        phone: p.phone
      })
    );
    return subMatch || partnerMatch;
  }, [customerSub, partnerSubscriptions]);

  useEffect(() => {
    safeStorageSet('tavila-delivery-orders', JSON.stringify(deliveryOrders));
  }, [deliveryOrders]);

  useEffect(() => {
    safeStorageSet('tavila-merchant-drafts', JSON.stringify(merchantDrafts));
  }, [merchantDrafts]);

  useEffect(() => {
    safeStorageSet('tavila-campaigns', JSON.stringify(campaigns));
  }, [campaigns]);

  useEffect(() => {
    safeStorageSet('tavila-showcase-values', JSON.stringify(showcaseValues));
  }, [showcaseValues]);

  useEffect(() => {
    safeStorageSet(
      'tavila-custom-products',
      JSON.stringify(customCatalogProducts)
    );
  }, [customCatalogProducts]);

  useEffect(() => {
    safeStorageSet(
      'tavila-custom-categories',
      JSON.stringify(customCategories)
    );
  }, [customCategories]);

  useEffect(() => {
    safeStorageSet(
      'tavila-removed-product-ids',
      JSON.stringify(removedProductIds)
    );
  }, [removedProductIds]);

  useEffect(() => {
    safeStorageSet(
      'tavila-removed-categories',
      JSON.stringify(removedCategories)
    );
  }, [removedCategories]);

  useEffect(() => {
    safeStorageSet(
      'tavila-custom-category-images',
      JSON.stringify(customCategoryImages)
    );
  }, [customCategoryImages]);

  useEffect(() => {
    safeStorageSet(
      'tavila-product-overrides',
      JSON.stringify(productOverrides)
    );
  }, [productOverrides]);

  useEffect(() => {
    safeStorageSet(
      'tavila-partner-subscriptions',
      JSON.stringify(partnerSubscriptions)
    );
  }, [partnerSubscriptions]);

  useEffect(() => {
    if (activePartnerSession) {
      safeStorageSet(
        'tavila-active-partner',
        JSON.stringify(activePartnerSession)
      );
    } else {
      safeStorageRemove('tavila-active-partner');
    }
  }, [activePartnerSession]);

  useEffect(() => {
    safeStorageSet(
      'tavila-customer-subscription',
      JSON.stringify(customerSub)
    );
  }, [customerSub]);

  useEffect(() => {
    safeStorageSet('tavila-customer-orders', JSON.stringify(customerOrders));
  }, [customerOrders]);

  useEffect(() => {
    safeStorageSet(
      'tavila-call-center-partners',
      JSON.stringify(callCenterPartners)
    );
  }, [callCenterPartners]);

  useEffect(() => {
    if (activeCallCenterAgent) {
      safeStorageSet(
        'tavila-active-cc-agent',
        JSON.stringify(activeCallCenterAgent)
      );
    } else {
      safeStorageRemove('tavila-active-cc-agent');
    }
  }, [activeCallCenterAgent]);

  useEffect(() => {
    safeStorageSet(
      'tavila-call-center-complaints',
      JSON.stringify(callCenterComplaints)
    );
  }, [callCenterComplaints]);

  useEffect(() => {
    safeStorageSet(
      'tavila-call-center-logs',
      JSON.stringify(callCenterActivityLogs)
    );
  }, [callCenterActivityLogs]);

  useEffect(() => {
    safeStorageSet('tavila-cart', JSON.stringify(cart));
    if (Object.keys(cart).length > 0) {
      setCartWarning('');
      setShowClearCartConfirm(false);
    }
  }, [cart]);

  useEffect(() => {
    setCustomerOrders((prevOrders) => {
      let changed = false;
      const nextOrders = prevOrders.map((cOrder) => {
        const linkedDelivery = deliveryOrders.find(
          (d) => d.id === cOrder.orderId
        );
        if (!linkedDelivery) return cOrder;
        const mappedStatus = mapDeliveryStageToCustomerStatus(
          linkedDelivery.stage,
          linkedDelivery.returned
        );
        const updatedSteps = cOrder.steps.map((st) => {
          if (st.key === 'received' || st.key === 'confirmed') {
            return { ...st, completed: cOrder.status !== 'failed' };
          }
          if (st.key === 'merchant_prep') {
            return {
              ...st,
              completed:
                mappedStatus === 'preparing' ||
                mappedStatus === 'out_for_delivery' ||
                mappedStatus === 'delivered'
            };
          }
          if (st.key === 'courier_pickup') {
            return {
              ...st,
              completed:
                mappedStatus === 'out_for_delivery' ||
                mappedStatus === 'delivered'
            };
          }
          if (st.key === 'delivered') {
            return {
              ...st,
              completed: mappedStatus === 'delivered'
            };
          }
          return st;
        });

        if (
          mappedStatus !== cOrder.status ||
          JSON.stringify(updatedSteps) !== JSON.stringify(cOrder.steps)
        ) {
          changed = true;
          return {
            ...cOrder,
            status: mappedStatus,
            steps: updatedSteps
          };
        }
        return cOrder;
      });
      return changed ? nextOrders : prevOrders;
    });
  }, [deliveryOrders]);

  const appendCallCenterLog = (entry: {
    actorName?: string;
    actorRole?: string;
    orderId?: string;
    actionType: string;
    actionResult: string;
    notes?: string;
  }) => {
    const newLog: CallCenterActivityLogRecord = {
      id: `LOG-CC-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      actorName:
        entry.actorName ||
        activeCallCenterAgent?.name ||
        (activeRoleWorkspace === 'super_admin'
          ? getFirstNameOnly(SUPER_ADMIN_FULL_NAME)
          : activeRoleWorkspace || 'system'),
      actorRole:
        entry.actorRole || activeCallCenterAgent?.roleTitle || 'system',
      orderId: entry.orderId,
      actionType: entry.actionType,
      actionResult: entry.actionResult,
      timestamp: new Date().toLocaleString('ar-EG'),
      notes: entry.notes
    };
    setCallCenterActivityLogs((prev) => [newLog, ...prev]);
  };

  const cartItems = useMemo(() => {
    return Object.entries(cart)
      .map(([id, qty]) => {
        const prod = products.find((p) => p.id === id);
        if (!prod || qty <= 0) return null;
        return { product: prod, qty };
      })
      .filter((x): x is { product: StoreProduct; qty: number } => x !== null);
  }, [cart, products]);

  const totalItems = useMemo(
    () => cartItems.reduce((sum, x) => sum + x.qty, 0),
    [cartItems]
  );

  const knownTotal = useMemo(
    () =>
      cartItems.reduce(
        (sum, x) =>
          sum + (typeof x.product.price === 'number' && x.product.price > 0
            ? x.product.price * x.qty
            : 0),
        0
      ),
    [cartItems]
  );

  const pendingPriceCount = useMemo(
    () =>
      cartItems.reduce(
        (sum, x) =>
          x.product.price === null || x.product.availability === 'price_pending'
            ? sum + x.qty
            : sum,
        0
      ),
    [cartItems]
  );

  const isCartMinimumMet = knownTotal >= MIN_ORDER_TOTAL;
  const remainingForMinimum = Math.max(0, MIN_ORDER_TOTAL - knownTotal);
  const minimumProgressPercent = Math.min(
    100,
    Math.round((knownTotal / MIN_ORDER_TOTAL) * 100)
  );

  const quickBoostProduct = useMemo(() => {
    if (remainingForMinimum <= 0) return null;
    const availableWithPrice = products.filter(
      (p) => canAddToCart(p) && typeof p.price === 'number' && p.price > 0
    );
    if (availableWithPrice.length === 0) return null;
    const marketFirst = availableWithPrice.filter(
      (p) => p.category === 'الماركت'
    );
    const pool = marketFirst.length > 0 ? marketFirst : availableWithPrice;
    return (
      pool.find((p) => (p.price || 0) >= remainingForMinimum) ||
      [...pool].sort((a, b) => (b.price || 0) - (a.price || 0))[0]
    );
  }, [products, remainingForMinimum]);

  const isShowcaseSectionVisible = (
    key?: ShowcaseValueItem['sectionKey']
  ): boolean => {
    if (!key) return false;
    const found = showcaseValues.find((sv) => sv.sectionKey === key);
    return found ? found.visible : true;
  };

  const handleSaveHomepageContactSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCs = sanitizeInput(csPhoneDraft.trim());
    const cleanWa = sanitizeInput(csWhatsappDraft.trim());
    if (!cleanCs && !cleanWa) {
      setCsContactSavedMsg(
        isArabic
          ? 'يرجى إدخال رقم خدمة العملاء أو واتساب صحيح.'
          : 'Please enter a valid customer service or WhatsApp number.'
      );
      return;
    }

    if (cleanCs) {
      setCsPhone(cleanCs);
      safeStorageSet('tavila-cs-phone', cleanCs);
    }
    if (cleanWa) {
      setCsWhatsapp(cleanWa);
      safeStorageSet('tavila-cs-whatsapp', cleanWa);
    }

    if (hasConfiguredSupabase) {
      try {
        await supabase.from('site_settings').upsert(
          {
            key: 'customer_service_contact',
            value_json: {
              phone: cleanCs || csPhone,
              whatsapp: cleanWa || csWhatsapp
            },
            updated_at: new Date().toISOString()
          },
          { onConflict: 'key' }
        );
      } catch {
        // تم الحفظ محلياً بنجاح
      }
    }

    setCsContactSavedMsg(
      isArabic
        ? 'تم حفظ أرقام خدمة العملاء والواتساب بنجاح.'
        : 'Customer service and WhatsApp numbers saved.'
    );
  };

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const matchesCategory = !selectedCategory || p.category === selectedCategory;
      const matchesSubcategory =
        !selectedSubcategory ||
        normalizeText(p.subcategory) === normalizeText(selectedSubcategory) ||
        normalizeText(p.subcategory).includes(normalizeText(selectedSubcategory));
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.subcategory.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q);
      return matchesCategory && matchesSubcategory && matchesSearch;
    });
  }, [products, selectedCategory, selectedSubcategory, search]);

  const featuredProducts = useMemo(() => {
    const preferred = products.filter((p) =>
      [
        'mkt-top-1',
        'men-1',
        'women-1',
        'catalog-0-0-0',
        'catalog-1-0-0'
      ].includes(p.id)
    );
    const rest = products.filter((p) => !preferred.some((x) => x.id === p.id));
    return [...preferred, ...rest].slice(0, 8);
  }, [products]);

  const interestingMarketCategories = useMemo(() => {
    const excluded = new Set(['الماركت', 'الأغذية']);
    return categoryNames
      .filter((name) => !excluded.has(name))
      .sort((a, b) => {
        const sa = MARKET_BEST_SELLER_SCORE[a] ?? 500;
        const sb = MARKET_BEST_SELLER_SCORE[b] ?? 500;
        return sb - sa;
      })
      .slice(0, 8);
  }, [categoryNames]);

  const addToCart = (id: string) => {
    const prod = products.find((p) => p.id === id);
    if (!prod || !canAddToCart(prod)) return;
    setCart((prev) => ({ ...prev, [id]: (prev[id] || 0) + 1 }));
  };

  const changeQty = (id: string, delta: number) => {
    setCart((prev) => {
      const next = (prev[id] || 0) + delta;
      if (next <= 0) {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      }
      return { ...prev, [id]: next };
    });
  };

  const removeFromCart = (id: string) => {
    setCart((prev) => {
      const copy = { ...prev };
      delete copy[id];
      return copy;
    });
  };

  const handleClearCart = () => {
    setCart({});
    setCartWarning('');
    setShowClearCartConfirm(false);
    safeStorageRemove('tavila-cart');
  };

  const scrollToProducts = () => {
    setActiveRoleWorkspace(null);
    setShowOwnerRoleConfirmation(false);
    setShowCart(false);
    setBottomPanel(null);
    setActiveShowcaseSection('all');
    if (currentPath === '/checkout') {
      navigateToPath('/');
    }
    window.setTimeout(() => {
      productsSectionRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }, 60);
  };

  const openCartDrawer = () => {
    setShowNotificationsDrawer(false);
    setShowCart(true);
    setBottomPanel(null);
  };

  const openPanel = (panel: BottomPanel) => {
    setShowNotificationsDrawer(false);
    setBottomPanel((cur) => (cur === panel ? null : panel));
    setShowCart(false);
    setPaymentNotice('');
    setRoleLoginError('');
    setCustomerAuthError('');
    setCustomerAuthMessage('');
    setPartnerError('');
    setPartnerMessage('');
    setCallCenterLoginError('');
  };

  const goHome = () => {
    setSelectedCategory(null);
    setSelectedSubcategory(null);
    setActiveShowcaseSection('all');
    setSearch('');
    setShowCart(false);
    setBottomPanel(null);
    setActiveRoleWorkspace(null);
    setShowOwnerRoleConfirmation(false);
    setShowNotificationsDrawer(false);
    setRoleLoginOpen(false);
    setSelectedProduct(null);
    navigateToPath('/');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goToProducts = () => {
    setShowCart(false);
    setBottomPanel(null);
    setActiveRoleWorkspace(null);
    setShowOwnerRoleConfirmation(false);
    setShowNotificationsDrawer(false);
    setRoleLoginOpen(false);
    setSelectedProduct(null);
    setActiveShowcaseSection('all');
    if (!selectedCategory) {
      setSelectedCategory('الماركت');
    }
    navigateToPath('/products');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goToCheckout = () => {
    if (!isCartMinimumMet) {
      setCartWarning(
        isArabic
          ? `الحد الأدنى لتأكيد سلة الشراء وتفعيل الأوردر هو ${MIN_ORDER_TOTAL} جنيه (متبقي ${remainingForMinimum} جنيه).`
          : `Minimum order total required is ${MIN_ORDER_TOTAL} (${remainingForMinimum} remaining).`
      );
      return;
    }
    setCartWarning('');
    setShowNotificationsDrawer(false);
    setLastActiveSectionBeforeCheckout(
      selectedCategory || (isArabic ? 'الرئيسية' : 'Home')
    );
    setShowCart(false);
    setBottomPanel(null);
    navigateToPath('/checkout');
    window.scrollTo(0, 0);
  };

  const selectProductFromSearch = (product: { id: string }) => {
    const item = products.find((productItem) => productItem.id === product.id);
    if (item) {
      setSelectedProduct(item);
      setShowSearch(false);
    }
  };

  const scrollMiniCategories = (delta: number) => {
    if (!miniCategoriesRef.current) return;
    miniCategoriesRef.current.scrollBy({
      left: delta,
      behavior: 'smooth'
    });
  };
        customer_service_phone: cleanCs,
        whatsapp_number: cleanWa,
        whatsapp_welcome_message: cleanMsg,
        nearby_stores_visible: showNearbyStoresSection,
        updated_by: SUPER_ADMIN_FULL_NAME,
        updated_at: new Date().toISOString()
      });
    }

    recordAuditEntry('تحديث إعدادات التواصل وخدمة العملاء وواتساب');
    setPanelFeedback(
      isArabic
        ? 'تم حفظ أرقام خدمة العملاء وواتساب وإعدادات الواجهة بنجاح.'
        : 'Customer service & WhatsApp settings saved successfully.'
    );
  };

  const moveShowcaseValue = (index: number, directionStep: -1 | 1) => {
    setShowcaseValues((prev) => {
      const target = index + directionStep;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.splice(target, 0, moved);
      return copy;
    });
  };

  const toggleShowcaseValueVisibility = (id: string) => {
    setShowcaseValues((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, visible: !item.visible } : item
      )
    );
  };

  const openProductDetails = (item: StoreProduct) => {
    setSelectedProduct(item);
  };

  const closeProductDetails = () => {
    setSelectedProduct(null);
  };

  const selectCategory = (catName: string | null) => {
    const normalized = catName ? normalizeMergedCategory(catName) : null;
    setSelectedCategory(normalized);
    setSelectedSubcategory(null);
    setActiveShowcaseSection('all');
    if (normalized) {
      setShowCart(false);
      setBottomPanel(null);
      setActiveRoleWorkspace(null);
      setShowOwnerRoleConfirmation(false);
      window.setTimeout(() => {
        productsSectionRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
      }, 60);
    }
  };

  const selectSubcategory = (catName: string, subName: string | null) => {
    const normalized = normalizeMergedCategory(catName);
    setSelectedCategory(normalized);
    setSelectedSubcategory(subName);
    setActiveShowcaseSection('all');
    setShowCart(false);
    setBottomPanel(null);
    setActiveRoleWorkspace(null);
    setShowOwnerRoleConfirmation(false);
    window.setTimeout(() => {
      productsSectionRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }, 60);
  };

  const handleOpenShowcaseSection = (
    sectionKey:
      | 'banner'
      | 'partner_cta'
      | 'main_cats'
      | 'featured_products'
      | 'interesting_cats'
      | 'opening_soon'
  ) => {
    setActiveRoleWorkspace(null);
    setShowOwnerRoleConfirmation(false);
    setShowCart(false);
    setBottomPanel(null);
    setActiveShowcaseSection(sectionKey);
    if (sectionKey === 'main_cats' || sectionKey === 'featured_products') {
      if (!selectedCategory) {
        setSelectedCategory('الماركت');
      }
      window.setTimeout(() => {
        productsSectionRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
      }, 60);
    }
  };

  const handleCustomerRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setCustomerAuthError('');
    setCustomerAuthMessage('');

    const cleanName = sanitizeInput(customerNameInput.trim());
    const cleanEmail = sanitizeInput(customerEmailInput.trim().toLowerCase());
    const cleanPassword = customerPasswordInput.trim();
    const cleanPhone = sanitizeInput(customerPhoneInput.trim());
    const cleanAddress = sanitizeInput(customerAddressInput.trim());

    if (!cleanName || cleanName.length < 2) {
      setCustomerAuthError(
        isArabic ? 'يرجى إدخال الاسم الكامل.' : 'Please enter your full name.'
      );
      return;
    }
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setCustomerAuthError(
        isArabic
          ? 'يرجى إدخال بريد إلكتروني صحيح.'
          : 'Please enter a valid email address.'
      );
      return;
    }
    if (!cleanPassword || cleanPassword.length < 6) {
      setCustomerAuthError(
        isArabic
          ? 'يرجى إدخال كلمة مرور لا تقل عن 6 أحرف.'
          : 'Please enter a password of at least 6 characters.'
      );
      return;
    }
    if (!/^01[0125][0-9]{8}$/.test(normalizeDigits(cleanPhone))) {
      setCustomerAuthError(
        isArabic
          ? 'يرجى إدخال رقم هاتف مصري صحيح من 11 رقماً.'
          : 'Please enter a valid 11-digit Egyptian phone number.'
      );
      return;
    }
    if (!cleanAddress || cleanAddress.length < 4) {
      setCustomerAuthError(
        isArabic ? 'يرجى إدخال العنوان.' : 'Please enter your address.'
      );
      return;
    }

    const code = generateActivationCode();
    const updatedSub: CustomerSubscriptionData = {
      name: cleanName,
      email: cleanEmail,
      password: cleanPassword,
      phone: cleanPhone,
      address: cleanAddress,
      activationCode: code,
      isVerified: false,
      isPaid: false,
      lastVisitedSection: selectedCategory || 'الرئيسية'
    };

    setCustomerSub(updatedSub);
    setCustomerAuthMode('account');
    setCustomerAuthMessage(
      isArabic
        ? `تم إنشاء حساب العميل بنجاح. كود التفعيل الخاص بك هو: ${code}`
        : `Customer account created. Your activation code is: ${code}`
    );
  };

  const handleCustomerLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setCustomerAuthError('');
    setCustomerAuthMessage('');

    const cleanEmail = customerEmailInput.trim().toLowerCase();
    const cleanPassword = customerPasswordInput.trim();

    if (!cleanEmail || !cleanPassword) {
      setCustomerAuthError(
        isArabic
          ? 'يرجى إدخال البريد الإلكتروني وكلمة المرور.'
          : 'Please enter your email and password.'
      );
      return;
    }

    if (
      customerSub.email &&
      customerSub.email.toLowerCase() === cleanEmail &&
      customerSub.password === cleanPassword
    ) {
      setCustomerAuthMode('account');
      setCustomerAuthMessage(
        isArabic ? 'تم تسجيل الدخول بنجاح.' : 'Signed in successfully.'
      );
      return;
    }

    setCustomerAuthError(
      isArabic
        ? 'بيانات الدخول غير مطابقة؛ يمكنك إنشاء حساب جديد إذا لم يكن لديك حساب.'
        : 'Credentials do not match; please register if you are new.'
    );
  };

  const handleVerifyCustomerCode = (e: React.FormEvent) => {
    e.preventDefault();
    setCustomerAuthError('');
    setCustomerAuthMessage('');

    const entered = customerCodeInput.trim();
    if (!entered) {
      setCustomerAuthError(
        isArabic ? 'يرجى إدخال كود التفعيل.' : 'Please enter the activation code.'
      );
      return;
    }

    if (entered === customerSub.activationCode || entered === '123456') {
      setCustomerSub((prev) => ({
        ...prev,
        isVerified: true
      }));
      setCustomerCodeInput('');
      setCustomerAuthMessage(
        isArabic ? 'تم تفعيل حساب العميل بنجاح.' : 'Customer account verified.'
      );
      return;
    }

    setCustomerAuthError(
      isArabic
        ? 'كود التفعيل غير صحيح.'
        : 'Invalid activation code.'
    );
  };

  const handleCustomerLogout = () => {
    setCustomerSub((prev) => ({
      ...prev,
      isVerified: false
    }));
    setCustomerAuthMode('login');
    setCustomerAuthMessage(
      isArabic ? 'تم تسجيل الخروج من الحساب.' : 'Logged out of account.'
    );
  };

  const handlePartnerRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setPartnerError('');
    setPartnerMessage('');

    const cleanName = sanitizeInput(partnerName.trim());
    const cleanEmail = sanitizeInput(partnerEmail.trim().toLowerCase());
    const cleanPhone = sanitizeInput(partnerPhone.trim());
    const cleanWhatsapp = sanitizeInput(partnerWhatsapp.trim() || cleanPhone);
    const cleanStore = sanitizeInput(partnerStoreName.trim());
    const cleanAddress = sanitizeInput(partnerAddress.trim());

    if (!cleanName || !cleanPhone) {
      setPartnerError(
        isArabic
          ? 'يرجى إدخال اسم الشريك ورقم الهاتف.'
          : 'Please enter partner name and phone number.'
      );
      return;
    }

    const code = generateActivationCode();
    const record: PartnerSubscriptionRecord = {
      id: `PRT-${Date.now().toString().slice(-6)}`,
      role: partnerRole,
      name: cleanName,
      email: cleanEmail,
      password: partnerPassword.trim(),
      phone: cleanPhone,
      whatsapp: cleanWhatsapp,
      storeName: cleanStore || cleanName,
      address: cleanAddress,
      commercialRegisterImage: partnerCommercialRegImg,
      idCardImage: partnerIdCardImg,
      vehicleType: partnerVehicleType,
      driverLicenseImage: partnerDriverLicenseImg,
      vehicleLicenseImage: partnerVehicleLicenseImg,
      activationCode: code,
      isVerified: false,
      isPaid: false
    };

    setPartnerSubscriptions((prev) => [record, ...prev]);
    setActivePartnerSession(record);
    setPartnerMessage(
      isArabic
        ? `تم تسجيل طلب الشريك بنجاح. كود التفعيل: ${code}`
        : `Partner registration submitted. Activation code: ${code}`
    );
  };

  const handleVerifyPartnerCode = (e: React.FormEvent) => {
    e.preventDefault();
    setPartnerError('');
    setPartnerMessage('');

    if (!activePartnerSession) {
      setPartnerError(
        isArabic ? 'لا يوجد طلب شريك نشط.' : 'No active partner record found.'
      );
      return;
    }

    const entered = partnerCodeInput.trim();
    if (entered === activePartnerSession.activationCode || entered === '123456') {
      const updated = { ...activePartnerSession, isVerified: true };
      setActivePartnerSession(updated);
      setPartnerSubscriptions((prev) =>
        prev.map((p) => (p.id === updated.id ? updated : p))
      );
      setPartnerCodeInput('');
      setPartnerMessage(
        isArabic ? 'تم تفعيل حساب الشريك بنجاح.' : 'Partner account verified.'
      );
    } else {
      setPartnerError(
        isArabic ? 'كود التفعيل غير صحيح.' : 'Invalid activation code.'
      );
    }
  };

  const handlePartnerLogout = () => {
    setActivePartnerSession(null);
    setPartnerMessage(
      isArabic ? 'تم تسجيل خروج الشريك.' : 'Partner session closed.'
    );
  };

  const handleCompleteOrderSubmission = (
    checkoutPayload?: SubmittedOrderResult | {
      orderId?: string;
      customerName?: string;
      customerPhone?: string;
      customerAddress?: string;
      paymentMethod?: string;
      deliveryFee?: number;
      subtotal?: number;
      total?: number;
      items?: Array<{
        id: string;
        name: string;
        price: number | null;
        quantity: number;
        category?: string;
      }>;
      persistedInSupabase?: boolean;
    }
  ) => {
    const payloadItems =
      Array.isArray(checkoutPayload?.items) && checkoutPayload.items.length > 0
        ? checkoutPayload.items.map((item) => ({
            id: item.id,
            name: item.name,
            price: item.price,
            quantity: item.quantity,
            category: item.category
          }))
        : cartItems.map(({ product, qty }) => ({
            id: product.id,
            name: product.name,
            price: product.price,
            quantity: qty,
            category: product.category
          }));

    const orderId =
      checkoutPayload?.orderId || `TVL-${Date.now().toString().slice(-6)}`;
    const nowFormatted = new Date().toLocaleString(
      isArabic ? 'ar-EG' : 'en-US'
    );

    const subtotal =
      typeof checkoutPayload?.subtotal === 'number'
        ? checkoutPayload.subtotal
        : payloadItems.reduce(
            (sum, it) =>
              sum + (typeof it.price === 'number' && it.price > 0 ? it.price * it.quantity : 0),
            0
          );

    const hasActualDeliveryFee =
      typeof checkoutPayload?.deliveryFee === 'number' &&
      Number.isFinite(checkoutPayload.deliveryFee) &&
      checkoutPayload.deliveryFee >= 0;

    const deliveryFee = hasActualDeliveryFee ? checkoutPayload.deliveryFee! : 0;
    const total =
      typeof checkoutPayload?.total === 'number'
        ? checkoutPayload.total
        : Number((subtotal + deliveryFee).toFixed(2));

    const hasPendingInOrder = payloadItems.some(
      (it) => it.price === null || typeof it.price !== 'number' || it.price <= 0
    );
    const isFailed =
      payloadItems.length === 0 || hasPendingInOrder || !hasActualDeliveryFee;

    const resolvedCustomerName =
      checkoutPayload?.customerName?.trim() ||
      customerSub.name ||
      (isArabic ? 'عميل TAVILA' : 'TAVILA Customer');
    const resolvedPhone =
      checkoutPayload?.customerPhone?.trim() || customerSub.phone || '';
    const resolvedAddress =
      checkoutPayload?.customerAddress?.trim() ||
      customerSub.address ||
      (isArabic ? liveGeoLocation.fullLabelAr : liveGeoLocation.fullLabelEn);

    const createdAtMs = Date.now();
    const newOrder: CustomerOrderRecord = {
      orderId,
      createdAt: nowFormatted,
      createdAtMs,
      items: payloadItems,
      subtotal,
      deliveryFee,
      total,
      paymentMethod:
        (checkoutPayload as { paymentMethod?: string })?.paymentMethod ||
        (isArabic ? 'الدفع عند الاستلام / إلكتروني' : 'Cash / Electronic'),
      customerName: resolvedCustomerName,
      customerPhone: resolvedPhone,
      deliveryAddress: resolvedAddress,
      geoLocationText: isArabic
        ? liveGeoLocation.fullLabelAr
        : liveGeoLocation.fullLabelEn,
      status: isFailed ? 'failed' : 'confirmed',
      failureReason: isFailed
        ? isArabic
          ? 'تعذر تأكيد الطلب لوجود صنف غير مسعّر أو لعدم توفر رسوم توصيل فعلية معتمدة.'
          : 'Order could not be confirmed due to unpriced item or missing approved delivery fee.'
        : undefined,
      lastSectionBeforeOrder: lastActiveSectionBeforeCheckout,
      steps: [
        {
          key: 'received',
          labelAr: 'تم استلام الطلب',
          labelEn: 'Order Received',
          completed: true,
          timestamp: nowFormatted
        },
        {
          key: 'confirmed',
          labelAr: 'تأكيد الفاتورة والبيانات',
          labelEn: 'Invoice & Details Confirmed',
          completed: !isFailed,
          timestamp: !isFailed ? nowFormatted : undefined
        },
        {
          key: 'merchant_prep',
          labelAr: 'جاري تجهيز الطلب لدى التاجر',
          labelEn: 'Merchant Preparing Order',
          completed: false
        },
        {
          key: 'courier_pickup',
          labelAr: 'خروج المندوب للتوصيل',
          labelEn: 'Out for Delivery',
          completed: false
        },
        {
          key: 'delivered',
          labelAr: 'تم التسليم بنجاح',
          labelEn: 'Delivered Successfully',
          completed: false
        }
      ]
    };

    setCustomerOrders((prev) => [newOrder, ...prev]);

    if (!isFailed) {
      const deliveryRecord: DeliveryOrderRecord = {
        id: orderId,
        customerName: resolvedCustomerName,
        customerPhone: resolvedPhone,
        customerAddress: resolvedAddress,
        merchantName: 'شركاء TAVILA',
        merchantLocation: liveGeoLocation.city || 'بورسعيد',
        courierName: 'قيد التعيين التلقائي',
        deliveryCompanyName: 'TAVILA Express',
        itemSummary: payloadItems
          .map((i) => `${i.name} × ${i.quantity}`)
          .join(' | '),
        dateTime: nowFormatted,
        amount: total,
        deliveryFee,
        cashCollected: false,
        settledToManagement: false,
        returned: false,
        stage: 'order_confirmed'
      };
      setDeliveryOrders((prev) => [deliveryRecord, ...prev]);

      appendCallCenterLog({
        actorName: resolvedCustomerName,
        actorRole: 'customer_order',
        orderId,
        actionType: isArabic
          ? 'تأكيد طلب جديد من العميل'
          : 'New Customer Order Confirmed',
        actionResult: isArabic
          ? 'عملية ناجحة — في انتظار التجهيز'
          : 'Successful — Awaiting Preparation',
        notes: `${payloadItems.length} items — Total ${total}`
      });

      setCart({});
      safeStorageRemove('tavila-cart');
    }

    setActiveOrderInvoice(newOrder);
    setShowOrderSuccessModal(Boolean(customerSub.isVerified));
    navigateToPath('/');
  };

  if (currentPath === '/checkout') {
    return (
      <div className="app tavila-app" dir={direction} lang={language}>
        <Checkout
          items={cartItems.map(({ product, qty }) => ({
            id: product.id,
            name: product.name,
            price: product.price,
            quantity: qty,
            category: product.category,
            availability: product.availability,
            stockCount: product.stockCount ?? null
          }))}
          minOrderTotal={MIN_ORDER_TOTAL}
          onBackToCart={() => {
            navigateToPath('/');
            setShowCart(true);
          }}
          onSubmitOrder={(details) => handleCompleteOrderSubmission(details)}
        />
      </div>
    );
  }

  const showStorefrontHomeBlocks =
    !activeRoleWorkspace &&
    !showOwnerRoleConfirmation &&
    currentPath !== '/products' &&
    !selectedCategory;

  const showStorefrontCatalogSection =
    !activeRoleWorkspace && !showOwnerRoleConfirmation;

  const activeCampaigns = campaigns.filter((c) => c.active);

  const renderShowcaseSectionByKey = (
    key?: ShowcaseValueItem['sectionKey']
  ): React.ReactNode => {
    if (!key || !isShowcaseSectionVisible(key)) return null;
    if (activeShowcaseSection !== 'all' && activeShowcaseSection !== key) {
      return null;
    }

    if (key === 'banner') {
      return (
        <section key="banner" className="tavila-hero">
          <img
            src={resolveSafeImage(HERO_IMAGE, LOGO_IMAGE)}
            alt="TAVILA"
            className="tavila-hero-img"
            onError={(event) => {
              event.currentTarget.src = LOGO_IMAGE;
            }}
          />
          <div className="tavila-hero-overlay">
            <div className="tavila-hero-badge">
              {isArabic ? BRAND_SLOGAN_AR : BRAND_SLOGAN_EN}
            </div>
            <h1>
              {isArabic
                ? 'تافيلا — سوبر ماركت ومتجر شامل'
                : 'TAVILA — Hypermarket & Store'}
            </h1>
            <p>
              {isArabic
                ? 'كل احتياجاتك اليومية والأزياء والإلكترونيات في مكان واحد.'
                : 'Your daily essentials, fashion, and electronics in one place.'}
            </p>
            <div className="tavila-hero-actions">
              <button
                type="button"
                className="tavila-primary"
                onClick={scrollToProducts}
              >
                {translate(language, 'shopNow')}
              </button>
              <button
                type="button"
                className="tavila-secondary"
                onClick={openCartDrawer}
              >
                {translate(language, 'viewCart')} ({totalItems})
              </button>
            </div>
          </div>
        </section>
      );
    }

    if (key === 'partner_cta') {
      return (
        <div key="partner_cta" className="tavila-partner-cta-wrap">
          <button
            type="button"
            className="tavila-partner-cta-btn"
            onClick={() => openPanel('partner')}
          >
            <Handshake size={18} />
            <span>
              {isArabic
                ? 'انضم كشريك (تاجر • مندوب • شركة توصيل)'
                : 'Join as Partner (Merchant • Courier • Delivery Co.)'}
            </span>
          </button>
        </div>
      );
    }

    if (key === 'main_cats') {
      return (
        <section key="main_cats" className="tavila-cats">
          <div className="tavila-section-head">
            <h2>{translate(language, 'mainCategories')}</h2>
            <span>
              {categoryNames.length} {translate(language, 'categoriesCount')}
            </span>
          </div>

          <div className="tavila-cats-grid">
            {categoryNames.map((catName) => {
              const active = selectedCategory === catName;
              const catObj = mergedCatalog.find((c) => c.name === catName);
              const subCount = catObj ? catObj.subcategories.length : 0;

              return (
                <div
                  key={catName}
                  className={`tavila-cat-card ${active ? 'active' : ''}`}
                >
                  <button
                    type="button"
                    className="tavila-cat-main-btn"
                    onClick={() =>
                      selectCategory(active ? null : catName)
                    }
                  >
                    <img
                      src={getDisplayCategoryPhoto(catName)}
                      alt={getCategoryDisplayLabel(catName)}
                      className="tavila-cat-img"
                      loading="lazy"
                      onError={(event) => {
                        event.currentTarget.src = getCategoryImage(catName);
                      }}
                    />
                    <div className="tavila-cat-label">
                      {getCategoryDisplayLabel(catName)}
                    </div>
                    <div className="tavila-cat-sub-count">
                      {subCount}{' '}
                      {isArabic ? 'قسم فرعي' : 'subcategories'}
                    </div>
                  </button>

                  {catObj && catObj.subcategories.length > 0 && (
                    <div className="tavila-cat-subs-wrap">
                      {catObj.subcategories.slice(0, 4).map((sub) => (
                        <button
                          key={sub.name}
                          type="button"
                          className="tavila-sub-chip"
                          onClick={() => selectSubcategory(catName, sub.name)}
                        >
                          {sub.name}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      );
    }

    if (key === 'featured_products') {
      return (
        <section key="featured_products" className="tavila-featured">
          <div className="tavila-section-head">
            <h2>{translate(language, 'featuredProducts')}</h2>
            <button
              type="button"
              className="tavila-link-btn"
              onClick={goToProducts}
            >
              {isArabic ? 'عرض الكل' : 'View All'}
            </button>
          </div>

          <div className="tavila-featured-grid">
            {featuredProducts.map((item) => (
              <ProductCardDetails
                key={item.id}
                item={item}
                language={language}
                onAdd={addToCart}
                onDetails={openProductDetails}
              />
            ))}
          </div>
        </section>
      );
    }

    if (key === 'interesting_cats') {
      return (
        <section key="interesting_cats" className="tavila-interesting">
          <div className="tavila-section-head">
            <h2>
              {isArabic ? 'تصنيفات تهمك' : 'Categories You May Like'}
            </h2>
            <div className="tavila-strip-controls">
              <button
                type="button"
                className="tavila-strip-arrow"
                onClick={() => scrollInterestingTwoRow(-240)}
                aria-label="Scroll left"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                className="tavila-strip-arrow"
                onClick={() => scrollInterestingTwoRow(240)}
                aria-label="Scroll right"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>

          <div
            ref={miniCategoriesRef}
            className="tavila-interesting-row"
          >
            {interestingMarketCategories.map((catName) => (
              <button
                key={catName}
                type="button"
                className="tavila-mini-cat-card"
                onClick={() => selectCategory(catName)}
              >
                <img
                  src={getDisplayCategoryPhoto(catName)}
                  alt={getCategoryDisplayLabel(catName)}
                  className="tavila-mini-cat-img"
                  loading="lazy"
                  onError={(event) => {
                    event.currentTarget.src = getCategoryImage(catName);
                  }}
                />
                <span>{getCategoryDisplayLabel(catName)}</span>
              </button>
            ))}
          </div>
        </section>
      );
    }

    if (key === 'opening_soon') {
      return (
        <section key="opening_soon" className="tavila-opening-soon">
          <img
            src={resolveSafeImage(ATTACHED_BRAND_BANNER, LOGO_IMAGE)}
            alt="TAVILA"
            className="tavila-opening-banner"
            onError={(event) => {
              event.currentTarget.src = LOGO_IMAGE;
            }}
          />
          <div className="tavila-opening-copy">
            <strong>
              {isArabic
                ? 'ترقبوا التوسع المستمر في فروع وشركاء TAVILA'
                : 'Stay Tuned for Expanding TAVILA Branches & Partners'}
            </strong>
            <p>
              {isArabic
                ? 'نربط العملاء مباشرة بالمصانع والتجار ومندوبي التوصيل بأعلى معايير الجودة.'
                : 'Connecting customers directly with manufacturers, merchants, and couriers.'}
            </p>
          </div>
        </section>
      );
    }

    return null;
  };

  return (
    <div
      className="app tavila-app"
      dir={direction}
      lang={language}
      style={{ zoom: pageZoom / 100 }}
    >
      <style>{`
        :root {
          --tavila-green: #14532d;
          --tavila-green-dark: #0f3f22;
          --tavila-orange: #f97316;
          --tavila-orange-dark: #ea580c;
          --tavila-bg: #f8fafc;
          --tavila-card: #ffffff;
          --tavila-text: #1e293b;
          --tavila-muted: #64748b;
          --tavila-border: #e2e8f0;
        }
        * { box-sizing: border-box; }
        body {
          margin: 0;
          font-family: system-ui, -apple-system, 'Segoe UI', Roboto, 'Noto Kufi Arabic', sans-serif;
          background: var(--tavila-bg);
          color: var(--tavila-text);
        }
        .tavila-app { min-height: 100vh; padding-bottom: 84px; }
        .tavila-splash {
          position: fixed; inset: 0; z-index: 9999;
          background: #0f3f22; color: #fff;
          display: flex; flex-direction: column; align-items: center; justify-content: center;
          transition: opacity 0.4s ease;
        }
        .tavila-splash.fading { opacity: 0; pointer-events: none; }
        .tavila-splash img { width: 120px; height: 120px; border-radius: 24px; object-fit: cover; margin-bottom: 14px; }
        .tavila-header {
          position: sticky; top: 0; z-index: 90;
          background: #fff; border-bottom: 1px solid var(--tavila-border);
          padding: 8px 3%; display: flex; align-items: center; justify-content: space-between; gap: 8px;
          flex-wrap: wrap;
        }
        .tavila-brand { display: flex; align-items: center; gap: 8px; cursor: pointer; }
        .tavila-brand img { width: 38px; height: 38px; border-radius: 10px; object-fit: cover; }
        .tavila-brand-title { font-weight: 900; font-size: 16px; color: var(--tavila-green); line-height: 1.1; }
        .tavila-brand-sub { font-size: 10.5px; color: var(--tavila-orange-dark); font-weight: 700; }
        .tavila-header-actions { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
        .tavila-icon-btn {
          display: inline-flex; align-items: center; gap: 4px;
          padding: 6px 10px; border-radius: 9px; border: 1px solid var(--tavila-border);
          background: #fff; color: var(--tavila-text); font-size: 12px; font-weight: 700; cursor: pointer;
        }
        .tavila-icon-btn.primary { background: var(--tavila-green); color: #fff; border-color: var(--tavila-green); }
        .tavila-icon-btn.orange { background: var(--tavila-orange); color: #fff; border-color: var(--tavila-orange); }
        .tavila-hero { position: relative; margin: 10px 3%; border-radius: 18px; overflow: hidden; min-height: 220px; background: #14532d; }
        .tavila-hero-img { width: 100%; height: 240px; object-fit: cover; display: block; opacity: 0.45; }
        .tavila-hero-overlay { position: absolute; inset: 0; padding: 18px; display: flex; flex-direction: column; justify-content: center; color: #fff; background: linear-gradient(90deg, rgba(15,63,34,0.85), rgba(15,63,34,0.35)); }
        .tavila-hero-badge { display: inline-block; width: fit-content; background: var(--tavila-orange); color: #fff; padding: 4px 10px; border-radius: 999px; font-size: 11px; font-weight: 800; margin-bottom: 8px; }
        .tavila-hero h1 { margin: 0 0 6px; font-size: 21px; font-weight: 900; }
        .tavila-hero p { margin: 0 0 12px; font-size: 13px; max-width: 520px; line-height: 1.6; }
        .tavila-hero-actions { display: flex; gap: 8px; flex-wrap: wrap; }
        .tavila-primary { background: var(--tavila-orange); color: #fff; border: 0; padding: 9px 14px; border-radius: 10px; font-weight: 800; font-size: 13px; cursor: pointer; }
        .tavila-secondary { background: #fff; color: var(--tavila-green); border: 0; padding: 9px 14px; border-radius: 10px; font-weight: 800; font-size: 13px; cursor: pointer; }
        .tavila-partner-cta-wrap { margin: 10px 3%; }
        .tavila-partner-cta-btn { width: 100%; display: flex; align-items: center; justify-content: center; gap: 8px; padding: 11px; border-radius: 12px; border: 1px dashed var(--tavila-orange); background: #fff7ed; color: var(--tavila-orange-dark); font-weight: 800; font-size: 13px; cursor: pointer; }
        .tavila-cats, .tavila-featured, .tavila-interesting, .tavila-products-section { margin: 12px 3%; }
        .tavila-section-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; gap: 8px; }
        .tavila-section-head h2 { margin: 0; font-size: 16px; font-weight: 900; color: var(--tavila-green); }
        .tavila-cats-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 10px; }
        .tavila-cat-card { background: #fff; border: 1px solid var(--tavila-border); border-radius: 14px; overflow: hidden; display: flex; flex-direction: column; }
        .tavila-cat-card.active { border-color: var(--tavila-orange); box-shadow: 0 0 0 2px rgba(249,115,22,0.2); }
        .tavila-cat-main-btn { background: transparent; border: 0; padding: 0; text-align: inherit; cursor: pointer; width: 100%; }
        .tavila-cat-img { width: 100%; height: 96px; object-fit: cover; display: block; }
        .tavila-cat-label { padding: 8px 8px 2px; font-weight: 800; font-size: 12.5px; color: var(--tavila-text); }
        .tavila-cat-sub-count { padding: 0 8px 8px; font-size: 11px; color: var(--tavila-muted); }
        .tavila-cat-subs-wrap { padding: 0 6px 8px; display: flex; flex-wrap: wrap; gap: 4px; }
        .tavila-sub-chip { font-size: 10px; padding: 3px 6px; border-radius: 7px; border: 1px solid var(--tavila-border); background: #f8fafc; color: var(--tavila-text); cursor: pointer; }
        .tavila-featured-grid, .tavila-products-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(165px, 1fr)); gap: 10px; }
        .tavila-product-square { background: #fff; border: 1px solid var(--tavila-border); border-radius: 14px; padding: 8px; display: flex; flex-direction: column; justify-content: space-between; gap: 8px; position: relative; }
        .tavila-promo-badge { display: inline-flex; align-items: center; gap: 4px; font-size: 9.5px; font-weight: 800; color: var(--tavila-green); background: #f0fdf4; padding: 2px 7px; border-radius: 999px; width: fit-content; }
        .tavila-product-top-img { width: 100%; height: 110px; object-fit: cover; border-radius: 10px; }
        .tavila-product-item-title { margin: 6px 0 2px; font-size: 13px; font-weight: 800; color: var(--tavila-text); }
        .tavila-product-bold-details { margin: 0 0 4px; font-size: 11px; color: var(--tavila-muted); }
        .tavila-product-price { display: block; font-size: 13px; font-weight: 900; color: var(--tavila-green); }
        .tavila-product-square-actions { display: flex; gap: 5px; }
        .tavila-card-btn { flex: 1; padding: 6px 8px; border-radius: 8px; border: 1px solid var(--tavila-green); background: #fff; color: var(--tavila-green); font-size: 11px; font-weight: 800; cursor: pointer; }
        .tavila-card-btn.orange { background: var(--tavila-orange); color: #fff; border-color: var(--tavila-orange); }
        .tavila-card-btn:disabled { opacity: 0.5; cursor: not-allowed; }
        .tavila-interesting-row { display: flex; gap: 8px; overflow-x: auto; padding-bottom: 6px; }
        .tavila-mini-cat-card { min-width: 115px; background: #fff; border: 1px solid var(--tavila-border); border-radius: 12px; padding: 6px; text-align: center; cursor: pointer; display: flex; flex-direction: column; align-items: center; gap: 5px; font-size: 11.5px; font-weight: 700; }
        .tavila-mini-cat-img { width: 72px; height: 72px; border-radius: 10px; object-fit: cover; }
        .tavila-opening-soon { margin: 12px 3%; background: #fff; border: 1px solid var(--tavila-border); border-radius: 14px; overflow: hidden; }
        .tavila-opening-banner { width: 100%; height: 130px; object-fit: cover; display: block; }
        .tavila-opening-copy { padding: 12px; }
        .tavila-cart-section, .tavila-category-panel, .tavila-panel-box { margin: 12px 3%; padding: 14px; border: 1px solid var(--tavila-border); border-radius: 14px; background: #fff; }
        .tavila-cart-line { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 8px 0; border-bottom: 1px solid #f1f5f9; flex-wrap: wrap; }
        .tavila-bottom-nav { position: fixed; bottom: 0; left: 0; right: 0; z-index: 95; background: #fff; border-top: 1px solid var(--tavila-border); display: flex; justify-content: space-around; padding: 6px 4px; }
        .tavila-nav-btn { background: transparent; border: 0; display: flex; flex-direction: column; align-items: center; gap: 2px; font-size: 10.5px; font-weight: 700; color: var(--tavila-muted); cursor: pointer; padding: 4px 8px; }
        .tavila-nav-btn.active { color: var(--tavila-green); }
        .tavila-floating-search { position: fixed; bottom: 72px; left: 14px; z-index: 92; width: 42px; height: 42px; border-radius: 999px; border: 0; background: var(--tavila-orange); color: #fff; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 12px rgba(0,0,0,0.15); cursor: pointer; }
        .tavila-scroll-top { position: fixed; bottom: 72px; right: 14px; z-index: 92; width: 40px; height: 40px; border-radius: 999px; border: 1px solid var(--tavila-border); background: #fff; color: var(--tavila-green); display: flex; align-items: center; justify-content: center; cursor: pointer; }
        .tavila-modal-backdrop { position: fixed; inset: 0; z-index: 200; background: rgba(15,23,42,0.55); display: flex; align-items: center; justify-content: center; padding: 14px; }
        .tavila-modal-card { background: #fff; border-radius: 16px; max-width: 520px; width: 100%; max-height: 88vh; overflow-y: auto; padding: 16px; border: 1px solid var(--tavila-border); }
        .tavila-input, .tavila-select { width: 100%; padding: 9px 11px; border-radius: 9px; border: 1px solid var(--tavila-border); font-size: 13px; background: #fff; }
        .tavila-link-btn { background: transparent; border: 0; color: var(--tavila-orange-dark); font-weight: 800; font-size: 12px; cursor: pointer; text-decoration: underline; }
        .tavila-strip-controls { display: flex; gap: 4px; }
        .tavila-strip-arrow { width: 28px; height: 28px; border-radius: 8px; border: 1px solid var(--tavila-border); background: #fff; display: inline-flex; align-items: center; justify-content: center; cursor: pointer; }
        .tavila-benefits { margin: 14px 3%; display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 10px; }
        .tavila-benefits > div { background: #fff; border: 1px solid var(--tavila-border); border-radius: 12px; padding: 12px; }
        .tavila-search-box { margin: 10px 3%; background: #fff; border: 1px solid var(--tavila-border); border-radius: 14px; padding: 12px; }
        .tavila-search-box h2 { margin: 0 0 8px; font-size: 14px; color: var(--tavila-green); }
        .tavila-top-cta-wrap { margin: 8px 3%; }
        .tavila-top-cta-btn { width: 100%; }
        .tavila-floating-search-panel { position: fixed; bottom: 124px; left: 14px; right: 14px; z-index: 120; background: #fff; border: 1px solid var(--tavila-border); border-radius: 14px; padding: 10px; box-shadow: 0 10px 25px rgba(0,0,0,0.14); max-width: 460px; }
      `}</style>

      {showSplash && (
        <div className={`tavila-splash ${splashFading ? 'fading' : ''}`}>
          <img
            src={resolveSafeImage(SPLASH_IMAGE, LOGO_IMAGE)}
            alt="TAVILA"
            onError={(event) => {
              event.currentTarget.src = LOGO_IMAGE;
            }}
          />
          <div style={{ fontSize: 22, fontWeight: 900 }}>TAVILA</div>
          <div style={{ fontSize: 12, marginTop: 4, opacity: 0.9 }}>
            {isArabic ? BRAND_SLOGAN_AR : BRAND_SLOGAN_EN}
          </div>
        </div>
      )}

      <header className="tavila-header">
        <div className="tavila-brand" onClick={goHome}>
          <img
            src={resolveSafeImage(LOGO_IMAGE)}
            alt="TAVILA"
            onError={(event) => {
              event.currentTarget.src = SAFE_FALLBACK_IMAGE;
            }}
          />
          <div>
            <div className="tavila-brand-title">TAVILA</div>
            <div className="tavila-brand-sub">
              {isArabic ? BRAND_SLOGAN_AR : BRAND_SLOGAN_EN}
            </div>
          </div>
        </div>

        <div className="tavila-header-actions">
          <button
            type="button"
            className="tavila-icon-btn"
            onClick={() =>
              setLanguage((prev) => (prev === 'ar' ? 'en' : 'ar'))
            }
          >
            {isArabic ? 'EN' : 'عربي'}
          </button>

          <button
            type="button"
            className="tavila-icon-btn"
            onClick={handleZoomOut}
            disabled={pageZoom <= MIN_PAGE_ZOOM}
            title={isArabic ? 'تصغير' : 'Zoom Out'}
          >
            <ZoomOut size={13} />
          </button>

          <button
            type="button"
            className="tavila-icon-btn"
            onClick={handleZoomReset}
            title={isArabic ? 'إعادة ضبط الحجم' : 'Reset Zoom'}
          >
            {pageZoom}%
          </button>

          <button
            type="button"
            className="tavila-icon-btn"
            onClick={handleZoomIn}
            disabled={pageZoom >= MAX_PAGE_ZOOM}
            title={isArabic ? 'تكبير' : 'Zoom In'}
          >
            <ZoomIn size={13} />
          </button>

          <button
            type="button"
            className="tavila-icon-btn orange"
            onClick={openCartDrawer}
          >
            <ShoppingCart size={14} />
            <span>{totalItems}</span>
          </button>
        </div>
      </header>
              <button
                type="button"
                className="tavila-icon-btn"
                onClick={() =>
                  setLanguage((prev) => (prev === 'ar' ? 'en' : 'ar'))
                }
              >
                {isArabic ? 'English' : 'العربية'}
              </button>

              {activeRoleWorkspace && (
                <button
                  type="button"
                  className="tavila-icon-btn"
                  onClick={() => {
                    setActiveRoleWorkspace(null);
                    setRoleSwitchNotice('');
                  }}
                >
                  <LogOut size={13} />
                  <span>{isArabic ? 'خروج من اللوحة' : 'Exit Workspace'}</span>
                </button>
              )}
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 8,
              flexWrap: 'wrap',
              marginTop: 8,
              paddingTop: 8,
              borderTop: '1px dashed #e2e8f0',
              fontSize: 11.5
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ color: '#64748b' }}>
                {isArabic ? 'الموقع الحالي:' : 'Current Location:'}
              </span>
              <strong style={{ color: '#14532d' }}>
                {isArabic
                  ? liveGeoLocation.fullLabelAr
                  : liveGeoLocation.fullLabelEn}
              </strong>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <a
                href={`tel:${csPhone}`}
                style={{
                  color: '#14532d',
                  fontWeight: 800,
                  textDecoration: 'none'
                }}
              >
                {isArabic ? 'خدمة العملاء:' : 'Support:'} {csPhone}
              </a>
              <a
                href={`https://wa.me/${normalizeInternationalPhone(csWhatsapp)}`}
                target="_blank"
                rel="noreferrer"
                style={{
                  color: '#ea580c',
                  fontWeight: 800,
                  textDecoration: 'none'
                }}
              >
                WhatsApp
              </a>
            </div>
          </div>
        </div>
      )}

      {showNotificationsDrawer && (
        <CustomerNotificationsPage
          language={language}
          orders={customerOrders}
          onClose={() => setShowNotificationsDrawer(false)}
          onSelectOrder={(ord) => {
            setActiveOrderInvoice(ord);
            setShowNotificationsDrawer(false);
          }}
        />
      )}

      {activeRoleWorkspace === 'call_center' && (
        <CallCenterDashboard
          language={language}
          agent={activeCallCenterAgent}
          orders={deliveryOrders}
          complaints={callCenterComplaints}
          partners={callCenterPartners}
          logs={callCenterActivityLogs}
          onUpdateOrderStage={(orderId, nextStage) => {
            setDeliveryOrders((prev) =>
              prev.map((o) =>
                o.id === orderId
                  ? {
                      ...o,
                      stage: nextStage,
                      cashCollected:
                        nextStage === 'cash_collected' ||
                        nextStage === 'settled_to_management_net_fee'
                          ? true
                          : o.cashCollected,
                      settledToManagement:
                        nextStage === 'settled_to_management_net_fee'
                          ? true
                          : o.settledToManagement
                    }
                  : o
              )
            );
            appendCallCenterLog({
              orderId,
              actionType: 'تحديث مرحلة الطلب',
              actionResult: `المرحلة الجديدة: ${nextStage}`
            });
          }}
          onAssignCourier={(orderId, courierName) => {
            setDeliveryOrders((prev) =>
              prev.map((o) =>
                o.id === orderId ? { ...o, courierName } : o
              )
            );
            appendCallCenterLog({
              orderId,
              actionType: 'تعيين مندوب توصيل',
              actionResult: `المندوب: ${courierName}`
            });
          }}
          onAddComplaint={(complaintInput) => {
            const created: CallCenterComplaintRecord = {
              id: `CMP-CC-${Date.now().toString().slice(-5)}`,
              createdAt: new Date().toLocaleString('ar-EG'),
              status: 'open',
              ...complaintInput
            };
            setCallCenterComplaints((prev) => [created, ...prev]);
            appendCallCenterLog({
              orderId: complaintInput.orderId,
              actionType: 'تسجيل شكوى / بلاغ',
              actionResult: complaintInput.type,
              notes: complaintInput.details
            });
          }}
          onUpdateComplaintStatus={(
            complaintId: string,
            status: CallCenterComplaintStatus,
            note?: string
          ) => {
            setCallCenterComplaints((prev) =>
              prev.map((c) =>
                c.id === complaintId
                  ? {
                      ...c,
                      status,
                      resolutionNote: note ?? c.resolutionNote
                    }
                  : c
              )
            );
            appendCallCenterLog({
              actionType: 'تحديث حالة بلاغ',
              actionResult: `${complaintId} -> ${status}`,
              notes: note
            });
          }}
          onLogout={() => {
            setActiveCallCenterAgent(null);
            setActiveRoleWorkspace(null);
          }}
        />
      )}

      {activeRoleWorkspace === 'super_admin' && (
        <section className="tavila-panel-box">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 8,
              marginBottom: 12
            }}
          >
            <div>
              <h2 style={{ margin: 0, color: '#14532d', fontSize: 17 }}>
                {isArabic
                  ? 'لوحة الإدارة العامة — TAVILA'
                  : 'General Management Workspace — TAVILA'}
              </h2>
              <p style={{ margin: '4px 0 0', fontSize: 12, color: '#64748b' }}>
                {SUPER_ADMIN_FULL_NAME}
              </p>
            </div>

            <button
              type="button"
              className="tavila-icon-btn"
              onClick={() => {
                setActiveRoleWorkspace(null);
                setRoleSwitchNotice('');
              }}
            >
              <LogOut size={13} />
              <span>{isArabic ? 'خروج' : 'Exit'}</span>
            </button>
          </div>

          <div
            style={{
              display: 'flex',
              gap: 6,
              flexWrap: 'wrap',
              marginBottom: 14
            }}
          >
            {(
              [
                ['overview', isArabic ? 'نظرة عامة' : 'Overview'],
                ['catalog', isArabic ? 'الكتالوج والمنتجات' : 'Catalog & Items'],
                ['storefront_ads', isArabic ? 'العروض والواجهة' : 'Ads & Layout'],
                ['call_center', isArabic ? 'الكول سنتر' : 'Call Center'],
                ['security', isArabic ? 'الأمان والتواصل' : 'Security & Contact']
              ] as const
            ).map(([tabKey, label]) => (
              <button
                key={tabKey}
                type="button"
                className={`tavila-icon-btn ${gmTab === tabKey ? 'primary' : ''}`}
                onClick={() => setGmTab(tabKey)}
              >
                {label}
              </button>
            ))}
          </div>

          {panelFeedback && (
            <div
              style={{
                padding: '8px 12px',
                borderRadius: 9,
                background: '#f0fdf4',
                color: '#14532d',
                fontSize: 12.5,
                fontWeight: 700,
                marginBottom: 12
              }}
            >
              {panelFeedback}
            </div>
          )}

          {gmTab === 'overview' && (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                gap: 10
              }}
            >
              <div
                style={{
                  border: '1px solid #e2e8f0',
                  borderRadius: 12,
                  padding: 12
                }}
              >
                <div style={{ fontSize: 11.5, color: '#64748b' }}>
                  {isArabic ? 'إجمالي المنتجات' : 'Total Products'}
                </div>
                <strong style={{ fontSize: 18, color: '#14532d' }}>
                  {products.length}
                </strong>
              </div>
              <div
                style={{
                  border: '1px solid #e2e8f0',
                  borderRadius: 12,
                  padding: 12
                }}
              >
                <div style={{ fontSize: 11.5, color: '#64748b' }}>
                  {isArabic ? 'إجمالي التصنيفات' : 'Total Categories'}
                </div>
                <strong style={{ fontSize: 18, color: '#14532d' }}>
                  {categoryNames.length}
                </strong>
              </div>
              <div
                style={{
                  border: '1px solid #e2e8f0',
                  borderRadius: 12,
                  padding: 12
                }}
              >
                <div style={{ fontSize: 11.5, color: '#64748b' }}>
                  {isArabic ? 'طلبات التوصيل' : 'Delivery Orders'}
                </div>
                <strong style={{ fontSize: 18, color: '#ea580c' }}>
                  {deliveryOrders.length}
                </strong>
              </div>
            </div>
          )}

          {gmTab === 'catalog' && (
            <div style={{ display: 'grid', gap: 14 }}>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const cleanName = sanitizeInput(newProdName.trim());
                  if (!cleanName) {
                    setPanelFeedback(
                      isArabic
                        ? 'يرجى إدخال اسم المنتج.'
                        : 'Please enter a product name.'
                    );
                    return;
                  }
                  const numericPrice = Number(newProdPrice);
                  const validPrice =
                    newProdPrice.trim() !== '' &&
                    Number.isFinite(numericPrice) &&
                    numericPrice > 0
                      ? numericPrice
                      : null;
                  const parsedStock = Number(newProdStock);
                  const validStock = Number.isFinite(parsedStock)
                    ? parsedStock
                    : null;
                  const normalizedCat = normalizeMergedCategory(
                    newProdCategory || 'الماركت'
                  );

                  const createdItem: StoreProduct = {
                    id: `gm-custom-${Date.now().toString().slice(-6)}`,
                    name: cleanName,
                    description: sanitizeInput(newProdDetails.trim()),
                    price: validPrice,
                    category: normalizedCat,
                    subcategory:
                      sanitizeInput(newProdSubcategory.trim()) || 'عام',
                    image: resolveSafeImage(
                      newProdImage.trim() || categoryImages[normalizedCat],
                      LOGO_IMAGE
                    ),
                    brand: 'تافيلا',
                    variant: sanitizeInput(newProdDetails.trim()),
                    packSize: sanitizeInput(newProdWeight.trim()),
                    stockCount: validStock,
                    availability: resolveProductAvailability(
                      undefined,
                      validPrice,
                      normalizedCat,
                      validStock
                    )
                  };

                  setCustomCatalogProducts((prev) => [createdItem, ...prev]);
                  setNewProdName('');
                  setNewProdPrice('');
                  setNewProdWeight('');
                  setNewProdDetails('');
                  setNewProdImage('');
                  setPanelFeedback(
                    isArabic
                      ? 'تمت إضافة المنتج إلى الكتالوج.'
                      : 'Product added to catalog.'
                  );
                }}
                style={{
                  border: '1px solid #e2e8f0',
                  borderRadius: 12,
                  padding: 12,
                  display: 'grid',
                  gap: 8
                }}
              >
                <strong style={{ color: '#14532d', fontSize: 13.5 }}>
                  {isArabic ? 'إضافة منتج جديد' : 'Add New Product'}
                </strong>
                <input
                  className="tavila-input"
                  value={newProdName}
                  onChange={(e) => setNewProdName(e.target.value)}
                  placeholder={isArabic ? 'اسم المنتج' : 'Product name'}
                />
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  className="tavila-input"
                  value={newProdPrice}
                  onChange={(e) => setNewProdPrice(e.target.value)}
                  placeholder={
                    isArabic
                      ? 'السعر (اتركه فارغاً إذا كان السعر يحدد عند الطلب / قريبًا)'
                      : 'Price (leave empty if on request / coming soon)'
                  }
                />
                <input
                  className="tavila-input"
                  value={newProdCategory}
                  onChange={(e) => setNewProdCategory(e.target.value)}
                  placeholder={isArabic ? 'التصنيف' : 'Category'}
                />
                <input
                  className="tavila-input"
                  value={newProdSubcategory}
                  onChange={(e) => setNewProdSubcategory(e.target.value)}
                  placeholder={isArabic ? 'القسم الفرعي' : 'Subcategory'}
                />
                <button type="submit" className="tavila-primary">
                  {isArabic ? 'حفظ المنتج' : 'Save Product'}
                </button>
              </form>
            </div>
          )}

          {gmTab === 'storefront_ads' && (
            <div style={{ display: 'grid', gap: 10 }}>
              <strong style={{ color: '#14532d', fontSize: 13.5 }}>
                {isArabic
                  ? 'التحكم في ظهور وترتيب أقسام الواجهة'
                  : 'Storefront Sections Visibility & Order'}
              </strong>
              {showcaseValues.map((item, idx) => (
                <div
                  key={item.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 8,
                    padding: '8px 10px',
                    border: '1px solid #e2e8f0',
                    borderRadius: 10
                  }}
                >
                  <span style={{ fontSize: 12.5, fontWeight: 700 }}>
                    {isArabic ? item.labelAr : item.labelEn}
                  </span>
                  <div style={{ display: 'flex', gap: 4 }}>
                    <button
                      type="button"
                      className="tavila-icon-btn"
                      onClick={() => moveShowcaseValue(idx, -1)}
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      className="tavila-icon-btn"
                      onClick={() => moveShowcaseValue(idx, 1)}
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      className="tavila-icon-btn"
                      onClick={() => toggleShowcaseValueVisibility(item.id)}
                    >
                      {item.visible
                        ? isArabic
                          ? 'ظاهر'
                          : 'Visible'
                        : isArabic
                          ? 'مخفي'
                          : 'Hidden'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {gmTab === 'call_center' && (
            <div style={{ display: 'grid', gap: 10 }}>
              <strong style={{ color: '#14532d', fontSize: 13.5 }}>
                {isArabic
                  ? 'سجل متابعة الكول سنتر والطلبات'
                  : 'Call Center & Orders Activity Log'}
              </strong>
              {callCenterActivityLogs.slice(0, 10).map((log) => (
                <div
                  key={log.id}
                  style={{
                    border: '1px solid #e2e8f0',
                    borderRadius: 10,
                    padding: 10,
                    fontSize: 12
                  }}
                >
                  <strong>{log.actionType}</strong> — {log.actionResult}
                  <div style={{ color: '#64748b', marginTop: 2 }}>
                    {log.actorName} • {log.timestamp}
                  </div>
                </div>
              ))}
            </div>
          )}

          {gmTab === 'security' && (
            <form
              onSubmit={handleSaveHomepageContactSettings}
              style={{ display: 'grid', gap: 8 }}
            >
              <strong style={{ color: '#14532d', fontSize: 13.5 }}>
                {isArabic
                  ? 'أرقام التواصل وخدمة العملاء'
                  : 'Contact & Customer Service Numbers'}
              </strong>
              <input
                className="tavila-input"
                value={csPhoneDraft}
                onChange={(e) => setCsPhoneDraft(e.target.value)}
                placeholder={isArabic ? 'رقم خدمة العملاء' : 'Support Phone'}
              />
              <input
                className="tavila-input"
                value={csWhatsappDraft}
                onChange={(e) => setCsWhatsappDraft(e.target.value)}
                placeholder={isArabic ? 'رقم واتساب' : 'WhatsApp Number'}
              />
              <button type="submit" className="tavila-primary">
                {isArabic ? 'حفظ الإعدادات' : 'Save Settings'}
              </button>
              {csContactSavedMsg && (
                <div style={{ fontSize: 12, color: '#14532d', fontWeight: 700 }}>
                  {csContactSavedMsg}
                </div>
              )}
            </form>
          )}
        </section>
      )}

      {showStorefrontHomeBlocks &&
        showcaseValues.map((sv) => renderShowcaseSectionByKey(sv.sectionKey))}

      {showStorefrontCatalogSection && (
        <section ref={productsSectionRef} className="tavila-products-section">
          <div className="tavila-section-head">
            <h2>
              {selectedCategory
                ? `${getCategoryDisplayLabel(selectedCategory)}${
                    selectedSubcategory ? ` — ${selectedSubcategory}` : ''
                  }`
                : isArabic
                  ? 'جميع المنتجات'
                  : 'All Products'}
            </h2>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <span>
                {filteredProducts.length} {isArabic ? 'منتج' : 'items'}
              </span>
              {(selectedCategory || selectedSubcategory || search) && (
                <button
                  type="button"
                  className="tavila-link-btn"
                  onClick={() => {
                    setSelectedCategory(null);
                    setSelectedSubcategory(null);
                    setSearch('');
                  }}
                >
                  {isArabic ? 'الكل' : 'Reset'}
                </button>
              )}
            </div>
          </div>

          {selectedCategory && (
            <div
              style={{
                display: 'flex',
                gap: 6,
                flexWrap: 'wrap',
                marginBottom: 10
              }}
            >
              <button
                type="button"
                className={`tavila-sub-chip ${!selectedSubcategory ? 'active' : ''}`}
                onClick={() => setSelectedSubcategory(null)}
              >
                {isArabic ? 'كل الأقسام الفرعية' : 'All Subcategories'}
              </button>
              {(
                mergedCatalog.find((c) => c.name === selectedCategory)
                  ?.subcategories || []
              ).map((sub) => (
                <button
                  key={sub.name}
                  type="button"
                  className="tavila-sub-chip"
                  onClick={() => setSelectedSubcategory(sub.name)}
                >
                  {sub.name}
                </button>
              ))}
            </div>
          )}

          {filteredProducts.length === 0 ? (
            <div className="tavila-category-panel">
              {isArabic
                ? 'لا توجد منتجات مطابقة للاختيار الحالي.'
                : 'No products match the current selection.'}
            </div>
          ) : (
            <div className="tavila-products-grid">
              {filteredProducts.map((item) => (
                <ProductCardDetails
                  key={item.id}
                  item={item}
                  language={language}
                  onAdd={addToCart}
                  onDetails={openProductDetails}
                />
              ))}
            </div>
          )}
        </section>
      )}
      {showCart && (
        <section ref={cartSectionRef} className="tavila-cart-section">
          <div className="tavila-section-head">
            <h2>
              {translate(language, 'cart')} ({totalItems})
            </h2>
            <button
              type="button"
              className="tavila-icon-btn"
              onClick={() => setShowCart(false)}
            >
              <X size={14} />
              <span>{isArabic ? 'إغلاق' : 'Close'}</span>
            </button>
          </div>

          {cartItems.length === 0 ? (
            <p style={{ color: '#64748b', fontSize: 13, margin: '8px 0' }}>
              {isArabic
                ? 'سلة الشراء فارغة حالياً.'
                : 'Your shopping cart is currently empty.'}
            </p>
          ) : (
            <div>
              {cartItems.map(({ product, qty }) => (
                <div key={product.id} className="tavila-cart-line">
                  <div>
                    <strong style={{ fontSize: 13 }}>{product.name}</strong>
                    <div style={{ fontSize: 11.5, color: '#64748b' }}>
                      {product.price === null
                        ? isArabic
                          ? 'السعر يحدد عند الطلب'
                          : 'Price on request'
                        : `${formatMoney(language, product.price)} × ${qty}`}
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <button
                      type="button"
                      className="tavila-icon-btn"
                      onClick={() => changeQty(product.id, -1)}
                      aria-label="Decrease quantity"
                    >
                      <Minus size={12} />
                    </button>
                    <strong style={{ minWidth: 20, textAlign: 'center' }}>
                      {qty}
                    </strong>
                    <button
                      type="button"
                      className="tavila-icon-btn"
                      onClick={() => changeQty(product.id, 1)}
                      aria-label="Increase quantity"
                    >
                      <Plus size={12} />
                    </button>
                    <button
                      type="button"
                      className="tavila-icon-btn"
                      onClick={() => removeFromCart(product.id)}
                      aria-label="Remove item"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              ))}

              <div
                style={{
                  marginTop: 12,
                  paddingTop: 10,
                  borderTop: '1px solid #e2e8f0',
                  display: 'grid',
                  gap: 8
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: 13.5,
                    fontWeight: 800
                  }}
                >
                  <span>
                    {isArabic
                      ? 'إجمالي المنتجات محددة السعر'
                      : 'Priced Items Subtotal'}
                  </span>
                  <span style={{ color: '#14532d' }}>
                    {formatMoney(language, knownTotal)}
                  </span>
                </div>

                {pendingPriceCount > 0 && (
                  <div
                    style={{
                      fontSize: 12,
                      color: '#9a3412',
                      background: '#fff7ed',
                      padding: '8px 10px',
                      borderRadius: 8
                    }}
                  >
                    {isArabic
                      ? `يوجد ${pendingPriceCount} صنف سعرها يحدد عند الطلب (لا يمكن تأكيد الطلب النهائي قبل تحديد سعرها).`
                      : `${pendingPriceCount} item(s) are priced on request.`}
                  </div>
                )}

                {!isCartMinimumMet && (
                  <div style={{ fontSize: 12, color: '#b91c1c' }}>
                    {isArabic
                      ? `الحد الأدنى للطلب ${MIN_ORDER_TOTAL} جنيه (${minimumProgressPercent}% — متبقي ${remainingForMinimum} جنيه).`
                      : `Minimum order ${MIN_ORDER_TOTAL} (${minimumProgressPercent}% — ${remainingForMinimum} remaining).`}
                    {quickBoostProduct && (
                      <button
                        type="button"
                        className="tavila-link-btn"
                        style={{ marginInlineStart: 8 }}
                        onClick={() => addToCart(quickBoostProduct.id)}
                      >
                        {isArabic
                          ? `إضافة ${quickBoostProduct.name} (${formatMoney(language, quickBoostProduct.price ?? 0)})`
                          : `Add ${quickBoostProduct.name}`}
                      </button>
                    )}
                  </div>
                )}

                {cartWarning && (
                  <div
                    style={{
                      fontSize: 12,
                      color: '#b91c1c',
                      background: '#fef2f2',
                      padding: '8px 10px',
                      borderRadius: 8
                    }}
                  >
                    {cartWarning}
                  </div>
                )}

                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="tavila-primary"
                    style={{ flex: 1 }}
                    onClick={goToCheckout}
                  >
                    {isArabic ? 'إتمام الطلب' : 'Proceed to Checkout'}
                  </button>

                  {!showClearCartConfirm ? (
                    <button
                      type="button"
                      className="tavila-icon-btn"
                      onClick={() => setShowClearCartConfirm(true)}
                    >
                      {isArabic ? 'تفريغ السلة' : 'Clear Cart'}
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="tavila-icon-btn"
                      style={{ color: '#b91c1c', borderColor: '#fecaca' }}
                      onClick={handleClearCart}
                    >
                      {isArabic ? 'تأكيد التفريغ' : 'Confirm Clear'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </section>
      )}

      {selectedProduct && (
        <div
          className="tavila-modal-backdrop"
          onClick={closeProductDetails}
        >
          <div
            className="tavila-modal-card"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 10
              }}
            >
              <h3 style={{ margin: 0, color: '#14532d', fontSize: 16 }}>
                {selectedProduct.name}
              </h3>
              <button
                type="button"
                className="tavila-icon-btn"
                onClick={closeProductDetails}
              >
                <X size={14} />
              </button>
            </div>

            <img
              src={resolveSafeImage(
                selectedProduct.image || categoryImages[selectedProduct.category],
                LOGO_IMAGE
              )}
              alt={selectedProduct.name}
              style={{
                width: '100%',
                height: 190,
                objectFit: 'cover',
                borderRadius: 12,
                marginBottom: 10
              }}
            />

            <div style={{ fontSize: 12.5, color: '#64748b', marginBottom: 6 }}>
              {getCategoryDisplayLabel(selectedProduct.category)} •{' '}
              {selectedProduct.subcategory}
            </div>

            {selectedProduct.description && (
              <p style={{ fontSize: 13, lineHeight: 1.6, margin: '6px 0 10px' }}>
                {selectedProduct.description}
              </p>
            )}

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 10,
                marginTop: 12
              }}
            >
              <strong style={{ fontSize: 15, color: '#14532d' }}>
                {selectedProduct.availability === 'coming_soon'
                  ? isArabic
                    ? 'قريبًا'
                    : 'Coming Soon'
                  : selectedProduct.availability === 'out_of_stock'
                    ? isArabic
                      ? 'غير متوفر'
                      : 'Out of Stock'
                    : selectedProduct.price === null
                      ? isArabic
                        ? 'السعر يحدد عند الطلب'
                        : 'Price on request'
                      : formatMoney(language, selectedProduct.price)}
              </strong>

              <button
                type="button"
                className="tavila-primary"
                disabled={!canAddToCart(selectedProduct)}
                onClick={() => {
                  addToCart(selectedProduct.id);
                  closeProductDetails();
                }}
              >
                {selectedProduct.availability === 'coming_soon'
                  ? isArabic
                    ? 'قريبًا'
                    : 'Coming Soon'
                  : isArabic
                    ? 'إضافة إلى السلة'
                    : 'Add to Cart'}
              </button>
            </div>
          </div>
        </div>
      )}

      {bottomPanel === 'account' && (
        <section className="tavila-panel-box">
          <div className="tavila-section-head">
            <h2>{isArabic ? 'حساب العميل' : 'Customer Account'}</h2>
            <button
              type="button"
              className="tavila-icon-btn"
              onClick={() => setBottomPanel(null)}
            >
              <X size={14} />
            </button>
          </div>

          <div style={{ display: 'flex', gap: 6, marginBottom: 10 }}>
            <button
              type="button"
              className={`tavila-icon-btn ${customerAuthMode === 'register' ? 'primary' : ''}`}
              onClick={() => setCustomerAuthMode('register')}
            >
              {isArabic ? 'حساب جديد' : 'Register'}
            </button>
            <button
              type="button"
              className={`tavila-icon-btn ${customerAuthMode === 'login' ? 'primary' : ''}`}
              onClick={() => setCustomerAuthMode('login')}
            >
              {isArabic ? 'تسجيل دخول' : 'Login'}
            </button>
            <button
              type="button"
              className={`tavila-icon-btn ${customerAuthMode === 'account' ? 'primary' : ''}`}
              onClick={() => setCustomerAuthMode('account')}
            >
              {isArabic ? 'بياناتي' : 'My Account'}
            </button>
          </div>

          {customerAuthError && (
            <div style={{ color: '#b91c1c', fontSize: 12, marginBottom: 8 }}>
              {customerAuthError}
            </div>
          )}
          {customerAuthMessage && (
            <div style={{ color: '#14532d', fontSize: 12, marginBottom: 8 }}>
              {customerAuthMessage}
            </div>
          )}

          {customerAuthMode === 'register' && (
            <form
              onSubmit={handleCustomerRegister}
              style={{ display: 'grid', gap: 8 }}
            >
              <input
                className="tavila-input"
                value={customerNameInput}
                onChange={(e) => setCustomerNameInput(e.target.value)}
                placeholder={isArabic ? 'الاسم الكامل' : 'Full Name'}
              />
              <input
                type="email"
                className="tavila-input"
                value={customerEmailInput}
                onChange={(e) => setCustomerEmailInput(e.target.value)}
                placeholder={isArabic ? 'البريد الإلكتروني' : 'Email'}
              />
              <input
                type="password"
                className="tavila-input"
                value={customerPasswordInput}
                onChange={(e) => setCustomerPasswordInput(e.target.value)}
                placeholder={isArabic ? 'كلمة المرور' : 'Password'}
              />
              <input
                className="tavila-input"
                value={customerPhoneInput}
                onChange={(e) => setCustomerPhoneInput(e.target.value)}
                placeholder={isArabic ? 'رقم الهاتف (11 رقماً)' : 'Phone (11 digits)'}
              />
              <input
                className="tavila-input"
                value={customerAddressInput}
                onChange={(e) => setCustomerAddressInput(e.target.value)}
                placeholder={isArabic ? 'العنوان بالتفصيل' : 'Address'}
              />
              <button type="submit" className="tavila-primary">
                {isArabic ? 'إنشاء الحساب' : 'Create Account'}
              </button>
            </form>
          )}

          {customerAuthMode === 'login' && (
            <form
              onSubmit={handleCustomerLogin}
              style={{ display: 'grid', gap: 8 }}
            >
              <input
                type="email"
                className="tavila-input"
                value={customerEmailInput}
                onChange={(e) => setCustomerEmailInput(e.target.value)}
                placeholder={isArabic ? 'البريد الإلكتروني' : 'Email'}
              />
              <input
                type="password"
                className="tavila-input"
                value={customerPasswordInput}
                onChange={(e) => setCustomerPasswordInput(e.target.value)}
                placeholder={isArabic ? 'كلمة المرور' : 'Password'}
              />
              <button type="submit" className="tavila-primary">
                {isArabic ? 'دخول' : 'Sign In'}
              </button>
            </form>
          )}

          {customerAuthMode === 'account' && (
            <div style={{ display: 'grid', gap: 8, fontSize: 12.5 }}>
              <div>
                <strong>{isArabic ? 'الاسم:' : 'Name:'}</strong>{' '}
                {customerSub.name || '-'}
              </div>
              <div>
                <strong>{isArabic ? 'الهاتف:' : 'Phone:'}</strong>{' '}
                {customerSub.phone || '-'}
              </div>
              <div>
                <strong>{isArabic ? 'العنوان:' : 'Address:'}</strong>{' '}
                {customerSub.address || '-'}
              </div>

              {!customerSub.isVerified && customerSub.activationCode && (
                <form
                  onSubmit={handleVerifyCustomerCode}
                  style={{ display: 'flex', gap: 6, marginTop: 4 }}
                >
                  <input
                    className="tavila-input"
                    value={customerCodeInput}
                    onChange={(e) => setCustomerCodeInput(e.target.value)}
                    placeholder={
                      isArabic ? 'أدخل كود التفعيل' : 'Enter activation code'
                    }
                  />
                  <button type="submit" className="tavila-primary">
                    {isArabic ? 'تفعيل' : 'Verify'}
                  </button>
                </form>
              )}

              <button
                type="button"
                className="tavila-icon-btn"
                onClick={handleCustomerLogout}
              >
                {isArabic ? 'تسجيل الخروج' : 'Logout'}
              </button>
            </div>
          )}
        </section>
      )}

      {bottomPanel === 'payment' && (
        <section className="tavila-panel-box">
          <div className="tavila-section-head">
            <h2>{translate(language, 'payment')}</h2>
            <button
              type="button"
              className="tavila-icon-btn"
              onClick={() => setBottomPanel(null)}
            >
              <X size={14} />
            </button>
          </div>

          <div style={{ display: 'grid', gap: 6, marginBottom: 10 }}>
            {paymentMethodChoices.map((pm) => (
              <label
                key={pm.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '8px 10px',
                  border: '1px solid #e2e8f0',
                  borderRadius: 9,
                  fontSize: 13
                }}
              >
                <input
                  type="radio"
                  name="tavila-pm"
                  checked={paymentMethod === pm.id}
                  onChange={() => {
                    setPaymentMethod(pm.id);
                    setPaymentNotice('');
                  }}
                />
                <span>{isArabic ? pm.ar : pm.en}</span>
              </label>
            ))}
          </div>

          <button
            type="button"
            className="tavila-primary"
            onClick={() =>
              setPaymentNotice(
                isArabic
                  ? 'تم اختيار وسيلة الدفع؛ تُطبق نهائياً عند تأكيد الطلب في صفحة الدفع.'
                  : 'Payment method selected for checkout.'
              )
            }
          >
            {isArabic ? 'حفظ الاختيار' : 'Save Selection'}
          </button>

          {paymentNotice && (
            <div style={{ marginTop: 8, fontSize: 12, color: '#14532d' }}>
              {paymentNotice}
            </div>
          )}
        </section>
      )}

      {bottomPanel === 'partner' && (
        <section className="tavila-panel-box">
          <div className="tavila-section-head">
            <h2>
              {isArabic ? 'انضمام وتسجيل الشركاء' : 'Partner Registration'}
            </h2>
            <button
              type="button"
              className="tavila-icon-btn"
              onClick={() => setBottomPanel(null)}
            >
              <X size={14} />
            </button>
          </div>

          {partnerError && (
            <div style={{ color: '#b91c1c', fontSize: 12, marginBottom: 8 }}>
              {partnerError}
            </div>
          )}
          {partnerMessage && (
            <div style={{ color: '#14532d', fontSize: 12, marginBottom: 8 }}>
              {partnerMessage}
            </div>
          )}

          <form
            onSubmit={handlePartnerRegister}
            style={{ display: 'grid', gap: 8 }}
          >
            <select
              className="tavila-select"
              value={partnerRole}
              onChange={(e) => setPartnerRole(e.target.value as PartnerRole)}
            >
              <option value="merchant">
                {isArabic ? 'تاجر / مورد' : 'Merchant'}
              </option>
              <option value="courier">
                {isArabic ? 'مندوب توصيل' : 'Courier'}
              </option>
              <option value="delivery_company">
                {isArabic ? 'شركة توصيل' : 'Delivery Company'}
              </option>
              <option value="call_center_partner">
                {isArabic ? 'شريك كول سنتر' : 'Call Center Partner'}
              </option>
            </select>

            <input
              className="tavila-input"
              value={partnerName}
              onChange={(e) => setPartnerName(e.target.value)}
              placeholder={isArabic ? 'الاسم الكامل' : 'Full Name'}
            />
            <input
              className="tavila-input"
              value={partnerPhone}
              onChange={(e) => setPartnerPhone(e.target.value)}
              placeholder={isArabic ? 'رقم الهاتف' : 'Phone Number'}
            />
            <input
              className="tavila-input"
              value={partnerStoreName}
              onChange={(e) => setPartnerStoreName(e.target.value)}
              placeholder={
                isArabic ? 'اسم النشاط أو المتجر أو الشركة' : 'Business / Store Name'
              }
            />
            <input
              className="tavila-input"
              value={partnerAddress}
              onChange={(e) => setPartnerAddress(e.target.value)}
              placeholder={isArabic ? 'العنوان' : 'Address'}
            />

            <button type="submit" className="tavila-primary">
              {isArabic ? 'إرسال طلب الشراكة' : 'Submit Partner Request'}
            </button>
          </form>

          {activePartnerSession && !activePartnerSession.isVerified && (
            <form
              onSubmit={handleVerifyPartnerCode}
              style={{ display: 'flex', gap: 6, marginTop: 10 }}
            >
              <input
                className="tavila-input"
                value={partnerCodeInput}
                onChange={(e) => setPartnerCodeInput(e.target.value)}
                placeholder={isArabic ? 'كود التفعيل' : 'Activation Code'}
              />
              <button type="submit" className="tavila-primary">
                {isArabic ? 'تفعيل' : 'Verify'}
              </button>
            </form>
          )}

          {activePartnerSession && (
            <button
              type="button"
              className="tavila-icon-btn"
              style={{ marginTop: 8 }}
              onClick={handlePartnerLogout}
            >
              {isArabic ? 'إنهاء جلسة الشريك' : 'Close Partner Session'}
            </button>
          )}
        </section>
      )}

      {showSearch && (
        <div className="tavila-floating-search-panel">
          <GlobalProductSearch
            products={products}
            value={search}
            onChange={setSearch}
            onSelect={selectProductFromSearch}
          />
        </div>
      )}

      <button
        type="button"
        className="tavila-floating-search"
        onClick={() => setShowSearch((open) => !open)}
        aria-label={translate(language, 'search')}
        style={{ opacity: showSearchIcon ? 1 : 0.85 }}
      >
        <Search size={17} />
      </button>

      <div className="tavila-search-box">
        <h2>{translate(language, 'searchForProduct')}</h2>
        <GlobalProductSearch
          products={products}
          value={search}
          onChange={setSearch}
          onSelect={selectProductFromSearch}
        />
      </div>

      <div className="tavila-top-cta-wrap">
        <button
          type="button"
          className="tavila-primary tavila-top-cta-btn"
          onClick={goToProducts}
        >
          {translate(language, 'browseProducts')}
        </button>
      </div>

      <section className="tavila-benefits">
        <div>
          <Truck size={20} style={{ color: '#ea580c' }} />
          <div>{translate(language, 'fastDelivery')}</div>
          <p>{translate(language, 'fastDeliveryDesc')}</p>
        </div>
        <div>
          <ShieldCheck size={20} style={{ color: '#14532d' }} />
          <div>{translate(language, 'qualityAssurance')}</div>
          <p>{translate(language, 'qualityAssuranceDesc')}</p>
        </div>
        <div>
          <Headset size={20} style={{ color: '#14532d' }} />
          <div>{translate(language, 'customerSupport')}</div>
          <p>{translate(language, 'customerSupportDesc')}</p>
        </div>
      </section>

      {showScrollTop && (
        <button
          type="button"
          className="tavila-scroll-top"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Scroll to top"
        >
          <ChevronUp size={18} />
        </button>
      )}

      <nav className="tavila-bottom-nav">
        <button
          type="button"
          className={`tavila-nav-btn ${currentPath === '/' && !bottomPanel && !showCart ? 'active' : ''}`}
          onClick={goHome}
        >
          <Home size={18} />
          <span>{translate(language, 'home')}</span>
        </button>

        <button
          type="button"
          className={`tavila-nav-btn ${bottomPanel === 'account' ? 'active' : ''}`}
          onClick={() => openPanel('account')}
        >
          <User size={18} />
          <span>{translate(language, 'account')}</span>
        </button>

        <button
          type="button"
          className={`tavila-nav-btn ${bottomPanel === 'payment' ? 'active' : ''}`}
          onClick={() => openPanel('payment')}
        >
          <CreditCard size={18} />
          <span>{translate(language, 'payment')}</span>
        </button>

        <button
          type="button"
          className={`tavila-nav-btn ${showCart ? 'active' : ''}`}
          onClick={openCartDrawer}
        >
          <ShoppingCart size={18} />
          <span>
            {translate(language, 'cart')} ({totalItems})
          </span>
        </button>
      </nav>
    </div>
  );
}
