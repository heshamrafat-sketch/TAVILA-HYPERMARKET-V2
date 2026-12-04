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
  ArrowLeft,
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
import Checkout from './Checkout';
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
  valueText: string;
  sectionKey:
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

const createTavilaBrandDataUrl = (): string => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="420" viewBox="0 0 800 420">
    <defs>
      <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#fffaf5"/>
        <stop offset="55%" stop-color="#ffffff"/>
        <stop offset="100%" stop-color="#fff7ed"/>
      </linearGradient>
      <linearGradient id="greenGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#16a34a"/>
        <stop offset="100%" stop-color="#14532d"/>
      </linearGradient>
      <linearGradient id="orangeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#f97316"/>
        <stop offset="100%" stop-color="#ea580c"/>
      </linearGradient>
    </defs>
    <rect width="800" height="420" rx="28" fill="url(#bgGrad)" stroke="#fed7aa" stroke-width="4"/>
    <path d="M 110 92 L 155 92 L 180 185 L 440 185 L 470 112 L 210 112" fill="none" stroke="url(#greenGrad)" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="215" cy="212" r="16" fill="url(#greenGrad)"/>
    <circle cx="405" cy="212" r="16" fill="url(#greenGrad)"/>
    <path d="M 520 120 Q 595 85 655 135 Q 585 155 520 120 Z" fill="url(#greenGrad)"/>
    <path d="M 560 95 Q 645 55 695 105 Q 625 130 560 95 Z" fill="#22c55e"/>
    <path d="M 65 142 L 135 142" stroke="url(#orangeGrad)" stroke-width="9" stroke-linecap="round"/>
    <path d="M 85 166 L 145 166" stroke="#f97316" stroke-width="7" stroke-linecap="round"/>
    <text x="400" y="255" text-anchor="middle" font-family="'Cairo', Arial, sans-serif" font-size="88" font-weight="900" fill="url(#greenGrad)">TAVILA</text>
    <path d="M 180 232 Q 395 182 545 198 Q 375 215 180 232 Z" fill="url(#orangeGrad)"/>
    <text x="400" y="328" text-anchor="middle" font-family="'Cairo', Arial, sans-serif" font-size="56" font-weight="900" fill="url(#greenGrad)">تافيلا</text>
    <rect x="155" y="346" width="490" height="46" rx="23" fill="url(#orangeGrad)"/>
    <text x="400" y="376" text-anchor="middle" font-family="'Cairo', Arial, sans-serif" font-size="23" font-weight="800" fill="#ffffff">عبر TAVILA إليك مباشرة • كل احتياجاتك في مكان واحد</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
};

const TAVILA_BRAND_IMAGE = createTavilaBrandDataUrl();
const LOGO_IMAGE = TAVILA_BRAND_IMAGE;
const HERO_IMAGE = TAVILA_BRAND_IMAGE;
const SPLASH_IMAGE = TAVILA_BRAND_IMAGE;
const SAFE_FALLBACK_IMAGE = TAVILA_BRAND_IMAGE;
const ATTACHED_BRAND_BANNER = TAVILA_BRAND_IMAGE;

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

const resolveSafeImage = (
  src: string | null | undefined,
  fallback = TAVILA_BRAND_IMAGE
): string => {
  if (!src || !src.trim()) return fallback;
  const clean = src.trim();
  if (
    clean.startsWith('data:image/') ||
    clean.startsWith('blob:') ||
    clean.startsWith('/') ||
    clean.startsWith('https://') ||
    clean.startsWith('http://')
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
    imageUrl: TAVILA_BRAND_IMAGE,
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
    imageUrl: TAVILA_BRAND_IMAGE,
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
    imageUrl: TAVILA_BRAND_IMAGE,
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
    valueText: 'قيمة 1 • الصدارة',
    sectionKey: 'banner',
    visible: true
  },
  {
    id: 'SV-2',
    labelAr: 'إعلان انضمام الشركاء',
    labelEn: 'Partner Join Banner',
    valueText: 'قيمة 2 • الشراكة',
    sectionKey: 'partner_cta',
    visible: true
  },
  {
    id: 'SV-3',
    labelAr: 'شبكة الأقسام الرئيسية',
    labelEn: 'Main Categories Grid',
    valueText: 'قيمة 3 • الأقسام',
    sectionKey: 'main_cats',
    visible: true
  },
  {
    id: 'SV-4',
    labelAr: 'شريط المنتجات المميزة',
    labelEn: 'Featured Products Strip',
    valueText: 'قيمة 4 • المنتجات',
    sectionKey: 'featured_products',
    visible: true
  },
  {
    id: 'SV-5',
    labelAr: 'تصنيفات تهمك (الأعلى مبيعاً)',
    labelEn: 'Categories You May Like',
    valueText: 'قيمة 5 • الأعلى مبيعاً',
    sectionKey: 'interesting_cats',
    visible: true
  },
  {
    id: 'SV-6',
    labelAr: 'بطاقة ترقبوا الافتتاح',
    labelEn: 'Opening Soon Card',
    valueText: 'قيمة 6 • الافتتاح',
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
  الماركت: TAVILA_BRAND_IMAGE,
  الأغذية: TAVILA_BRAND_IMAGE,
  'الملابس الرجالي': TAVILA_BRAND_IMAGE,
  'الملابس الحريمي': TAVILA_BRAND_IMAGE,
  اللانجيري: TAVILA_BRAND_IMAGE,
  'ملابس الأطفال': TAVILA_BRAND_IMAGE,
  الأحذية: TAVILA_BRAND_IMAGE,
  'الشنط الحريمي': TAVILA_BRAND_IMAGE,
  'شنط المدارس والسفر': TAVILA_BRAND_IMAGE,
  إكسسوارات: TAVILA_BRAND_IMAGE,
  المكياج: TAVILA_BRAND_IMAGE,
  إلكترونيات: TAVILA_BRAND_IMAGE,
  'الخضروات والفاكهة': TAVILA_BRAND_IMAGE,
  'اللحوم والدواجن': TAVILA_BRAND_IMAGE,
  'الأسماك والمأكولات البحرية': TAVILA_BRAND_IMAGE,
  'الألبان والجبن': TAVILA_BRAND_IMAGE,
  'البقالة والحبوب': TAVILA_BRAND_IMAGE,
  'المشروبات والعصائر': TAVILA_BRAND_IMAGE,
  المجمدات: TAVILA_BRAND_IMAGE,
  'المخبوزات والمعجنات': TAVILA_BRAND_IMAGE,
  'الحلويات والآيس كريم': TAVILA_BRAND_IMAGE,
  'المنظفات والمنزل': TAVILA_BRAND_IMAGE,
  'العناية الشخصية': TAVILA_BRAND_IMAGE,
  'التسالي والمقرمشات والشيبس': TAVILA_BRAND_IMAGE,
  'المياه الغازية': TAVILA_BRAND_IMAGE
};

const requestedSectionProducts: StoreProduct[] = [
  {
    id: 'mkt-top-1',
    name: 'سلة أساسيات الماركت اليومية',
    description: 'أرز + زيت + سكر + ألبان وحلويات الماركت',
    price: 220,
    category: 'الماركت',
    subcategory: 'أساسيات الماركت',
    image: TAVILA_BRAND_IMAGE,
    brand: 'تافيلا ماركت',
    variant: 'باقة يومية متكاملة',
    packSize: '5 أصناف',
    availability: 'available'
  },
  {
    id: 'men-1',
    name: 'تيشيرت قطن رجالي سادة',
    description: 'قطن 100% مريح للارتداء اليومي',
    price: 240,
    category: 'الملابس الرجالي',
    subcategory: 'تيشيرتات وقمصان رجالي',
    image: TAVILA_BRAND_IMAGE,
    brand: 'تافيلا ستايل',
    variant: 'قصة عادية',
    packSize: 'مقاسات M-XXL',
    availability: 'available'
  },
  {
    id: 'women-1',
    name: 'بلوزة حريمي عصرية أنيقة',
    description: 'خامة ناعمة وانسيابية للإطلالات اليومية',
    price: 360,
    category: 'الملابس الحريمي',
    subcategory: 'بلوزات وفساتين حريمي',
    image: TAVILA_BRAND_IMAGE,
    brand: 'تافيلا مودا',
    variant: 'قصة أنيقة',
    packSize: 'مقاسات S-XL',
    availability: 'available'
  },
  {
    id: 'ling-1',
    name: 'طقم لانجيري دانتيل ناعم',
    description: 'خامة ناعمة ومريحة بتفاصيل دانتيل راقية',
    price: 320,
    category: 'اللانجيري',
    subcategory: 'أطقم لانجيري ناعمة',
    image: TAVILA_BRAND_IMAGE,
    brand: 'تافيلا سوفت',
    variant: 'دانتيل ناعم',
    packSize: 'مقاسات S-L',
    availability: 'available'
  },
  {
    id: 'kids-1',
    name: 'طقم أطفال ولادي قطن',
    description: 'قطن لطيف على بشرة الأطفال ومناسب للحركة',
    price: 260,
    category: 'ملابس الأطفال',
    subcategory: 'ملابس أولاد وبنات أطفال',
    image: TAVILA_BRAND_IMAGE,
    brand: 'تافيلا كيدز',
    variant: 'قطن مريح',
    packSize: 'أعمار 2-10 سنوات',
    availability: 'available'
  },
  {
    id: 'shoe-w-1',
    name: 'حذاء حريمي مريح للمشي',
    description: 'نعل مرن وخفيف للراحة اليومية',
    price: 490,
    category: 'الأحذية',
    subcategory: 'أحذية حريمي',
    image: TAVILA_BRAND_IMAGE,
    brand: 'تافيلا شوز',
    variant: 'حريمي',
    packSize: 'مقاسات 36-41',
    availability: 'available'
  },
  {
    id: 'wbag-1',
    name: 'شنطة كروس بودي حريمي أنيقة',
    description: 'تصميم عصري عملي للخروج والعمل',
    price: 450,
    category: 'الشنط الحريمي',
    subcategory: 'شنط كروس وتوت حريمي',
    image: TAVILA_BRAND_IMAGE,
    brand: 'تافيلا باجز',
    variant: 'كروس حريمي',
    packSize: 'متوسط',
    availability: 'available'
  },
  {
    id: 'tbag-1',
    name: 'حقيبة ظهر مدرسية مبطنة',
    description: 'أحزمة مبطنة مريحة للكتب والأدوات المدرسية',
    price: 380,
    category: 'شنط المدارس والسفر',
    subcategory: 'شنط مدارس',
    image: TAVILA_BRAND_IMAGE,
    brand: 'تافيلا ترافيل',
    variant: 'شنطة مدرسة',
    packSize: 'حجم مدرسي',
    availability: 'available'
  },
  {
    id: 'acc-1',
    name: 'ساعة يد عصرية كلاسيك',
    description: 'تصميم أنيق للاستخدام اليومي والمناسبات',
    price: 590,
    category: 'إكسسوارات',
    subcategory: 'ساعات ومجوهرات ونظارات',
    image: TAVILA_BRAND_IMAGE,
    brand: 'تافيلا أكسسواريز',
    variant: 'ساعة يد',
    packSize: 'قطعة واحدة',
    availability: 'available'
  },
  {
    id: 'mkp-1',
    name: 'باليت مكياج متكاملة للعيون والوجه',
    description: 'ألوان غنية وثابتة لإطلالة جذابة',
    price: 310,
    category: 'المكياج',
    subcategory: 'مستحضرات تجميل ومكياج يومي',
    image: TAVILA_BRAND_IMAGE,
    brand: 'تافيلا بيوتي',
    variant: 'مكياج يومي',
    packSize: 'قطعة واحدة',
    availability: 'available'
  },
  {
    id: 'elec-1',
    name: 'سماعة بلوتوث لاسلكية',
    description: 'صوت نقي واتصال مستقر للاستماع والمكالمات',
    price: 680,
    category: 'إلكترونيات',
    subcategory: 'سماعات وشواحن وأجهزة ذكية',
    image: TAVILA_BRAND_IMAGE,
    brand: 'تافيلا تك',
    variant: 'لاسلكية',
    packSize: 'قطعة واحدة',
    availability: 'available'
  }
];

const defaultMarketPriceByCategory: Record<string, number> = {
  الماركت: 55,
  الأغذية: 65,
  'الملابس الرجالي': 320,
  'الملابس الحريمي': 420,
  اللانجيري: 290,
  'ملابس الأطفال': 260,
  الأحذية: 450,
  'الشنط الحريمي': 480,
  'شنط المدارس والسفر': 650,
  إكسسوارات: 280,
  المكياج: 290,
  إلكترونيات: 650,
  'الخضروات والفاكهة': 30,
  'اللحوم والدواجن': 240,
  'الأسماك والمأكولات البحرية': 185,
  'الألبان والجبن': 55,
  'البقالة والحبوب': 40,
  'المشروبات والعصائر': 25,
  المجمدات: 125,
  'المخبوزات والمعجنات': 35,
  'الحلويات والآيس كريم': 45,
  'المنظفات والمنزل': 65,
  'العناية الشخصية': 70,
  'التسالي والمقرمشات والشيبس': 20,
  'المياه الغازية': 15
};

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

const normalizeText = (value: string): string =>
  value.trim().replace(/\s+/g, ' ').toLocaleLowerCase('ar');

const generateActivationCode = (): string =>
  String(Math.floor(100000 + Math.random() * 900000));

const createInitialCatalogMap = (
  sourceCategories: CatalogCategoryDef[]
): Map<string, CatalogCategoryDef> => {
  const map = new Map<string, CatalogCategoryDef>();

  const ensureCat = (catName: string): CatalogCategoryDef => {
    const targetName = normalizeMergedCategory(catName);
    if (!map.has(targetName)) {
      map.set(targetName, { name: targetName, subcategories: [] });
    }
    return map.get(targetName)!;
  };

  ensureCat('الماركت');

  for (const rawCat of sourceCategories) {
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

const buildCatalogAndProducts = () => {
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

  const mergedCatalog: CatalogCategoryDef[] = Array.from(
    createInitialCatalogMap(rawCombinedCategories).values()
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

      return {
        id: item.id || `detailed-${idx}`,
        name: item.name,
        description: item.variant,
        price:
          item.retailPrice ??
          defaultMarketPriceByCategory[mappedCategory] ??
          35,
        category: mappedCategory,
        subcategory: mappedSubcategory,
        image: resolveSafeImage(
          item.imageUrl,
          categoryImages[mappedCategory] || TAVILA_BRAND_IMAGE
        ),
        brand: item.brand,
        variant: item.variant,
        packSize: item.packSize,
        availability:
          item.availability === 'price_pending' ? 'available' : item.availability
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
      return {
        ...item,
        category: mappedCat,
        subcategory: mappedSub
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

  const additionalCatalogProducts: StoreProduct[] = mergedCatalog.flatMap(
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
              price: defaultMarketPriceByCategory[category.name] ?? 45,
              category: category.name,
              subcategory: subcategory.name,
              image: resolveSafeImage(
                categoryImages[category.name],
                TAVILA_BRAND_IMAGE
              ),
              brand: 'تافيلا',
              variant: subcategory.name,
              packSize: 'متوفر',
              availability: 'available' as const
            };
          })
          .filter((item): item is StoreProduct => item !== null)
      )
  );

  return {
    mergedCatalog,
    products: [...uniqueInitialProducts, ...additionalCatalogProducts]
  };
};

const { mergedCatalog: initialMergedCatalog, products: baseProducts } =
  buildCatalogAndProducts();

const defaultShowcaseImage = TAVILA_BRAND_IMAGE;

const sanitizeTextField = (text: string): string => sanitizeInput(text);

const App: React.FC = () => {
  const [language, setLanguage] = useState<Language>('ar');
  const [pageZoom, setPageZoom] = useState<number>(() => {
    const saved = Number(safeStorageGet('tavila_page_zoom_v1') || '100');
    if (Number.isFinite(saved) && saved >= MIN_PAGE_ZOOM && saved <= MAX_PAGE_ZOOM) {
      return saved;
    }
    return 100;
  });

  const [showSplash, setShowSplash] = useState<boolean>(false);
  const [currentRoute, setCurrentRoute] = useState<string>(() => {
    if (typeof window === 'undefined') return '/';
    return normalizeRoutePath(window.location.pathname);
  });

  const [products, setProducts] = useState<StoreProduct[]>(baseProducts);
  const [mergedCatalog, setMergedCatalog] = useState<CatalogCategoryDef[]>(
    initialMergedCatalog
  );
  const [selectedCategory, setSelectedCategory] = useState<string>('الماركت');
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>('');
  const [showAllCategoriesDrawer, setShowAllCategoriesDrawer] = useState<boolean>(false);
  const [showMarketDepartmentsMenu, setShowMarketDepartmentsMenu] = useState<boolean>(false);
  const [showGlobalSearchModal, setShowGlobalSearchModal] = useState<boolean>(false);

  const [cart, setCart] = useState<Array<{ product: StoreProduct; quantity: number }>>(() => {
    try {
      const raw = safeStorageGet('tavila_cart_v1');
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState<boolean>(false);
  const [isLocationModalOpen, setIsLocationModalOpen] = useState<boolean>(false);
  const [customerLocationText, setCustomerLocationText] = useState<string>(() => {
    return safeStorageGet('tavila_customer_location_v1') || 'بورسعيد - حي الشرق';
  });

  const [activeBottomPanel, setActiveBottomPanel] = useState<BottomPanel>(null);
  const [accountMode, setAccountMode] = useState<'login' | 'register'>('login');
  const [customerSub, setCustomerSub] = useState<CustomerSubscriptionData>(() => {
    try {
      const raw = safeStorageGet('tavila_customer_sub_v1');
      if (raw) {
        return {
          name: '',
          email: '',
          password: '',
          address: '',
          phone: '',
          activationCode: generateActivationCode(),
          isVerified: false,
          isPaid: false,
          lastVisitedSection: 'الماركت',
          ...JSON.parse(raw)
        };
      }
    } catch {
      // تجاهل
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
      lastVisitedSection: 'الماركت'
    };
  });

  const [selectedPaymentMethod, setSelectedPaymentMethod] =
    useState<PaymentMethodOption>('instapay');
  const [paymentPhoneOrRef, setPaymentPhoneOrRef] = useState<string>('');
  const [paymentReceiptNote, setPaymentReceiptNote] = useState<string>('');
  const [paymentConfirmationMsg, setPaymentConfirmationMsg] = useState<string>('');

  const [partnerRole, setPartnerRole] = useState<PartnerRole>('merchant');
  const [partnerName, setPartnerName] = useState<string>('');
  const [partnerEmail, setPartnerEmail] = useState<string>('');
  const [partnerPassword, setPartnerPassword] = useState<string>('');
  const [partnerPhone, setPartnerPhone] = useState<string>('');
  const [partnerWhatsapp, setPartnerWhatsapp] = useState<string>('');
  const [partnerStoreName, setPartnerStoreName] = useState<string>('');
  const [partnerAddress, setPartnerAddress] = useState<string>('');
  const [partnerVehicleType, setPartnerVehicleType] = useState<string>('موتوسيكل توصيل');
  const [commercialRegisterImage, setCommercialRegisterImage] = useState<string>('');
  const [idCardImage, setIdCardImage] = useState<string>('');
  const [driverLicenseImage, setDriverLicenseImage] = useState<string>('');
  const [vehicleLicenseImage, setVehicleLicenseImage] = useState<string>('');
  const [partnerActivationCode, setPartnerActivationCode] = useState<string>(() =>
    generateActivationCode()
  );
  const [partnerEnteredCode, setPartnerEnteredCode] = useState<string>('');
  const [partnerNotice, setPartnerNotice] = useState<string>('');

  const [activeWorkspace, setActiveWorkspace] = useState<ActiveWorkspaceRole>(null);

  // بيانات المدير العام وأكواد الأمان
  const [superAdminPin, setSuperAdminPin] = useState<string>(() => {
    return safeStorageGet('tavila_sa_pin_v1') || SUPER_ADMIN_DEFAULT_PIN;
  });
  const [superAdminGoogleCode, setSuperAdminGoogleCode] = useState<string>(() => {
    return safeStorageGet('tavila_sa_google_v1') || SUPER_ADMIN_DEFAULT_GOOGLE_CODE;
  });
  const [superAdminVerifiedSession, setSuperAdminVerifiedSession] = useState<boolean>(false);
  const [saInputPin, setSaInputPin] = useState<string>('');
  const [saInputGoogleCode, setSaInputGoogleCode] = useState<string>('');
  const [saAuthError, setSaAuthError] = useState<string>('');

  // حسابات الدفع السرية للمدير العام
  const [hiddenInstaPayAccount, setHiddenInstaPayAccount] = useState<string>(() => {
    return safeStorageGet('tavila_hidden_instapay_v1') || INITIAL_HIDDEN_INSTAPAY;
  });
  const [hiddenWalletAccount, setHiddenWalletAccount] = useState<string>(() => {
    return safeStorageGet('tavila_hidden_wallet_v1') || INITIAL_HIDDEN_WALLET;
  });
  const [revealSecretAccounts, setRevealSecretAccounts] = useState<boolean>(false);

  // إدارة الأقسام والمنتجات والحملات
  const [renamedCategories, setRenamedCategories] = useState<Record<string, string>>({});
  const [hiddenCategories, setHiddenCategories] = useState<string[]>([]);
  const [newCategoryName, setNewCategoryName] = useState<string>('');
  const [newSubcategoryName, setNewSubcategoryName] = useState<string>('');
  const [targetCategoryForSub, setTargetCategoryForSub] = useState<string>('الماركت');

  const [newProductName, setNewProductName] = useState<string>('');
  const [newProductPrice, setNewProductPrice] = useState<string>('');
  const [newProductCategory, setNewProductCategory] = useState<string>('الماركت');
  const [newProductSubcategory, setNewProductSubcategory] = useState<string>('');
  const [newProductDescription, setNewProductDescription] = useState<string>('');
  const [newProductImage, setNewProductImage] = useState<string>(TAVILA_BRAND_IMAGE);

  const [campaigns, setCampaigns] = useState<StorefrontCampaign[]>(initialCampaigns);
  const [campaignType, setCampaignType] = useState<StorefrontCampaignType>('special_offer');
  const [campaignTitle, setCampaignTitle] = useState<string>('');
  const [campaignSubtitle, setCampaignSubtitle] = useState<string>('');
  const [campaignBadgeText, setCampaignBadgeText] = useState<string>('عرض خاص');
  const [campaignDiscountLabel, setCampaignDiscountLabel] = useState<string>('خصم 20%');
  const [campaignTargetCategory, setCampaignTargetCategory] = useState<string>('الماركت');
  const [campaignImageUrl, setCampaignImageUrl] = useState<string>(TAVILA_BRAND_IMAGE);

  const [showcaseValues, setShowcaseValues] = useState<ShowcaseValueItem[]>(
    initialShowcaseValues
  );

  const [deliveryOrders, setDeliveryOrders] =
    useState<DeliveryOrderRecord[]>(initialDeliveryOrders);
  const [merchantDrafts, setMerchantDrafts] =
    useState<MerchantProductDraft[]>(initialMerchantDrafts);
  const [partnersList, setPartnersList] = useState<PartnerSubscriptionRecord[]>([]);

  // بيانات الكول سنتر والشكاوى وسجل النشاط
  const [callCenterLoginId, setCallCenterLoginId] = useState<string>('CC-01');
  const [callCenterLoginCode, setCallCenterLoginCode] = useState<string>('TAVILA-CC-2026');
  const [callCenterLoginError, setCallCenterLoginError] = useState<string>('');
  const [callCenterAgentName, setCallCenterAgentName] = useState<string>('موظف خدمة العملاء');

  const [callCenterPermissions, setCallCenterPermissions] =
    useState<CallCenterPermissions>({
      canViewOrders: true,
      canUpdateOrderStatus: true,
      canManageComplaints: true,
      canRegisterPartners: true,
      canViewProducts: true,
      canViewActivityLog: true
    });

  const [callCenterComplaints, setCallCenterComplaints] = useState<
    CallCenterComplaintRecord[]
  >([
    {
      id: 'CMP-CC-101',
      title: 'استفسار عن موعد وصول طلب ماركت',
      customerName: 'أحمد محمود',
      customerPhone: '01011112233',
      orderId: 'ORD-101',
      partnerName: 'تافيلا ماركت الرئيسي',
      category: 'delivery',
      priority: 'medium',
      status: 'open',
      notes: 'العميل يتابع حالة تحرك المندوب بالطلب.',
      createdAt: '2026-12-04 10:15'
    },
    {
      id: 'CMP-CC-102',
      title: 'طلب مراجعة إضافة صنف جديد للتاجر',
      customerName: 'سوبر ماركت الأمل',
      customerPhone: '01222223344',
      orderId: 'MP-1',
      partnerName: 'سوبر ماركت الأمل',
      category: 'product',
      priority: 'low',
      status: 'in_progress',
      notes: 'تم استلام بيانات الصنف وجارٍ التنسيق مع الإدارة.',
      createdAt: '2026-12-04 11:00'
    }
  ]);

  const [callCenterActivityLogs, setCallCenterActivityLogs] = useState<
    CallCenterActivityLogRecord[]
  >([
    {
      id: 'LOG-1',
      timestamp: '2026-12-04 10:15',
      actor: 'نظام الكول سنتر',
      action: 'إنشاء تذكرة متابعة للطلب ORD-101',
      details: 'تم فتح تذكرة متابعة لحالة التوصيل.'
    }
  ]);

  // حالة مسودة التاجر الجديد
  const [draftProdName, setDraftProdName] = useState<string>('');
  const [draftProdPrice, setDraftProdPrice] = useState<string>('');
  const [draftProdWeight, setDraftProdWeight] = useState<string>('');
  const [draftProdDetails, setDraftProdDetails] = useState<string>('');
  const [draftProdStock, setDraftProdStock] = useState<string>('10');
  const [draftProdCategory, setDraftProdCategory] = useState<string>('الماركت');
  const [draftProdSubcategory, setDraftProdSubcategory] = useState<string>('');
  const [draftProdImage, setDraftProdImage] = useState<string>(TAVILA_BRAND_IMAGE);

  const [toastMessage, setToastMessage] = useState<string>('');
  const [selectedProductModal, setSelectedProductModal] = useState<StoreProduct | null>(
    null
  );

  const showcaseSectionRef = useRef<HTMLDivElement | null>(null);
  const productsSectionRef = useRef<HTMLDivElement | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(''), 3200);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  useEffect(() => {
    safeStorageSet('tavila_page_zoom_v1', String(pageZoom));
  }, [pageZoom]);

  useEffect(() => {
    try {
      safeStorageSet('tavila_cart_v1', JSON.stringify(cart));
    } catch {
      // تجاهل
    }
  }, [cart]);

  useEffect(() => {
    safeStorageSet('tavila_customer_location_v1', customerLocationText);
  }, [customerLocationText]);

  useEffect(() => {
    try {
      safeStorageSet('tavila_customer_sub_v1', JSON.stringify(customerSub));
    } catch {
      // تجاهل
    }
  }, [customerSub]);

  useEffect(() => {
    const handlePopState = () => {
      setCurrentRoute(normalizeRoutePath(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // مزامنة أولية مع Supabase عند توفر الإعدادات
  useEffect(() => {
    if (!hasConfiguredSupabase() || !supabase) return;
    let cancelled = false;

    const loadRemoteProducts = async () => {
      try {
        const { data, error } = await supabase
          .from('products')
          .select('*')
          .limit(50);
        if (error || cancelled || !Array.isArray(data) || data.length === 0) return;

        const mappedRemote: StoreProduct[] = data
          .filter((row: any) => !isIsisItem(row?.name, row?.category, row?.brand))
          .map((row: any, idx: number) => {
            const cat = normalizeMergedCategory(String(row?.category || 'الماركت'));
            return {
              id: String(row?.id || `sb-prod-${idx}`),
              name: sanitizeTextField(String(row?.name || 'منتج تافيلا')),
              description: sanitizeTextField(
                String(row?.description || row?.variant || cat)
              ),
              price:
                typeof row?.price === 'number'
                  ? row.price
                  : Number(row?.price) || defaultMarketPriceByCategory[cat] || 45,
              category: cat,
              subcategory: sanitizeTextField(String(row?.subcategory || cat)),
              image: resolveSafeImage(
                row?.image_url || row?.image,
                categoryImages[cat] || TAVILA_BRAND_IMAGE
              ),
              brand: sanitizeTextField(String(row?.brand || 'تافيلا')),
              variant: sanitizeTextField(String(row?.variant || 'قياسي')),
              packSize: sanitizeTextField(String(row?.pack_size || 'متوفر')),
              availability: 'available'
            };
          });

        if (mappedRemote.length > 0 && !cancelled) {
          setProducts((prev) => {
            const existingIds = new Set(prev.map((p) => p.id));
            const extra = mappedRemote.filter((m) => !existingIds.has(m.id));
            return [...extra, ...prev];
          });
        }
      } catch {
        // تجاهل خطأ الشبكة والاعتماد على الكتالوج المحلي
      }
    };

    loadRemoteProducts();
    return () => {
      cancelled = true;
    };
  }, []);

  const navigateToRoute = (targetPath: string) => {
    const normalized = normalizeRoutePath(targetPath);
    if (typeof window !== 'undefined' && window.location.pathname !== normalized) {
      window.history.pushState({}, '', normalized);
    }
    setCurrentRoute(normalized);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleZoomIn = () => {
    setPageZoom((prev) => Math.min(MAX_PAGE_ZOOM, prev + PAGE_ZOOM_STEP));
  };

  const handleZoomOut = () => {
    setPageZoom((prev) => Math.max(MIN_PAGE_ZOOM, prev - PAGE_ZOOM_STEP));
  };

  const handleZoomReset = () => {
    setPageZoom(100);
  };

  const getCategoryDisplayName = (rawName: string): string => {
    const renamed = renamedCategories[rawName];
    if (renamed && renamed.trim()) return renamed.trim();
    return translateCategory(rawName, language);
  };

  const orderedCategoryNames = useMemo(() => {
    const allNames = mergedCatalog
      .map((c) => c.name)
      .filter((name) => !hiddenCategories.includes(name) && !isIsisItem(name));

    const uniqueNames = Array.from(new Set(allNames));
    uniqueNames.sort((a, b) => {
      const idxA = FRONT_PRIORITY_ORDER.indexOf(a);
      const idxB = FRONT_PRIORITY_ORDER.indexOf(b);
      if (idxA !== -1 && idxB !== -1) return idxA - idxB;
      if (idxA !== -1) return -1;
      if (idxB !== -1) return 1;
      return a.localeCompare(b, 'ar');
    });
    return uniqueNames;
  }, [mergedCatalog, hiddenCategories]);

  const filteredCategories = useMemo(() => {
    return orderedCategoryNames.map((name) => {
      const found = mergedCatalog.find((c) => c.name === name);
      return {
        name,
        subcategories: found ? found.subcategories : []
      };
    });
  }, [orderedCategoryNames, mergedCatalog]);

  const interestingCategories = useMemo(() => {
    const candidates = orderedCategoryNames.filter((cat) => cat !== 'الماركت');
    candidates.sort((a, b) => {
      const scoreA = MARKET_BEST_SELLER_SCORE[a] ?? 500;
      const scoreB = MARKET_BEST_SELLER_SCORE[b] ?? 500;
      return scoreB - scoreA;
    });
    return candidates.slice(0, 8);
  }, [orderedCategoryNames]);

  const activeSubcategories = useMemo(() => {
    const catObj = mergedCatalog.find((c) => c.name === selectedCategory);
    if (!catObj) return [];
    return catObj.subcategories.filter((s) => !isIsisItem(s.name));
  }, [mergedCatalog, selectedCategory]);

  const displayedProducts = useMemo(() => {
    return products.filter((prod) => {
      if (isIsisItem(prod.name, prod.brand, prod.category, prod.subcategory)) {
        return false;
      }
      if (hiddenCategories.includes(prod.category)) return false;

      if (selectedCategory && selectedCategory !== 'الكل') {
        if (prod.category !== selectedCategory) return false;
      }
      if (selectedSubcategory && selectedSubcategory.trim()) {
        if (
          normalizeText(prod.subcategory) !== normalizeText(selectedSubcategory)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [products, selectedCategory, selectedSubcategory, hiddenCategories]);

  const featuredProducts = useMemo(() => {
    const pool =
      displayedProducts.length > 0
        ? displayedProducts
        : products.filter((p) => !isIsisItem(p.name, p.category, p.brand));
    return pool.slice(0, 12);
  }, [displayedProducts, products]);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const cartSubtotal = useMemo(
    () =>
      cart.reduce((sum, item) => sum + (item.product.price ?? 0) * item.quantity, 0),
    [cart]
  );

  const estimatedDeliveryFee = useMemo(() => {
    if (cartSubtotal <= 0) return 0;
    return cartSubtotal >= 500 ? 25 : 35;
  }, [cartSubtotal]);

  const cartGrandTotal = cartSubtotal + estimatedDeliveryFee;

  const handleAddToCart = (product: StoreProduct, qty = 1) => {
    if (product.price === null || product.availability === 'out_of_stock') {
      showToast(
        language === 'ar'
          ? 'هذا الصنف غير متاح للطلب حالياً'
          : 'This item is currently unavailable'
      );
      return;
    }
    setCart((prev) => {
      const idx = prev.findIndex((entry) => entry.product.id === product.id);
      if (idx > -1) {
        const updated = [...prev];
        updated[idx] = {
          ...updated[idx],
          quantity: updated[idx].quantity + qty
        };
        return updated;
      }
      return [...prev, { product, quantity: qty }];
    });
    showToast(
      language === 'ar'
        ? `تمت إضافة "${product.name}" إلى السلة`
        : `Added "${product.name}" to cart`
    );
  };

  const handleUpdateCartQty = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((entry) =>
          entry.product.id === productId
            ? { ...entry, quantity: Math.max(0, entry.quantity + delta) }
            : entry
        )
        .filter((entry) => entry.quantity > 0)
    );
  };

  const handleRemoveFromCart = (productId: string) => {
    setCart((prev) => prev.filter((entry) => entry.product.id !== productId));
  };

  const handleClearCart = () => {
    setCart([]);
  };

  const handleSelectCategory = (catName: string, subName = '') => {
    const normalizedCat = normalizeMergedCategory(catName);
    setSelectedCategory(normalizedCat);
    setSelectedSubcategory(subName);
    setShowAllCategoriesDrawer(false);
    setShowMarketDepartmentsMenu(false);
    setCustomerSub((prev) => ({ ...prev, lastVisitedSection: normalizedCat }));

    if (currentRoute !== '/') {
      navigateToRoute('/');
    }
    window.setTimeout(() => {
      productsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  };

  const handleOpenCheckoutFromCart = () => {
    if (cartSubtotal < MIN_ORDER_TOTAL) {
      showToast(
        language === 'ar'
          ? `الحد الأدنى للطلب هو ${MIN_ORDER_TOTAL} ج.م`
          : `Minimum order total is ${MIN_ORDER_TOTAL} EGP`
      );
      return;
    }
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  };

  const handleOrderConfirmed = (orderSummary: {
    customerName: string;
    phone: string;
    address: string;
    paymentMethod: string;
    totalAmount: number;
  }) => {
    const newId = `ORD-${Math.floor(200 + Math.random() * 800)}`;
    const nowLabel = new Date().toLocaleString('ar-EG', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
    const summaryText =
      cart
        .map((c) => `${c.product.name} (${c.quantity})`)
        .slice(0, 4)
        .join(' + ') || 'طلب منتجات تافيلا';

    const createdOrder: DeliveryOrderRecord = {
      id: newId,
      customerName: sanitizeTextField(orderSummary.customerName || 'عميل تافيلا'),
      customerPhone: sanitizeTextField(orderSummary.phone),
      customerAddress: sanitizeTextField(orderSummary.address || customerLocationText),
      merchantName: 'تافيلا ماركت الرئيسي',
      merchantLocation: 'بورسعيد - حي الشرق',
      courierName: 'كابتن كريم حسن',
      deliveryCompanyName: 'شركة السريع للتوصيل',
      itemSummary: summaryText,
      dateTime: nowLabel,
      amount: orderSummary.totalAmount,
      deliveryFee: estimatedDeliveryFee || 35,
      cashCollected: orderSummary.paymentMethod.toLowerCase().includes('cash'),
      settledToManagement: false,
      returned: false,
      stage: 'approved_with_merchant'
    };

    setDeliveryOrders((prev) => [createdOrder, ...prev]);
    setCart([]);
    setIsCheckoutOpen(false);
    showToast(
      language === 'ar'
        ? `تم تأكيد طلبك رقم ${newId} بنجاح!`
        : `Order ${newId} confirmed successfully!`
    );
  };

  const handleCustomerAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = sanitizeTextField(customerSub.name);
    const cleanEmail = sanitizeTextField(customerSub.email);
    const cleanPhone = sanitizeTextField(customerSub.phone);

    if (!cleanName || !cleanPhone) {
      showToast(
        language === 'ar'
          ? 'يرجى إدخال الاسم ورقم الهاتف'
          : 'Please enter your name and phone number'
      );
      return;
    }

    const updatedSub: CustomerSubscriptionData = {
      ...customerSub,
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      isVerified: true
    };
    setCustomerSub(updatedSub);

    if (isOwnerIdentityMatch({ name: cleanName, email: cleanEmail, phone: cleanPhone })) {
      setActiveWorkspace('super_admin');
      setSuperAdminVerifiedSession(true);
      setActiveBottomPanel(null);
      showToast(
        language === 'ar'
          ? `مرحباً بك ${SUPER_ADMIN_FULL_NAME} — تم فتح لوحة المدير العام`
          : `Welcome ${SUPER_ADMIN_FULL_NAME} — Super Admin panel opened`
      );
      return;
    }

    setActiveWorkspace('customer');
    setActiveBottomPanel(null);
    showToast(
      language === 'ar'
        ? `تم تسجيل الدخول بنجاح — أهلاً ${cleanName}`
        : `Signed in successfully — Welcome ${cleanName}`
    );
  };

  const handleSuperAdminGateUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    const pinOk = saInputPin.trim() === superAdminPin.trim();
    const googleOk = saInputGoogleCode.trim() === superAdminGoogleCode.trim();
    if (pinOk && googleOk) {
      setSuperAdminVerifiedSession(true);
      setSaAuthError('');
      showToast('تم التحقق من هوية المدير العام بنجاح');
    } else {
      setSaAuthError('رمز الأمان أو رمز التحقق غير صحيح');
    }
  };

  const handlePartnerRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = sanitizeTextField(partnerName);
    const cleanPhone = sanitizeTextField(partnerPhone);
    if (!cleanName || !cleanPhone) {
      setPartnerNotice(
        language === 'ar'
          ? 'يرجى إدخال الاسم الكامل ورقم الهاتف'
          : 'Please enter full name and phone number'
      );
      return;
    }

    if (partnerEnteredCode.trim() && partnerEnteredCode.trim() !== partnerActivationCode) {
      setPartnerNotice(
        language === 'ar'
          ? 'رمز التفعيل المدخل لا يطابق الرمز المرسل'
          : 'Entered activation code does not match'
      );
      return;
    }

    const newRecord: PartnerSubscriptionRecord = {
      id: `PTR-${Date.now().toString().slice(-5)}`,
      role: partnerRole,
      name: cleanName,
      email: sanitizeTextField(partnerEmail),
      password: partnerPassword,
      phone: cleanPhone,
      whatsapp: sanitizeTextField(partnerWhatsapp || cleanPhone),
      storeName: sanitizeTextField(partnerStoreName || cleanName),
      address: sanitizeTextField(partnerAddress || customerLocationText),
      commercialRegisterImage,
      idCardImage,
      vehicleType: partnerVehicleType,
      driverLicenseImage,
      vehicleLicenseImage,
      activationCode: partnerActivationCode,
      isVerified: true,
      isPaid: false
    };

    setPartnersList((prev) => [newRecord, ...prev]);
    setPartnerNotice(
      language === 'ar'
        ? `تم تسجيل طلب الشراكة (${newRecord.id}) بنجاح وجارٍ المراجعة`
        : `Partner application (${newRecord.id}) submitted successfully`
    );

    if (partnerRole === 'merchant') {
      setActiveWorkspace('merchant');
      setActiveBottomPanel(null);
    } else if (partnerRole === 'courier') {
      setActiveWorkspace('courier');
      setActiveBottomPanel(null);
    } else if (partnerRole === 'delivery_company') {
      setActiveWorkspace('delivery_company');
      setActiveBottomPanel(null);
    } else if (partnerRole === 'call_center_partner') {
      setCallCenterAgentName(cleanName);
      setActiveWorkspace('call_center');
      setActiveBottomPanel(null);
    }
  };

  const handleCallCenterLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!callCenterLoginId.trim() || !callCenterLoginCode.trim()) {
      setCallCenterLoginError('يرجى إدخال كود الموظف ورمز الدخول');
      return;
    }
    setCallCenterLoginError('');
    setCallCenterAgentName(`موظف كول سنتر (${callCenterLoginId.trim()})`);
    setActiveWorkspace('call_center');
    setActiveBottomPanel(null);
    setCallCenterActivityLogs((prev) => [
      {
        id: `LOG-${Date.now()}`,
        timestamp: new Date().toLocaleString('ar-EG'),
        actor: callCenterLoginId.trim(),
        action: 'تسجيل دخول لوحة الكول سنتر',
        details: 'تم فتح لوحة متابعة الطلبات والشكاوى والشركاء.'
      },
      ...prev
    ]);
    showToast('تم الدخول إلى لوحة الكول سنتر بنجاح');
  };

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = sanitizeTextField(newCategoryName);
    if (!clean) return;
    if (isIsisItem(clean)) return;

    setMergedCatalog((prev) => {
      if (prev.some((c) => normalizeText(c.name) === normalizeText(clean))) {
        return prev;
      }
      return [...prev, { name: clean, subcategories: [] }];
    });
    setNewCategoryName('');
    showToast(`تمت إضافة القسم "${clean}"`);
  };

  const handleAddSubcategory = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanSub = sanitizeTextField(newSubcategoryName);
    const targetCat = targetCategoryForSub || selectedCategory || 'الماركت';
    if (!cleanSub) return;

    setMergedCatalog((prev) =>
      prev.map((cat) => {
        if (cat.name !== targetCat) return cat;
        if (cat.subcategories.some((s) => normalizeText(s.name) === normalizeText(cleanSub))) {
          return cat;
        }
        return {
          ...cat,
          subcategories: [...cat.subcategories, { name: cleanSub, products: [] }]
        };
      })
    );
    setNewSubcategoryName('');
    showToast(`تمت إضافة القسم الفرعي "${cleanSub}" ضمن "${targetCat}"`);
  };

  const handleAddProductFromAdmin = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = sanitizeTextField(newProductName);
    const parsedPrice = Number(newProductPrice);
    if (!cleanName || !Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      showToast('يرجى إدخال اسم المنتج وسعر صحيح');
      return;
    }

    const cat = normalizeMergedCategory(newProductCategory || 'الماركت');
    const sub = sanitizeTextField(newProductSubcategory || cat);
    const created: StoreProduct = {
      id: `admin-prod-${Date.now()}`,
      name: cleanName,
      description: sanitizeTextField(newProductDescription || `${sub} • ${cat}`),
      price: parsedPrice,
      category: cat,
      subcategory: sub,
      image: resolveSafeImage(newProductImage, categoryImages[cat] || TAVILA_BRAND_IMAGE),
      brand: 'تافيلا',
      variant: sub,
      packSize: 'متوفر',
      availability: 'available'
    };

    setProducts((prev) => [created, ...prev]);
    setNewProductName('');
    setNewProductPrice('');
    setNewProductDescription('');
    showToast(`تمت إضافة المنتج "${cleanName}" بنجاح`);
  };

  const handleAddCampaign = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = sanitizeTextField(campaignTitle);
    if (!cleanTitle) {
      showToast('يرجى إدخال عنوان الحملة أو العرض');
      return;
    }

    const typeBadgeMap: Record<StorefrontCampaignType, string> = {
      ad: 'إعلان مميز',
      poster: 'بوستر إعلاني',
      special_offer: 'عرض خاص',
      okazion: 'أوكازيون'
    };

    const newCamp: StorefrontCampaign = {
      id: `CMP-${Date.now().toString().slice(-4)}`,
      type: campaignType,
      title: cleanTitle,
      subtitle: sanitizeTextField(campaignSubtitle || 'متاح الآن عبر TAVILA إليك مباشرة'),
      badgeText: sanitizeTextField(campaignBadgeText || typeBadgeMap[campaignType]),
      discountLabel: sanitizeTextField(campaignDiscountLabel || ''),
      imageUrl: resolveSafeImage(campaignImageUrl, TAVILA_BRAND_IMAGE),
      targetCategory: campaignTargetCategory || 'الماركت',
      active: true,
      priority: campaigns.length + 1
    };

    setCampaigns((prev) => [newCamp, ...prev]);
    setCampaignTitle('');
    setCampaignSubtitle('');
    showToast(`تم نشر الحملة "${cleanTitle}" على الواجهة`);
  };

  const handleMerchantAddDraft = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = sanitizeTextField(draftProdName);
    if (!cleanName || !draftProdPrice.trim()) {
      showToast('يرجى إدخال اسم الصنف والسعر');
      return;
    }

    const cat = normalizeMergedCategory(draftProdCategory || 'الماركت');
    const sub = sanitizeTextField(draftProdSubcategory || cat);
    const newDraft: MerchantProductDraft = {
      id: `MP-${Date.now().toString().slice(-4)}`,
      name: cleanName,
      price: draftProdPrice.trim(),
      weightOrVolume: sanitizeTextField(draftProdWeight || '1 وحدة'),
      details: sanitizeTextField(draftProdDetails || 'صنف مقدم من التاجر للمراجعة'),
      stockCount: draftProdStock || '10',
      category: cat,
      subcategory: sub,
      imageUrl: resolveSafeImage(draftProdImage, TAVILA_BRAND_IMAGE),
      approvalStatus: 'pending_approval',
      soldLog: {
        saleId: `SL-${Math.floor(1000 + Math.random() * 9000)}`,
        courierName: 'بانتظار إسناد مندوب',
        dateTime: new Date().toLocaleString('ar-EG'),
        value: Number(draftProdPrice) || 0,
        priceReceived: false
      }
    };

    setMerchantDrafts((prev) => [newDraft, ...prev]);
    setDraftProdName('');
    setDraftProdPrice('');
    setDraftProdWeight('');
    setDraftProdDetails('');
    showToast('تم إرسال الصنف للمراجعة والاعتماد');
  };

  const handleApproveMerchantDraft = (draftId: string) => {
    setMerchantDrafts((prev) =>
      prev.map((d) =>
        d.id === draftId
          ? { ...d, approvalStatus: 'approved_by_management_and_admin' }
          : d
      )
    );
    const target = merchantDrafts.find((d) => d.id === draftId);
    if (target) {
      const numericPrice = Number(target.price) || 45;
      const published: StoreProduct = {
        id: `pub-${target.id}-${Date.now()}`,
        name: target.name,
        description: `${target.details} • ${target.weightOrVolume}`,
        price: numericPrice,
        category: target.category,
        subcategory: target.subcategory,
        image: resolveSafeImage(target.imageUrl, TAVILA_BRAND_IMAGE),
        brand: 'شركاء تافيلا',
        variant: target.weightOrVolume,
        packSize: `${target.stockCount} قطعة`,
        availability: 'available'
      };
      setProducts((prev) => [published, ...prev]);
    }
    showToast('تم اعتماد الصنف ونشره في المتجر');
  };

  const handleAdvanceOrderStage = (orderId: string, nextStage: OrderStage) => {
    setDeliveryOrders((prev) =>
      prev.map((ord) => {
        if (ord.id !== orderId) return ord;
        return {
          ...ord,
          stage: nextStage,
          cashCollected:
            nextStage === 'cash_collected' ||
            nextStage === 'settled_to_management_net_fee'
              ? true
              : ord.cashCollected,
          settledToManagement:
            nextStage === 'settled_to_management_net_fee'
              ? true
              : ord.settledToManagement
        };
      })
    );
    showToast(`تم تحديث حالة الطلب ${orderId}`);
  };

  const handleCallCenterOrderStageChange = (
    orderId: string,
    stage: OrderStage
  ) => {
    handleAdvanceOrderStage(orderId, stage);
    setCallCenterActivityLogs((prev) => [
      {
        id: `LOG-${Date.now()}`,
        timestamp: new Date().toLocaleString('ar-EG'),
        actor: callCenterAgentName,
        action: `تحديث مرحلة الطلب ${orderId}`,
        details: `المرحلة الجديدة: ${stage}`
      },
      ...prev
    ]);
  };

  const handleCreateCallCenterComplaint = (
    record: Omit<CallCenterComplaintRecord, 'id' | 'createdAt'>
  ) => {
    const newComplaint: CallCenterComplaintRecord = {
      ...record,
      id: `CMP-CC-${Math.floor(200 + Math.random() * 800)}`,
      createdAt: new Date().toLocaleString('ar-EG', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      })
    };
    setCallCenterComplaints((prev) => [newComplaint, ...prev]);
    setCallCenterActivityLogs((prev) => [
      {
        id: `LOG-${Date.now()}`,
        timestamp: newComplaint.createdAt,
        actor: callCenterAgentName,
        action: `تسجيل شكوى/استفسار ${newComplaint.id}`,
        details: newComplaint.title
      },
      ...prev
    ]);
    showToast('تم تسجيل التذكرة في لوحة الكول سنتر');
  };

  const handleUpdateCallCenterComplaintStatus = (
    complaintId: string,
    status: CallCenterComplaintStatus,
    notes?: string
  ) => {
    setCallCenterComplaints((prev) =>
      prev.map((c) =>
        c.id === complaintId
          ? {
              ...c,
              status,
              notes: notes !== undefined ? notes : c.notes
            }
          : c
      )
    );
    setCallCenterActivityLogs((prev) => [
      {
        id: `LOG-${Date.now()}`,
        timestamp: new Date().toLocaleString('ar-EG'),
        actor: callCenterAgentName,
        action: `تحديث حالة التذكرة ${complaintId}`,
        details: `الحالة: ${status}`
      },
      ...prev
    ]);
    showToast('تم تحديث حالة التذكرة');
  };

  const handleCallCenterRegisterPartner = (
    record: Omit<CallCenterPartnerRecord, 'id' | 'createdAt'>
  ) => {
    const id = `PTR-CC-${Math.floor(100 + Math.random() * 900)}`;
    const nowStr = new Date().toLocaleString('ar-EG');
    const roleMap: Record<CallCenterPartnerRecord['role'], PartnerRole> = {
      merchant: 'merchant',
      courier: 'courier',
      delivery_company: 'delivery_company'
    };

    const fullRec: PartnerSubscriptionRecord = {
      id,
      role: roleMap[record.role],
      name: record.name,
      email: record.email || '',
      password: '',
      phone: record.phone,
      whatsapp: record.phone,
      storeName: record.businessName || record.name,
      address: record.area || customerLocationText,
      commercialRegisterImage: '',
      idCardImage: '',
      vehicleType: record.vehicleType || 'موتوسيكل توصيل',
      driverLicenseImage: '',
      vehicleLicenseImage: '',
      activationCode: generateActivationCode(),
      isVerified: true,
      isPaid: false
    };

    setPartnersList((prev) => [fullRec, ...prev]);
    setCallCenterActivityLogs((prev) => [
      {
        id: `LOG-${Date.now()}`,
        timestamp: nowStr,
        actor: callCenterAgentName,
        action: `إضافة شريك جديد (${id})`,
        details: `${record.name} — ${record.role}`
      },
      ...prev
    ]);
    showToast('تم تسجيل بيانات الشريك عبر الكول سنتر');
  };

  const isSuperAdminAccount =
    activeWorkspace === 'super_admin' ||
    isOwnerIdentityMatch({
      name: customerSub.name,
      email: customerSub.email,
      phone: customerSub.phone
    });

  const renderProductCard = (product: StoreProduct) => {
    const priceLabel =
      product.price !== null
        ? formatMoney(product.price, language)
        : language === 'ar'
          ? 'السعر قريباً'
          : 'Price soon';

    return (
      <div
        key={product.id}
        className="group bg-white rounded-2xl border border-slate-100 hover:border-orange-200 shadow-sm hover:shadow-md transition-all p-3 flex flex-col justify-between"
      >
        <div>
          <div
            onClick={() => setSelectedProductModal(product)}
            className="relative aspect-square w-full rounded-xl bg-amber-50/50 overflow-hidden mb-3 cursor-pointer flex items-center justify-center"
          >
            <img
              src={resolveSafeImage(
                product.image,
                categoryImages[product.category] || TAVILA_BRAND_IMAGE
              )}
              alt={product.name}
              loading="lazy"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = TAVILA_BRAND_IMAGE;
              }}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
            <span className="absolute top-2 right-2 bg-white/95 text-slate-700 text-[11px] font-bold px-2 py-0.5 rounded-full shadow-sm">
              {getCategoryDisplayName(product.category)}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setSelectedProductModal(product)}
            className="text-right w-full font-extrabold text-slate-900 text-sm leading-snug line-clamp-2 hover:text-orange-600 transition-colors"
          >
            {product.name}
          </button>
          {product.description ? (
            <p className="text-xs text-slate-500 mt-1 line-clamp-1">
              {product.description}
            </p>
          ) : null}
        </div>

        <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2">
          <div>
            <span className="font-black text-emerald-700 text-sm">{priceLabel}</span>
            {product.packSize ? (
              <span className="block text-[10px] text-slate-400">{product.packSize}</span>
            ) : null}
          </div>

          <button
            type="button"
            onClick={() => handleAddToCart(product, 1)}
            disabled={product.price === null || product.availability === 'out_of_stock'}
            className="inline-flex items-center gap-1 bg-orange-500 hover:bg-orange-600 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold text-xs px-3 py-2 rounded-xl transition-colors shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{language === 'ar' ? 'أضف' : 'Add'}</span>
          </button>
        </div>
      </div>
    );
  };

  const renderWorkspacePanel = () => {
    if (!activeWorkspace) return null;

    if (activeWorkspace === 'super_admin' && !superAdminVerifiedSession) {
      return (
        <section className="max-w-xl mx-auto my-8 bg-white rounded-3xl border border-amber-200 shadow-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-600" />
              <span>بوابة التحقق — المدير العام</span>
            </h2>
            <button
              type="button"
              onClick={() => setActiveWorkspace(null)}
              className="text-xs font-bold text-slate-500 hover:text-slate-800"
            >
              إغلاق
            </button>
          </div>
          <form onSubmit={handleSuperAdminGateUnlock} className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                رمز الأمان الإداري (PIN)
              </label>
              <input
                type="password"
                value={saInputPin}
                onChange={(e) => setSaInputPin(e.target.value)}
                placeholder="أدخل رمز الأمان"
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                رمز التحقق الإضافي
              </label>
              <input
                type="text"
                value={saInputGoogleCode}
                onChange={(e) => setSaInputGoogleCode(e.target.value)}
                placeholder="أدخل رمز التحقق"
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
              />
            </div>
            {saAuthError ? (
              <p className="text-xs font-bold text-rose-600">{saAuthError}</p>
            ) : null}
            <button
              type="submit"
              className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-bold py-2.5 rounded-xl text-sm"
            >
              تأكيد والدخول للوحة التحكم
            </button>
          </form>
        </section>
      );
    }

    if (activeWorkspace === 'call_center') {
      const mappedPartnersForCc: CallCenterPartnerRecord[] = partnersList.map((p) => ({
        id: p.id,
        name: p.name,
        phone: p.phone,
        role:
          p.role === 'courier'
            ? 'courier'
            : p.role === 'delivery_company'
              ? 'delivery_company'
              : 'merchant',
        businessName: p.storeName,
        area: p.address,
        vehicleType: p.vehicleType,
        status: p.isVerified ? 'active' : 'pending_review',
        createdAt: '2026-12-04'
      }));

      return (
        <section className="max-w-7xl mx-auto my-6 px-3">
          <CallCenterDashboard
            language={language}
            agentName={callCenterAgentName}
            permissions={callCenterPermissions}
            orders={deliveryOrders}
            products={products}
            partners={mappedPartnersForCc}
            complaints={callCenterComplaints}
            activityLogs={callCenterActivityLogs}
            onUpdateOrderStage={handleCallCenterOrderStageChange}
            onCreateComplaint={handleCreateCallCenterComplaint}
            onUpdateComplaintStatus={handleUpdateCallCenterComplaintStatus}
            onRegisterPartner={handleCallCenterRegisterPartner}
            onExit={() => setActiveWorkspace(null)}
          />
        </section>
      );
    }

    return (
      <section className="max-w-7xl mx-auto my-6 px-3">
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <span className="inline-block text-xs font-extrabold px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 mb-1">
                {activeWorkspace === 'super_admin'
                  ? 'لوحة المدير العام — TAVILA'
                  : activeWorkspace === 'management'
                    ? 'لوحة الإدارة والعمليات'
                    : activeWorkspace === 'merchant'
                      ? 'لوحة الشريك / التاجر'
                      : activeWorkspace === 'courier'
                        ? 'لوحة مندوب التوصيل'
                        : activeWorkspace === 'delivery_company'
                          ? 'لوحة شركة التوصيل'
                          : 'حساب العميل'}
              </span>
              <h2 className="text-xl font-black text-slate-900">
                {activeWorkspace === 'super_admin'
                  ? SUPER_ADMIN_FULL_NAME
                  : customerSub.name || 'مرحباً بك في مساحة عمل تافيلا'}
              </h2>
            </div>

            <button
              type="button"
              onClick={() => setActiveWorkspace(null)}
              className="inline-flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs px-4 py-2 rounded-xl"
            >
              <LogOut className="w-4 h-4" />
              <span>العودة إلى المتجر</span>
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-amber-50/70 border border-amber-100 rounded-2xl p-3.5">
              <div className="text-xs text-slate-500 font-bold">إجمالي المنتجات</div>
              <div className="text-xl font-black text-slate-900 mt-1">
                {products.length}
              </div>
            </div>
            <div className="bg-emerald-50/70 border border-emerald-100 rounded-2xl p-3.5">
              <div className="text-xs text-slate-500 font-bold">إجمالي الطلبات</div>
              <div className="text-xl font-black text-emerald-700 mt-1">
                {deliveryOrders.length}
              </div>
            </div>
            <div className="bg-orange-50/70 border border-orange-100 rounded-2xl p-3.5">
              <div className="text-xs text-slate-500 font-bold">الحملات النشطة</div>
              <div className="text-xl font-black text-orange-600 mt-1">
                {campaigns.filter((c) => c.active).length}
              </div>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5">
              <div className="text-xs text-slate-500 font-bold">الشركاء المسجلون</div>
              <div className="text-xl font-black text-slate-800 mt-1">
                {partnersList.length}
              </div>
            </div>
          </div>

          {(activeWorkspace === 'super_admin' || activeWorkspace === 'management') && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              <form
                onSubmit={handleAddCategory}
                className="border border-slate-100 rounded-2xl p-4 space-y-3 bg-slate-50/50"
              >
                <h3 className="font-extrabold text-sm text-slate-800">إضافة قسم رئيسي</h3>
                <input
                  type="text"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  placeholder="اسم القسم الجديد"
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs py-2.5 rounded-xl"
                >
                  حفظ القسم
                </button>
              </form>

              <form
                onSubmit={handleAddSubcategory}
                className="border border-slate-100 rounded-2xl p-4 space-y-3 bg-slate-50/50"
              >
                <h3 className="font-extrabold text-sm text-slate-800">إضافة قسم فرعي</h3>
                <select
                  value={targetCategoryForSub}
                  onChange={(e) => setTargetCategoryForSub(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm"
                >
                  {orderedCategoryNames.map((cat) => (
                    <option key={cat} value={cat}>
                      {getCategoryDisplayName(cat)}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={newSubcategoryName}
                  onChange={(e) => setNewSubcategoryName(e.target.value)}
                  placeholder="اسم القسم الفرعي"
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs py-2.5 rounded-xl"
                >
                  إضافة الفرعي
                </button>
              </form>

              <form
                onSubmit={handleAddProductFromAdmin}
                className="border border-slate-100 rounded-2xl p-4 space-y-3 bg-slate-50/50"
              >
                <h3 className="font-extrabold text-sm text-slate-800">إضافة منتج مباشر</h3>
                <input
                  type="text"
                  value={newProductName}
                  onChange={(e) => setNewProductName(e.target.value)}
                  placeholder="اسم المنتج"
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    value={newProductPrice}
                    onChange={(e) => setNewProductPrice(e.target.value)}
                    placeholder="السعر (ج.م)"
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm"
                  />
                  <select
                    value={newProductCategory}
                    onChange={(e) => setNewProductCategory(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-2 text-sm"
                  >
                    {orderedCategoryNames.map((cat) => (
                      <option key={cat} value={cat}>
                        {getCategoryDisplayName(cat)}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  type="submit"
                  className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs py-2.5 rounded-xl"
                >
                  نشر المنتج
                </button>
              </form>
            </div>
          )}

          {activeWorkspace === 'super_admin' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 border-t border-slate-100 pt-5">
              <form
                onSubmit={handleAddCampaign}
                className="border border-amber-100 rounded-2xl p-4 space-y-3 bg-amber-50/30"
              >
                <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-1.5">
                  <Megaphone className="w-4 h-4 text-orange-500" />
                  <span>إدارة العروض الخاصة والأوكازيون والإعلانات</span>
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={campaignType}
                    onChange={(e) =>
                      setCampaignType(e.target.value as StorefrontCampaignType)
                    }
                    className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold"
                  >
                    <option value="special_offer">عرض خاص</option>
                    <option value="okazion">أوكازيون</option>
                    <option value="ad">إعلان مميز</option>
                    <option value="poster">بوستر إعلاني</option>
                  </select>
                  <select
                    value={campaignTargetCategory}
                    onChange={(e) => setCampaignTargetCategory(e.target.value)}
                    className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold"
                  >
                    {orderedCategoryNames.map((cat) => (
                      <option key={cat} value={cat}>
                        {getCategoryDisplayName(cat)}
                      </option>
                    ))}
                  </select>
                </div>
                <input
                  type="text"
                  value={campaignTitle}
                  onChange={(e) => setCampaignTitle(e.target.value)}
                  placeholder="عنوان العرض أو الأوكازيون"
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={campaignBadgeText}
                    onChange={(e) => setCampaignBadgeText(e.target.value)}
                    placeholder="شارة العرض"
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    value={campaignDiscountLabel}
                    onChange={(e) => setCampaignDiscountLabel(e.target.value)}
                    placeholder="نسبة الخصم (مثال: خصم 25%)"
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs py-2.5 rounded-xl"
                >
                  إضافة الحملة إلى الواجهة
                </button>
              </form>

              <div className="border border-slate-100 rounded-2xl p-4 space-y-3 bg-slate-50/40">
                <div className="flex items-center justify-between">
                  <h3 className="font-extrabold text-sm text-slate-900">
                    حسابات التسوية والتحصيل الإداري
                  </h3>
                  <button
                    type="button"
                    onClick={() => setRevealSecretAccounts((prev) => !prev)}
                    className="text-xs font-bold text-emerald-700 hover:underline"
                  >
                    {revealSecretAccounts ? 'إخفاء البيانات' : 'إظهار البيانات'}
                  </button>
                </div>
                <div className="space-y-2 text-xs">
                  <div className="bg-white border border-slate-200 rounded-xl p-3">
                    <span className="font-bold text-slate-500 block">InstaPay:</span>
                    <span className="font-black text-slate-900">
                      {revealSecretAccounts ? hiddenInstaPayAccount : '•••••••••••'}
                    </span>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-xl p-3">
                    <span className="font-bold text-slate-500 block">المحفظة:</span>
                    <span className="font-black text-slate-900">
                      {revealSecretAccounts ? hiddenWalletAccount : '•••••••••••'}
                    </span>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <input
                    type="text"
                    value={hiddenInstaPayAccount}
                    onChange={(e) => {
                      const val = e.target.value;
                      setHiddenInstaPayAccount(val);
                      safeStorageSet('tavila_hidden_instapay_v1', val);
                    }}
                    className="bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    value={hiddenWalletAccount}
                    onChange={(e) => {
                      const val = e.target.value;
                      setHiddenWalletAccount(val);
                      safeStorageSet('tavila_hidden_wallet_v1', val);
                    }}
                    className="bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs"
                  />
                </div>
              </div>
            </div>
          )}

          {activeWorkspace === 'merchant' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <form
                onSubmit={handleMerchantAddDraft}
                className="border border-slate-100 rounded-2xl p-4 space-y-3 bg-slate-50/50"
              >
                <h3 className="font-extrabold text-sm text-slate-900">
                  إضافة صنف جديد للمراجعة والاعتماد
                </h3>
                <input
                  type="text"
                  value={draftProdName}
                  onChange={(e) => setDraftProdName(e.target.value)}
                  placeholder="اسم الصنف"
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    value={draftProdPrice}
                    onChange={(e) => setDraftProdPrice(e.target.value)}
                    placeholder="السعر"
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    value={draftProdWeight}
                    onChange={(e) => setDraftProdWeight(e.target.value)}
                    placeholder="الوزن أو الحجم"
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm"
                  />
                </div>
                <input
                  type="text"
                  value={draftProdDetails}
                  onChange={(e) => setDraftProdDetails(e.target.value)}
                  placeholder="تفاصيل الصنف"
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs py-2.5 rounded-xl"
                >
                  إرسال الصنف للاعتماد
                </button>
              </form>

              <div className="border border-slate-100 rounded-2xl p-4 space-y-2.5">
                <h3 className="font-extrabold text-sm text-slate-900">
                  أصناف التاجر وحالة الاعتماد
                </h3>
                {merchantDrafts.map((draft) => (
                  <div
                    key={draft.id}
                    className="flex items-center justify-between gap-2 bg-slate-50 rounded-xl p-3 text-xs"
                  >
                    <div>
                      <div className="font-bold text-slate-900">{draft.name}</div>
                      <div className="text-slate-500">
                        السعر: {draft.price} ج.م • الحالة:{' '}
                        {draft.approvalStatus === 'approved_by_management_and_admin'
                          ? 'معتمد ومنشور'
                          : 'قيد المراجعة'}
                      </div>
                    </div>
                    {draft.approvalStatus !== 'approved_by_management_and_admin' && (
                      <button
                        type="button"
                        onClick={() => handleApproveMerchantDraft(draft.id)}
                        className="bg-emerald-600 text-white font-bold px-3 py-1.5 rounded-lg"
                      >
                        اعتماد ونشر
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="border-t border-slate-100 pt-4 space-y-2.5">
            <h3 className="font-extrabold text-sm text-slate-900">
              متابعة الطلبات وحالات التوصيل والتحصيل
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-600 border-b border-slate-200">
                    <th className="py-2.5 px-3">رقم الطلب</th>
                    <th className="py-2.5 px-3">العميل</th>
                    <th className="py-2.5 px-3">المحتوى</th>
                    <th className="py-2.5 px-3">الإجمالي</th>
                    <th className="py-2.5 px-3">المرحلة</th>
                    <th className="py-2.5 px-3">إجراء</th>
                  </tr>
                </thead>
                <tbody>
                  {deliveryOrders.map((ord) => (
                    <tr key={ord.id} className="border-b border-slate-100">
                      <td className="py-2.5 px-3 font-bold">{ord.id}</td>
                      <td className="py-2.5 px-3">{ord.customerName}</td>
                      <td className="py-2.5 px-3">{ord.itemSummary}</td>
                      <td className="py-2.5 px-3 font-bold text-emerald-700">
                        {formatMoney(ord.amount, language)}
                      </td>
                      <td className="py-2.5 px-3">{ord.stage}</td>
                      <td className="py-2.5 px-3">
                        <button
                          type="button"
                          onClick={() =>
                            handleAdvanceOrderStage(ord.id, 'delivered_to_customer')
                          }
                          className="bg-orange-500 hover:bg-orange-600 text-white font-bold px-2.5 py-1 rounded-lg"
                        >
                          تأكيد التسليم
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>
    );
  };

  return (
    <div
      dir={language === 'ar' ? 'rtl' : 'ltr'}
      className="min-h-screen bg-[#fafaf9] text-slate-900 flex flex-col justify-between selection:bg-orange-100 selection:text-orange-900"
      style={{
        zoom: pageZoom !== 100 ? `${pageZoom}%` : undefined
      }}
    >
      {/* شريط التنبيهات العائم */}
      {toastMessage ? (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[100] bg-slate-900 text-white text-xs sm:text-sm font-bold px-5 py-2.5 rounded-full shadow-xl border border-slate-700">
          {toastMessage}
        </div>
      ) : null}

      {/* الهيدر العلوي */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200/80 shadow-sm">
        <div className="max-w-7xl mx-auto px-3 sm:px-5 py-2.5 flex items-center justify-between gap-2 sm:gap-4">
          {/* الشعار والهوية */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setActiveWorkspace(null);
                handleSelectCategory('الماركت', '');
              }}
              className="flex items-center gap-2.5 text-right group"
            >
              <img
                src={LOGO_IMAGE}
                alt="TAVILA"
                className="w-11 h-11 rounded-2xl object-cover border border-orange-200 shadow-sm"
              />
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-black text-lg sm:text-xl tracking-tight text-emerald-800">
                    TAVILA
                  </span>
                  <span className="text-xs font-extrabold text-orange-600 bg-orange-50 px-2 py-0.5 rounded-full">
                    {language === 'ar' ? 'تافيلا' : 'Tavila'}
                  </span>
                </div>
                <p className="text-[11px] font-bold text-slate-500 leading-tight">
                  {language === 'ar' ? BRAND_SLOGAN_AR : BRAND_SLOGAN_EN}
                </p>
              </div>
            </button>
          </div>

          {/* شريط البحث السريع */}
          <div className="hidden md:flex flex-1 max-w-md">
            <button
              type="button"
              onClick={() => setShowGlobalSearchModal(true)}
              className="w-full flex items-center justify-between bg-slate-100 hover:bg-slate-200/70 border border-slate-200 rounded-2xl px-4 py-2 text-xs font-bold text-slate-500 transition-colors"
            >
              <span className="flex items-center gap-2">
                <Search className="w-4 h-4 text-orange-500" />
                <span>
                  {language === 'ar'
                    ? 'ابحث عن منتج أو قسم في تافيلا...'
                    : 'Search products or categories in Tavila...'}
                </span>
              </span>
              <span className="text-[10px] bg-white px-2 py-0.5 rounded-lg border border-slate-200 text-slate-600">
                {products.length} {language === 'ar' ? 'صنف' : 'items'}
              </span>
            </button>
          </div>

          {/* أزرار التحكم باللغة والتكبير والموقع والسلة */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setIsLocationModalOpen(true)}
              className="hidden sm:inline-flex items-center gap-1.5 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 rounded-xl px-2.5 py-1.5 text-xs font-bold"
              title={customerLocationText}
            >
              <Truck className="w-3.5 h-3.5 text-orange-600 shrink-0" />
              <span className="max-w-[120px] truncate">{customerLocationText}</span>
            </button>

            <div className="hidden lg:flex items-center bg-slate-100 rounded-xl p-0.5 border border-slate-200">
              <button
                type="button"
                onClick={handleZoomOut}
                className="p-1.5 hover:bg-white rounded-lg text-slate-700"
                title="تصغير العرض"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={handleZoomReset}
                className="px-1.5 text-[11px] font-extrabold text-slate-700"
                title="إعادة الحجم الافتراضي"
              >
                {pageZoom}%
              </button>
              <button
                type="button"
                onClick={handleZoomIn}
                className="p-1.5 hover:bg-white rounded-lg text-slate-700"
                title="تكبير العرض"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => setLanguage((prev) => (prev === 'ar' ? 'en' : 'ar'))}
              className="bg-slate-100 hover:bg-slate-200 text-slate-800 font-extrabold text-xs px-2.5 py-2 rounded-xl border border-slate-200"
            >
              {language === 'ar' ? 'EN' : 'عربي'}
            </button>

            <button
              type="button"
              onClick={() => setShowGlobalSearchModal(true)}
              className="md:hidden bg-slate-100 hover:bg-slate-200 text-slate-700 p-2 rounded-xl border border-slate-200"
              aria-label="بحث"
            >
              <Search className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="relative inline-flex items-center gap-1.5 bg-orange-500 hover:bg-orange-600 text-white font-extrabold text-xs px-3 py-2 rounded-xl shadow-sm transition-colors"
            >
              <ShoppingCart className="w-4 h-4" />
              <span className="hidden sm:inline">
                {language === 'ar' ? 'السلة' : 'Cart'}
              </span>
              <span className="bg-white text-orange-600 font-black text-[11px] px-1.5 py-0.5 rounded-full">
                {cartCount}
              </span>
            </button>
          </div>
        </div>

        {/* شريط الأقسام السريع */}
        <div className="border-t border-slate-100 bg-white">
          <div className="max-w-7xl mx-auto px-3 sm:px-5 py-2 flex items-center gap-2 overflow-x-auto no-scrollbar">
            <button
              type="button"
              onClick={() => setShowAllCategoriesDrawer(true)}
              className="shrink-0 inline-flex items-center gap-1.5 bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs px-3 py-1.5 rounded-xl"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>{language === 'ar' ? 'كل الأقسام' : 'All Categories'}</span>
            </button>

            {orderedCategoryNames.map((catName) => {
              const isSelected = selectedCategory === catName && !activeWorkspace;
              return (
                <button
                  key={catName}
                  type="button"
                  onClick={() => {
                    setActiveWorkspace(null);
                    handleSelectCategory(catName, '');
                  }}
                  className={`shrink-0 text-xs font-extrabold px-3 py-1.5 rounded-xl transition-colors ${
                    isSelected
                      ? 'bg-orange-500 text-white shadow-sm'
                      : 'bg-slate-100 hover:bg-orange-50 text-slate-700 hover:text-orange-700'
                  }`}
                >
                  {getCategoryDisplayName(catName)}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* المحتوى الرئيسي */}
      <main className="flex-1">
        {renderWorkspacePanel()}

        {!activeWorkspace && (
          <div className="max-w-7xl mx-auto px-3 sm:px-5 py-5 space-y-8">
            {/* بنر الهوية الرئيسي والحملات */}
            <section
              ref={showcaseSectionRef}
              className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch"
            >
              <div className="lg:col-span-2 bg-gradient-to-br from-emerald-900 via-emerald-800 to-slate-900 text-white rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-md">
                <div className="space-y-3 text-center sm:text-right">
                  <span className="inline-flex items-center gap-1.5 bg-orange-500/20 border border-orange-400/40 text-orange-200 text-xs font-extrabold px-3 py-1 rounded-full">
                    <Sparkles className="w-3.5 h-3.5 text-orange-400" />
                    <span>{language === 'ar' ? BRAND_SLOGAN_AR : BRAND_SLOGAN_EN}</span>
                  </span>
                  <h1 className="text-2xl sm:text-4xl font-black leading-tight">
                    {language === 'ar'
                      ? 'تافيلا — متجرك المتكامل لكل احتياجاتك اليومية'
                      : 'Tavila — Your Complete Store for Daily Needs'}
                  </h1>
                  <p className="text-xs sm:text-sm text-emerald-100/90 max-w-xl leading-relaxed">
                    {language === 'ar'
                      ? 'تسوق من أقسام الماركت والأغذية والأزياء والإلكترونيات والمستلزمات المنزلية مع توصيل سريع ومباشر.'
                      : 'Shop across market, groceries, fashion, electronics, and home essentials with fast direct delivery.'}
                  </p>
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => handleSelectCategory('الماركت', '')}
                      className="bg-orange-500 hover:bg-orange-600 text-white font-extrabold text-xs sm:text-sm px-5 py-2.5 rounded-2xl shadow"
                    >
                      {language === 'ar' ? 'تسوق الماركت الآن' : 'Shop Market Now'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveBottomPanel('partner')}
                      className="bg-white/10 hover:bg-white/20 text-white border border-white/25 font-bold text-xs sm:text-sm px-4 py-2.5 rounded-2xl"
                    >
                      {language === 'ar' ? PARTNER_SLOGAN_AR : PARTNER_SLOGAN_EN}
                    </button>
                  </div>
                </div>

                <img
                  src={HERO_IMAGE}
                  alt="TAVILA Banner"
                  className="w-44 sm:w-56 h-36 sm:h-44 object-contain rounded-2xl bg-white/95 p-2 shadow-lg shrink-0"
                />
              </div>

              {/* بطاقات العروض والأوكازيون */}
              <div className="flex flex-col gap-3">
                {campaigns
                  .filter((c) => c.active)
                  .slice(0, 2)
                  .map((camp) => (
                    <div
                      key={camp.id}
                      onClick={() => handleSelectCategory(camp.targetCategory, '')}
                      className="flex-1 bg-white rounded-3xl border border-orange-100 hover:border-orange-300 p-4 flex items-center justify-between gap-3 cursor-pointer shadow-sm transition-all"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5">
                          <span className="bg-orange-500 text-white text-[10px] font-black px-2.5 py-0.5 rounded-full">
                            {camp.badgeText}
                          </span>
                          {camp.discountLabel ? (
                            <span className="bg-emerald-50 text-emerald-700 text-[10px] font-extrabold px-2 py-0.5 rounded-full">
                              {camp.discountLabel}
                            </span>
                          ) : null}
                        </div>
                        <h3 className="font-black text-sm text-slate-900 leading-snug">
                          {camp.title}
                        </h3>
                        <p className="text-xs text-slate-500 line-clamp-2">
                          {camp.subtitle}
                        </p>
                      </div>
                      <Tag className="w-7 h-7 text-orange-500 shrink-0" />
                    </div>
                  ))}
              </div>
            </section>

            {/* شبكة الأقسام الرئيسية */}
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-lg sm:text-xl font-black text-slate-900">
                  {language === 'ar' ? 'الأقسام الرئيسية' : 'Main Categories'}
                </h2>
                <button
                  type="button"
                  onClick={() => setShowAllCategoriesDrawer(true)}
                  className="text-xs font-extrabold text-orange-600 hover:text-orange-700 inline-flex items-center gap-1"
                >
                  <span>{language === 'ar' ? 'عرض الكل' : 'View All'}</span>
                  <ChevronLeft className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-2.5">
                {orderedCategoryNames.slice(0, 16).map((catName) => {
                  const active = selectedCategory === catName;
                  return (
                    <button
                      key={catName}
                      type="button"
                      onClick={() => handleSelectCategory(catName, '')}
                      className={`rounded-2xl p-2.5 border text-center transition-all flex flex-col items-center gap-2 ${
                        active
                          ? 'bg-orange-50 border-orange-400 shadow-sm'
                          : 'bg-white border-slate-100 hover:border-orange-200'
                      }`}
                    >
                      <img
                        src={resolveSafeImage(
                          categoryImages[catName],
                          TAVILA_BRAND_IMAGE
                        )}
                        alt={catName}
                        className="w-12 h-12 rounded-xl object-cover bg-amber-50"
                      />
                      <span className="text-xs font-extrabold text-slate-800 line-clamp-2 leading-tight">
                        {getCategoryDisplayName(catName)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* قسم المنتجات والأقسام الفرعية */}
            <section ref={productsSectionRef} className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
                <div>
                  <h2 className="text-lg sm:text-xl font-black text-slate-900">
                    {getCategoryDisplayName(selectedCategory)}
                    {selectedSubcategory ? ` — ${selectedSubcategory}` : ''}
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {language === 'ar'
                      ? `عدد الأصناف المتاحة: ${displayedProducts.length}`
                      : `Available items: ${displayedProducts.length}`}
                  </p>
                </div>

                {activeSubcategories.length > 0 ? (
                  <div className="flex items-center gap-1.5 overflow-x-auto max-w-full pb-1">
                    <button
                      type="button"
                      onClick={() => setSelectedSubcategory('')}
                      className={`shrink-0 text-xs font-bold px-3 py-1.5 rounded-xl ${
                        !selectedSubcategory
                          ? 'bg-emerald-700 text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {language === 'ar' ? 'الكل' : 'All'}
                    </button>
                    {activeSubcategories.map((sub) => (
                      <button
                        key={sub.name}
                        type="button"
                        onClick={() => setSelectedSubcategory(sub.name)}
                        className={`shrink-0 text-xs font-bold px-3 py-1.5 rounded-xl ${
                          selectedSubcategory === sub.name
                            ? 'bg-emerald-700 text-white'
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }`}
                      >
                        {sub.name}
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>

              {displayedProducts.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
                  {displayedProducts.slice(0, 30).map(renderProductCard)}
                </div>
              ) : (
                <div className="bg-white rounded-3xl border border-slate-100 p-10 text-center space-y-3">
                  <Package className="w-10 h-10 text-slate-400 mx-auto" />
                  <p className="font-bold text-slate-700">
                    {language === 'ar'
                      ? 'لا توجد منتجات مطابقة للتصفية الحالية'
                      : 'No products match the current filter'}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategory('الماركت');
                      setSelectedSubcategory('');
                    }}
                    className="bg-orange-500 text-white text-xs font-bold px-4 py-2 rounded-xl"
                  >
                    {language === 'ar' ? 'العودة إلى الماركت' : 'Back to Market'}
                  </button>
                </div>
              )}
            </section>

            {/* تصنيفات تهمك */}
            <section className="space-y-3">
              <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-orange-500" />
                <span>
                  {language === 'ar' ? 'تصنيفات تهمك' : 'Categories You May Like'}
                </span>
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {interestingCategories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => handleSelectCategory(cat, '')}
                    className="bg-white hover:bg-orange-50/50 border border-slate-100 hover:border-orange-200 rounded-2xl p-3.5 text-right transition-all flex items-center justify-between"
                  >
                    <span className="font-extrabold text-xs sm:text-sm text-slate-800">
                      {getCategoryDisplayName(cat)}
                    </span>
                    <ChevronLeft className="w-4 h-4 text-orange-500 shrink-0" />
                  </button>
                ))}
              </div>
            </section>
          </div>
        )}
      </main>

      {/* الفوتر السفلي */}
      <footer className="bg-slate-900 text-slate-200 mt-10">
        <div className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
          <div className="space-y-2">
            <div className="font-black text-base text-white">TAVILA • تافيلا</div>
            <p className="text-slate-400 leading-relaxed">
              {language === 'ar'
                ? `${BRAND_SLOGAN_AR} — منصة متكاملة للتسوق والماركت والشركاء والتوصيل.`
                : `${BRAND_SLOGAN_EN} — Complete platform for shopping, market, partners, and delivery.`}
            </p>
          </div>

          <div className="space-y-2">
            <div className="font-extrabold text-sm text-white">
              {language === 'ar' ? 'بوابات الشركاء والدعم' : 'Partner & Support Portals'}
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setActiveBottomPanel('account')}
                className="bg-slate-800 hover:bg-slate-700 text-white px-3 py-1.5 rounded-xl font-bold"
              >
                {language === 'ar' ? 'حسابي' : 'My Account'}
              </button>
              <button
                type="button"
                onClick={() => setActiveBottomPanel('partner')}
                className="bg-slate-800 hover:bg-slate-700 text-white px-3 py-1.5 rounded-xl font-bold"
              >
                {language === 'ar' ? 'انضم كشريك' : 'Join as Partner'}
              </button>
              <button
                type="button"
                onClick={() => setActiveBottomPanel('call_center_login')}
                className="bg-emerald-700 hover:bg-emerald-600 text-white px-3 py-1.5 rounded-xl font-bold"
              >
                {language === 'ar' ? 'الكول سنتر' : 'Call Center'}
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <div className="font-extrabold text-sm text-white">
              {language === 'ar' ? 'طرق الدفع المتاحة' : 'Available Payment Methods'}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {paymentMethodChoices.map((pm) => (
                <span
                  key={pm.id}
                  className="bg-slate-800 text-slate-300 px-2.5 py-1 rounded-lg text-[11px]"
                >
                  {language === 'ar' ? pm.ar : pm.en}
                </span>
              ))}
            </div>
          </div>
        </div>
        <div className="border-t border-slate-800 py-3 px-4 text-center text-[11px] text-slate-400">
          © 2026 TAVILA — {language === 'ar' ? BRAND_SLOGAN_AR : BRAND_SLOGAN_EN}
        </div>
      </footer>

      {/* شريط التنقل السفلي للموبايل */}
      <nav className="sticky bottom-0 z-30 bg-white/95 backdrop-blur border-t border-slate-200 px-2 py-1.5 flex items-center justify-around text-[11px] font-extrabold">
        <button
          type="button"
          onClick={() => {
            setActiveWorkspace(null);
            handleSelectCategory('الماركت', '');
          }}
          className="flex flex-col items-center gap-0.5 text-slate-700 hover:text-orange-600 py-1 px-2"
        >
          <Home className="w-4 h-4" />
          <span>{language === 'ar' ? 'الرئيسية' : 'Home'}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveBottomPanel('account')}
          className="flex flex-col items-center gap-0.5 text-slate-700 hover:text-orange-600 py-1 px-2"
        >
          <User className="w-4 h-4" />
          <span>{language === 'ar' ? 'حسابي' : 'Account'}</span>
        </button>

        <button
          type="button"
          onClick={() => setIsCartOpen(true)}
          className="flex flex-col items-center gap-0.5 text-slate-700 hover:text-orange-600 py-1 px-2 relative"
        >
          <ShoppingCart className="w-4 h-4" />
          <span>
            {language === 'ar' ? `السلة (${cartCount})` : `Cart (${cartCount})`}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveBottomPanel('payment')}
          className="flex flex-col items-center gap-0.5 text-slate-700 hover:text-orange-600 py-1 px-2"
        >
          <CreditCard className="w-4 h-4" />
          <span>{language === 'ar' ? 'الدفع' : 'Payment'}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveBottomPanel('partner')}
          className="flex flex-col items-center gap-0.5 text-slate-700 hover:text-orange-600 py-1 px-2"
        >
          <Handshake className="w-4 h-4" />
          <span>{language === 'ar' ? 'شريك' : 'Partner'}</span>
        </button>
      </nav>

      {/* درج كل الأقسام */}
      {showAllCategoriesDrawer && (
        <div className="fixed inset-0 z-50 bg-black/50 flex justify-end">
          <div className="w-full max-w-md bg-white h-full overflow-y-auto p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-black text-base text-slate-900">
                {language === 'ar' ? 'جميع الأقسام والأقسام الفرعية' : 'All Categories'}
              </h3>
              <button
                type="button"
                onClick={() => setShowAllCategoriesDrawer(false)}
                className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              {filteredCategories.map((cat) => (
                <div
                  key={cat.name}
                  className="border border-slate-100 rounded-2xl p-3 space-y-2"
                >
                  <button
                    type="button"
                    onClick={() => handleSelectCategory(cat.name, '')}
                    className="w-full text-right font-extrabold text-sm text-emerald-800 hover:text-orange-600 flex items-center justify-between"
                  >
                    <span>{getCategoryDisplayName(cat.name)}</span>
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  {cat.subcategories.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {cat.subcategories.map((sub) => (
                        <button
                          key={sub.name}
                          type="button"
                          onClick={() => handleSelectCategory(cat.name, sub.name)}
                          className="text-[11px] font-bold bg-slate-100 hover:bg-orange-50 text-slate-700 hover:text-orange-700 px-2.5 py-1 rounded-lg"
                        >
                          {sub.name}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* نافذة السلة */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex justify-end">
          <div className="w-full max-w-md bg-white h-full flex flex-col justify-between p-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-black text-base text-slate-900 flex items-center gap-2">
                <ShoppingCart className="w-5 h-5 text-orange-500" />
                <span>
                  {language === 'ar'
                    ? `سلة المشتريات (${cartCount})`
                    : `Shopping Cart (${cartCount})`}
                </span>
              </h3>
              <button
                type="button"
                onClick={() => setIsCartOpen(false)}
                className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto py-3 space-y-2.5">
              {cart.length === 0 ? (
                <div className="text-center py-12 text-slate-500 text-sm font-bold">
                  {language === 'ar'
                    ? 'السلة فارغة حالياً — أضف منتجاتك المفضلة'
                    : 'Your cart is currently empty'}
                </div>
              ) : (
                cart.map((item) => (
                  <div
                    key={item.product.id}
                    className="flex items-center justify-between gap-2.5 bg-slate-50 border border-slate-100 rounded-2xl p-3"
                  >
                    <img
                      src={resolveSafeImage(item.product.image, TAVILA_BRAND_IMAGE)}
                      alt={item.product.name}
                      className="w-14 h-14 rounded-xl object-cover bg-white shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="font-extrabold text-xs text-slate-900 truncate">
                        {item.product.name}
                      </div>
                      <div className="text-xs font-black text-emerald-700 mt-0.5">
                        {formatMoney((item.product.price ?? 0) * item.quantity, language)}
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleUpdateCartQty(item.product.id, -1)}
                        className="p-1.5 rounded-lg bg-white border border-slate-200"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="text-xs font-black w-6 text-center">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleUpdateCartQty(item.product.id, 1)}
                        className="p-1.5 rounded-lg bg-white border border-slate-200"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveFromCart(item.product.id)}
                        className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && (
              <div className="border-t border-slate-100 pt-3 space-y-2.5">
                <div className="flex items-center justify-between text-xs font-bold text-slate-600">
                  <span>{language === 'ar' ? 'قيمة المنتجات:' : 'Subtotal:'}</span>
                  <span>{formatMoney(cartSubtotal, language)}</span>
                </div>
                <div className="flex items-center justify-between text-xs font-bold text-slate-600">
                  <span>{language === 'ar' ? 'رسوم التوصيل:' : 'Delivery fee:'}</span>
                  <span>{formatMoney(estimatedDeliveryFee, language)}</span>
                </div>
                <div className="flex items-center justify-between text-sm font-black text-slate-900 border-t border-slate-100 pt-2">
                  <span>{language === 'ar' ? 'الإجمالي:' : 'Total:'}</span>
                  <span className="text-emerald-700">
                    {formatMoney(cartGrandTotal, language)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleOpenCheckoutFromCart}
                  className="w-full bg-orange-500 hover:bg-orange-600 text-white font-black text-sm py-3 rounded-2xl shadow"
                >
                  {language === 'ar' ? 'إتمام الطلب' : 'Proceed to Checkout'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* لوحات الحساب والدفع والشركاء والكول سنتر */}
      {activeBottomPanel && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-3">
          <div className="w-full max-w-lg bg-white rounded-3xl border border-slate-200 shadow-2xl p-5 max-h-[90vh] overflow-y-auto space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-black text-base text-slate-900">
                {activeBottomPanel === 'account'
                  ? language === 'ar'
                    ? 'تسجيل الدخول / الحساب'
                    : 'Account Sign In'
                  : activeBottomPanel === 'payment'
                    ? language === 'ar'
                      ? 'وسائل الدفع'
                      : 'Payment Methods'
                    : activeBottomPanel === 'call_center_login'
                      ? language === 'ar'
                        ? 'دخول الكول سنتر'
                        : 'Call Center Login'
                      : language === 'ar'
                        ? 'انضمام الشركاء والمندوبين'
                        : 'Partners & Couriers'}
              </h3>
              <button
                type="button"
                onClick={() => setActiveBottomPanel(null)}
                className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {activeBottomPanel === 'account' && (
              <form onSubmit={handleCustomerAuthSubmit} className="space-y-3">
                <input
                  type="text"
                  value={customerSub.name}
                  onChange={(e) =>
                    setCustomerSub((prev) => ({ ...prev, name: e.target.value }))
                  }
                  placeholder={language === 'ar' ? 'الاسم الكامل' : 'Full Name'}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
                />
                <input
                  type="tel"
                  value={customerSub.phone}
                  onChange={(e) =>
                    setCustomerSub((prev) => ({ ...prev, phone: e.target.value }))
                  }
                  placeholder={language === 'ar' ? 'رقم الهاتف' : 'Phone Number'}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
                />
                <input
                  type="email"
                  value={customerSub.email}
                  onChange={(e) =>
                    setCustomerSub((prev) => ({ ...prev, email: e.target.value }))
                  }
                  placeholder={
                    language === 'ar'
                      ? 'البريد الإلكتروني (اختياري)'
                      : 'Email (optional)'
                  }
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm py-2.5 rounded-xl"
                >
                  {language === 'ar' ? 'دخول' : 'Continue'}
                </button>
              </form>
            )}

            {activeBottomPanel === 'payment' && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  {paymentMethodChoices.map((pm) => (
                    <button
                      key={pm.id}
                      type="button"
                      onClick={() => setSelectedPaymentMethod(pm.id)}
                      className={`p-2.5 rounded-xl border text-xs font-extrabold text-right ${
                        selectedPaymentMethod === pm.id
                          ? 'border-orange-500 bg-orange-50 text-orange-800'
                          : 'border-slate-200 bg-white text-slate-700'
                      }`}
                    >
                      {language === 'ar' ? pm.ar : pm.en}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={paymentPhoneOrRef}
                  onChange={(e) => setPaymentPhoneOrRef(e.target.value)}
                  placeholder="رقم التحويل أو المرجع"
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
                />
                <button
                  type="button"
                  onClick={() => {
                    setPaymentConfirmationMsg('تم تسجيل بيانات الدفع للمراجعة');
                    showToast('تم تسجيل بيانات الدفع');
                  }}
                  className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold text-sm py-2.5 rounded-xl"
                >
                  تأكيد بيانات الدفع
                </button>
                {paymentConfirmationMsg ? (
                  <p className="text-xs font-bold text-emerald-700">
                    {paymentConfirmationMsg}
                  </p>
                ) : null}
              </div>
            )}

            {activeBottomPanel === 'partner' && (
              <form onSubmit={handlePartnerRegisterSubmit} className="space-y-3">
                <select
                  value={partnerRole}
                  onChange={(e) => setPartnerRole(e.target.value as PartnerRole)}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm font-bold"
                >
                  <option value="merchant">تاجر / متجر</option>
                  <option value="courier">مندوب توصيل</option>
                  <option value="delivery_company">شركة توصيل</option>
                  <option value="call_center_partner">كول سنتر</option>
                </select>
                <input
                  type="text"
                  value={partnerName}
                  onChange={(e) => setPartnerName(e.target.value)}
                  placeholder="الاسم الكامل"
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
                />
                <input
                  type="tel"
                  value={partnerPhone}
                  onChange={(e) => setPartnerPhone(e.target.value)}
                  placeholder="رقم الهاتف"
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  value={partnerStoreName}
                  onChange={(e) => setPartnerStoreName(e.target.value)}
                  placeholder="اسم النشاط أو المتجر"
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm py-2.5 rounded-xl"
                >
                  تسجيل طلب الشراكة
                </button>
                {partnerNotice ? (
                  <p className="text-xs font-bold text-emerald-700">{partnerNotice}</p>
                ) : null}
              </form>
            )}

            {activeBottomPanel === 'call_center_login' && (
              <form onSubmit={handleCallCenterLoginSubmit} className="space-y-3">
                <input
                  type="text"
                  value={callCenterLoginId}
                  onChange={(e) => setCallCenterLoginId(e.target.value)}
                  placeholder="كود الموظف"
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
                />
                <input
                  type="password"
                  value={callCenterLoginCode}
                  onChange={(e) => setCallCenterLoginCode(e.target.value)}
                  placeholder="رمز الدخول"
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
                />
                {callCenterLoginError ? (
                  <p className="text-xs font-bold text-rose-600">{callCenterLoginError}</p>
                ) : null}
                <button
                  type="submit"
                  className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm py-2.5 rounded-xl"
                >
                  دخول لوحة الكول سنتر
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* نافذة البحث الشامل */}
      {showGlobalSearchModal && (
        <GlobalProductSearch
          isOpen={showGlobalSearchModal}
          onClose={() => setShowGlobalSearchModal(false)}
          products={products as any}
          language={language}
          onAddToCart={(prod: any) => handleAddToCart(prod as StoreProduct, 1)}
          onSelectProduct={(prod: any) => {
            setSelectedProductModal(prod as StoreProduct);
            setShowGlobalSearchModal(false);
          }}
        />
      )}

      {/* نافذة تفاصيل المنتج */}
      {selectedProductModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-3">
          <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200 shadow-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold px-2.5 py-1 rounded-full bg-amber-50 text-amber-800">
                {getCategoryDisplayName(selectedProductModal.category)}
              </span>
              <button
                type="button"
                onClick={() => setSelectedProductModal(null)}
                className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <img
              src={resolveSafeImage(selectedProductModal.image, TAVILA_BRAND_IMAGE)}
              alt={selectedProductModal.name}
              className="w-full h-56 object-cover rounded-2xl bg-amber-50"
            />
            <div>
              <h3 className="font-black text-lg text-slate-900">
                {selectedProductModal.name}
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                {selectedProductModal.description}
              </p>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
              <span className="font-black text-lg text-emerald-700">
                {selectedProductModal.price !== null
                  ? formatMoney(selectedProductModal.price, language)
                  : language === 'ar'
                    ? 'السعر قريباً'
                    : 'Price soon'}
              </span>
              <button
                type="button"
                onClick={() => {
                  handleAddToCart(selectedProductModal, 1);
                  setSelectedProductModal(null);
                }}
                className="bg-orange-500 hover:bg-orange-600 text-white font-extrabold text-xs px-5 py-2.5 rounded-xl"
              >
                {language === 'ar' ? 'إضافة إلى السلة' : 'Add to Cart'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* نافذة اختيار موقع العميل */}
      {isLocationModalOpen && (
        <CustomerLocation
          isOpen={isLocationModalOpen}
          onClose={() => setIsLocationModalOpen(false)}
          currentLocation={customerLocationText}
          onSaveLocation={(loc: string) => {
            setCustomerLocationText(loc);
            setIsLocationModalOpen(false);
            showToast(`تم تحديث الموقع إلى: ${loc}`);
          }}
          language={language}
        />
      )}

      {/* نافذة إتمام الطلب */}
      {isCheckoutOpen && (
        <Checkout
          isOpen={isCheckoutOpen}
          onClose={() => setIsCheckoutOpen(false)}
          cart={cart as any}
          subtotal={cartSubtotal}
          deliveryFee={estimatedDeliveryFee}
          totalAmount={cartGrandTotal}
          customerLocation={customerLocationText}
          customerInfo={customerSub}
          language={language}
          onConfirmOrder={handleOrderConfirmed}
        />
      )}
    </div>
  );
};

export default App;
