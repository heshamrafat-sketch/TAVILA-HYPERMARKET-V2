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
  ChevronRight,
  ChevronLeft,
  Plus,
  Minus,
  Trash2,
  X,
  ArrowLeft,
  Store,
  Truck,
  ShieldCheck,
  Headset,
  Upload,
  Eye,
  Package,
  LogOut,
  Clock,
  Edit3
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

const MIN_ORDER_TOTAL = 100;

const SUPER_ADMIN_FULL_NAME = 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي';
const SUPER_ADMIN_OWNER_FIRST_NAME = 'هشام';
const SUPER_ADMIN_OWNER_EMAILS = ['hesham.rafat@gmail.com', 'hesham.rafat@gmil.com'];
const SUPER_ADMIN_OWNER_PHONES = ['01272007394', '01224966506', '01096549960'];

const SUPER_ADMIN_DEFAULT_PIN = 'TAVILA-GM-2026';
const SUPER_ADMIN_DEFAULT_GOOGLE_CODE = 'G-774920';

const LOGO_IMAGE = '/IMG_٢٠٢٦١١٢٩_٠٧١٧٥٨.png?v=3';
const HERO_IMAGE = '/file_000000007f1c81f49c9c06c7c3d3cf9b.png?v=3';
const SPLASH_IMAGE = '/1000252655.png';
const CLEAN_REFERENCE_IMAGE = '/1000252690.jpg';
const SAFE_FALLBACK_IMAGE = '/1000252654.png';
const ATTACHED_BRAND_BANNER = '/1000251233_3.png';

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
    // تجاهل خطأ التخزين المحلي عند تعذر الوصول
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
    weightOrVolume: '1.2 كجم',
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

const extraEgyptCategories = [
  {
    name: 'التسالي والمقرمشات والشيبس',
    subcategories: [
      {
        name: 'الشيبس والمقرمشات',
        products: [
          'شيبسي عائلي بالملح',
          'شيبسي عائلي بالجبنة المتبلة',
          'شيبسي عائلي بالشطة والليمون',
          'شيبسي عائلي بالكباب',
          'شيتوس بالجبنة مقرمش',
          'دوريتوس ناتشوز بالجبنة',
          'بيج شيبس بالخل والملح',
          'مقرمشات ذرة حارة'
        ]
      },
      {
        name: 'المسليات والمكسرات واللب والسوداني',
        products: [
          'لب سوبر محمص مملح',
          'لب أبيض سوري محمص',
          'لب عباد شمس محمص',
          'فول سوداني مقشر مملح',
          'فول سوداني بقشره محمص',
          'مكسرات مشكلة محمصة',
          'حمص شام مقرمش متبل',
          'فشار جاهز بالزبدة'
        ]
      }
    ]
  },
  {
    name: 'المياه الغازية',
    subcategories: [
      {
        name: 'كولا ومياه غازية داكنة',
        products: [
          'كوكاكولا كانز 330 مل',
          'كوكاكولا زجاجة 1 لتر',
          'كوكاكولا عائلية 2.45 لتر',
          'كوكاكولا زيرو بدون سكر',
          'بيبسي كانز 330 مل',
          'بيبسي زجاجة 1 لتر',
          'بيبسي عائلية 2.5 لتر',
          'بيبسي دايت زيرو',
          'سبيرو سباتس شول 350 مل',
          'سينا كولا / فيروز غازية'
        ]
      },
      {
        name: 'نكهات الفواكه والليمون والمياه الغازية المصرية',
        products: [
          'فانتا برتقال كانز 330 مل',
          'فانتا برتقال 1 لتر',
          'فانتا تفاح كانز 330 مل',
          'فانتا فراولة كانز 330 مل',
          'ميرندا برتقال كانز 330 مل',
          'ميرندا تفاح كانز 330 مل',
          'سبرايت ليمون كانز 330 مل',
          'سبرايت ليمون 1 لتر',
          'سفن أب ليمون كانز 330 مل',
          'سفن أب عائلية 2.5 لتر',
          'شويبس جولد / تفاح / ليمون',
          'سبيرو سباتس تفاح 350 مل',
          'سبيرو سباتس ليمون 350 مل',
          'سبيرو سباتس عنب 350 مل'
        ]
      }
    ]
  }
];

const marketMissingItemsAndPrices: StoreProduct[] = [
  // المجمدات: دواجن، بط، لحوم، برجر، سجق
  {
    id: 'mkt-frz-duck-1',
    name: 'بط مجمد كامل ~2.2 كجم',
    description: 'بط مجمد عالي الجودة للولائم والعزومات',
    price: 340,
    category: 'المجمدات',
    subcategory: 'دواجن ولحوم مجمدة',
    image: 'https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?auto=format&fit=crop&w=700&q=85',
    brand: 'مجمدات تافيلا',
    variant: 'بط كامل مجمد',
    packSize: '2.2 كجم',
    availability: 'available'
  },
  {
    id: 'mkt-frz-poultry-1',
    name: 'صدور دجاج مخلية مجمدة 1 كجم',
    description: 'فيليه صدور دجاج مجمدة متداولة في الماركت',
    price: 215,
    category: 'المجمدات',
    subcategory: 'دواجن ولحوم مجمدة',
    image: '/1795931586770.jpg',
    brand: 'مجمدات تافيلا',
    variant: 'صدور دجاج مخلية',
    packSize: '1 كجم',
    availability: 'available'
  },
  {
    id: 'mkt-frz-beef-1',
    name: 'لحم بقري مكعبات مجمد 1 كجم',
    description: 'مكعبات لحم بقري مجمدة للطهي اليومي والطبيخ',
    price: 380,
    category: 'المجمدات',
    subcategory: 'دواجن ولحوم مجمدة',
    image: 'https://images.unsplash.com/photo-1588168333986-5078d3ae3976?auto=format&fit=crop&w=700&q=85',
    brand: 'مجمدات تافيلا',
    variant: 'مكعبات لحم بقري',
    packSize: '1 كجم',
    availability: 'available'
  },
  {
    id: 'mkt-frz-burger-1',
    name: 'برجر لحم بقري مجمد 10 قطع (600 جم)',
    description: 'برجر بقري متبل جاهز للتحمير والقلي',
    price: 135,
    category: 'المجمدات',
    subcategory: 'برجر وسجق ومصنعات مجمدة',
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=700&q=85',
    brand: 'مجمدات تافيلا',
    variant: 'برجر لحم',
    packSize: '10 قطع / 600 جم',
    availability: 'available'
  },
  {
    id: 'mkt-frz-burger-chk-1',
    name: 'برجر دجاج مقرمش مجمد 10 قطع (600 جم)',
    description: 'برجر دجاج متبل مجمد سهل التحضير',
    price: 115,
    category: 'المجمدات',
    subcategory: 'برجر وسجق ومصنعات مجمدة',
    image: 'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=700&q=85',
    brand: 'مجمدات تافيلا',
    variant: 'برجر دجاج',
    packSize: '10 قطع / 600 جم',
    availability: 'available'
  },
  {
    id: 'mkt-frz-sausage-1',
    name: 'سجق شرقي بلدي مجمد 500 جم',
    description: 'سجق شرقي متبل بالبهارات والكمون',
    price: 110,
    category: 'المجمدات',
    subcategory: 'برجر وسجق ومصنعات مجمدة',
    image: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=700&q=85',
    brand: 'مجمدات تافيلا',
    variant: 'سجق شرقي',
    packSize: '500 جم',
    availability: 'available'
  },
  {
    id: 'mkt-frz-fries-1',
    name: 'بطاطس نصف مقلية مجمدة 2.5 كجم',
    description: 'بطاطس مجمدة مقرمشة بعد القلي أو الإير فراير',
    price: 145,
    category: 'المجمدات',
    subcategory: 'خضروات مجمدة',
    image: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=700&q=85',
    brand: 'مجمدات تافيلا',
    variant: 'بطاطس نصف مقلية',
    packSize: '2.5 كجم',
    availability: 'available'
  },
  {
    id: 'mkt-frz-peas-1',
    name: 'بسلة بالجزر مجمدة 400 جم',
    description: 'بسلة خضراء مع جزر طازج مجمد',
    price: 28,
    category: 'المجمدات',
    subcategory: 'خضروات مجمدة',
    image: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=700&q=85',
    brand: 'مجمدات تافيلا',
    variant: 'بسلة وجزر',
    packSize: '400 جم',
    availability: 'available'
  },

  // البقالة والحبوب
  {
    id: 'mkt-grc-rice-1',
    name: 'أرز مصري أبيض حبة عريضة 1 كجم',
    description: 'أرز مصري فاخر عالي الجودة للطبخ اليومي',
    price: 34,
    category: 'البقالة والحبوب',
    subcategory: 'أرز ومكرونات وزيوت',
    image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=700&q=85',
    brand: 'ماركت تافيلا',
    variant: 'أرز أبيض',
    packSize: '1 كجم',
    availability: 'available'
  },
  {
    id: 'mkt-grc-oil-1',
    name: 'زيت خليط عباد وذرة 1 لتر',
    description: 'زيت طعام نقي للقلي والطهي اليومي',
    price: 78,
    category: 'البقالة والحبوب',
    subcategory: 'أرز ومكرونات وزيوت',
    image: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=700&q=85',
    brand: 'ماركت تافيلا',
    variant: 'زيت خليط',
    packSize: '1 لتر',
    availability: 'available'
  },
  {
    id: 'mkt-grc-pasta-1',
    name: 'مكرونة قلم / سباجيتي 400 جم',
    description: 'مكرونة من القمح الصلب سريعة الطهي',
    price: 18,
    category: 'البقالة والحبوب',
    subcategory: 'أرز ومكرونات وزيوت',
    image: 'https://images.unsplash.com/photo-1551462147-37885acc36f1?auto=format&fit=crop&w=700&q=85',
    brand: 'ماركت تافيلا',
    variant: 'مكرونة',
    packSize: '400 جم',
    availability: 'available'
  },
  {
    id: 'mkt-grc-sugar-1',
    name: 'سكر أبيض ناعم معبأ 1 كجم',
    description: 'سكر أبيض نقي للاستخدام اليومي والمشروبات',
    price: 36,
    category: 'البقالة والحبوب',
    subcategory: 'سكر ودقيق وبقوليات',
    image: 'https://images.unsplash.com/photo-1581441363689-1f3c3c414635?auto=format&fit=crop&w=700&q=85',
    brand: 'ماركت تافيلا',
    variant: 'سكر أبيض',
    packSize: '1 كجم',
    availability: 'available'
  },
  {
    id: 'mkt-grc-lentils-1',
    name: 'عدس أصفر / بجبة 500 جم',
    description: 'بقوليات مختارة بعناية للشوربة والكشري',
    price: 32,
    category: 'البقالة والحبوب',
    subcategory: 'سكر ودقيق وبقوليات',
    image: 'https://images.unsplash.com/photo-1515543904379-3d7578 harmless?auto=format&fit=crop&w=700&q=85',
    brand: 'ماركت تافيلا',
    variant: 'عدس',
    packSize: '500 جم',
    availability: 'available'
  },

  // الألبان والجبن
  {
    id: 'mkt-dry-milk-1',
    name: 'حليب طازج كامل الدسم 1 لتر',
    description: 'لبن طازج مبستر غني بالكالسيوم',
    price: 42,
    category: 'الألبان والجبن',
    subcategory: 'حليب وزبادي',
    image: 'https://images.unsplash.com/photo-1628088062854-d1870b4553da?auto=format&fit=crop&w=700&q=85',
    brand: 'ألبان الماركت',
    variant: 'كامل الدسم',
    packSize: '1 لتر',
    availability: 'available'
  },
  {
    id: 'mkt-dry-cheese-1',
    name: 'جبنة بيضاء فيتا / اسطنبولي 500 جم',
    description: 'جبنة بيضاء كريمية للفطار والعشاء',
    price: 55,
    category: 'الألبان والجبن',
    subcategory: 'أجبان وألبان',
    image: 'https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?auto=format&fit=crop&w=700&q=85',
    brand: 'ألبان الماركت',
    variant: 'جبنة بيضاء',
    packSize: '500 جم',
    availability: 'available'
  },
  {
    id: 'mkt-dry-butter-1',
    name: 'زبدة طبيعية / سمنة 500 جم',
    description: 'زبدة للطهي والحلويات والمعجنات',
    price: 140,
    category: 'الألبان والجبن',
    subcategory: 'أجبان وألبان',
    image: 'https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?auto=format&fit=crop&w=700&q=85',
    brand: 'ألبان الماركت',
    variant: 'زبدة',
    packSize: '500 جم',
    availability: 'available'
  },

  // المخبوزات والمعجنات
  {
    id: 'mkt-bkr-toast-1',
    name: 'خبز توست أبيض / أسمر شرائح',
    description: 'توست طازج مناسب للساندويتشات والإفطار',
    price: 38,
    category: 'المخبوزات والمعجنات',
    subcategory: 'خبز وتوست',
    image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=700&q=85',
    brand: 'مخبوزات الماركت',
    variant: 'توست شرائح',
    packSize: 'كيس',
    availability: 'available'
  },
  {
    id: 'mkt-bkr-croissant-1',
    name: 'كرواسون / باتيه محشو جبنة أو شوكولاتة (6 قطع)',
    description: 'مخبوزات هشة طازجة للمدارس والعمل',
    price: 65,
    category: 'المخبوزات والمعجنات',
    subcategory: 'معجنات ومخبوزات',
    image: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=700&q=85',
    brand: 'مخبوزات الماركت',
    variant: 'كرواسون',
    packSize: '6 قطع',
    availability: 'available'
  },

  // المشروبات والعصائر
  {
    id: 'mkt-bev-juice-1',
    name: 'عصير مانجو / جوافة / برتقال 1 لتر',
    description: 'عصير فواكه منعش جاهز للتقديم',
    price: 32,
    category: 'المشروبات والعصائر',
    subcategory: 'عصائر ومشروبات',
    image: 'https://images.unsplash.com/photo-1544145945-f9045340c7e?auto=format&fit=crop&w=700&q=85',
    brand: 'مشروبات الماركت',
    variant: 'عصير فواكه',
    packSize: '1 لتر',
    availability: 'available'
  },
  {
    id: 'mkt-bev-water-1',
    name: 'مياه معدنية طبيعية كرتونة (12 × 1.5 لتر)',
    description: 'مياه معدنية نقية للاستخدام المنزلي والضيافة',
    price: 95,
    category: 'المشروبات والعصائر',
    subcategory: 'مياه معدنية',
    image: 'https://images.unsplash.com/photo-1548839140-29a749e1cf4d?auto=format&fit=crop&w=700&q=85',
    brand: 'مشروبات الماركت',
    variant: 'مياه معدنية',
    packSize: '12 × 1.5 لتر',
    availability: 'available'
  },

  // المنظفات والمنزل
  {
    id: 'mkt-cln-dish-1',
    name: 'سائل غسيل أطباق بالليمون 1 لتر',
    description: 'منظف أطباق بفعالية عالية لإزالة الدهون',
    price: 48,
    category: 'المنظفات والمنزل',
    subcategory: 'منظفات المطبخ والأرضيات',
    image: 'https://images.unsplash.com/photo-1585421514284-efb74c2b69ba?auto=format&fit=crop&w=700&q=85',
    brand: 'منظفات الماركت',
    variant: 'ليمون',
    packSize: '1 لتر',
    availability: 'available'
  },
  {
    id: 'mkt-cln-laundry-1',
    name: 'مسحوق / جل غسيل ملابس 2.5 كجم',
    description: 'منظف ملابس لإزالة البقع والحفاظ على الألوان',
    price: 155,
    category: 'المنظفات والمنزل',
    subcategory: 'منظفات الغسيل',
    image: 'https://images.unsplash.com/photo-1563453392212-326f5e854473?auto=format&fit=crop&w=700&q=85',
    brand: 'منظفات الماركت',
    variant: 'غسيل ملابس',
    packSize: '2.5 كجم',
    availability: 'available'
  },

  // العناية الشخصية
  {
    id: 'mkt-prs-shampoo-1',
    name: 'شامبو عناية بالشعر 400 مل',
    description: 'شامبو يومي لتنظيف وتغذية الشعر',
    price: 85,
    category: 'العناية الشخصية',
    subcategory: 'عناية بالشعر والجسم',
    image: 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=700&q=85',
    brand: 'عناية الماركت',
    variant: 'شامبو',
    packSize: '400 مل',
    availability: 'available'
  },
  {
    id: 'mkt-prs-soap-1',
    name: 'صابون استحمام / غسول يدين',
    description: 'لطف ونظافة يومية للبشرة',
    price: 35,
    category: 'العناية الشخصية',
    subcategory: 'عناية بالشعر والجسم',
    image: 'https://images.unsplash.com/photo-1556228578-8c89e6adf883?auto=format&fit=crop&w=700&q=85',
    brand: 'عناية الماركت',
    variant: 'صابون / غسول',
    packSize: 'عبوة',
    availability: 'available'
  }
];

const egyptSnacksAndSodaProducts: StoreProduct[] = [
  {
    id: 'eg-snack-1',
    name: 'شيبسي عائلي بالجبنة المتبلة',
    description: 'شيبسي بطاطس مقرمش بطعم الجبنة المتبلة',
    price: 15,
    category: 'التسالي والمقرمشات والشيبس',
    subcategory: 'الشيبس والمقرمشات',
    image: 'https://images.unsplash.com/photo-1621447504864-d8686e12698c?auto=format&fit=crop&w=700&q=85',
    brand: 'شيبسي',
    variant: 'الجبنة المتبلة',
    packSize: 'حجم عائلي',
    availability: 'available'
  },
  {
    id: 'eg-snack-2',
    name: 'شيبسي عائلي بالشطة والليمون',
    description: 'شيبسي بطاطس مقرمش بطعم الشطة والليمون',
    price: 15,
    category: 'التسالي والمقرمشات والشيبس',
    subcategory: 'الشيبس والمقرمشات',
    image: 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?auto=format&fit=crop&w=700&q=85',
    brand: 'شيبسي',
    variant: 'الشطة والليمون',
    packSize: 'حجم عائلي',
    availability: 'available'
  },
  {
    id: 'eg-snack-3',
    name: 'دوريتوس ناتشوز بالجبنة',
    description: 'رقائق ذرة مقرمشة بطعم الجبنة الشهير في مصر',
    price: 20,
    category: 'التسالي والمقرمشات والشيبس',
    subcategory: 'الشيبس والمقرمشات',
    image: 'https://images.unsplash.com/photo-1600950207944-0d63e8edbc3f?auto=format&fit=crop&w=700&q=85',
    brand: 'دوريتوس',
    variant: 'جبنة ناتشوز',
    packSize: '120 جم',
    availability: 'available'
  },
  {
    id: 'eg-snack-4',
    name: 'شيتوس بالجبنة مقرمش',
    description: 'مقرمشات ذرة هشة بطعم الجبنة الغني',
    price: 15,
    category: 'التسالي والمقرمشات والشيبس',
    subcategory: 'الشيبس والمقرمشات',
    image: 'https://images.unsplash.com/photo-1599490659213-e2b9527bd087?auto=format&fit=crop&w=700&q=85',
    brand: 'شيتوس',
    variant: 'جبنة',
    packSize: '85 جم',
    availability: 'available'
  },
  {
    id: 'eg-snack-5',
    name: 'لب سوبر محمص مملح',
    description: 'لب سوبر مصري محمص طازج بجودة عالية',
    price: 35,
    category: 'التسالي والمقرمشات والشيبس',
    subcategory: 'المسليات والمكسرات واللب والسوداني',
    image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=700&q=85',
    brand: 'تسالي تافيلا',
    variant: 'محمص مملح',
    packSize: '250 جم',
    availability: 'available'
  },
  {
    id: 'eg-snack-6',
    name: 'فول سوداني مقشر مملح',
    description: 'فول سوداني محمص مقرمش للتسالي',
    price: 25,
    category: 'التسالي والمقرمشات والشيبس',
    subcategory: 'المسليات والمكسرات واللب والسوداني',
    image: 'https://images.unsplash.com/photo-1567892737950-30c4db37cd89?auto=format&fit=crop&w=700&q=85',
    brand: 'تسالي تافيلا',
    variant: 'مقشر مملح',
    packSize: '200 جم',
    availability: 'available'
  },
  {
    id: 'eg-snack-7',
    name: 'مكسرات مشكلة محمصة',
    description: 'تشكيلة مكسرات محمصة طازجة للتسالي والضيافة',
    price: 95,
    category: 'التسالي والمقرمشات والشيبس',
    subcategory: 'المسليات والمكسرات واللب والسوداني',
    image: 'https://images.unsplash.com/photo-1536591375665-1e695c37be79?auto=format&fit=crop&w=700&q=85',
    brand: 'تسالي تافيلا',
    variant: 'محمصة',
    packSize: '250 جم',
    availability: 'available'
  },
  {
    id: 'eg-soda-1',
    name: 'كوكاكولا كانز 330 مل',
    description: 'مياه غازية كوكاكولا باردة ومنعشة',
    price: 15,
    category: 'المياه الغازية',
    subcategory: 'كولا ومياه غازية داكنة',
    image: 'https://images.unsplash.com/photo-1554866585-cd94860890b7?auto=format&fit=crop&w=700&q=85',
    brand: 'كوكاكولا',
    variant: 'أصلي',
    packSize: '330 مل',
    availability: 'available'
  },
  {
    id: 'eg-soda-2',
    name: 'كوكاكولا عائلية 2.45 لتر',
    description: 'زجاجة كوكاكولا حجم عائلي للمناسبات والأسرة',
    price: 42,
    category: 'المياه الغازية',
    subcategory: 'كولا ومياه غازية داكنة',
    image: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&w=700&q=85',
    brand: 'كوكاكولا',
    variant: 'أصلي',
    packSize: '2.45 لتر',
    availability: 'available'
  },
  {
    id: 'eg-soda-3',
    name: 'بيبسي كانز 330 مل',
    description: 'مياه غازية بيبسي كولا المتداولة في السوق المصري',
    price: 15,
    category: 'المياه الغازية',
    subcategory: 'كولا ومياه غازية داكنة',
    image: 'https://images.unsplash.com/photo-1629203851122-3726ecdf080e?auto=format&fit=crop&w=700&q=85',
    brand: 'بيبسي',
    variant: 'كولا',
    packSize: '330 مل',
    availability: 'available'
  },
  {
    id: 'eg-soda-4',
    name: 'بيبسي عائلية 2.5 لتر',
    description: 'زجاجة بيبسي حجم عائلي 2.5 لتر',
    price: 42,
    category: 'المياه الغازية',
    subcategory: 'كولا ومياه غازية داكنة',
    image: 'https://images.unsplash.com/photo-1581636625402-29b2a704ef13?auto=format&fit=crop&w=700&q=85',
    brand: 'بيبسي',
    variant: 'كولا',
    packSize: '2.5 لتر',
    availability: 'available'
  },
  {
    id: 'eg-soda-5',
    name: 'سبيرو سباتس تفاح 350 مل',
    description: 'مياه غازية مصرية شهيرة بطعم التفاح المنعش',
    price: 18,
    category: 'المياه الغازية',
    subcategory: 'نكهات الفواكه والليمون والمياه الغازية المصرية',
    image: 'https://images.unsplash.com/photo-1544145945-f9045340c7e?auto=format&fit=crop&w=700&q=85',
    brand: 'سبيرو سباتس',
    variant: 'تفاح',
    packSize: '350 مل',
    availability: 'available'
  },
  {
    id: 'eg-soda-6',
    name: 'سبيرو سباتس ليمون 350 مل',
    description: 'مياه غازية مصرية بطعم الليمون الطبيعي',
    price: 18,
    category: 'المياه الغازية',
    subcategory: 'نكهات الفواكه والليمون والمياه الغازية المصرية',
    image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=700&q=85',
    brand: 'سبيرو سباتس',
    variant: 'ليمون',
    packSize: '350 مل',
    availability: 'available'
  },
  {
    id: 'eg-soda-7',
    name: 'فانتا برتقال كانز 330 مل',
    description: 'مشروب غازي بنكهة البرتقال المنعشة',
    price: 15,
    category: 'المياه الغازية',
    subcategory: 'نكهات الفواكه والليمون والمياه الغازية المصرية',
    image: 'https://images.unsplash.com/photo-1624517452488-04869289c4ca?auto=format&fit=crop&w=700&q=85',
    brand: 'فانتا',
    variant: 'برتقال',
    packSize: '330 مل',
    availability: 'available'
  },
  {
    id: 'eg-soda-8',
    name: 'سبرايت ليمون كانز 330 مل',
    description: 'مشروب غازي بنكهة الليمون واللايم',
    price: 15,
    category: 'المياه الغازية',
    subcategory: 'نكهات الفواكه والليمون والمياه الغازية المصرية',
    image: 'https://images.unsplash.com/photo-1625772299848-391b6a87d7b3?auto=format&fit=crop&w=700&q=85',
    brand: 'سبرايت',
    variant: 'ليمون',
    packSize: '330 مل',
    availability: 'available'
  },
  {
    id: 'eg-soda-9',
    name: 'سفن أب ليمون كانز 330 مل',
    description: 'مشروب غازي سفن أب بنكهة الليمون',
    price: 15,
    category: 'المياه الغازية',
    subcategory: 'نكهات الفواكه والليمون والمياه الغازية المصرية',
    image: 'https://images.unsplash.com/photo-1527960471264-932f39eb5846?auto=format&fit=crop&w=700&q=85',
    brand: 'سفن أب',
    variant: 'ليمون',
    packSize: '330 مل',
    availability: 'available'
  },
  {
    id: 'eg-soda-10',
    name: 'شويبس جولد / تفاح 300 مل',
    description: 'مياه غازية شويبس المتداولة في مصر',
    price: 16,
    category: 'المياه الغازية',
    subcategory: 'نكهات الفواكه والليمون والمياه الغازية المصرية',
    image: 'https://images.unsplash.com/photo-1543253687-c931c8e01867?auto=format&fit=crop&w=700&q=85',
    brand: 'شويبس',
    variant: 'تفاح / جولد',
    packSize: '300 مل',
    availability: 'available'
  }
];

const extraMarketSubcategoriesByCategory: Record<string, Array<{ name: string; products: string[] }>> = {
  'المجمدات': [
    {
      name: 'دواجن ولحوم مجمدة',
      products: ['بط مجمد كامل ~2.2 كجم', 'صدور دجاج مخلية مجمدة 1 كجم', 'لحم بقري مكعبات مجمد 1 كجم']
    },
    {
      name: 'برجر وسجق ومصنعات مجمدة',
      products: [
        'برجر لحم بقري مجمد 10 قطع (600 جم)',
        'برجر دجاج مقرمش مجمد 10 قطع (600 جم)',
        'سجق شرقي بلدي مجمد 500 جم'
      ]
    },
    {
      name: 'خضروات مجمدة',
      products: ['بطاطس نصف مقلية مجمدة 2.5 كجم', 'بسلة بالجزر مجمدة 400 جم']
    }
  ]
};

const mergedCatalog = [
  ...catalog.map((cat) => {
    const extraSubs = extraMarketSubcategoriesByCategory[cat.name] || [];
    const existingSubNames = new Set(cat.subcategories.map((s) => s.name));
    return {
      ...cat,
      subcategories: [
        ...cat.subcategories,
        ...extraSubs.filter((s) => !existingSubNames.has(s.name))
      ]
    };
  }),
  ...extraEgyptCategories.filter(
    (extraCat) => !catalog.some((existingCat) => existingCat.name === extraCat.name)
  )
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
  'مستحضرات التجميل والعناية بالبشرة': 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=700&q=85',
  'التسالي والمقرمشات والشيبس': 'https://images.unsplash.com/photo-1621447504864-d8686e12698c?auto=format&fit=crop&w=700&q=85',
  'المياه الغازية': 'https://images.unsplash.com/photo-1554866585-cd94860890b7?auto=format&fit=crop&w=700&q=85'
};

const categorySubtitles: Record<string, { ar: string; en: string }> = {
  'الخضروات والفاكهة': { ar: 'طازجة كل يوم', en: 'Fresh every day' },
  'اللحوم والدواجن': { ar: 'جودة تختارها', en: 'Quality you can choose' },
  'الأسماك والمأكولات البحرية': { ar: 'اختيارات بحرية طازجة', en: 'Fresh seafood choices' },
  'الألبان والجبن': { ar: 'منتجات يومية', en: 'Daily essentials' },
  'البقالة والحبوب': { ar: 'كل أساسيات البيت', en: 'Everyday essentials' },
  'المشروبات والعصائر': { ar: 'انتعاش في كل وقت', en: 'Refreshments for every moment' },
  'المجمدات': { ar: 'دواجن ولحوم وبرجر وسجق', en: 'Frozen poultry, meats & burgers' },
  'المخبوزات والمعجنات': { ar: 'طازجة وشهية', en: 'Fresh and delicious' },
  'الحلويات والآيس كريم': { ar: 'حلاوة كل يوم', en: 'A little sweetness every day' },
  'التسالي والمقرمشات والشيبس': { ar: 'شيبسي ومسليات ومقرمشات', en: 'Snacks, chips & crisps' },
  'المياه الغازية': { ar: 'أشهر الأنواع في مصر', en: 'Top Egyptian sodas' }
};

const defaultMarketPriceByCategory: Record<string, number> = {
  'الخضروات والفاكهة': 30,
  'اللحوم والدواجن': 240,
  'الأسماك والمأكولات البحرية': 185,
  'الألبان والجبن': 55,
  'البقالة والحبوب': 40,
  'المشروبات والعصائر': 25,
  'المجمدات': 125,
  'المخبوزات والمعجنات': 35,
  'الحلويات والآيس كريم': 45,
  'المطاعم والوجبات الجاهزة': 140,
  'البيتزا والفطائر': 110,
  'الكافيهات والمشروبات الساخنة': 45,
  'المنظفات والمنزل': 65,
  'العناية الشخصية': 70,
  'مستحضرات التجميل والعناية بالبشرة': 120,
  'التسالي والمقرمشات والشيبس': 20,
  'المياه الغازية': 15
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
  'الكافيهات والمشروبات الساخنة',
  'التسالي والمقرمشات والشيبس',
  'المياه الغازية'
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

const detailedProducts: StoreProduct[] = catalogProducts.map((item, idx) => ({
  id: item.id || `detailed-${idx}`,
  name: item.name,
  description: item.variant,
  price: item.retailPrice ?? defaultMarketPriceByCategory[item.category] ?? 35,
  category: item.category,
  subcategory: item.subcategory,
  image: resolveSafeImage(item.imageUrl, categoryImages[item.category] || LOGO_IMAGE),
  brand: item.brand,
  variant: item.variant,
  packSize: item.packSize,
  availability: item.availability === 'price_pending' ? 'available' : item.availability
}));

const seenProductKeys = new Set<string>();
const seenProductIds = new Set<string>();

const uniqueInitialProducts: StoreProduct[] = [
  ...marketMissingItemsAndPrices,
  ...egyptSnacksAndSodaProducts,
  ...detailedProducts
].filter((item) => {
  const key = `${item.category}|${normalizeText(item.subcategory)}|${normalizeText(item.name)}`;
  if (seenProductKeys.has(key) || seenProductIds.has(item.id)) return false;
  seenProductKeys.add(key);
  seenProductIds.add(item.id);
  return true;
});

const additionalCatalogProducts: StoreProduct[] = mergedCatalog.flatMap((category, categoryIndex) =>
  category.subcategories.flatMap((subcategory, subcategoryIndex) =>
    subcategory.products
      .map((productName, productIndex) => {
        const key = `${category.name}|${normalizeText(subcategory.name)}|${normalizeText(productName)}`;
        if (seenProductKeys.has(key)) return null;
        seenProductKeys.add(key);

        let candidateId = `catalog-${categoryIndex}-${subcategoryIndex}-${productIndex}`;
        let suffix = 1;
        while (seenProductIds.has(candidateId)) {
          candidateId = `catalog-${categoryIndex}-${subcategoryIndex}-${productIndex}-${suffix++}`;
        }
        seenProductIds.add(candidateId);

        const circulatingPrice =
          defaultMarketPriceByCategory[category.name] ?? 35;

        return {
          id: candidateId,
          name: productName,
          description: `صنف ماركت متداول ضمن ${category.name}`,
          price: circulatingPrice,
          category: category.name,
          subcategory: subcategory.name,
          image: resolveSafeImage(categoryImages[category.name], LOGO_IMAGE),
          brand: 'تافيلا ماركت',
          variant: productName,
          packSize: 'عبوة متداولة',
          availability: 'available' as const
        };
      })
      .filter((item): item is StoreProduct => item !== null)
  )
);

const baseProducts: StoreProduct[] = [...uniqueInitialProducts, ...additionalCatalogProducts];

const isFoodOrDrink = (item: StoreProduct): boolean => foodCategories.has(item.category);

const canAddToCart = (item: StoreProduct): boolean => {
  if (item.availability === 'out_of_stock') return false;
  if (isFoodOrDrink(item)) return true;
  return item.availability === 'available' && item.price !== null;
};

const getCategoryImage = (name: string): string =>
  resolveSafeImage(categoryImages[name], SAFE_FALLBACK_IMAGE);

function ProductPrice({ item, language }: { item: StoreProduct; language: Language }) {
  if (isFoodOrDrink(item)) {
    return (
      <strong className="tavila-product-price">
        {item.price === null
          ? language === 'ar'
            ? 'السعر يحدد عند الطلب'
            : 'Price on request'
          : formatMoney(language, item.price)}
      </strong>
    );
  }

  return (
    <div className="tavila-coming-price">
      {item.price !== null && <span>{formatMoney(language, item.price)}</span>}
      <strong>{language === 'ar' ? 'قريبًا' : 'Coming soon'}</strong>
    </div>
  );
}

export default function App() {
  const [language, setLanguage] = useState<Language>(() =>
    safeStorageGet('tavila-language') === 'en' ? 'en' : 'ar'
  );

  const [renamedCategories] = useState<Record<string, string>>({});
  const [removedCategories] = useState<string[]>([]);
  const [customCategoryImages] = useState<Record<string, string>>({});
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

  const [hiddenInstaPayNumber, setHiddenInstaPayNumber] = useState<string>(INITIAL_HIDDEN_INSTAPAY);
  const [hiddenWalletNumber, setHiddenWalletNumber] = useState<string>(INITIAL_HIDDEN_WALLET);
  const [newInstaPayDraft, setNewInstaPayDraft] = useState<string>(INITIAL_HIDDEN_INSTAPAY);
  const [newWalletDraft, setNewWalletDraft] = useState<string>(INITIAL_HIDDEN_WALLET);
  const [showHiddenChannelsForGM, setShowHiddenChannelsForGM] = useState<boolean>(false);

  const [activeAdminPin, setActiveAdminPin] = useState<string>(SUPER_ADMIN_DEFAULT_PIN);
  const [newAdminPinDraft, setNewAdminPinDraft] = useState<string>('');
  const [gmailApprovalChecked, setGmailApprovalChecked] = useState<boolean>(false);

  const [merchantOrderNotificationsActive, setMerchantOrderNotificationsActive] = useState<boolean>(true);
  const [courierOrderNotificationsActive, setCourierOrderNotificationsActive] = useState<boolean>(true);

  const [freeActivationCode, setFreeActivationCode] = useState<string>(() => generateActivationCode());
  const [codeDeliveryChannel, setCodeDeliveryChannel] = useState<'phone' | 'whatsapp' | 'gmail'>('whatsapp');
  const [codeDeliveryTarget, setCodeDeliveryTarget] = useState<string>('');

  const [orderFinancialAdj, setOrderFinancialAdj] = useState<
    Record<string, { discount: number; bonus: number; settledToTavila: boolean }>
  >({});

  const [securityAlertsLog, setSecurityAlertsLog] = useState<string[]>([
    `المدير العام المعتمد: ${SUPER_ADMIN_FULL_NAME}`
  ]);

  const recordAuditEntry = (entry: string) => {
    setSecurityAlertsLog((prev) => [sanitizeInput(entry), ...prev.slice(0, 24)]);
  };

  const [nearbyStores] = useState<NearbyStoreItem[]>(defaultNearbyStores);
  const [isRefreshingStores, setIsRefreshingStores] = useState(false);
  const refreshTimerRef = useRef<number | null>(null);
  const miniCatsScrollRef = useRef<HTMLDivElement | null>(null);

  const [authenticatedMemberRole, setAuthenticatedMemberRole] = useState<ActiveWorkspaceRole>(null);

  const [adminPinInput, setAdminPinInput] = useState('');
  const [adminGoogleCodeInput, setAdminGoogleCodeInput] = useState('');
  const [superAdminUnlocked, setSuperAdminUnlocked] = useState(false);
  const [superAdminTab, setSuperAdminTab] = useState<
    'subscribers' | 'orders' | 'delivered' | 'returned' | 'accounts' | 'ledger' | 'pnl' | 'products_manager'
  >('subscribers');

  const [activeRoleWorkspace, setActiveRoleWorkspace] = useState<ActiveWorkspaceRole>(null);

  const [showOwnerRoleConfirmation, setShowOwnerRoleConfirmation] = useState(false);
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
  const [partnerActivationCode, setPartnerActivationCode] = useState<string>(() => generateActivationCode());
  const [partnerCodeInput, setPartnerCodeInput] = useState('');

  const [partnerRecords, setPartnerRecords] = useState<PartnerSubscriptionRecord[]>(() => {
    try {
      const raw = safeStorageGet('tavila-partner-records');
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [deliveryOrders, setDeliveryOrders] = useState<DeliveryOrderRecord[]>(() => {
    try {
      const raw = safeStorageGet('tavila-delivery-orders');
      const saved = raw ? JSON.parse(raw) : null;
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
      const raw = safeStorageGet('tavila-merchant-drafts');
      const saved = raw ? JSON.parse(raw) : null;
      return Array.isArray(saved) && saved.length > 0 ? saved : initialMerchantDrafts;
    } catch {
      return initialMerchantDrafts;
    }
  });
  const [editingDraftId, setEditingDraftId] = useState<string | null>(null);
  const [newProdName, setNewProdName] = useState('');
  const [newProdPrice, setNewProdPrice] = useState('');
  const [newProdWeightOrVolume, setNewProdWeightOrVolume] = useState('');
  const [newProdDetails, setNewProdDetails] = useState('');
  const [newProdStock, setNewProdStock] = useState('10');
  const [newProdCategory, setNewProdCategory] = useState(
    mergedCatalog[0]?.name || 'البقالة والحبوب'
  );
  const [newProdSubcategory, setNewProdSubcategory] = useState(
    mergedCatalog[0]?.subcategories[0]?.name || 'أساسيات'
  );
  const [newProdImage, setNewProdImage] = useState('');

  const [pnlPeriodLabel, setPnlPeriodLabel] = useState('ديسمبر 2026 - الفترة الحالية');
  const [pnlRevenues, setPnlRevenues] = useState(48500);
  const [pnlExpenses, setPnlExpenses] = useState(19200);

  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<PaymentMethodOption>(() => {
    const saved = safeStorageGet('tavila-payment-method') as PaymentMethodOption | null;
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
    try {
      const raw = safeStorageGet('tavila-cart');
      const parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === 'object' ? parsed : {};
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

  const activeCategories = useMemo(
    () => mergedCatalog.filter((cat) => !removedCategories.includes(cat.name)),
    [removedCategories]
  );

  const getDisplayCategoryName = (rawName: string): string => {
    if (renamedCategories[rawName]) return renamedCategories[rawName];
    return translateCategory(language, rawName);
  };

  const getDisplayCategoryPhoto = (rawName: string): string =>
    resolveSafeImage(customCategoryImages[rawName] || getCategoryImage(rawName), SAFE_FALLBACK_IMAGE);

  const products = useMemo<StoreProduct[]>(() => {
    const approvedMerchantItems: StoreProduct[] = merchantDrafts
      .filter(
        (d) =>
          d.approvalStatus === 'approved_by_management_and_admin' &&
          !removedCategories.includes(d.category)
      )
      .map((d) => ({
        id: `merchant-approved-${d.id}`,
        name: d.name,
        description: d.details,
        price: Number(d.price) > 0 ? Number(d.price) : defaultMarketPriceByCategory[d.category] ?? 35,
        category: d.category,
        subcategory: d.subcategory || 'عام',
        image: resolveSafeImage(d.imageUrl || categoryImages[d.category], LOGO_IMAGE),
        brand: 'تاجر تافيلا',
        variant: d.details,
        packSize: d.weightOrVolume || '',
        availability: Number(d.stockCount) > 0 ? 'available' : 'out_of_stock'
      }));

    return [...approvedMerchantItems, ...baseProducts]
      .filter(
        (item) =>
          !removedProductIds.includes(item.id) && !removedCategories.includes(item.category)
      )
      .map((item) => {
        const ov = productOverrides[item.id];
        const safeImg = resolveSafeImage(
          ov?.image ?? item.image ?? categoryImages[item.category],
          LOGO_IMAGE
        );
        const resolvedPrice =
          ov?.price !== undefined
            ? ov.price
            : item.price !== null
              ? item.price
              : defaultMarketPriceByCategory[item.category] ?? 35;

        if (!ov) {
          return {
            ...item,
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
          category: ov.category ?? item.category,
          subcategory: ov.subcategory ?? item.subcategory
        };
      });
  }, [merchantDrafts, removedCategories, removedProductIds, productOverrides]);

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
  }, [customerSub.name, customerSub.email, customerSub.phone, partnerRecords]);

  const headerFirstNameOnly = useMemo(() => {
    if (!customerSub.isVerified || !customerSub.name) return '';
    return getFirstNameOnly(customerSub.name);
  }, [customerSub.isVerified, customerSub.name]);

  useEffect(() => {
    safeStorageSet('tavila-language', language);
    document.documentElement.lang = language;
    document.documentElement.dir = direction;
  }, [language, direction]);

  useEffect(() => {
    safeStorageSet('tavila-cart', JSON.stringify(cart));
  }, [cart]);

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
    const onPopState = () => setCurrentPath(normalizeRoutePath(window.location.pathname));
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    if (showCart) {
      cartSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [showCart]);

  useEffect(() => {
    return () => {
      if (refreshTimerRef.current !== null) {
        window.clearTimeout(refreshTimerRef.current);
      }
    };
  }, []);

  const selectedCatalogCategory = activeCategories.find((category) => category.name === selectedCategory);

  const availableSubcategories = useMemo(() => {
    const productSubcategories = products
      .filter((item) => item.category === selectedCategory)
      .map((item) => item.subcategory)
      .filter(Boolean);

    const catalogSubcategories = selectedCatalogCategory
      ? selectedCatalogCategory.subcategories.map((item) => item.name)
      : [];

    return Array.from(new Set([...catalogSubcategories, ...productSubcategories]));
  }, [selectedCategory, selectedCatalogCategory, products]);

  const merchantSubcategories = useMemo(() => {
    return (
      activeCategories.find((cat) => cat.name === newProdCategory)?.subcategories.map((s) => s.name) || []
    );
  }, [newProdCategory, activeCategories]);

  const filteredCategories = useMemo(() => {
    return activeCategories.filter((category) =>
      normalizeText(getDisplayCategoryName(category.name)).includes(normalizeText(search))
    );
  }, [search, activeCategories, renamedCategories, language]);

  const filteredProducts = useMemo(() => {
    return products.filter((item) => {
      const matchesCategory = !selectedCategory || item.category === selectedCategory;
      const matchesSubcategory = !selectedSubcategory || item.subcategory === selectedSubcategory;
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
  const cartCount = Object.values(cart).reduce((sum, count) => sum + count, 0);

  const knownTotal = cartItems.reduce(
    (sum, item) => sum + (item.price ?? 0) * cart[item.id],
    0
  );

  const pendingPriceCount = cartItems
    .filter((item) => item.price === null)
    .reduce((sum, item) => sum + cart[item.id], 0);

  const isCartMinimumMet = knownTotal >= MIN_ORDER_TOTAL;

  const openProductDetails = (item: StoreProduct) => {
    productScrollPosition.current = window.scrollY;
    setSelectedProduct({
      ...item,
      image: resolveSafeImage(item.image || categoryImages[item.category], LOGO_IMAGE)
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
    setCart((old) => ({ ...old, [id]: (old[id] || 0) + 1 }));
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
      const quantity = (next[id] || 0) + amount;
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

  const openCategory = (name: string) => {
    if (currentPath !== '/') {
      navigateToPath('/');
    }
    setActiveRoleWorkspace(null);
    setCustomerConfirmedWelcome(false);
    setBottomPanel(null);
    setSelectedCategory(name);
    setSelectedSubcategory(null);
    setSearch('');
    setCustomerSub((prev) => ({
      ...prev,
      lastVisitedSection: `قسم: ${getDisplayCategoryName(name)}`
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
    setAuthenticatedMemberRole(null);
    setShowOwnerRoleConfirmation(false);
    setSuperAdminUnlocked(false);
    setShowHiddenChannelsForGM(false);
    setCustomerConfirmedWelcome(false);
    setPanelFeedback('');
  };

  const handleExitButtonClick = () => {
    handleLogoutRole();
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

  const handleRefreshNearbyStores = () => {
    if (refreshTimerRef.current !== null) {
      window.clearTimeout(refreshTimerRef.current);
    }
    setIsRefreshingStores(true);
    refreshTimerRef.current = window.setTimeout(() => {
      setIsRefreshingStores(false);
      refreshTimerRef.current = null;
    }, 350);
  };

  const scrollMiniCategories = (delta: number) => {
    miniCatsScrollRef.current?.scrollBy({ left: delta, behavior: 'smooth' });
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
    const isCodeOk =
      !entered || entered === partnerActivationCode || entered === freeActivationCode;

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

    const newRecord: PartnerSubscriptionRecord = {
      id: `PRT-${Date.now().toString().slice(-5)}`,
      role: partnerRole,
      name: cleanPartnerName,
      email: cleanPartnerEmail,
      password: partnerPassword,
      phone: cleanPartnerPhone,
      whatsapp: sanitizeInput(partnerWhatsapp.trim() || partnerPhone.trim()),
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
      recordAuditEntry(`دخول صاحب الهوية المعتمدة كشريك (${partnerRole}): ${newRecord.name}`);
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
    setVehicleType('');
    setDriverLicenseImage('');
    setVehicleLicenseImage('');
    setPanelFeedback('');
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
    recordAuditEntry(`تأكيد دخول صاحب الصلاحيات بصفة: ${pendingOwnerRoleChoice}`);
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
    const validGoogle = adminGoogleCodeInput.trim() === SUPER_ADMIN_DEFAULT_GOOGLE_CODE;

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
            stage === 'cash_collected' || stage === 'settled_to_management_net_fee'
              ? true
              : ord.cashCollected,
          settledToManagement:
            stage === 'settled_to_management_net_fee' ? true : ord.settledToManagement
        };
      })
    );
    recordAuditEntry(`تحديث مرحلة الطلب ${orderId} إلى ${stage}`);
  };

  const toggleHighlightOrder = (orderId: string) => {
    setHighlightedOrderIds((prev) => ({ ...prev, [orderId]: !prev[orderId] }));
  };

  const handleStartEditDraft = (draft: MerchantProductDraft) => {
    setEditingDraftId(draft.id);
    setNewProdName(draft.name);
    setNewProdPrice(draft.price);
    setNewProdWeightOrVolume(draft.weightOrVolume || '');
    setNewProdDetails(draft.details);
    setNewProdStock(draft.stockCount);
    setNewProdCategory(draft.category);
    setNewProdSubcategory(draft.subcategory);
    setNewProdImage(draft.imageUrl);
  };

  const handleSaveMerchantProductDraft = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProdName.trim()) return;
    const numericPrice = Number(newProdPrice) || 0;

    if (editingDraftId) {
      setMerchantDrafts((prev) =>
        prev.map((d) =>
          d.id === editingDraftId
            ? {
                ...d,
                name: sanitizeInput(newProdName.trim()),
                price: newProdPrice || '0',
                weightOrVolume: sanitizeInput(newProdWeightOrVolume.trim()),
                details: sanitizeInput(newProdDetails.trim()) || 'تفاصيل المنتج للعميل',
                stockCount: newProdStock || '0',
                category: newProdCategory,
                subcategory: newProdSubcategory,
                imageUrl: resolveSafeImage(newProdImage || d.imageUrl, LOGO_IMAGE),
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
        category: newProdCategory,
        subcategory: newProdSubcategory,
        imageUrl: resolveSafeImage(newProdImage, LOGO_IMAGE),
        approvalStatus: 'pending_approval',
        soldLog: {
          saleId: `SL-${Date.now().toString().slice(-4)}`,
          courierName: selectedCourierName,
          dateTime: new Date().toISOString().slice(0, 16).replace('T', ' '),
          value: numericPrice,
          priceReceived: false
        }
      };
      setMerchantDrafts((prev) => [created, ...prev]);
      setPanelFeedback(
        isArabic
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
        d.id === draftId ? { ...d, approvalStatus: 'approved_by_management_and_admin' } : d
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
  const totalDeliveryFees = deliveryOrders.reduce((s, o) => s + o.deliveryFee, 0);
  const todayDateString = new Date().toISOString().slice(0, 10);

  const renderProductAddEditSection = (panelTitle: string) => (
    <div className="tavila-order-card" style={{ background: '#fff', marginTop: 8 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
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
        <form onSubmit={handleSaveMerchantProductDraft} style={{ display: 'grid', gap: 6 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
            <select
              className="tavila-input"
              value={newProdCategory}
              onChange={(e) => {
                const nextCat = e.target.value;
                setNewProdCategory(nextCat);
                const firstSub =
                  activeCategories.find((c) => c.name === nextCat)?.subcategories[0]?.name || '';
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
              {merchantSubcategories.map((sub) => (
                <option key={sub} value={sub}>
                  {sub}
                </option>
              ))}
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

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6 }}>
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

          <label className="tavila-upload-box">
            <span>
              <Upload size={13} /> {isArabic ? 'صورة المنتج' : 'Product image'}
            </span>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => handleImageUpload(e.target.files?.[0], setNewProdImage)}
            />
          </label>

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
          <div style={{ fontSize: 11, fontWeight: 800, color: '#14532d', marginBottom: 4 }}>
            <Eye size={13} style={{ verticalAlign: 'middle', color: '#f97316' }} />{' '}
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
              src={resolveSafeImage(newProdImage || categoryImages[newProdCategory], LOGO_IMAGE)}
              alt={newProdName || 'Preview'}
              loading="lazy"
              onError={(e) => {
                e.currentTarget.src = LOGO_IMAGE;
              }}
              style={{
                width: 64,
                height: 64,
                objectFit: 'contain',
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
              <div style={{ fontSize: 12.5, fontWeight: 900, color: '#14532d', marginTop: 2 }}>
                {Number(newProdPrice) > 0
                  ? formatMoney(language, Number(newProdPrice))
                  : isArabic
                    ? 'السعر'
                    : 'Price'}
              </div>
              <div style={{ fontSize: 10.5, color: '#333', fontWeight: 700, marginTop: 1 }}>
                {isArabic ? 'الوزن/الحجم:' : 'Weight/Vol:'} {newProdWeightOrVolume || '-'}
              </div>
              <div style={{ fontSize: 10.5, color: '#ea580c', fontWeight: 700, marginTop: 1 }}>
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
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            <div>
              <strong>{draft.name}</strong> — {getDisplayCategoryName(draft.category)} / {draft.subcategory}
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
            {isArabic ? 'الوزن/الحجم:' : 'Weight/Vol:'} <strong>{draft.weightOrVolume || '-'}</strong> |{' '}
            {isArabic ? 'العدد في المخزن:' : 'Stock:'} <strong>{draft.stockCount}</strong>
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
          <div style={{ marginTop: 3 }}>
            {isArabic ? 'حركة البيع:' : 'Sale log:'} {draft.soldLog.saleId} |{' '}
            {isArabic ? 'المندوب:' : 'Courier:'} {draft.soldLog.courierName} |{' '}
            {draft.soldLog.dateTime} | {isArabic ? 'القيمة:' : 'Value:'} {draft.soldLog.value} |{' '}
            {isArabic ? 'استلام السعر:' : 'Price received:'}{' '}
            {draft.soldLog.priceReceived
              ? isArabic
                ? 'تم الاستلام'
                : 'Received'
              : isArabic
                ? 'لم يتم الاستلام'
                : 'Not received'}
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

  if (currentPath === '/checkout') {
    return (
      <div className="app" dir={direction} lang={language}>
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
          onSubmitOrder={() => {
            setPanelFeedback(
              isArabic
                ? 'تم التحقق من البيانات محليًا، ولم يتم إرسال طلب فعلي حتى الآن.'
                : 'Your details were checked locally. No real order has been submitted yet.'
            );
            navigateToPath('/');
            setShowCart(true);
          }}
        />
      </div>
    );
  }

  const showStorefrontHomeBlocks =
    !activeRoleWorkspace &&
    !showOwnerRoleConfirmation &&
    currentPath !== '/products' &&
    !selectedCategory;

  const showStorefrontCatalogSection = !activeRoleWorkspace && !showOwnerRoleConfirmation;

  return (
    <div className={`app tavila-app ${selectedCategory ? 'category-open' : ''}`} dir={direction} lang={language}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800;900&display=swap');
        .tavila-app { --tavila-green: #14532d; --tavila-orange: #f97316; --tavila-pale: #fff7ed; --tavila-border: #f1e5dc; background: #fff; color: #252525; padding-bottom: 66px; min-height: 100vh; font-family: 'Cairo', sans-serif; }
        .tavila-app, .tavila-app input, .tavila-app select, .tavila-app button, .tavila-app textarea { box-sizing: border-box; font-family: 'Cairo', sans-serif; }
        .tavila-header { position: sticky; top: 0; z-index: 100; display: flex; align-items: center; justify-content: space-between; gap: 6px; padding: 5px 3%; background: rgba(255,255,255,.98); border-bottom: 1px solid #f2eee9; backdrop-filter: blur(10px); }
        .tavila-brand { display:flex; align-items:center; gap:6px; min-width:0; }
        .tavila-brand img { width:34px; height:34px; object-fit:contain; border-radius:8px; flex-shrink:0; }
        .tavila-brand h1 { margin:0; color:var(--tavila-green); font-size:17px; font-weight:900; letter-spacing:.4px; line-height:1.1; }
        .tavila-owner-name-btn { margin-top:2px; border:1px solid #fed7aa; background:#fff7ed; color:#14532d; border-radius:7px; padding:1px 6px; font-size:10px; font-weight:800; cursor:pointer; }
        .tavila-header-actions { display:flex; align-items:center; justify-content:flex-end; gap:5px; flex-wrap:nowrap; flex-shrink:0; }
        .tavila-live-clock { display:inline-flex; align-items:center; gap:3px; padding:3px 7px; border-radius:8px; background:#fffaf5; border:1px solid var(--tavila-border); color:var(--tavila-green); font-size:10px; font-weight:800; white-space:nowrap; height:32px; }
        .tavila-icon-btn,.tavila-language-btn { position:relative; width:32px; height:32px; border:1px solid #f2e7dc; border-radius:9px; background:#fff; color:var(--tavila-green); display:inline-flex; align-items:center; justify-content:center; cursor:pointer; flex-shrink:0; }
        .tavila-language-btn { width:auto; min-width:34px; padding:0 7px; font-weight:800; font-size:11px; }
        .tavila-exit-subbar { padding:3px 3%; background:#fff; border-bottom:1px solid #f2eee9; display:flex; align-items:center; justify-content:space-between; gap:6px; }
        .tavila-exit-btn { margin-inline-start:auto; height:23px; padding:0 7px; gap:3px; border:1px solid #f2e7dc; border-radius:8px; background:#fff; color:var(--tavila-green); display:inline-flex; align-items:center; font-size:9.5px; font-weight:800; cursor:pointer; }
        .tavila-exit-btn:hover { background:#fffaf5; border-color:#fed7aa; color:var(--tavila-orange); }
        .tavila-count { position:absolute; top:-4px; inset-inline-end:-4px; min-width:15px; height:15px; padding:0 3px; border-radius:20px; display:grid; place-items:center; background:var(--tavila-orange); color:#fff; font-size:9px; font-weight:900; }
        .tavila-location { padding:4px 3%; background:#fffaf5; display:flex; align-items:center; justify-content:space-between; gap:4px; flex-wrap:wrap; }
        .tavila-mini-cats-bar { padding:4px 3%; background:#fff; border-bottom:1px solid #f2eee9; display:flex; align-items:center; gap:4px; }
        .tavila-mini-cats-scroll { display:flex; gap:5px; overflow-x:auto; scroll-snap-type:x mandatory; -webkit-overflow-scrolling:touch; flex:1; padding:1px 0; scrollbar-width:none; }
        .tavila-mini-cats-scroll::-webkit-scrollbar { display:none; }
        .tavila-mini-cat-btn { scroll-snap-align:start; border:1px solid var(--tavila-border); background:#fffaf5; color:var(--tavila-green); border-radius:999px; padding:3px 8px; font-size:10px; font-weight:800; cursor:pointer; white-space:nowrap; flex-shrink:0; }
        .tavila-mini-cat-btn:hover { border-color:var(--tavila-orange); color:var(--tavila-orange); }
        .tavila-mini-nav-arrow { width:24px; height:24px; border:1px solid var(--tavila-border); border-radius:7px; background:#fff; color:var(--tavila-green); display:grid; place-items:center; cursor:pointer; flex-shrink:0; }
        .tavila-attached-banner-card { margin:5px 3%; padding:6px 8px; border-radius:11px; background:linear-gradient(125deg,#fffaf5,#f4fbf4); border:1px solid var(--tavila-border); box-shadow:0 2px 8px #00000006; display:flex; align-items:center; justify-content:center; }
        .tavila-attached-banner-card img { width:100%; max-width:420px; max-height:132px; object-fit:contain; border-radius:9px; background:#fff; padding:4px; }
        .tavila-workspace-box { margin:7px 3%; padding:10px; border-radius:12px; background:#fff; border:1px solid var(--tavila-border); box-shadow:0 3px 12px #00000007; text-align:center; }
        .tavila-order-card { border:1px solid var(--tavila-border); border-radius:10px; padding:8px; margin-top:6px; background:#fffaf5; font-size:11px; text-align:start; }
        .tavila-order-card.highlighted { background:#fef3c7; border-color:#f59e0b; }
        .tavila-nearby-compact { margin:8px 3%; padding:7px 9px; border-radius:11px; background:#fffaf5; border:1px solid var(--tavila-border); }
        .tavila-nearby-compact-head { display:flex; align-items:center; justify-content:space-between; gap:6px; margin-bottom:5px; }
        .tavila-nearby-compact-head strong { color:var(--tavila-green); font-size:11.5px; }
        .tavila-nearby-compact-grid { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:5px; }
        .tavila-store-mini-card { border:1px solid var(--tavila-border); border-radius:8px; padding:4px; background:#fff; text-align:center; display:flex; flex-direction:column; gap:2px; }
        .tavila-store-mini-name { font-size:9.5px; font-weight:800; color:#252525; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
        .tavila-store-mini-tags { display:flex; justify-content:center; flex-wrap:wrap; gap:2px; }
        .tavila-mini-tag { font-size:8px; font-weight:700; padding:1px 4px; border-radius:999px; }
        .tavila-mini-tag.active { background:#dcfce7; color:#14532d; }
        .tavila-mini-tag.inactive { background:#f3f4f6; color:#6b7280; }
        .tavila-mini-tag.sub { background:#fff0e5; color:#ea580c; }
        .tavila-primary { display:inline-flex; align-items:center; justify-content:center; gap:5px; border:0; border-radius:9px; padding:8px 12px; color:#fff; background:var(--tavila-orange); font-weight:800; font-size:12px; cursor:pointer; }
        .tavila-section { margin:8px 3%; }
        .tavila-section-head { display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:5px; text-align:center; }
        .tavila-section-head h2 { color:var(--tavila-green); font-size:14.5px; margin:0; }
        .tavila-section-head p { color:#888; font-size:9.5px; margin:1px 0 0; }
        .tavila-view-all { border:0; background:transparent; color:var(--tavila-orange); font-size:10.5px; font-weight:800; cursor:pointer; white-space:nowrap; }
        .tavila-category-grid-3x3 { display:grid; grid-template-rows:repeat(3,minmax(0,1fr)); grid-auto-flow:column; grid-auto-columns:calc((100% - 10px) / 3); gap:5px; overflow-x:auto; padding:1px 1px 5px; scroll-snap-type:x mandatory; -webkit-overflow-scrolling:touch; }
        .tavila-category-tile { scroll-snap-align:start; border:1px solid var(--tavila-border); border-radius:9px; background:#fff; padding:4px; text-align:center; cursor:pointer; display:flex; flex-direction:column; align-items:center; }
        .tavila-category-tile:hover { border-color:var(--tavila-orange); }
        .tavila-category-tile img { width:100%; height:42px; border-radius:6px; object-fit:cover; }
        .tavila-category-tile strong { display:block; color:#252525; font-size:9.5px; line-height:1.25; margin-top:3px; }
        .tavila-category-tile small { display:block; color:#888; font-size:7.5px; margin-top:1px; line-height:1.15; }
        .tavila-featured-strip { display:flex; gap:7px; overflow-x:auto; padding:2px 1px 6px; scroll-snap-type:x mandatory; -webkit-overflow-scrolling:touch; }
        .tavila-product-card { flex:0 0 138px; width:138px; border:1px solid var(--tavila-border); border-radius:11px; background:#fff; overflow:hidden; scroll-snap-align:start; text-align:center; }
        .tavila-product-card img { width:100%; height:88px; padding:5px; object-fit:cover; background:#fafafa; }
        .tavila-product-card h3 { font-size:10.5px; line-height:1.35; margin:0 0 2px; min-height:28px; }
        .tavila-product-card-body { padding:6px; }
        .tavila-product-price { display:block; color:var(--tavila-green); font-size:10.5px; line-height:1.3; margin-top:3px; font-weight:800; }
        .tavila-coming-price { display:flex; flex-wrap:wrap; align-items:center; justify-content:center; gap:4px; margin-top:3px; font-size:10px; }
        .tavila-coming-price span { color:#999; text-decoration:line-through; }
        .tavila-coming-price strong { color:var(--tavila-orange); }
        .tavila-card-btn { width:100%; border:0; border-radius:7px; padding:5px 4px; background:var(--tavila-green); color:#fff; font-size:10px; font-weight:800; cursor:pointer; margin-top:4px; }
        .tavila-card-btn.orange { background:var(--tavila-orange); }
        .tavila-card-btn:disabled { background:#aaa; cursor:not-allowed; }
        .tavila-search-box { margin:6px 3%; text-align:center; }
        .tavila-search-box h2 { color:var(--tavila-green); font-size:13.5px; margin:0 0 4px; }
        .tavila-product-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:7px; }
        .tavila-product-grid .tavila-product-card { width:auto; min-width:0; }
        .tavila-product-grid .tavila-product-card img { height:102px; }
        .tavila-top-cta-wrap { margin:6px 3% 8px; display:flex; justify-content:center; }
        .tavila-top-cta-btn { width:100%; max-width:420px; padding:8px 14px; border-radius:10px; font-size:12.5px; }
        .tavila-bottom-nav { position:fixed; bottom:0; inset-inline:0; z-index:10020; display:grid; grid-template-columns:repeat(4,1fr); gap:2px; padding:4px 4px calc(4px + env(safe-area-inset-bottom)); background:rgba(255,255,255,.98); border-top:1px solid #eee; box-shadow:0 -3px 12px #00000008; }
        .tavila-nav-item { position:relative; border:0; background:transparent; color:#777; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:2px; min-height:42px; font-size:9.5px; font-weight:700; cursor:pointer; }
        .tavila-nav-item.active { color:var(--tavila-green); }
        .tavila-nav-item.cart-nav svg { color:var(--tavila-orange); }
        .tavila-floating-search,.tavila-top-btn { position:fixed; right:10px; z-index:10010; width:36px; height:36px; border:0; border-radius:10px; background:#fff; color:var(--tavila-orange); box-shadow:0 3px 12px #0002; display:grid; place-items:center; cursor:pointer; }
        .tavila-floating-search { top:64px; }
        .tavila-top-btn { bottom:56px; }
        .tavila-floating-search-panel { position:fixed; top:106px; right:10px; left:10px; z-index:10011; background:#fff; padding:7px; border-radius:11px; box-shadow:0 4px 16px #0002; }
        .tavila-panel-backdrop { position:fixed; inset:0; z-index:10030; background:#0006; display:flex; align-items:flex-end; }
        .tavila-panel { width:100%; max-height:88vh; overflow:auto; background:#fff; border-radius:18px 18px 0 0; padding:14px 14px 22px; text-align:center; }
        .tavila-panel h2 { color:var(--tavila-green); font-size:16px; margin:0 0 10px; }
        .tavila-panel-row { display:flex; align-items:center; gap:8px; padding:8px 4px; border-bottom:1px solid #eee; color:#333; font-size:12.5px; }
        .tavila-panel-row button { border:0; background:transparent; color:inherit; font:inherit; width:100%; text-align:start; cursor:pointer; }
        .tavila-input { width:100%; padding:7px 9px; border:1px solid var(--tavila-border); border-radius:9px; font-size:11.5px; margin-top:2px; background:#fff; text-align:center; }
        .tavila-upload-box { border:1px dashed #d6c5b7; border-radius:9px; padding:6px 8px; background:#fffaf5; font-size:10.5px; display:flex; flex-direction:column; gap:4px; }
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
        .tavila-benefits { display:grid; grid-template-columns:repeat(3,1fr); gap:6px; margin:10px 3%; }
        .tavila-benefits div { text-align:center; color:var(--tavila-green); font-size:9.5px; }
        .tavila-benefits p { color:#888; margin:2px 0; }
        .tavila-footer { text-align:center; padding:10px 8px; color:#888; font-size:10.5px; background:#fffaf5; }
        @media(max-width:650px) { .tavila-nearby-compact-grid { grid-template-columns:repeat(2,minmax(0,1fr)); } .tavila-live-clock { display:none; } }
        @media(min-width:700px) { .tavila-product-grid { grid-template-columns:repeat(4,minmax(0,1fr)); } .tavila-attached-banner-card,.tavila-nearby-compact,.tavila-workspace-box { max-width:1040px; margin:7px auto; } .tavila-section,.tavila-search-box { max-width:1140px; margin:10px auto; } }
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
              style={{ width: '100%', maxHeight: 200, objectFit: 'contain', borderRadius: 10 }}
            />
            <strong style={{ color: '#14532d', fontSize: 15 }}>TAVILA</strong>
            <div style={{ display: 'flex', gap: 6, justifyContent: 'center' }}>
              <button type="button" className="tavila-primary" onClick={dismissSessionSplash}>
                {isArabic ? 'دخول' : 'Enter'}
              </button>
              <button type="button" className="tavila-role-chip" onClick={dismissSessionSplash}>
                {isArabic ? 'إغلاق' : 'Close'}
              </button>
            </div>
          </div>
        </div>
      )}

      <header className="tavila-header">
        <div className="tavila-brand">
          <img
            src={resolveSafeImage(LOGO_IMAGE, CLEAN_REFERENCE_IMAGE)}
            alt="TAVILA"
            loading="lazy"
            onError={(e) => {
              e.currentTarget.src = CLEAN_REFERENCE_IMAGE;
            }}
          />
          <div>
            <h1>TAVILA</h1>
            {headerFirstNameOnly && (
              <button
                type="button"
                className="tavila-owner-name-btn"
                onClick={() => {
                  if (isAuthorizedOwner) {
                    setPendingOwnerRoleChoice(activeRoleWorkspace || 'super_admin');
                    setShowOwnerRoleConfirmation(true);
                  } else {
                    setActiveRoleWorkspace('customer');
                  }
                }}
                title={isArabic ? 'فتح صفحتك' : 'Open your page'}
              >
                {headerFirstNameOnly}
              </button>
            )}
          </div>
        </div>

        <div className="tavila-header-actions">
          <span className="tavila-live-clock" aria-label={isArabic ? 'الساعة الحية' : 'Live clock'}>
            <Clock size={11} />
            {liveClock}
          </span>
          <button
            type="button"
            className="tavila-language-btn"
            onClick={() => setLanguage((value) => (value === 'ar' ? 'en' : 'ar'))}
            aria-label={isArabic ? 'Switch to English' : 'التبديل إلى العربية'}
          >
            {isArabic ? 'EN' : 'ع'}
          </button>
          <button
            type="button"
            className="tavila-icon-btn"
            onClick={() => setShowCart((value) => !value)}
            aria-label={isArabic ? 'السلة' : 'Cart'}
          >
            <ShoppingCart size={17} />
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
            <User size={17} />
          </button>
        </div>
      </header>

      <div className="tavila-exit-subbar">
        <span style={{ fontSize: 10, color: '#777', fontWeight: 700 }}>
          {isArabic ? 'تافيلا — تسوق سريع وآمن' : 'TAVILA — Fast & Easy Shopping'}
        </span>
        <button
          type="button"
          className="tavila-exit-btn"
          onClick={handleExitButtonClick}
          aria-label={isArabic ? 'خروج' : 'Exit'}
        >
          <LogOut size={11} />
          <span>{isArabic ? 'خروج' : 'Exit'}</span>
        </button>
      </div>

      <div className="tavila-mini-cats-bar" aria-label={isArabic ? 'الأقسام الرئيسية المكتوبة' : 'Written main categories'}>
        <button
          type="button"
          className="tavila-mini-nav-arrow"
          aria-label={isArabic ? 'سحب لليمين' : 'Scroll right'}
          onClick={() => scrollMiniCategories(180)}
        >
          <ChevronRight size={13} />
        </button>
        <div className="tavila-mini-cats-scroll" ref={miniCatsScrollRef}>
          {activeCategories.map((cat) => (
            <button
              key={cat.name}
              type="button"
              className="tavila-mini-cat-btn"
              onClick={() => openCategory(cat.name)}
            >
              {getDisplayCategoryName(cat.name)}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="tavila-mini-nav-arrow"
          aria-label={isArabic ? 'سحب لليسار' : 'Scroll left'}
          onClick={() => scrollMiniCategories(-180)}
        >
          <ChevronLeft size={13} />
        </button>
      </div>

      <div className="tavila-location">
        <CustomerLocation />
      </div>

      {showStorefrontHomeBlocks && (
        <section
          className="tavila-attached-banner-card"
          aria-label={isArabic ? 'هوية تافيلا' : 'TAVILA Identity'}
        >
          <img
            src={resolveSafeImage(ATTACHED_BRAND_BANNER, HERO_IMAGE)}
            alt="TAVILA"
            loading="lazy"
            onError={(e) => {
              e.currentTarget.src = HERO_IMAGE;
            }}
          />
        </section>
      )}

      {panelFeedback && !bottomPanel && (
        <div
          style={{
            margin: '6px 3%',
            padding: '6px 10px',
            borderRadius: 9,
            background: '#f2f9f0',
            border: '1px solid #bbf7d0',
            color: '#14532d',
            fontSize: 11.5,
            fontWeight: 700,
            textAlign: 'center'
          }}
        >
          {panelFeedback}
        </div>
      )}

      {showOwnerRoleConfirmation && isAuthorizedOwner && (
        <section className="tavila-workspace-box" style={{ borderColor: '#f59e0b', background: '#fffdf7' }}>
          <div className="tavila-section-head">
            <div>
              <h2>
                {isArabic
                  ? `تأكيد صفة الدخول — ${SUPER_ADMIN_OWNER_FIRST_NAME}`
                  : `Confirm Role Entry — ${SUPER_ADMIN_OWNER_FIRST_NAME}`}
              </h2>
              <p>
                {isArabic
                  ? 'تم التحقق من الاسم والإيميل ورقم الهاتف؛ اختر الصفة وأكد الدخول إلى صفحتك'
                  : 'Identity verified; choose your role and confirm entry to your page'}
              </p>
            </div>
            <button
              type="button"
              className="tavila-view-all"
              onClick={() => setShowOwnerRoleConfirmation(false)}
            >
              {isArabic ? 'إغلاق' : 'Close'} <X size={13} />
            </button>
          </div>

          <div className="tavila-role-row">
            <button
              type="button"
              className={`tavila-role-chip ${pendingOwnerRoleChoice === 'super_admin' ? 'active' : ''}`}
              onClick={() => setPendingOwnerRoleChoice('super_admin')}
            >
              {isArabic ? 'المدير العام' : 'General Manager'}
            </button>
            <button
              type="button"
              className={`tavila-role-chip ${pendingOwnerRoleChoice === 'management' ? 'active' : ''}`}
              onClick={() => setPendingOwnerRoleChoice('management')}
            >
              {isArabic ? 'الإدارة' : 'Management'}
            </button>
            <button
              type="button"
              className={`tavila-role-chip ${pendingOwnerRoleChoice === 'merchant' ? 'active' : ''}`}
              onClick={() => setPendingOwnerRoleChoice('merchant')}
            >
              {isArabic ? 'التاجر' : 'Merchant'}
            </button>
            <button
              type="button"
              className={`tavila-role-chip ${pendingOwnerRoleChoice === 'courier' ? 'active' : ''}`}
              onClick={() => setPendingOwnerRoleChoice('courier')}
            >
              {isArabic ? 'التوصيل (مندوب)' : 'Courier'}
            </button>
            <button
              type="button"
              className={`tavila-role-chip ${pendingOwnerRoleChoice === 'delivery_company' ? 'active' : ''}`}
              onClick={() => setPendingOwnerRoleChoice('delivery_company')}
            >
              {isArabic ? 'شركات التوصيل' : 'Delivery Companies'}
            </button>
          </div>

          <div style={{ display: 'flex', gap: 6, justifyContent: 'center', marginTop: 8, flexWrap: 'wrap' }}>
            <button type="button" className="tavila-primary" onClick={handleConfirmOwnerRoleEntry}>
              {isArabic ? 'تأكيد الدخول إلى صفحتي' : 'Confirm Entry to My Page'}
            </button>
            <button type="button" className="tavila-role-chip" onClick={handleLogoutRole}>
              {isArabic ? 'تسجيل خروج' : 'Logout'}
            </button>
          </div>
        </section>
      )}

      {activeRoleWorkspace === 'super_admin' && isAuthorizedOwner && (
        <section className="tavila-workspace-box">
          <div className="tavila-section-head">
            <div>
              <h2>
                {isArabic
                  ? `صفحة المدير العام — ${SUPER_ADMIN_OWNER_FIRST_NAME}`
                  : `General Manager Page — ${SUPER_ADMIN_OWNER_FIRST_NAME}`}
              </h2>
              <p>
                {isArabic ? 'صفحة المدير العام الخاصة' : 'Private General Manager Page'}
              </p>
            </div>
            <div style={{ display: 'flex', gap: 5 }}>
              <button type="button" className="tavila-view-all" onClick={handleLogoutRole}>
                {isArabic ? 'تسجيل خروج' : 'Logout'}
              </button>
              <button type="button" className="tavila-view-all" onClick={() => setActiveRoleWorkspace(null)}>
                {isArabic ? 'إغلاق' : 'Close'} <X size={13} />
              </button>
            </div>
          </div>

          {!superAdminUnlocked ? (
            <form onSubmit={handleUnlockSuperAdmin} style={{ display: 'grid', gap: 6 }}>
              <input
                type="password"
                autoComplete="current-password"
                required
                className="tavila-input"
                value={adminPinInput}
                onChange={(e) => setAdminPinInput(e.target.value)}
                placeholder={isArabic ? 'الرقم السري للمدير العام' : 'Super Admin PIN'}
              />
              <input
                type="text"
                required
                className="tavila-input"
                value={adminGoogleCodeInput}
                onChange={(e) => setAdminGoogleCodeInput(e.target.value)}
                placeholder={isArabic ? 'كود جوجل للفتح' : 'Google unlock code'}
              />
              <button type="submit" className="tavila-primary">
                {isArabic ? 'فتح صفحة المدير العام' : 'Unlock General Manager Page'}
              </button>
            </form>
          ) : (
            <>
              <div className="tavila-role-row">
                <button
                  type="button"
                  className={`tavila-role-chip ${superAdminTab === 'products_manager' ? 'active' : ''}`}
                  onClick={() => setSuperAdminTab('products_manager')}
                >
                  {isArabic ? 'إضافة وتعديل المنتجات والأقسام' : 'Add & Edit Products'}
                </button>
                <button
                  type="button"
                  className={`tavila-role-chip ${superAdminTab === 'subscribers' ? 'active' : ''}`}
                  onClick={() => setSuperAdminTab('subscribers')}
                >
                  {isArabic ? 'المشتركون (تجار/عملاء/مناديب/شركات)' : 'Subscribers'}
                </button>
                <button
                  type="button"
                  className={`tavila-role-chip ${superAdminTab === 'orders' ? 'active' : ''}`}
                  onClick={() => setSuperAdminTab('orders')}
                >
                  {isArabic ? 'الطلبات' : 'Orders'}
                </button>
                <button
                  type="button"
                  className={`tavila-role-chip ${superAdminTab === 'delivered' ? 'active' : ''}`}
                  onClick={() => setSuperAdminTab('delivered')}
                >
                  {isArabic ? 'ما تم تسليمه' : 'Delivered'}
                </button>
                <button
                  type="button"
                  className={`tavila-role-chip ${superAdminTab === 'returned' ? 'active' : ''}`}
                  onClick={() => setSuperAdminTab('returned')}
                >
                  {isArabic ? 'ما تم إرجاعه' : 'Returned'}
                </button>
                <button
                  type="button"
                  className={`tavila-role-chip ${superAdminTab === 'accounts' ? 'active' : ''}`}
                  onClick={() => setSuperAdminTab('accounts')}
                >
                  {isArabic ? 'الحسابات والتقرير والرسم البياني' : 'Accounts & Chart'}
                </button>
                <button
                  type="button"
                  className={`tavila-role-chip ${superAdminTab === 'ledger' ? 'active' : ''}`}
                  onClick={() => setSuperAdminTab('ledger')}
                >
                  {isArabic ? 'دفتر الأستاذ اليومي والعام' : 'Daily & General Ledger'}
                </button>
                <button
                  type="button"
                  className={`tavila-role-chip ${superAdminTab === 'pnl' ? 'active' : ''}`}
                  onClick={() => setSuperAdminTab('pnl')}
                >
                  {isArabic ? 'الفترة والمكسب والخسارة' : 'Period P&L'}
                </button>
              </div>

              {superAdminTab === 'products_manager' &&
                renderProductAddEditSection(
                  isArabic
                    ? 'إضافة وتعديل المنتجات داخل الأقسام الرئيسية والفرعية (المدير العام)'
                    : 'Add & Edit Products Across Categories (General Manager)'
                )}

              <div className="tavila-order-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                  <strong>{isArabic ? 'قنوات الاستلام المخفية (إنستا / المحفظة)' : 'Hidden Payment Channels'}</strong>
                  <button
                    type="button"
                    className="tavila-role-chip"
                    onClick={() => setShowHiddenChannelsForGM((v) => !v)}
                  >
                    {showHiddenChannelsForGM ? (isArabic ? 'إخفاء' : 'Hide') : (isArabic ? 'إظهار' : 'Show')}
                  </button>
                </div>
                {showHiddenChannelsForGM && (
                  <p style={{ margin: '4px 0' }}>
                    InstaPay: <strong>{hiddenInstaPayNumber}</strong> | Wallet: <strong>{hiddenWalletNumber}</strong>
                  </p>
                )}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 5, marginTop: 4 }}>
                  <input
                    type="tel"
                    className="tavila-input"
                    value={newInstaPayDraft}
                    onChange={(e) => setNewInstaPayDraft(sanitizeInput(e.target.value))}
                    placeholder={isArabic ? 'رقم إنستا' : 'InstaPay'}
                  />
                  <input
                    type="tel"
                    className="tavila-input"
                    value={newWalletDraft}
                    onChange={(e) => setNewWalletDraft(sanitizeInput(e.target.value))}
                    placeholder={isArabic ? 'رقم المحفظة' : 'Wallet'}
                  />
                  <button
                    type="button"
                    className="tavila-role-chip active"
                    onClick={() => {
                      setHiddenInstaPayNumber(newInstaPayDraft);
                      setHiddenWalletNumber(newWalletDraft);
                      recordAuditEntry('تحديث أرقام إنستا والمحفظة بواسطة المدير العام');
                    }}
                  >
                    {isArabic ? 'تحديث' : 'Update'}
                  </button>
                </div>

                <div style={{ display: 'grid', gap: 5, marginTop: 8, paddingTop: 6, borderTop: '1px solid #f1e5dc' }}>
                  <input
                    type="text"
                    className="tavila-input"
                    value={newAdminPinDraft}
                    onChange={(e) => setNewAdminPinDraft(sanitizeInput(e.target.value))}
                    placeholder={isArabic ? 'كود دخول الإدارة الجديد' : 'New admin PIN'}
                  />
                  <label style={{ fontSize: 10.5, fontWeight: 700 }}>
                    <input
                      type="checkbox"
                      checked={gmailApprovalChecked}
                      onChange={(e) => setGmailApprovalChecked(e.target.checked)}
                    />{' '}
                    {isArabic ? 'تأكيد الموافقة من بريد Gmail' : 'Confirm Gmail approval'}
                  </label>
                  <button
                    type="button"
                    className="tavila-role-chip"
                    onClick={() => {
                      if (gmailApprovalChecked && newAdminPinDraft.trim().length >= 4) {
                        setActiveAdminPin(newAdminPinDraft.trim());
                        setNewAdminPinDraft('');
                        setGmailApprovalChecked(false);
                        recordAuditEntry('تغيير كود دخول الإدارة بتأكيد Gmail');
                      }
                    }}
                  >
                    {isArabic ? 'حفظ كود الإدارة الجديد' : 'Save New Admin PIN'}
                  </button>
                </div>
              </div>

              {superAdminTab === 'subscribers' && (
                <div style={{ fontSize: 11.5 }}>
                  <p>
                    <strong>{isArabic ? 'العميل المسجل:' : 'Customer:'}</strong>{' '}
                    {customerSub.name || '-'} | {customerSub.phone || '-'} | {customerSub.email || '-'}
                  </p>
                  {partnerRecords.map((p) => (
                    <div className="tavila-order-card" key={p.id}>
                      <strong>{p.role}</strong> — {p.name} | {p.phone} | {p.whatsapp || '-'} | {p.email || '-'}
                    </div>
                  ))}
                  {partnerRecords.length === 0 && (
                    <p style={{ color: '#777' }}>{isArabic ? 'لا توجد سجلات شركاء مضافة بعد.' : 'No partner records yet.'}</p>
                  )}
                </div>
              )}

              {superAdminTab === 'orders' &&
                deliveryOrders.map((ord) => {
                  const adj = orderFinancialAdj[ord.id] || {
                    discount: 0,
                    bonus: 0,
                    settledToTavila: ord.settledToManagement
                  };
                  const netAmount = ord.amount - adj.discount + adj.bonus;
                  return (
                    <div className="tavila-order-card" key={ord.id}>
                      <strong>{ord.id}</strong> — {ord.customerName} | {ord.itemSummary} |{' '}
                      {formatMoney(language, netAmount)} | {isArabic ? 'المندوب:' : 'Courier:'}{' '}
                      {ord.courierName}
                      <div className="tavila-role-row">
                        <button
                          type="button"
                          className="tavila-role-chip"
                          onClick={() =>
                            setOrderFinancialAdj((prev) => ({
                              ...prev,
                              [ord.id]: { ...adj, discount: adj.discount + 10 }
                            }))
                          }
                        >
                          {isArabic ? 'خصم 10' : 'Discount 10'}
                        </button>
                        <button
                          type="button"
                          className="tavila-role-chip"
                          onClick={() =>
                            setOrderFinancialAdj((prev) => ({
                              ...prev,
                              [ord.id]: { ...adj, bonus: adj.bonus + 10 }
                            }))
                          }
                        >
                          {isArabic ? 'إضافة 10' : 'Bonus 10'}
                        </button>
                        <button
                          type="button"
                          className={`tavila-role-chip ${adj.settledToTavila ? 'active' : ''}`}
                          onClick={() =>
                            setOrderFinancialAdj((prev) => ({
                              ...prev,
                              [ord.id]: { ...adj, settledToTavila: !adj.settledToTavila }
                            }))
                          }
                        >
                          {isArabic ? 'اعتماد التسوية' : 'Approve Settlement'}
                        </button>
                      </div>
                    </div>
                  );
                })}

              {superAdminTab === 'delivered' &&
                deliveredOrders.map((ord) => (
                  <div className="tavila-order-card" key={ord.id}>
                    <strong>{ord.id}</strong> — {ord.customerName} |{' '}
                    {isArabic ? 'تم التسليم بواسطة:' : 'Delivered by:'} {ord.courierName} |{' '}
                    {formatMoney(language, ord.amount)}
                  </div>
                ))}

              {superAdminTab === 'returned' &&
                returnedOrders.map((ord) => (
                  <div className="tavila-order-card" key={ord.id}>
                    <strong>{ord.id}</strong> — {ord.customerName} |{' '}
                    {isArabic ? 'مرتجع من:' : 'From:'} {ord.merchantName} |{' '}
                    {formatMoney(language, ord.amount)}
                  </div>
                ))}

              {superAdminTab === 'accounts' && (
                <div style={{ fontSize: 11.5 }}>
                  <p>
                    {isArabic
                      ? `إجمالي المبيعات والتحصيل: ${formatMoney(language, totalSalesAmount)} | رسوم التوصيل: ${formatMoney(language, totalDeliveryFees)}`
                      : `Total sales: ${formatMoney(language, totalSalesAmount)} | Delivery fees: ${formatMoney(language, totalDeliveryFees)}`}
                  </p>
                  {deliveryOrders.map((ord) => (
                    <div className="tavila-order-card" key={ord.id}>
                      <div>
                        <strong>{ord.id}</strong> — {isArabic ? 'العميل:' : 'Customer:'}{' '}
                        {ord.customerName} | {isArabic ? 'التاجر:' : 'Merchant:'} {ord.merchantName}{' '}
                        | {isArabic ? 'المندوب:' : 'Courier:'} {ord.courierName}
                      </div>
                      <div>
                        {isArabic ? 'القيمة:' : 'Amount:'} {formatMoney(language, ord.amount)} |{' '}
                        {isArabic ? 'رسوم التوصيل:' : 'Fee:'} {formatMoney(language, ord.deliveryFee)}{' '}
                        | {isArabic ? 'البضائع المستلمة:' : 'Received goods:'} {ord.itemSummary}
                      </div>
                    </div>
                  ))}
                  <div
                    style={{
                      marginTop: 8,
                      padding: 8,
                      borderRadius: 9,
                      background: '#f2f9f0',
                      border: '1px solid #bbf7d0'
                    }}
                  >
                    <strong>{isArabic ? 'رسم بياني لكل العمليات:' : 'Operations Chart:'}</strong>
                    {deliveryOrders.map((ord) => {
                      const pct = Math.min(100, Math.max(15, Math.round((ord.amount / 700) * 100)));
                      return (
                        <div key={ord.id} style={{ marginTop: 4 }}>
                          <span style={{ fontSize: 10.5 }}>
                            {ord.id} ({ord.amount})
                          </span>
                          <div
                            style={{
                              width: '100%',
                              height: 7,
                              background: '#e5e7eb',
                              borderRadius: 6,
                              overflow: 'hidden'
                            }}
                          >
                            <div style={{ width: `${pct}%`, height: '100%', background: '#14532d' }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {superAdminTab === 'ledger' && (
                <div style={{ fontSize: 11.5 }}>
                  <p>
                    <strong>
                      {isArabic
                        ? `دفتر الأستاذ اليومي والعام بتاريخ اليوم (${todayDateString}):`
                        : `Daily & General Ledger (${todayDateString}):`}
                    </strong>
                  </p>
                  {deliveryOrders.map((ord) => (
                    <div className="tavila-order-card" key={ord.id}>
                      {todayDateString} — {ord.id} |{' '}
                      {isArabic ? 'مدين (العميل/التحصيل):' : 'Debit:'}{' '}
                      {formatMoney(language, ord.amount)} |{' '}
                      {isArabic ? 'دائن (التاجر والعمولة):' : 'Credit:'}{' '}
                      {formatMoney(language, ord.amount - ord.deliveryFee)}
                    </div>
                  ))}
                  {securityAlertsLog.map((logItem, idx) => (
                    <div className="tavila-order-card" key={`log-${idx}`}>
                      {logItem}
                    </div>
                  ))}
                </div>
              )}

              {superAdminTab === 'pnl' && (
                <div style={{ display: 'grid', gap: 6, fontSize: 11.5 }}>
                  <p style={{ color: '#14532d', fontWeight: 700, margin: 0 }}>
                    {isArabic
                      ? 'لا يجوز التعديل أو الإضافة في الفترة والمكسب والخسارة إلا للمدير العام فقط.'
                      : 'Period P&L editing/addition is restricted strictly to General Manager.'}
                  </p>
                  <input
                    type="text"
                    className="tavila-input"
                    value={pnlPeriodLabel}
                    onChange={(e) => setPnlPeriodLabel(e.target.value)}
                    placeholder={isArabic ? 'الفترة المالية' : 'Period'}
                  />
                  <input
                    type="number"
                    className="tavila-input"
                    value={pnlRevenues}
                    onChange={(e) => setPnlRevenues(Number(e.target.value) || 0)}
                    placeholder={isArabic ? 'الإيرادات' : 'Revenues'}
                  />
                  <input
                    type="number"
                    className="tavila-input"
                    value={pnlExpenses}
                    onChange={(e) => setPnlExpenses(Number(e.target.value) || 0)}
                    placeholder={isArabic ? 'المصروفات' : 'Expenses'}
                  />
                  <div className="tavila-code-banner">
                    <span>
                      {pnlRevenues >= pnlExpenses
                        ? `${isArabic ? 'صافي المكسب:' : 'Net Profit:'} ${formatMoney(language, pnlRevenues - pnlExpenses)}`
                        : `${isArabic ? 'صافي الخسارة:' : 'Net Loss:'} ${formatMoney(language, pnlExpenses - pnlRevenues)}`}
                    </span>
                  </div>
                </div>
              )}
            </>
          )}
        </section>
      )}

      {activeRoleWorkspace === 'management' &&
        (authenticatedMemberRole === 'management' || isAuthorizedOwner) && (
          <section className="tavila-workspace-box">
            <div className="tavila-section-head">
              <div>
                <h2>
                  {isArabic
                    ? 'صفحة الإدارة (متابعة تشغيلية وإضافة/تعديل المنتجات مع تقليص الصلاحيات المالية)'
                    : 'Management Page (Product Add/Edit & Reduced Financial Permissions)'}
                </h2>
                <p>
                  {isArabic
                    ? 'إضافة وتعديل المنتجات ومتابعة الطلبات والتسليم بدون تعديل مالي مباشر'
                    : 'Add/edit products and track orders without direct financial ledger editing'}
                </p>
              </div>
              <div style={{ display: 'flex', gap: 5 }}>
                <button type="button" className="tavila-view-all" onClick={handleLogoutRole}>
                  {isArabic ? 'تسجيل خروج' : 'Logout'}
                </button>
                <button type="button" className="tavila-view-all" onClick={() => setActiveRoleWorkspace(null)}>
                  {isArabic ? 'إغلاق' : 'Close'} <X size={13} />
                </button>
              </div>
            </div>

            {renderProductAddEditSection(
              isArabic
                ? 'إضافة وتعديل المنتجات داخل الأقسام الرئيسية والفرعية (الإدارة)'
                : 'Add & Edit Products Across Categories (Management)'
            )}

            {deliveryOrders.map((ord) => (
              <div className="tavila-order-card" key={ord.id}>
                <strong>{ord.id}</strong> — {ord.customerName} | {ord.merchantName} | {ord.courierName}{' '}
                | {ord.stage}
              </div>
            ))}
          </section>
        )}

      {activeRoleWorkspace === 'merchant' &&
        (authenticatedMemberRole === 'merchant' || isAuthorizedOwner) && (
          <section className="tavila-workspace-box">
            <div className="tavila-section-head">
              <div>
                <h2>
                  {isArabic
                    ? 'الصفحة الأولى للتاجر — إضافة وتعديل منتج للعميل'
                    : 'Merchant First Page — Add & Edit Customer Product'}
                </h2>
                <p>
                  {isArabic
                    ? 'إضافة وتعديل منتج وسعر ووزن/حجم وتفاصيل وتوفر المخزون بالعدد والصورة؛ لا يُنشر إلا بموافقة الإدارة والمدير'
                    : 'Add/edit product, price, weight/volume, stock count & image; publishes only with Management & GM approval'}
                </p>
              </div>
              <div style={{ display: 'flex', gap: 5 }}>
                <button type="button" className="tavila-view-all" onClick={handleLogoutRole}>
                  {isArabic ? 'تسجيل خروج' : 'Logout'}
                </button>
                <button type="button" className="tavila-view-all" onClick={() => setActiveRoleWorkspace(null)}>
                  {isArabic ? 'إغلاق' : 'Close'} <X size={13} />
                </button>
              </div>
            </div>

            <div
              className="tavila-order-card"
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 6
              }}
            >
              <div>
                <strong>
                  {isArabic
                    ? 'إشعارات الطلبات على الأرقام المعتمدة للتاجر'
                    : 'Merchant Order Notifications'}
                </strong>
                <div>{partnerWhatsapp || partnerPhone || '-'}</div>
              </div>
              <button
                type="button"
                className={`tavila-role-chip ${merchantOrderNotificationsActive ? 'active' : ''}`}
                onClick={() => setMerchantOrderNotificationsActive((v) => !v)}
              >
                {merchantOrderNotificationsActive
                  ? isArabic
                    ? 'مفعّل'
                    : 'Enabled'
                  : isArabic
                    ? 'متوقف'
                    : 'Disabled'}
              </button>
            </div>

            {renderProductAddEditSection(
              isArabic
                ? 'صفحة الإضافة والتعديل للمنتجات داخل الأقسام (التاجر)'
                : 'Product Add & Edit Page Inside Categories (Merchant)'
            )}
          </section>
        )}

      {activeRoleWorkspace === 'customer' && (
        <section className="tavila-workspace-box">
          <div className="tavila-section-head">
            <div>
              <h2>{isArabic ? 'صفحة العميل / المتسوق' : 'Customer / Shopper Page'}</h2>
              <p>
                {isArabic
                  ? `أهلاً بك ${headerFirstNameOnly || customerSub.name || 'متسوق تافيلا'} — نتمنى لك تسوقاً سهلاً وسريعاً.`
                  : `Welcome ${headerFirstNameOnly || customerSub.name || 'TAVILA Shopper'} — have a smooth shopping experience.`}
              </p>
            </div>
            <div style={{ display: 'flex', gap: 5 }}>
              <button type="button" className="tavila-view-all" onClick={handleLogoutRole}>
                {isArabic ? 'تسجيل خروج' : 'Logout'}
              </button>
              <button type="button" className="tavila-view-all" onClick={() => setActiveRoleWorkspace(null)}>
                {isArabic ? 'إغلاق' : 'Close'} <X size={13} />
              </button>
            </div>
          </div>
          <p style={{ fontSize: 11.5 }}>
            {isArabic ? 'البيانات:' : 'Details:'} {customerSub.name || '-'} |{' '}
            {customerSub.phone || '-'} | {customerSub.email || '-'} | {customerSub.address || '-'}
          </p>
          <p style={{ fontSize: 11.5 }}>
            {isArabic ? 'آخر ما توقفت عنده:' : 'Last position:'}{' '}
            <strong>{customerSub.lastVisitedSection}</strong>
          </p>
          {deliveryOrders.slice(0, 2).map((ord) => (
            <div className="tavila-order-card" key={ord.id}>
              <strong>{ord.id}</strong> — {ord.itemSummary} | {formatMoney(language, ord.amount)} |{' '}
              {isArabic ? 'المندوب:' : 'Courier:'} {ord.courierName} | {ord.stage}
            </div>
          ))}
          <div
            style={{
              display: 'flex',
              gap: 6,
              marginTop: 8,
              flexWrap: 'wrap',
              justifyContent: 'center'
            }}
          >
            <button type="button" className="tavila-primary" onClick={goToProducts}>
              {isArabic ? 'رجوع للتسوق' : 'Back to shopping'}
            </button>
            <button type="button" className="tavila-role-chip" onClick={goToHome}>
              {isArabic ? 'الصفحة الرئيسية' : 'Home page'}
            </button>
          </div>
        </section>
      )}

      {(activeRoleWorkspace === 'courier' || activeRoleWorkspace === 'delivery_company') &&
        (authenticatedMemberRole === activeRoleWorkspace || isAuthorizedOwner) && (
          <section className="tavila-workspace-box">
            <div className="tavila-section-head">
              <div>
                <h2>
                  {activeRoleWorkspace === 'courier'
                    ? isArabic
                      ? 'صفحة مندوب التوصيل الخاصة'
                      : 'Courier Private Page'
                    : isArabic
                      ? 'صفحة شركة التوصيل الخاصة'
                      : 'Delivery Company Private Page'}
                </h2>
                <p>
                  {activeRoleWorkspace === 'courier'
                    ? isArabic
                      ? `المندوب: ${selectedCourierName}`
                      : `Courier: ${selectedCourierName}`
                    : isArabic
                      ? `الشركة: ${selectedDeliveryCompanyName}`
                      : `Company: ${selectedDeliveryCompanyName}`}
                </p>
              </div>
              <div style={{ display: 'flex', gap: 5 }}>
                <button type="button" className="tavila-view-all" onClick={handleLogoutRole}>
                  {isArabic ? 'تسجيل خروج' : 'Logout'}
                </button>
                <button type="button" className="tavila-view-all" onClick={() => setActiveRoleWorkspace(null)}>
                  {isArabic ? 'إغلاق' : 'Close'} <X size={13} />
                </button>
              </div>
            </div>

            <div
              className="tavila-order-card"
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 6
              }}
            >
              <div>
                <strong>
                  {isArabic
                    ? 'إشعارات الطلبات على الأرقام المعتمدة للمندوب'
                    : 'Courier Order Notifications'}
                </strong>
                <div>{partnerWhatsapp || partnerPhone || '-'}</div>
              </div>
              <button
                type="button"
                className={`tavila-role-chip ${courierOrderNotificationsActive ? 'active' : ''}`}
                onClick={() => setCourierOrderNotificationsActive((v) => !v)}
              >
                {courierOrderNotificationsActive
                  ? isArabic
                    ? 'مفعّل'
                    : 'Enabled'
                  : isArabic
                    ? 'متوقف'
                    : 'Disabled'}
              </button>
            </div>

            {activeRoleWorkspace === 'courier' ? (
              <select
                className="tavila-input"
                value={selectedCourierName}
                onChange={(e) => setSelectedCourierName(e.target.value)}
              >
                <option value="كابتن كريم حسن">كابتن كريم حسن</option>
                <option value="كابتن يوسف عادل">كابتن يوسف عادل</option>
              </select>
            ) : (
              <select
                className="tavila-input"
                value={selectedDeliveryCompanyName}
                onChange={(e) => setSelectedDeliveryCompanyName(e.target.value)}
              >
                <option value="شركة السريع للتوصيل">شركة السريع للتوصيل</option>
                <option value="شركة الدلتا اللوجستية">شركة الدلتا اللوجستية</option>
              </select>
            )}

            {deliveryOrders
              .filter((o) =>
                activeRoleWorkspace === 'courier'
                  ? o.courierName === selectedCourierName
                  : o.deliveryCompanyName === selectedDeliveryCompanyName
              )
              .map((ord) => {
                const netToManagement = ord.amount - ord.deliveryFee;
                return (
                  <div
                    key={ord.id}
                    className={`tavila-order-card ${highlightedOrderIds[ord.id] ? 'highlighted' : ''}`}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 6
                      }}
                    >
                      <strong>
                        {ord.id} — {ord.customerName}
                      </strong>
                      <label style={{ fontSize: 10.5, fontWeight: 700 }}>
                        <input
                          type="checkbox"
                          checked={Boolean(highlightedOrderIds[ord.id])}
                          onChange={() => toggleHighlightOrder(ord.id)}
                        />{' '}
                        {isArabic ? 'تظليل العملية' : 'Highlight'}
                      </label>
                    </div>
                    <div>
                      {isArabic ? 'التاجر وموقعه:' : 'Merchant & location:'} {ord.merchantName} (
                      {ord.merchantLocation})
                    </div>
                    <div>
                      {isArabic ? 'القيمة:' : 'Amount:'} {formatMoney(language, ord.amount)} |{' '}
                      {isArabic ? 'رسوم التوصيل:' : 'Fee:'}{' '}
                      {formatMoney(language, ord.deliveryFee)} |{' '}
                      {isArabic ? 'الصافي للإدارة بعد خصم الرسوم:' : 'Net to management:'}{' '}
                      {formatMoney(language, netToManagement)}
                    </div>
                    <div className="tavila-role-row">
                      <button
                        type="button"
                        className={`tavila-role-chip ${ord.stage === 'approved_with_merchant' ? 'active' : ''}`}
                        onClick={() => updateOrderStage(ord.id, 'approved_with_merchant')}
                      >
                        {isArabic
                          ? 'الموافقة على الأوردر ببياناته ومكان التاجر وموقعه'
                          : 'Approve order'}
                      </button>
                      <button
                        type="button"
                        className={`tavila-role-chip ${ord.stage === 'heading_to_merchant' ? 'active' : ''}`}
                        onClick={() => updateOrderStage(ord.id, 'heading_to_merchant')}
                      >
                        {isArabic ? 'الذهاب لاستلامه من التاجر' : 'Heading to merchant'}
                      </button>
                      <button
                        type="button"
                        className={`tavila-role-chip ${ord.stage === 'picked_up_from_merchant' ? 'active' : ''}`}
                        onClick={() => updateOrderStage(ord.id, 'picked_up_from_merchant')}
                      >
                        {isArabic ? 'استلامه من التاجر' : 'Picked up'}
                      </button>
                      <button
                        type="button"
                        className={`tavila-role-chip ${ord.stage === 'on_the_way' ? 'active' : ''}`}
                        onClick={() => updateOrderStage(ord.id, 'on_the_way')}
                      >
                        {isArabic ? 'في الطريق' : 'On the way'}
                      </button>
                      <button
                        type="button"
                        className={`tavila-role-chip ${ord.stage === 'delivered_to_customer' ? 'active' : ''}`}
                        onClick={() => updateOrderStage(ord.id, 'delivered_to_customer')}
                      >
                        {isArabic ? 'تسليمه للعميل' : 'Delivered'}
                      </button>
                      <button
                        type="button"
                        className={`tavila-role-chip ${ord.stage === 'cash_collected' ? 'active' : ''}`}
                        onClick={() => updateOrderStage(ord.id, 'cash_collected')}
                      >
                        {isArabic
                          ? `تحصيل الأموال (${formatMoney(language, ord.amount)})`
                          : 'Collect cash'}
                      </button>
                      <button
                        type="button"
                        className={`tavila-role-chip ${ord.stage === 'settled_to_management_net_fee' ? 'active' : ''}`}
                        onClick={() =>
                          updateOrderStage(ord.id, 'settled_to_management_net_fee')
                        }
                      >
                        {isArabic
                          ? `تسليمها للإدارة مخصوماً منها رسوم التوصيل (${formatMoney(language, netToManagement)})`
                          : 'Settle net'}
                      </button>
                    </div>
                  </div>
                );
              })}
          </section>
        )}

      {showStorefrontCatalogSection && currentPath !== '/products' && (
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

      {showStorefrontHomeBlocks && (
        <section className="tavila-section">
          <div className="tavila-section-head">
            <div>
              <h2>{isArabic ? 'كل الأقسام الرئيسية' : 'Main Categories'}</h2>
            </div>
            <button type="button" className="tavila-view-all" onClick={() => setSearch('')}>
              {isArabic ? 'عرض الكل' : 'View all'}
            </button>
          </div>

          <div className="tavila-category-grid-3x3">
            {filteredCategories.map((category) => {
              const subtitle = categorySubtitles[category.name];
              return (
                <button
                  type="button"
                  className="tavila-category-tile"
                  key={category.name}
                  onClick={() => openCategory(category.name)}
                >
                  <img
                    src={getDisplayCategoryPhoto(category.name)}
                    alt={getDisplayCategoryName(category.name)}
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.src = LOGO_IMAGE;
                    }}
                  />
                  <strong>{getDisplayCategoryName(category.name)}</strong>
                  <small>
                    {subtitle ? subtitle[language] : isArabic ? 'اكتشف المنتجات' : 'Explore products'}
                  </small>
                </button>
              );
            })}
          </div>

          <div className="tavila-top-cta-wrap">
            <button
              type="button"
              className="tavila-primary tavila-top-cta-btn"
              onClick={goToProducts}
            >
              {isArabic ? 'ابدأ التسوق' : 'Start Shopping'} <ArrowLeft size={15} />
            </button>
          </div>
        </section>
      )}

      {showStorefrontCatalogSection && selectedCategory && (
        <section className="tavila-category-panel">
          <div className="tavila-section-head">
            <div>
              <h2>{getDisplayCategoryName(selectedCategory)}</h2>
              <p>
                {isArabic
                  ? 'اختر القسم الفرعي أو تصفح كل المنتجات'
                  : 'Choose a subcategory or browse all products'}
              </p>
            </div>
            <button type="button" className="tavila-view-all" onClick={closeCategory}>
              {isArabic ? 'إغلاق' : 'Close'} <X size={13} />
            </button>
          </div>

          <div
            style={{
              display: 'flex',
              gap: 6,
              overflowX: 'auto',
              padding: '3px 0 8px',
              justifyContent: 'center'
            }}
          >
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
            {availableSubcategories.map((subcategory) => (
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

      {showStorefrontCatalogSection && (
        <section className="tavila-section" id="products">
          <div className="tavila-section-head">
            <div>
              <h2>
                {currentPath === '/products'
                  ? isArabic
                    ? 'كل منتجات تافيلا'
                    : 'All TAVILA Products'
                  : selectedSubcategory ||
                    (selectedCategory
                      ? isArabic
                        ? `منتجات ${getDisplayCategoryName(selectedCategory)}`
                        : getDisplayCategoryName(selectedCategory)
                      : isArabic
                        ? 'منتجات تهمك'
                        : 'Products for you')}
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
                {isArabic ? 'عرض الكل' : 'View all'} <ArrowLeft size={13} />
              </button>
            )}
          </div>

          {currentPath !== '/products' && !selectedCategory && !search && (
            <div className="tavila-featured-strip">
              {filteredProducts.slice(0, 14).map((item) => (
                <article className="tavila-product-card" key={`featured-${item.id}`}>
                  <img
                    src={resolveSafeImage(item.image || categoryImages[item.category], LOGO_IMAGE)}
                    alt={item.name}
                    loading="lazy"
                    onError={(event) => {
                      event.currentTarget.src = resolveSafeImage(categoryImages[item.category], LOGO_IMAGE);
                    }}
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
                      <Plus size={12} style={{ verticalAlign: 'middle' }} />{' '}
                      {canAddToCart(item)
                        ? isArabic
                          ? 'أضف للسلة'
                          : 'Add to cart'
                        : isArabic
                          ? 'غير متاح'
                          : 'Unavailable'}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}

          {(currentPath === '/products' || selectedCategory || search) && (
            <div className="tavila-product-grid">
              {filteredProducts.map((item) => (
                <article className="tavila-product-card" key={item.id}>
                  <img
                    src={resolveSafeImage(item.image || categoryImages[item.category], LOGO_IMAGE)}
                    alt={item.name}
                    loading="lazy"
                    onError={(event) => {
                      event.currentTarget.src = resolveSafeImage(categoryImages[item.category], LOGO_IMAGE);
                    }}
                  />
                  <div className="tavila-product-card-body">
                    <h3>{item.name}</h3>
                    <p style={{ color: '#888', fontSize: 9.5, margin: '2px 0' }}>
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
                      <Plus size={12} style={{ verticalAlign: 'middle' }} />{' '}
                      {canAddToCart(item)
                        ? isArabic
                          ? 'أضف للسلة'
                          : 'Add to cart'
                        : item.availability === 'out_of_stock'
                          ? isArabic
                            ? 'غير متاح حاليًا'
                            : 'Out of stock'
                          : isArabic
                            ? 'قريبًا'
                            : 'Coming soon'}
                    </button>
                  </div>
                </article>
              ))}
              {filteredProducts.length === 0 && (
                <p style={{ gridColumn: '1/-1', color: '#888', textAlign: 'center', padding: 14 }}>
                  {isArabic
                    ? 'لا توجد منتجات مطابقة للبحث الحالي.'
                    : 'No products match your search.'}
                </p>
              )}
            </div>
          )}
        </section>
      )}

      {selectedProduct && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={isArabic ? 'تفاصيل المنتج' : 'Product details'}
          onClick={(event) => {
            if (event.target === event.currentTarget) closeProductDetails();
          }}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 10040,
            background: '#0008',
            display: 'grid',
            placeItems: 'center',
            padding: 14
          }}
        >
          <div
            style={{
              width: '100%',
              maxWidth: 410,
              maxHeight: '88vh',
              overflowY: 'auto',
              background: '#fff',
              borderRadius: 16,
              padding: 14,
              textAlign: 'center'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ color: '#14532d', fontSize: 17, margin: 0 }}>
                {isArabic ? 'تفاصيل المنتج' : 'Product details'}
              </h2>
              <button
                type="button"
                onClick={closeProductDetails}
                aria-label={isArabic ? 'إغلاق' : 'Close'}
              >
                <X />
              </button>
            </div>
            <img
              src={resolveSafeImage(
                selectedProduct.image || categoryImages[selectedProduct.category],
                LOGO_IMAGE
              )}
              alt={selectedProduct.name}
              loading="lazy"
              onError={(event) => {
                event.currentTarget.src = LOGO_IMAGE;
              }}
              style={{
                width: '100%',
                height: 165,
                objectFit: 'contain',
                background: '#fafafa',
                borderRadius: 10,
                marginTop: 8
              }}
            />
            <h3 style={{ marginTop: 10, marginBottom: 4 }}>{selectedProduct.name}</h3>
            <p style={{ color: '#777', lineHeight: 1.65, fontSize: 12, margin: 0 }}>
              {isArabic ? 'القسم: ' : 'Category: '}
              {getDisplayCategoryName(selectedProduct.category)}
              <br />
              {isArabic ? 'القسم الفرعي: ' : 'Subcategory: '}
              {selectedProduct.subcategory || (isArabic ? 'غير محدد' : 'Not specified')}
              <br />
              {isArabic ? 'العلامة التجارية: ' : 'Brand: '}
              {selectedProduct.brand || (isArabic ? 'غير محددة' : 'Not specified')}
              <br />
              {isArabic ? 'العبوة / الوزن: ' : 'Pack / Weight: '}
              {selectedProduct.packSize || (isArabic ? 'غير محدد' : 'Not specified')}
            </p>
            <ProductPrice item={selectedProduct} language={language} />
            <button
              type="button"
              className="tavila-primary"
              style={{ width: '100%', marginTop: 10 }}
              disabled={!canAddToCart(selectedProduct)}
              onClick={() => {
                addToCart(selectedProduct.id);
                closeProductDetails();
              }}
            >
              <Plus size={15} />{' '}
              {canAddToCart(selectedProduct)
                ? isArabic
                  ? 'أضف للسلة'
                  : 'Add to cart'
                : isArabic
                  ? 'غير متاح حاليًا'
                  : 'Currently unavailable'}
            </button>
          </div>
        </div>
      )}

      {showCart && (
        <section className="tavila-cart-section" ref={cartSectionRef} id="cart">
          <div className="tavila-section-head">
            <h2>{isArabic ? 'سلة مشترياتك' : 'Your cart'}</h2>
            <button type="button" className="tavila-view-all" onClick={() => setShowCart(false)}>
              {isArabic ? 'إغلاق' : 'Close'} <X size={13} />
            </button>
          </div>

          {cartItems.length === 0 ? (
            <p style={{ color: '#777', fontSize: 12 }}>
              {isArabic
                ? 'السلة فارغة حاليًا. أضف بعض المنتجات لتبدأ التسوق.'
                : 'Your cart is empty. Add products to start shopping.'}
            </p>
          ) : (
            <>
              {cartItems.map((item) => (
                <div className="tavila-cart-line" key={item.id}>
                  <div style={{ minWidth: 0 }}>
                    <strong style={{ fontSize: 12 }}>{item.name}</strong>
                    <p style={{ color: '#14532d', fontSize: 11.5, margin: '3px 0' }}>
                      {item.price === null
                        ? isArabic
                          ? 'السعر يحدد عند الطلب'
                          : 'Price on request'
                        : formatMoney(language, item.price * cart[item.id])}
                    </p>
                  </div>
                  <div className="tavila-quantity">
                    <button
                      type="button"
                      onClick={() => changeQuantity(item.id, -1)}
                      aria-label={isArabic ? 'تقليل' : 'Decrease'}
                    >
                      <Minus size={13} />
                    </button>
                    <strong>{cart[item.id]}</strong>
                    <button
                      type="button"
                      onClick={() => changeQuantity(item.id, 1)}
                      aria-label={isArabic ? 'زيادة' : 'Increase'}
                    >
                      <Plus size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.id)}
                      aria-label={isArabic ? 'حذف' : 'Remove'}
                      style={{ border: 0, color: '#dc2626', background: 'transparent' }}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              ))}

              <h3 style={{ color: '#14532d', marginTop: 10, fontSize: 14 }}>
                {isArabic ? 'إجمالي المنتجات محددة السعر: ' : 'Priced products total: '}
                {formatMoney(language, knownTotal)}
              </h3>

              <p style={{ color: '#666', fontSize: 11, margin: '3px 0' }}>
                {isArabic
                  ? `الحد الأدنى المسموح لتأكيد السلة وتفعيل الأوردر: ${MIN_ORDER_TOTAL} جنيه.`
                  : `Minimum order total required: ${MIN_ORDER_TOTAL}.`}
              </p>

              {cartWarning && (
                <p
                  style={{
                    color: '#9a3412',
                    background: '#fff0e5',
                    border: '1px solid #fed7aa',
                    padding: 8,
                    borderRadius: 9,
                    fontSize: 11.5,
                    fontWeight: 700
                  }}
                >
                  {cartWarning}
                </p>
              )}

              {pendingPriceCount > 0 && (
                <p
                  style={{
                    color: '#9a3412',
                    background: '#fff0e5',
                    padding: 8,
                    borderRadius: 9,
                    fontSize: 11.5,
                    lineHeight: 1.6
                  }}
                >
                  {isArabic
                    ? `يوجد ${pendingPriceCount} قطعة بانتظار تحديد السعر. الإجمالي النهائي غير محسوب بعد.`
                    : `${pendingPriceCount} item(s) are awaiting price confirmation. The final total is not calculated yet.`}
                </p>
              )}

              <button
                type="button"
                className="tavila-primary"
                style={{ width: '100%', marginTop: 8 }}
                onClick={goToCheckout}
              >
                {isArabic ? 'استكمال بيانات الطلب' : 'Continue to checkout'}{' '}
                <ArrowLeft size={15} />
              </button>
            </>
          )}
        </section>
      )}

      {showStorefrontHomeBlocks && (
        <section className="tavila-nearby-compact" aria-label={isArabic ? 'متاجر قريبة منك' : 'Nearby stores'}>
          <div className="tavila-nearby-compact-head">
            <strong>
              <MapPin size={12} style={{ verticalAlign: 'middle', color: '#f97316' }} />{' '}
              {isArabic ? 'متاجر قريبة منك' : 'Nearby stores'}
            </strong>
            <button type="button" className="tavila-view-all" onClick={handleRefreshNearbyStores}>
              {isRefreshingStores
                ? isArabic
                  ? 'جارٍ التحديث...'
                  : 'Updating...'
                : isArabic
                  ? 'تحديث'
                  : 'Refresh'}
            </button>
          </div>
          <div className="tavila-nearby-compact-grid">
            {nearbyStores.map((store) => (
              <div className="tavila-store-mini-card" key={store.id}>
                <div className="tavila-store-mini-name">
                  {isArabic ? store.nameAr : store.nameEn}
                </div>
                <div className="tavila-store-mini-tags">
                  <span className={`tavila-mini-tag ${store.isActive ? 'active' : 'inactive'}`}>
                    {store.isActive
                      ? isArabic
                        ? 'نشط'
                        : 'Active'
                      : isArabic
                        ? 'غير نشط'
                        : 'Inactive'}
                  </span>
                  <span className={`tavila-mini-tag ${store.isSubscribed ? 'sub' : 'inactive'}`}>
                    {store.isSubscribed
                      ? isArabic
                        ? 'مشترك'
                        : 'Subscribed'
                      : isArabic
                        ? 'غير مشترك'
                        : 'Unsubscribed'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="tavila-benefits">
        <div>
          <Truck size={18} />
          <strong>{isArabic ? 'توصيل سهل' : 'Easy delivery'}</strong>
          <p>{isArabic ? 'إلى عنوانك' : 'To your address'}</p>
        </div>
        <div>
          <ShieldCheck size={18} />
          <strong>{isArabic ? 'تسوق بثقة' : 'Shop with confidence'}</strong>
          <p>{isArabic ? 'اختيارات متنوعة' : 'More choices'}</p>
        </div>
        <div>
          <Headset size={18} />
          <strong>{isArabic ? 'خدمة العملاء' : 'Customer care'}</strong>
          <p>{isArabic ? 'دعم ومساعدة' : 'Help and support'}</p>
        </div>
      </section>

      <footer className="tavila-footer">
        <strong style={{ color: '#14532d', fontSize: 13.5 }}>TAVILA | تافيلا</strong>
        <p style={{ margin: '2px 0' }}>© TAVILA</p>
      </footer>

      {showSearchIcon && (
        <button
          type="button"
          className="tavila-floating-search"
          aria-label={isArabic ? 'فتح البحث' : 'Open search'}
          aria-expanded={showSearch}
          onClick={() => setShowSearch((value) => !value)}
        >
          <Search size={18} />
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
        <ChevronUp size={18} />
      </button>

      <nav className="tavila-bottom-nav" aria-label={isArabic ? 'التنقل الرئيسي' : 'Main navigation'}>
        <button
          type="button"
          className={`tavila-nav-item ${currentPath === '/' && !showCart ? 'active' : ''}`}
          onClick={goToHome}
        >
          <Home size={18} />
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
          <CreditCard size={18} />
          <span>{isArabic ? 'طرق الدفع' : 'Payment'}</span>
        </button>
        <button
          type="button"
          className="tavila-nav-item cart-nav"
          onClick={() => setShowCart((value) => !value)}
        >
          <ShoppingCart size={18} />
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
          <User size={18} />
          <span>{isArabic ? 'حسابي' : 'Account'}</span>
        </button>
      </nav>

      {bottomPanel && (
        <div className="tavila-panel-backdrop" onClick={() => setBottomPanel(null)}>
          <div className="tavila-panel" dir={direction} onClick={(event) => event.stopPropagation()}>
            <div className="tavila-section-head">
              <h2>
                {bottomPanel === 'account'
                  ? isArabic
                    ? 'اشتراك العميل'
                    : 'Customer Subscription'
                  : bottomPanel === 'payment'
                    ? isArabic
                      ? 'طرق الدفع والبطاقة'
                      : 'Payment & Card'
                    : isArabic
                      ? 'اشتراك الشريك'
                      : 'Partner Subscription'}
              </h2>
              <div style={{ display: 'flex', gap: 5, alignItems: 'center' }}>
                <button type="button" className="tavila-role-chip" onClick={handleExitButtonClick}>
                  {isArabic ? 'تسجيل خروج' : 'Logout'}
                </button>
                <button type="button" className="tavila-view-all" onClick={() => setBottomPanel(null)}>
                  <X size={17} />
                </button>
              </div>
            </div>

            {bottomPanel === 'account' && (
              <>
                {customerConfirmedWelcome ? (
                  <div className="tavila-welcome-card">
                    <img
                      src={LOGO_IMAGE}
                      alt="TAVILA"
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.src = CLEAN_REFERENCE_IMAGE;
                      }}
                      style={{
                        width: 56,
                        height: 56,
                        objectFit: 'contain',
                        margin: '0 auto',
                        borderRadius: 10
                      }}
                    />
                    <h3 style={{ margin: 0, color: '#14532d', fontSize: 16 }}>
                      {isArabic ? 'أهلاً بك في تافيلا' : 'Welcome to TAVILA'}
                    </h3>

                    <input
                      type="text"
                      className="tavila-input"
                      style={{ maxWidth: 280, margin: '0 auto', padding: '6px 9px', fontSize: 11.5 }}
                      value={welcomeSearchQuery}
                      onChange={(e) => setWelcomeSearchQuery(e.target.value)}
                      placeholder={isArabic ? 'بتدور على إيه' : 'What are you looking for'}
                    />

                    {welcomeSearchQuery.trim() && (
                      <div
                        style={{
                          textAlign: 'start',
                          display: 'grid',
                          gap: 5,
                          maxWidth: 340,
                          margin: '0 auto',
                          width: '100%'
                        }}
                      >
                        {products
                          .filter((p) =>
                            normalizeText(p.name).includes(normalizeText(welcomeSearchQuery))
                          )
                          .slice(0, 5)
                          .map((match) => (
                            <button
                              key={match.id}
                              type="button"
                              className="tavila-payment-choice"
                              onClick={() => {
                                setCustomerConfirmedWelcome(false);
                                setBottomPanel(null);
                                openProductDetails(match);
                              }}
                            >
                              <span>{match.name}</span>
                              <span>{match.price !== null ? formatMoney(language, match.price) : ''}</span>
                            </button>
                          ))}
                      </div>
                    )}

                    <button
                      type="button"
                      className="tavila-primary"
                      style={{ maxWidth: 230, margin: '2px auto 0' }}
                      onClick={() => {
                        setCustomerConfirmedWelcome(false);
                        goToHome();
                      }}
                    >
                      {isArabic ? 'الصفحة الرئيسية' : 'Home Page'}
                    </button>
                  </div>
                ) : (
                  <>
                    <form onSubmit={handleCustomerSubscribe} style={{ display: 'grid', gap: 6 }}>
                      <input
                        type="text"
                        required
                        className="tavila-input"
                        value={customerSub.name}
                        onChange={(e) =>
                          setCustomerSub((prev) => ({ ...prev, name: e.target.value }))
                        }
                        placeholder={isArabic ? 'الاسم' : 'Name'}
                      />
                      <input
                        type="email"
                        className="tavila-input"
                        value={customerSub.email}
                        onChange={(e) =>
                          setCustomerSub((prev) => ({ ...prev, email: e.target.value }))
                        }
                        placeholder={
                          isArabic ? 'البريد الإلكتروني (اختياري)' : 'Email (optional)'
                        }
                      />
                      <input
                        type="password"
                        autoComplete="new-password"
                        required
                        className="tavila-input"
                        value={customerSub.password}
                        onChange={(e) =>
                          setCustomerSub((prev) => ({ ...prev, password: e.target.value }))
                        }
                        placeholder={isArabic ? 'الرقم السري' : 'Password'}
                      />
                      <input
                        type="text"
                        required
                        className="tavila-input"
                        value={customerSub.address}
                        onChange={(e) =>
                          setCustomerSub((prev) => ({ ...prev, address: e.target.value }))
                        }
                        placeholder={isArabic ? 'العنوان' : 'Address'}
                      />
                      <input
                        type="tel"
                        required
                        className="tavila-input"
                        value={customerSub.phone}
                        onChange={(e) =>
                          setCustomerSub((prev) => ({ ...prev, phone: e.target.value }))
                        }
                        placeholder={isArabic ? 'رقم الهاتف' : 'Phone number'}
                      />

                      <input
                        type="text"
                        className="tavila-input"
                        value={customerCodeInput}
                        onChange={(e) => setCustomerCodeInput(e.target.value)}
                        placeholder={isArabic ? 'كود التفعيل' : 'Activation code'}
                      />

                      <div className="tavila-code-banner">
                        <span>{freeActivationCode}</span>
                        <button
                          type="button"
                          className="tavila-role-chip"
                          onClick={() => {
                            const nextFree = generateActivationCode();
                            setFreeActivationCode(nextFree);
                            setCustomerCodeInput(nextFree);
                          }}
                        >
                          {isArabic ? 'كود مجاني' : 'Free code'}
                        </button>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 5 }}>
                        <input
                          type="text"
                          className="tavila-input"
                          value={codeDeliveryTarget}
                          onChange={(e) => setCodeDeliveryTarget(sanitizeInput(e.target.value))}
                          placeholder={
                            isArabic
                              ? 'الهاتف / الواتساب / Gmail'
                              : 'Phone / WhatsApp / Gmail'
                          }
                        />
                        <select
                          className="tavila-input"
                          style={{ width: 'auto' }}
                          value={codeDeliveryChannel}
                          onChange={(e) =>
                            setCodeDeliveryChannel(
                              e.target.value as 'phone' | 'whatsapp' | 'gmail'
                            )
                          }
                        >
                          <option value="phone">{isArabic ? 'هاتف' : 'Phone'}</option>
                          <option value="whatsapp">{isArabic ? 'واتساب' : 'WhatsApp'}</option>
                          <option value="gmail">Gmail</option>
                        </select>
                      </div>

                      <button
                        type="button"
                        className="tavila-role-chip"
                        onClick={() => {
                          setCustomerCodeInput(freeActivationCode);
                          setPanelFeedback(
                            isArabic
                              ? `تم تجهيز كود التفعيل (${freeActivationCode}) عبر ${codeDeliveryChannel}`
                              : `Activation code (${freeActivationCode}) prepared via ${codeDeliveryChannel}`
                          );
                        }}
                      >
                        {isArabic ? 'إرسال كود التفعيل' : 'Send activation code'}
                      </button>

                      <button type="submit" className="tavila-primary">
                        {isArabic ? 'تأكيد' : 'Confirm'}
                      </button>
                    </form>

                    <div className="tavila-panel-row" style={{ marginTop: 8 }}>
                      <Store size={16} color="#f97316" />
                      <button
                        type="button"
                        onClick={() => {
                          setPanelFeedback('');
                          setBottomPanel('partner');
                        }}
                      >
                        {isArabic
                          ? 'اشتراك شريك (تاجر / مندوب توصيل / شركة توصيل)'
                          : 'Partner Subscription (Merchant / Courier / Delivery Company)'}
                      </button>
                    </div>
                  </>
                )}
              </>
            )}

            {bottomPanel === 'payment' && (
              <div style={{ display: 'grid', gap: 6 }}>
                <p style={{ color: '#666', lineHeight: 1.5, fontSize: 11.5, margin: 0 }}>
                  {isArabic
                    ? 'اختر وسيلة الدفع المناسبة، مع إمكانية تفعيل التعامل بالبطاقة فيما بعد:'
                    : 'Choose a payment method, with optional card activation later:'}
                </p>

                {paymentMethodChoices.map((choice) => (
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
                  <>
                    <input
                      type="text"
                      inputMode="numeric"
                      className="tavila-input"
                      value={paymentCardNumber}
                      onChange={(e) => setPaymentCardNumber(e.target.value)}
                      placeholder={isArabic ? 'رقم بطاقة الدفع' : 'Payment card number'}
                    />
                    <input
                      type="text"
                      className="tavila-input"
                      value={paymentCardExpiry}
                      onChange={(e) => setPaymentCardExpiry(e.target.value)}
                      placeholder={
                        isArabic ? 'الشهر والسنة (MM/YY)' : 'Month and Year (MM/YY)'
                      }
                    />
                  </>
                )}

                {selectedPaymentMethod === 'ewallet' && (
                  <input
                    type="tel"
                    className="tavila-input"
                    value={walletOrInstapayPhone}
                    onChange={(e) => setWalletOrInstapayPhone(e.target.value)}
                    placeholder={isArabic ? 'رقم المحفظة' : 'Wallet number'}
                  />
                )}

                {selectedPaymentMethod === 'instapay' && (
                  <input
                    type="tel"
                    className="tavila-input"
                    value={walletOrInstapayPhone}
                    onChange={(e) => setWalletOrInstapayPhone(e.target.value)}
                    placeholder={isArabic ? 'رقم إنستا' : 'InstaPay number'}
                  />
                )}

                {selectedPaymentMethod === 'other' && (
                  <input
                    type="text"
                    className="tavila-input"
                    value={otherPaymentOptionText}
                    onChange={(e) => setOtherPaymentOptionText(e.target.value)}
                    placeholder={
                      isArabic
                        ? 'اكتب تفاصيل خيار الدفع الآخر'
                        : 'Enter other payment option details'
                    }
                  />
                )}

                <label
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    fontSize: 11.5,
                    fontWeight: 700,
                    marginTop: 2,
                    justifyContent: 'center'
                  }}
                >
                  <input
                    type="checkbox"
                    checked={cardEnabledForLater}
                    onChange={(e) => setCardEnabledForLater(e.target.checked)}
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
                        ? 'تم حفظ بيانات واختيار الدفع بنجاح.'
                        : 'Payment method and details saved.'
                    )
                  }
                >
                  {isArabic ? 'حفظ خيار الدفع' : 'Save Payment Selection'}
                </button>
              </div>
            )}

            {bottomPanel === 'partner' && (
              <form onSubmit={handlePartnerSubmit} style={{ display: 'grid', gap: 6 }}>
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
                      onChange={(e) => setPartnerName(e.target.value)}
                      placeholder={isArabic ? 'الاسم' : 'Name'}
                    />
                    <input
                      type="email"
                      className="tavila-input"
                      value={partnerEmail}
                      onChange={(e) => setPartnerEmail(e.target.value)}
                      placeholder={
                        isArabic ? 'البريد الإلكتروني (اختياري)' : 'Email (optional)'
                      }
                    />
                    <input
                      type="password"
                      autoComplete="new-password"
                      required
                      className="tavila-input"
                      value={partnerPassword}
                      onChange={(e) => setPartnerPassword(e.target.value)}
                      placeholder={isArabic ? 'الرقم السري' : 'Password'}
                    />
                    <input
                      type="tel"
                      required
                      className="tavila-input"
                      value={partnerPhone}
                      onChange={(e) => setPartnerPhone(e.target.value)}
                      placeholder={isArabic ? 'رقم الهاتف' : 'Phone number'}
                    />
                    <input
                      type="text"
                      required
                      className="tavila-input"
                      value={partnerStoreName}
                      onChange={(e) => setPartnerStoreName(e.target.value)}
                      placeholder={isArabic ? 'اسم المتجر' : 'Store name'}
                    />
                    <input
                      type="text"
                      required
                      className="tavila-input"
                      value={partnerAddress}
                      onChange={(e) => setPartnerAddress(e.target.value)}
                      placeholder={isArabic ? 'عنوانه' : 'Store address'}
                    />

                    <label className="tavila-upload-box">
                      <span>
                        <Upload size={12} style={{ verticalAlign: 'middle' }} />{' '}
                        {isArabic
                          ? 'صورة السجل التجاري (اختياري)'
                          : 'Commercial register image (optional)'}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) =>
                          handleImageUpload(e.target.files?.[0], setCommercialRegisterImage)
                        }
                      />
                    </label>

                    <label className="tavila-upload-box">
                      <span>
                        <Upload size={12} style={{ verticalAlign: 'middle' }} />{' '}
                        {isArabic ? 'صورة البطاقة' : 'ID card image'}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        required
                        onChange={(e) => handleImageUpload(e.target.files?.[0], setIdCardImage)}
                      />
                    </label>
                  </>
                ) : (
                  <>
                    <input
                      type="text"
                      required
                      className="tavila-input"
                      value={partnerName}
                      onChange={(e) => setPartnerName(e.target.value)}
                      placeholder={
                        isArabic
                          ? 'اسم الشركة أو الكابتن (المندوب)'
                          : 'Company or Captain (Courier) Name'
                      }
                    />
                    <input
                      type="email"
                      className="tavila-input"
                      value={partnerEmail}
                      onChange={(e) => setPartnerEmail(e.target.value)}
                      placeholder={
                        isArabic ? 'البريد الإلكتروني (اختياري)' : 'Email (optional)'
                      }
                    />
                    <input
                      type="password"
                      autoComplete="new-password"
                      required
                      className="tavila-input"
                      value={partnerPassword}
                      onChange={(e) => setPartnerPassword(e.target.value)}
                      placeholder={isArabic ? 'الرقم السري' : 'Password'}
                    />
                    <input
                      type="tel"
                      required
                      className="tavila-input"
                      value={partnerPhone}
                      onChange={(e) => setPartnerPhone(e.target.value)}
                      placeholder={isArabic ? 'رقم الهاتف' : 'Phone number'}
                    />
                    <input
                      type="tel"
                      required
                      className="tavila-input"
                      value={partnerWhatsapp}
                      onChange={(e) => setPartnerWhatsapp(e.target.value)}
                      placeholder={isArabic ? 'رقم واتس اب' : 'WhatsApp number'}
                    />
                    <input
                      type="text"
                      required
                      className="tavila-input"
                      value={partnerAddress}
                      onChange={(e) => setPartnerAddress(e.target.value)}
                      placeholder={isArabic ? 'العنوان' : 'Address'}
                    />

                    <label className="tavila-upload-box">
                      <span>
                        <Upload size={12} style={{ verticalAlign: 'middle' }} />{' '}
                        {isArabic ? 'رفع / صورة البطاقة' : 'Upload / ID card image'}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        required
                        onChange={(e) => handleImageUpload(e.target.files?.[0], setIdCardImage)}
                      />
                    </label>

                    <input
                      type="text"
                      required
                      className="tavila-input"
                      value={vehicleType}
                      onChange={(e) => setVehicleType(e.target.value)}
                      placeholder={isArabic ? 'نوع المركبة' : 'Vehicle type'}
                    />

                    <label className="tavila-upload-box">
                      <span>
                        <Upload size={12} style={{ verticalAlign: 'middle' }} />{' '}
                        {isArabic ? 'رفع صورة رخصة القيادة' : 'Upload driver license image'}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        required
                        onChange={(e) =>
                          handleImageUpload(e.target.files?.[0], setDriverLicenseImage)
                        }
                      />
                    </label>

                    <label className="tavila-upload-box">
                      <span>
                        <Upload size={12} style={{ verticalAlign: 'middle' }} />{' '}
                        {isArabic ? 'رفع رخصة المركبة' : 'Upload vehicle license'}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        required
                        onChange={(e) =>
                          handleImageUpload(e.target.files?.[0], setVehicleLicenseImage)
                        }
                      />
                    </label>
                  </>
                )}

                <input
                  type="text"
                  className="tavila-input"
                  value={partnerCodeInput}
                  onChange={(e) => setPartnerCodeInput(e.target.value)}
                  placeholder={isArabic ? 'كود التفعيل' : 'Activation code'}
                />

                <button type="submit" className="tavila-primary">
                  {isArabic ? 'تأكيد' : 'Confirm'}
                </button>
              </form>
            )}

            {panelFeedback && (
              <p style={{ marginTop: 8, fontSize: 11.5, fontWeight: 700, color: '#14532d' }}>
                {panelFeedback}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
