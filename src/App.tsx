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

    .replace(/<script [^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')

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

    availability: 'available'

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

    availability: 'available'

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

        categoryImages[mappedCategory] || LOGO_IMAGE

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

            price: defaultMarketPriceByCategory[category.name] ?? 45,

            category: category.name,

            subcategory: subcategory.name,

            image: resolveSafeImage(categoryImages[category.name], LOGO_IMAGE),

            brand: 'تافيلا',

            variant: subcategory.name,

            packSize: 'متوفر',

            availability: 'available' as const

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

  if (item.availability === 'out_of_stock') return false;

  return item.availability === 'available' || foodCategories.has(item.category);

};

  

const getCategoryImage = (name: string): string =>

  resolveSafeImage(categoryImages[name], SAFE_FALLBACK_IMAGE);

  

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

          <strong className="tavila-product-price">

            {item.price === null

              ? isAr

                ? 'السعر يحدد عند الطلب'

                : 'Price on request'

              : formatMoney(language, item.price)}

          </strong>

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

          {isAr ? 'أضف للسلة' : 'Add'}

        </button>

      </div>

    </div>

  );

}

  

export default function App() {

  const [language, setLanguage] = useState<Language>(() =>

    safeStorageGet('tavila-language') === 'en' ? 'en' : 'ar'

  );

  

  const [pageZoom, setPageZoom] = useState<number>(() => {

    const raw = Number(safeStorageGet('tavila-page-zoom'));

    if (Number.isFinite(raw) && raw >= MIN_PAGE_ZOOM && raw <= MAX_PAGE_ZOOM) {

      return raw;

    }

    return 100;

  });

  

  const [customerServicePhone, setCustomerServicePhone] = useState<string>(

    () => safeStorageGet('tavila-cs-phone') || ''

  );

  const [whatsappSupportNumber, setWhatsappSupportNumber] = useState<string>(

    () => safeStorageGet('tavila-wa-number') || ''

  );

  const [whatsappWelcomeMessage, setWhatsappWelcomeMessage] = useState<string>(

    () =>

      safeStorageGet('tavila-wa-greeting') ||

      'مرحباً، أتواصل مع خدمة عملاء TAVILA وأحتاج إلى المساعدة.'

  );

  const [csPhoneDraft, setCsPhoneDraft] = useState<string>(

    () => safeStorageGet('tavila-cs-phone') || ''

  );

  const [waNumberDraft, setWaNumberDraft] = useState<string>(

    () => safeStorageGet('tavila-wa-number') || ''

  );

  const [waGreetingDraft, setWaGreetingDraft] = useState<string>(

    () =>

      safeStorageGet('tavila-wa-greeting') ||

      'مرحباً، أتواصل مع خدمة عملاء TAVILA وأحتاج إلى المساعدة.'

  );

  const [showNearbyStoresSection, setShowNearbyStoresSection] = useState<boolean>(

    () => safeStorageGet('tavila-nearby-stores') !== 'false'

  );

  

  // معاينة مباشرة للتعديلات داخل لوحة التحكم

  const [livePreviewEnabled, setLivePreviewEnabled] = useState<boolean>(false);

  

  // أقسام مضافة عبر الحالة لتحديث المعاينة فوراً دون طفرات على الثوابت

  const [customCategories, setCustomCategories] = useState<CatalogCategoryDef[]>(

    () => {

      try {

        const raw = safeStorageGet('tavila-custom-categories');

        const parsed = raw ? JSON.parse(raw) : [];

        return Array.isArray(parsed) ? parsed : [];

      } catch {

        return [];

      }

    }

  );

  

  const [callCenterPartners, setCallCenterPartners] = useState<

    CallCenterPartnerRecord[]

  >(() => {

    try {

      const raw = safeStorageGet('tavila-cc-partners');

      const parsed = raw ? JSON.parse(raw) : [];

      return Array.isArray(parsed) ? parsed : [];

    } catch {

      return [];

    }

  });

  const [activeCallCenterAgentId, setActiveCallCenterAgentId] = useState<

    string | null

  >(null);

  const [ccLoginIdentifier, setCcLoginIdentifier] = useState('');

  const [ccLoginPassword, setCcLoginPassword] = useState('');

  

  const [callCenterComplaints, setCallCenterComplaints] = useState<

    CallCenterComplaintRecord[]

  >(() => {

    try {

      const raw = safeStorageGet('tavila-cc-complaints');

      const parsed = raw ? JSON.parse(raw) : [];

      return Array.isArray(parsed) ? parsed : [];

    } catch {

      return [];

    }

  });

  

  const [callCenterActivityLogs, setCallCenterActivityLogs] = useState<

    CallCenterActivityLogRecord[]

  >(() => {

    try {

      const raw = safeStorageGet('tavila-cc-logs');

      const parsed = raw ? JSON.parse(raw) : [];

      return Array.isArray(parsed) ? parsed : [];

    } catch {

      return [];

    }

  });

  

  const [renamedCategories, setRenamedCategories] = useState<

    Record<string, string>

  >(() => {

    try {

      const raw = safeStorageGet('tavila-renamed-categories');

      return raw ? JSON.parse(raw) : {};

    } catch {

      return {};

    }

  });

  const [removedCategories, setRemovedCategories] = useState<string[]>(() => {

    try {

      const raw = safeStorageGet('tavila-removed-categories');

      const parsed = raw ? JSON.parse(raw) : [];

      return Array.isArray(parsed) ? parsed : [];

    } catch {

      return [];

    }

  });

  const [customCategoryImages, setCustomCategoryImages] = useState<

    Record<string, string>

  >(() => {

    try {

      const raw = safeStorageGet('tavila-custom-cat-images');

      return raw ? JSON.parse(raw) : {};

    } catch {

      return {};

    }

  });

  const [customCategoryOrder, setCustomCategoryOrder] = useState<string[]>(() => {

    try {

      const raw = safeStorageGet('tavila-custom-cat-order');

      const parsed = raw ? JSON.parse(raw) : [];

      return Array.isArray(parsed) ? parsed : [];

    } catch {

      return [];

    }

  });

  const [displayLayoutMode, setDisplayLayoutMode] = useState<

    'priority' | 'best_selling' | 'alphabetical'

  >('priority');

  const [extraSubcategoriesByCat, setExtraSubcategoriesByCat] = useState<

    Record<string, string[]>

  >(() => {

    try {

      const raw = safeStorageGet('tavila-extra-subcats');

      return raw ? JSON.parse(raw) : {};

    } catch {

      return {};

    }

  });

  const [customCatalogProducts, setCustomCatalogProducts] = useState<

    StoreProduct[]

  >(() => {

    try {

      const raw = safeStorageGet('tavila-custom-products');

      const parsed = raw ? JSON.parse(raw) : [];

      return Array.isArray(parsed) ? parsed : [];

    } catch {

      return [];

    }

  });

  const [categorySalesBoost, setCategorySalesBoost] = useState<

    Record<string, number>

  >({});

  

  const [showcaseValues, setShowcaseValues] = useState<ShowcaseValueItem[]>(() => {

    try {

      const raw = safeStorageGet('tavila-showcase-values');

      const parsed = raw ? JSON.parse(raw) : null;

      return Array.isArray(parsed) && parsed.length > 0

        ? parsed

        : initialShowcaseValues;

    } catch {

      return initialShowcaseValues;

    }

  });

  const [campaigns, setCampaigns] = useState<StorefrontCampaign[]>(() => {

    try {

      const raw = safeStorageGet('tavila-campaigns');

      const parsed = raw ? JSON.parse(raw) : null;

      return Array.isArray(parsed) && parsed.length > 0

        ? parsed

        : initialCampaigns;

    } catch {

      return initialCampaigns;

    }

  });

  

  const [gmNewCatName, setGmNewCatName] = useState('');

  const [gmNewCatSalesScore, setGmNewCatSalesScore] = useState('750');

  const [gmNewCatImage, setGmNewCatImage] = useState('');

  const [gmSubParentCat, setGmSubParentCat] = useState('إلكترونيات');

  const [gmNewSubName, setGmNewSubName] = useState('');

  const [gmRenameTargetCat, setGmRenameTargetCat] = useState('إلكترونيات');

  const [gmRenameNewLabel, setGmRenameNewLabel] = useState('');

  

  const [cmpType, setCmpType] = useState<StorefrontCampaignType>('special_offer');

  const [cmpTitle, setCmpTitle] = useState('');

  const [cmpSubtitle, setCmpSubtitle] = useState('');

  const [cmpBadgeText, setCmpBadgeText] = useState('');

  const [cmpDiscountLabel, setCmpDiscountLabel] = useState('');

  const [cmpTargetCategory, setCmpTargetCategory] = useState('الماركت');

  const [cmpImageUrl, setCmpImageUrl] = useState('');

  

  const [removedProductIds] = useState<string[]>([]);

  const [productOverrides] = useState<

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

  >({});

  

  const [liveClock, setLiveClock] = useState<string>(() =>

    new Date().toLocaleTimeString('ar-EG', {

      hour: '2-digit',

      minute: '2-digit',

      second: '2-digit'

    })

  );

  

  useEffect(() => {

    const timer = window.setInterval(() => {

      setLiveClock(

        new Date().toLocaleTimeString(language === 'ar' ? 'ar-EG' : 'en-US', {

          hour: '2-digit',

          minute: '2-digit',

          second: '2-digit'

        })

      );

    }, 1000);

    return () => window.clearInterval(timer);

  }, [language]);

  

  useEffect(() => {

    safeStorageSet('tavila-page-zoom', String(pageZoom));

    document.documentElement.style.fontSize = `${(pageZoom / 100) * 16}px`;

    return () => {

      document.documentElement.style.fontSize = '';

    };

  }, [pageZoom]);

  

  useEffect(() => {

    if (!hasConfiguredSupabase) return;

    let active = true;

    supabase

      .from('tavila_homepage_settings')

      .select('*')

      .eq('id', 'default')

      .maybeSingle()

      .then(({ data }) => {

        if (!active || !data) return;

        if (typeof data.customer_service_phone === 'string') {

          setCustomerServicePhone(data.customer_service_phone);

          setCsPhoneDraft(data.customer_service_phone);

        }

        if (typeof data.whatsapp_number === 'string' && data.whatsapp_number) {

          setWhatsappSupportNumber(data.whatsapp_number);

          setWaNumberDraft(data.whatsapp_number);

        }

        if (

          typeof data.whatsapp_welcome_message === 'string' &&

          data.whatsapp_welcome_message

        ) {

          setWhatsappWelcomeMessage(data.whatsapp_welcome_message);

          setWaGreetingDraft(data.whatsapp_welcome_message);

        }

        if (typeof data.nearby_stores_visible === 'boolean') {

          setShowNearbyStoresSection(data.nearby_stores_visible);

        }

      });

    return () => {

      active = false;

    };

  }, []);

  

  useEffect(() => {

    safeStorageSet('tavila-cs-phone', customerServicePhone);

  }, [customerServicePhone]);

  

  useEffect(() => {

    safeStorageSet('tavila-wa-number', whatsappSupportNumber);

  }, [whatsappSupportNumber]);

  

  useEffect(() => {

    safeStorageSet('tavila-wa-greeting', whatsappWelcomeMessage);

  }, [whatsappWelcomeMessage]);

  

  useEffect(() => {

    safeStorageSet('tavila-nearby-stores', String(showNearbyStoresSection));

  }, [showNearbyStoresSection]);

  

  useEffect(() => {

    safeStorageSet('tavila-cc-partners', JSON.stringify(callCenterPartners));

  }, [callCenterPartners]);

  

  useEffect(() => {

    safeStorageSet('tavila-cc-complaints', JSON.stringify(callCenterComplaints));

  }, [callCenterComplaints]);

  

  useEffect(() => {

    safeStorageSet('tavila-cc-logs', JSON.stringify(callCenterActivityLogs));

  }, [callCenterActivityLogs]);

  

  useEffect(() => {

    safeStorageSet('tavila-custom-categories', JSON.stringify(customCategories));

  }, [customCategories]);

  

  useEffect(() => {

    safeStorageSet(

      'tavila-renamed-categories',

      JSON.stringify(renamedCategories)

    );

  }, [renamedCategories]);

  

  useEffect(() => {

    safeStorageSet(

      'tavila-removed-categories',

      JSON.stringify(removedCategories)

    );

  }, [removedCategories]);

  

  useEffect(() => {

    safeStorageSet(

      'tavila-custom-cat-images',

      JSON.stringify(customCategoryImages)

    );

  }, [customCategoryImages]);

  

  useEffect(() => {

    safeStorageSet(

      'tavila-custom-cat-order',

      JSON.stringify(customCategoryOrder)

    );

  }, [customCategoryOrder]);

  

  useEffect(() => {

    safeStorageSet(

      'tavila-extra-subcats',

      JSON.stringify(extraSubcategoriesByCat)

    );

  }, [extraSubcategoriesByCat]);

  

  useEffect(() => {

    safeStorageSet(

      'tavila-custom-products',

      JSON.stringify(customCatalogProducts)

    );

  }, [customCatalogProducts]);

  

  useEffect(() => {

    safeStorageSet('tavila-showcase-values', JSON.stringify(showcaseValues));

  }, [showcaseValues]);

  

  useEffect(() => {

    safeStorageSet('tavila-campaigns', JSON.stringify(campaigns));

  }, [campaigns]);

  

  const handleZoomIn = () =>

    setPageZoom((z) => Math.min(MAX_PAGE_ZOOM, z + PAGE_ZOOM_STEP));

  const handleZoomOut = () =>

    setPageZoom((z) => Math.max(MIN_PAGE_ZOOM, z - PAGE_ZOOM_STEP));

  const handleZoomReset = () => setPageZoom(100);

  

  const [showSessionSplash, setShowSessionSplash] = useState<boolean>(() => {

    try {

      return sessionStorage.getItem('tavila-session-splash-shown') !== 'true';

    } catch {

      return false;

    }

  });

  

  const dismissSessionSplash = () => {

    setShowSessionSplash(false);

    try {

      sessionStorage.setItem('tavila-session-splash-shown', 'true');

    } catch {

      // تجاهل خطأ التخزين

    }

  };

  

  const [hiddenInstaPayNumber, setHiddenInstaPayNumber] = useState<string>(

    INITIAL_HIDDEN_INSTAPAY

  );

  const [hiddenWalletNumber, setHiddenWalletNumber] = useState<string>(

    INITIAL_HIDDEN_WALLET

  );

  const [newInstaPayDraft, setNewInstaPayDraft] = useState<string>(

    INITIAL_HIDDEN_INSTAPAY

  );

  const [newWalletDraft, setNewWalletDraft] = useState<string>(

    INITIAL_HIDDEN_WALLET

  );

  const [showHiddenChannelsForGM, setShowHiddenChannelsForGM] =

    useState<boolean>(false);

  

  const [activeAdminPin, setActiveAdminPin] = useState<string>(

    SUPER_ADMIN_DEFAULT_PIN

  );

  const [newAdminPinDraft, setNewAdminPinDraft] = useState<string>('');

  const [gmailApprovalChecked, setGmailApprovalChecked] = useState<boolean>(false);

  

  const [merchantOrderNotificationsActive, setMerchantOrderNotificationsActive] =

    useState<boolean>(true);

  const [courierOrderNotificationsActive, setCourierOrderNotificationsActive] =

    useState<boolean>(true);

  

  const [freeActivationCode, setFreeActivationCode] = useState<string>(() =>

    generateActivationCode()

  );

  const [codeDeliveryChannel, setCodeDeliveryChannel] = useState<

    'phone' | 'whatsapp' | 'gmail'

  >('whatsapp');

  const [codeDeliveryTarget, setCodeDeliveryTarget] = useState<string>('');

  

  const [orderFinancialAdj, setOrderFinancialAdj] = useState<

    Record<

      string,

      { discount: number; bonus: number; settledToTavila: boolean }

    >

  >({});

  

  const [securityAlertsLog, setSecurityAlertsLog] = useState<string[]>([

    `المدير العام المعتمد: ${SUPER_ADMIN_FULL_NAME}`

  ]);

  

  const recordAuditEntry = (entry: string) => {

    setSecurityAlertsLog((prev) => [sanitizeInput(entry), ...prev.slice(0, 24)]);

  };

  

  const appendCallCenterLog = (

    entry: Omit<CallCenterActivityLogRecord, 'id' | 'createdAt'>

  ) => {

    const record: CallCenterActivityLogRecord = {

      ...entry,

      id: `LOG-${Date.now().toString().slice(-5)}`,

      createdAt: new Date().toISOString().slice(0, 16).replace('T', ' ')

    };

    setCallCenterActivityLogs((prev) => [record, ...prev]);

  

    if (hasConfiguredSupabase) {

      supabase

        .from('call_center_activity_logs')

        .insert({

          actor_name: record.actorName,

          actor_role: record.actorRole,

          order_id: record.orderId,

          action_type: record.actionType,

          action_result: record.actionResult,

          notes: record.notes

        })

        .then(() => undefined);

    }

  };

  

  const miniCatsScrollRef = useRef<HTMLDivElement | null>(null);

  const interestingTwoRowRef = useRef<HTMLDivElement | null>(null);

  

  const [authenticatedMemberRole, setAuthenticatedMemberRole] =

    useState<ActiveWorkspaceRole>(null);

  

  const [adminPinInput, setAdminPinInput] = useState('');

  const [adminGoogleCodeInput, setAdminGoogleCodeInput] = useState('');

  const [superAdminUnlocked, setSuperAdminUnlocked] = useState(false);

  const [superAdminTab, setSuperAdminTab] = useState<

    | 'storefront_studio'

    | 'call_center_admin'

    | 'subscribers'

    | 'orders'

    | 'delivered'

    | 'returned'

    | 'accounts'

    | 'ledger'

    | 'pnl'

    | 'products_manager'

  >('storefront_studio');

  

  const [activeRoleWorkspace, setActiveRoleWorkspace] =

    useState<ActiveWorkspaceRole>(null);

  

  const [showOwnerRoleConfirmation, setShowOwnerRoleConfirmation] =

    useState(false);

  const [pendingOwnerRoleChoice, setPendingOwnerRoleChoice] =

    useState<ActiveWorkspaceRole>('super_admin');

  

  const [customerSub, setCustomerSub] = useState<CustomerSubscriptionData>(() => {

    try {

      const raw = safeStorageGet('tavila-customer-sub');

      const saved = raw ? JSON.parse(raw) : null;

      if (saved && typeof saved === 'object') return saved;

    } catch {

      // تجاهل خطأ التحليل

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

  

  const [liveGeoLocation, setLiveGeoLocation] = useState<{

    street: string;

    district: string;

    city: string;

    fullLabelAr: string;

    fullLabelEn: string;

    loading: boolean;

  }>(() => ({

    street: '',

    district: 'حي الضواحي',

    city: 'بورسعيد',

    fullLabelAr: 'حي الضواحي - بورسعيد',

    fullLabelEn: 'Al Dawahy District - Port Said',

    loading: false

  }));

  

  const [customerOrders, setCustomerOrders] = useState<CustomerOrderRecord[]>(() => {

    try {

      const raw = safeStorageGet('tavila-customer-orders');

      const parsed = raw ? JSON.parse(raw) : [];

      return Array.isArray(parsed) ? parsed : [];

    } catch {

      return [];

    }

  });

  

  const [activeOrderInvoice, setActiveOrderInvoice] =

    useState<CustomerOrderRecord | null>(null);

  const [showOrderSuccessModal, setShowOrderSuccessModal] = useState(false);

  const [lastActiveSectionBeforeCheckout, setLastActiveSectionBeforeCheckout] =

    useState<string>('الرئيسية');

  

  const [confirmForm, setConfirmForm] = useState({

    governorate: 'بورسعيد',

    city: 'بورسعيد',

    district: '',

    streetOrArea: '',

    detailedAddress: '',

    phone: '',

    notes: ''

  });

  const [confirmSavedNotice, setConfirmSavedNotice] = useState<string>('');

  const [showNotificationsDrawer, setShowNotificationsDrawer] = useState<boolean>(false);

  const [nowTickMs, setNowTickMs] = useState<number>(() => Date.now());

  const [cancelNoticeMsg, setCancelNoticeMsg] = useState<string>('');

  const [dismissedFloatingOrderIds, setDismissedFloatingOrderIds] = useState<string[]>([]);

  

  const activeFloatingOrder = useMemo(() => {

    if (!customerSub.isVerified) return null;

    return (

      customerOrders.find(

        (o) => o.status !== 'cancelled' && !dismissedFloatingOrderIds.includes(o.orderId)

      ) || null

    );

  }, [customerSub.isVerified, customerOrders, dismissedFloatingOrderIds]);

  

  const activeNotificationBadgeCount = useMemo(() => {

    if (!customerSub.isVerified) return 0;

    return customerOrders.filter((o) => o.status !== 'cancelled').length;

  }, [customerSub.isVerified, customerOrders]);

  

  const handleReactivateCancelledOrder = (orderId: string) => {

    const target = customerOrders.find((o) => o.orderId === orderId);

    if (!target) return;

    const nowTime = new Date().toLocaleTimeString(isArabic ? 'ar-EG' : 'en-US');

    const reactivatedAtMs = Date.now();

  

    setCustomerOrders((prev) =>

      prev.map((o) =>

        o.orderId === orderId

          ? {

              ...o,

              status: 'confirmed',

              createdAtMs: reactivatedAtMs,

              failureReason: undefined,

              steps: o.steps.map((st, idx) =>

                idx <= 1

                  ? { ...st, completed: true, timestamp: nowTime }

                  : { ...st, completed: false, timestamp: undefined }

              )

            }

          : o

      )

    );

  

    if (activeOrderInvoice && activeOrderInvoice.orderId === orderId) {

      setActiveOrderInvoice({

        ...activeOrderInvoice,

        status: 'confirmed',

        createdAtMs: reactivatedAtMs,

        failureReason: undefined

      });

    }

  

    setDismissedFloatingOrderIds((prev) => prev.filter((id) => id !== orderId));

  

    setDeliveryOrders((prev) => {

      const exists = prev.some((d) => d.id === orderId);

      if (exists) {

        return prev.map((d) => (d.id === orderId ? { ...d, returned: false } : d));

      }

      return [

        {

          id: orderId,

          customerName: target.customerName || customerSub.name || 'عميل TAVILA',

          customerPhone: target.customerPhone || customerSub.phone || '',

          customerAddress: target.deliveryAddress || '',

          merchantName: 'شركاء TAVILA',

          merchantLocation: liveGeoLocation.city || 'بورسعيد',

          courierName: 'قيد التعيين التلقائي',

          deliveryCompanyName: 'TAVILA Express',

          itemSummary: target.items.map((i) => `${i.name} × ${i.quantity}`).join(' | '),

          dateTime: nowTime,

          amount: target.total,

          deliveryFee: target.deliveryFee,

          cashCollected: false,

          settledToManagement: false,

          returned: false,

          stage: 'approved_with_merchant'

        },

        ...prev

      ];

    });

  

    appendCallCenterLog({

      actorName: target.customerName || customerSub.name || 'عميل',

      actorRole: 'customer_reactivate',

      orderId,

      actionType: isArabic

        ? 'إعادة تنشيط وإعادة شراء عملية ملغاة'

        : 'Reactivated & Repurchased Cancelled Order',

      actionResult: isArabic ? 'تم التنشيط بنجاح' : 'Reactivated Successfully',

      notes: orderId

    });

  

    setCancelNoticeMsg(

      isArabic

        ? `تم إعادة تنشيط الطلب #${orderId} بنجاح وبدء المتابعة من جديد.`

        : `Order #${orderId} reactivated and tracking resumed.`

    );

  };

  

  useEffect(() => {

    const t = window.setInterval(() => setNowTickMs(Date.now()), 1000);

    return () => window.clearInterval(t);

  }, []);

  

  const FIVE_MINUTES_MS = 5 * 60 * 1000;

  

  const canCancelOrderWithin5Mins = (ord: CustomerOrderRecord): boolean => {

    if (ord.status === 'cancelled' || ord.status === 'failed' || ord.status === 'delivered') {

      return false;

    }

    const createdMs = ord.createdAtMs || Date.now();

    return nowTickMs - createdMs <= FIVE_MINUTES_MS;

  };

  

  const getRemainingCancelSeconds = (ord: CustomerOrderRecord): number => {

    const createdMs = ord.createdAtMs || Date.now();

    const remMs = Math.max(0, FIVE_MINUTES_MS - (nowTickMs - createdMs));

    return Math.ceil(remMs / 1000);

  };

  

  const formatCountdownMMSS = (totalSec: number): string => {

    const mins = Math.floor(totalSec / 60);

    const secs = totalSec % 60;

    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  };

  

  const handleCancelOrderWithinWindow = (orderId: string) => {

    const target = customerOrders.find((o) => o.orderId === orderId);

    if (!target) return;

    if (!canCancelOrderWithin5Mins(target)) {

      setCancelNoticeMsg(

        isArabic

          ? 'انتهت مهلة الـ 5 دقائق المسموحة لإلغاء الطلب.'

          : 'The 5-minute cancellation window has expired.'

      );

      return;

    }

  

    const cancelledTime = new Date().toLocaleTimeString(isArabic ? 'ar-EG' : 'en-US');

  

    setCustomerOrders((prev) =>

      prev.map((o) =>

        o.orderId === orderId

          ? {

              ...o,

              status: 'cancelled',

              failureReason: isArabic

                ? `تم إلغاء الطلب بواسطة العميل خلال أول 5 دقائق (${cancelledTime})`

                : `Cancelled by customer within 5 minutes (${cancelledTime})`

            }

          : o

      )

    );

  

    if (activeOrderInvoice && activeOrderInvoice.orderId === orderId) {

      setActiveOrderInvoice({

        ...activeOrderInvoice,

        status: 'cancelled',

        failureReason: isArabic

          ? `تم إلغاء الطلب بواسطة العميل خلال أول 5 دقائق (${cancelledTime})`

          : `Cancelled by customer within 5 minutes (${cancelledTime})`

      });

    }

  

    setDeliveryOrders((prev) =>

      prev.map((d) =>

        d.id === orderId

          ? {

              ...d,

              returned: true

            }

          : d

      )

    );

  

    appendCallCenterLog({

      actorName: target.customerName || customerSub.name || 'عميل',

      actorRole: 'customer_cancel_5m',

      orderId,

      actionType: isArabic

        ? 'إلغاء الطلب خلال أول 5 دقائق'

        : 'Order Cancelled Within 5 Minutes',

      actionResult: isArabic ? 'تم الإلغاء بنجاح' : 'Cancelled Successfully',

      notes: orderId

    });

  

    setDismissedFloatingOrderIds((prev) =>

      prev.includes(orderId) ? prev : [...prev, orderId]

    );

  

    setCancelNoticeMsg(

      isArabic

        ? `تم إلغاء الطلب #${orderId} وحفظه في الإشعارات مع إمكانية إعادة التنشيط والشراء.`

        : `Order #${orderId} cancelled and kept in notifications with reactivation option.`

    );

  };

  

  useEffect(() => {

    if (activeOrderInvoice) {

      const parts = (activeOrderInvoice.geoLocationText || '')

        .split(/[،,]/)

        .map((s) => s.trim())

        .filter(Boolean);

      const inferredStreet =

        activeOrderInvoice.streetOrArea ||

        parts.find((p) => p.includes('شارع') || p.includes('St.')) ||

        '';

      const inferredDistrict =

        activeOrderInvoice.district ||

        liveGeoLocation.district ||

        parts[0] ||

        'حي الضواحي';

      const inferredCity =

        activeOrderInvoice.city ||

        liveGeoLocation.city ||

        parts[parts.length - 1] ||

        'بورسعيد';

  

      setConfirmForm({

        governorate: activeOrderInvoice.governorate || 'بورسعيد',

        city: inferredCity,

        district: inferredDistrict,

        streetOrArea: inferredStreet,

        detailedAddress: activeOrderInvoice.deliveryAddress || customerSub.address || '',

        phone: activeOrderInvoice.customerPhone || customerSub.phone || '',

        notes: activeOrderInvoice.notes || ''

      });

      setConfirmSavedNotice('');

    }

  }, [activeOrderInvoice, liveGeoLocation, customerSub.address, customerSub.phone]);

  

  const handleSaveOrderDeliveryDetails = () => {

    if (!activeOrderInvoice) return;

    const composedAddress = [

      confirmForm.detailedAddress.trim(),

      confirmForm.streetOrArea.trim(),

      confirmForm.district.trim(),

      confirmForm.city.trim(),

      confirmForm.governorate.trim()

    ]

      .filter(Boolean)

      .join(' - ');

  

    const composedGeo = [

      confirmForm.streetOrArea.trim(),

      confirmForm.district.trim(),

      confirmForm.city.trim(),

      confirmForm.governorate.trim()

    ]

      .filter(Boolean)

      .join('، ');

  

    const updatedOrder: CustomerOrderRecord = {

      ...activeOrderInvoice,

      governorate: confirmForm.governorate.trim(),

      city: confirmForm.city.trim(),

      district: confirmForm.district.trim(),

      streetOrArea: confirmForm.streetOrArea.trim(),

      customerPhone: confirmForm.phone.trim(),

      notes: confirmForm.notes.trim(),

      deliveryAddress: composedAddress || activeOrderInvoice.deliveryAddress,

      geoLocationText: composedGeo || activeOrderInvoice.geoLocationText

    };

  

    setActiveOrderInvoice(updatedOrder);

    setCustomerOrders((prev) =>

      prev.map((o) => (o.orderId === updatedOrder.orderId ? updatedOrder : o))

    );

    setDeliveryOrders((prev) =>

      prev.map((d) =>

        d.id === updatedOrder.orderId

          ? {

              ...d,

              customerPhone: updatedOrder.customerPhone,

              customerAddress: updatedOrder.deliveryAddress

            }

          : d

      )

    );

    setConfirmSavedNotice(

      isArabic

        ? 'تم حفظ بيانات المحافظة والمدينة والحي والشارع والعنوان والهاتف والملاحظات بنجاح.'

        : 'Delivery address, phone, and notes saved successfully.'

    );

  };

  

  useEffect(() => {

    safeStorageSet('tavila-customer-orders', JSON.stringify(customerOrders));

  }, [customerOrders]);

  

  const detectCustomerGeoLocation = () => {

    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) return;

    setLiveGeoLocation((prev) => ({ ...prev, loading: true }));

    navigator.geolocation.getCurrentPosition(

      async (pos) => {

        try {

          const { latitude, longitude } = pos.coords;

          const res = await fetch(

            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}&accept-language=${language}`

          );

          const data = await res.json();

          const addr = data?.address || {};

          const street = addr.road || addr.street || addr.pedestrian || '';

          const district =

            addr.suburb || addr.neighbourhood || addr.quarter || addr.city_district || '';

          const city = addr.city || addr.town || addr.state || 'بورسعيد';

  

          const arParts = [

            street ? `شارع ${street}` : '',

            district,

            city

          ].filter(Boolean);

  

          const enParts = [

            street ? `${street} St.` : '',

            district,

            city

          ].filter(Boolean);

  

          setLiveGeoLocation({

            street,

            district,

            city,

            fullLabelAr: arParts.join('، ') || 'موقعك الحالي محدد',

            fullLabelEn: enParts.join(', ') || 'Current location detected',

            loading: false

          });

        } catch {

          setLiveGeoLocation((prev) => ({ ...prev, loading: false }));

        }

      },

      () => {

        setLiveGeoLocation((prev) => ({ ...prev, loading: false }));

      },

      { enableHighAccuracy: true, timeout: 8000 }

    );

  };

  

  useEffect(() => {

    detectCustomerGeoLocation();

  }, [language]);

  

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

  const [callCenterExtraDocImage, setCallCenterExtraDocImage] = useState('');

  const [vehicleType, setVehicleType] = useState('');

  const [driverLicenseImage, setDriverLicenseImage] = useState('');

  const [vehicleLicenseImage, setVehicleLicenseImage] = useState('');

  const [partnerActivationCode, setPartnerActivationCode] = useState<string>(() =>

    generateActivationCode()

  );

  const [partnerCodeInput, setPartnerCodeInput] = useState('');

  

  const [partnerRecords, setPartnerRecords] = useState<

    PartnerSubscriptionRecord[]

  >(() => {

    try {

      const raw = safeStorageGet('tavila-partner-records');

      const parsed = raw ? JSON.parse(raw) : [];

      return Array.isArray(parsed) ? parsed : [];

    } catch {

      return [];

    }

  });

  

  const [deliveryOrders, setDeliveryOrders] = useState<DeliveryOrderRecord[]>(

    () => {

      try {

        const raw = safeStorageGet('tavila-delivery-orders');

        const saved = raw ? JSON.parse(raw) : null;

        return Array.isArray(saved) && saved.length > 0

          ? saved

          : initialDeliveryOrders;

      } catch {

        return initialDeliveryOrders;

      }

    }

  );

  const [highlightedOrderIds, setHighlightedOrderIds] = useState<

    Record<string, boolean>

  >({});

  const [selectedCourierName, setSelectedCourierName] =

    useState('كابتن كريم حسن');

  const [selectedDeliveryCompanyName, setSelectedDeliveryCompanyName] =

    useState('شركة السريع للتوصيل');

  

  const [merchantDrafts, setMerchantDrafts] = useState<MerchantProductDraft[]>(

    () => {

      try {

        const raw = safeStorageGet('tavila-merchant-drafts');

        const saved = raw ? JSON.parse(raw) : null;

        return Array.isArray(saved) && saved.length > 0

          ? saved

          : initialMerchantDrafts;

      } catch {

        return initialMerchantDrafts;

      }

    }

  );

  const [editingDraftId, setEditingDraftId] = useState<string | null>(null);

  const [newProdName, setNewProdName] = useState('');

  const [newProdPrice, setNewProdPrice] = useState('');

  const [newProdWeightOrVolume, setNewProdWeightOrVolume] = useState('');

  const [newProdDetails, setNewProdDetails] = useState('');

  const [newProdStock, setNewProdStock] = useState('10');

  const [newProdCategory, setNewProdCategory] = useState('الماركت');

  const [newProdSubcategory, setNewProdSubcategory] =

    useState('أساسيات الماركت');

  const [newProdImage, setNewProdImage] = useState('');

  

  const [pnlPeriodLabel, setPnlPeriodLabel] = useState(

    'ديسمبر 2026 - الفترة الحالية'

  );

  const [pnlRevenues, setPnlRevenues] = useState(48500);

  const [pnlExpenses, setPnlExpenses] = useState(19200);

  

  const [selectedPaymentMethod, setSelectedPaymentMethod] =

    useState<PaymentMethodOption>(() => {

      const saved = safeStorageGet(

        'tavila-payment-method'

      ) as PaymentMethodOption | null;

      return saved || 'visa';

    });

  const [paymentCardNumber, setPaymentCardNumber] = useState<string>(

    () => safeStorageGet('tavila-card-number') || ''

  );

  const [paymentCardExpiry, setPaymentCardExpiry] = useState<string>(

    () => safeStorageGet('tavila-card-expiry') || ''

  );

  const [walletOrInstapayPhone, setWalletOrInstapayPhone] = useState<string>(

    () => safeStorageGet('tavila-wallet-instapay-phone') || ''

  );

  const [otherPaymentOptionText, setOtherPaymentOptionText] = useState<string>(

    () => safeStorageGet('tavila-other-payment-text') || ''

  );

  const [cardEnabledForLater, setCardEnabledForLater] = useState<boolean>(

    () => safeStorageGet('tavila-card-enabled-later') !== 'false'

  );

  

  const [panelFeedback, setPanelFeedback] = useState('');

  const [cartWarning, setCartWarning] = useState('');

  

  const [search, setSearch] = useState('');

  const [cart, setCart] = useState<Record<string, number>>(() => {

    const savedCart = safeStorageGet('tavila-cart');

    if (!savedCart) return {};

  

    try {

      const parsed: unknown = JSON.parse(savedCart);

      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {

        return {};

      }

  

      return Object.fromEntries(

        Object.entries(parsed as Record<string, unknown>).filter(

          ([productId, quantity]) =>

            Boolean(productId) &&

            typeof quantity === 'number' &&

            Number.isSafeInteger(quantity) &&

            quantity > 0

        )

      ) as Record<string, number>;

    } catch {

      return {};

    }

  });

  

  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const [selectedSubcategory, setSelectedSubcategory] = useState<string | null>(

    null

  );

  const [selectedProduct, setSelectedProduct] = useState<StoreProduct | null>(

    null

  );

  const [showCart, setShowCart] = useState(false);

  const [showSearch, setShowSearch] = useState(false);

  const [showSearchIcon, setShowSearchIcon] = useState(false);

  const [bottomPanel, setBottomPanel] = useState<BottomPanel>(null);

  const [currentPath, setCurrentPath] = useState<string>(() =>

    normalizeRoutePath(window.location.pathname)

  );

  

  const navigateToPath = (targetPath: string) => {

    const normalized = normalizeRoutePath(targetPath);

    try {

      if (normalizeRoutePath(window.location.pathname) !== normalized) {

        window.history.pushState({}, '', normalized);

      }

    } catch {

      // تجاهل خطأ pushState

    }

    setCurrentPath(normalized);

  };

  

  const cartSectionRef = useRef<HTMLElement | null>(null);

  const productScrollPosition = useRef<number | null>(null);

  

  const isArabic = language === 'ar';

  const direction = isArabic ? 'rtl' : 'ltr';

  

  const activeCallCenterAgent = useMemo(

    () =>

      callCenterPartners.find((p) => p.id === activeCallCenterAgentId) || null,

    [callCenterPartners, activeCallCenterAgentId]

  );

  

  const parsedCustomerServicePhone = useMemo(

    () => normalizeInternationalPhone(customerServicePhone),

    [customerServicePhone]

  );

  

  const parsedWhatsappSupport = useMemo(

    () => normalizeInternationalPhone(whatsappSupportNumber),

    [whatsappSupportNumber]

  );

  

  const [cmsSearchFilter, setCmsSearchFilter] = useState<string>('');

  const [newQuickItemTitle, setNewQuickItemTitle] = useState<string>('');

  const [editingItemId, setEditingItemId] = useState<string | null>(null);

  const [editingItemTitle, setEditingItemTitle] = useState<string>('');

  

  const relocateItemToIndex = (fromIdx: number, toIdx: number) => {

    setShowcaseValues((prev) => {

      if (

        fromIdx < 0 ||

        fromIdx >= prev.length ||

        toIdx < 0 ||

        toIdx >= prev.length ||

        fromIdx === toIdx

      ) {

        return prev;

      }

      const next = [...prev];

      const [moved] = next.splice(fromIdx, 1);

      next.splice(toIdx, 0, moved);

      return next;

    });

  };

  

  const addShowcaseValueItem = () => {

    const cleanTitle = sanitizeInput(newQuickItemTitle.trim());

    if (!cleanTitle) return;

    setShowcaseValues((prev) => [

      ...prev,

      {

        id: `custom-sec-${Date.now().toString().slice(-5)}`,

        labelAr: cleanTitle,

        labelEn: cleanTitle,

        valueText: `قيمة ${prev.length + 1}`,

        sectionKey: 'banner',

        visible: true

      }

    ]);

    setNewQuickItemTitle('');

  };

  

  const deleteShowcaseValueItem = (id: string) => {

    setShowcaseValues((prev) => prev.filter((item) => item.id !== id));

  };

  

  const saveShowcaseValueEdit = (id: string) => {

    const cleanTitle = sanitizeInput(editingItemTitle.trim());

    if (!cleanTitle) return;

    setShowcaseValues((prev) =>

      prev.map((item) =>

        item.id === id ? { ...item, labelAr: cleanTitle, labelEn: cleanTitle } : item

      )

    );

    setEditingItemId(null);

    setEditingItemTitle('');

  };

  

  const DEFAULT_SUPPORT_HOTLINE = '01272007394';

  

  const handleCustomerCallButtonClick = () => {

    setPanelFeedback('');

    const effectivePhone = parsedCustomerServicePhone.isValid

      ? customerServicePhone

      : DEFAULT_SUPPORT_HOTLINE;

    const telTarget = parsedCustomerServicePhone.isValid

      ? parsedCustomerServicePhone.telHref

      : `tel:${normalizeInternationalPhone(effectivePhone) || effectivePhone}`;

  

    appendCallCenterLog({

      actorName: customerSub.name || (isArabic ? 'عميل / زائر' : 'Customer / Guest'),

      actorRole: 'customer_call',

      orderId: customerOrders[0]?.orderId || '-',

      actionType: isArabic

        ? 'اتصال مباشر بالسماعة مع خدمة العملاء'

        : 'Direct Customer Support Handset Call',

      actionResult: isArabic ? 'بدء الاتصال الهاتفي المباشر' : 'Direct dialer launched',

      notes: effectivePhone

    });

  

    window.location.href = telTarget;

  };

  

  const openCallCenterStaffEntryMenu = () => {

    setPanelFeedback('');

    setBottomPanel('call_center_login');

  };

  

  const getCategoryMarketScore = (catName: string): number => {

    const normalized = normalizeMergedCategory(catName);

    const baseScore = MARKET_BEST_SELLER_SCORE[normalized] ?? 500;

    const boost = categorySalesBoost[normalized] ?? 0;

    return baseScore + boost;

  };

  

  const activeCategories = useMemo<CatalogCategoryDef[]>(() => {

    const baseList = [...customCategories, ...initialMergedCatalog].filter(

      (cat, index, arr) =>

        arr.findIndex(

          (item) => normalizeText(item.name) === normalizeText(cat.name)

        ) === index &&

        !removedCategories.includes(cat.name) &&

        !isIsisItem(cat.name) &&

        !MERGED_MARKET_SOURCE_CATEGORIES.has(cat.name)

    );

  

    const enrichedList: CatalogCategoryDef[] = baseList.map((cat) => {

      const extraSubs = extraSubcategoriesByCat[cat.name] || [];

      const existingNames = new Set(

        cat.subcategories.map((s) => normalizeText(s.name))

      );

      const mergedSubs = [...cat.subcategories];

      for (const extraSubName of extraSubs) {

        if (!existingNames.has(normalizeText(extraSubName))) {

          mergedSubs.push({ name: extraSubName, products: [] });

          existingNames.add(normalizeText(extraSubName));

        }

      }

      return {

        ...cat,

        subcategories: mergedSubs

      };

    });

  

    if (displayLayoutMode === 'best_selling') {

      return [...enrichedList].sort(

        (a, b) => getCategoryMarketScore(b.name) - getCategoryMarketScore(a.name)

      );

    }

  

    if (displayLayoutMode === 'alphabetical') {

      return [...enrichedList].sort((a, b) =>

        a.name.localeCompare(b.name, 'ar')

      );

    }

  

    if (customCategoryOrder.length > 0) {

      const orderRank = new Map<string, number>(

        customCategoryOrder.map((name, idx) => [name, idx])

      );

      return [...enrichedList].sort((a, b) => {

        const rankA = orderRank.has(a.name) ? orderRank.get(a.name)! : 999;

        const rankB = orderRank.has(b.name) ? orderRank.get(b.name)! : 999;

        if (rankA !== rankB) return rankA - rankB;

        return 0;

      });

    }

  

    const priorityRank = new Map<string, number>(

      FRONT_PRIORITY_ORDER.map((name, idx) => [name, idx])

    );

  

    return [...enrichedList].sort((a, b) => {

      const rankA = priorityRank.has(a.name) ? priorityRank.get(a.name)! : 500;

      const rankB = priorityRank.has(b.name) ? priorityRank.get(b.name)! : 500;

      if (rankA !== rankB) return rankA - rankB;

      return 0;

    });

  }, [

    customCategories,

    removedCategories,

    extraSubcategoriesByCat,

    displayLayoutMode,

    customCategoryOrder,

    categorySalesBoost

  ]);

  

  const interestingMarketBestSellerCategories = useMemo<

    CatalogCategoryDef[]

  >(() => {

    const nonFoodCategories = activeCategories.filter(

      (cat) => !isFoodOrBeverageCategory(cat.name)

    );

  

    return [...nonFoodCategories].sort(

      (a, b) => getCategoryMarketScore(b.name) - getCategoryMarketScore(a.name)

    );

  }, [activeCategories, categorySalesBoost]);

  

  const getDisplayCategoryName = (rawName: string): string => {

    const normalized = normalizeMergedCategory(rawName);

    if (renamedCategories[normalized]) return renamedCategories[normalized];

    if (normalized === 'الماركت') {

      return isArabic

        ? 'الماركت (ألبان وجبن وحلويات)'

        : 'Market (Dairy, Cheese & Sweets)';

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

        return {

          id: `merchant-approved-${d.id}`,

          name: d.name,

          description: d.details,

          price:

            Number(d.price) > 0

              ? Number(d.price)

              : defaultMarketPriceByCategory[mappedCat] ?? 35,

          category: mappedCat,

          subcategory: mappedSub,

          image: resolveSafeImage(

            d.imageUrl || categoryImages[mappedCat],

            LOGO_IMAGE

          ),

          brand: 'تاجر تافيلا',

          variant: d.details,

          packSize: d.weightOrVolume || '',

          availability: Number(d.stockCount) > 0 ? 'available' : 'out_of_stock'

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

        const resolvedPrice =

          ov?.price !== undefined

            ? ov.price

            : item.price !== null

            ? item.price

            : defaultMarketPriceByCategory[resolvedCat] ?? 35;

  

        if (!ov) {

          return {

            ...item,

            category: resolvedCat,

            price: resolvedPrice,

            image: safeImg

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

          subcategory: ov.subcategory ?? item.subcategory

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

    const partnerMatch = partnerRecords.some((rec) =>

      isOwnerIdentityMatch({

        name: rec.name,

        email: rec.email,

        phone: rec.phone

      })

    );

    return subMatch || partnerMatch;

  }, [

    customerSub.name,

    customerSub.email,

    customerSub.phone,

    partnerRecords

  ]);

  

  const headerFirstNameOnly = useMemo(() => {

    if (!customerSub.isVerified || !customerSub.name) return '';

    return getFirstNameOnly(customerSub.name);

  }, [customerSub.isVerified, customerSub.name]);

  

  useEffect(() => {

    safeStorageSet('tavila-cart', JSON.stringify(cart));

  }, [cart]);

  

  useEffect(() => {

    safeStorageSet('tavila-language', language);

    document.documentElement.lang = language;

    document.documentElement.dir = direction;

  }, [language, direction]);

  

  useEffect(() => {

    safeStorageSet('tavila-customer-sub', JSON.stringify(customerSub));

  }, [customerSub]);

  

  useEffect(() => {

    safeStorageSet('tavila-partner-records', JSON.stringify(partnerRecords));

  }, [partnerRecords]);

  

  useEffect(() => {

    safeStorageSet('tavila-delivery-orders', JSON.stringify(deliveryOrders));

  }, [deliveryOrders]);

  

  useEffect(() => {

    safeStorageSet('tavila-merchant-drafts', JSON.stringify(merchantDrafts));

  }, [merchantDrafts]);

  

  useEffect(() => {

    safeStorageSet('tavila-payment-method', selectedPaymentMethod);

    safeStorageSet('tavila-card-number', paymentCardNumber);

    safeStorageSet('tavila-card-expiry', paymentCardExpiry);

    safeStorageSet('tavila-wallet-instapay-phone', walletOrInstapayPhone);

    safeStorageSet('tavila-other-payment-text', otherPaymentOptionText);

    safeStorageSet('tavila-card-enabled-later', String(cardEnabledForLater));

  }, [

    selectedPaymentMethod,

    paymentCardNumber,

    paymentCardExpiry,

    walletOrInstapayPhone,

    otherPaymentOptionText,

    cardEnabledForLater

  ]);

  

  useEffect(() => {

    const onScroll = () => {

      const nextShow = window.scrollY > 110;

      setShowSearchIcon((prev) => (prev === nextShow ? prev : nextShow));

    };

    window.addEventListener('scroll', onScroll, { passive: true });

    onScroll();

    return () => window.removeEventListener('scroll', onScroll);

  }, []);

  

  useEffect(() => {

    const onPopState = () =>

      setCurrentPath(normalizeRoutePath(window.location.pathname));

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

  

  const selectedCatalogCategory = activeCategories.find(

    (category) =>

      category.name === normalizeMergedCategory(selectedCategory || '')

  );

  

  const availableSubcategories = useMemo(() => {

    const targetCat = normalizeMergedCategory(selectedCategory || '');

    const productSubcategories = products

      .filter((item) => item.category === targetCat)

      .map((item) => item.subcategory)

      .filter(Boolean);

  

    const catalogSubcategories = selectedCatalogCategory

      ? selectedCatalogCategory.subcategories.map((item) => item.name)

      : [];

  

    return Array.from(

      new Set([...catalogSubcategories, ...productSubcategories])

    );

  }, [selectedCategory, selectedCatalogCategory, products]);

  

  const merchantSubcategories = useMemo(() => {

    const targetCat = normalizeMergedCategory(newProdCategory);

    return (

      activeCategories

        .find((cat) => cat.name === targetCat)

        ?.subcategories.map((s) => s.name) || []

    );

  }, [newProdCategory, activeCategories]);

  

  const filteredCategories = useMemo(() => {

    return activeCategories.filter((category) =>

      normalizeText(getDisplayCategoryName(category.name)).includes(

        normalizeText(search)

      )

    );

  }, [search, activeCategories, renamedCategories, language]);

  

  const filteredProducts = useMemo(() => {

    const targetCat = selectedCategory

      ? normalizeMergedCategory(selectedCategory)

      : null;

    return products.filter((item) => {

      const matchesCategory = !targetCat || item.category === targetCat;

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

  

      return (

        matchesCategory &&

        matchesSubcategory &&

        normalizeText(searchable).includes(normalizeText(search))

      );

    });

  }, [search, selectedCategory, selectedSubcategory, products]);

  

  const cartItems = products.filter((item) => (cart[item.id] || 0) > 0);

  const cartCount = Object.values(cart).reduce(

    (sum, count) =>

      sum +

      (Number.isFinite(Number(count)) && Number(count) > 0

        ? Number(count)

        : 0),

    0

  );

  

  const knownTotal = cartItems.reduce(

    (sum, item) => sum + (item.price ?? 0) * cart[item.id],

    0

  );

  

  const pendingPriceCount = cartItems

    .filter((item) => item.price === null)

    .reduce((sum, item) => sum + cart[item.id], 0);

  

  const isCartMinimumMet = knownTotal >= MIN_ORDER_TOTAL;

  

  const isShowcaseSectionVisible = (

    key: ShowcaseValueItem['sectionKey']

  ): boolean => {

    const found = showcaseValues.find((sv) => sv.sectionKey === key);

    return found ? found.visible : true;

  };

  

  const handleSaveHomepageContactSettings = async (e: React.FormEvent) => {

    e.preventDefault();

    const cleanCs = sanitizeInput(csPhoneDraft.trim());

    const cleanWa = sanitizeInput(waNumberDraft.trim());

    const cleanMsg = sanitizeInput(waGreetingDraft.trim());

  

    if (cleanCs && !normalizeInternationalPhone(cleanCs).isValid) {

      setPanelFeedback(translate(language, 'invalidPhoneFormat'));

      return;

    }

    if (cleanWa && !normalizeInternationalPhone(cleanWa).isValid) {

      setPanelFeedback(translate(language, 'invalidPhoneFormat'));

      return;

    }

  

    setCustomerServicePhone(cleanCs);

    setWhatsappSupportNumber(cleanWa);

    setWhatsappWelcomeMessage(cleanMsg);

  

    if (hasConfiguredSupabase) {

      await supabase.from('tavila_homepage_settings').upsert({

        id: 'default',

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

      const temp = copy[index];

      copy[index] = copy[target];

      copy[target] = temp;

      return copy.map((item, idx) => ({

        ...item,

        valueText: `قيمة ${idx + 1}`

      }));

    });

    recordAuditEntry('إعادة ترتيب قيم الواجهة بواسطة المدير العام');

  };

  

  const toggleShowcaseValueVisibility = (id: string) => {

    setShowcaseValues((prev) =>

      prev.map((item) =>

        item.id === id ? { ...item, visible: !item.visible } : item

      )

    );

  };

  

  const handleAddCampaign = (e: React.FormEvent) => {

    e.preventDefault();

    if (!cmpTitle.trim()) return;

    const defaultBadgeByType: Record<StorefrontCampaignType, string> = {

      ad: 'إعلان',

      poster: 'بوستر',

      special_offer: 'عرض خاص',

      okazion: 'أوكازيون'

    };

    const created: StorefrontCampaign = {

      id: `CMP-${Date.now().toString().slice(-4)}`,

      type: cmpType,

      title: sanitizeInput(cmpTitle.trim()),

      subtitle: sanitizeInput(cmpSubtitle.trim()) || BRAND_SLOGAN_AR,

      badgeText: sanitizeInput(cmpBadgeText.trim()) || defaultBadgeByType[cmpType],

      discountLabel: sanitizeInput(cmpDiscountLabel.trim()),

      imageUrl: resolveSafeImage(

        cmpImageUrl || categoryImages[cmpTargetCategory],

        LOGO_IMAGE

      ),

      targetCategory: cmpTargetCategory,

      active: true,

      priority: campaigns.length + 1

    };

    setCampaigns((prev) => [created, ...prev]);

    setCmpTitle('');

    setCmpSubtitle('');

    setCmpBadgeText('');

    setCmpDiscountLabel('');

    setCmpImageUrl('');

    setPanelFeedback(

      isArabic

        ? `تمت إضافة (${created.badgeText}) إلى الواجهة بنجاح.`

        : `${created.badgeText} added to storefront.`

    );

    recordAuditEntry(`إضافة ${created.badgeText}: ${created.title}`);

  };

  

  const moveCampaignOrder = (index: number, directionStep: -1 | 1) => {

    setCampaigns((prev) => {

      const target = index + directionStep;

      if (target < 0 || target >= prev.length) return prev;

      const copy = [...prev];

      const temp = copy[index];

      copy[index] = copy[target];

      copy[target] = temp;

      return copy.map((item, idx) => ({ ...item, priority: idx + 1 }));

    });

  };

  

  const handleCreateCategoryByGM = (e: React.FormEvent) => {

    e.preventDefault();

    const cleanName = sanitizeInput(gmNewCatName.trim());

    if (!cleanName) return;

  

    setCustomCategories((prev) => {

      if (

        prev.some((c) => normalizeText(c.name) === normalizeText(cleanName))

      ) {

        return prev;

      }

      return [

        { name: cleanName, subcategories: [{ name: 'عام', products: [] }] },

        ...prev

      ];

    });

  

    setRemovedCategories((prev) => prev.filter((c) => c !== cleanName));

    setCustomCategoryOrder((prev) => {

      const current =

        prev.length > 0 ? prev : activeCategories.map((c) => c.name);

      return [cleanName, ...current.filter((x) => x !== cleanName)];

    });

  

    if (gmNewCatImage.trim()) {

      setCustomCategoryImages((prev) => ({

        ...prev,

        [cleanName]: resolveSafeImage(gmNewCatImage, LOGO_IMAGE)

      }));

    }

  

    const scoreNum = Number(gmNewCatSalesScore) || 750;

    setCategorySalesBoost((prev) => ({

      ...prev,

      [cleanName]: scoreNum - (MARKET_BEST_SELLER_SCORE[cleanName] ?? 500)

    }));

  

    setGmNewCatName('');

    setGmNewCatImage('');

    setPanelFeedback(

      isArabic

        ? `تم إنشاء القسم «${cleanName}» وتحديث ترتيبات العرض فوراً.`

        : `Category "${cleanName}" created and display order updated immediately.`

    );

    recordAuditEntry(`إنشاء قسم جديد في الواجهة: ${cleanName}`);

  };

  

  const handleAddSubcategoryByGM = (e: React.FormEvent) => {

    e.preventDefault();

    const cleanSub = sanitizeInput(gmNewSubName.trim());

    if (!cleanSub || !gmSubParentCat) return;

    setExtraSubcategoriesByCat((prev) => {

      const existing = prev[gmSubParentCat] || [];

      if (

        existing.some((s) => normalizeText(s) === normalizeText(cleanSub))

      ) {

        return prev;

      }

      return {

        ...prev,

        [gmSubParentCat]: [...existing, cleanSub]

      };

    });

    setGmNewSubName('');

    setPanelFeedback(

      isArabic

        ? `تمت إضافة القسم الفرعي «${cleanSub}» داخل «${getDisplayCategoryName(

            gmSubParentCat

          )}».`

        : `Subcategory "${cleanSub}" added under ${gmSubParentCat}.`

    );

    recordAuditEntry(`إضافة قسم فرعي ${cleanSub} إلى ${gmSubParentCat}`);

  };

  

  const handleRenameCategoryByGM = (e: React.FormEvent) => {

    e.preventDefault();

    const cleanLabel = sanitizeInput(gmRenameNewLabel.trim());

    if (!gmRenameTargetCat || !cleanLabel) return;

    setRenamedCategories((prev) => ({

      ...prev,

      [gmRenameTargetCat]: cleanLabel

    }));

    setGmRenameNewLabel('');

    setPanelFeedback(

      isArabic ? 'تم تعديل اسم القسم بنجاح.' : 'Category name updated.'

    );

    recordAuditEntry(

      `تعديل اسم القسم ${gmRenameTargetCat} إلى ${cleanLabel}`

    );

  };

  

  const moveCategoryInOrder = (catName: string, directionStep: -1 | 1) => {

    setDisplayLayoutMode('priority');

    const currentOrder = activeCategories.map((c) => c.name);

    const idx = currentOrder.indexOf(catName);

    const targetIdx = idx + directionStep;

    if (idx < 0 || targetIdx < 0 || targetIdx >= currentOrder.length) return;

    const nextOrder = [...currentOrder];

    const tmp = nextOrder[idx];

    nextOrder[idx] = nextOrder[targetIdx];

    nextOrder[targetIdx] = tmp;

    setCustomCategoryOrder(nextOrder);

    recordAuditEntry(`إعادة ترتيب القسم ${catName}`);

  };

  

  const openPartnerSubscription = () => {

    setActiveRoleWorkspace(null);

    setShowOwnerRoleConfirmation(false);

    setLivePreviewEnabled(false);

    setPanelFeedback('');

    setBottomPanel('partner');

  };

  

  const openProductDetails = (item: StoreProduct) => {

    productScrollPosition.current = window.scrollY;

    setSelectedProduct({

      ...item,

      image: resolveSafeImage(

        item.image || categoryImages[item.category],

        LOGO_IMAGE

      )

    });

    setCustomerSub((prev) => ({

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

    const item = products.find((product) => product.id === id);

    if (!item || !canAddToCart(item)) return;

  

    setCartWarning('');

    setCart((old) => ({

      ...old,

      [id]: Math.max(0, Number(old[id]) || 0) + 1

    }));

    setCustomerSub((prev) => ({

      ...prev,

      lastVisitedSection: `أضاف للسلة: ${item.name}`

    }));

    setShowCart(true);

  };

  

  const changeQuantity = (id: string, amount: number) => {

    setCartWarning('');

    setCart((old) => {

      const next = { ...old };

      const quantity = Math.max(0, Number(next[id]) || 0) + amount;

      if (quantity <= 0) delete next[id];

      else next[id] = quantity;

      return next;

    });

  };

  

  const removeFromCart = (id: string) => {

    setCartWarning('');

    setCart((old) => {

      const next = { ...old };

      delete next[id];

      return next;

    });

  };

  

  const clearCartCompletely = () => {

    setCart({});

    setCartWarning('');

    safeStorageRemove('tavila-cart');

  };

  

  const openCategory = (name: string) => {

    const targetName = normalizeMergedCategory(name);

    if (currentPath !== '/') {

      navigateToPath('/');

    }

    setActiveRoleWorkspace(null);

    setLivePreviewEnabled(false);

    setCustomerConfirmedWelcome(false);

    setBottomPanel(null);

    setSelectedCategory(targetName);

    setSelectedSubcategory(null);

    setSearch('');

    setCustomerSub((prev) => ({

      ...prev,

      lastVisitedSection: `قسم: ${getDisplayCategoryName(targetName)}`

    }));

  };

  

  const closeCategory = () => {

    setSelectedCategory(null);

    setSelectedSubcategory(null);

    setSearch('');

  };

  

  const goToProducts = () => {

    setActiveRoleWorkspace(null);

    setLivePreviewEnabled(false);

    setCustomerConfirmedWelcome(false);

    setSelectedCategory(null);

    setSelectedSubcategory(null);

    setSearch('');

    setSelectedProduct(null);

    setShowCart(false);

    setBottomPanel(null);

    navigateToPath('/products');

    setCustomerSub((prev) => ({

      ...prev,

      lastVisitedSection: 'كل المنتجات'

    }));

    window.scrollTo({ top: 0, behavior: 'smooth' });

  };

  

  const goToHome = () => {

    navigateToPath('/');

    setActiveRoleWorkspace(null);

    setLivePreviewEnabled(false);

    setCustomerConfirmedWelcome(false);

    setSelectedCategory(null);

    setSelectedSubcategory(null);

    setSelectedProduct(null);

    setShowCart(false);

    setBottomPanel(null);

    setSearch('');

    setCustomerSub((prev) => ({

      ...prev,

      lastVisitedSection: 'الصفحة الرئيسية'

    }));

    window.scrollTo({ top: 0, behavior: 'smooth' });

  };

  

  const handleLogoutRole = () => {

    setActiveRoleWorkspace(null);

    setLivePreviewEnabled(false);

    setAuthenticatedMemberRole(null);

    setActiveCallCenterAgentId(null);

    setShowOwnerRoleConfirmation(false);

    setSuperAdminUnlocked(false);

    setShowHiddenChannelsForGM(false);

    setCustomerConfirmedWelcome(false);

    setPanelFeedback('');

  };

  

  const handleExitButtonClick = () => {

    handleLogoutRole();

    clearCartCompletely();

    setBottomPanel(null);

    setShowCart(false);

    setShowSearch(false);

    setSelectedProduct(null);

    setSelectedCategory(null);

    setSelectedSubcategory(null);

    setSearch('');

    setCustomerCodeInput('');

    setPartnerCodeInput('');

    setAdminPinInput('');

    setAdminGoogleCodeInput('');

    setEditingDraftId(null);

  

    const freshSub: CustomerSubscriptionData = {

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

    setCustomerSub(freshSub);

  

    safeStorageRemove('tavila-customer-sub');

    safeStorageRemove('tavila-temp-subscription');

    try {

      sessionStorage.removeItem('tavila-temp-subscription');

    } catch {

      // تجاهل خطأ sessionStorage

    }

    navigateToPath('/');

    window.scrollTo({ top: 0, behavior: 'smooth' });

  };

  

  const goToCheckout = () => {

    if (!isCartMinimumMet) {

      setCartWarning(

        isArabic

          ? `الحد الأدنى لتأكيد سلة الشراء وتفعيل الأوردر هو ${MIN_ORDER_TOTAL} جنيه.`

          : `Minimum order total required is ${MIN_ORDER_TOTAL}.`

      );

      return;

    }

    setCartWarning('');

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

      openProductDetails(item);

      setShowSearch(false);

    }

  };

  

  const scrollMiniCategories = (delta: number) => {

    miniCatsScrollRef.current?.scrollBy({ left: delta, behavior: 'smooth' });

  };

  

  const scrollInterestingTwoRow = (delta: number) => {

    interestingTwoRowRef.current?.scrollBy({ left: delta, behavior: 'smooth' });

  };

  

  const handleCustomerSubscribe = (e: React.FormEvent) => {

    e.preventDefault();

  

    const enteredCode = customerCodeInput.trim();

    const codeMatches =

      !enteredCode ||

      enteredCode === customerSub.activationCode ||

      enteredCode === freeActivationCode;

  

    if (!codeMatches) {

      setPanelFeedback(

        isArabic

          ? `كود التفعيل غير مطابق (${customerSub.activationCode})`

          : `Activation code mismatch (${customerSub.activationCode})`

      );

      return;

    }

  

    const cleanName = sanitizeInput(customerSub.name.trim());

    const cleanEmail = sanitizeInput(customerSub.email.trim());

    const cleanPhone = sanitizeInput(customerSub.phone.trim());

    const cleanAddress = sanitizeInput(customerSub.address.trim());

  

    setCustomerSub((prev) => ({

      ...prev,

      name: cleanName,

      email: cleanEmail,

      address: cleanAddress,

      phone: cleanPhone,

      isVerified: true,

      isPaid: false

    }));

  

    const matchedOwner = isOwnerIdentityMatch({

      name: cleanName,

      email: cleanEmail,

      phone: cleanPhone

    });

  

    if (matchedOwner) {

      setAuthenticatedMemberRole('super_admin');

      setPendingOwnerRoleChoice('super_admin');

      setShowOwnerRoleConfirmation(true);

      setBottomPanel(null);

      setCustomerConfirmedWelcome(false);

      setPanelFeedback('');

      recordAuditEntry(`دخول صاحب الهوية المعتمدة: ${cleanName}`);

    } else {

      setAuthenticatedMemberRole('customer');

      setShowOwnerRoleConfirmation(false);

      setWelcomeSearchQuery('');

      setCustomerConfirmedWelcome(true);

      setPanelFeedback('');

      recordAuditEntry(`اشتراك عميل: ${cleanName}`);

    }

  };

  

  const handlePartnerSubmit = async (e: React.FormEvent) => {

    e.preventDefault();

    const entered = partnerCodeInput.trim();

    const isCodeOk =

      !entered ||

      entered === partnerActivationCode ||

      entered === freeActivationCode;

  

    if (!isCodeOk) {

      setPanelFeedback(

        isArabic

          ? `كود التفعيل غير مطابق (${partnerActivationCode})`

          : `Activation code mismatch (${partnerActivationCode})`

      );

      return;

    }

  

    const cleanPartnerName = sanitizeInput(partnerName.trim());

    const cleanPartnerEmail = sanitizeInput(partnerEmail.trim());

    const cleanPartnerPhone = sanitizeInput(partnerPhone.trim());

    const cleanPartnerWhatsapp = sanitizeInput(

      partnerWhatsapp.trim() || partnerPhone.trim()

    );

    const cleanPartnerAddress = sanitizeInput(partnerAddress.trim());

  

    if (partnerRole === 'call_center_partner') {

      if (!idCardImage) {

        setPanelFeedback(

          isArabic

            ? 'يرجى رفع أو تصوير بطاقة الهوية بعدسة الموبايل أولاً.'

            : 'Please upload or capture your ID card image first.'

        );

        return;

      }

  

      const newCcPartner: CallCenterPartnerRecord = {

        id: `CC-${Date.now().toString().slice(-5)}`,

        name: cleanPartnerName,

        phone: cleanPartnerPhone,

        whatsapp: cleanPartnerWhatsapp,

        email: cleanPartnerEmail,

        password: partnerPassword,

        address: cleanPartnerAddress,

        idCardImage,

        documentsImages: callCenterExtraDocImage

          ? [callCenterExtraDocImage]

          : [],

        status: 'pending_approval',

        permissions: {

          can_view_orders: true,

          can_manage_complaints: true,

          can_assign_merchant: true,

          can_assign_courier: true,

          can_edit_customer_contact: false

        },

        createdAt: new Date().toISOString().slice(0, 16).replace('T', ' ')

      };

  

      setCallCenterPartners((prev) => [newCcPartner, ...prev]);

  

      if (hasConfiguredSupabase) {

        await supabase.from('call_center_profiles').insert({

          full_name: newCcPartner.name,

          phone: newCcPartner.phone,

          whatsapp: newCcPartner.whatsapp,

          email: newCcPartner.email || null,

          address: newCcPartner.address,

          id_card_url: newCcPartner.idCardImage,

          documents_urls: newCcPartner.documentsImages,

          status: 'pending_approval',

          permissions: newCcPartner.permissions

        });

      }

  

      recordAuditEntry(

        `طلب انضمام موظف خدمة عملاء / كول سنتر (انتظار المراجعة): ${newCcPartner.name}`

      );

      appendCallCenterLog({

        actorName: newCcPartner.name,

        actorRole: 'call_center_applicant',

        orderId: '-',

        actionType: 'طلب دخول/انضمام ضمن موظفي خدمة العملاء',

        actionResult: 'انتظار موافقة الإدارة',

        notes: newCcPartner.phone

      });

  

      setPartnerActivationCode(generateActivationCode());

      setPartnerCodeInput('');

      setPartnerName('');

      setPartnerEmail('');

      setPartnerPassword('');

      setPartnerPhone('');

      setPartnerWhatsapp('');

      setPartnerAddress('');

      setIdCardImage('');

      setCallCenterExtraDocImage('');

      setBottomPanel(null);

      setPanelFeedback(translate(language, 'callCenterPendingNotice'));

      return;

    }

  

    const newRecord: PartnerSubscriptionRecord = {

      id: `PRT-${Date.now().toString().slice(-5)}`,

      role: partnerRole,

      name: cleanPartnerName,

      email: cleanPartnerEmail,

      password: partnerPassword,

      phone: cleanPartnerPhone,

      whatsapp: cleanPartnerWhatsapp,

      storeName: sanitizeInput(partnerStoreName.trim()),

      address: cleanPartnerAddress,

      commercialRegisterImage,

      idCardImage,

      vehicleType: sanitizeInput(vehicleType.trim()),

      driverLicenseImage,

      vehicleLicenseImage,

      activationCode: partnerActivationCode,

      isVerified: true,

      isPaid: false

    };

  

    const matchedOwner = isOwnerIdentityMatch({

      name: cleanPartnerName,

      email: cleanPartnerEmail,

      phone: cleanPartnerPhone

    });

  

    setPartnerRecords((prev) => [newRecord, ...prev]);

  

    if (matchedOwner) {

      setAuthenticatedMemberRole('super_admin');

      setPendingOwnerRoleChoice(partnerRole);

      setShowOwnerRoleConfirmation(true);

      setBottomPanel(null);

      recordAuditEntry(

        `دخول صاحب الهوية المعتمدة كشريك (${partnerRole}): ${newRecord.name}`

      );

    } else {

      setAuthenticatedMemberRole(partnerRole);

      setActiveRoleWorkspace(partnerRole);

      setShowOwnerRoleConfirmation(false);

      setBottomPanel(null);

      recordAuditEntry(`اشتراك شريك (${partnerRole}): ${newRecord.name}`);

    }

  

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

    setCallCenterExtraDocImage('');

    setVehicleType('');

    setDriverLicenseImage('');

    setVehicleLicenseImage('');

    setPanelFeedback('');

  };

  

  const handleCallCenterAgentLogin = (e: React.FormEvent) => {

    e.preventDefault();

    const cleanId =

      normalizeDigits(ccLoginIdentifier) ||

      ccLoginIdentifier.trim().toLowerCase();

    const found = callCenterPartners.find((p) => {

      const phoneMatch =

        normalizeDigits(p.phone) === cleanId ||

        normalizeDigits(p.whatsapp) === cleanId;

      const emailMatch =

        p.email && p.email.trim().toLowerCase() === cleanId;

      return (phoneMatch || emailMatch) && p.password === ccLoginPassword;

    });

  

    if (!found) {

      setPanelFeedback(

        isArabic

          ? 'بيانات دخول موظف خدمة العملاء غير صحيحة.'

          : 'Invalid Call Center staff login credentials.'

      );

      return;

    }

  

    if (found.status === 'pending_approval') {

      setPanelFeedback(translate(language, 'callCenterPendingNotice'));

      return;

    }

  

    if (found.status === 'suspended' || found.status === 'rejected') {

      setPanelFeedback(translate(language, 'callCenterSuspendedNotice'));

      return;

    }

  

    setActiveCallCenterAgentId(found.id);

    setAuthenticatedMemberRole('call_center');

    setActiveRoleWorkspace('call_center');

    setBottomPanel(null);

    setCcLoginPassword('');

    setPanelFeedback('');

    appendCallCenterLog({

      actorName: found.name,

      actorRole: 'call_center',

      orderId: '-',

      actionType: 'تسجيل دخول موظف خدمة عملاء',

      actionResult: 'ناجح',

      notes: ''

    });

  };

  

  const handleConfirmOwnerRoleEntry = () => {

    if (!isAuthorizedOwner) {

      setShowOwnerRoleConfirmation(false);

      return;

    }

    setShowOwnerRoleConfirmation(false);

    setAuthenticatedMemberRole('super_admin');

    if (pendingOwnerRoleChoice === 'super_admin') {

      setSuperAdminUnlocked(true);

    }

    setActiveRoleWorkspace(pendingOwnerRoleChoice);

    setPanelFeedback('');

    recordAuditEntry(

      `تأكيد دخول صاحب الصلاحيات بصفة: ${pendingOwnerRoleChoice}`

    );

  };

  

  const handleUnlockSuperAdmin = (e: React.FormEvent) => {

    e.preventDefault();

    if (!isAuthorizedOwner) {

      setPanelFeedback(

        isArabic

          ? 'هذه الصفحة مخصصة لصاحب الإيميل والتليفون والاسم المعتمد فقط.'

          : 'Restricted to the authorized owner identity only.'

      );

      return;

    }

  

    const validPin = adminPinInput.trim() === activeAdminPin;

    const validGoogle =

      adminGoogleCodeInput.trim() === SUPER_ADMIN_DEFAULT_GOOGLE_CODE;

  

    if (validPin && validGoogle) {

      setSuperAdminUnlocked(true);

      setAuthenticatedMemberRole('super_admin');

      setActiveRoleWorkspace('super_admin');

      setPanelFeedback('');

      recordAuditEntry(`دخول المدير العام: ${SUPER_ADMIN_FULL_NAME}`);

    } else {

      setPanelFeedback(

        isArabic

          ? 'الرقم السري أو كود جوجل الخاص بالمدير العام غير صحيح.'

          : 'Invalid Super Admin PIN or Google code.'

      );

      recordAuditEntry('محاولة دخول غير صحيحة لصفحة المدير العام');

    }

  };

  

  const updateOrderStage = (orderId: string, stage: OrderStage) => {

    setDeliveryOrders((prev) =>

      prev.map((ord) => {

        if (ord.id !== orderId) return ord;

        return {

          ...ord,

          stage,

          cashCollected:

            stage === 'cash_collected' ||

            stage === 'settled_to_management_net_fee'

              ? true

              : ord.cashCollected,

          settledToManagement:

            stage === 'settled_to_management_net_fee'

              ? true

              : ord.settledToManagement

        };

      })

    );

    recordAuditEntry(`تحديث مرحلة الطلب ${orderId} إلى ${stage}`);

  };

  

  const toggleHighlightOrder = (orderId: string) => {

    setHighlightedOrderIds((prev) => ({

      ...prev,

      [orderId]: !prev[orderId]

    }));

  };

  

  const handleStartEditDraft = (draft: MerchantProductDraft) => {

    setEditingDraftId(draft.id);

    setNewProdName(draft.name);

    setNewProdPrice(draft.price);

    setNewProdWeightOrVolume(draft.weightOrVolume || '');

    setNewProdDetails(draft.details);

    setNewProdStock(draft.stockCount);

    setNewProdCategory(normalizeMergedCategory(draft.category));

    setNewProdSubcategory(draft.subcategory);

    setNewProdImage(draft.imageUrl);

  };

  

  const handleSaveMerchantProductDraft = (e: React.FormEvent) => {

    e.preventDefault();

    if (!newProdName.trim()) return;

    const numericPrice = Number(newProdPrice) || 0;

    const normalizedCat = normalizeMergedCategory(newProdCategory);

  

    if (editingDraftId) {

      setMerchantDrafts((prev) =>

        prev.map((d) =>

          d.id === editingDraftId

            ? {

                ...d,

                name: sanitizeInput(newProdName.trim()),

                price: newProdPrice || '0',

                weightOrVolume: sanitizeInput(newProdWeightOrVolume.trim()),

                details:

                  sanitizeInput(newProdDetails.trim()) || 'تفاصيل المنتج للعميل',

                stockCount: newProdStock || '0',

                category: normalizedCat,

                subcategory: newProdSubcategory,

                imageUrl: resolveSafeImage(

                  newProdImage || d.imageUrl,

                  LOGO_IMAGE

                ),

                soldLog: {

                  ...d.soldLog,

                  value: numericPrice

                }

              }

            : d

        )

      );

      setEditingDraftId(null);

      setPanelFeedback(

        isArabic

          ? 'تم تحديث بيانات المنتج والوزن/الحجم والسعر والمخزون بنجاح.'

          : 'Product details, weight/volume, price, and stock updated.'

      );

    } else {

      const created: MerchantProductDraft = {

        id: `MP-${Date.now().toString().slice(-4)}`,

        name: sanitizeInput(newProdName.trim()),

        price: newProdPrice || '0',

        weightOrVolume: sanitizeInput(newProdWeightOrVolume.trim()),

        details: sanitizeInput(newProdDetails.trim()) || 'تفاصيل المنتج للعميل',

        stockCount: newProdStock || '1',

        category: normalizedCat,

        subcategory: newProdSubcategory,

        imageUrl: resolveSafeImage(newProdImage, LOGO_IMAGE),

        approvalStatus:

          activeRoleWorkspace === 'super_admin'

            ? 'approved_by_management_and_admin'

            : 'pending_approval',

        soldLog: {

          saleId: `SL-${Date.now().toString().slice(-4)}`,

          courierName: selectedCourierName,

          dateTime: new Date().toISOString().slice(0, 16).replace('T', ' '),

          value: numericPrice,

          priceReceived: false

        }

      };

      setMerchantDrafts((prev) => [created, ...prev]);

  

      if (activeRoleWorkspace === 'super_admin') {

        const directProduct: StoreProduct = {

          id: `gm-prod-${created.id}`,

          name: created.name,

          description: created.details,

          price:

            numericPrice > 0

              ? numericPrice

              : defaultMarketPriceByCategory[normalizedCat] ?? 45,

          category: normalizedCat,

          subcategory: created.subcategory || 'عام',

          image: resolveSafeImage(

            created.imageUrl,

            categoryImages[normalizedCat] || LOGO_IMAGE

          ),

          brand: 'تافيلا',

          variant: created.details,

          packSize: created.weightOrVolume || 'متوفر',

          availability:

            Number(created.stockCount) > 0 ? 'available' : 'out_of_stock'

        };

        setCustomCatalogProducts((prev) => [directProduct, ...prev]);

      }

  

      setPanelFeedback(

        activeRoleWorkspace === 'super_admin'

          ? isArabic

            ? 'تمت إضافة المنتج ونشره في الكتالوج مباشرة بواسطة المدير العام.'

            : 'Product added and published directly by General Manager.'

          : isArabic

          ? 'تم إرسال المنتج للنشر؛ لن يتم نشره للعميل إلا بعد موافقة الإدارة والمدير العام.'

          : 'Product sent for publication; awaits Management & General Manager approval.'

      );

    }

  

    setNewProdName('');

    setNewProdPrice('');

    setNewProdWeightOrVolume('');

    setNewProdDetails('');

    setNewProdStock('10');

    setNewProdImage('');

  };

  

  const handleApproveMerchantProduct = (draftId: string) => {

    setMerchantDrafts((prev) =>

      prev.map((d) =>

        d.id === draftId

          ? { ...d, approvalStatus: 'approved_by_management_and_admin' }

          : d

      )

    );

  };

  

  const handleDeleteMerchantDraft = (draftId: string) => {

    setMerchantDrafts((prev) => prev.filter((d) => d.id !== draftId));

    if (editingDraftId === draftId) {

      setEditingDraftId(null);

    }

  };

  

  const deliveredOrders = deliveryOrders.filter(

    (o) =>

      !o.returned &&

      (o.stage === 'delivered_to_customer' ||

        o.stage === 'cash_collected' ||

        o.stage === 'settled_to_management_net_fee')

  );

  const returnedOrders = deliveryOrders.filter((o) => o.returned);

  const totalSalesAmount = deliveryOrders.reduce((s, o) => s + o.amount, 0);

  const totalDeliveryFees = deliveryOrders.reduce(

    (s, o) => s + o.deliveryFee,

    0

  );

  const todayDateString = new Date().toISOString().slice(0, 10);

  

  const renderCallCenterManagementPanel = () => (

    <div

      className="tavila-order-card"

      style={{ background: '#fff', marginTop: 8 }}

    >

      <div

        style={{

          display: 'flex',

          justifyContent: 'space-between',

          alignItems: 'center',

          gap: 6,

          flexWrap: 'wrap',

          marginBottom: 6

        }}

      >

        <strong style={{ color: '#14532d', fontSize: 12.5 }}>

          <Headset

            size={13}

            style={{ verticalAlign: 'middle', color: '#ea580c' }}

          />{' '}

          {isArabic

            ? 'إدارة موظفي خدمة العملاء / الكول سنتر والصلاحيات'

            : 'Call Center Staff, Approvals & Permissions'}

        </strong>

        <button

          type="button"

          className="tavila-primary"

          onClick={() => setActiveRoleWorkspace('call_center')}

        >

          {isArabic

            ? 'فتح لوحة تحكم الكول سنتر'

            : 'Open Call Center Dashboard'}

        </button>

      </div>

  

      {callCenterPartners.length === 0 ? (

        <p style={{ color: '#6b7280', margin: 0 }}>

          {isArabic

            ? 'لا توجد طلبات انضمام لموظفي خدمة العملاء مسجلة بعد.'

            : 'No Call Center staff applications registered yet.'}

        </p>

      ) : (

        callCenterPartners.map((cc) => (

          <div className="tavila-order-card" key={cc.id}>

            <div

              style={{

                display: 'flex',

                justifyContent: 'space-between',

                alignItems: 'center',

                gap: 6,

                flexWrap: 'wrap'

              }}

            >

              <div>

                <strong>{cc.name}</strong> — {cc.phone} | {cc.whatsapp} |{' '}

                {cc.email || '-'}

                <div style={{ color: '#4b5563' }}>{cc.address}</div>

              </div>

              <span style={{ fontWeight: 900, color: '#14532d' }}>

                {cc.status === 'active'

                  ? translate(language, 'callCenterActiveStatus')

                  : cc.status === 'suspended'

                  ? translate(language, 'callCenterSuspendedStatus')

                  : translate(language, 'callCenterPendingStatus')}

              </span>

            </div>

  

            {cc.idCardImage && (

              <div

                style={{

                  marginTop: 4,

                  display: 'flex',

                  alignItems: 'center',

                  gap: 8

                }}

              >

                <span style={{ fontSize: 10.5, fontWeight: 700 }}>

                  {isArabic ? 'بطاقة الهوية:' : 'ID Card:'}

                </span>

                <img

                  src={cc.idCardImage}

                  alt={cc.name}

                  style={{

                    width: 68,

                    height: 46,

                    objectFit: 'cover',

                    borderRadius: 6,

                    border: '1px solid #fed7aa'

                  }}

                />

              </div>

            )}

  

            <div className="tavila-role-row" style={{ marginTop: 6 }}>

              <button

                type="button"

                className={`tavila-role-chip ${

                  cc.status === 'active' ? 'active' : ''

                }`}

                onClick={() => {

                  setCallCenterPartners((prev) =>

                    prev.map((item) =>

                      item.id === cc.id ? { ...item, status: 'active' } : item

                    )

                  );

                  recordAuditEntry(`اعتماد وتفعيل حساب خدمة عملاء: ${cc.name}`);

                }}

              >

                {isArabic ? 'قبول وتفعيل' : 'Approve & Activate'}

              </button>

              <button

                type="button"

                className="tavila-role-chip"

                onClick={() => {

                  setCallCenterPartners((prev) =>

                    prev.map((item) =>

                      item.id === cc.id

                        ? { ...item, status: 'suspended' }

                        : item

                    )

                  );

                  recordAuditEntry(`إيقاف حساب خدمة عملاء: ${cc.name}`);

                }}

              >

                {isArabic ? 'إيقاف الحساب' : 'Suspend'}

              </button>

              <button

                type="button"

                className="tavila-role-chip"

                onClick={() => {

                  setCallCenterPartners((prev) =>

                    prev.map((item) =>

                      item.id === cc.id

                        ? { ...item, status: 'rejected' }

                        : item

                    )

                  );

                  recordAuditEntry(`رفض طلب خدمة عملاء: ${cc.name}`);

                }}

              >

                {isArabic ? 'رفض' : 'Reject'}

              </button>

            </div>

  

            <div className="tavila-role-row" style={{ marginTop: 4 }}>

              {(

                [

                  [

                    'can_assign_merchant',

                    isArabic ? 'إسناد للتاجر' : 'Assign Merchant'

                  ],

                  [

                    'can_assign_courier',

                    isArabic ? 'إسناد للمندوب' : 'Assign Courier'

                  ],

                  [

                    'can_manage_complaints',

                    isArabic ? 'إدارة الشكاوى' : 'Manage Complaints'

                  ],

                  [

                    'can_edit_customer_contact',

                    isArabic ? 'تعديل هاتف العميل' : 'Edit Customer Phone'

                  ]

                ] as Array<[keyof CallCenterPermissions, string]>

              ).map(([permKey, permLabel]) => (

                <button

                  key={permKey}

                  type="button"

                  className={`tavila-role-chip ${

                    cc.permissions[permKey] ? 'active' : ''

                  }`}

                  onClick={() =>

                    setCallCenterPartners((prev) =>

                      prev.map((item) =>

                        item.id === cc.id

                          ? {

                              ...item,

                              permissions: {

                                ...item.permissions,

                                [permKey]: !item.permissions[permKey]

                              }

                            }

                          : item

                      )

                    )

                  }

                >

                  {permLabel}: {cc.permissions[permKey] ? '✓' : '✕'}

                </button>

              ))}

            </div>

          </div>

        ))

      )}

    </div>

  );

  

  const renderProductAddEditSection = (panelTitle: string) => (

    <div

      className="tavila-order-card"

      style={{ background: '#fff', marginTop: 8 }}

    >

      <div

        style={{

          display: 'flex',

          justifyContent: 'space-between',

          alignItems: 'center',

          marginBottom: 6

        }}

      >

        <strong style={{ color: '#14532d', fontSize: 12.5 }}>{panelTitle}</strong>

        {editingDraftId && (

          <button

            type="button"

            className="tavila-role-chip"

            onClick={() => {

              setEditingDraftId(null);

              setNewProdName('');

              setNewProdPrice('');

              setNewProdWeightOrVolume('');

              setNewProdDetails('');

              setNewProdStock('10');

              setNewProdImage('');

            }}

          >

            {isArabic ? 'إلغاء التعديل' : 'Cancel Edit'}

          </button>

        )}

      </div>

  

      <div

        style={{

          display: 'grid',

          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',

          gap: 10

        }}

      >

        <form

          onSubmit={handleSaveMerchantProductDraft}

          style={{ display: 'grid', gap: 6 }}

        >

          <div

            style={{

              display: 'grid',

              gridTemplateColumns: '1fr 1fr',

              gap: 6

            }}

          >

            <select

              className="tavila-input"

              value={newProdCategory}

              onChange={(e) => {

                const nextCat = normalizeMergedCategory(e.target.value);

                setNewProdCategory(nextCat);

                const firstSub =

                  activeCategories.find((c) => c.name === nextCat)

                    ?.subcategories[0]?.name || 'عام';

                setNewProdSubcategory(firstSub);

              }}

            >

              {activeCategories.map((cat) => (

                <option key={cat.name} value={cat.name}>

                  {getDisplayCategoryName(cat.name)}

                </option>

              ))}

            </select>

            <select

              className="tavila-input"

              value={newProdSubcategory}

              onChange={(e) => setNewProdSubcategory(e.target.value)}

            >

              {merchantSubcategories.length > 0 ? (

                merchantSubcategories.map((sub) => (

                  <option key={sub} value={sub}>

                    {sub}

                  </option>

                ))

              ) : (

                <option value="عام">{isArabic ? 'عام' : 'General'}</option>

              )}

            </select>

          </div>

  

          <input

            type="text"

            required

            className="tavila-input"

            value={newProdName}

            onChange={(e) => setNewProdName(e.target.value)}

            placeholder={isArabic ? 'اسم المنتج' : 'Product name'}

          />

  

          <div

            style={{

              display: 'grid',

              gridTemplateColumns: '1fr 1fr 1fr',

              gap: 6

            }}

          >

            <input

              type="number"

              required

              className="tavila-input"

              value={newProdPrice}

              onChange={(e) => setNewProdPrice(e.target.value)}

              placeholder={isArabic ? 'السعر' : 'Price'}

            />

            <input

              type="text"

              className="tavila-input"

              value={newProdWeightOrVolume}

              onChange={(e) => setNewProdWeightOrVolume(e.target.value)}

              placeholder={isArabic ? 'الوزن أو الحجم' : 'Weight / Volume'}

            />

            <input

              type="number"

              required

              className="tavila-input"

              value={newProdStock}

              onChange={(e) => setNewProdStock(e.target.value)}

              placeholder={isArabic ? 'العدد في المخزن' : 'Stock count'}

            />

          </div>

  

          <input

            type="text"

            required

            className="tavila-input"

            value={newProdDetails}

            onChange={(e) => setNewProdDetails(e.target.value)}

            placeholder={isArabic ? 'تفاصيل المنتج' : 'Product details'}

          />

  

          <MobileCameraUploader

            language={language}

            label={isArabic ? 'صورة المنتج' : 'Product image'}

            folder="products"

            value={newProdImage}

            onChange={setNewProdImage}

          />

  

          <button type="submit" className="tavila-primary">

            {editingDraftId

              ? isArabic

                ? 'حفظ تعديل المنتج'

                : 'Save Product Edit'

              : isArabic

              ? 'إضافة المنتج وحفظه'

              : 'Add & Save Product'}

          </button>

        </form>

  

        <div

          style={{

            border: '1px solid #f1e5dc',

            borderRadius: 10,

            padding: 8,

            background: '#fffaf5'

          }}

        >

          <div

            style={{

              fontSize: 11,

              fontWeight: 800,

              color: '#14532d',

              marginBottom: 4

            }}

          >

            <Eye

              size={13}

              style={{ verticalAlign: 'middle', color: '#f97316' }}

            />{' '}

            {isArabic ? 'معاينة المنتج والتفاصيل' : 'Product Preview'}

          </div>

          <div

            style={{

              display: 'flex',

              gap: 8,

              alignItems: 'center',

              background: '#fff',

              padding: 6,

              borderRadius: 8,

              border: '1px solid #f1e5dc'

            }}

          >

            <img

              src={resolveSafeImage(

                newProdImage || categoryImages[newProdCategory],

                LOGO_IMAGE

              )}

              alt={newProdName || 'Preview'}

              loading="lazy"

              onError={(e) => {

                e.currentTarget.src = LOGO_IMAGE;

              }}

              style={{

                width: 64,

                height: 64,

                objectFit: 'cover',

                borderRadius: 8,

                background: '#fafafa'

              }}

            />

            <div style={{ textAlign: 'start' }}>

              <strong style={{ fontSize: 12 }}>

                {newProdName || (isArabic ? 'اسم المنتج' : 'Product name')}

              </strong>

              <div style={{ fontSize: 10.5, color: '#666', marginTop: 1 }}>

                {getDisplayCategoryName(newProdCategory)} • {newProdSubcategory}

              </div>

              <div

                style={{

                  fontSize: 12.5,

                  fontWeight: 900,

                  color: '#14532d',

                  marginTop: 2

                }}

              >

                {Number(newProdPrice) > 0

                  ? formatMoney(language, Number(newProdPrice))

                  : isArabic

                  ? 'السعر'

                  : 'Price'}

              </div>

              <div

                style={{

                  fontSize: 10.5,

                  color: '#111827',

                  fontWeight: 800,

                  marginTop: 1

                }}

              >

                {isArabic ? 'الوزن/الحجم:' : 'Weight/Vol:'}{' '}

                {newProdWeightOrVolume || '-'}

              </div>

              <div

                style={{

                  fontSize: 10.5,

                  color: '#ea580c',

                  fontWeight: 700,

                  marginTop: 1

                }}

              >

                <Package size={12} style={{ verticalAlign: 'middle' }} />{' '}

                {isArabic

                  ? `العدد المتوفر في المخزن: ${newProdStock || 0}`

                  : `Available in stock: ${newProdStock || 0}`}

              </div>

            </div>

          </div>

        </div>

      </div>

  

      {merchantDrafts.map((draft) => (

        <div className="tavila-order-card" key={draft.id}>

          <div

            style={{

              display: 'flex',

              justifyContent: 'space-between',

              alignItems: 'center',

              gap: 6,

              flexWrap: 'wrap'

            }}

          >

            <div>

              <strong>{draft.name}</strong> —{' '}

              {getDisplayCategoryName(draft.category)} / {draft.subcategory}

            </div>

            <div style={{ display: 'flex', gap: 5 }}>

              <button

                type="button"

                className="tavila-role-chip"

                onClick={() => handleStartEditDraft(draft)}

              >

                <Edit3 size={12} style={{ verticalAlign: 'middle' }} />{' '}

                {isArabic ? 'تعديل' : 'Edit'}

              </button>

              <button

                type="button"

                className="tavila-role-chip"

                onClick={() => handleDeleteMerchantDraft(draft.id)}

              >

                {isArabic ? 'حذف' : 'Delete'}

              </button>

            </div>

          </div>

          <div style={{ marginTop: 3 }}>

            {isArabic ? 'السعر:' : 'Price:'} <strong>{draft.price}</strong> |{' '}

            {isArabic ? 'الوزن/الحجم:' : 'Weight/Vol:'}{' '}

            <strong>{draft.weightOrVolume || '-'}</strong> |{' '}

            {isArabic ? 'العدد في المخزن:' : 'Stock:'}{' '}

            <strong>{draft.stockCount}</strong>

          </div>

          <div style={{ marginTop: 2 }}>

            {isArabic ? 'التفاصيل:' : 'Details:'} {draft.details}

          </div>

          <div style={{ marginTop: 2 }}>

            {isArabic ? 'حالة النشر:' : 'Status:'}{' '}

            {draft.approvalStatus === 'approved_by_management_and_admin'

              ? isArabic

                ? 'معتمد للنشر بعد موافقة الإدارة والمدير'

                : 'Approved'

              : isArabic

              ? 'قيد المراجعة — لا يُنشر إلا بموافقة الإدارة والمدير'

              : 'Pending approval'}

          </div>

          {draft.approvalStatus !== 'approved_by_management_and_admin' && (

            <button

              type="button"

              className="tavila-role-chip"

              style={{ marginTop: 5 }}

              onClick={() => handleApproveMerchantProduct(draft.id)}

            >

              {isArabic ? 'اعتماد موافقة الإدارة والمدير' : 'Approve'}

            </button>

          )}

        </div>

      ))}

    </div>

  );

  

  const handleCompleteOrderSubmission = (checkoutPayload?: {

    customerName?: string;

    customerPhone?: string;

    customerAddress?: string;

    paymentMethod?: string;

    deliveryFee?: number;

    simulateFailure?: boolean;

    failureReason?: string;

  }) => {

    const orderId = `TVL-${Date.now().toString().slice(-6)}`;

    const nowFormatted = new Date().toLocaleString(isArabic ? 'ar-EG' : 'en-US');

  

    const orderItems = cartItems.map((item) => ({

      id: item.id,

      name: item.name,

      price: item.price,

      quantity: cart[item.id] || 1,

      category: item.category

    }));

  

    const subtotal = orderItems.reduce(

      (sum, it) => sum + (typeof it.price === 'number' ? it.price * it.quantity : 0),

      0

    );

    const deliveryFee = checkoutPayload?.deliveryFee ?? 20;

    const total = subtotal + deliveryFee;

    const isFailed =

      Boolean(checkoutPayload?.simulateFailure) || orderItems.length === 0;

  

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

      items: orderItems,

      subtotal,

      deliveryFee,

      total,

      paymentMethod:

        checkoutPayload?.paymentMethod ||

        (isArabic ? 'الدفع عند الاستلام / إلكتروني' : 'Cash / Electronic'),

      customerName: resolvedCustomerName,

      customerPhone: resolvedPhone,

      deliveryAddress: resolvedAddress,

      geoLocationText: isArabic

        ? liveGeoLocation.fullLabelAr

        : liveGeoLocation.fullLabelEn,

      status: isFailed ? 'failed' : 'confirmed',

      failureReason: isFailed

        ? checkoutPayload?.failureReason ||

          (isArabic

            ? 'تعذر إتمام عملية الدفع أو التحقق من المخزون'

            : 'Payment or stock verification failed')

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

  

    // حفظ العملية في سجل صفحة العميل كعملية ناجحة أو فاشلة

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

        itemSummary: orderItems.map((i) => `${i.name} × ${i.quantity}`).join(' | '),

        dateTime: nowFormatted,

        amount: total,

        deliveryFee,

        cashCollected: false,

        settledToManagement: false,

        returned: false,

        stage: 'approved_with_merchant'

      };

      setDeliveryOrders((prev) => [deliveryRecord, ...prev]);

  

      appendCallCenterLog({

        actorName: resolvedCustomerName,

        actorRole: 'customer_order',

        orderId,

        actionType: isArabic ? 'تأكيد طلب جديد من العميل' : 'New Customer Order Confirmed',

        actionResult: isArabic

          ? 'عملية ناجحة — في انتظار التجهيز'

          : 'Successful — Awaiting Preparation',

        notes: `${orderItems.length} items — Total ${total}`

      });

  

      // تفريغ السلة فور تأكيد الطلب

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

          items={cartItems.map((item) => ({

            id: item.id,

            name: item.name,

            price: item.price,

            quantity: cart[item.id]

          }))}

          onBackToCart={() => {

            navigateToPath('/');

            setShowCart(true);

          }}

          onSubmitOrder={(details?: any) => handleCompleteOrderSubmission(details)}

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

    key: ShowcaseValueItem['sectionKey']

  ): React.ReactNode => {

    if (!isShowcaseSectionVisible(key)) return null;

  

    if (key === 'banner') {

      return (

        <div key="sec-banner" className="tavila-attached-banner-card">

          <img

            src={resolveSafeImage(ATTACHED_BRAND_BANNER, HERO_IMAGE)}

            alt="TAVILA"

            loading="lazy"

            onError={(e) => {

              e.currentTarget.src = HERO_IMAGE;

            }}

          />

          <span className="tavila-banner-slogan-pill">

            <Sparkles size={13} />

            <span>{isArabic ? BRAND_SLOGAN_AR : BRAND_SLOGAN_EN}</span>

          </span>

        </div>

      );

    }

  

    if (key === 'partner_cta') {

      return (

        <button

          key="sec-partner-cta"

          type="button"

          className="tavila-partner-ad-banner"

          onClick={openPartnerSubscription}

          aria-label={

            isArabic

              ? 'انضم كشريك نجاح في TAVILA'

              : 'Join TAVILA as a Partner'

          }

        >

          <div>

            <span className="tavila-partner-ad-badge">

              <Handshake size={12} />{' '}

              {isArabic ? PARTNER_SLOGAN_AR : PARTNER_SLOGAN_EN}

            </span>

            <h2 className="tavila-partner-ad-title">

              {isArabic

                ? 'انضم كشريك نجاح في TAVILA (تاجر • مندوب • شركة توصيل • كول سنتر)'

                : 'Join TAVILA as a Partner (Merchant • Courier • Delivery • Call Center)'}

            </h2>

            <p className="tavila-partner-ad-sub">

              {isArabic

                ? 'سجّل بياناتك الآن وابدأ استقبال الطلبات والتشغيل مباشرة عبر TAVILA'

                : 'Register your business, delivery service, or call center and start via TAVILA'}

            </p>

          </div>

          <span className="tavila-partner-ad-cta">

            {isArabic ? 'سجّل كشريك الآن ←' : 'Join Now →'}

          </span>

        </button>

      );

    }

  

    if (key === 'main_cats') {

      return (

        <section key="sec-main-cats" className="tavila-section">

          <div className="tavila-section-head">

            <div>

              <h2>{translate(language, 'mainCategories')}</h2>

              <p>

                {isArabic

                  ? 'الماركت في الصدارة ويجمع الألبان والجبن والحلويات، يليه الأغذية وباقي الأقسام'

                  : 'Market leads with Dairy, Cheese & Sweets, followed by Food and all categories'}

              </p>

            </div>

            <button

              type="button"

              className="tavila-view-all"

              onClick={goToProducts}

            >

              {translate(language, 'browseProducts')}

            </button>

          </div>

          {filteredCategories.length === 0 ? (

            <p style={{ color: '#666', fontSize: 11.5 }}>

              {translate(language, 'noMatchingCategories')}

            </p>

          ) : (

            <div className="tavila-category-grid-3x3">

              {filteredCategories.map((category) => (

                <button

                  type="button"

                  className={`tavila-category-tile ${

                    category.name === 'الماركت' ? 'market-center-tile' : ''

                  }`}

                  key={category.name}

                  onClick={() => openCategory(category.name)}

                >

                  <img

                    src={getDisplayCategoryPhoto(category.name)}

                    alt={getDisplayCategoryName(category.name)}

                    loading="lazy"

                    onError={(event) => {

                      event.currentTarget.src = SAFE_FALLBACK_IMAGE;

                    }}

                  />

                  <strong>{getDisplayCategoryName(category.name)}</strong>

                  <small>

                    {category.subcategories.length}{' '}

                    {isArabic ? 'قسم فرعي' : 'subcategories'}

                  </small>

                </button>

              ))}

            </div>

          )}

        </section>

      );

    }

  

    if (key === 'featured_products') {

      return (

        <section key="sec-featured-products" className="tavila-section">

          <div className="tavila-section-head">

            <div>

              <h2>

                {isArabic

                  ? `المنتجات (${BRAND_SLOGAN_AR})`

                  : `Products (${BRAND_SLOGAN_EN})`}

              </h2>

              <p>

                {isArabic

                  ? 'اضغط على أي منتج لعرض التفاصيل كاملة مع الصورة'

                  : 'Tap any product to view full details & image'}

              </p>

            </div>

            <button

              type="button"

              className="tavila-view-all"

              onClick={goToProducts}

            >

              {translate(language, 'browseProducts')}

            </button>

          </div>

          <div className="tavila-featured-strip">

            {products.slice(0, 14).map((item) => (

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

        <section key="sec-interesting-cats" className="tavila-section">

          <div className="tavila-interesting-two-row-card">

            <div className="tavila-section-head">

              <div>

                <h2>

                  {isArabic ? 'تصنيفات تهمك' : 'Categories You May Like'}

                </h2>

                <p>

                  {isArabic

                    ? 'الأقسام غير الغذائية مرتبة حسب الأعلى مبيعاً في السوق (صفّان 2×3 قابلة للتمرير)'

                    : 'Non-food categories ranked by market best-sellers (2-row scrollable grid)'}

                </p>

              </div>

              <button

                type="button"

                className="tavila-view-all"

                onClick={goToProducts}

              >

                {translate(language, 'allCategories')}

              </button>

            </div>

            <div className="tavila-interesting-two-row-wrap">

              <button

                type="button"

                className="tavila-mini-nav-arrow"

                onClick={() =>

                  scrollInterestingTwoRow(isArabic ? 240 : -240)

                }

                aria-label={isArabic ? 'تمرير يمين' : 'Scroll previous'}

              >

                {isArabic ? (

                  <ChevronRight size={14} />

                ) : (

                  <ChevronLeft size={14} />

                )}

              </button>

              <div

                className="tavila-interesting-grid-2x"

                ref={interestingTwoRowRef}

              >

                {interestingMarketBestSellerCategories.map((cat) => (

                  <button

                    type="button"

                    className="tavila-category-tile"

                    key={`interest-2row-${cat.name}`}

                    onClick={() => openCategory(cat.name)}

                  >

                    <img

                      src={getDisplayCategoryPhoto(cat.name)}

                      alt={getDisplayCategoryName(cat.name)}

                      loading="lazy"

                      onError={(event) => {

                        event.currentTarget.src = SAFE_FALLBACK_IMAGE;

                      }}

                    />

                    <strong>{getDisplayCategoryName(cat.name)}</strong>

                    <small>

                      {isArabic ? 'الأعلى مبيعاً • ' : 'Best Seller • '}

                      {cat.subcategories.length}

                    </small>

                  </button>

                ))}

              </div>

              <button

                type="button"

                className="tavila-mini-nav-arrow"

                onClick={() =>

                  scrollInterestingTwoRow(isArabic ? -240 : 240)

                }

                aria-label={isArabic ? 'تمرير يسار' : 'Scroll next'}

              >

                {isArabic ? (

                  <ChevronLeft size={14} />

                ) : (

                  <ChevronRight size={14} />

                )}

              </button>

            </div>

          </div>

        </section>

      );

    }

  

    return (

      <section

        key="sec-opening-soon"

        className="tavila-opening-soon-card"

        aria-label="Opening Soon Announcement"

      >

        <div>

          <span className="tavila-opening-tag">

            <Sparkles size={11} />{' '}

            {isArabic ? 'إطلاق منصة TAVILA' : 'TAVILA Launch'}

          </span>

          <h2 className="tavila-opening-heading">

            {isArabic ? 'ترقبوا افتتاح TAVILA قريباً' : 'Opening Soon — TAVILA'}

          </h2>

          <p className="tavila-opening-line">

            {isArabic

              ? 'التوصيل السريع لكل احتياجاتك اليومية والأسرية والشخصية بكل سهولة وأمان.'

              : 'Fast delivery for all your daily, family, and personal needs with ease and security.'}

          </p>

          <p className="tavila-opening-subline">

            {isArabic ? BRAND_SLOGAN_AR : BRAND_SLOGAN_EN}

          </p>

        </div>

        <button

          type="button"

          className="tavila-opening-btn"

          onClick={openPartnerSubscription}

        >

          {isArabic ? 'سجّل كشريك أو عميل الآن' : 'Register Now'}

        </button>

      </section>

    );

  };

  

  return (

    <div

      className={`app tavila-app ${selectedCategory ? 'category-open' : ''}`}

      dir={direction}

      lang={language}

      style={{ '--tavila-zoom': pageZoom / 100 } as React.CSSProperties}

    >

      <style>{`

        @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800;900&display=swap');

        .tavila-app { --tavila-green: #14532d; --tavila-green-bright: #16a34a; --tavila-orange: #f97316; --tavila-orange-deep: #ea580c; --tavila-pale: #fff7ed; --tavila-border: #fed7aa; --tavila-zoom: 1; background: linear-gradient(180deg, #fffaf5 0%, #ffffff 38%, #fff7ed 100%); color: #252525; padding-bottom: 72px; min-height: 100vh; font-family: 'Cairo', sans-serif; }

        .tavila-app, .tavila-app input, .tavila-app select, .tavila-app button, .tavila-app textarea { box-sizing: border-box; font-family: 'Cairo', sans-serif; }

        .tavila-header { position: sticky; top: 0; z-index: 100; display: flex; align-items: center; justify-content: space-between; gap: 6px; padding: 5px 3%; background: linear-gradient(90deg, rgba(255,247,237,.98) 0%, rgba(255,255,255,.99) 52%, rgba(255,250,245,.98) 100%); border-bottom: 2px solid #fed7aa; backdrop-filter: blur(10px); }

        .tavila-brand { display:flex; align-items:center; gap:6px; min-width:0; }

        .tavila-brand img { width:34px; height:34px; object-fit:contain; border-radius:8px; flex-shrink:0; border:1px solid #fed7aa; background:#fff; }

        .tavila-brand h1 { margin:0; color:var(--tavila-green); font-size:17px; font-weight:900; letter-spacing:.4px; line-height:1.1; }

        .tavila-brand h1 span { color:var(--tavila-orange); }

        .tavila-header-slogan { display:block; color:var(--tavila-orange-deep); font-size:9px; font-weight:900; line-height:1.2; margin-top:1px; white-space:nowrap; }

        .tavila-owner-name-btn { margin-top:2px; border:1px solid #fed7aa; background:#fff7ed; color:#14532d; border-radius:7px; padding:1px 6px; font-size:10px; font-weight:800; cursor:pointer; }

        .tavila-header-actions { display:flex; align-items:center; justify-content:flex-end; gap:5px; flex-wrap:nowrap; flex-shrink:0; }

        .tavila-live-clock { display:inline-flex; align-items:center; gap:3px; padding:3px 7px; border-radius:8px; background:#fff7ed; border:1px solid var(--tavila-border); color:var(--tavila-green); font-size:10px; font-weight:800; white-space:nowrap; height:32px; }

        .tavila-icon-btn,.tavila-language-btn { position:relative; width:32px; height:32px; border:1px solid var(--tavila-border); border-radius:9px; background:#fff; color:var(--tavila-green); display:inline-flex; align-items:center; justify-content:center; cursor:pointer; flex-shrink:0; }

        .tavila-icon-btn:hover,.tavila-language-btn:hover { background:#fff7ed; border-color:var(--tavila-orange); color:var(--tavila-orange-deep); }

        .tavila-language-btn { width:auto; min-width:34px; padding:0 7px; font-weight:800; font-size:11px; }

        .tavila-exit-subbar { padding:4px 3%; background:#fff7ed; border-bottom:1px solid #fed7aa; display:flex; align-items:center; justify-content:space-between; gap:6px; flex-wrap:wrap; }

        .tavila-zoom-controls { display:inline-flex; align-items:center; gap:3px; background:#fff; border:1px solid #fed7aa; border-radius:999px; padding:1px 5px; }

        .tavila-zoom-btn { width:22px; height:22px; border:0; border-radius:999px; background:#fff7ed; color:var(--tavila-orange-deep); display:inline-flex; align-items:center; justify-content:center; cursor:pointer; font-weight:900; }

        .tavila-zoom-btn:hover { background:var(--tavila-orange); color:#fff; }

        .tavila-zoom-label { border:0; background:transparent; color:var(--tavila-green); font-size:10px; font-weight:900; padding:0 3px; cursor:pointer; }

        .tavila-exit-btn { margin-inline-start:auto; height:23px; padding:0 8px; gap:3px; border:1px solid #fed7aa; border-radius:8px; background:#fff; color:var(--tavila-green); display:inline-flex; align-items:center; font-size:9.5px; font-weight:800; cursor:pointer; }

        .tavila-exit-btn:hover { background:#fffaf5; border-color:var(--tavila-orange); color:var(--tavila-orange); }

        .tavila-location { padding:4px 3%; background:#fffaf5; display:flex; align-items:center; justify-content:space-between; gap:4px; flex-wrap:wrap; }

        .tavila-mini-cats-bar { padding:5px 3%; background:#fff; border-bottom:1px solid #fed7aa; display:flex; align-items:center; justify-content:center; gap:4px; }

        .tavila-mini-cats-scroll { display:flex; justify-content:flex-start; gap:5px; overflow-x:auto; scroll-snap-type:x mandatory; -webkit-overflow-scrolling:touch; flex:1; padding:1px 0; scrollbar-width:none; }

        .tavila-mini-cats-scroll::-webkit-scrollbar { display:none; }

        .tavila-mini-cat-btn { scroll-snap-align:start; border:1px solid var(--tavila-border); background:#fffaf5; color:var(--tavila-green); border-radius:999px; padding:3px 9px; font-size:10px; font-weight:800; cursor:pointer; white-space:nowrap; flex-shrink:0; }

        .tavila-mini-cat-btn.market-priority { background:linear-gradient(135deg,#14532d,#ea580c); color:#fff; border-color:#14532d; box-shadow:0 2px 6px #ea580c33; }

        .tavila-mini-cat-btn:hover { border-color:var(--tavila-orange); color:var(--tavila-orange); }

        .tavila-mini-cat-btn.market-priority:hover { color:#fff; border-color:#14532d; }

        .tavila-mini-nav-arrow { width:24px; height:24px; border:1px solid var(--tavila-border); border-radius:7px; background:#fff; color:var(--tavila-green); display:grid; place-items:center; cursor:pointer; flex-shrink:0; }

        .tavila-attached-banner-card { margin:5px 3%; padding:8px; border-radius:11px; background:linear-gradient(125deg,#fff7ed,#fffaf5); border:1px solid var(--tavila-border); box-shadow:0 2px 8px #f9731612; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:6px; }

        .tavila-attached-banner-card img { width:100%; max-width:calc(420px * var(--tavila-zoom)); max-height:calc(126px * var(--tavila-zoom)); object-fit:contain; border-radius:9px; background:#fff; padding:4px; }

        .tavila-banner-slogan-pill { display:inline-flex; align-items:center; gap:5px; padding:3px 12px; border-radius:999px; background:linear-gradient(90deg,#14532d,#ea580c); color:#fff; font-size:11px; font-weight:900; box-shadow:0 2px 6px #ea580c26; }

        .tavila-campaigns-strip { margin:8px 3%; display:grid; grid-template-columns:repeat(auto-fit,minmax(250px,1fr)); gap:8px; }

        .tavila-campaign-card { border:1.5px solid var(--tavila-border); border-radius:13px; background:#fff; padding:8px; display:flex; align-items:center; gap:9px; box-shadow:0 3px 10px #f9731614; text-align:start; }

        .tavila-campaign-card img { width:68px; height:68px; border-radius:9px; object-fit:cover; flex-shrink:0; border:1px solid #fed7aa; }

        .tavila-campaign-badge { display:inline-flex; align-items:center; gap:3px; padding:1px 8px; border-radius:999px; font-size:9px; font-weight:900; background:#fff7ed; color:#ea580c; border:1px solid #fed7aa; }

        .tavila-campaign-discount { display:inline-block; margin-inline-start:5px; padding:1px 7px; border-radius:999px; font-size:9px; font-weight:900; background:#14532d; color:#fff; }

        .tavila-partner-ad-banner { margin:8px 3%; padding:10px 12px; border-radius:14px; background:linear-gradient(120deg,#14532d 0%,#166534 52%,#f97316 100%); color:#fff; border:1px solid #fed7aa; box-shadow:0 4px 14px #ea580c29; cursor:pointer; display:flex; align-items:center; justify-content:space-between; gap:10px; text-align:start; width:calc(100% - 6%); }

        .tavila-partner-ad-banner:hover { filter:brightness(1.03); }

        .tavila-partner-ad-badge { display:inline-flex; align-items:center; gap:4px; background:#fff7ed; color:#14532d; font-size:9.5px; font-weight:900; padding:2px 8px; border-radius:999px; }

        .tavila-partner-ad-title { margin:4px 0 2px; font-size:14px; font-weight:900; color:#fff; line-height:1.25; }

        .tavila-partner-ad-sub { margin:0; font-size:10.5px; font-weight:700; color:#ffedd5; line-height:1.35; }

        .tavila-partner-ad-cta { background:#fff; color:#ea580c; border-radius:10px; padding:7px 11px; font-size:11px; font-weight:900; white-space:nowrap; flex-shrink:0; box-shadow:0 2px 6px #0002; }

        .tavila-opening-soon-card { margin:10px 3%; padding:14px 14px; border-radius:15px; background:linear-gradient(125deg,#14532d 0%,#166534 58%,#ea580c 100%); color:#fff; border:1.5px solid #fed7aa; box-shadow:0 6px 18px #14532d2b; display:flex; align-items:center; justify-content:space-between; gap:12px; text-align:start; }

        .tavila-opening-tag { display:inline-flex; align-items:center; gap:4px; background:#fff7ed; color:#ea580c; padding:2px 9px; border-radius:999px; font-size:10px; font-weight:900; }

        .tavila-opening-heading { margin:5px 0 3px; font-size:16px; font-weight:900; color:#fff; line-height:1.25; }

        .tavila-opening-line { margin:0; font-size:12px; font-weight:800; color:#ffedd5; line-height:1.4; }

        .tavila-opening-subline { margin:2px 0 0; font-size:10.5px; font-weight:700; color:#dcfce7; }

        .tavila-opening-btn { border:0; border-radius:11px; padding:8px 13px; background:#fff; color:#14532d; font-size:11px; font-weight:900; cursor:pointer; white-space:nowrap; flex-shrink:0; box-shadow:0 3px 8px #0003; }

        .tavila-opening-btn:hover { background:#fff7ed; color:#ea580c; }

        .tavila-workspace-box { margin:7px 3%; padding:10px; border-radius:12px; background:#fff; border:1px solid var(--tavila-border); box-shadow:0 3px 12px #00000007; text-align:center; }

        .tavila-order-card { border:1px solid var(--tavila-border); border-radius:10px; padding:8px; margin-top:6px; background:#fffaf5; font-size:11px; text-align:start; }

        .tavila-order-card.highlighted { background:#fef3c7; border-color:#f59e0b; }

        .tavila-primary { display:inline-flex; align-items:center; justify-content:center; gap:5px; border:0; border-radius:9px; padding:8px 12px; color:#fff; background:linear-gradient(135deg,#f97316,#ea580c); font-weight:800; font-size:12px; cursor:pointer; box-shadow:0 2px 8px #f9731630; }

        .tavila-primary:hover { filter:brightness(1.04); }

        .tavila-section { margin:8px 3%; }

        .tavila-section-head { display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:5px; text-align:center; }

        .tavila-section-head h2 { color:var(--tavila-green); font-size:14.5px; margin:0; }

        .tavila-section-head p { color:#888; font-size:9.5px; margin:1px 0 0; }

        .tavila-view-all { border:0; background:transparent; color:var(--tavila-orange); font-size:10.5px; font-weight:800; cursor:pointer; white-space:nowrap; }

        .tavila-category-grid-3x3 { display:grid; grid-template-rows:repeat(3,minmax(0,1fr)); grid-auto-flow:column; grid-auto-columns:calc((100% - 10px) / 3); gap:5px; overflow-x:auto; padding:1px 1px 5px; scroll-snap-type:x mandatory; -webkit-overflow-scrolling:touch; }

        .tavila-interesting-two-row-card { background:#fffaf5; border:1.5px solid var(--tavila-border); border-radius:13px; padding:8px; box-shadow:0 3px 10px #f9731610; }

        .tavila-interesting-two-row-wrap { display:flex; align-items:center; gap:4px; }

        .tavila-interesting-grid-2x { display:grid; grid-template-rows:repeat(2,minmax(0,1fr)); grid-auto-flow:column; grid-auto-columns:calc((100% - 10px) / 3); gap:6px; overflow-x:auto; flex:1; padding:1px 1px 5px; scroll-snap-type:x mandatory; -webkit-overflow-scrolling:touch; scrollbar-width:none; }

        .tavila-interesting-grid-2x::-webkit-scrollbar { display:none; }

        .tavila-category-tile { scroll-snap-align:start; border:1px solid var(--tavila-border); border-radius:9px; background:#fff; padding:4px; text-align:center; cursor:pointer; display:flex; flex-direction:column; align-items:center; justify-content:center; }

        .tavila-category-tile.market-center-tile { border-color:#14532d; background:linear-gradient(180deg,#f0fdf4,#fff7ed); }

        .tavila-category-tile:hover { border-color:var(--tavila-orange); }

        .tavila-category-tile img { width:100%; height:calc(44px * var(--tavila-zoom)); border-radius:6px; object-fit:cover; }

        .tavila-category-tile strong { display:block; color:#252525; font-size:9.5px; line-height:1.25; margin-top:3px; text-align:center; }

        .tavila-category-tile small { display:block; color:#ea580c; font-weight:700; font-size:7.5px; margin-top:1px; line-height:1.15; text-align:center; }

        .tavila-featured-strip { display:flex; gap:7px; overflow-x:auto; padding:2px 1px 6px; scroll-snap-type:x mandatory; -webkit-overflow-scrolling:touch; }

        .tavila-product-square { position:relative; flex:0 0 calc(204px * var(--tavila-zoom)); width:calc(204px * var(--tavila-zoom)); border:1px solid var(--tavila-border); border-radius:11px; background:#fff; padding:6px; scroll-snap-align:start; display:flex; flex-direction:column; justify-content:space-between; gap:5px; }

        .tavila-promo-badge { display:inline-flex; align-items:center; justify-content:center; gap:3px; background:#fff7ed; color:#ea580c; border:1px solid #fed7aa; border-radius:999px; padding:1px 7px; font-size:8.5px; font-weight:900; align-self:flex-start; }

        .tavila-product-square-column { display:flex; flex-direction:column; gap:5px; text-align:start; }

        .tavila-product-top-img { width:100%; height:calc(94px * var(--tavila-zoom)); border-radius:8px; object-fit:cover; background:#fafafa; border:1px solid #fed7aa; }

        .tavila-product-horizontal-meta { display:flex; flex-direction:column; gap:2px; padding:2px 2px 0; }

        .tavila-product-item-title { margin:0; font-size:11.5px; font-weight:900; color:#14532d; line-height:1.25; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }

        .tavila-product-bold-details { margin:0; font-size:9.5px; font-weight:800; color:#4b5563; line-height:1.25; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }

        .tavila-product-price { display:block; color:var(--tavila-orange-deep); font-size:11.5px; line-height:1.25; font-weight:900; }

        .tavila-product-square-actions { display:grid; grid-template-columns:1fr 1fr; gap:5px; }

        .tavila-card-btn { width:100%; border:0; border-radius:7px; padding:5px 4px; background:var(--tavila-green); color:#fff; font-size:10px; font-weight:800; cursor:pointer; }

        .tavila-card-btn.orange { background:var(--tavila-orange); }

        .tavila-card-btn:disabled { background:#aaa; cursor:not-allowed; }

        .tavila-search-box { margin:6px 3%; text-align:center; }

        .tavila-search-box h2 { color:var(--tavila-green); font-size:13.5px; margin:0 0 4px; }

        .tavila-product-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:7px; }

        .tavila-product-grid .tavila-product-square { width:auto; min-width:0; }

        .tavila-top-cta-wrap { margin:6px 3% 8px; display:flex; justify-content:center; }

        .tavila-top-cta-btn { width:100%; max-width:420px; padding:8px 14px; border-radius:10px; font-size:12.5px; }

        .tavila-bottom-nav { position:fixed; bottom:0; inset-inline:0; z-index:10020; display:grid; grid-template-columns:repeat(4,1fr); gap:2px; padding:4px 4px calc(4px + env(safe-area-inset-bottom)); background:linear-gradient(90deg,#fffaf5 0%,#ffffff 50%,#fff7ed 100%); border-top:2px solid #fed7aa; box-shadow:0 -3px 12px #00000008; }

        .tavila-nav-item { position:relative; border:0; background:transparent; color:#777; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:2px; min-height:42px; font-size:9.5px; font-weight:700; cursor:pointer; }

        .tavila-nav-item.active { color:var(--tavila-green); }

        .tavila-nav-item.cart-nav svg { color:var(--tavila-orange); }

        .tavila-floating-search,.tavila-top-btn { position:fixed; right:10px; z-index:10010; width:36px; height:36px; border:1px solid #fed7aa; border-radius:10px; background:#fff; color:var(--tavila-orange); box-shadow:0 3px 12px #0002; display:grid; place-items:center; cursor:pointer; }

        .tavila-floating-search { top:64px; }

        .tavila-top-btn { bottom:58px; }

        .tavila-floating-search-panel { position:fixed; top:106px; right:10px; left:10px; z-index:10011; background:#fff; padding:7px; border-radius:11px; box-shadow:0 4px 16px #0002; }

        .tavila-panel-backdrop { position:fixed; inset:0; z-index:10030; background:#0006; display:flex; align-items:flex-end; }

        .tavila-panel { width:100%; max-height:88vh; overflow:auto; background:#fff; border-radius:18px 18px 0 0; padding:14px 14px 22px; text-align:center; }

        .tavila-panel h2 { color:var(--tavila-green); font-size:16px; margin:0 0 10px; }

        .tavila-panel-row { display:flex; align-items:center; gap:8px; padding:8px 4px; border-bottom:1px solid #eee; color:#333; font-size:12.5px; }

        .tavila-panel-row button { border:0; background:transparent; color:inherit; font:inherit; width:100%; text-align:start; cursor:pointer; }

        .tavila-input { width:100%; padding:7px 9px; border:1px solid var(--tavila-border); border-radius:9px; font-size:11.5px; margin-top:2px; background:#fff; text-align:center; }

        .tavila-code-banner { display:flex; align-items:center; justify-content:space-between; gap:6px; padding:6px 8px; border-radius:9px; background:#f2f9f0; border:1px solid #bbf7d0; font-size:10.5px; font-weight:700; color:#14532d; }

        .tavila-role-row { display:flex; gap:5px; flex-wrap:wrap; margin:4px 0; justify-content:center; }

        .tavila-role-chip { padding:5px 8px; border-radius:8px; font-size:10.5px; font-weight:700; background:#fff7ed; color:#ea580c; border:1px solid #fed7aa; cursor:pointer; }

        .tavila-role-chip.active { background:#14532d; color:#fff; border-color:#14532d; }

        .tavila-payment-choice { display:flex; align-items:center; justify-content:space-between; gap:6px; padding:7px 9px; border-radius:9px; border:1px solid var(--tavila-border); background:#fffaf5; font-size:11.5px; font-weight:700; cursor:pointer; }

        .tavila-payment-choice.selected { border-color:#14532d; background:#f2f9f0; color:#14532d; }

        .tavila-welcome-card { text-align:center; padding:10px; border-radius:12px; background:#fffaf5; border:1px solid var(--tavila-border); display:grid; gap:8px; }

        .tavila-cart-section,.tavila-category-panel { margin:10px 3%; padding:10px; border:1px solid var(--tavila-border); border-radius:12px; background:#fff; box-shadow:0 3px 12px #00000007; }

        .tavila-cart-line { display:flex; align-items:center; justify-content:space-between; gap:6px; padding:7px 0; border-bottom:1px solid #eee; }

        .tavila-quantity { display:flex; align-items:center; gap:6px; }

        .tavila-quantity button { width:26px; height:26px; border:1px solid #eee; border-radius:7px; background:#fff; color:var(--tavila-green); }

        .tavila-benefits { display:grid; grid-template-columns:repeat(auto-fit,minmax(105px,1fr)); gap:6px; margin:10px 3%; align-items:stretch; }

        .tavila-benefits > div, .tavila-benefits > a { text-align:center; color:var(--tavila-green); font-size:9.5px; background:#fff; border:1px solid var(--tavila-border); border-radius:11px; padding:7px 5px; display:flex; flex-direction:column; align-items:center; justify-content:center; text-decoration:none; }

        .tavila-benefits p { color:#888; margin:2px 0 0; }

        .tavila-whatsapp-tile { background:linear-gradient(180deg,#f0fdf4,#dcfce7) !important; border-color:#86efac !important; color:#14532d !important; font-weight:800; }

        .tavila-footer { text-align:center; padding:10px 8px; color:#888; font-size:10.5px; background:linear-gradient(90deg,#fff7ed 0%,#fffaf5 100%); border-top:1px solid #fed7aa; }

        @media(max-width:650px) { .tavila-live-clock { display:none; } .tavila-opening-soon-card { flex-direction:column; align-items:flex-start; } }

        @media(min-width:700px) { .tavila-product-grid { grid-template-columns:repeat(3,minmax(0,1fr)); } .tavila-attached-banner-card,.tavila-workspace-box,.tavila-partner-ad-banner,.tavila-opening-soon-card,.tavila-campaigns-strip { max-width:1040px; margin:7px auto; } .tavila-section,.tavila-search-box { max-width:1140px; margin:10px auto; } }

      `}</style>

  

      {showSessionSplash && (

        <div

          style={{

            position: 'fixed',

            inset: 0,

            zIndex: 10060,

            background: '#0008',

            display: 'grid',

            placeItems: 'center',

            padding: 14

          }}

        >

          <div

            style={{

              width: '100%',

              maxWidth: 360,

              background: '#fff',

              borderRadius: 16,

              padding: 14,

              textAlign: 'center',

              display: 'grid',

              gap: 8

            }}

          >

            <img

              src={resolveSafeImage(SPLASH_IMAGE, LOGO_IMAGE)}

              alt="TAVILA"

              loading="lazy"

              onError={(e) => {

                e.currentTarget.src = LOGO_IMAGE;

              }}

              style={{

                width: '100%',

                maxHeight: 200,

                objectFit: 'contain',

                borderRadius: 10

              }}

            />

            <strong style={{ color: '#14532d', fontSize: 15 }}>TAVILA</strong>

            <span style={{ color: '#ea580c', fontSize: 12, fontWeight: 900 }}>

              {isArabic ? BRAND_SLOGAN_AR : BRAND_SLOGAN_EN}

            </span>

            <button

              type="button"

              className="tavila-primary"

              onClick={dismissSessionSplash}

            >

              {isArabic ? 'ابدأ التصفح' : 'Start Browsing'}

            </button>

          </div>

        </div>

      )}

  

      <header className="tavila-header">

        <div className="tavila-brand">

          <img

            src={resolveSafeImage(LOGO_IMAGE, SAFE_FALLBACK_IMAGE)}

            alt="TAVILA"

            loading="lazy"

            onError={(e) => {

              e.currentTarget.src = SAFE_FALLBACK_IMAGE;

            }}

          />

          <div>

            <h1>

              TA<span>VILA</span>

            </h1>

            <span className="tavila-header-slogan">

              {isArabic ? BRAND_SLOGAN_AR : BRAND_SLOGAN_EN}

            </span>

            {headerFirstNameOnly && (

              <div>

                <button

                  type="button"

                  className="tavila-owner-name-btn"

                  onClick={() => {

                    if (isAuthorizedOwner) {

                      setPendingOwnerRoleChoice('super_admin');

                      setShowOwnerRoleConfirmation(true);

                    } else {

                      setBottomPanel('account');

                    }

                  }}

                >

                  {headerFirstNameOnly}

                </button>

              </div>

            )}

          </div>

        </div>

  

        <div className="tavila-header-actions">

          <span className="tavila-live-clock" aria-label="Current Time">

            <Clock size={11} style={{ color: '#ea580c' }} />

            <span>{liveClock}</span>

          </span>

  

          <button

            type="button"

            className="tavila-language-btn"

            onClick={() => setLanguage(isArabic ? 'en' : 'ar')}

            aria-label={isArabic ? 'Switch to English' : 'التبديل إلى العربية'}

            title={isArabic ? 'Switch to English' : 'التبديل إلى العربية'}

          >

            {isArabic ? 'EN' : 'AR'}

          </button>

  

          <button

            type="button"

            className="tavila-icon-btn"

            onClick={handleCustomerCallButtonClick}

            aria-label={

              isArabic ? 'الاتصال بخدمة العملاء' : 'Call Customer Service'

            }

            title={

              parsedCustomerServicePhone.isValid

                ? `${

                    isArabic

                      ? 'اتصال بخدمة العملاء:'

                      : 'Call Customer Service:'

                  } ${customerServicePhone}`

                : isArabic

                ? 'خدمة العملاء (الرقم يحدده المدير والإدارة)'

                : 'Customer Service (Number set by Admin)'

            }

          >

            <Headset size={17} />

          </button>

  

          <button

            type="button"

            className="tavila-icon-btn"

            onClick={() => {

              if (!customerSub.isVerified) {

                setPanelFeedback(

                  isArabic

                    ? 'يرجى تسجيل الدخول وتأكيد حسابك أولاً لعرض إشعاراتك وفواتيرك.'

                    : 'Please sign in and confirm your account first to view your notifications and invoices.'

                );

                setBottomPanel('account');

                return;

              }

              setShowNotificationsDrawer((prev) => !prev);

            }}

            aria-label={isArabic ? 'جرس التنبيهات' : 'Notifications Bell'}

            title={isArabic ? 'إشعاراتي ومتابعة التنفيذ' : 'My Notifications & Tracking'}

          >

            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">

              <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />

              <path d="M13.73 21a2 2 0 0 1-3.46 0" />

            </svg>

            {customerSub.isVerified && activeNotificationBadgeCount > 0 && (

              <span

                style={{

                  position: 'absolute',

                  top: -4,

                  right: -4,

                  minWidth: 16,

                  height: 16,

                  padding: '0 4px',

                  borderRadius: 99,

                  background: '#dc2626',

                  color: '#fff',

                  fontSize: 9.5,

                  fontWeight: 800,

                  display: 'grid',

                  placeItems: 'center'

                }}

              >

                {activeNotificationBadgeCount}

              </span>

            )}

          </button>

  

          <button

            type="button"

            className="tavila-icon-btn"

            onClick={() => {

              if (isAuthorizedOwner && customerSub.isVerified) {

                setPendingOwnerRoleChoice('super_admin');

                setShowOwnerRoleConfirmation(true);

                return;

              }

              if (

                authenticatedMemberRole &&

                authenticatedMemberRole !== 'customer'

              ) {

                setActiveRoleWorkspace(authenticatedMemberRole);

                return;

              }

              setPanelFeedback('');

              setBottomPanel('account');

            }}

            aria-label={translate(language, 'myAccount')}

            title={translate(language, 'myAccount')}

          >

            <User size={17} />

          </button>

  

          <button

            type="button"

            className="tavila-icon-btn"

            onClick={() => setShowCart((open) => !open)}

            aria-label={translate(language, 'shoppingCart')}

            title={translate(language, 'shoppingCart')}

          >

            <ShoppingCart size={17} />

            {cartCount > 0 && (

              <span

                style={{

                  position: 'absolute',

                  top: -4,

                  right: -4,

                  minWidth: 16,

                  height: 16,

                  padding: '0 4px',

                  borderRadius: 99,

                  background: '#f97316',

                  color: '#fff',

                  fontSize: 9,

                  fontWeight: 700,

                  display: 'grid',

                  placeItems: 'center'

                }}

              >

                {cartCount}

              </span>

            )}

          </button>

        </div>

      </header>

  

      <div className="tavila-exit-subbar">

        <div

          className="tavila-zoom-controls"

          role="group"

          aria-label={isArabic ? 'تكبير وتصغير الصفحة' : 'Page Zoom Controls'}

        >

          <button

            type="button"

            className="tavila-zoom-btn"

            onClick={handleZoomOut}

            disabled={pageZoom <= MIN_PAGE_ZOOM}

            title={isArabic ? 'تصغير العرض' : 'Zoom Out'}

            aria-label={isArabic ? 'تصغير العرض' : 'Zoom Out'}

          >

            <ZoomOut size={12} />

          </button>

          <button

            type="button"

            className="tavila-zoom-label"

            onClick={handleZoomReset}

            title={

              isArabic ? 'إعادة ضبط الحجم إلى 100%' : 'Reset Zoom to 100%'

            }

          >

            {pageZoom}%

          </button>

          <button

            type="button"

            className="tavila-zoom-btn"

            onClick={handleZoomIn}

            disabled={pageZoom >= MAX_PAGE_ZOOM}

            title={isArabic ? 'تكبير العرض' : 'Zoom In'}

            aria-label={isArabic ? 'تكبير العرض' : 'Zoom In'}

          >

            <ZoomIn size={12} />

          </button>

        </div>

  

        <div

          style={{

            display: 'flex',

            alignItems: 'center',

            gap: 6,

            flexWrap: 'wrap'

          }}

        >

          <div

            style={{

              display: 'inline-flex',

              alignItems: 'center',

              gap: 5,

              fontSize: 11,

              fontWeight: 700,

              color: '#9a3412',

              background: '#ffedd5',

              border: '1px solid #fdba74',

              borderRadius: 99,

              padding: '2px 9px'

            }}

          >

            <span>📍</span>

            <span>

              {liveGeoLocation.loading

                ? isArabic

                  ? 'جاري تحديد موقعك...'

                  : 'Locating...'

                : isArabic

                ? `أنت الآن في: ${liveGeoLocation.fullLabelAr}`

                : `You are now at: ${liveGeoLocation.fullLabelEn}`}

            </span>

            <button

              type="button"

              onClick={detectCustomerGeoLocation}

              style={{

                background: 'transparent',

                border: 'none',

                color: '#c2410c',

                textDecoration: 'underline',

                cursor: 'pointer',

                fontSize: 10.5,

                fontWeight: 700,

                padding: 0

              }}

            >

              {isArabic ? 'تحديث' : 'Refresh'}

            </button>

          </div>

  

          <button

            type="button"

            className="tavila-exit-btn"

            onClick={handleExitButtonClick}

            aria-label={isArabic ? 'خروج وإغلاق الجلسة' : 'Exit and clear session'}

            title={

              isArabic

                ? 'خروج وإلغاء الاشتراك المؤقت والسلة'

                : 'Exit & Clear Session'

            }

          >

            <LogOut size={11} />

            <span>{isArabic ? 'خروج' : 'Exit'}</span>

          </button>

        </div>

      </div>

  

      <div className="tavila-mini-cats-bar" aria-label="All Categories Bar">

        <button

          type="button"

          className="tavila-mini-nav-arrow"

          onClick={() => scrollMiniCategories(isArabic ? 180 : -180)}

          aria-label="Scroll categories"

        >

          {isArabic ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}

        </button>

  

        <div className="tavila-mini-cats-scroll" ref={miniCatsScrollRef}>

          {activeCategories.map((cat) => (

            <button

              type="button"

              key={cat.name}

              className={`tavila-mini-cat-btn ${

                cat.name === 'الماركت' ? 'market-priority' : ''

              }`}

              onClick={() => openCategory(cat.name)}

            >

              {getDisplayCategoryName(cat.name)}

            </button>

          ))}

        </div>

  

        <button

          type="button"

          className="tavila-mini-nav-arrow"

          onClick={() => scrollMiniCategories(isArabic ? -180 : 180)}

          aria-label="Scroll categories next"

        >

          {isArabic ? <ChevronLeft size={14} /> : <ChevronRight size={14} />}

        </button>

      </div>

  

      {showNearbyStoresSection && (

        <div className="tavila-location">

          <CustomerLocation />

        </div>

      )}

  

      {showOwnerRoleConfirmation && isAuthorizedOwner && (

        <section

          className="tavila-workspace-box"

          style={{ borderColor: '#14532d' }}

        >

          <h2 style={{ color: '#14532d', fontSize: 15, margin: '0 0 6px' }}>

            {isArabic

              ? 'تأكيد صفة الدخول المعتمدة'

              : 'Confirm Authorized Access Role'}

          </h2>

          <p style={{ fontSize: 11.5, color: '#444', margin: '0 0 8px' }}>

            {isArabic

              ? `مرحباً أستاذ ${SUPER_ADMIN_OWNER_FIRST_NAME}، يرجى اختيار وتأكيد الصفة التي ترغب في فتحها الآن:`

              : `Welcome ${SUPER_ADMIN_OWNER_FIRST_NAME}, please choose and confirm the role you want to enter:`}

          </p>

  

          <div className="tavila-role-row">

            <button

              type="button"

              className={`tavila-role-chip ${

                pendingOwnerRoleChoice === 'super_admin' ? 'active' : ''

              }`}

              onClick={() => setPendingOwnerRoleChoice('super_admin')}

            >

              {isArabic

                ? 'المدير العام (صلاحية كاملة)'

                : 'General Manager (Full Access)'}

            </button>

            <button

              type="button"

              className={`tavila-role-chip ${

                pendingOwnerRoleChoice === 'management' ? 'active' : ''

              }`}

              onClick={() => setPendingOwnerRoleChoice('management')}

            >

              {isArabic ? 'الإدارة والمتابعة' : 'Management'}

            </button>

            <button

              type="button"

              className={`tavila-role-chip ${

                pendingOwnerRoleChoice === 'call_center' ? 'active' : ''

              }`}

              onClick={() => setPendingOwnerRoleChoice('call_center')}

            >

              {isArabic ? 'لوحة تحكم الكول سنتر' : 'Call Center Dashboard'}

            </button>

            <button

              type="button"

              className={`tavila-role-chip ${

                pendingOwnerRoleChoice === 'merchant' ? 'active' : ''

              }`}

              onClick={() => setPendingOwnerRoleChoice('merchant')}

            >

              {isArabic ? 'التاجر' : 'Merchant'}

            </button>

            <button

              type="button"

              className={`tavila-role-chip ${

                pendingOwnerRoleChoice === 'courier' ? 'active' : ''

              }`}

              onClick={() => setPendingOwnerRoleChoice('courier')}

            >

              {isArabic ? 'المندوب' : 'Courier'}

            </button>

            <button

              type="button"

              className={`tavila-role-chip ${

                pendingOwnerRoleChoice === 'delivery_company' ? 'active' : ''

              }`}

              onClick={() => setPendingOwnerRoleChoice('delivery_company')}

            >

              {isArabic ? 'شركة التوصيل' : 'Delivery Company'}

            </button>

          </div>

  

          <div

            style={{

              display: 'flex',

              gap: 6,

              justifyContent: 'center',

              marginTop: 8

            }}

          >

            <button

              type="button"

              className="tavila-primary"

              onClick={handleConfirmOwnerRoleEntry}

            >

              {isArabic ? 'تأكيد الدخول' : 'Confirm Entry'}

            </button>

            <button

              type="button"

              className="tavila-role-chip"

              onClick={() => setShowOwnerRoleConfirmation(false)}

            >

              {isArabic ? 'إلغاء' : 'Cancel'}

            </button>

          </div>

        </section>

      )}

  

      {activeRoleWorkspace === 'call_center' && (

        <CallCenterDashboard

          language={language}

          currentAgent={activeCallCenterAgent}

          isAdminViewer={

            isAuthorizedOwner ||

            authenticatedMemberRole === 'super_admin' ||

            authenticatedMemberRole === 'management'

          }

          orders={deliveryOrders}

          availableMerchants={[

            {

              name: 'تافيلا ماركت الرئيسي',

              phone: '01211112233',

              storeName: 'تافيلا ماركت الرئيسي'

            },

            ...partnerRecords

              .filter((p) => p.role === 'merchant')

              .map((m) => ({

                name: m.name,

                phone: m.phone,

                storeName: m.storeName || m.name

              }))

          ]}

          availableCouriers={[

            { name: 'كابتن كريم حسن', phone: '01111112233', role: 'courier' },

            { name: 'كابتن يوسف عادل', phone: '01122223344', role: 'courier' },

            {

              name: 'شركة السريع للتوصيل',

              phone: '01133334455',

              role: 'delivery_company'

            },

            ...partnerRecords

              .filter(

                (p) => p.role === 'courier' || p.role === 'delivery_company'

              )

              .map((c) => ({

                name: c.storeName || c.name,

                phone: c.phone,

                role: c.role

              }))

          ]}

          complaints={callCenterComplaints}

          activityLogs={callCenterActivityLogs}

          onAddComplaint={(newCmp) => {

            const created: CallCenterComplaintRecord = {

              ...newCmp,

              id: `CMP-${Date.now().toString().slice(-5)}`,

              createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),

              updatedAt: new Date().toISOString().slice(0, 16).replace('T', ' ')

            };

            setCallCenterComplaints((prev) => [created, ...prev]);

            appendCallCenterLog({

              actorName: newCmp.handledBy,

              actorRole: 'call_center',

              orderId: newCmp.orderId,

              actionType: `تسجيل شكوى (${newCmp.complaintType})`,

              actionResult: 'جديدة',

              notes: newCmp.details

            });

          }}

          onUpdateComplaintStatus={(

            complaintId: string,

            status: CallCenterComplaintStatus,

            notes: string

          ) => {

            setCallCenterComplaints((prev) =>

              prev.map((cmp) =>

                cmp.id === complaintId

                  ? {

                      ...cmp,

                      status,

                      notes,

                      updatedAt: new Date()

                        .toISOString()

                        .slice(0, 16)

                        .replace('T', ' ')

                    }

                  : cmp

              )

            );

            appendCallCenterLog({

              actorName:

                activeCallCenterAgent?.name || SUPER_ADMIN_OWNER_FIRST_NAME,

              actorRole: activeCallCenterAgent

                ? 'call_center'

                : 'management_admin',

              orderId: complaintId,

              actionType: 'تحديث حالة شكوى',

              actionResult: status,

              notes

            });

          }}

          onAssignOrderToMerchant={({

            orderId,

            merchantName,

            merchantPhone,

            channel,

            result,

            notes

          }) => {

            setDeliveryOrders((prev) =>

              prev.map((ord) =>

                ord.id === orderId

                  ? {

                      ...ord,

                      merchantName,

                      merchantPhone,

                      stage: 'approved_with_merchant'

                    }

                  : ord

              )

            );

            appendCallCenterLog({

              actorName:

                activeCallCenterAgent?.name || SUPER_ADMIN_OWNER_FIRST_NAME,

              actorRole: activeCallCenterAgent

                ? 'call_center'

                : 'management_admin',

              orderId,

              actionType: `إسناد الطلب للتاجر (${merchantName})`,

              actionResult: `${channel} - ${result}`,

              notes

            });

          }}

          onAssignOrderToCourier={({

            orderId,

            courierName,

            courierPhone,

            channel,

            result,

            notes

          }) => {

            setDeliveryOrders((prev) =>

              prev.map((ord) =>

                ord.id === orderId

                  ? {

                      ...ord,

                      courierName,

                      courierPhone,

                      stage: 'heading_to_merchant'

                    }

                  : ord

              )

            );

            appendCallCenterLog({

              actorName:

                activeCallCenterAgent?.name || SUPER_ADMIN_OWNER_FIRST_NAME,

              actorRole: activeCallCenterAgent

                ? 'call_center'

                : 'management_admin',

              orderId,

              actionType: `إسناد والتنسيق مع المندوب (${courierName})`,

              actionResult: `${channel} - ${result}`,

              notes

            });

          }}

          onUpdateCustomerOrderPhone={(orderId, newPhone) => {

            setDeliveryOrders((prev) =>

              prev.map((ord) =>

                ord.id === orderId ? { ...ord, customerPhone: newPhone } : ord

              )

            );

          }}

          onRecordActivity={appendCallCenterLog}

          onLogout={handleLogoutRole}

          onClose={() => setActiveRoleWorkspace(null)}

        />

      )}

  

      {activeRoleWorkspace === 'super_admin' && (

        <section className="tavila-workspace-box">

          <div className="tavila-section-head">

            <div>

              <h2>

                {isArabic

                  ? `صفحة المدير العام (${SUPER_ADMIN_FULL_NAME})`

                  : `General Manager (${SUPER_ADMIN_FULL_NAME})`}

              </h2>

              <p>

                {isArabic

                  ? 'التحكم الشامل في الكتالوج والأقسام والعروض والتقارير وموظفي خدمة العملاء'

                  : 'Complete control over storefront, categories, campaigns, call center & accounting'}

              </p>

            </div>

            <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>

              <button

                type="button"

                className={`tavila-role-chip ${

                  livePreviewEnabled ? 'active' : ''

                }`}

                onClick={() => setLivePreviewEnabled((v) => !v)}

              >

                <Eye size={12} style={{ verticalAlign: 'middle' }} />{' '}

                {livePreviewEnabled

                  ? isArabic

                    ? 'إغلاق شاشة المعاينة'

                    : 'Close Preview'

                  : isArabic

                  ? 'شاشة معاينة للتعديل'

                  : 'Edit Preview Screen'}

              </button>

              <button

                type="button"

                className="tavila-view-all"

                onClick={handleLogoutRole}

              >

                {isArabic ? 'تسجيل خروج' : 'Logout'}

              </button>

              <button

                type="button"

                className="tavila-view-all"

                onClick={() => setActiveRoleWorkspace(null)}

              >

                {translate(language, 'close')} <X size={13} />

              </button>

            </div>

          </div>

  

          {!isAuthorizedOwner ? (

            <p style={{ color: '#b91c1c', fontWeight: 700, fontSize: 12 }}>

              {isArabic

                ? 'تم رفض الوصول: هذه الصفحة مخصصة لصاحب الإيميل والتليفون والاسم المعتمد فقط.'

                : 'Access Denied: Restricted to the authorized owner only.'}

            </p>

          ) : !superAdminUnlocked ? (

            <form

              onSubmit={handleUnlockSuperAdmin}

              style={{ display: 'grid', gap: 6, marginTop: 6 }}

            >

              <input

                type="password"

                required

                className="tavila-input"

                value={adminPinInput}

                onChange={(e) => setAdminPinInput(e.target.value)}

                placeholder={

                  isArabic

                    ? 'الرقم السري الخاص بالمدير العام'

                    : 'Super Admin PIN'

                }

              />

              <input

                type="text"

                required

                className="tavila-input"

                value={adminGoogleCodeInput}

                onChange={(e) => setAdminGoogleCodeInput(e.target.value)}

                placeholder={

                  isArabic

                    ? 'كود جوجل للتحقق (G-774920)'

                    : 'Google Verification Code (G-774920)'

                }

              />

              <button type="submit" className="tavila-primary">

                {isArabic

                  ? 'فتح صفحة المدير العام'

                  : 'Unlock General Manager'}

              </button>

            </form>

          ) : (

            <>

              <div className="tavila-role-row">

                <button

                  type="button"

                  className={`tavila-role-chip ${

                    superAdminTab === 'storefront_studio' ? 'active' : ''

                  }`}

                  onClick={() => setSuperAdminTab('storefront_studio')}

                >

                  {isArabic

                    ? 'إدارة الواجهة الرئيسية'

                    : 'Homepage Management'}

                </button>

                <button

                  type="button"

                  className={`tavila-role-chip ${

                    superAdminTab === 'call_center_admin' ? 'active' : ''

                  }`}

                  onClick={() => setSuperAdminTab('call_center_admin')}

                >

                  {isArabic

                    ? `الكول سنتر (${callCenterPartners.length})`

                    : `Call Center (${callCenterPartners.length})`}

                </button>

                <button

                  type="button"

                  className={`tavila-role-chip ${

                    superAdminTab === 'products_manager' ? 'active' : ''

                  }`}

                  onClick={() => setSuperAdminTab('products_manager')}

                >

                  {isArabic ? 'إضافة/تعديل منتج' : 'Add/Edit Product'}

                </button>

                <button

                  type="button"

                  className={`tavila-role-chip ${

                    superAdminTab === 'subscribers' ? 'active' : ''

                  }`}

                  onClick={() => setSuperAdminTab('subscribers')}

                >

                  {isArabic ? 'المشتركين' : 'Subscribers'} (

                  {partnerRecords.length + (customerSub.name ? 1 : 0)})

                </button>

                <button

                  type="button"

                  className={`tavila-role-chip ${

                    superAdminTab === 'orders' ? 'active' : ''

                  }`}

                  onClick={() => setSuperAdminTab('orders')}

                >

                  {isArabic ? 'الطلبات' : 'Orders'} ({deliveryOrders.length})

                </button>

                <button

                  type="button"

                  className={`tavila-role-chip ${

                    superAdminTab === 'delivered' ? 'active' : ''

                  }`}

                  onClick={() => setSuperAdminTab('delivered')}

                >

                  {isArabic ? 'تم التسليم' : 'Delivered'} (

                  {deliveredOrders.length})

                </button>

                <button

                  type="button"

                  className={`tavila-role-chip ${

                    superAdminTab === 'returned' ? 'active' : ''

                  }`}

                  onClick={() => setSuperAdminTab('returned')}

                >

                  {isArabic ? 'المرتجع' : 'Returned'} ({returnedOrders.length})

                </button>

                <button

                  type="button"

                  className={`tavila-role-chip ${

                    superAdminTab === 'accounts' ? 'active' : ''

                  }`}

                  onClick={() => setSuperAdminTab('accounts')}

                >

                  {isArabic ? 'الحسابات والأمان' : 'Accounts & Security'}

                </button>

                <button

                  type="button"

                  className={`tavila-role-chip ${

                    superAdminTab === 'ledger' ? 'active' : ''

                  }`}

                  onClick={() => setSuperAdminTab('ledger')}

                >

                  {isArabic ? 'كشف حساب' : 'Ledger'}

                </button>

                <button

                  type="button"

                  className={`tavila-role-chip ${

                    superAdminTab === 'pnl' ? 'active' : ''

                  }`}

                  onClick={() => setSuperAdminTab('pnl')}

                >

                  {isArabic ? 'الأرباح والخسائر' : 'P&L'}

                </button>

              </div>

  

              {livePreviewEnabled && (

                <div

                  style={{

                    marginTop: 8,

                    padding: 8,

                    borderRadius: 12,

                    border: '2px dashed #ea580c',

                    background: '#fffaf5'

                  }}

                >

                  <div

                    style={{

                      display: 'flex',

                      justifyContent: 'space-between',

                      alignItems: 'center',

                      marginBottom: 6

                    }}

                  >

                    <strong style={{ color: '#ea580c', fontSize: 12 }}>

                      <Eye size={13} style={{ verticalAlign: 'middle' }} />{' '}

                      {isArabic

                        ? 'شاشة معاينة التعديلات الفورية للواجهة الرئيسية والأقسام'

                        : 'Live Edit Preview Screen'}

                    </strong>

                    <button

                      type="button"

                      className="tavila-role-chip"

                      onClick={() => setLivePreviewEnabled(false)}

                    >

                      {isArabic ? 'إخفاء المعاينة' : 'Hide Preview'}

                    </button>

                  </div>

                  {showcaseValues.map((sv) =>

                    renderShowcaseSectionByKey(sv.sectionKey)

                  )}

                </div>

              )}

  

              {superAdminTab === 'call_center_admin' &&

                renderCallCenterManagementPanel()}

  

              {superAdminTab === 'storefront_studio' && (

                <div style={{ display: 'grid', gap: 10, marginTop: 8 }}>

                  <div

                    className="tavila-order-card"

                    style={{ background: '#f0fdf4', borderColor: '#86efac' }}

                  >

                    <strong style={{ color: '#14532d', fontSize: 12.5 }}>

                      <MessageCircle

                        size={13}

                        style={{ verticalAlign: 'middle', color: '#16a34a' }}

                      />{' '}

                      {translate(language, 'contactSettingsTitle')}

                    </strong>

                    <form

                      onSubmit={handleSaveHomepageContactSettings}

                      style={{ display: 'grid', gap: 6, marginTop: 6 }}

                    >

                      <div

                        style={{

                          display: 'grid',

                          gridTemplateColumns: '1fr 1fr',

                          gap: 6

                        }}

                      >

                        <div>

                          <label

                            style={{

                              fontSize: 10.5,

                              fontWeight: 800,

                              color: '#14532d'

                            }}

                          >

                            {translate(language, 'customerServicePhoneLabel')}

                          </label>

                          <input

                            type="tel"

                            className="tavila-input"

                            value={csPhoneDraft}

                            onChange={(e) => setCsPhoneDraft(e.target.value)}

                            placeholder={

                              isArabic

                                ? 'يحدده المدير والإدارة مستقبلاً'

                                : 'Set by Admin & Management'

                            }

                          />

                        </div>

                        <div>

                          <label

                            style={{

                              fontSize: 10.5,

                              fontWeight: 800,

                              color: '#14532d'

                            }}

                          >

                            {translate(language, 'whatsappNumberLabel')}

                          </label>

                          <input

                            type="tel"

                            className="tavila-input"

                            value={waNumberDraft}

                            onChange={(e) => setWaNumberDraft(e.target.value)}

                            placeholder="+201000000000"

                          />

                        </div>

                      </div>

  

                      <div>

                        <label

                          style={{

                            fontSize: 10.5,

                            fontWeight: 800,

                            color: '#14532d'

                          }}

                        >

                          {translate(language, 'whatsappMessageLabel')}

                        </label>

                        <input

                          type="text"

                          className="tavila-input"

                          value={waGreetingDraft}

                          onChange={(e) => setWaGreetingDraft(e.target.value)}

                          placeholder={translate(

                            language,

                            'whatsappDefaultGreeting'

                          )}

                        />

                      </div>

  

                      <div className="tavila-role-row">

                        <button

                          type="button"

                          className={`tavila-role-chip ${

                            showNearbyStoresSection ? 'active' : ''

                          }`}

                          onClick={() => setShowNearbyStoresSection((v) => !v)}

                        >

                          {translate(language, 'nearbyStoresLabel')}:{' '}

                          {showNearbyStoresSection ? 'مفعّل' : 'مخفي'}

                        </button>

                      </div>

  

                      <button type="submit" className="tavila-primary">

                        {translate(language, 'saveContactSettings')}

                      </button>

                    </form>

                  </div>

  

                  <div

                    className="tavila-order-card"

                    style={{ background: '#fff' }}

                  >

                    <strong style={{ color: '#14532d', fontSize: 12.5 }}>

                      <Layers

                        size={13}

                        style={{ verticalAlign: 'middle', color: '#ea580c' }}

                      />{' '}

                      {isArabic

                        ? '1) إدارة قيم الواجهة الرئيسية وترتيب الظهور (قيمة 1 إلى قيمة 6)'

                        : '1) Storefront Showcase Values & Section Ordering'}

                    </strong>

                    <div style={{ display: 'grid', gap: 5, marginTop: 6 }}>

                      {showcaseValues.map((sv, idx) => (

                        <div

                          key={sv.id}

                          style={{

                            display: 'flex',

                            justifyContent: 'space-between',

                            alignItems: 'center',

                            gap: 6,

                            padding: '5px 8px',

                            borderRadius: 8,

                            border: '1px solid #fed7aa',

                            background: sv.visible ? '#fffaf5' : '#f3f4f6'

                          }}

                        >

                          <div>

                            <strong style={{ color: '#ea580c' }}>

                              {isArabic

                                ? `قيمة ${idx + 1}: `

                                : `Value ${idx + 1}: `}

                            </strong>

                            <span>{isArabic ? sv.labelAr : sv.labelEn}</span>

                          </div>

                          <div style={{ display: 'flex', gap: 4 }}>

                            <button

                              type="button"

                              className="tavila-role-chip"

                              onClick={() => moveShowcaseValue(idx, -1)}

                              disabled={idx === 0}

                            >

                              ↑

                            </button>

                            <button

                              type="button"

                              className="tavila-role-chip"

                              onClick={() => moveShowcaseValue(idx, 1)}

                              disabled={idx === showcaseValues.length - 1}

                            >

                              ↓

                            </button>

                            <button

                              type="button"

                              className={`tavila-role-chip ${

                                sv.visible ? 'active' : ''

                              }`}

                              onClick={() =>

                                toggleShowcaseValueVisibility(sv.id)

                              }

                            >

                              {sv.visible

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

                  </div>

  

                  <div

                    className="tavila-order-card"

                    style={{ background: '#fff', border: '1px solid #fdba74' }}

                  >

                    <strong style={{ color: '#14532d', fontSize: 12.5 }}>

                      {isArabic

                        ? 'لوحة التحكم الإدارية الكاملة وشاشة عرض التعديلات (إضافة • تعديل • حذف • إخفاء • ترحيل)'

                        : 'Master Admin Control & Live Changes Preview (Add • Edit • Delete • Hide • Relocate)'}

                    </strong>

  

                    <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>

                      <input

                        type="text"

                        className="tavila-input"

                        value={newQuickItemTitle}

                        onChange={(e) => setNewQuickItemTitle(e.target.value)}

                        placeholder={

                          isArabic

                            ? 'أضف عنصراً أو قسماً أو قيمة جديدة للواجهة...'

                            : 'Add new storefront item, section, or value...'

                        }

                      />

                      <button

                        type="button"

                        className="tavila-primary"

                        style={{ padding: '6px 12px', whiteSpace: 'nowrap' }}

                        onClick={addShowcaseValueItem}

                      >

                        {isArabic ? '+ إضافة' : '+ Add'}

                      </button>

                    </div>

  

                    <input

                      type="text"

                      className="tavila-input"

                      style={{ marginTop: 6 }}

                      value={cmsSearchFilter}

                      onChange={(e) => setCmsSearchFilter(e.target.value)}

                      placeholder={

                        isArabic

                          ? 'بحث داخل عناصر الواجهة والترحيل...'

                          : 'Search storefront items & positions...'

                      }

                    />

  

                    <div style={{ display: 'grid', gap: 6, marginTop: 8 }}>

                      {showcaseValues

                        .map((sv, idx) => ({ sv, idx }))

                        .filter(({ sv }) =>

                          !cmsSearchFilter.trim()

                            ? true

                            : (sv.labelAr + ' ' + sv.labelEn)

                                .toLowerCase()

                                .includes(cmsSearchFilter.trim().toLowerCase())

                        )

                        .map(({ sv, idx }) => (

                          <div

                            key={sv.id}

                            style={{

                              display: 'flex',

                              justifyContent: 'space-between',

                              alignItems: 'center',

                              gap: 6,

                              padding: '6px 8px',

                              borderRadius: 8,

                              border: '1px solid #fed7aa',

                              background: sv.visible ? '#fffaf5' : '#f3f4f6',

                              flexWrap: 'wrap'

                            }}

                          >

                            {editingItemId === sv.id ? (

                              <div style={{ display: 'flex', gap: 4, flex: 1, minWidth: 170 }}>

                                <input

                                  type="text"

                                  className="tavila-input"

                                  value={editingItemTitle}

                                  onChange={(e) => setEditingItemTitle(e.target.value)}

                                />

                                <button

                                  type="button"

                                  className="tavila-role-chip active"

                                  onClick={() => saveShowcaseValueEdit(sv.id)}

                                >

                                  {isArabic ? 'حفظ' : 'Save'}

                                </button>

                                <button

                                  type="button"

                                  className="tavila-role-chip"

                                  onClick={() => {

                                    setEditingItemId(null);

                                    setEditingItemTitle('');

                                  }}

                                >

                                  {isArabic ? 'إلغاء' : 'Cancel'}

                                </button>

                              </div>

                            ) : (

                              <div style={{ flex: 1, minWidth: 140 }}>

                                <strong style={{ color: '#ea580c' }}>#{idx + 1} </strong>

                                <span>{isArabic ? sv.labelAr : sv.labelEn}</span>

                              </div>

                            )}

  

                            <div style={{ display: 'flex', gap: 4, alignItems: 'center', flexWrap: 'wrap' }}>

                              <button

                                type="button"

                                className="tavila-role-chip"

                                onClick={() => moveShowcaseValue(idx, -1)}

                                disabled={idx === 0}

                                title={isArabic ? 'ترحيل لأعلى' : 'Move Up'}

                              >

                                ↑

                              </button>

                              <button

                                type="button"

                                className="tavila-role-chip"

                                onClick={() => moveShowcaseValue(idx, 1)}

                                disabled={idx === showcaseValues.length - 1}

                                title={isArabic ? 'ترحيل لأسفل' : 'Move Down'}

                              >

                                ↓

                              </button>

                              <select

                                className="tavila-input"

                                style={{ width: 'auto', padding: '2px 6px', fontSize: 11 }}

                                value={idx}

                                onChange={(e) =>

                                  relocateItemToIndex(idx, Number(e.target.value))

                                }

                                title={isArabic ? 'ترحيل إلى موضع' : 'Relocate to slot'}

                              >

                                {showcaseValues.map((_, targetIdx) => (

                                  <option key={targetIdx} value={targetIdx}>

                                    {isArabic

                                      ? `ترحيل إلى #${targetIdx + 1}`

                                      : `Move to #${targetIdx + 1}`}

                                  </option>

                                ))}

                              </select>

                              <button

                                type="button"

                                className="tavila-role-chip"

                                onClick={() => {

                                  setEditingItemId(sv.id);

                                  setEditingItemTitle(isArabic ? sv.labelAr : sv.labelEn);

                                }}

                              >

                                {isArabic ? 'تعديل' : 'Edit'}

                              </button>

                              <button

                                type="button"

                                className={`tavila-role-chip ${sv.visible ? 'active' : ''}`}

                                onClick={() => toggleShowcaseValueVisibility(sv.id)}

                              >

                                {sv.visible

                                  ? isArabic

                                    ? 'إخفاء'

                                    : 'Hide'

                                  : isArabic

                                  ? 'إظهار'

                                  : 'Show'}

                              </button>

                              <button

                                type="button"

                                className="tavila-role-chip"

                                style={{ borderColor: '#fca5a5', color: '#b91c1c' }}

                                onClick={() => deleteShowcaseValueItem(sv.id)}

                              >

                                {isArabic ? 'حذف' : 'Delete'}

                              </button>

                            </div>

                          </div>

                        ))}

                    </div>

  

                    <div

                      style={{

                        marginTop: 10,

                        padding: 8,

                        borderRadius: 10,

                        border: '1px dashed #16a34a',

                        background: '#f0fdf4'

                      }}

                    >

                      <strong style={{ color: '#14532d', fontSize: 12 }}>

                        {isArabic

                          ? 'شاشة عرض التعديلات الحية للواجهة:'

                          : 'Live Storefront Changes Preview:'}

                      </strong>

                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6 }}>

                        {showcaseValues

                          .filter((sv) => sv.visible)

                          .map((sv, i) => (

                            <span

                              key={sv.id}

                              style={{

                                background: '#fff',

                                border: '1px solid #86efac',

                                color: '#14532d',

                                borderRadius: 999,

                                padding: '3px 10px',

                                fontSize: 11,

                                fontWeight: 700

                              }}

                            >

                              {i + 1}. {isArabic ? sv.labelAr : sv.labelEn}

                            </span>

                          ))}

                      </div>

                    </div>

                  </div>

  

                  <div

                    className="tavila-order-card"

                    style={{ background: '#fff' }}

                  >

                    <strong style={{ color: '#14532d', fontSize: 12.5 }}>

                      <Megaphone

                        size={13}

                        style={{ verticalAlign: 'middle', color: '#ea580c' }}

                      />{' '}

                      {isArabic

                        ? '2) استوديو الإعلانات والبوسترات والعروض الخاصة والأوكازيون'

                        : '2) Ads, Posters, Special Offers & Okazion Studio'}

                    </strong>

  

                    <form

                      onSubmit={handleAddCampaign}

                      style={{ display: 'grid', gap: 6, marginTop: 6 }}

                    >

                      <div

                        style={{

                          display: 'grid',

                          gridTemplateColumns: '1fr 1fr',

                          gap: 6

                        }}

                      >

                        <select

                          className="tavila-input"

                          value={cmpType}

                          onChange={(e) =>

                            setCmpType(e.target.value as StorefrontCampaignType)

                          }

                        >

                          <option value="ad">

                            {isArabic ? 'إعلان (Ad)' : 'Advertisement'}

                          </option>

                          <option value="poster">

                            {isArabic ? 'بوستر (Poster)' : 'Poster'}

                          </option>

                          <option value="special_offer">

                            {isArabic

                              ? 'عرض خاص (Special Offer)'

                              : 'Special Offer'}

                          </option>

                          <option value="okazion">

                            {isArabic ? 'أوكازيون (Okazion)' : 'Okazion Sale'}

                          </option>

                        </select>

  

                        <select

                          className="tavila-input"

                          value={cmpTargetCategory}

                          onChange={(e) => setCmpTargetCategory(e.target.value)}

                        >

                          {activeCategories.map((cat) => (

                            <option key={cat.name} value={cat.name}>

                              {getDisplayCategoryName(cat.name)}

                            </option>

                          ))}

                        </select>

                      </div>

  

                      <div

                        style={{

                          display: 'grid',

                          gridTemplateColumns: '1fr 1fr',

                          gap: 6

                        }}

                      >

                        <input

                          type="text"

                          required

                          className="tavila-input"

                          value={cmpTitle}

                          onChange={(e) => setCmpTitle(e.target.value)}

                          placeholder={

                            isArabic

                              ? 'عنوان الإعلان أو العرض أو الأوكازيون'

                              : 'Campaign Title'

                          }

                        />

                        <input

                          type="text"

                          className="tavila-input"

                          value={cmpDiscountLabel}

                          onChange={(e) => setCmpDiscountLabel(e.target.value)}

                          placeholder={

                            isArabic

                              ? 'نسبة الخصم (مثال: خصم 25%)'

                              : 'Discount label (e.g. 25% OFF)'

                          }

                        />

                      </div>

  

                      <div

                        style={{

                          display: 'grid',

                          gridTemplateColumns: '1fr 1fr',

                          gap: 6

                        }}

                      >

                        <input

                          type="text"

                          className="tavila-input"

                          value={cmpSubtitle}

                          onChange={(e) => setCmpSubtitle(e.target.value)}

                          placeholder={

                            isArabic

                              ? 'وصف مختصر للبوستر أو العرض'

                              : 'Short description'

                          }

                        />

                        <input

                          type="text"

                          className="tavila-input"

                          value={cmpBadgeText}

                          onChange={(e) => setCmpBadgeText(e.target.value)}

                          placeholder={

                            isArabic

                              ? 'نص الشارة (مثال: عرض خاص / أوكازيون)'

                              : 'Badge text'

                          }

                        />

                      </div>

  

                      <MobileCameraUploader

                        language={language}

                        label={

                          isArabic

                            ? 'رفع أو تصوير بوستر / إعلان'

                            : 'Upload or Capture Banner Image'

                        }

                        folder="campaigns"

                        value={cmpImageUrl}

                        onChange={setCmpImageUrl}

                      />

  

                      <button type="submit" className="tavila-primary">

                        {isArabic

                          ? 'نشر الإعلان / العرض في الواجهة'

                          : 'Publish Campaign to Storefront'}

                      </button>

                    </form>

  

                    {campaigns.map((cmp, idx) => (

                      <div className="tavila-order-card" key={cmp.id}>

                        <div

                          style={{

                            display: 'flex',

                            justifyContent: 'space-between',

                            alignItems: 'center',

                            gap: 6,

                            flexWrap: 'wrap'

                          }}

                        >

                          <div>

                            <span className="tavila-campaign-badge">

                              {cmp.badgeText}

                            </span>{' '}

                            <strong>{cmp.title}</strong>

                            {cmp.discountLabel ? ` (${cmp.discountLabel})` : ''}

                          </div>

                          <div style={{ display: 'flex', gap: 4 }}>

                            <button

                              type="button"

                              className="tavila-role-chip"

                              onClick={() => moveCampaignOrder(idx, -1)}

                              disabled={idx === 0}

                            >

                              ↑

                            </button>

                            <button

                              type="button"

                              className="tavila-role-chip"

                              onClick={() => moveCampaignOrder(idx, 1)}

                              disabled={idx === campaigns.length - 1}

                            >

                              ↓

                            </button>

                            <button

                              type="button"

                              className={`tavila-role-chip ${

                                cmp.active ? 'active' : ''

                              }`}

                              onClick={() =>

                                setCampaigns((prev) =>

                                  prev.map((item) =>

                                    item.id === cmp.id

                                      ? { ...item, active: !item.active }

                                      : item

                                  )

                                )

                              }

                            >

                              {cmp.active

                                ? isArabic

                                  ? 'نشط'

                                  : 'Active'

                                : isArabic

                                ? 'موقوف'

                                : 'Paused'}

                            </button>

                            <button

                              type="button"

                              className="tavila-role-chip"

                              onClick={() =>

                                setCampaigns((prev) =>

                                  prev.filter((item) => item.id !== cmp.id)

                                )

                              }

                            >

                              {isArabic ? 'حذف' : 'Delete'}

                            </button>

                          </div>

                        </div>

                      </div>

                    ))}

                  </div>

  

                  <div

                    className="tavila-order-card"

                    style={{ background: '#fff' }}

                  >

                    <strong style={{ color: '#14532d', fontSize: 12.5 }}>

                      <TrendingUp

                        size={13}

                        style={{ verticalAlign: 'middle', color: '#ea580c' }}

                      />{' '}

                      {isArabic

                        ? '3) إدارة الأقسام والأقسام الفرعية وترتيب العرض والأعلى مبيعاً'

                        : '3) Categories, Subcategories & Best-Selling Order'}

                    </strong>

  

                    <div className="tavila-role-row" style={{ marginTop: 6 }}>

                      <button

                        type="button"

                        className={`tavila-role-chip ${

                          displayLayoutMode === 'priority' ? 'active' : ''

                        }`}

                        onClick={() => setDisplayLayoutMode('priority')}

                      >

                        {isArabic

                          ? 'الترتيب المخصص والصدارة'

                          : 'Custom Priority Order'}

                      </button>

                      <button

                        type="button"

                        className={`tavila-role-chip ${

                          displayLayoutMode === 'best_selling' ? 'active' : ''

                        }`}

                        onClick={() => setDisplayLayoutMode('best_selling')}

                      >

                        {isArabic

                          ? 'الأعلى مبيعاً في السوق'

                          : 'Market Best-Selling'}

                      </button>

                      <button

                        type="button"

                        className={`tavila-role-chip ${

                          displayLayoutMode === 'alphabetical' ? 'active' : ''

                        }`}

                        onClick={() => setDisplayLayoutMode('alphabetical')}

                      >

                        {isArabic ? 'ترتيب أبجدي' : 'Alphabetical'}

                      </button>

                    </div>

  

                    <form

                      onSubmit={handleCreateCategoryByGM}

                      style={{ display: 'grid', gap: 6, marginTop: 6 }}

                    >

                      <div

                        style={{

                          display: 'grid',

                          gridTemplateColumns: '1fr 110px',

                          gap: 6

                        }}

                      >

                        <input

                          type="text"

                          required

                          className="tavila-input"

                          value={gmNewCatName}

                          onChange={(e) => setGmNewCatName(e.target.value)}

                          placeholder={

                            isArabic

                              ? 'اسم القسم الرئيسي الجديد'

                              : 'New Main Category Name'

                          }

                        />

                        <input

                          type="number"

                          className="tavila-input"

                          value={gmNewCatSalesScore}

                          onChange={(e) =>

                            setGmNewCatSalesScore(e.target.value)

                          }

                          placeholder={

                            isArabic ? 'مؤشر المبيعات' : 'Sales Score'

                          }

                        />

                      </div>

                      <MobileCameraUploader

                        language={language}

                        label={

                          isArabic ? 'صورة القسم الجديد' : 'New Category Image'

                        }

                        folder="categories"

                        value={gmNewCatImage}

                        onChange={setGmNewCatImage}

                      />

                      <button type="submit" className="tavila-primary">

                        {isArabic

                          ? 'إنشاء القسم الرئيسي'

                          : 'Create Main Category'}

                      </button>

                    </form>

  

                    <form

                      onSubmit={handleAddSubcategoryByGM}

                      style={{ display: 'grid', gap: 6, marginTop: 8 }}

                    >

                      <div

                        style={{

                          display: 'grid',

                          gridTemplateColumns: '1fr 1fr',

                          gap: 6

                        }}

                      >

                        <select

                          className="tavila-input"

                          value={gmSubParentCat}

                          onChange={(e) => setGmSubParentCat(e.target.value)}

                        >

                          {activeCategories.map((cat) => (

                            <option key={cat.name} value={cat.name}>

                              {getDisplayCategoryName(cat.name)}

                            </option>

                          ))}

                        </select>

                        <input

                          type="text"

                          required

                          className="tavila-input"

                          value={gmNewSubName}

                          onChange={(e) => setGmNewSubName(e.target.value)}

                          placeholder={

                            isArabic

                              ? 'اسم القسم الفرعي الجديد'

                              : 'New Subcategory Name'

                          }

                        />

                      </div>

                      <button type="submit" className="tavila-role-chip active">

                        {isArabic ? 'إضافة قسم فرعي' : 'Add Subcategory'}

                      </button>

                    </form>

  

                    <form

                      onSubmit={handleRenameCategoryByGM}

                      style={{ display: 'grid', gap: 6, marginTop: 8 }}

                    >

                      <div

                        style={{

                          display: 'grid',

                          gridTemplateColumns: '1fr 1fr',

                          gap: 6

                        }}

                      >

                        <select

                          className="tavila-input"

                          value={gmRenameTargetCat}

                          onChange={(e) => setGmRenameTargetCat(e.target.value)}

                        >

                          {activeCategories.map((cat) => (

                            <option key={cat.name} value={cat.name}>

                              {getDisplayCategoryName(cat.name)}

                            </option>

                          ))}

                        </select>

                        <input

                          type="text"

                          required

                          className="tavila-input"

                          value={gmRenameNewLabel}

                          onChange={(e) => setGmRenameNewLabel(e.target.value)}

                          placeholder={

                            isArabic

                              ? 'الاسم المعدل للقسم'

                              : 'Renamed Category Title'

                          }

                        />

                      </div>

                      <button type="submit" className="tavila-role-chip">

                        {isArabic ? 'تعديل اسم القسم' : 'Rename Category'}

                      </button>

                    </form>

  

                    <div style={{ marginTop: 8, display: 'grid', gap: 4 }}>

                      {activeCategories.map((cat, idx) => (

                        <div

                          key={cat.name}

                          style={{

                            display: 'flex',

                            justifyContent: 'space-between',

                            alignItems: 'center',

                            gap: 6,

                            padding: '4px 7px',

                            borderRadius: 7,

                            border: '1px solid #fed7aa',

                            background: '#fffaf5'

                          }}

                        >

                          <span>

                            <strong>#{idx + 1}</strong>{' '}

                            {getDisplayCategoryName(cat.name)} (

                            {cat.subcategories.length}{' '}

                            {isArabic ? 'فرعي' : 'sub'})

                          </span>

                          <div style={{ display: 'flex', gap: 4 }}>

                            <button

                              type="button"

                              className="tavila-role-chip"

                              onClick={() => moveCategoryInOrder(cat.name, -1)}

                              disabled={idx === 0}

                            >

                              ↑

                            </button>

                            <button

                              type="button"

                              className="tavila-role-chip"

                              onClick={() => moveCategoryInOrder(cat.name, 1)}

                              disabled={idx === activeCategories.length - 1}

                            >

                              ↓

                            </button>

                            {cat.name !== 'الماركت' && (

                              <button

                                type="button"

                                className="tavila-role-chip"

                                onClick={() =>

                                  setRemovedCategories((prev) =>

                                    prev.includes(cat.name)

                                      ? prev

                                      : [...prev, cat.name]

                                  )

                                }

                              >

                                {isArabic ? 'إخفاء' : 'Hide'}

                              </button>

                            )}

                          </div>

                        </div>

                      ))}

                    </div>

                  </div>

                </div>

              )}

  

              {superAdminTab === 'products_manager' &&

                renderProductAddEditSection(

                  isArabic

                    ? 'إضافة وتعديل المنتجات والصور والأسعار والأوزان والمخزون بواسطة المدير العام'

                    : 'Add & Edit Products by General Manager'

                )}

  

              {superAdminTab === 'subscribers' && (

                <div>

                  {customerSub.name && (

                    <div className="tavila-order-card">

                      <strong>{isArabic ? 'عميل:' : 'Customer:'}</strong>{' '}

                      {customerSub.name} | {customerSub.phone} |{' '}

                      {customerSub.email} | {customerSub.address}

                    </div>

                  )}

                  {partnerRecords.map((p) => (

                    <div className="tavila-order-card" key={p.id}>

                      <strong>{p.role}:</strong> {p.name} ({p.storeName || '-'})

                      | {p.phone} | {p.address}

                    </div>

                  ))}

                </div>

              )}

  

              {superAdminTab === 'orders' &&

                deliveryOrders.map((ord) => {

                  const adj = orderFinancialAdj[ord.id] || {

                    discount: 0,

                    bonus: 0,

                    settledToTavila: ord.settledToManagement

                  };

                  const netAfterAdj =

                    ord.amount - ord.deliveryFee - adj.discount + adj.bonus;

  

                  return (

                    <div

                      key={ord.id}

                      className={`tavila-order-card ${

                        highlightedOrderIds[ord.id] ? 'highlighted' : ''

                      }`}

                    >

                      <strong>

                        {ord.id} — {ord.customerName}

                      </strong>{' '}

                      ({ord.dateTime})

                      <div>

                        {ord.merchantName} → {ord.courierName} (

                        {ord.deliveryCompanyName})

                      </div>

                      <div>

                        {isArabic ? 'المبلغ:' : 'Amount:'}{' '}

                        <strong>{ord.amount}</strong> |{' '}

                        {isArabic ? 'الشحن:' : 'Fee:'}{' '}

                        <strong>{ord.deliveryFee}</strong> |{' '}

                        {isArabic

                          ? 'الصافي بعد الخصم والمكافأة:'

                          : 'Net:'}{' '}

                        <strong>{netAfterAdj}</strong>

                      </div>

                      <div

                        style={{

                          display: 'flex',

                          gap: 5,

                          marginTop: 5,

                          flexWrap: 'wrap'

                        }}

                      >

                        <input

                          type="number"

                          className="tavila-input"

                          style={{ maxWidth: 110 }}

                          value={adj.discount}

                          onChange={(e) =>

                            setOrderFinancialAdj((prev) => ({

                              ...prev,

                              [ord.id]: {

                                ...adj,

                                discount: Number(e.target.value) || 0

                              }

                            }))

                          }

                          placeholder={isArabic ? 'خصم' : 'Discount'}

                        />

                        <input

                          type="number"

                          className="tavila-input"

                          style={{ maxWidth: 110 }}

                          value={adj.bonus}

                          onChange={(e) =>

                            setOrderFinancialAdj((prev) => ({

                              ...prev,

                              [ord.id]: {

                                ...adj,

                                bonus: Number(e.target.value) || 0

                              }

                            }))

                          }

                          placeholder={isArabic ? 'مكافأة' : 'Bonus'}

                        />

                        <button

                          type="button"

                          className="tavila-role-chip"

                          onClick={() => toggleHighlightOrder(ord.id)}

                        >

                          {isArabic ? 'تظليل' : 'Highlight'}

                        </button>

                        <button

                          type="button"

                          className={`tavila-role-chip ${

                            adj.settledToTavila ? 'active' : ''

                          }`}

                          onClick={() =>

                            setOrderFinancialAdj((prev) => ({

                              ...prev,

                              [ord.id]: {

                                ...adj,

                                settledToTavila: !adj.settledToTavila

                              }

                            }))

                          }

                        >

                          {adj.settledToTavila

                            ? isArabic

                              ? 'تم توريد المبلغ لـ TAVILA'

                              : 'Settled to TAVILA'

                            : isArabic

                            ? 'تأكيد توريد المبلغ لـ TAVILA'

                            : 'Confirm Settlement'}

                        </button>

                      </div>

                    </div>

                  );

                })}

  

              {superAdminTab === 'delivered' &&

                deliveredOrders.map((ord) => (

                  <div className="tavila-order-card" key={ord.id}>

                    <strong>{ord.id}</strong> — {ord.customerName} |{' '}

                    {ord.amount} | {ord.dateTime}

                  </div>

                ))}

  

              {superAdminTab === 'returned' &&

                returnedOrders.map((ord) => (

                  <div className="tavila-order-card" key={ord.id}>

                    <strong>{ord.id}</strong> — {ord.customerName} |{' '}

                    {ord.itemSummary} | {ord.dateTime}

                  </div>

                ))}

  

              {superAdminTab === 'accounts' && (

                <div className="tavila-order-card">

                  <strong>

                    {isArabic

                      ? 'البيانات المالية السرية (خاصة بالمدير العام فقط)'

                      : 'Confidential Financial Channels (General Manager Only)'}

                  </strong>

  

                  <div style={{ marginTop: 6 }}>

                    <button

                      type="button"

                      className="tavila-role-chip"

                      onClick={() => setShowHiddenChannelsForGM((v) => !v)}

                    >

                      {showHiddenChannelsForGM

                        ? isArabic

                          ? 'إخفاء الأرقام السرية'

                          : 'Hide Numbers'

                        : isArabic

                        ? 'إظهار الأرقام السرية للمدير العام'

                        : 'Show Numbers to GM'}

                    </button>

                  </div>

  

                  {showHiddenChannelsForGM && (

                    <div

                      style={{

                        marginTop: 6,

                        color: '#14532d',

                        fontWeight: 700

                      }}

                    >

                      InstaPay: {hiddenInstaPayNumber} | E-Wallet:{' '}

                      {hiddenWalletNumber}

                    </div>

                  )}

  

                  <div style={{ display: 'grid', gap: 5, marginTop: 8 }}>

                    <input

                      type="text"

                      className="tavila-input"

                      value={newInstaPayDraft}

                      onChange={(e) => setNewInstaPayDraft(e.target.value)}

                      placeholder="تعديل رقم إنستا باي السري"

                    />

                    <input

                      type="text"

                      className="tavila-input"

                      value={newWalletDraft}

                      onChange={(e) => setNewWalletDraft(e.target.value)}

                      placeholder="تعديل رقم المحفظة الإلكترونية السري"

                    />

                    <button

                      type="button"

                      className="tavila-role-chip"

                      onClick={() => {

                        setHiddenInstaPayNumber(

                          sanitizeInput(newInstaPayDraft.trim())

                        );

                        setHiddenWalletNumber(

                          sanitizeInput(newWalletDraft.trim())

                        );

                        recordAuditEntry(

                          'تحديث الأرقام المالية السرية بواسطة المدير العام'

                        );

                      }}

                    >

                      {isArabic ? 'حفظ الأرقام السرية' : 'Save Hidden Numbers'}

                    </button>

                  </div>

  

                  <div style={{ display: 'grid', gap: 5, marginTop: 10 }}>

                    <input

                      type="password"

                      className="tavila-input"

                      value={newAdminPinDraft}

                      onChange={(e) => setNewAdminPinDraft(e.target.value)}

                      placeholder={

                        isArabic

                          ? 'الرقم السري الجديد للمدير العام'

                          : 'New GM PIN'

                      }

                    />

                    <label style={{ fontSize: 11 }}>

                      <input

                        type="checkbox"

                        checked={gmailApprovalChecked}

                        onChange={(e) =>

                          setGmailApprovalChecked(e.target.checked)

                        }

                      />{' '}

                      {isArabic

                        ? 'موافقة رسالة جيميل الموثقة لتغيير الرقم السري'

                        : 'Verified Gmail confirmation for PIN change'}

                    </label>

                    <button

                      type="button"

                      className="tavila-role-chip"

                      onClick={() => {

                        if (!gmailApprovalChecked || !newAdminPinDraft.trim()) {

                          return;

                        }

                        setActiveAdminPin(newAdminPinDraft.trim());

                        setNewAdminPinDraft('');

                        setGmailApprovalChecked(false);

                        recordAuditEntry(

                          'تم تغيير الرقم السري للمدير العام بعد موافقة Gmail'

                        );

                      }}

                    >

                      {isArabic ? 'تغيير الرقم السري' : 'Change GM PIN'}

                    </button>

                  </div>

  

                  <div style={{ display: 'grid', gap: 5, marginTop: 10 }}>

                    <strong>

                      {isArabic

                        ? 'كود الاشتراك المجاني وإرساله:'

                        : 'Free Activation Code:'}

                    </strong>

                    <div className="tavila-code-banner">

                      <span>{freeActivationCode}</span>

                      <button

                        type="button"

                        className="tavila-role-chip"

                        onClick={() =>

                          setFreeActivationCode(generateActivationCode())

                        }

                      >

                        {isArabic ? 'توليد كود جديد' : 'New Code'}

                      </button>

                    </div>

                    <div className="tavila-role-row">

                      {(['phone', 'whatsapp', 'gmail'] as const).map((ch) => (

                        <button

                          key={ch}

                          type="button"

                          className={`tavila-role-chip ${

                            codeDeliveryChannel === ch ? 'active' : ''

                          }`}

                          onClick={() => setCodeDeliveryChannel(ch)}

                        >

                          {ch}

                        </button>

                      ))}

                    </div>

                    <input

                      type="text"

                      className="tavila-input"

                      value={codeDeliveryTarget}

                      onChange={(e) => setCodeDeliveryTarget(e.target.value)}

                      placeholder={

                        isArabic

                          ? 'رقم التليفون أو الواتساب أو الجيميل'

                          : 'Phone, WhatsApp, or Gmail'

                      }

                    />

                    <button

                      type="button"

                      className="tavila-role-chip"

                      onClick={() => {

                        if (!codeDeliveryTarget.trim()) return;

                        recordAuditEntry(

                          `إرسال كود التفعيل المجاني (${freeActivationCode}) عبر ${codeDeliveryChannel} إلى ${codeDeliveryTarget}`

                        );

                      }}

                    >

                      {isArabic ? 'إرسال الكود' : 'Send Code'}

                    </button>

                  </div>

  

                  <div style={{ marginTop: 10 }}>

                    <strong>

                      {isArabic

                        ? 'سجل الأمان والإجراءات:'

                        : 'Security Audit Log:'}

                    </strong>

                    {securityAlertsLog.map((item, idx) => (

                      <div

                        key={idx}

                        style={{ fontSize: 10.5, color: '#333', marginTop: 2 }}

                      >

                        • {item}

                      </div>

                    ))}

                  </div>

                </div>

              )}

  

              {superAdminTab === 'ledger' && (

                <div className="tavila-order-card">

                  <div>

                    {isArabic ? 'إجمالي المبيعات:' : 'Total Sales:'}{' '}

                    <strong>{formatMoney(language, totalSalesAmount)}</strong>

                  </div>

                  <div>

                    {isArabic ? 'إجمالي رسوم التوصيل:' : 'Total Delivery Fees:'}{' '}

                    <strong>{formatMoney(language, totalDeliveryFees)}</strong>

                  </div>

                  <div>

                    {isArabic

                      ? 'صافي المستحق لـ TAVILA:'

                      : 'Net Payable to TAVILA:'}{' '}

                    <strong>

                      {formatMoney(

                        language,

                        totalSalesAmount - totalDeliveryFees

                      )}

                    </strong>

                  </div>

                </div>

              )}

  

              {superAdminTab === 'pnl' && (

                <div className="tavila-order-card">

                  <input

                    type="text"

                    className="tavila-input"

                    value={pnlPeriodLabel}

                    onChange={(e) => setPnlPeriodLabel(e.target.value)}

                  />

                  <div

                    style={{

                      display: 'grid',

                      gridTemplateColumns: '1fr 1fr',

                      gap: 6,

                      marginTop: 6

                    }}

                  >

                    <input

                      type="number"

                      className="tavila-input"

                      value={pnlRevenues}

                      onChange={(e) =>

                        setPnlRevenues(Number(e.target.value) || 0)

                      }

                    />

                    <input

                      type="number"

                      className="tavila-input"

                      value={pnlExpenses}

                      onChange={(e) =>

                        setPnlExpenses(Number(e.target.value) || 0)

                      }

                    />

                  </div>

                  <div style={{ marginTop: 6 }}>

                    {pnlPeriodLabel} —{' '}

                    <strong>

                      {pnlRevenues - pnlExpenses >= 0

                        ? `${

                            isArabic ? 'صافي ربح:' : 'Net Profit:'

                          } ${formatMoney(language, pnlRevenues - pnlExpenses)}`

                        : `${

                            isArabic ? 'صافي خسارة:' : 'Net Loss:'

                          } ${formatMoney(

                            language,

                            Math.abs(pnlRevenues - pnlExpenses)

                          )}`}

                    </strong>

                  </div>

                </div>

              )}

            </>

          )}

        </section>

      )}

  

      {activeRoleWorkspace === 'management' && (

        <section className="tavila-workspace-box">

          <div className="tavila-section-head">

            <div>

              <h2>

                {isArabic

                  ? 'صفحة الإدارة والمتابعة اليومية'

                  : 'Management & Daily Tracking'}

              </h2>

              <p>

                {isArabic

                  ? `متابعة اليوم: ${todayDateString} | السكرتارية والحسابات والتنبيهات`

                  : `Today: ${todayDateString}`}

              </p>

            </div>

            <div style={{ display: 'flex', gap: 5 }}>

              <button

                type="button"

                className="tavila-view-all"

                onClick={handleLogoutRole}

              >

                {isArabic ? 'تسجيل خروج' : 'Logout'}

              </button>

              <button

                type="button"

                className="tavila-view-all"

                onClick={() => setActiveRoleWorkspace(null)}

              >

                {translate(language, 'close')} <X size={13} />

              </button>

            </div>

          </div>

  

          <div className="tavila-role-row">

            <button

              type="button"

              className={`tavila-role-chip ${

                merchantOrderNotificationsActive ? 'active' : ''

              }`}

              onClick={() => setMerchantOrderNotificationsActive((v) => !v)}

            >

              {isArabic ? 'تنبيه التاجر بالطلب:' : 'Merchant Alert:'}{' '}

              {merchantOrderNotificationsActive ? 'ON' : 'OFF'}

            </button>

            <button

              type="button"

              className={`tavila-role-chip ${

                courierOrderNotificationsActive ? 'active' : ''

              }`}

              onClick={() => setCourierOrderNotificationsActive((v) => !v)}

            >

              {isArabic ? 'تنبيه المندوب بالطلب:' : 'Courier Alert:'}{' '}

              {courierOrderNotificationsActive ? 'ON' : 'OFF'}

            </button>

          </div>

  

          <div className="tavila-order-card">

            <strong>

              {isArabic

                ? 'متابعة المناديب والتجار والعملاء:'

                : 'Tracking:'}

            </strong>

            {deliveryOrders.map((ord) => (

              <div key={ord.id} style={{ marginTop: 4 }}>

                {ord.id} | {ord.customerName} | {ord.merchantName} |{' '}

                {ord.courierName} | <strong>{ord.stage}</strong>

              </div>

            ))}

          </div>

  

          {renderCallCenterManagementPanel()}

  

          {renderProductAddEditSection(

            isArabic

              ? 'إضافة وتعديل المنتجات والأسعار والأوزان والمخزون بواسطة الإدارة'

              : 'Add & Edit Products by Management'

          )}

        </section>

      )}

  

      {activeRoleWorkspace === 'merchant' && (

        <section className="tavila-workspace-box">

          <div className="tavila-section-head">

            <div>

              <h2>{isArabic ? 'صفحة التاجر' : 'Merchant Workspace'}</h2>

              <p>

                {isArabic

                  ? 'بيانات التاجر، المخزون، المنتجات، والمبيعات اليومية'

                  : 'Merchant profile, stock & sales'}

              </p>

            </div>

            <div style={{ display: 'flex', gap: 5 }}>

              <button

                type="button"

                className="tavila-view-all"

                onClick={handleLogoutRole}

              >

                {isArabic ? 'تسجيل خروج' : 'Logout'}

              </button>

              <button

                type="button"

                className="tavila-view-all"

                onClick={() => setActiveRoleWorkspace(null)}

              >

                {translate(language, 'close')} <X size={13} />

              </button>

            </div>

          </div>

  

          <div className="tavila-order-card">

            <strong>

              {isArabic ? 'تنبيهات الطلبات للتاجر:' : 'Merchant Order Alerts:'}

            </strong>{' '}

            {deliveryOrders

              .map((o) => `${o.id} (${o.itemSummary})`)

              .join(' • ')}

          </div>

  

          {renderProductAddEditSection(

            isArabic

              ? 'إضافة وتعديل منتجات التاجر (الاسم - السعر - الوزن/الحجم - التفاصيل - العدد في المخزن)'

              : 'Add & Edit Merchant Products'

          )}

  

          {merchantDrafts.map((draft) => (

            <div className="tavila-order-card" key={`sale-${draft.id}`}>

              <div>

                <strong>

                  {isArabic ? 'سجل مبيعات المنتج:' : 'Product Sales Log:'}

                </strong>{' '}

                {draft.name} ({draft.weightOrVolume || '-'}) |{' '}

                {isArabic ? 'رقم البيع:' : 'Sale ID:'} {draft.soldLog.saleId} |{' '}

                {isArabic ? 'المندوب:' : 'Courier:'} {draft.soldLog.courierName}{' '}

                | {isArabic ? 'الوقت:' : 'Time:'} {draft.soldLog.dateTime} |{' '}

                {isArabic ? 'القيمة:' : 'Value:'} {draft.soldLog.value}

              </div>

            </div>

          ))}

        </section>

      )}

  

      {activeRoleWorkspace === 'courier' && (

        <section className="tavila-workspace-box">

          <div className="tavila-section-head">

            <div>

              <h2>{isArabic ? 'صفحة المندوب' : 'Courier Workspace'}</h2>

              <p>

                {isArabic

                  ? 'مراحل التوصيل، عنوان العميل ومكان التاجر، وحساب اليومية'

                  : 'Delivery stages & daily earnings'}

              </p>

            </div>

            <div style={{ display: 'flex', gap: 5 }}>

              <button

                type="button"

                className="tavila-view-all"

                onClick={handleLogoutRole}

              >

                {isArabic ? 'تسجيل خروج' : 'Logout'}

              </button>

              <button

                type="button"

                className="tavila-view-all"

                onClick={() => setActiveRoleWorkspace(null)}

              >

                {translate(language, 'close')} <X size={13} />

              </button>

            </div>

          </div>

  

          <div className="tavila-order-card">

            <strong>

              {isArabic

                ? `يومية المندوب (${todayDateString}): `

                : `Courier Daily Summary (${todayDateString}): `}

            </strong>

            {formatMoney(

              language,

              deliveryOrders

                .filter(

                  (o) => o.courierName === selectedCourierName && !o.returned

                )

                .reduce((s, o) => s + o.deliveryFee, 0)

            )}

          </div>

  

          {deliveryOrders.map((ord) => (

            <div className="tavila-order-card" key={ord.id}>

              <strong>

                {ord.id} — {ord.customerName}

              </strong>

              <div>

                {isArabic ? 'عنوان التاجر:' : 'Merchant Location:'}{' '}

                {ord.merchantName} ({ord.merchantLocation})

              </div>

              <div>

                {isArabic ? 'قيمة الأوردر:' : 'Order Amount:'} {ord.amount} |{' '}

                {isArabic ? 'رسوم التوصيل:' : 'Fee:'} {ord.deliveryFee} |{' '}

                {isArabic ? 'صافي التوريد:' : 'Net to Management:'}{' '}

                <strong>{ord.amount - ord.deliveryFee}</strong>

              </div>

              <div className="tavila-role-row" style={{ marginTop: 5 }}>

                {(

                  [

                    ['approved_with_merchant', 'تمت الموافقة مع التاجر'],

                    ['heading_to_merchant', 'متوجه للتاجر'],

                    ['picked_up_from_merchant', 'تم الاستلام من التاجر'],

                    ['on_the_way', 'في الطريق للعميل'],

                    ['delivered_to_customer', 'تم التسليم للعميل'],

                    ['cash_collected', 'تحصيل قيمة الأوردر'],

                    [

                      'settled_to_management_net_fee',

                      'تسليم للإدارة مخصوم التوصيل'

                    ]

                  ] as Array<[OrderStage, string]>

                ).map(([st, label]) => (

                  <button

                    key={st}

                    type="button"

                    className={`tavila-role-chip ${

                      ord.stage === st ? 'active' : ''

                    }`}

                    onClick={() => updateOrderStage(ord.id, st)}

                  >

                    {label}

                  </button>

                ))}

              </div>

            </div>

          ))}

        </section>

      )}

  

      {activeRoleWorkspace === 'delivery_company' && (

        <section className="tavila-workspace-box">

          <div className="tavila-section-head">

            <div>

              <h2>

                {isArabic

                  ? 'صفحة شركة التوصيل'

                  : 'Delivery Company Workspace'}

              </h2>

              <p>

                {isArabic

                  ? 'بيانات الشركة والمناديب، حالة الشحن، والحساب الختامي'

                  : 'Company couriers, shipping & settlement'}

              </p>

            </div>

            <div style={{ display: 'flex', gap: 5 }}>

              <button

                type="button"

                className="tavila-view-all"

                onClick={handleLogoutRole}

              >

                {isArabic ? 'تسجيل خروج' : 'Logout'}

              </button>

              <button

                type="button"

                className="tavila-view-all"

                onClick={() => setActiveRoleWorkspace(null)}

              >

                {translate(language, 'close')} <X size={13} />

              </button>

            </div>

          </div>

  

          <div className="tavila-order-card">

            <div

              style={{

                display: 'grid',

                gridTemplateColumns: '1fr 1fr',

                gap: 6

              }}

            >

              <input

                type="text"

                className="tavila-input"

                value={selectedDeliveryCompanyName}

                onChange={(e) => setSelectedDeliveryCompanyName(e.target.value)}

                placeholder={isArabic ? 'اسم شركة التوصيل' : 'Company name'}

              />

              <input

                type="text"

                className="tavila-input"

                value={selectedCourierName}

                onChange={(e) => setSelectedCourierName(e.target.value)}

                placeholder={

                  isArabic ? 'المندوب التابع للشركة' : 'Assigned courier'

                }

              />

            </div>

            <div style={{ marginTop: 6 }}>

              {isArabic

                ? 'حساب الشركة الختامي (رسوم التوصيل):'

                : 'Company Delivery Fees:'}{' '}

              <strong>

                {formatMoney(

                  language,

                  deliveryOrders

                    .filter(

                      (o) =>

                        o.deliveryCompanyName === selectedDeliveryCompanyName

                    )

                    .reduce((s, o) => s + o.deliveryFee, 0)

                )}

              </strong>

            </div>

          </div>

  

          {deliveryOrders.map((ord) => (

            <div className="tavila-order-card" key={ord.id}>

              <strong>

                {ord.id} — {ord.courierName}

              </strong>{' '}

              | {ord.stage} | {isArabic ? 'المبلغ:' : 'Amount:'} {ord.amount}{' '}

              | {isArabic ? 'الشحن:' : 'Fee:'} {ord.deliveryFee}

            </div>

          ))}

        </section>

      )}

  

      {showStorefrontHomeBlocks && (

        <>

          {activeCampaigns.length > 0 && (

            <div

              className="tavila-campaigns-strip"

              aria-label="Special Offers and Campaigns"

            >

              {activeCampaigns.map((cmp) => (

                <button

                  key={cmp.id}

                  type="button"

                  className="tavila-campaign-card"

                  onClick={() => openCategory(cmp.targetCategory)}

                  style={{ cursor: 'pointer' }}

                >

                  <img

                    src={resolveSafeImage(cmp.imageUrl, LOGO_IMAGE)}

                    alt={cmp.title}

                    loading="lazy"

                    onError={(e) => {

                      e.currentTarget.src = LOGO_IMAGE;

                    }}

                  />

                  <div style={{ minWidth: 0, flex: 1 }}>

                    <div>

                      <span className="tavila-campaign-badge">

                        <Tag size={10} /> {cmp.badgeText}

                      </span>

                      {cmp.discountLabel && (

                        <span className="tavila-campaign-discount">

                          {cmp.discountLabel}

                        </span>

                      )}

                    </div>

                    <strong

                      style={{

                        display: 'block',

                        color: '#14532d',

                        fontSize: 12.5,

                        marginTop: 4,

                        lineHeight: 1.25

                      }}

                    >

                      {cmp.title}

                    </strong>

                    <span

                      style={{

                        display: 'block',

                        color: '#666',

                        fontSize: 10.5,

                        marginTop: 2,

                        lineHeight: 1.3

                      }}

                    >

                      {cmp.subtitle}

                    </span>

                  </div>

                </button>

              ))}

            </div>

          )}

  

          {showcaseValues.map((sv) => renderShowcaseSectionByKey(sv.sectionKey))}

        </>

      )}

  

      {showCart && (

        <section

          ref={cartSectionRef}

          className="tavila-cart-section"

          aria-live="polite"

        >

          <div className="tavila-section-head">

            <h2>{translate(language, 'cartTitle')}</h2>

            <button

              type="button"

              className="tavila-view-all"

              onClick={() => setShowCart(false)}

            >

              {translate(language, 'close')} <X size={13} />

            </button>

          </div>

          {cartItems.length === 0 ? (

            <p style={{ color: '#666', fontSize: 11.5 }}>

              {translate(language, 'emptyCart')}

            </p>

          ) : (

            <>

              {cartItems.map((item) => (

                <div className="tavila-cart-line" key={item.id}>

                  <div>

                    <strong style={{ fontSize: 12 }}>{item.name}</strong>

                    <span

                      style={{

                        display: 'block',

                        fontSize: 10.5,

                        color: '#666'

                      }}

                    >

                      {item.price === null

                        ? translate(language, 'priceOnRequest')

                        : formatMoney(language, item.price)}

                    </span>

                  </div>

                  <div className="tavila-quantity">

                    <button

                      type="button"

                      onClick={() => changeQuantity(item.id, -1)}

                      aria-label={translate(language, 'decreaseQuantity')}

                    >

                      <Minus size={12} />

                    </button>

                    <strong>{cart[item.id]}</strong>

                    <button

                      type="button"

                      onClick={() => changeQuantity(item.id, 1)}

                      aria-label={translate(language, 'increaseQuantity')}

                    >

                      <Plus size={12} />

                    </button>

                    <button

                      type="button"

                      onClick={() => removeFromCart(item.id)}

                      aria-label={translate(language, 'removeProduct')}

                    >

                      <Trash2 size={12} />

                    </button>

                  </div>

                </div>

              ))}

              <p style={{ color: '#14532d', fontSize: 12.5 }}>

                {translate(language, 'knownPriceTotal')}{' '}

                <strong>{formatMoney(language, knownTotal)}</strong>

              </p>

              {!isCartMinimumMet && (

                <p style={{ color: '#b91c1c', fontSize: 11, fontWeight: 700 }}>

                  {isArabic

                    ? `الحد الأدنى لقيمة السلة وتفعيل الأوردر ${MIN_ORDER_TOTAL} جنيه.`

                    : `Minimum order total required is ${MIN_ORDER_TOTAL}.`}

                </p>

              )}

              {cartWarning && (

                <p style={{ color: '#b91c1c', fontSize: 11, fontWeight: 700 }}>

                  {cartWarning}

                </p>

              )}

              {pendingPriceCount > 0 && (

                <p style={{ color: '#f97316', fontSize: 11 }}>

                  {translate(language, 'pendingPriceNotice').replace(

                    '{count}',

                    String(pendingPriceCount)

                  )}

                </p>

              )}

              <button

                type="button"

                className="tavila-primary"

                disabled={!isCartMinimumMet}

                onClick={goToCheckout}

              >

                {translate(language, 'proceedToCheckout')}

              </button>

            </>

          )}

        </section>

      )}

  

      {showStorefrontCatalogSection && (

        <>

          {currentPath === '/products' ? (

            <section className="tavila-section">

              <div className="tavila-section-head">

                <div>

                  <h2>

                    {isArabic

                      ? `كل منتجات TAVILA (${BRAND_SLOGAN_AR})`

                      : `All TAVILA Products (${BRAND_SLOGAN_EN})`}

                  </h2>

                  <p>

                    {isArabic

                      ? 'ابحث وتصفح جميع المنتجات المتاحة عبر TAVILA إليك مباشرة'

                      : 'Search and browse all products directly via TAVILA'}

                  </p>

                </div>

                <button

                  type="button"

                  className="tavila-view-all"

                  onClick={goToHome}

                >

                  {translate(language, 'home')}

                </button>

              </div>

              <input

                type="search"

                className="tavila-input"

                value={search}

                onChange={(event) => setSearch(event.target.value)}

                placeholder={translate(language, 'searchAllProducts')}

                style={{ marginBottom: 8 }}

              />

              {filteredProducts.length === 0 ? (

                <p style={{ color: '#666', fontSize: 11.5 }}>

                  {translate(language, 'noMatchingProducts')}

                </p>

              ) : (

                <div className="tavila-product-grid">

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

          ) : selectedCategory ? (

            <section className="tavila-category-panel">

              <div className="tavila-section-head">

                <div>

                  <h2>{getDisplayCategoryName(selectedCategory)}</h2>

                  <p>{translate(language, 'chooseSubcategory')}</p>

                </div>

                <button

                  type="button"

                  className="tavila-view-all"

                  onClick={closeCategory}

                >

                  <ArrowLeft size={13} /> {translate(language, 'back')}

                </button>

              </div>

  

              <div className="tavila-role-row">

                <button

                  type="button"

                  className={`tavila-role-chip ${

                    selectedSubcategory === null ? 'active' : ''

                  }`}

                  onClick={() => setSelectedSubcategory(null)}

                >

                  {translate(language, 'allCategoryProducts')}

                </button>

                {availableSubcategories.map((subcategoryName) => (

                  <button

                    type="button"

                    key={subcategoryName}

                    className={`tavila-role-chip ${

                      selectedSubcategory === subcategoryName ? 'active' : ''

                    }`}

                    onClick={() => setSelectedSubcategory(subcategoryName)}

                  >

                    {subcategoryName}

                  </button>

                ))}

              </div>

  

              <input

                type="search"

                className="tavila-input"

                value={search}

                onChange={(event) => setSearch(event.target.value)}

                placeholder={`${

                  isArabic ? 'ابحث داخل' : 'Search inside'

                } ${getDisplayCategoryName(selectedCategory)}`}

                style={{ marginTop: 6 }}

              />

  

              {filteredProducts.length === 0 ? (

                <p style={{ color: '#666', fontSize: 11.5, marginTop: 8 }}>

                  {translate(language, 'noMatchingProducts')}

                </p>

              ) : (

                <div className="tavila-product-grid" style={{ marginTop: 8 }}>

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

          ) : (

            <>

              <section className="tavila-search-box">

                <h2>{translate(language, 'searchTitle')}</h2>

                <GlobalProductSearch

                  products={products}

                  language={language}

                  onSelectProduct={selectProductFromSearch}

                />

              </section>

  

              <div className="tavila-top-cta-wrap">

                <button

                  type="button"

                  className="tavila-primary tavila-top-cta-btn"

                  onClick={goToProducts}

                >

                  {translate(language, 'startShopping')} —{' '}

                  {isArabic ? BRAND_SLOGAN_AR : BRAND_SLOGAN_EN}

                </button>

              </div>

  

              <section className="tavila-benefits">

                <div>

                  <Truck size={15} style={{ color: '#f97316' }} />

                  <strong>{translate(language, 'easyDelivery')}</strong>

                  <p>{translate(language, 'toYourAddress')}</p>

                </div>

                <div>

                  <ShieldCheck size={15} style={{ color: '#f97316' }} />

                  <strong>{translate(language, 'shopWithConfidence')}</strong>

                  <p>{translate(language, 'safeExperience')}</p>

                </div>

  

                {parsedCustomerServicePhone.isValid ? (

                  <a href={parsedCustomerServicePhone.telHref}>

                    <PhoneCall size={15} style={{ color: '#f97316' }} />

                    <strong>{translate(language, 'customerService')}</strong>

                    <p>{customerServicePhone}</p>

                  </a>

                ) : (

                  <button

                    type="button"

                    onClick={handleCustomerCallButtonClick}

                    style={{

                      border: '1px solid var(--tavila-border)',

                      borderRadius: 11,

                      background: '#fff',

                      color: 'var(--tavila-green)',

                      padding: '7px 5px',

                      display: 'flex',

                      flexDirection: 'column',

                      alignItems: 'center',

                      justifyContent: 'center',

                      cursor: 'pointer',

                      fontSize: 9.5

                    }}

                  >

                    <Headset size={15} style={{ color: '#f97316' }} />

                    <strong>{translate(language, 'customerService')}</strong>

                    <p style={{ color: '#888', margin: '2px 0 0' }}>

                      {isArabic ? 'يحدده المدير والإدارة' : 'Set by Admin'}

                    </p>

                  </button>

                )}

  

                {parsedWhatsappSupport.isValid ? (

                  <a

                    href={parsedWhatsappSupport.buildWhatsAppHref(

                      whatsappWelcomeMessage

                    )}

                    target="_blank"

                    rel="noopener noreferrer"

                    className="tavila-whatsapp-tile"

                    onClick={() =>

                      appendCallCenterLog({

                        actorName: customerSub.name || 'عميل / زائر',

                        actorRole: 'customer_whatsapp',

                        orderId: '-',

                        actionType: 'تواصل عبر واتساب خدمة العملاء',

                        actionResult: 'فتح محادثة واتساب',

                        notes: whatsappSupportNumber

                      })

                    }

                  >

                    <MessageCircle size={15} style={{ color: '#16a34a' }} />

                    <strong>{translate(language, 'whatsappService')}</strong>

                    <p style={{ color: '#15803d', margin: '2px 0 0' }}>

                      {whatsappSupportNumber}

                    </p>

                  </a>

                ) : (

                  <button

                    type="button"

                    className="tavila-whatsapp-tile"

                    onClick={handleCustomerCallButtonClick}

                    style={{

                      border: '1px solid #86efac',

                      borderRadius: 11,

                      padding: '7px 5px',

                      display: 'flex',

                      flexDirection: 'column',

                      alignItems: 'center',

                      justifyContent: 'center',

                      cursor: 'pointer',

                      fontSize: 9.5,

                      background: '#fff'

                    }}

                  >

                    <MessageCircle size={15} style={{ color: '#16a34a' }} />

                    <strong>{translate(language, 'whatsappService')}</strong>

                    <p style={{ color: '#15803d', margin: '2px 0 0' }}>

                      {isArabic ? 'يحدده المدير والإدارة' : 'Set by Admin'}

                    </p>

                  </button>

                )}

              </section>

            </>

          )}

        </>

      )}

  

      {selectedProduct && (

        <div

          className="tavila-panel-backdrop"

          role="dialog"

          aria-modal="true"

          onClick={closeProductDetails}

        >

          <div className="tavila-panel" onClick={(e) => e.stopPropagation()}>

            <div className="tavila-section-head">

              <h2>{selectedProduct.name}</h2>

              <button

                type="button"

                className="tavila-view-all"

                onClick={closeProductDetails}

              >

                {translate(language, 'close')} <X size={13} />

              </button>

            </div>

            <img

              src={resolveSafeImage(

                selectedProduct.image || categoryImages[selectedProduct.category],

                LOGO_IMAGE

              )}

              alt={selectedProduct.name}

              loading="lazy"

              onError={(e) => {

                e.currentTarget.src = resolveSafeImage(

                  categoryImages[selectedProduct.category],

                  LOGO_IMAGE

                );

              }}

              style={{

                width: '100%',

                maxHeight: 220,

                objectFit: 'contain',

                borderRadius: 12,

                border: '1px solid #fed7aa',

                background: '#fafafa',

                marginBottom: 8

              }}

            />

            <div style={{ textAlign: 'start', fontSize: 12, display: 'grid', gap: 4 }}>

              <div>

                <strong>{isArabic ? 'القسم:' : 'Category:'}</strong>{' '}

                {getDisplayCategoryName(selectedProduct.category)} /{' '}

                {selectedProduct.subcategory}

              </div>

              {selectedProduct.brand && (

                <div>

                  <strong>{isArabic ? 'العلامة:' : 'Brand:'}</strong>{' '}

                  {selectedProduct.brand}

                </div>

              )}

              {selectedProduct.packSize && (

                <div>

                  <strong>{isArabic ? 'العبوة / الحجم:' : 'Pack / Size:'}</strong>{' '}

                  {selectedProduct.packSize}

                </div>

              )}

              {selectedProduct.description && (

                <div>

                  <strong>{isArabic ? 'التفاصيل:' : 'Details:'}</strong>{' '}

                  {selectedProduct.description}

                </div>

              )}

              <div

                style={{

                  fontSize: 14,

                  fontWeight: 900,

                  color: '#ea580c',

                  marginTop: 4

                }}

              >

                {selectedProduct.price === null

                  ? translate(language, 'priceOnRequest')

                  : formatMoney(language, selectedProduct.price)}

              </div>

            </div>

            <div style={{ marginTop: 10, display: 'flex', gap: 8 }}>

              <button

                type="button"

                className="tavila-primary"

                style={{ flex: 1 }}

                disabled={!canAddToCart(selectedProduct)}

                onClick={() => {

                  addToCart(selectedProduct.id);

                  closeProductDetails();

                }}

              >

                <Plus size={13} />{' '}

                {isArabic ? 'أضف إلى السلة' : 'Add to Cart'}

              </button>

            </div>

          </div>

        </div>

      )}

  

      {bottomPanel && (

        <div

          className="tavila-panel-backdrop"

          role="dialog"

          aria-modal="true"

          onClick={() => setBottomPanel(null)}

        >

          <div className="tavila-panel" onClick={(e) => e.stopPropagation()}>

            <div className="tavila-section-head">

              <h2>

                {bottomPanel === 'account'

                  ? translate(language, 'myAccount')

                  : bottomPanel === 'payment'

                  ? translate(language, 'paymentMethods')

                  : bottomPanel === 'call_center_login'

                  ? isArabic

                    ? 'دخول موظفي خدمة العملاء / الكول سنتر'

                    : 'Call Center Staff Login'

                  : isArabic

                  ? 'انضم كشريك في TAVILA'

                  : 'Join TAVILA as a Partner'}

              </h2>

              <button

                type="button"

                className="tavila-view-all"

                onClick={() => setBottomPanel(null)}

              >

                {translate(language, 'close')} <X size={13} />

              </button>

            </div>

  

            {panelFeedback && (

              <div

                className="tavila-order-card"

                style={{ background: '#fff7ed', marginBottom: 8 }}

              >

                {panelFeedback}

              </div>

            )}

  

            {bottomPanel === 'account' && (

              <>

                {customerConfirmedWelcome && !isAuthorizedOwner ? (

                  <div className="tavila-welcome-card">

                    <strong style={{ color: '#14532d', fontSize: 13.5 }}>

                      {isArabic

                        ? `أهلاً بك يا ${customerSub.name || 'عميلنا العزيز'}`

                        : `Welcome, ${customerSub.name || 'Valued Customer'}`}

                    </strong>

                    <input

                      type="search"

                      className="tavila-input"

                      value={welcomeSearchQuery}

                      onChange={(e) => setWelcomeSearchQuery(e.target.value)}

                      placeholder={translate(language, 'searchAllProducts')}

                    />

                    <div

                      style={{

                        display: 'flex',

                        gap: 6,

                        justifyContent: 'center',

                        flexWrap: 'wrap'

                      }}

                    >

                      <button

                        type="button"

                        className="tavila-primary"

                        onClick={() => {

                          setSearch(welcomeSearchQuery);

                          setBottomPanel(null);

                          setCustomerConfirmedWelcome(false);

                          goToProducts();

                        }}

                      >

                        {isArabic ? 'ابدأ التسوق' : 'Start Shopping'}

                      </button>

                      <button

                        type="button"

                        className="tavila-role-chip"

                        onClick={() => setCustomerConfirmedWelcome(false)}

                      >

                        {isArabic ? 'تعديل البيانات' : 'Edit Profile'}

                      </button>

                    </div>

                  </div>

                ) : (

                  <form

                    onSubmit={handleCustomerSubscribe}

                    style={{ display: 'grid', gap: 6 }}

                  >

                    <input

                      type="text"

                      required

                      className="tavila-input"

                      value={customerSub.name}

                      onChange={(e) =>

                        setCustomerSub((prev) => ({

                          ...prev,

                          name: e.target.value

                        }))

                      }

                      placeholder={isArabic ? 'الاسم الكامل' : 'Full Name'}

                    />

                    <input

                      type="email"

                      required

                      className="tavila-input"

                      value={customerSub.email}

                      onChange={(e) =>

                        setCustomerSub((prev) => ({

                          ...prev,

                          email: e.target.value

                        }))

                      }

                      placeholder={

                        isArabic ? 'البريد الإلكتروني' : 'Email Address'

                      }

                    />

                    <input

                      type="password"

                      className="tavila-input"

                      value={customerSub.password}

                      onChange={(e) =>

                        setCustomerSub((prev) => ({

                          ...prev,

                          password: e.target.value

                        }))

                      }

                      placeholder={isArabic ? 'كلمة المرور' : 'Password'}

                    />

                    <input

                      type="tel"

                      required

                      className="tavila-input"

                      value={customerSub.phone}

                      onChange={(e) =>

                        setCustomerSub((prev) => ({

                          ...prev,

                          phone: e.target.value

                        }))

                      }

                      placeholder={isArabic ? 'رقم الهاتف' : 'Phone Number'}

                    />

                    <input

                      type="text"

                      required

                      className="tavila-input"

                      value={customerSub.address}

                      onChange={(e) =>

                        setCustomerSub((prev) => ({

                          ...prev,

                          address: e.target.value

                        }))

                      }

                      placeholder={

                        isArabic

                          ? 'العنوان بالتفصيل'

                          : 'Detailed Delivery Address'

                      }

                    />

  

                    <div className="tavila-code-banner">

                      <span>

                        {isArabic ? 'كود التفعيل:' : 'Activation Code:'}{' '}

                        <strong>{customerSub.activationCode}</strong>

                      </span>

                      <button

                        type="button"

                        className="tavila-role-chip"

                        onClick={() =>

                          setCustomerSub((prev) => ({

                            ...prev,

                            activationCode: generateActivationCode()

                          }))

                        }

                      >

                        {isArabic ? 'توليد كود' : 'Generate'}

                      </button>

                    </div>

  

                    <input

                      type="text"

                      className="tavila-input"

                      value={customerCodeInput}

                      onChange={(e) => setCustomerCodeInput(e.target.value)}

                      placeholder={

                        isArabic

                          ? 'أدخل كود التفعيل (اختياري أو مطابق)'

                          : 'Enter activation code'

                      }

                    />

  

                    <button type="submit" className="tavila-primary">

                      {isArabic ? 'تسجيل الدخول' : 'Sign In'}

                    </button>

                  </form>

                )}

  

                {/* إشعار متابعة حالة الطلب وسجل العمليات: يظهر فقط بعد تسجيل دخول العميل وتأكيد حسابه */}

                {customerSub.isVerified && (

                  <div

                    style={{

                      marginTop: 12,

                      padding: 12,

                      background: '#f8fafc',

                      borderRadius: 12,

                      border: '1px solid #e2e8f0'

                    }}

                  >

                    <div

                      style={{

                        display: 'flex',

                        justifyContent: 'space-between',

                        alignItems: 'center',

                        marginBottom: 8

                      }}

                    >

                      <strong style={{ fontSize: 13.5, color: '#0f172a' }}>

                        {isArabic

                          ? '📦 طلباتي وإشعارات متابعة التنفيذ'

                          : '📦 My Orders & Live Status Tracking'}

                      </strong>

                      {customerOrders.length > 0 && (

                        <span

                          style={{

                            fontSize: 11,

                            fontWeight: 700,

                            background: '#dbeafe',

                            color: '#1e40af',

                            padding: '2px 8px',

                            borderRadius: 99

                          }}

                        >

                          {customerOrders.length}

                        </span>

                      )}

                    </div>

  

                    {customerOrders.length === 0 ? (

                      <p style={{ margin: 0, fontSize: 12, color: '#64748b' }}>

                        {isArabic

                          ? 'لا توجد عمليات طلب مسجلة في صفحتك حتى الآن.'

                          : 'No order operations recorded on your page yet.'}

                      </p>

                    ) : (

                      <div style={{ display: 'grid', gap: 10 }}>

                        {customerOrders.map((ord) => {

                          const canCancel = canCancelOrderWithin5Mins(ord);

                          const remSecs = getRemainingCancelSeconds(ord);

                          return (

                            <div

                              key={ord.orderId}

                              style={{

                                background: '#ffffff',

                                borderRadius: 10,

                                padding: 10,

                                border: `1px solid ${

                                  ord.status === 'failed' || ord.status === 'cancelled'

                                    ? '#fca5a5'

                                    : '#cbd5e1'

                                }`

                              }}

                            >

                              <div

                                style={{

                                  display: 'flex',

                                  justifyContent: 'space-between',

                                  alignItems: 'center',

                                  gap: 6,

                                  flexWrap: 'wrap',

                                  marginBottom: 4

                                }}

                              >

                                <strong style={{ fontSize: 12.5 }}>

                                  #{ord.orderId}

                                </strong>

                                <span

                                  style={{

                                    fontSize: 10.5,

                                    fontWeight: 700,

                                    padding: '2px 8px',

                                    borderRadius: 99,

                                    background:

                                      ord.status === 'cancelled'

                                        ? '#fef3c7'

                                        : ord.status === 'failed'

                                        ? '#fee2e2'

                                        : '#dcfce7',

                                    color:

                                      ord.status === 'cancelled'

                                        ? '#92400e'

                                        : ord.status === 'failed'

                                        ? '#991b1b'

                                        : '#166534'

                                  }}

                                >

                                  {ord.status === 'cancelled'

                                    ? isArabic

                                      ? '🚫 تم إلغاء الطلب'

                                      : '🚫 Order Cancelled'

                                    : ord.status === 'failed'

                                    ? isArabic

                                      ? '❌ عملية فاشلة'

                                      : '❌ Failed Operation'

                                    : isArabic

                                    ? '✅ عملية ناجحة — قيد المتابعة'

                                    : '✅ Successful — Tracking Active'}

                                </span>

                              </div>

  

                              <div

                                style={{

                                  fontSize: 11.5,

                                  color: '#475569',

                                  marginBottom: 6

                                }}

                              >

                                {ord.items

                                  .map((i) => `${i.name} × ${i.quantity}`)

                                  .join(' • ')}{' '}

                                —{' '}

                                <strong>

                                  {ord.total} {isArabic ? 'ج.م' : 'EGP'}

                                </strong>

                              </div>

  

                              {ord.failureReason && (

                                <div

                                  style={{

                                    fontSize: 11,

                                    color: '#b91c1c',

                                    marginBottom: 6

                                  }}

                                >

                                  {ord.failureReason}

                                </div>

                              )}

  

                              {ord.status === 'cancelled' && (

                                <div style={{ marginBottom: 6 }}>

                                  <button

                                    type="button"

                                    onClick={() =>

                                      handleReactivateCancelledOrder(ord.orderId)

                                    }

                                    style={{

                                      width: '100%',

                                      padding: '7px 10px',

                                      borderRadius: 8,

                                      border: '1px solid #059669',

                                      background: '#ecfdf5',

                                      color: '#065f46',

                                      fontWeight: 800,

                                      fontSize: 11.5,

                                      cursor: 'pointer'

                                    }}

                                  >

                                    {isArabic

                                      ? '🔄 إعادة تنشيط العملية وإعادة الشراء'

                                      : '🔄 Reactivate & Repurchase Order'}

                                  </button>

                                </div>

                              )}

  

                              {canCancel && (

                                <div style={{ marginBottom: 6 }}>

                                  <button

                                    type="button"

                                    onClick={() =>

                                      handleCancelOrderWithinWindow(ord.orderId)

                                    }

                                    style={{

                                      width: '100%',

                                      padding: '7px 10px',

                                      borderRadius: 8,

                                      border: '1px solid #dc2626',

                                      background: '#fef2f2',

                                      color: '#b91c1c',

                                      fontWeight: 800,

                                      fontSize: 11.5,

                                      cursor: 'pointer'

                                    }}

                                  >

                                    {isArabic

                                      ? `🛑 إلغاء الطلب (متاح لأول 5 دقائق • متبقي ${formatCountdownMMSS(remSecs)})`

                                      : `🛑 Cancel Order (First 5 mins • ${formatCountdownMMSS(remSecs)} left)`}

                                  </button>

                                </div>

                              )}

  

                              <div

                                style={{

                                  display: 'flex',

                                  flexWrap: 'wrap',

                                  gap: 4

                                }}

                              >

                                {ord.steps.map((st) => (

                                  <span

                                    key={st.key}

                                    style={{

                                      fontSize: 10.5,

                                      padding: '2px 7px',

                                      borderRadius: 6,

                                      background: st.completed ? '#dbeafe' : '#f1f5f9',

                                      color: st.completed ? '#1e40af' : '#64748b',

                                      fontWeight: st.completed ? 700 : 500

                                    }}

                                  >

                                    {st.completed ? '✓ ' : '○ '}

                                    {isArabic ? st.labelAr : st.labelEn}

                                  </span>

                                ))}

                              </div>

                            </div>

                          );

                        })}

                      </div>

                    )}

                  </div>

                )}

  

                <div className="tavila-panel-row" style={{ marginTop: 10 }}>

                  <button type="button" onClick={openPartnerSubscription}>

                    <Handshake size={14} style={{ verticalAlign: 'middle' }} />{' '}

                    {isArabic

                      ? 'اشتراك مجاني — الانضمام كشريك ضمن شركاء تافيلا (تاجر • مندوب • شركة توصيل)'

                      : 'Free Subscription — Join Tavila Partners (Merchant • Courier • Delivery)'}

                  </button>

                </div>

                <div className="tavila-panel-row">

                  <button type="button" onClick={openCallCenterStaffEntryMenu}>

                    <Headset size={14} style={{ verticalAlign: 'middle' }} />{' '}

                    {isArabic

                      ? 'دخول موظفي خدمة العملاء / الكول سنتر'

                      : 'Call Center Staff Login'}

                  </button>

                </div>

              </>

            )}

  

            {bottomPanel === 'call_center_login' && (

              <form

                onSubmit={handleCallCenterAgentLogin}

                style={{ display: 'grid', gap: 6 }}

              >

                <input

                  type="text"

                  required

                  className="tavila-input"

                  value={ccLoginIdentifier}

                  onChange={(e) => setCcLoginIdentifier(e.target.value)}

                  placeholder={

                    isArabic

                      ? 'رقم الهاتف أو البريد الإلكتروني لموظف الكول سنتر'

                      : 'Call Center agent phone or email'

                  }

                />

                <input

                  type="password"

                  required

                  className="tavila-input"

                  value={ccLoginPassword}

                  onChange={(e) => setCcLoginPassword(e.target.value)}

                  placeholder={isArabic ? 'كلمة المرور' : 'Password'}

                />

                <button type="submit" className="tavila-primary">

                  {isArabic

                    ? 'دخول لوحة تحكم الكول سنتر'

                    : 'Enter Call Center Dashboard'}

                </button>

                <button

                  type="button"

                  className="tavila-role-chip"

                  onClick={() => {

                    setPartnerRole('call_center_partner');

                    setBottomPanel('partner');

                  }}

                >

                  {isArabic

                    ? 'طلب انضمام جديد كموظف خدمة عملاء / كول سنتر'

                    : 'Apply as a New Call Center Agent'}

                </button>

              </form>

            )}

  

            {bottomPanel === 'partner' && (

              <form

                onSubmit={handlePartnerSubmit}

                style={{ display: 'grid', gap: 6 }}

              >

                <div className="tavila-role-row">

                  {(

                    [

                      ['merchant', isArabic ? 'تاجر' : 'Merchant'],

                      ['courier', isArabic ? 'مندوب' : 'Courier'],

                      [

                        'delivery_company',

                        isArabic ? 'شركة توصيل' : 'Delivery Company'

                      ],

                      [

                        'call_center_partner',

                        isArabic ? 'خدمة عملاء / كول سنتر' : 'Call Center'

                      ]

                    ] as Array<[PartnerRole, string]>

                  ).map(([rKey, rLabel]) => (

                    <button

                      key={rKey}

                      type="button"

                      className={`tavila-role-chip ${

                        partnerRole === rKey ? 'active' : ''

                      }`}

                      onClick={() => setPartnerRole(rKey)}

                    >

                      {rLabel}

                    </button>

                  ))}

                </div>

  

                <input

                  type="text"

                  required

                  className="tavila-input"

                  value={partnerName}

                  onChange={(e) => setPartnerName(e.target.value)}

                  placeholder={isArabic ? 'الاسم الكامل' : 'Full Name'}

                />

                <input

                  type="email"

                  className="tavila-input"

                  value={partnerEmail}

                  onChange={(e) => setPartnerEmail(e.target.value)}

                  placeholder={

                    isArabic ? 'البريد الإلكتروني' : 'Email Address'

                  }

                />

                <input

                  type="password"

                  className="tavila-input"

                  value={partnerPassword}

                  onChange={(e) => setPartnerPassword(e.target.value)}

                  placeholder={isArabic ? 'كلمة المرور' : 'Password'}

                />

                <input

                  type="tel"

                  required

                  className="tavila-input"

                  value={partnerPhone}

                  onChange={(e) => setPartnerPhone(e.target.value)}

                  placeholder={isArabic ? 'رقم الهاتف' : 'Phone Number'}

                />

                <input

                  type="tel"

                  className="tavila-input"

                  value={partnerWhatsapp}

                  onChange={(e) => setPartnerWhatsapp(e.target.value)}

                  placeholder={

                    isArabic ? 'رقم الواتساب' : 'WhatsApp Number'

                  }

                />

  

                {(partnerRole === 'merchant' ||

                  partnerRole === 'delivery_company') && (

                  <input

                    type="text"

                    className="tavila-input"

                    value={partnerStoreName}

                    onChange={(e) => setPartnerStoreName(e.target.value)}

                    placeholder={

                      partnerRole === 'merchant'

                        ? isArabic

                          ? 'اسم المتجر أو النشاط'

                          : 'Store / Business Name'

                        : isArabic

                        ? 'اسم شركة التوصيل'

                        : 'Delivery Company Name'

                    }

                  />

                )}

  

                <input

                  type="text"

                  required

                  className="tavila-input"

                  value={partnerAddress}

                  onChange={(e) => setPartnerAddress(e.target.value)}

                  placeholder={

                    isArabic ? 'العنوان أو المنطقة' : 'Address / Area'

                  }

                />

  

                {partnerRole === 'courier' && (

                  <input

                    type="text"

                    className="tavila-input"

                    value={vehicleType}

                    onChange={(e) => setVehicleType(e.target.value)}

                    placeholder={

                      isArabic

                        ? 'نوع المركبة (موتوسيكل / سيارة / تروسيكل)'

                        : 'Vehicle Type'

                    }

                  />

                )}

  

                <MobileCameraUploader

                  language={language}

                  label={

                    isArabic

                      ? 'صورة بطاقة الهوية (مطلوبة)'

                      : 'ID Card Photo (Required)'

                  }

                  folder="ids"

                  value={idCardImage}

                  onChange={setIdCardImage}

                />

  

                {partnerRole === 'merchant' && (

                  <MobileCameraUploader

                    language={language}

                    label={

                      isArabic

                        ? 'صورة السجل التجاري / البطاقة الضريبية'

                        : 'Commercial Register Image'

                    }

                    folder="registers"

                    value={commercialRegisterImage}

                    onChange={setCommercialRegisterImage}

                  />

                )}

  

                {partnerRole === 'courier' && (

                  <>

                    <MobileCameraUploader

                      language={language}

                      label={

                        isArabic ? 'صورة رخصة القيادة' : 'Driver License Image'

                      }

                      folder="licenses"

                      value={driverLicenseImage}

                      onChange={setDriverLicenseImage}

                    />

                    <MobileCameraUploader

                      language={language}

                      label={

                        isArabic ? 'صورة رخصة المركبة' : 'Vehicle License Image'

                      }

                      folder="licenses"

                      value={vehicleLicenseImage}

                      onChange={setVehicleLicenseImage}

                    />

                  </>

                )}

  

                {partnerRole === 'call_center_partner' && (

                  <MobileCameraUploader

                    language={language}

                    label={

                      isArabic

                        ? 'مستند إضافي / مؤهل (اختياري)'

                        : 'Additional Document (Optional)'

                    }

                    folder="call-center"

                    value={callCenterExtraDocImage}

                    onChange={setCallCenterExtraDocImage}

                  />

                )}

  

                <div className="tavila-code-banner">

                  <span>

                    {isArabic ? 'كود التفعيل:' : 'Activation Code:'}{' '}

                    <strong>{partnerActivationCode}</strong>

                  </span>

                  <button

                    type="button"

                    className="tavila-role-chip"

                    onClick={() =>

                      setPartnerActivationCode(generateActivationCode())

                    }

                  >

                    {isArabic ? 'توليد كود' : 'Generate'}

                  </button>

                </div>

  

                <input

                  type="text"

                  className="tavila-input"

                  value={partnerCodeInput}

                  onChange={(e) => setPartnerCodeInput(e.target.value)}

                  placeholder={

                    isArabic ? 'إدخال كود التفعيل' : 'Enter activation code'

                  }

                />

  

                <button type="submit" className="tavila-primary">

                  {isArabic ? 'إرسال طلب الشراكة' : 'Submit Partner Request'}

                </button>

              </form>

            )}

  

            {bottomPanel === 'payment' && (

              <div style={{ display: 'grid', gap: 8 }}>

                <div style={{ display: 'grid', gap: 6 }}>

                  {paymentMethodChoices.map((choice) => (

                    <button

                      key={choice.id}

                      type="button"

                      className={`tavila-payment-choice ${

                        selectedPaymentMethod === choice.id ? 'selected' : ''

                      }`}

                      onClick={() => setSelectedPaymentMethod(choice.id)}

                    >

                      <span>{isArabic ? choice.ar : choice.en}</span>

                      <span>

                        {selectedPaymentMethod === choice.id ? '✓' : ''}

                      </span>

                    </button>

                  ))}

                </div>

  

                {(selectedPaymentMethod === 'visa' ||

                  selectedPaymentMethod === 'mastercard' ||

                  selectedPaymentMethod === 'meeza') && (

                  <div style={{ display: 'grid', gap: 6 }}>

                    <input

                      type="text"

                      className="tavila-input"

                      value={paymentCardNumber}

                      onChange={(e) => setPaymentCardNumber(e.target.value)}

                      placeholder={

                        isArabic ? 'رقم البطاقة' : 'Card Number'

                      }

                    />

                    <input

                      type="text"

                      className="tavila-input"

                      value={paymentCardExpiry}

                      onChange={(e) => setPaymentCardExpiry(e.target.value)}

                      placeholder={

                        isArabic ? 'تاريخ الانتهاء (MM/YY)' : 'Expiry (MM/YY)'

                      }

                    />

                    <label style={{ fontSize: 11, color: '#14532d' }}>

                      <input

                        type="checkbox"

                        checked={cardEnabledForLater}

                        onChange={(e) =>

                          setCardEnabledForLater(e.target.checked)

                        }

                      />{' '}

                      {isArabic

                        ? 'حفظ وتفعيل البطاقة للاستخدام اللاحق'

                        : 'Save & enable card for later'}

                    </label>

                  </div>

                )}

  

                {(selectedPaymentMethod === 'ewallet' ||

                  selectedPaymentMethod === 'instapay') && (

                  <input

                    type="tel"

                    className="tavila-input"

                    value={walletOrInstapayPhone}

                    onChange={(e) => setWalletOrInstapayPhone(e.target.value)}

                    placeholder={

                      isArabic

                        ? 'رقم المحفظة أو إنستا باي'

                        : 'E-Wallet or InstaPay Phone'

                    }

                  />

                )}

  

                {selectedPaymentMethod === 'other' && (

                  <input

                    type="text"

                    className="tavila-input"

                    value={otherPaymentOptionText}

                    onChange={(e) => setOtherPaymentOptionText(e.target.value)}

                    placeholder={

                      isArabic ? 'حدد وسيلة الدفع الأخرى' : 'Specify payment option'

                    }

                  />

                )}

  

                <button

                  type="button"

                  className="tavila-primary"

                  onClick={() => {

                    setPanelFeedback(

                      isArabic

                        ? 'تم حفظ تفضيلات وسيلة الدفع بنجاح.'

                        : 'Payment method preferences saved.'

                    );

                    setBottomPanel(null);

                  }}

                >

                  {isArabic ? 'حفظ وسيلة الدفع' : 'Save Payment Method'}

                </button>

              </div>

            )}

          </div>

        </div>

      )}

  

      {showSearchIcon && (

        <button

          type="button"

          className="tavila-floating-search"

          onClick={() => setShowSearch((open) => !open)}

          aria-label={translate(language, 'quickSearch')}

        >

          {showSearch ? <X size={16} /> : <Search size={16} />}

        </button>

      )}

  

      {showSearch && showSearchIcon && (

        <div className="tavila-floating-search-panel">

          <GlobalProductSearch

            products={products}

            language={language}

            autoFocus

            onSelectProduct={selectProductFromSearch}

          />

        </div>

      )}

  

      <button

        type="button"

        className="tavila-top-btn"

        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}

        aria-label={translate(language, 'scrollToTop')}

      >

        <ChevronUp size={17} />

      </button>

  

      <footer className="tavila-footer">

        {isArabic

          ? `TAVILA • ${BRAND_SLOGAN_AR} • © 2026`

          : `TAVILA • ${BRAND_SLOGAN_EN} • © 2026`}

      </footer>

  

      <nav className="tavila-bottom-nav" aria-label="Bottom Navigation">

        <button

          type="button"

          className={`tavila-nav-item ${

            !bottomPanel && !showCart && currentPath === '/' ? 'active' : ''

          }`}

          onClick={goToHome}

        >

          <Home size={18} />

          <span>{translate(language, 'home')}</span>

        </button>

  

        <button

          type="button"

          className={`tavila-nav-item ${

            bottomPanel === 'account' ? 'active' : ''

          }`}

          onClick={() => {

            if (isAuthorizedOwner && customerSub.isVerified) {

              setPendingOwnerRoleChoice('super_admin');

              setShowOwnerRoleConfirmation(true);

              return;

            }

            if (

              authenticatedMemberRole &&

              authenticatedMemberRole !== 'customer'

            ) {

              setActiveRoleWorkspace(authenticatedMemberRole);

              return;

            }

            setPanelFeedback('');

            setBottomPanel('account');

          }}

        >

          <User size={18} />

          <span>{translate(language, 'myAccount')}</span>

        </button>

  

        <button

          type="button"

          className={`tavila-nav-item ${

            bottomPanel === 'payment' ? 'active' : ''

          }`}

          onClick={() => {

            setPanelFeedback('');

            setBottomPanel('payment');

          }}

        >

          <CreditCard size={18} />

          <span>{translate(language, 'payment')}</span>

        </button>

  

        <button

          type="button"

          className={`tavila-nav-item cart-nav ${showCart ? 'active' : ''}`}

          onClick={() => setShowCart((open) => !open)}

        >

          <ShoppingCart size={18} />

          <span>{translate(language, 'cart')}</span>

          {cartCount > 0 && (

            <span

              style={{

                position: 'absolute',

                top: 2,

                right: '24%',

                minWidth: 15,

                height: 15,

                borderRadius: 99,

                background: '#f97316',

                color: '#fff',

                fontSize: 8.5,

                fontWeight: 700,

                display: 'grid',

                placeItems: 'center'

              }}

            >

              {cartCount}

            </span>

          )}

        </button>

      </nav>

  

      {/* إشعار عائم لمتابعة حالة آخر طلب نشط على الصفحة */}

      {activeFloatingOrder && !showOrderSuccessModal && (

        <div

          style={{

            position: 'fixed',

            bottom: 66,

            left: 14,

            right: 14,

            maxWidth: 480,

            margin: '0 auto',

            background:

              activeFloatingOrder.status === 'failed' ? '#991b1b' : '#065f46',

            color: '#ffffff',

            borderRadius: 12,

            padding: '9px 12px',

            boxShadow: '0 10px 25px rgba(0,0,0,0.2)',

            zIndex: 900,

            display: 'flex',

            justifyContent: 'space-between',

            alignItems: 'center',

            gap: 8,

            fontSize: 12

          }}

        >

          <div

            onClick={() => setBottomPanel('account')}

            role="button"

            tabIndex={0}

            style={{

              flex: 1,

              display: 'flex',

              justifyContent: 'space-between',

              alignItems: 'center',

              gap: 6,

              cursor: 'pointer'

            }}

          >

            <span>

              {activeFloatingOrder.status === 'failed'

                ? isArabic

                  ? `⚠️ فشل الطلب #${activeFloatingOrder.orderId} — اضغط للتفاصيل في صفحتك`

                  : `⚠️ Order #${activeFloatingOrder.orderId} failed — Tap to view`

                : isArabic

                ? `🚚 متابعة طلبك #${activeFloatingOrder.orderId} (${

                    activeFloatingOrder.steps.filter((s) => s.completed).slice(-1)[0]

                      ?.labelAr || 'قيد التنفيذ'

                  })`

                : `🚚 Tracking Order #${activeFloatingOrder.orderId} (${

                    activeFloatingOrder.steps.filter((s) => s.completed).slice(-1)[0]

                      ?.labelEn || 'In Progress'

                  })`}

            </span>

            <strong style={{ textDecoration: 'underline', whiteSpace: 'nowrap' }}>

              {isArabic ? 'التفاصيل' : 'Details'}

            </strong>

          </div>

  

          <button

            type="button"

            onClick={(e) => {

              e.stopPropagation();

              setDismissedFloatingOrderIds((prev) =>

                prev.includes(activeFloatingOrder.orderId)

                  ? prev

                  : [...prev, activeFloatingOrder.orderId]

              );

            }}

            aria-label={isArabic ? 'إغلاق متابعة الطلب' : 'Close Order Tracker'}

            title={isArabic ? 'إغلاق' : 'Close'}

            style={{

              width: 24,

              height: 24,

              borderRadius: 99,

              border: '1px solid rgba(255,255,255,0.45)',

              background: 'rgba(0,0,0,0.2)',

              color: '#ffffff',

              display: 'grid',

              placeItems: 'center',

              cursor: 'pointer',

              flexShrink: 0

            }}

          >

            <X size={13} />

          </button>

        </div>

      )}

  

      {/* قائمة التنبيهات والإشعارات عند الضغط على جرس التنبيهات أعلى الموقع */}

      {showNotificationsDrawer && customerSub.isVerified && (

        <div

          className="tavila-panel-backdrop"

          role="dialog"

          aria-modal="true"

          onClick={() => setShowNotificationsDrawer(false)}

        >

          <div

            className="tavila-panel"

            style={{ maxWidth: 520, margin: '0 auto', borderRadius: '18px 18px 0 0' }}

            onClick={(e) => e.stopPropagation()}

          >

            <div className="tavila-section-head">

              <h2>

                {isArabic

                  ? `🔔 إشعاراتي ومتابعة التنفيذ (${customerOrders.length})`

                  : `🔔 My Notifications & Tracking (${customerOrders.length})`}

              </h2>

              <button

                type="button"

                className="tavila-view-all"

                onClick={() => setShowNotificationsDrawer(false)}

              >

                {translate(language, 'close')} <X size={13} />

              </button>

            </div>

  

            {cancelNoticeMsg && (

              <div

                style={{

                  background: '#fef2f2',

                  border: '1px solid #fecaca',

                  color: '#991b1b',

                  borderRadius: 10,

                  padding: '8px 10px',

                  fontSize: 12,

                  fontWeight: 700,

                  marginBottom: 8

                }}

              >

                {cancelNoticeMsg}

              </div>

            )}

  

            {customerOrders.length === 0 ? (

              <p style={{ color: '#64748b', fontSize: 12.5 }}>

                {isArabic

                  ? 'لا توجد إشعارات أو طلبات نشطة حالياً.'

                  : 'No active notifications or orders at the moment.'}

              </p>

            ) : (

              <div style={{ display: 'grid', gap: 10, textAlign: 'start' }}>

                {customerOrders.map((ord) => {

                  const canCancel = canCancelOrderWithin5Mins(ord);

                  const remSecs = getRemainingCancelSeconds(ord);

                  return (

                    <div

                      key={`notif-${ord.orderId}`}

                      style={{

                        background: '#f8fafc',

                        border: '1px solid #cbd5e1',

                        borderRadius: 12,

                        padding: 10

                      }}

                    >

                      <div

                        style={{

                          display: 'flex',

                          justifyContent: 'space-between',

                          alignItems: 'center',

                          gap: 6,

                          flexWrap: 'wrap',

                          marginBottom: 4

                        }}

                      >

                        <strong style={{ fontSize: 13, color: '#0f172a' }}>

                          #{ord.orderId} • {ord.createdAt}

                        </strong>

                        <span

                          style={{

                            fontSize: 11,

                            fontWeight: 800,

                            padding: '2px 8px',

                            borderRadius: 99,

                            background:

                              ord.status === 'cancelled'

                                ? '#fef3c7'

                                : ord.status === 'failed'

                                ? '#fee2e2'

                                : '#dcfce7',

                            color:

                              ord.status === 'cancelled'

                                ? '#92400e'

                                : ord.status === 'failed'

                                ? '#991b1b'

                                : '#166534'

                          }}

                        >

                          {ord.status === 'cancelled'

                            ? isArabic

                              ? '🚫 ملغي'

                              : '🚫 Cancelled'

                            : ord.status === 'failed'

                            ? isArabic

                              ? '❌ فشل التنفيذ'

                              : '❌ Failed'

                            : isArabic

                            ? '✅ قيد المتابعة والتنفيذ'

                            : '✅ In Progress'}

                        </span>

                      </div>

  

                      <div style={{ fontSize: 12, color: '#334155', marginBottom: 6 }}>

                        {ord.items.map((i) => `${i.name} × ${i.quantity}`).join(' • ')}{' '}

                        — <strong>{ord.total} {isArabic ? 'ج.م' : 'EGP'}</strong>

                      </div>

  

                      {ord.failureReason && (

                        <div style={{ fontSize: 11.5, color: '#b91c1c', marginBottom: 6 }}>

                          {ord.failureReason}

                        </div>

                      )}

  

                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 8 }}>

                        {ord.steps.map((st) => (

                          <span

                            key={st.key}

                            style={{

                              fontSize: 10.5,

                              padding: '2px 7px',

                              borderRadius: 6,

                              background: st.completed ? '#dbeafe' : '#e2e8f0',

                              color: st.completed ? '#1e40af' : '#475569',

                              fontWeight: st.completed ? 700 : 500

                            }}

                          >

                            {st.completed ? '✓ ' : '○ '}

                            {isArabic ? st.labelAr : st.labelEn}

                          </span>

                        ))}

                      </div>

  

                      {ord.status === 'cancelled' && (

                        <div style={{ marginBottom: 6 }}>

                          <button

                            type="button"

                            onClick={() =>

                              handleReactivateCancelledOrder(ord.orderId)

                            }

                            style={{

                              width: '100%',

                              padding: '7px 10px',

                              borderRadius: 8,

                              border: '1px solid #059669',

                              background: '#ecfdf5',

                              color: '#065f46',

                              fontWeight: 800,

                              fontSize: 11.5,

                              cursor: 'pointer'

                            }}

                          >

                            {isArabic

                              ? '🔄 إعادة تنشيط العملية وإعادة الشراء'

                              : '🔄 Reactivate & Repurchase Order'}

                          </button>

                        </div>

                      )}

  

                      {canCancel && (

                        <button

                          type="button"

                          onClick={() => handleCancelOrderWithinWindow(ord.orderId)}

                          style={{

                            width: '100%',

                            padding: '8px 12px',

                            borderRadius: 10,

                            border: '1px solid #dc2626',

                            background: '#fef2f2',

                            color: '#b91c1c',

                            fontWeight: 800,

                            fontSize: 12,

                            cursor: 'pointer'

                          }}

                        >

                          {isArabic

                            ? `🛑 إلغاء الطلب (متاح لأول 5 دقائق • متبقي ${formatCountdownMMSS(remSecs)})`

                            : `🛑 Cancel Order (First 5 mins • ${formatCountdownMMSS(remSecs)} left)`}

                        </button>

                      )}

                    </div>

                  );

                })}

              </div>

            )}

          </div>

        </div>

      )}

  

      {/* نافذة تأكيد تنفيذ الطلب والفاتورة وخيارات الرجوع */}

      {customerSub.isVerified && showOrderSuccessModal && activeOrderInvoice && (

        <div

          style={{

            position: 'fixed',

            inset: 0,

            background: 'rgba(15, 23, 42, 0.72)',

            zIndex: 9999,

            display: 'flex',

            alignItems: 'center',

            justifyContent: 'center',

            padding: '10px',

            overflowY: 'auto',

            overflowX: 'hidden',

            boxSizing: 'border-box'

          }}

        >

          <div

            style={{

              background: '#ffffff',

              borderRadius: 16,

              maxWidth: 'min(520px, 100%)',

              width: '100%',

              padding: '14px',

              boxShadow: '0 25px 50px -12px rgba(0,0,0,0.35)',

              maxHeight: '92vh',

              overflowY: 'auto',

              overflowX: 'hidden',

              boxSizing: 'border-box'

            }}

          >

            <div

              style={{

                background:

                  activeOrderInvoice.status === 'failed' ? '#fef2f2' : '#ecfdf5',

                border: `1px solid ${

                  activeOrderInvoice.status === 'failed' ? '#fecaca' : '#a7f3d0'

                }`,

                color:

                  activeOrderInvoice.status === 'failed' ? '#991b1b' : '#065f46',

                padding: '10px 12px',

                borderRadius: 12,

                textAlign: 'center',

                marginBottom: 10

              }}

            >

              <h3

                style={{

                  margin: '0 0 3px',

                  fontSize: 15.5,

                  wordBreak: 'break-word',

                  overflowWrap: 'anywhere'

                }}

              >

                {activeOrderInvoice.status === 'failed'

                  ? isArabic

                    ? '⚠️ تعذر إتمام الطلب — تم حفظ العملية في صفحتك'

                    : '⚠️ Order Failed — Saved to Your Account'

                  : isArabic

                  ? '✅ تم تنفيذ طلبك بنجاح!'

                  : '✅ Your Order Has Been Executed!'}

              </h3>

              <p style={{ margin: 0, fontSize: 11.5, wordBreak: 'break-word' }}>

                {isArabic

                  ? `رقم الفاتورة: #${activeOrderInvoice.orderId} • ${activeOrderInvoice.createdAt}`

                  : `Invoice #${activeOrderInvoice.orderId} • ${activeOrderInvoice.createdAt}`}

              </p>

            </div>

  

            <div

              style={{

                border: '1px solid #e2e8f0',

                borderRadius: 12,

                padding: '10px 12px',

                marginBottom: 10,

                boxSizing: 'border-box'

              }}

            >

              <h4

                style={{

                  margin: '0 0 8px',

                  fontSize: 13.5,

                  color: '#0f172a',

                  wordBreak: 'break-word'

                }}

              >

                {isArabic

                  ? '🧾 فاتورة الطلب لإعادة التأكيد على تفاصيل العملية'

                  : '🧾 Order Invoice for Final Confirmation'}

              </h4>

  

              <div

                style={{

                  fontSize: 12.5,

                  color: '#0f172a',

                  fontWeight: 700,

                  marginBottom: 8,

                  wordBreak: 'break-word',

                  overflowWrap: 'anywhere'

                }}

              >

                <strong>{isArabic ? 'العميل:' : 'Customer:'}</strong>{' '}

                {activeOrderInvoice.customerName}

              </div>

  

              {/* خانات بيانات العنوان والتواصل والملاحظات أسفل اسم العميل */}

              <div

                style={{

                  display: 'grid',

                  gridTemplateColumns: 'repeat(auto-fit, minmax(145px, 1fr))',

                  gap: 7,

                  marginBottom: 8,

                  background: '#f8fafc',

                  padding: 8,

                  borderRadius: 10,

                  border: '1px solid #e2e8f0',

                  boxSizing: 'border-box'

                }}

              >

                <label style={{ display: 'grid', gap: 3, fontSize: 11.5, fontWeight: 700, color: '#334155' }}>

                  <span>{isArabic ? 'المحافظة' : 'Governorate'}</span>

                  <input

                    type="text"

                    value={confirmForm.governorate}

                    onChange={(e) =>

                      setConfirmForm((p) => ({ ...p, governorate: e.target.value }))

                    }

                    placeholder={isArabic ? 'المحافظة' : 'Governorate'}

                    style={{

                      width: '100%',

                      padding: '6px 8px',

                      borderRadius: 8,

                      border: '1px solid #cbd5e1',

                      fontSize: 12,

                      background: '#fff',

                      boxSizing: 'border-box'

                    }}

                  />

                </label>

  

                <label style={{ display: 'grid', gap: 3, fontSize: 11.5, fontWeight: 700, color: '#334155' }}>

                  <span>{isArabic ? 'المدينة' : 'City'}</span>

                  <input

                    type="text"

                    value={confirmForm.city}

                    onChange={(e) =>

                      setConfirmForm((p) => ({ ...p, city: e.target.value }))

                    }

                    placeholder={isArabic ? 'المدينة' : 'City'}

                    style={{

                      width: '100%',

                      padding: '6px 8px',

                      borderRadius: 8,

                      border: '1px solid #cbd5e1',

                      fontSize: 12,

                      background: '#fff',

                      boxSizing: 'border-box'

                    }}

                  />

                </label>

  

                <label style={{ display: 'grid', gap: 3, fontSize: 11.5, fontWeight: 700, color: '#334155' }}>

                  <span>{isArabic ? 'الحي' : 'District'}</span>

                  <input

                    type="text"

                    value={confirmForm.district}

                    onChange={(e) =>

                      setConfirmForm((p) => ({ ...p, district: e.target.value }))

                    }

                    placeholder={isArabic ? 'الحي' : 'District'}

                    style={{

                      width: '100%',

                      padding: '6px 8px',

                      borderRadius: 8,

                      border: '1px solid #cbd5e1',

                      fontSize: 12,

                      background: '#fff',

                      boxSizing: 'border-box'

                    }}

                  />

                </label>

  

                <label style={{ display: 'grid', gap: 3, fontSize: 11.5, fontWeight: 700, color: '#334155' }}>

                  <span>{isArabic ? 'اسم الشارع / المنطقة' : 'Street / Area'}</span>

                  <input

                    type="text"

                    value={confirmForm.streetOrArea}

                    onChange={(e) =>

                      setConfirmForm((p) => ({ ...p, streetOrArea: e.target.value }))

                    }

                    placeholder={isArabic ? 'اسم الشارع / المنطقة' : 'Street / Area'}

                    style={{

                      width: '100%',

                      padding: '6px 8px',

                      borderRadius: 8,

                      border: '1px solid #cbd5e1',

                      fontSize: 12,

                      background: '#fff',

                      boxSizing: 'border-box'

                    }}

                  />

                </label>

  

                <label style={{ gridColumn: '1 / -1', display: 'grid', gap: 3, fontSize: 11.5, fontWeight: 700, color: '#334155' }}>

                  <span>{isArabic ? 'العنوان' : 'Address'}</span>

                  <input

                    type="text"

                    value={confirmForm.detailedAddress}

                    onChange={(e) =>

                      setConfirmForm((p) => ({

                        ...p,

                        detailedAddress: e.target.value

                      }))

                    }

                    placeholder={isArabic ? 'العنوان بالتفصيل' : 'Detailed Address'}

                    style={{

                      width: '100%',

                      padding: '6px 8px',

                      borderRadius: 8,

                      border: '1px solid #cbd5e1',

                      fontSize: 12,

                      background: '#fff',

                      boxSizing: 'border-box'

                    }}

                  />

                </label>

  

                <label style={{ gridColumn: '1 / -1', display: 'grid', gap: 3, fontSize: 11.5, fontWeight: 700, color: '#334155' }}>

                  <span>{isArabic ? 'رقم هاتف التواصل' : 'Contact Phone'}</span>

                  <input

                    type="tel"

                    value={confirmForm.phone}

                    onChange={(e) =>

                      setConfirmForm((p) => ({ ...p, phone: e.target.value }))

                    }

                    placeholder={isArabic ? 'رقم هاتف التواصل' : 'Contact Phone'}

                    style={{

                      width: '100%',

                      padding: '6px 8px',

                      borderRadius: 8,

                      border: '1px solid #cbd5e1',

                      fontSize: 12,

                      background: '#fff',

                      boxSizing: 'border-box'

                    }}

                  />

                </label>

  

                <label style={{ gridColumn: '1 / -1', display: 'grid', gap: 3, fontSize: 11.5, fontWeight: 700, color: '#334155' }}>

                  <span>{isArabic ? 'ملاحظات' : 'Notes'}</span>

                  <textarea

                    rows={2}

                    value={confirmForm.notes}

                    onChange={(e) =>

                      setConfirmForm((p) => ({ ...p, notes: e.target.value }))

                    }

                    placeholder={isArabic ? 'ملاحظات إضافية للطلب' : 'Additional notes'}

                    style={{

                      width: '100%',

                      padding: '6px 8px',

                      borderRadius: 8,

                      border: '1px solid #cbd5e1',

                      fontSize: 12,

                      background: '#fff',

                      resize: 'vertical',

                      boxSizing: 'border-box'

                    }}

                  />

                </label>

  

                <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end' }}>

                  <button

                    type="button"

                    onClick={handleSaveOrderDeliveryDetails}

                    style={{

                      padding: '6px 12px',

                      borderRadius: 8,

                      border: '1px solid #0f766e',

                      background: '#f0fdfa',

                      color: '#0f766e',

                      fontSize: 11.5,

                      fontWeight: 700,

                      cursor: 'pointer'

                    }}

                  >

                    {isArabic ? '💾 حفظ بيانات التوصيل والتواصل' : '💾 Save Delivery Details'}

                  </button>

                </div>

  

                {confirmSavedNotice && (

                  <div

                    style={{

                      gridColumn: '1 / -1',

                      fontSize: 11.5,

                      color: '#065f46',

                      background: '#ecfdf5',

                      padding: '5px 8px',

                      borderRadius: 7,

                      fontWeight: 700

                    }}

                  >

                    {confirmSavedNotice}

                  </div>

                )}

              </div>

  

              <div style={{ fontSize: 12, color: '#334155', lineHeight: 1.6, wordBreak: 'break-word' }}>

                <div>

                  <strong>{isArabic ? 'الموقع الجغرافي:' : 'Location:'}</strong>{' '}

                  {activeOrderInvoice.geoLocationText}

                </div>

              </div>

  

              <hr

                style={{

                  border: 'none',

                  borderTop: '1px dashed #cbd5e1',

                  margin: '8px 0'

                }}

              />

  

              {activeOrderInvoice.items.map((it) => (

                <div

                  key={it.id}

                  style={{

                    display: 'flex',

                    justifyContent: 'space-between',

                    alignItems: 'flex-start',

                    gap: 8,

                    fontSize: 12,

                    marginBottom: 5,

                    wordBreak: 'break-word'

                  }}

                >

                  <span style={{ flex: 1, minWidth: 0 }}>

                    {it.name} × {it.quantity}

                  </span>

                  <strong style={{ whiteSpace: 'nowrap' }}>

                    {typeof it.price === 'number'

                      ? `${it.price * it.quantity} ${isArabic ? 'ج.م' : 'EGP'}`

                      : isArabic

                      ? 'حسب التسعير'

                      : 'TBD'}

                  </strong>

                </div>

              ))}

  

              <hr

                style={{

                  border: 'none',

                  borderTop: '1px solid #e2e8f0',

                  margin: '8px 0'

                }}

              />

              <div

                style={{

                  display: 'flex',

                  justifyContent: 'space-between',

                  fontSize: 14,

                  fontWeight: 800,

                  color: '#0f172a'

                }}

              >

                <span>{isArabic ? 'الإجمالي النهائي:' : 'Grand Total:'}</span>

                <span>

                  {activeOrderInvoice.total} {isArabic ? 'ج.م' : 'EGP'}

                </span>

              </div>

            </div>

  

            <div style={{ display: 'grid', gap: 8, width: '100%', boxSizing: 'border-box' }}>

              {canCancelOrderWithin5Mins(activeOrderInvoice) && (

                <button

                  type="button"

                  onClick={() =>

                    handleCancelOrderWithinWindow(activeOrderInvoice.orderId)

                  }

                  style={{

                    width: '100%',

                    maxWidth: '100%',

                    padding: '9px 12px',

                    borderRadius: 10,

                    border: '1px solid #dc2626',

                    background: '#fef2f2',

                    color: '#b91c1c',

                    fontWeight: 800,

                    fontSize: 12,

                    lineHeight: 1.4,

                    whiteSpace: 'normal',

                    wordBreak: 'break-word',

                    cursor: 'pointer',

                    boxSizing: 'border-box'

                  }}

                >

                  {isArabic

                    ? `🛑 إلغاء الطلب (متاح لأول 5 دقائق • متبقي ${formatCountdownMMSS(getRemainingCancelSeconds(activeOrderInvoice))})`

                    : `🛑 Cancel Order (First 5 mins • ${formatCountdownMMSS(getRemainingCancelSeconds(activeOrderInvoice))} left)`}

                </button>

              )}

  

              <button

                type="button"

                onClick={() => {

                  handleSaveOrderDeliveryDetails();

                  setShowOrderSuccessModal(false);

                  setBottomPanel('account');

                }}

                style={{

                  width: '100%',

                  maxWidth: '100%',

                  padding: '10px 12px',

                  borderRadius: 10,

                  border: 'none',

                  background: '#0f172a',

                  color: '#fff',

                  fontWeight: 700,

                  fontSize: 12.5,

                  lineHeight: 1.4,

                  whiteSpace: 'normal',

                  wordBreak: 'break-word',

                  cursor: 'pointer',

                  boxSizing: 'border-box'

                }}

              >

                {isArabic

                  ? '📦 تأكيد ومتابعة خطوات تنفيذ الطلب في صفحتي'

                  : '📦 Confirm & Track Order Steps in My Account'}

              </button>

  

              <button

                type="button"

                onClick={() => {

                  setShowOrderSuccessModal(false);

                  if (

                    activeOrderInvoice.lastSectionBeforeOrder &&

                    activeOrderInvoice.lastSectionBeforeOrder !== 'الرئيسية' &&

                    activeOrderInvoice.lastSectionBeforeOrder !== 'Home'

                  ) {

                    setSelectedCategory(activeOrderInvoice.lastSectionBeforeOrder);

                  }

                }}

                style={{

                  width: '100%',

                  maxWidth: '100%',

                  padding: '9px 12px',

                  borderRadius: 10,

                  border: '1px solid #cbd5e1',

                  background: '#f8fafc',

                  color: '#0f172a',

                  fontWeight: 700,

                  fontSize: 12,

                  lineHeight: 1.4,

                  whiteSpace: 'normal',

                  wordBreak: 'break-word',

                  cursor: 'pointer',

                  boxSizing: 'border-box'

                }}

              >

                {isArabic

                  ? `↩️ الرجوع من حيث توقفت (${activeOrderInvoice.lastSectionBeforeOrder})`

                  : `↩️ Back to Where You Left Off (${activeOrderInvoice.lastSectionBeforeOrder})`}

              </button>

  

              <div

                style={{

                  display: 'grid',

                  gridTemplateColumns: 'repeat(auto-fit, minmax(135px, 1fr))',

                  gap: 8,

                  width: '100%',

                  boxSizing: 'border-box'

                }}

              >

                <button

                  type="button"

                  onClick={() => {

                    setShowOrderSuccessModal(false);

                    setSelectedCategory(null);

                    navigateToPath('/');

                  }}

                  style={{

                    width: '100%',

                    padding: '9px 10px',

                    borderRadius: 10,

                    border: '1px solid #cbd5e1',

                    background: '#fff',

                    fontWeight: 700,

                    fontSize: 12,

                    whiteSpace: 'normal',

                    wordBreak: 'break-word',

                    cursor: 'pointer',

                    boxSizing: 'border-box'

                  }}

                >

                  {isArabic ? '🏠 الرئيسية' : '🏠 Home'}

                </button>

  

                <select

                  defaultValue=""

                  onChange={(e) => {

                    if (e.target.value) {

                      setSelectedCategory(e.target.value);

                      setShowOrderSuccessModal(false);

                    }

                  }}

                  style={{

                    width: '100%',

                    padding: '9px 8px',

                    borderRadius: 10,

                    border: '1px solid #cbd5e1',

                    background: '#fff',

                    fontWeight: 700,

                    fontSize: 12,

                    boxSizing: 'border-box'

                  }}

                >

                  <option value="" disabled>

                    {isArabic ? '📂 انتقل لقسم محدد...' : '📂 Choose Category...'}

                  </option>

                  {activeCategories.map((cat) => (

                    <option key={cat.name} value={cat.name}>

                      {translateCategory(language, cat.name)}

                    </option>

                  ))}

                </select>

              </div>

            </div>

          </div>

        </div>

      )}

    </div>

  );

}
