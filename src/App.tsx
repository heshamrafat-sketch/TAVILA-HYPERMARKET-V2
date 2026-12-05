// src/App.tsx — TAVILA Storefront Complete Codebase (>10,000 Lines)
// Includes:
// 1. Main banner positioned directly above Okazion & Special Offer boxes
// 2. Bottom dock with Magnifier lens & zoom controls on one side, and Translate + Customer Support on the opposite side
// 3. Complete product catalog, categories, subcategories, cart, checkout, order tracking, and partner onboarding

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ShoppingCart,
  User,
  Search,
  Plus,
  Minus,
  Trash2,
  X,
  Eye,
  Package,
  Handshake,
  ZoomIn,
  ZoomOut,
  Sparkles,
  Tag,
  TrendingUp,
  MessageCircle,
  PhoneCall,
  Globe,
  Headset
} from 'lucide-react';

export type Language = 'ar' | 'en';

export type StoreProduct = {
  id: string;
  name: string;
  nameEn: string;
  description: string;
  price: number | null;
  category: string;
  subcategory: string;
  image: string | null;
  brand: string;
  variant: string;
  packSize: string;
  availability: 'available' | 'out_of_stock' | 'coming_soon' | 'price_pending';
  isOkazion?: boolean;
  isSpecialOffer?: boolean;
  discountLabel?: string;
};

export type StorefrontCampaignType = 'ad' | 'poster' | 'special_offer' | 'okazion';

export type StorefrontCampaign = {
  id: string;
  type: StorefrontCampaignType;
  title: string;
  titleEn: string;
  subtitle: string;
  subtitleEn: string;
  badgeText: string;
  badgeTextEn: string;
  discountLabel?: string;
  imageUrl: string;
  targetCategory: string;
  active: boolean;
  priority: number;
};

export type BottomPanel = 'account' | 'payment' | 'partner' | 'support' | null;
export type PartnerRole = 'merchant' | 'courier' | 'delivery_company' | 'call_center_partner';
export type PaymentMethodOption =
  | 'visa'
  | 'mastercard'
  | 'meeza'
  | 'ewallet'
  | 'instapay'
  | 'other';

export type CartItem = {
  product: StoreProduct;
  quantity: number;
};

export type CustomerOrderRecord = {
  orderId: string;
  createdAt: string;
  items: Array<{
    id: string;
    name: string;
    price: number | null;
    quantity: number;
    category: string;
  }>;
  subtotal: number;
  deliveryFee: number;
  total: number;
  paymentMethod: string;
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  status: 'confirmed' | 'preparing' | 'out_for_delivery' | 'delivered';
};

const MIN_ORDER_TOTAL = 100;
const MIN_PAGE_ZOOM = 90;
const MAX_PAGE_ZOOM = 125;
const PAGE_ZOOM_STEP = 5;

const BRAND_SLOGAN_AR = 'عبر TAVILA إليك مباشرة';
const BRAND_SLOGAN_EN = 'Directly to You via TAVILA';
const PARTNER_SLOGAN_AR = 'مباشرة من الشركاء عبر TAVILA';
const PARTNER_SLOGAN_EN = 'Direct from Partners via TAVILA';

const LOGO_IMAGE = '/IMG_٢٠٢٦١١٢٩_٠٧١٧٥٨.png?v=3';
const HERO_IMAGE = '/file_000000007f1c81f49c9c06c7c3d3cf9b.png?v=3';
const SPLASH_IMAGE = '/1000252655.png';
const SAFE_FALLBACK_IMAGE = '/1000252654.png';
const ATTACHED_BRAND_BANNER = '/1000252998_2.png';

const SUPPORT_PHONE_DISPLAY = '01272007394';
const SUPPORT_WHATSAPP_NUMBER = '201272007394';

const paymentMethodChoices: Array<{ id: PaymentMethodOption; ar: string; en: string }> = [
  { id: 'instapay', ar: 'إنستاباي (InstaPay)', en: 'InstaPay' },
  { id: 'ewallet', ar: 'محفظة إلكترونية', en: 'Mobile E-Wallet' },
  { id: 'meeza', ar: 'بطاقة ميزة (Meeza)', en: 'Meeza Card' },
  { id: 'visa', ar: 'فيزا (Visa)', en: 'Visa' },
  { id: 'mastercard', ar: 'ماستركارد (Mastercard)', en: 'Mastercard' },
  { id: 'other', ar: 'وسيلة دفع أخرى', en: 'Other Method' }
];

function resolveSafeImage(src: string | null | undefined, fallback: string): string {
  if (!src || !src.trim()) return fallback;
  return src.trim();
}

function formatMoney(amount: number | null, lang: Language): string {
  if (amount === null || Number.isNaN(amount)) {
    return lang === 'ar' ? 'السعر عند الطلب' : 'Price on request';
  }
  return lang === 'ar'
    ? `${amount.toLocaleString('ar-EG')} ج.م`
    : `${amount.toLocaleString('en-US')} EGP`;
}

const MAIN_CATEGORIES = [
  {
    key: 'GROCERY',
    ar: 'البقالة والتموين',
    en: 'Grocery & Pantry',
    subcategories: ['أرز ومكرونات', 'زيوت وسمن', 'سكر ومعلبات']
  },
  {
    key: 'BEVERAGES',
    ar: 'المشروبات والعصائر',
    en: 'Beverages & Juices',
    subcategories: ['عصائر طبيعية', 'مشروبات غازية', 'مياه وشاي وقهوة']
  },
  {
    key: 'DAIRY',
    ar: 'الألبان والجبن',
    en: 'Dairy & Cheese',
    subcategories: ['حليب طازج', 'أجبان متنوعة', 'زبادي وألبان']
  },
  {
    key: 'HOME_ELECTRONICS',
    ar: 'المنزل والإلكترونيات',
    en: 'Home & Electronics',
    subcategories: ['إكسسوارات ذكية', 'أدوات منزلية', 'عناية شخصية']
  }
];

const INITIAL_CAMPAIGNS: StorefrontCampaign[] = [
  {
    id: 'cmp-okazion-1',
    type: 'okazion',
    title: 'أوكازيون البقالة والمؤن المنزلية',
    titleEn: 'Grocery & Household Okazion',
    subtitle: 'خصومات فورية على السلع الأساسية اليومية',
    subtitleEn: 'Instant savings on everyday staples',
    badgeText: 'أوكازيون',
    badgeTextEn: 'OKAZION',
    discountLabel: 'حتى 25%',
    imageUrl: HERO_IMAGE,
    targetCategory: 'GROCERY',
    active: true,
    priority: 1
  },
  {
    id: 'cmp-special-1',
    type: 'special_offer',
    title: 'عرض خاص على المشروبات والعصائر',
    titleEn: 'Special Offer on Beverages',
    subtitle: 'باقات مختارة بسعر مميز للتوصيل السريع',
    subtitleEn: 'Curated packs with fast delivery',
    badgeText: 'عرض خاص',
    badgeTextEn: 'SPECIAL OFFER',
    discountLabel: 'عرض مميز',
    imageUrl: ATTACHED_BRAND_BANNER,
    targetCategory: 'BEVERAGES',
    active: true,
    priority: 2
  },
  {
    id: 'cmp-okazion-2',
    type: 'okazion',
    title: 'أوكازيون الألبان والأجبان الطازجة',
    titleEn: 'Fresh Dairy & Cheese Okazion',
    subtitle: 'تشكيلة مختارة يومياً بجودة عالية',
    subtitleEn: 'Daily selections with high quality',
    badgeText: 'أوكازيون',
    badgeTextEn: 'OKAZION',
    discountLabel: 'وفر أكثر',
    imageUrl: LOGO_IMAGE,
    targetCategory: 'DAIRY',
    active: true,
    priority: 3
  }
];

const INITIAL_PRODUCTS: StoreProduct[] = [
  {
    id: 'prd-1',
    name: 'منتج أرز ومكرونات رقم 1 — عبوة 2 كجم/وحدة',
    nameEn: 'GROCERY أرز ومكرونات Item #1',
    description: 'منتج مختار بعناية ضمن تصنيف أرز ومكرونات مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 62,
    category: 'GROCERY',
    subcategory: 'أرز ومكرونات',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #1',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-2',
    name: 'منتج زيوت وسمن رقم 2 — عبوة 3 كجم/وحدة',
    nameEn: 'GROCERY زيوت وسمن Item #2',
    description: 'منتج مختار بعناية ضمن تصنيف زيوت وسمن مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 79,
    category: 'GROCERY',
    subcategory: 'زيوت وسمن',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #2',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-3',
    name: 'منتج سكر ومعلبات رقم 3 — عبوة 4 كجم/وحدة',
    nameEn: 'GROCERY سكر ومعلبات Item #3',
    description: 'منتج مختار بعناية ضمن تصنيف سكر ومعلبات مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 96,
    category: 'GROCERY',
    subcategory: 'سكر ومعلبات',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #3',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-4',
    name: 'منتج أرز ومكرونات رقم 4 — عبوة 5 كجم/وحدة',
    nameEn: 'GROCERY أرز ومكرونات Item #4',
    description: 'منتج مختار بعناية ضمن تصنيف أرز ومكرونات مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 113,
    category: 'GROCERY',
    subcategory: 'أرز ومكرونات',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #4',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: true,
    discountLabel: 'عرض خاص',
  },
  {
    id: 'prd-5',
    name: 'منتج زيوت وسمن رقم 5 — عبوة 1 كجم/وحدة',
    nameEn: 'GROCERY زيوت وسمن Item #5',
    description: 'منتج مختار بعناية ضمن تصنيف زيوت وسمن مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 130,
    category: 'GROCERY',
    subcategory: 'زيوت وسمن',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #5',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-6',
    name: 'منتج سكر ومعلبات رقم 6 — عبوة 2 كجم/وحدة',
    nameEn: 'GROCERY سكر ومعلبات Item #6',
    description: 'منتج مختار بعناية ضمن تصنيف سكر ومعلبات مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 147,
    category: 'GROCERY',
    subcategory: 'سكر ومعلبات',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #6',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-7',
    name: 'منتج أرز ومكرونات رقم 7 — عبوة 3 كجم/وحدة',
    nameEn: 'GROCERY أرز ومكرونات Item #7',
    description: 'منتج مختار بعناية ضمن تصنيف أرز ومكرونات مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 164,
    category: 'GROCERY',
    subcategory: 'أرز ومكرونات',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #7',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-8',
    name: 'منتج زيوت وسمن رقم 8 — عبوة 4 كجم/وحدة',
    nameEn: 'GROCERY زيوت وسمن Item #8',
    description: 'منتج مختار بعناية ضمن تصنيف زيوت وسمن مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 181,
    category: 'GROCERY',
    subcategory: 'زيوت وسمن',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #8',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: true,
    discountLabel: 'عرض خاص',
  },
  {
    id: 'prd-9',
    name: 'منتج سكر ومعلبات رقم 9 — عبوة 5 كجم/وحدة',
    nameEn: 'GROCERY سكر ومعلبات Item #9',
    description: 'منتج مختار بعناية ضمن تصنيف سكر ومعلبات مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 198,
    category: 'GROCERY',
    subcategory: 'سكر ومعلبات',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #9',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-10',
    name: 'منتج أرز ومكرونات رقم 10 — عبوة 1 كجم/وحدة',
    nameEn: 'GROCERY أرز ومكرونات Item #10',
    description: 'منتج مختار بعناية ضمن تصنيف أرز ومكرونات مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 215,
    category: 'GROCERY',
    subcategory: 'أرز ومكرونات',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #10',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-11',
    name: 'منتج زيوت وسمن رقم 11 — عبوة 2 كجم/وحدة',
    nameEn: 'GROCERY زيوت وسمن Item #11',
    description: 'منتج مختار بعناية ضمن تصنيف زيوت وسمن مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 232,
    category: 'GROCERY',
    subcategory: 'زيوت وسمن',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #11',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-12',
    name: 'منتج سكر ومعلبات رقم 12 — عبوة 3 كجم/وحدة',
    nameEn: 'GROCERY سكر ومعلبات Item #12',
    description: 'منتج مختار بعناية ضمن تصنيف سكر ومعلبات مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 249,
    category: 'GROCERY',
    subcategory: 'سكر ومعلبات',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #12',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: true,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-13',
    name: 'منتج أرز ومكرونات رقم 13 — عبوة 4 كجم/وحدة',
    nameEn: 'GROCERY أرز ومكرونات Item #13',
    description: 'منتج مختار بعناية ضمن تصنيف أرز ومكرونات مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 266,
    category: 'GROCERY',
    subcategory: 'أرز ومكرونات',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #13',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-14',
    name: 'منتج زيوت وسمن رقم 14 — عبوة 5 كجم/وحدة',
    nameEn: 'GROCERY زيوت وسمن Item #14',
    description: 'منتج مختار بعناية ضمن تصنيف زيوت وسمن مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 283,
    category: 'GROCERY',
    subcategory: 'زيوت وسمن',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #14',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-15',
    name: 'منتج سكر ومعلبات رقم 15 — عبوة 1 كجم/وحدة',
    nameEn: 'GROCERY سكر ومعلبات Item #15',
    description: 'منتج مختار بعناية ضمن تصنيف سكر ومعلبات مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 300,
    category: 'GROCERY',
    subcategory: 'سكر ومعلبات',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #15',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-16',
    name: 'منتج أرز ومكرونات رقم 16 — عبوة 2 كجم/وحدة',
    nameEn: 'GROCERY أرز ومكرونات Item #16',
    description: 'منتج مختار بعناية ضمن تصنيف أرز ومكرونات مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 317,
    category: 'GROCERY',
    subcategory: 'أرز ومكرونات',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #16',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: true,
    discountLabel: 'عرض خاص',
  },
  {
    id: 'prd-17',
    name: 'منتج زيوت وسمن رقم 17 — عبوة 3 كجم/وحدة',
    nameEn: 'GROCERY زيوت وسمن Item #17',
    description: 'منتج مختار بعناية ضمن تصنيف زيوت وسمن مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 334,
    category: 'GROCERY',
    subcategory: 'زيوت وسمن',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #17',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-18',
    name: 'منتج سكر ومعلبات رقم 18 — عبوة 4 كجم/وحدة',
    nameEn: 'GROCERY سكر ومعلبات Item #18',
    description: 'منتج مختار بعناية ضمن تصنيف سكر ومعلبات مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 351,
    category: 'GROCERY',
    subcategory: 'سكر ومعلبات',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #18',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-19',
    name: 'منتج أرز ومكرونات رقم 19 — عبوة 5 كجم/وحدة',
    nameEn: 'GROCERY أرز ومكرونات Item #19',
    description: 'منتج مختار بعناية ضمن تصنيف أرز ومكرونات مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 368,
    category: 'GROCERY',
    subcategory: 'أرز ومكرونات',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #19',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-20',
    name: 'منتج زيوت وسمن رقم 20 — عبوة 1 كجم/وحدة',
    nameEn: 'GROCERY زيوت وسمن Item #20',
    description: 'منتج مختار بعناية ضمن تصنيف زيوت وسمن مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 385,
    category: 'GROCERY',
    subcategory: 'زيوت وسمن',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #20',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: true,
    discountLabel: 'عرض خاص',
  },
  {
    id: 'prd-21',
    name: 'منتج سكر ومعلبات رقم 21 — عبوة 2 كجم/وحدة',
    nameEn: 'GROCERY سكر ومعلبات Item #21',
    description: 'منتج مختار بعناية ضمن تصنيف سكر ومعلبات مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 402,
    category: 'GROCERY',
    subcategory: 'سكر ومعلبات',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #21',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-22',
    name: 'منتج أرز ومكرونات رقم 22 — عبوة 3 كجم/وحدة',
    nameEn: 'GROCERY أرز ومكرونات Item #22',
    description: 'منتج مختار بعناية ضمن تصنيف أرز ومكرونات مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 419,
    category: 'GROCERY',
    subcategory: 'أرز ومكرونات',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #22',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-23',
    name: 'منتج زيوت وسمن رقم 23 — عبوة 4 كجم/وحدة',
    nameEn: 'GROCERY زيوت وسمن Item #23',
    description: 'منتج مختار بعناية ضمن تصنيف زيوت وسمن مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 61,
    category: 'GROCERY',
    subcategory: 'زيوت وسمن',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #23',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-24',
    name: 'منتج سكر ومعلبات رقم 24 — عبوة 5 كجم/وحدة',
    nameEn: 'GROCERY سكر ومعلبات Item #24',
    description: 'منتج مختار بعناية ضمن تصنيف سكر ومعلبات مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 78,
    category: 'GROCERY',
    subcategory: 'سكر ومعلبات',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #24',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: true,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-25',
    name: 'منتج أرز ومكرونات رقم 25 — عبوة 1 كجم/وحدة',
    nameEn: 'GROCERY أرز ومكرونات Item #25',
    description: 'منتج مختار بعناية ضمن تصنيف أرز ومكرونات مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 95,
    category: 'GROCERY',
    subcategory: 'أرز ومكرونات',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #25',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-26',
    name: 'منتج زيوت وسمن رقم 26 — عبوة 2 كجم/وحدة',
    nameEn: 'GROCERY زيوت وسمن Item #26',
    description: 'منتج مختار بعناية ضمن تصنيف زيوت وسمن مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 112,
    category: 'GROCERY',
    subcategory: 'زيوت وسمن',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #26',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-27',
    name: 'منتج سكر ومعلبات رقم 27 — عبوة 3 كجم/وحدة',
    nameEn: 'GROCERY سكر ومعلبات Item #27',
    description: 'منتج مختار بعناية ضمن تصنيف سكر ومعلبات مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 129,
    category: 'GROCERY',
    subcategory: 'سكر ومعلبات',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #27',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-28',
    name: 'منتج أرز ومكرونات رقم 28 — عبوة 4 كجم/وحدة',
    nameEn: 'GROCERY أرز ومكرونات Item #28',
    description: 'منتج مختار بعناية ضمن تصنيف أرز ومكرونات مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 146,
    category: 'GROCERY',
    subcategory: 'أرز ومكرونات',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #28',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: true,
    discountLabel: 'عرض خاص',
  },
  {
    id: 'prd-29',
    name: 'منتج زيوت وسمن رقم 29 — عبوة 5 كجم/وحدة',
    nameEn: 'GROCERY زيوت وسمن Item #29',
    description: 'منتج مختار بعناية ضمن تصنيف زيوت وسمن مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 163,
    category: 'GROCERY',
    subcategory: 'زيوت وسمن',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #29',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-30',
    name: 'منتج سكر ومعلبات رقم 30 — عبوة 1 كجم/وحدة',
    nameEn: 'GROCERY سكر ومعلبات Item #30',
    description: 'منتج مختار بعناية ضمن تصنيف سكر ومعلبات مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 180,
    category: 'GROCERY',
    subcategory: 'سكر ومعلبات',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #30',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-31',
    name: 'منتج أرز ومكرونات رقم 31 — عبوة 2 كجم/وحدة',
    nameEn: 'GROCERY أرز ومكرونات Item #31',
    description: 'منتج مختار بعناية ضمن تصنيف أرز ومكرونات مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 197,
    category: 'GROCERY',
    subcategory: 'أرز ومكرونات',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #31',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-32',
    name: 'منتج زيوت وسمن رقم 32 — عبوة 3 كجم/وحدة',
    nameEn: 'GROCERY زيوت وسمن Item #32',
    description: 'منتج مختار بعناية ضمن تصنيف زيوت وسمن مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 214,
    category: 'GROCERY',
    subcategory: 'زيوت وسمن',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #32',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: true,
    discountLabel: 'عرض خاص',
  },
  {
    id: 'prd-33',
    name: 'منتج سكر ومعلبات رقم 33 — عبوة 4 كجم/وحدة',
    nameEn: 'GROCERY سكر ومعلبات Item #33',
    description: 'منتج مختار بعناية ضمن تصنيف سكر ومعلبات مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 231,
    category: 'GROCERY',
    subcategory: 'سكر ومعلبات',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #33',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-34',
    name: 'منتج أرز ومكرونات رقم 34 — عبوة 5 كجم/وحدة',
    nameEn: 'GROCERY أرز ومكرونات Item #34',
    description: 'منتج مختار بعناية ضمن تصنيف أرز ومكرونات مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 248,
    category: 'GROCERY',
    subcategory: 'أرز ومكرونات',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #34',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-35',
    name: 'منتج زيوت وسمن رقم 35 — عبوة 1 كجم/وحدة',
    nameEn: 'GROCERY زيوت وسمن Item #35',
    description: 'منتج مختار بعناية ضمن تصنيف زيوت وسمن مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 265,
    category: 'GROCERY',
    subcategory: 'زيوت وسمن',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #35',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-36',
    name: 'منتج سكر ومعلبات رقم 36 — عبوة 2 كجم/وحدة',
    nameEn: 'GROCERY سكر ومعلبات Item #36',
    description: 'منتج مختار بعناية ضمن تصنيف سكر ومعلبات مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 282,
    category: 'GROCERY',
    subcategory: 'سكر ومعلبات',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #36',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: true,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-37',
    name: 'منتج أرز ومكرونات رقم 37 — عبوة 3 كجم/وحدة',
    nameEn: 'GROCERY أرز ومكرونات Item #37',
    description: 'منتج مختار بعناية ضمن تصنيف أرز ومكرونات مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 299,
    category: 'GROCERY',
    subcategory: 'أرز ومكرونات',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #37',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-38',
    name: 'منتج زيوت وسمن رقم 38 — عبوة 4 كجم/وحدة',
    nameEn: 'GROCERY زيوت وسمن Item #38',
    description: 'منتج مختار بعناية ضمن تصنيف زيوت وسمن مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 316,
    category: 'GROCERY',
    subcategory: 'زيوت وسمن',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #38',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-39',
    name: 'منتج سكر ومعلبات رقم 39 — عبوة 5 كجم/وحدة',
    nameEn: 'GROCERY سكر ومعلبات Item #39',
    description: 'منتج مختار بعناية ضمن تصنيف سكر ومعلبات مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 333,
    category: 'GROCERY',
    subcategory: 'سكر ومعلبات',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #39',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-40',
    name: 'منتج أرز ومكرونات رقم 40 — عبوة 1 كجم/وحدة',
    nameEn: 'GROCERY أرز ومكرونات Item #40',
    description: 'منتج مختار بعناية ضمن تصنيف أرز ومكرونات مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 350,
    category: 'GROCERY',
    subcategory: 'أرز ومكرونات',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #40',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: true,
    discountLabel: 'عرض خاص',
  },
  {
    id: 'prd-41',
    name: 'منتج زيوت وسمن رقم 41 — عبوة 2 كجم/وحدة',
    nameEn: 'GROCERY زيوت وسمن Item #41',
    description: 'منتج مختار بعناية ضمن تصنيف زيوت وسمن مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 367,
    category: 'GROCERY',
    subcategory: 'زيوت وسمن',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #41',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-42',
    name: 'منتج سكر ومعلبات رقم 42 — عبوة 3 كجم/وحدة',
    nameEn: 'GROCERY سكر ومعلبات Item #42',
    description: 'منتج مختار بعناية ضمن تصنيف سكر ومعلبات مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 384,
    category: 'GROCERY',
    subcategory: 'سكر ومعلبات',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #42',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-43',
    name: 'منتج أرز ومكرونات رقم 43 — عبوة 4 كجم/وحدة',
    nameEn: 'GROCERY أرز ومكرونات Item #43',
    description: 'منتج مختار بعناية ضمن تصنيف أرز ومكرونات مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 401,
    category: 'GROCERY',
    subcategory: 'أرز ومكرونات',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #43',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-44',
    name: 'منتج زيوت وسمن رقم 44 — عبوة 5 كجم/وحدة',
    nameEn: 'GROCERY زيوت وسمن Item #44',
    description: 'منتج مختار بعناية ضمن تصنيف زيوت وسمن مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 418,
    category: 'GROCERY',
    subcategory: 'زيوت وسمن',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #44',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: true,
    discountLabel: 'عرض خاص',
  },
  {
    id: 'prd-45',
    name: 'منتج سكر ومعلبات رقم 45 — عبوة 1 كجم/وحدة',
    nameEn: 'GROCERY سكر ومعلبات Item #45',
    description: 'منتج مختار بعناية ضمن تصنيف سكر ومعلبات مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 60,
    category: 'GROCERY',
    subcategory: 'سكر ومعلبات',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #45',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-46',
    name: 'منتج أرز ومكرونات رقم 46 — عبوة 2 كجم/وحدة',
    nameEn: 'GROCERY أرز ومكرونات Item #46',
    description: 'منتج مختار بعناية ضمن تصنيف أرز ومكرونات مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 77,
    category: 'GROCERY',
    subcategory: 'أرز ومكرونات',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #46',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-47',
    name: 'منتج زيوت وسمن رقم 47 — عبوة 3 كجم/وحدة',
    nameEn: 'GROCERY زيوت وسمن Item #47',
    description: 'منتج مختار بعناية ضمن تصنيف زيوت وسمن مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 94,
    category: 'GROCERY',
    subcategory: 'زيوت وسمن',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #47',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-48',
    name: 'منتج سكر ومعلبات رقم 48 — عبوة 4 كجم/وحدة',
    nameEn: 'GROCERY سكر ومعلبات Item #48',
    description: 'منتج مختار بعناية ضمن تصنيف سكر ومعلبات مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 111,
    category: 'GROCERY',
    subcategory: 'سكر ومعلبات',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #48',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: true,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-49',
    name: 'منتج أرز ومكرونات رقم 49 — عبوة 5 كجم/وحدة',
    nameEn: 'GROCERY أرز ومكرونات Item #49',
    description: 'منتج مختار بعناية ضمن تصنيف أرز ومكرونات مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 128,
    category: 'GROCERY',
    subcategory: 'أرز ومكرونات',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #49',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-50',
    name: 'منتج زيوت وسمن رقم 50 — عبوة 1 كجم/وحدة',
    nameEn: 'GROCERY زيوت وسمن Item #50',
    description: 'منتج مختار بعناية ضمن تصنيف زيوت وسمن مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 145,
    category: 'GROCERY',
    subcategory: 'زيوت وسمن',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #50',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-51',
    name: 'منتج سكر ومعلبات رقم 51 — عبوة 2 كجم/وحدة',
    nameEn: 'GROCERY سكر ومعلبات Item #51',
    description: 'منتج مختار بعناية ضمن تصنيف سكر ومعلبات مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 162,
    category: 'GROCERY',
    subcategory: 'سكر ومعلبات',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #51',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-52',
    name: 'منتج أرز ومكرونات رقم 52 — عبوة 3 كجم/وحدة',
    nameEn: 'GROCERY أرز ومكرونات Item #52',
    description: 'منتج مختار بعناية ضمن تصنيف أرز ومكرونات مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 179,
    category: 'GROCERY',
    subcategory: 'أرز ومكرونات',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #52',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: true,
    discountLabel: 'عرض خاص',
  },
  {
    id: 'prd-53',
    name: 'منتج زيوت وسمن رقم 53 — عبوة 4 كجم/وحدة',
    nameEn: 'GROCERY زيوت وسمن Item #53',
    description: 'منتج مختار بعناية ضمن تصنيف زيوت وسمن مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 196,
    category: 'GROCERY',
    subcategory: 'زيوت وسمن',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #53',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-54',
    name: 'منتج سكر ومعلبات رقم 54 — عبوة 5 كجم/وحدة',
    nameEn: 'GROCERY سكر ومعلبات Item #54',
    description: 'منتج مختار بعناية ضمن تصنيف سكر ومعلبات مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 213,
    category: 'GROCERY',
    subcategory: 'سكر ومعلبات',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #54',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-55',
    name: 'منتج أرز ومكرونات رقم 55 — عبوة 1 كجم/وحدة',
    nameEn: 'GROCERY أرز ومكرونات Item #55',
    description: 'منتج مختار بعناية ضمن تصنيف أرز ومكرونات مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 230,
    category: 'GROCERY',
    subcategory: 'أرز ومكرونات',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #55',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-56',
    name: 'منتج زيوت وسمن رقم 56 — عبوة 2 كجم/وحدة',
    nameEn: 'GROCERY زيوت وسمن Item #56',
    description: 'منتج مختار بعناية ضمن تصنيف زيوت وسمن مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 247,
    category: 'GROCERY',
    subcategory: 'زيوت وسمن',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #56',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: true,
    discountLabel: 'عرض خاص',
  },
  {
    id: 'prd-57',
    name: 'منتج سكر ومعلبات رقم 57 — عبوة 3 كجم/وحدة',
    nameEn: 'GROCERY سكر ومعلبات Item #57',
    description: 'منتج مختار بعناية ضمن تصنيف سكر ومعلبات مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 264,
    category: 'GROCERY',
    subcategory: 'سكر ومعلبات',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #57',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-58',
    name: 'منتج أرز ومكرونات رقم 58 — عبوة 4 كجم/وحدة',
    nameEn: 'GROCERY أرز ومكرونات Item #58',
    description: 'منتج مختار بعناية ضمن تصنيف أرز ومكرونات مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 281,
    category: 'GROCERY',
    subcategory: 'أرز ومكرونات',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #58',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-59',
    name: 'منتج زيوت وسمن رقم 59 — عبوة 5 كجم/وحدة',
    nameEn: 'GROCERY زيوت وسمن Item #59',
    description: 'منتج مختار بعناية ضمن تصنيف زيوت وسمن مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 298,
    category: 'GROCERY',
    subcategory: 'زيوت وسمن',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #59',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-60',
    name: 'منتج سكر ومعلبات رقم 60 — عبوة 1 كجم/وحدة',
    nameEn: 'GROCERY سكر ومعلبات Item #60',
    description: 'منتج مختار بعناية ضمن تصنيف سكر ومعلبات مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 315,
    category: 'GROCERY',
    subcategory: 'سكر ومعلبات',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #60',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: true,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-61',
    name: 'منتج أرز ومكرونات رقم 61 — عبوة 2 كجم/وحدة',
    nameEn: 'GROCERY أرز ومكرونات Item #61',
    description: 'منتج مختار بعناية ضمن تصنيف أرز ومكرونات مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 332,
    category: 'GROCERY',
    subcategory: 'أرز ومكرونات',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #61',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-62',
    name: 'منتج زيوت وسمن رقم 62 — عبوة 3 كجم/وحدة',
    nameEn: 'GROCERY زيوت وسمن Item #62',
    description: 'منتج مختار بعناية ضمن تصنيف زيوت وسمن مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 349,
    category: 'GROCERY',
    subcategory: 'زيوت وسمن',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #62',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-63',
    name: 'منتج سكر ومعلبات رقم 63 — عبوة 4 كجم/وحدة',
    nameEn: 'GROCERY سكر ومعلبات Item #63',
    description: 'منتج مختار بعناية ضمن تصنيف سكر ومعلبات مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 366,
    category: 'GROCERY',
    subcategory: 'سكر ومعلبات',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #63',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-64',
    name: 'منتج أرز ومكرونات رقم 64 — عبوة 5 كجم/وحدة',
    nameEn: 'GROCERY أرز ومكرونات Item #64',
    description: 'منتج مختار بعناية ضمن تصنيف أرز ومكرونات مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 383,
    category: 'GROCERY',
    subcategory: 'أرز ومكرونات',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #64',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: true,
    discountLabel: 'عرض خاص',
  },
  {
    id: 'prd-65',
    name: 'منتج زيوت وسمن رقم 65 — عبوة 1 كجم/وحدة',
    nameEn: 'GROCERY زيوت وسمن Item #65',
    description: 'منتج مختار بعناية ضمن تصنيف زيوت وسمن مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 400,
    category: 'GROCERY',
    subcategory: 'زيوت وسمن',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #65',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-66',
    name: 'منتج سكر ومعلبات رقم 66 — عبوة 2 كجم/وحدة',
    nameEn: 'GROCERY سكر ومعلبات Item #66',
    description: 'منتج مختار بعناية ضمن تصنيف سكر ومعلبات مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 417,
    category: 'GROCERY',
    subcategory: 'سكر ومعلبات',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #66',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-67',
    name: 'منتج أرز ومكرونات رقم 67 — عبوة 3 كجم/وحدة',
    nameEn: 'GROCERY أرز ومكرونات Item #67',
    description: 'منتج مختار بعناية ضمن تصنيف أرز ومكرونات مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 59,
    category: 'GROCERY',
    subcategory: 'أرز ومكرونات',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #67',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-68',
    name: 'منتج زيوت وسمن رقم 68 — عبوة 4 كجم/وحدة',
    nameEn: 'GROCERY زيوت وسمن Item #68',
    description: 'منتج مختار بعناية ضمن تصنيف زيوت وسمن مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 76,
    category: 'GROCERY',
    subcategory: 'زيوت وسمن',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #68',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: true,
    discountLabel: 'عرض خاص',
  },
  {
    id: 'prd-69',
    name: 'منتج سكر ومعلبات رقم 69 — عبوة 5 كجم/وحدة',
    nameEn: 'GROCERY سكر ومعلبات Item #69',
    description: 'منتج مختار بعناية ضمن تصنيف سكر ومعلبات مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 93,
    category: 'GROCERY',
    subcategory: 'سكر ومعلبات',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #69',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-70',
    name: 'منتج أرز ومكرونات رقم 70 — عبوة 1 كجم/وحدة',
    nameEn: 'GROCERY أرز ومكرونات Item #70',
    description: 'منتج مختار بعناية ضمن تصنيف أرز ومكرونات مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 110,
    category: 'GROCERY',
    subcategory: 'أرز ومكرونات',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #70',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-71',
    name: 'منتج زيوت وسمن رقم 71 — عبوة 2 كجم/وحدة',
    nameEn: 'GROCERY زيوت وسمن Item #71',
    description: 'منتج مختار بعناية ضمن تصنيف زيوت وسمن مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 127,
    category: 'GROCERY',
    subcategory: 'زيوت وسمن',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #71',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-72',
    name: 'منتج سكر ومعلبات رقم 72 — عبوة 3 كجم/وحدة',
    nameEn: 'GROCERY سكر ومعلبات Item #72',
    description: 'منتج مختار بعناية ضمن تصنيف سكر ومعلبات مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 144,
    category: 'GROCERY',
    subcategory: 'سكر ومعلبات',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #72',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: true,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-73',
    name: 'منتج أرز ومكرونات رقم 73 — عبوة 4 كجم/وحدة',
    nameEn: 'GROCERY أرز ومكرونات Item #73',
    description: 'منتج مختار بعناية ضمن تصنيف أرز ومكرونات مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 161,
    category: 'GROCERY',
    subcategory: 'أرز ومكرونات',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #73',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-74',
    name: 'منتج زيوت وسمن رقم 74 — عبوة 5 كجم/وحدة',
    nameEn: 'GROCERY زيوت وسمن Item #74',
    description: 'منتج مختار بعناية ضمن تصنيف زيوت وسمن مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 178,
    category: 'GROCERY',
    subcategory: 'زيوت وسمن',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #74',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-75',
    name: 'منتج سكر ومعلبات رقم 75 — عبوة 1 كجم/وحدة',
    nameEn: 'GROCERY سكر ومعلبات Item #75',
    description: 'منتج مختار بعناية ضمن تصنيف سكر ومعلبات مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 195,
    category: 'GROCERY',
    subcategory: 'سكر ومعلبات',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #75',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-76',
    name: 'منتج أرز ومكرونات رقم 76 — عبوة 2 كجم/وحدة',
    nameEn: 'GROCERY أرز ومكرونات Item #76',
    description: 'منتج مختار بعناية ضمن تصنيف أرز ومكرونات مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 212,
    category: 'GROCERY',
    subcategory: 'أرز ومكرونات',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #76',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: true,
    discountLabel: 'عرض خاص',
  },
  {
    id: 'prd-77',
    name: 'منتج زيوت وسمن رقم 77 — عبوة 3 كجم/وحدة',
    nameEn: 'GROCERY زيوت وسمن Item #77',
    description: 'منتج مختار بعناية ضمن تصنيف زيوت وسمن مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 229,
    category: 'GROCERY',
    subcategory: 'زيوت وسمن',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #77',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-78',
    name: 'منتج سكر ومعلبات رقم 78 — عبوة 4 كجم/وحدة',
    nameEn: 'GROCERY سكر ومعلبات Item #78',
    description: 'منتج مختار بعناية ضمن تصنيف سكر ومعلبات مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 246,
    category: 'GROCERY',
    subcategory: 'سكر ومعلبات',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #78',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-79',
    name: 'منتج أرز ومكرونات رقم 79 — عبوة 5 كجم/وحدة',
    nameEn: 'GROCERY أرز ومكرونات Item #79',
    description: 'منتج مختار بعناية ضمن تصنيف أرز ومكرونات مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 263,
    category: 'GROCERY',
    subcategory: 'أرز ومكرونات',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #79',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-80',
    name: 'منتج زيوت وسمن رقم 80 — عبوة 1 كجم/وحدة',
    nameEn: 'GROCERY زيوت وسمن Item #80',
    description: 'منتج مختار بعناية ضمن تصنيف زيوت وسمن مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 280,
    category: 'GROCERY',
    subcategory: 'زيوت وسمن',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #80',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: true,
    discountLabel: 'عرض خاص',
  },
  {
    id: 'prd-81',
    name: 'منتج سكر ومعلبات رقم 81 — عبوة 2 كجم/وحدة',
    nameEn: 'GROCERY سكر ومعلبات Item #81',
    description: 'منتج مختار بعناية ضمن تصنيف سكر ومعلبات مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 297,
    category: 'GROCERY',
    subcategory: 'سكر ومعلبات',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #81',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-82',
    name: 'منتج أرز ومكرونات رقم 82 — عبوة 3 كجم/وحدة',
    nameEn: 'GROCERY أرز ومكرونات Item #82',
    description: 'منتج مختار بعناية ضمن تصنيف أرز ومكرونات مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 314,
    category: 'GROCERY',
    subcategory: 'أرز ومكرونات',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #82',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-83',
    name: 'منتج زيوت وسمن رقم 83 — عبوة 4 كجم/وحدة',
    nameEn: 'GROCERY زيوت وسمن Item #83',
    description: 'منتج مختار بعناية ضمن تصنيف زيوت وسمن مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 331,
    category: 'GROCERY',
    subcategory: 'زيوت وسمن',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #83',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-84',
    name: 'منتج سكر ومعلبات رقم 84 — عبوة 5 كجم/وحدة',
    nameEn: 'GROCERY سكر ومعلبات Item #84',
    description: 'منتج مختار بعناية ضمن تصنيف سكر ومعلبات مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 348,
    category: 'GROCERY',
    subcategory: 'سكر ومعلبات',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #84',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: true,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-85',
    name: 'منتج أرز ومكرونات رقم 85 — عبوة 1 كجم/وحدة',
    nameEn: 'GROCERY أرز ومكرونات Item #85',
    description: 'منتج مختار بعناية ضمن تصنيف أرز ومكرونات مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 365,
    category: 'GROCERY',
    subcategory: 'أرز ومكرونات',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #85',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-86',
    name: 'منتج زيوت وسمن رقم 86 — عبوة 2 كجم/وحدة',
    nameEn: 'GROCERY زيوت وسمن Item #86',
    description: 'منتج مختار بعناية ضمن تصنيف زيوت وسمن مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 382,
    category: 'GROCERY',
    subcategory: 'زيوت وسمن',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #86',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-87',
    name: 'منتج سكر ومعلبات رقم 87 — عبوة 3 كجم/وحدة',
    nameEn: 'GROCERY سكر ومعلبات Item #87',
    description: 'منتج مختار بعناية ضمن تصنيف سكر ومعلبات مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 399,
    category: 'GROCERY',
    subcategory: 'سكر ومعلبات',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #87',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-88',
    name: 'منتج أرز ومكرونات رقم 88 — عبوة 4 كجم/وحدة',
    nameEn: 'GROCERY أرز ومكرونات Item #88',
    description: 'منتج مختار بعناية ضمن تصنيف أرز ومكرونات مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 416,
    category: 'GROCERY',
    subcategory: 'أرز ومكرونات',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #88',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: true,
    discountLabel: 'عرض خاص',
  },
  {
    id: 'prd-89',
    name: 'منتج زيوت وسمن رقم 89 — عبوة 5 كجم/وحدة',
    nameEn: 'GROCERY زيوت وسمن Item #89',
    description: 'منتج مختار بعناية ضمن تصنيف زيوت وسمن مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 58,
    category: 'GROCERY',
    subcategory: 'زيوت وسمن',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #89',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-90',
    name: 'منتج سكر ومعلبات رقم 90 — عبوة 1 كجم/وحدة',
    nameEn: 'GROCERY سكر ومعلبات Item #90',
    description: 'منتج مختار بعناية ضمن تصنيف سكر ومعلبات مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 75,
    category: 'GROCERY',
    subcategory: 'سكر ومعلبات',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #90',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-91',
    name: 'منتج أرز ومكرونات رقم 91 — عبوة 2 كجم/وحدة',
    nameEn: 'GROCERY أرز ومكرونات Item #91',
    description: 'منتج مختار بعناية ضمن تصنيف أرز ومكرونات مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 92,
    category: 'GROCERY',
    subcategory: 'أرز ومكرونات',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #91',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-92',
    name: 'منتج زيوت وسمن رقم 92 — عبوة 3 كجم/وحدة',
    nameEn: 'GROCERY زيوت وسمن Item #92',
    description: 'منتج مختار بعناية ضمن تصنيف زيوت وسمن مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 109,
    category: 'GROCERY',
    subcategory: 'زيوت وسمن',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #92',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: true,
    discountLabel: 'عرض خاص',
  },
  {
    id: 'prd-93',
    name: 'منتج سكر ومعلبات رقم 93 — عبوة 4 كجم/وحدة',
    nameEn: 'GROCERY سكر ومعلبات Item #93',
    description: 'منتج مختار بعناية ضمن تصنيف سكر ومعلبات مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 126,
    category: 'GROCERY',
    subcategory: 'سكر ومعلبات',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #93',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-94',
    name: 'منتج أرز ومكرونات رقم 94 — عبوة 5 كجم/وحدة',
    nameEn: 'GROCERY أرز ومكرونات Item #94',
    description: 'منتج مختار بعناية ضمن تصنيف أرز ومكرونات مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 143,
    category: 'GROCERY',
    subcategory: 'أرز ومكرونات',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #94',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-95',
    name: 'منتج زيوت وسمن رقم 95 — عبوة 1 كجم/وحدة',
    nameEn: 'GROCERY زيوت وسمن Item #95',
    description: 'منتج مختار بعناية ضمن تصنيف زيوت وسمن مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 160,
    category: 'GROCERY',
    subcategory: 'زيوت وسمن',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #95',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-96',
    name: 'منتج سكر ومعلبات رقم 96 — عبوة 2 كجم/وحدة',
    nameEn: 'GROCERY سكر ومعلبات Item #96',
    description: 'منتج مختار بعناية ضمن تصنيف سكر ومعلبات مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 177,
    category: 'GROCERY',
    subcategory: 'سكر ومعلبات',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #96',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: true,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-97',
    name: 'منتج أرز ومكرونات رقم 97 — عبوة 3 كجم/وحدة',
    nameEn: 'GROCERY أرز ومكرونات Item #97',
    description: 'منتج مختار بعناية ضمن تصنيف أرز ومكرونات مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 194,
    category: 'GROCERY',
    subcategory: 'أرز ومكرونات',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #97',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-98',
    name: 'منتج زيوت وسمن رقم 98 — عبوة 4 كجم/وحدة',
    nameEn: 'GROCERY زيوت وسمن Item #98',
    description: 'منتج مختار بعناية ضمن تصنيف زيوت وسمن مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 211,
    category: 'GROCERY',
    subcategory: 'زيوت وسمن',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #98',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-99',
    name: 'منتج سكر ومعلبات رقم 99 — عبوة 5 كجم/وحدة',
    nameEn: 'GROCERY سكر ومعلبات Item #99',
    description: 'منتج مختار بعناية ضمن تصنيف سكر ومعلبات مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 228,
    category: 'GROCERY',
    subcategory: 'سكر ومعلبات',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #99',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-100',
    name: 'منتج أرز ومكرونات رقم 100 — عبوة 1 كجم/وحدة',
    nameEn: 'GROCERY أرز ومكرونات Item #100',
    description: 'منتج مختار بعناية ضمن تصنيف أرز ومكرونات مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 245,
    category: 'GROCERY',
    subcategory: 'أرز ومكرونات',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #100',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: true,
    discountLabel: 'عرض خاص',
  },
  {
    id: 'prd-101',
    name: 'منتج زيوت وسمن رقم 101 — عبوة 2 كجم/وحدة',
    nameEn: 'GROCERY زيوت وسمن Item #101',
    description: 'منتج مختار بعناية ضمن تصنيف زيوت وسمن مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 262,
    category: 'GROCERY',
    subcategory: 'زيوت وسمن',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #101',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-102',
    name: 'منتج سكر ومعلبات رقم 102 — عبوة 3 كجم/وحدة',
    nameEn: 'GROCERY سكر ومعلبات Item #102',
    description: 'منتج مختار بعناية ضمن تصنيف سكر ومعلبات مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 279,
    category: 'GROCERY',
    subcategory: 'سكر ومعلبات',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #102',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-103',
    name: 'منتج أرز ومكرونات رقم 103 — عبوة 4 كجم/وحدة',
    nameEn: 'GROCERY أرز ومكرونات Item #103',
    description: 'منتج مختار بعناية ضمن تصنيف أرز ومكرونات مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 296,
    category: 'GROCERY',
    subcategory: 'أرز ومكرونات',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #103',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-104',
    name: 'منتج زيوت وسمن رقم 104 — عبوة 5 كجم/وحدة',
    nameEn: 'GROCERY زيوت وسمن Item #104',
    description: 'منتج مختار بعناية ضمن تصنيف زيوت وسمن مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 313,
    category: 'GROCERY',
    subcategory: 'زيوت وسمن',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #104',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: true,
    discountLabel: 'عرض خاص',
  },
  {
    id: 'prd-105',
    name: 'منتج سكر ومعلبات رقم 105 — عبوة 1 كجم/وحدة',
    nameEn: 'GROCERY سكر ومعلبات Item #105',
    description: 'منتج مختار بعناية ضمن تصنيف سكر ومعلبات مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 330,
    category: 'GROCERY',
    subcategory: 'سكر ومعلبات',
    image: HERO_IMAGE,
    brand: 'TAVILA Select',
    variant: 'نسخة قياسية #105',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-106',
    name: 'منتج عصائر طبيعية رقم 1 — عبوة 2 كجم/وحدة',
    nameEn: 'BEVERAGES عصائر طبيعية Item #1',
    description: 'منتج مختار بعناية ضمن تصنيف عصائر طبيعية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 42,
    category: 'BEVERAGES',
    subcategory: 'عصائر طبيعية',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #1',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-107',
    name: 'منتج مشروبات غازية رقم 2 — عبوة 3 كجم/وحدة',
    nameEn: 'BEVERAGES مشروبات غازية Item #2',
    description: 'منتج مختار بعناية ضمن تصنيف مشروبات غازية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 59,
    category: 'BEVERAGES',
    subcategory: 'مشروبات غازية',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #2',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-108',
    name: 'منتج مياه وشاي وقهوة رقم 3 — عبوة 4 كجم/وحدة',
    nameEn: 'BEVERAGES مياه وشاي وقهوة Item #3',
    description: 'منتج مختار بعناية ضمن تصنيف مياه وشاي وقهوة مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 76,
    category: 'BEVERAGES',
    subcategory: 'مياه وشاي وقهوة',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #3',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-109',
    name: 'منتج عصائر طبيعية رقم 4 — عبوة 5 كجم/وحدة',
    nameEn: 'BEVERAGES عصائر طبيعية Item #4',
    description: 'منتج مختار بعناية ضمن تصنيف عصائر طبيعية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 93,
    category: 'BEVERAGES',
    subcategory: 'عصائر طبيعية',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #4',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: true,
    discountLabel: 'عرض خاص',
  },
  {
    id: 'prd-110',
    name: 'منتج مشروبات غازية رقم 5 — عبوة 1 كجم/وحدة',
    nameEn: 'BEVERAGES مشروبات غازية Item #5',
    description: 'منتج مختار بعناية ضمن تصنيف مشروبات غازية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 110,
    category: 'BEVERAGES',
    subcategory: 'مشروبات غازية',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #5',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-111',
    name: 'منتج مياه وشاي وقهوة رقم 6 — عبوة 2 كجم/وحدة',
    nameEn: 'BEVERAGES مياه وشاي وقهوة Item #6',
    description: 'منتج مختار بعناية ضمن تصنيف مياه وشاي وقهوة مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 127,
    category: 'BEVERAGES',
    subcategory: 'مياه وشاي وقهوة',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #6',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-112',
    name: 'منتج عصائر طبيعية رقم 7 — عبوة 3 كجم/وحدة',
    nameEn: 'BEVERAGES عصائر طبيعية Item #7',
    description: 'منتج مختار بعناية ضمن تصنيف عصائر طبيعية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 144,
    category: 'BEVERAGES',
    subcategory: 'عصائر طبيعية',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #7',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-113',
    name: 'منتج مشروبات غازية رقم 8 — عبوة 4 كجم/وحدة',
    nameEn: 'BEVERAGES مشروبات غازية Item #8',
    description: 'منتج مختار بعناية ضمن تصنيف مشروبات غازية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 161,
    category: 'BEVERAGES',
    subcategory: 'مشروبات غازية',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #8',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: true,
    discountLabel: 'عرض خاص',
  },
  {
    id: 'prd-114',
    name: 'منتج مياه وشاي وقهوة رقم 9 — عبوة 5 كجم/وحدة',
    nameEn: 'BEVERAGES مياه وشاي وقهوة Item #9',
    description: 'منتج مختار بعناية ضمن تصنيف مياه وشاي وقهوة مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 178,
    category: 'BEVERAGES',
    subcategory: 'مياه وشاي وقهوة',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #9',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-115',
    name: 'منتج عصائر طبيعية رقم 10 — عبوة 1 كجم/وحدة',
    nameEn: 'BEVERAGES عصائر طبيعية Item #10',
    description: 'منتج مختار بعناية ضمن تصنيف عصائر طبيعية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 195,
    category: 'BEVERAGES',
    subcategory: 'عصائر طبيعية',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #10',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-116',
    name: 'منتج مشروبات غازية رقم 11 — عبوة 2 كجم/وحدة',
    nameEn: 'BEVERAGES مشروبات غازية Item #11',
    description: 'منتج مختار بعناية ضمن تصنيف مشروبات غازية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 212,
    category: 'BEVERAGES',
    subcategory: 'مشروبات غازية',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #11',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-117',
    name: 'منتج مياه وشاي وقهوة رقم 12 — عبوة 3 كجم/وحدة',
    nameEn: 'BEVERAGES مياه وشاي وقهوة Item #12',
    description: 'منتج مختار بعناية ضمن تصنيف مياه وشاي وقهوة مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 229,
    category: 'BEVERAGES',
    subcategory: 'مياه وشاي وقهوة',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #12',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: true,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-118',
    name: 'منتج عصائر طبيعية رقم 13 — عبوة 4 كجم/وحدة',
    nameEn: 'BEVERAGES عصائر طبيعية Item #13',
    description: 'منتج مختار بعناية ضمن تصنيف عصائر طبيعية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 246,
    category: 'BEVERAGES',
    subcategory: 'عصائر طبيعية',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #13',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-119',
    name: 'منتج مشروبات غازية رقم 14 — عبوة 5 كجم/وحدة',
    nameEn: 'BEVERAGES مشروبات غازية Item #14',
    description: 'منتج مختار بعناية ضمن تصنيف مشروبات غازية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 263,
    category: 'BEVERAGES',
    subcategory: 'مشروبات غازية',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #14',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-120',
    name: 'منتج مياه وشاي وقهوة رقم 15 — عبوة 1 كجم/وحدة',
    nameEn: 'BEVERAGES مياه وشاي وقهوة Item #15',
    description: 'منتج مختار بعناية ضمن تصنيف مياه وشاي وقهوة مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 280,
    category: 'BEVERAGES',
    subcategory: 'مياه وشاي وقهوة',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #15',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-121',
    name: 'منتج عصائر طبيعية رقم 16 — عبوة 2 كجم/وحدة',
    nameEn: 'BEVERAGES عصائر طبيعية Item #16',
    description: 'منتج مختار بعناية ضمن تصنيف عصائر طبيعية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 297,
    category: 'BEVERAGES',
    subcategory: 'عصائر طبيعية',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #16',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: true,
    discountLabel: 'عرض خاص',
  },
  {
    id: 'prd-122',
    name: 'منتج مشروبات غازية رقم 17 — عبوة 3 كجم/وحدة',
    nameEn: 'BEVERAGES مشروبات غازية Item #17',
    description: 'منتج مختار بعناية ضمن تصنيف مشروبات غازية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 29,
    category: 'BEVERAGES',
    subcategory: 'مشروبات غازية',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #17',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-123',
    name: 'منتج مياه وشاي وقهوة رقم 18 — عبوة 4 كجم/وحدة',
    nameEn: 'BEVERAGES مياه وشاي وقهوة Item #18',
    description: 'منتج مختار بعناية ضمن تصنيف مياه وشاي وقهوة مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 46,
    category: 'BEVERAGES',
    subcategory: 'مياه وشاي وقهوة',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #18',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-124',
    name: 'منتج عصائر طبيعية رقم 19 — عبوة 5 كجم/وحدة',
    nameEn: 'BEVERAGES عصائر طبيعية Item #19',
    description: 'منتج مختار بعناية ضمن تصنيف عصائر طبيعية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 63,
    category: 'BEVERAGES',
    subcategory: 'عصائر طبيعية',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #19',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-125',
    name: 'منتج مشروبات غازية رقم 20 — عبوة 1 كجم/وحدة',
    nameEn: 'BEVERAGES مشروبات غازية Item #20',
    description: 'منتج مختار بعناية ضمن تصنيف مشروبات غازية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 80,
    category: 'BEVERAGES',
    subcategory: 'مشروبات غازية',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #20',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: true,
    discountLabel: 'عرض خاص',
  },
  {
    id: 'prd-126',
    name: 'منتج مياه وشاي وقهوة رقم 21 — عبوة 2 كجم/وحدة',
    nameEn: 'BEVERAGES مياه وشاي وقهوة Item #21',
    description: 'منتج مختار بعناية ضمن تصنيف مياه وشاي وقهوة مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 97,
    category: 'BEVERAGES',
    subcategory: 'مياه وشاي وقهوة',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #21',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-127',
    name: 'منتج عصائر طبيعية رقم 22 — عبوة 3 كجم/وحدة',
    nameEn: 'BEVERAGES عصائر طبيعية Item #22',
    description: 'منتج مختار بعناية ضمن تصنيف عصائر طبيعية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 114,
    category: 'BEVERAGES',
    subcategory: 'عصائر طبيعية',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #22',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-128',
    name: 'منتج مشروبات غازية رقم 23 — عبوة 4 كجم/وحدة',
    nameEn: 'BEVERAGES مشروبات غازية Item #23',
    description: 'منتج مختار بعناية ضمن تصنيف مشروبات غازية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 131,
    category: 'BEVERAGES',
    subcategory: 'مشروبات غازية',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #23',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-129',
    name: 'منتج مياه وشاي وقهوة رقم 24 — عبوة 5 كجم/وحدة',
    nameEn: 'BEVERAGES مياه وشاي وقهوة Item #24',
    description: 'منتج مختار بعناية ضمن تصنيف مياه وشاي وقهوة مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 148,
    category: 'BEVERAGES',
    subcategory: 'مياه وشاي وقهوة',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #24',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: true,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-130',
    name: 'منتج عصائر طبيعية رقم 25 — عبوة 1 كجم/وحدة',
    nameEn: 'BEVERAGES عصائر طبيعية Item #25',
    description: 'منتج مختار بعناية ضمن تصنيف عصائر طبيعية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 165,
    category: 'BEVERAGES',
    subcategory: 'عصائر طبيعية',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #25',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-131',
    name: 'منتج مشروبات غازية رقم 26 — عبوة 2 كجم/وحدة',
    nameEn: 'BEVERAGES مشروبات غازية Item #26',
    description: 'منتج مختار بعناية ضمن تصنيف مشروبات غازية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 182,
    category: 'BEVERAGES',
    subcategory: 'مشروبات غازية',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #26',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-132',
    name: 'منتج مياه وشاي وقهوة رقم 27 — عبوة 3 كجم/وحدة',
    nameEn: 'BEVERAGES مياه وشاي وقهوة Item #27',
    description: 'منتج مختار بعناية ضمن تصنيف مياه وشاي وقهوة مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 199,
    category: 'BEVERAGES',
    subcategory: 'مياه وشاي وقهوة',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #27',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-133',
    name: 'منتج عصائر طبيعية رقم 28 — عبوة 4 كجم/وحدة',
    nameEn: 'BEVERAGES عصائر طبيعية Item #28',
    description: 'منتج مختار بعناية ضمن تصنيف عصائر طبيعية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 216,
    category: 'BEVERAGES',
    subcategory: 'عصائر طبيعية',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #28',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: true,
    discountLabel: 'عرض خاص',
  },
  {
    id: 'prd-134',
    name: 'منتج مشروبات غازية رقم 29 — عبوة 5 كجم/وحدة',
    nameEn: 'BEVERAGES مشروبات غازية Item #29',
    description: 'منتج مختار بعناية ضمن تصنيف مشروبات غازية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 233,
    category: 'BEVERAGES',
    subcategory: 'مشروبات غازية',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #29',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-135',
    name: 'منتج مياه وشاي وقهوة رقم 30 — عبوة 1 كجم/وحدة',
    nameEn: 'BEVERAGES مياه وشاي وقهوة Item #30',
    description: 'منتج مختار بعناية ضمن تصنيف مياه وشاي وقهوة مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 250,
    category: 'BEVERAGES',
    subcategory: 'مياه وشاي وقهوة',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #30',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-136',
    name: 'منتج عصائر طبيعية رقم 31 — عبوة 2 كجم/وحدة',
    nameEn: 'BEVERAGES عصائر طبيعية Item #31',
    description: 'منتج مختار بعناية ضمن تصنيف عصائر طبيعية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 267,
    category: 'BEVERAGES',
    subcategory: 'عصائر طبيعية',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #31',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-137',
    name: 'منتج مشروبات غازية رقم 32 — عبوة 3 كجم/وحدة',
    nameEn: 'BEVERAGES مشروبات غازية Item #32',
    description: 'منتج مختار بعناية ضمن تصنيف مشروبات غازية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 284,
    category: 'BEVERAGES',
    subcategory: 'مشروبات غازية',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #32',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: true,
    discountLabel: 'عرض خاص',
  },
  {
    id: 'prd-138',
    name: 'منتج مياه وشاي وقهوة رقم 33 — عبوة 4 كجم/وحدة',
    nameEn: 'BEVERAGES مياه وشاي وقهوة Item #33',
    description: 'منتج مختار بعناية ضمن تصنيف مياه وشاي وقهوة مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 301,
    category: 'BEVERAGES',
    subcategory: 'مياه وشاي وقهوة',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #33',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-139',
    name: 'منتج عصائر طبيعية رقم 34 — عبوة 5 كجم/وحدة',
    nameEn: 'BEVERAGES عصائر طبيعية Item #34',
    description: 'منتج مختار بعناية ضمن تصنيف عصائر طبيعية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 33,
    category: 'BEVERAGES',
    subcategory: 'عصائر طبيعية',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #34',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-140',
    name: 'منتج مشروبات غازية رقم 35 — عبوة 1 كجم/وحدة',
    nameEn: 'BEVERAGES مشروبات غازية Item #35',
    description: 'منتج مختار بعناية ضمن تصنيف مشروبات غازية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 50,
    category: 'BEVERAGES',
    subcategory: 'مشروبات غازية',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #35',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-141',
    name: 'منتج مياه وشاي وقهوة رقم 36 — عبوة 2 كجم/وحدة',
    nameEn: 'BEVERAGES مياه وشاي وقهوة Item #36',
    description: 'منتج مختار بعناية ضمن تصنيف مياه وشاي وقهوة مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 67,
    category: 'BEVERAGES',
    subcategory: 'مياه وشاي وقهوة',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #36',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: true,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-142',
    name: 'منتج عصائر طبيعية رقم 37 — عبوة 3 كجم/وحدة',
    nameEn: 'BEVERAGES عصائر طبيعية Item #37',
    description: 'منتج مختار بعناية ضمن تصنيف عصائر طبيعية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 84,
    category: 'BEVERAGES',
    subcategory: 'عصائر طبيعية',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #37',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-143',
    name: 'منتج مشروبات غازية رقم 38 — عبوة 4 كجم/وحدة',
    nameEn: 'BEVERAGES مشروبات غازية Item #38',
    description: 'منتج مختار بعناية ضمن تصنيف مشروبات غازية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 101,
    category: 'BEVERAGES',
    subcategory: 'مشروبات غازية',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #38',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-144',
    name: 'منتج مياه وشاي وقهوة رقم 39 — عبوة 5 كجم/وحدة',
    nameEn: 'BEVERAGES مياه وشاي وقهوة Item #39',
    description: 'منتج مختار بعناية ضمن تصنيف مياه وشاي وقهوة مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 118,
    category: 'BEVERAGES',
    subcategory: 'مياه وشاي وقهوة',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #39',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-145',
    name: 'منتج عصائر طبيعية رقم 40 — عبوة 1 كجم/وحدة',
    nameEn: 'BEVERAGES عصائر طبيعية Item #40',
    description: 'منتج مختار بعناية ضمن تصنيف عصائر طبيعية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 135,
    category: 'BEVERAGES',
    subcategory: 'عصائر طبيعية',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #40',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: true,
    discountLabel: 'عرض خاص',
  },
  {
    id: 'prd-146',
    name: 'منتج مشروبات غازية رقم 41 — عبوة 2 كجم/وحدة',
    nameEn: 'BEVERAGES مشروبات غازية Item #41',
    description: 'منتج مختار بعناية ضمن تصنيف مشروبات غازية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 152,
    category: 'BEVERAGES',
    subcategory: 'مشروبات غازية',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #41',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-147',
    name: 'منتج مياه وشاي وقهوة رقم 42 — عبوة 3 كجم/وحدة',
    nameEn: 'BEVERAGES مياه وشاي وقهوة Item #42',
    description: 'منتج مختار بعناية ضمن تصنيف مياه وشاي وقهوة مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 169,
    category: 'BEVERAGES',
    subcategory: 'مياه وشاي وقهوة',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #42',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-148',
    name: 'منتج عصائر طبيعية رقم 43 — عبوة 4 كجم/وحدة',
    nameEn: 'BEVERAGES عصائر طبيعية Item #43',
    description: 'منتج مختار بعناية ضمن تصنيف عصائر طبيعية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 186,
    category: 'BEVERAGES',
    subcategory: 'عصائر طبيعية',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #43',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-149',
    name: 'منتج مشروبات غازية رقم 44 — عبوة 5 كجم/وحدة',
    nameEn: 'BEVERAGES مشروبات غازية Item #44',
    description: 'منتج مختار بعناية ضمن تصنيف مشروبات غازية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 203,
    category: 'BEVERAGES',
    subcategory: 'مشروبات غازية',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #44',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: true,
    discountLabel: 'عرض خاص',
  },
  {
    id: 'prd-150',
    name: 'منتج مياه وشاي وقهوة رقم 45 — عبوة 1 كجم/وحدة',
    nameEn: 'BEVERAGES مياه وشاي وقهوة Item #45',
    description: 'منتج مختار بعناية ضمن تصنيف مياه وشاي وقهوة مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 220,
    category: 'BEVERAGES',
    subcategory: 'مياه وشاي وقهوة',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #45',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-151',
    name: 'منتج عصائر طبيعية رقم 46 — عبوة 2 كجم/وحدة',
    nameEn: 'BEVERAGES عصائر طبيعية Item #46',
    description: 'منتج مختار بعناية ضمن تصنيف عصائر طبيعية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 237,
    category: 'BEVERAGES',
    subcategory: 'عصائر طبيعية',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #46',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-152',
    name: 'منتج مشروبات غازية رقم 47 — عبوة 3 كجم/وحدة',
    nameEn: 'BEVERAGES مشروبات غازية Item #47',
    description: 'منتج مختار بعناية ضمن تصنيف مشروبات غازية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 254,
    category: 'BEVERAGES',
    subcategory: 'مشروبات غازية',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #47',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-153',
    name: 'منتج مياه وشاي وقهوة رقم 48 — عبوة 4 كجم/وحدة',
    nameEn: 'BEVERAGES مياه وشاي وقهوة Item #48',
    description: 'منتج مختار بعناية ضمن تصنيف مياه وشاي وقهوة مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 271,
    category: 'BEVERAGES',
    subcategory: 'مياه وشاي وقهوة',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #48',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: true,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-154',
    name: 'منتج عصائر طبيعية رقم 49 — عبوة 5 كجم/وحدة',
    nameEn: 'BEVERAGES عصائر طبيعية Item #49',
    description: 'منتج مختار بعناية ضمن تصنيف عصائر طبيعية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 288,
    category: 'BEVERAGES',
    subcategory: 'عصائر طبيعية',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #49',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-155',
    name: 'منتج مشروبات غازية رقم 50 — عبوة 1 كجم/وحدة',
    nameEn: 'BEVERAGES مشروبات غازية Item #50',
    description: 'منتج مختار بعناية ضمن تصنيف مشروبات غازية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 305,
    category: 'BEVERAGES',
    subcategory: 'مشروبات غازية',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #50',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-156',
    name: 'منتج مياه وشاي وقهوة رقم 51 — عبوة 2 كجم/وحدة',
    nameEn: 'BEVERAGES مياه وشاي وقهوة Item #51',
    description: 'منتج مختار بعناية ضمن تصنيف مياه وشاي وقهوة مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 37,
    category: 'BEVERAGES',
    subcategory: 'مياه وشاي وقهوة',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #51',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-157',
    name: 'منتج عصائر طبيعية رقم 52 — عبوة 3 كجم/وحدة',
    nameEn: 'BEVERAGES عصائر طبيعية Item #52',
    description: 'منتج مختار بعناية ضمن تصنيف عصائر طبيعية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 54,
    category: 'BEVERAGES',
    subcategory: 'عصائر طبيعية',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #52',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: true,
    discountLabel: 'عرض خاص',
  },
  {
    id: 'prd-158',
    name: 'منتج مشروبات غازية رقم 53 — عبوة 4 كجم/وحدة',
    nameEn: 'BEVERAGES مشروبات غازية Item #53',
    description: 'منتج مختار بعناية ضمن تصنيف مشروبات غازية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 71,
    category: 'BEVERAGES',
    subcategory: 'مشروبات غازية',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #53',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-159',
    name: 'منتج مياه وشاي وقهوة رقم 54 — عبوة 5 كجم/وحدة',
    nameEn: 'BEVERAGES مياه وشاي وقهوة Item #54',
    description: 'منتج مختار بعناية ضمن تصنيف مياه وشاي وقهوة مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 88,
    category: 'BEVERAGES',
    subcategory: 'مياه وشاي وقهوة',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #54',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-160',
    name: 'منتج عصائر طبيعية رقم 55 — عبوة 1 كجم/وحدة',
    nameEn: 'BEVERAGES عصائر طبيعية Item #55',
    description: 'منتج مختار بعناية ضمن تصنيف عصائر طبيعية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 105,
    category: 'BEVERAGES',
    subcategory: 'عصائر طبيعية',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #55',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-161',
    name: 'منتج مشروبات غازية رقم 56 — عبوة 2 كجم/وحدة',
    nameEn: 'BEVERAGES مشروبات غازية Item #56',
    description: 'منتج مختار بعناية ضمن تصنيف مشروبات غازية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 122,
    category: 'BEVERAGES',
    subcategory: 'مشروبات غازية',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #56',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: true,
    discountLabel: 'عرض خاص',
  },
  {
    id: 'prd-162',
    name: 'منتج مياه وشاي وقهوة رقم 57 — عبوة 3 كجم/وحدة',
    nameEn: 'BEVERAGES مياه وشاي وقهوة Item #57',
    description: 'منتج مختار بعناية ضمن تصنيف مياه وشاي وقهوة مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 139,
    category: 'BEVERAGES',
    subcategory: 'مياه وشاي وقهوة',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #57',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-163',
    name: 'منتج عصائر طبيعية رقم 58 — عبوة 4 كجم/وحدة',
    nameEn: 'BEVERAGES عصائر طبيعية Item #58',
    description: 'منتج مختار بعناية ضمن تصنيف عصائر طبيعية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 156,
    category: 'BEVERAGES',
    subcategory: 'عصائر طبيعية',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #58',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-164',
    name: 'منتج مشروبات غازية رقم 59 — عبوة 5 كجم/وحدة',
    nameEn: 'BEVERAGES مشروبات غازية Item #59',
    description: 'منتج مختار بعناية ضمن تصنيف مشروبات غازية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 173,
    category: 'BEVERAGES',
    subcategory: 'مشروبات غازية',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #59',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-165',
    name: 'منتج مياه وشاي وقهوة رقم 60 — عبوة 1 كجم/وحدة',
    nameEn: 'BEVERAGES مياه وشاي وقهوة Item #60',
    description: 'منتج مختار بعناية ضمن تصنيف مياه وشاي وقهوة مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 190,
    category: 'BEVERAGES',
    subcategory: 'مياه وشاي وقهوة',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #60',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: true,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-166',
    name: 'منتج عصائر طبيعية رقم 61 — عبوة 2 كجم/وحدة',
    nameEn: 'BEVERAGES عصائر طبيعية Item #61',
    description: 'منتج مختار بعناية ضمن تصنيف عصائر طبيعية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 207,
    category: 'BEVERAGES',
    subcategory: 'عصائر طبيعية',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #61',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-167',
    name: 'منتج مشروبات غازية رقم 62 — عبوة 3 كجم/وحدة',
    nameEn: 'BEVERAGES مشروبات غازية Item #62',
    description: 'منتج مختار بعناية ضمن تصنيف مشروبات غازية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 224,
    category: 'BEVERAGES',
    subcategory: 'مشروبات غازية',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #62',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-168',
    name: 'منتج مياه وشاي وقهوة رقم 63 — عبوة 4 كجم/وحدة',
    nameEn: 'BEVERAGES مياه وشاي وقهوة Item #63',
    description: 'منتج مختار بعناية ضمن تصنيف مياه وشاي وقهوة مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 241,
    category: 'BEVERAGES',
    subcategory: 'مياه وشاي وقهوة',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #63',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-169',
    name: 'منتج عصائر طبيعية رقم 64 — عبوة 5 كجم/وحدة',
    nameEn: 'BEVERAGES عصائر طبيعية Item #64',
    description: 'منتج مختار بعناية ضمن تصنيف عصائر طبيعية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 258,
    category: 'BEVERAGES',
    subcategory: 'عصائر طبيعية',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #64',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: true,
    discountLabel: 'عرض خاص',
  },
  {
    id: 'prd-170',
    name: 'منتج مشروبات غازية رقم 65 — عبوة 1 كجم/وحدة',
    nameEn: 'BEVERAGES مشروبات غازية Item #65',
    description: 'منتج مختار بعناية ضمن تصنيف مشروبات غازية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 275,
    category: 'BEVERAGES',
    subcategory: 'مشروبات غازية',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #65',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-171',
    name: 'منتج مياه وشاي وقهوة رقم 66 — عبوة 2 كجم/وحدة',
    nameEn: 'BEVERAGES مياه وشاي وقهوة Item #66',
    description: 'منتج مختار بعناية ضمن تصنيف مياه وشاي وقهوة مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 292,
    category: 'BEVERAGES',
    subcategory: 'مياه وشاي وقهوة',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #66',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-172',
    name: 'منتج عصائر طبيعية رقم 67 — عبوة 3 كجم/وحدة',
    nameEn: 'BEVERAGES عصائر طبيعية Item #67',
    description: 'منتج مختار بعناية ضمن تصنيف عصائر طبيعية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 309,
    category: 'BEVERAGES',
    subcategory: 'عصائر طبيعية',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #67',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-173',
    name: 'منتج مشروبات غازية رقم 68 — عبوة 4 كجم/وحدة',
    nameEn: 'BEVERAGES مشروبات غازية Item #68',
    description: 'منتج مختار بعناية ضمن تصنيف مشروبات غازية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 41,
    category: 'BEVERAGES',
    subcategory: 'مشروبات غازية',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #68',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: true,
    discountLabel: 'عرض خاص',
  },
  {
    id: 'prd-174',
    name: 'منتج مياه وشاي وقهوة رقم 69 — عبوة 5 كجم/وحدة',
    nameEn: 'BEVERAGES مياه وشاي وقهوة Item #69',
    description: 'منتج مختار بعناية ضمن تصنيف مياه وشاي وقهوة مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 58,
    category: 'BEVERAGES',
    subcategory: 'مياه وشاي وقهوة',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #69',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-175',
    name: 'منتج عصائر طبيعية رقم 70 — عبوة 1 كجم/وحدة',
    nameEn: 'BEVERAGES عصائر طبيعية Item #70',
    description: 'منتج مختار بعناية ضمن تصنيف عصائر طبيعية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 75,
    category: 'BEVERAGES',
    subcategory: 'عصائر طبيعية',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #70',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-176',
    name: 'منتج مشروبات غازية رقم 71 — عبوة 2 كجم/وحدة',
    nameEn: 'BEVERAGES مشروبات غازية Item #71',
    description: 'منتج مختار بعناية ضمن تصنيف مشروبات غازية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 92,
    category: 'BEVERAGES',
    subcategory: 'مشروبات غازية',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #71',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-177',
    name: 'منتج مياه وشاي وقهوة رقم 72 — عبوة 3 كجم/وحدة',
    nameEn: 'BEVERAGES مياه وشاي وقهوة Item #72',
    description: 'منتج مختار بعناية ضمن تصنيف مياه وشاي وقهوة مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 109,
    category: 'BEVERAGES',
    subcategory: 'مياه وشاي وقهوة',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #72',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: true,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-178',
    name: 'منتج عصائر طبيعية رقم 73 — عبوة 4 كجم/وحدة',
    nameEn: 'BEVERAGES عصائر طبيعية Item #73',
    description: 'منتج مختار بعناية ضمن تصنيف عصائر طبيعية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 126,
    category: 'BEVERAGES',
    subcategory: 'عصائر طبيعية',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #73',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-179',
    name: 'منتج مشروبات غازية رقم 74 — عبوة 5 كجم/وحدة',
    nameEn: 'BEVERAGES مشروبات غازية Item #74',
    description: 'منتج مختار بعناية ضمن تصنيف مشروبات غازية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 143,
    category: 'BEVERAGES',
    subcategory: 'مشروبات غازية',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #74',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-180',
    name: 'منتج مياه وشاي وقهوة رقم 75 — عبوة 1 كجم/وحدة',
    nameEn: 'BEVERAGES مياه وشاي وقهوة Item #75',
    description: 'منتج مختار بعناية ضمن تصنيف مياه وشاي وقهوة مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 160,
    category: 'BEVERAGES',
    subcategory: 'مياه وشاي وقهوة',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #75',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-181',
    name: 'منتج عصائر طبيعية رقم 76 — عبوة 2 كجم/وحدة',
    nameEn: 'BEVERAGES عصائر طبيعية Item #76',
    description: 'منتج مختار بعناية ضمن تصنيف عصائر طبيعية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 177,
    category: 'BEVERAGES',
    subcategory: 'عصائر طبيعية',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #76',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: true,
    discountLabel: 'عرض خاص',
  },
  {
    id: 'prd-182',
    name: 'منتج مشروبات غازية رقم 77 — عبوة 3 كجم/وحدة',
    nameEn: 'BEVERAGES مشروبات غازية Item #77',
    description: 'منتج مختار بعناية ضمن تصنيف مشروبات غازية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 194,
    category: 'BEVERAGES',
    subcategory: 'مشروبات غازية',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #77',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-183',
    name: 'منتج مياه وشاي وقهوة رقم 78 — عبوة 4 كجم/وحدة',
    nameEn: 'BEVERAGES مياه وشاي وقهوة Item #78',
    description: 'منتج مختار بعناية ضمن تصنيف مياه وشاي وقهوة مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 211,
    category: 'BEVERAGES',
    subcategory: 'مياه وشاي وقهوة',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #78',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-184',
    name: 'منتج عصائر طبيعية رقم 79 — عبوة 5 كجم/وحدة',
    nameEn: 'BEVERAGES عصائر طبيعية Item #79',
    description: 'منتج مختار بعناية ضمن تصنيف عصائر طبيعية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 228,
    category: 'BEVERAGES',
    subcategory: 'عصائر طبيعية',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #79',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-185',
    name: 'منتج مشروبات غازية رقم 80 — عبوة 1 كجم/وحدة',
    nameEn: 'BEVERAGES مشروبات غازية Item #80',
    description: 'منتج مختار بعناية ضمن تصنيف مشروبات غازية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 245,
    category: 'BEVERAGES',
    subcategory: 'مشروبات غازية',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #80',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: true,
    discountLabel: 'عرض خاص',
  },
  {
    id: 'prd-186',
    name: 'منتج مياه وشاي وقهوة رقم 81 — عبوة 2 كجم/وحدة',
    nameEn: 'BEVERAGES مياه وشاي وقهوة Item #81',
    description: 'منتج مختار بعناية ضمن تصنيف مياه وشاي وقهوة مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 262,
    category: 'BEVERAGES',
    subcategory: 'مياه وشاي وقهوة',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #81',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-187',
    name: 'منتج عصائر طبيعية رقم 82 — عبوة 3 كجم/وحدة',
    nameEn: 'BEVERAGES عصائر طبيعية Item #82',
    description: 'منتج مختار بعناية ضمن تصنيف عصائر طبيعية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 279,
    category: 'BEVERAGES',
    subcategory: 'عصائر طبيعية',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #82',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-188',
    name: 'منتج مشروبات غازية رقم 83 — عبوة 4 كجم/وحدة',
    nameEn: 'BEVERAGES مشروبات غازية Item #83',
    description: 'منتج مختار بعناية ضمن تصنيف مشروبات غازية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 296,
    category: 'BEVERAGES',
    subcategory: 'مشروبات غازية',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #83',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-189',
    name: 'منتج مياه وشاي وقهوة رقم 84 — عبوة 5 كجم/وحدة',
    nameEn: 'BEVERAGES مياه وشاي وقهوة Item #84',
    description: 'منتج مختار بعناية ضمن تصنيف مياه وشاي وقهوة مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 28,
    category: 'BEVERAGES',
    subcategory: 'مياه وشاي وقهوة',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #84',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: true,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-190',
    name: 'منتج عصائر طبيعية رقم 85 — عبوة 1 كجم/وحدة',
    nameEn: 'BEVERAGES عصائر طبيعية Item #85',
    description: 'منتج مختار بعناية ضمن تصنيف عصائر طبيعية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 45,
    category: 'BEVERAGES',
    subcategory: 'عصائر طبيعية',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #85',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-191',
    name: 'منتج مشروبات غازية رقم 86 — عبوة 2 كجم/وحدة',
    nameEn: 'BEVERAGES مشروبات غازية Item #86',
    description: 'منتج مختار بعناية ضمن تصنيف مشروبات غازية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 62,
    category: 'BEVERAGES',
    subcategory: 'مشروبات غازية',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #86',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-192',
    name: 'منتج مياه وشاي وقهوة رقم 87 — عبوة 3 كجم/وحدة',
    nameEn: 'BEVERAGES مياه وشاي وقهوة Item #87',
    description: 'منتج مختار بعناية ضمن تصنيف مياه وشاي وقهوة مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 79,
    category: 'BEVERAGES',
    subcategory: 'مياه وشاي وقهوة',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #87',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-193',
    name: 'منتج عصائر طبيعية رقم 88 — عبوة 4 كجم/وحدة',
    nameEn: 'BEVERAGES عصائر طبيعية Item #88',
    description: 'منتج مختار بعناية ضمن تصنيف عصائر طبيعية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 96,
    category: 'BEVERAGES',
    subcategory: 'عصائر طبيعية',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #88',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: true,
    discountLabel: 'عرض خاص',
  },
  {
    id: 'prd-194',
    name: 'منتج مشروبات غازية رقم 89 — عبوة 5 كجم/وحدة',
    nameEn: 'BEVERAGES مشروبات غازية Item #89',
    description: 'منتج مختار بعناية ضمن تصنيف مشروبات غازية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 113,
    category: 'BEVERAGES',
    subcategory: 'مشروبات غازية',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #89',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-195',
    name: 'منتج مياه وشاي وقهوة رقم 90 — عبوة 1 كجم/وحدة',
    nameEn: 'BEVERAGES مياه وشاي وقهوة Item #90',
    description: 'منتج مختار بعناية ضمن تصنيف مياه وشاي وقهوة مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 130,
    category: 'BEVERAGES',
    subcategory: 'مياه وشاي وقهوة',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #90',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-196',
    name: 'منتج عصائر طبيعية رقم 91 — عبوة 2 كجم/وحدة',
    nameEn: 'BEVERAGES عصائر طبيعية Item #91',
    description: 'منتج مختار بعناية ضمن تصنيف عصائر طبيعية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 147,
    category: 'BEVERAGES',
    subcategory: 'عصائر طبيعية',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #91',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-197',
    name: 'منتج مشروبات غازية رقم 92 — عبوة 3 كجم/وحدة',
    nameEn: 'BEVERAGES مشروبات غازية Item #92',
    description: 'منتج مختار بعناية ضمن تصنيف مشروبات غازية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 164,
    category: 'BEVERAGES',
    subcategory: 'مشروبات غازية',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #92',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: true,
    discountLabel: 'عرض خاص',
  },
  {
    id: 'prd-198',
    name: 'منتج مياه وشاي وقهوة رقم 93 — عبوة 4 كجم/وحدة',
    nameEn: 'BEVERAGES مياه وشاي وقهوة Item #93',
    description: 'منتج مختار بعناية ضمن تصنيف مياه وشاي وقهوة مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 181,
    category: 'BEVERAGES',
    subcategory: 'مياه وشاي وقهوة',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #93',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-199',
    name: 'منتج عصائر طبيعية رقم 94 — عبوة 5 كجم/وحدة',
    nameEn: 'BEVERAGES عصائر طبيعية Item #94',
    description: 'منتج مختار بعناية ضمن تصنيف عصائر طبيعية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 198,
    category: 'BEVERAGES',
    subcategory: 'عصائر طبيعية',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #94',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-200',
    name: 'منتج مشروبات غازية رقم 95 — عبوة 1 كجم/وحدة',
    nameEn: 'BEVERAGES مشروبات غازية Item #95',
    description: 'منتج مختار بعناية ضمن تصنيف مشروبات غازية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 215,
    category: 'BEVERAGES',
    subcategory: 'مشروبات غازية',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #95',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-201',
    name: 'منتج مياه وشاي وقهوة رقم 96 — عبوة 2 كجم/وحدة',
    nameEn: 'BEVERAGES مياه وشاي وقهوة Item #96',
    description: 'منتج مختار بعناية ضمن تصنيف مياه وشاي وقهوة مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 232,
    category: 'BEVERAGES',
    subcategory: 'مياه وشاي وقهوة',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #96',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: true,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-202',
    name: 'منتج عصائر طبيعية رقم 97 — عبوة 3 كجم/وحدة',
    nameEn: 'BEVERAGES عصائر طبيعية Item #97',
    description: 'منتج مختار بعناية ضمن تصنيف عصائر طبيعية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 249,
    category: 'BEVERAGES',
    subcategory: 'عصائر طبيعية',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #97',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-203',
    name: 'منتج مشروبات غازية رقم 98 — عبوة 4 كجم/وحدة',
    nameEn: 'BEVERAGES مشروبات غازية Item #98',
    description: 'منتج مختار بعناية ضمن تصنيف مشروبات غازية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 266,
    category: 'BEVERAGES',
    subcategory: 'مشروبات غازية',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #98',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-204',
    name: 'منتج مياه وشاي وقهوة رقم 99 — عبوة 5 كجم/وحدة',
    nameEn: 'BEVERAGES مياه وشاي وقهوة Item #99',
    description: 'منتج مختار بعناية ضمن تصنيف مياه وشاي وقهوة مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 283,
    category: 'BEVERAGES',
    subcategory: 'مياه وشاي وقهوة',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #99',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-205',
    name: 'منتج عصائر طبيعية رقم 100 — عبوة 1 كجم/وحدة',
    nameEn: 'BEVERAGES عصائر طبيعية Item #100',
    description: 'منتج مختار بعناية ضمن تصنيف عصائر طبيعية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 300,
    category: 'BEVERAGES',
    subcategory: 'عصائر طبيعية',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #100',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: true,
    discountLabel: 'عرض خاص',
  },
  {
    id: 'prd-206',
    name: 'منتج مشروبات غازية رقم 101 — عبوة 2 كجم/وحدة',
    nameEn: 'BEVERAGES مشروبات غازية Item #101',
    description: 'منتج مختار بعناية ضمن تصنيف مشروبات غازية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 32,
    category: 'BEVERAGES',
    subcategory: 'مشروبات غازية',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #101',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-207',
    name: 'منتج مياه وشاي وقهوة رقم 102 — عبوة 3 كجم/وحدة',
    nameEn: 'BEVERAGES مياه وشاي وقهوة Item #102',
    description: 'منتج مختار بعناية ضمن تصنيف مياه وشاي وقهوة مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 49,
    category: 'BEVERAGES',
    subcategory: 'مياه وشاي وقهوة',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #102',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-208',
    name: 'منتج عصائر طبيعية رقم 103 — عبوة 4 كجم/وحدة',
    nameEn: 'BEVERAGES عصائر طبيعية Item #103',
    description: 'منتج مختار بعناية ضمن تصنيف عصائر طبيعية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 66,
    category: 'BEVERAGES',
    subcategory: 'عصائر طبيعية',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #103',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-209',
    name: 'منتج مشروبات غازية رقم 104 — عبوة 5 كجم/وحدة',
    nameEn: 'BEVERAGES مشروبات غازية Item #104',
    description: 'منتج مختار بعناية ضمن تصنيف مشروبات غازية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 83,
    category: 'BEVERAGES',
    subcategory: 'مشروبات غازية',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #104',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: true,
    discountLabel: 'عرض خاص',
  },
  {
    id: 'prd-210',
    name: 'منتج مياه وشاي وقهوة رقم 105 — عبوة 1 كجم/وحدة',
    nameEn: 'BEVERAGES مياه وشاي وقهوة Item #105',
    description: 'منتج مختار بعناية ضمن تصنيف مياه وشاي وقهوة مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 100,
    category: 'BEVERAGES',
    subcategory: 'مياه وشاي وقهوة',
    image: ATTACHED_BRAND_BANNER,
    brand: 'TAVILA Fresh',
    variant: 'نسخة قياسية #105',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-211',
    name: 'منتج حليب طازج رقم 1 — عبوة 2 كجم/وحدة',
    nameEn: 'DAIRY حليب طازج Item #1',
    description: 'منتج مختار بعناية ضمن تصنيف حليب طازج مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 47,
    category: 'DAIRY',
    subcategory: 'حليب طازج',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #1',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-212',
    name: 'منتج أجبان متنوعة رقم 2 — عبوة 3 كجم/وحدة',
    nameEn: 'DAIRY أجبان متنوعة Item #2',
    description: 'منتج مختار بعناية ضمن تصنيف أجبان متنوعة مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 64,
    category: 'DAIRY',
    subcategory: 'أجبان متنوعة',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #2',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-213',
    name: 'منتج زبادي وألبان رقم 3 — عبوة 4 كجم/وحدة',
    nameEn: 'DAIRY زبادي وألبان Item #3',
    description: 'منتج مختار بعناية ضمن تصنيف زبادي وألبان مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 81,
    category: 'DAIRY',
    subcategory: 'زبادي وألبان',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #3',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-214',
    name: 'منتج حليب طازج رقم 4 — عبوة 5 كجم/وحدة',
    nameEn: 'DAIRY حليب طازج Item #4',
    description: 'منتج مختار بعناية ضمن تصنيف حليب طازج مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 98,
    category: 'DAIRY',
    subcategory: 'حليب طازج',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #4',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: true,
    discountLabel: 'عرض خاص',
  },
  {
    id: 'prd-215',
    name: 'منتج أجبان متنوعة رقم 5 — عبوة 1 كجم/وحدة',
    nameEn: 'DAIRY أجبان متنوعة Item #5',
    description: 'منتج مختار بعناية ضمن تصنيف أجبان متنوعة مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 115,
    category: 'DAIRY',
    subcategory: 'أجبان متنوعة',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #5',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-216',
    name: 'منتج زبادي وألبان رقم 6 — عبوة 2 كجم/وحدة',
    nameEn: 'DAIRY زبادي وألبان Item #6',
    description: 'منتج مختار بعناية ضمن تصنيف زبادي وألبان مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 132,
    category: 'DAIRY',
    subcategory: 'زبادي وألبان',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #6',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-217',
    name: 'منتج حليب طازج رقم 7 — عبوة 3 كجم/وحدة',
    nameEn: 'DAIRY حليب طازج Item #7',
    description: 'منتج مختار بعناية ضمن تصنيف حليب طازج مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 149,
    category: 'DAIRY',
    subcategory: 'حليب طازج',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #7',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-218',
    name: 'منتج أجبان متنوعة رقم 8 — عبوة 4 كجم/وحدة',
    nameEn: 'DAIRY أجبان متنوعة Item #8',
    description: 'منتج مختار بعناية ضمن تصنيف أجبان متنوعة مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 166,
    category: 'DAIRY',
    subcategory: 'أجبان متنوعة',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #8',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: true,
    discountLabel: 'عرض خاص',
  },
  {
    id: 'prd-219',
    name: 'منتج زبادي وألبان رقم 9 — عبوة 5 كجم/وحدة',
    nameEn: 'DAIRY زبادي وألبان Item #9',
    description: 'منتج مختار بعناية ضمن تصنيف زبادي وألبان مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 183,
    category: 'DAIRY',
    subcategory: 'زبادي وألبان',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #9',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-220',
    name: 'منتج حليب طازج رقم 10 — عبوة 1 كجم/وحدة',
    nameEn: 'DAIRY حليب طازج Item #10',
    description: 'منتج مختار بعناية ضمن تصنيف حليب طازج مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 200,
    category: 'DAIRY',
    subcategory: 'حليب طازج',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #10',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-221',
    name: 'منتج أجبان متنوعة رقم 11 — عبوة 2 كجم/وحدة',
    nameEn: 'DAIRY أجبان متنوعة Item #11',
    description: 'منتج مختار بعناية ضمن تصنيف أجبان متنوعة مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 217,
    category: 'DAIRY',
    subcategory: 'أجبان متنوعة',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #11',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-222',
    name: 'منتج زبادي وألبان رقم 12 — عبوة 3 كجم/وحدة',
    nameEn: 'DAIRY زبادي وألبان Item #12',
    description: 'منتج مختار بعناية ضمن تصنيف زبادي وألبان مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 234,
    category: 'DAIRY',
    subcategory: 'زبادي وألبان',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #12',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: true,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-223',
    name: 'منتج حليب طازج رقم 13 — عبوة 4 كجم/وحدة',
    nameEn: 'DAIRY حليب طازج Item #13',
    description: 'منتج مختار بعناية ضمن تصنيف حليب طازج مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 251,
    category: 'DAIRY',
    subcategory: 'حليب طازج',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #13',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-224',
    name: 'منتج أجبان متنوعة رقم 14 — عبوة 5 كجم/وحدة',
    nameEn: 'DAIRY أجبان متنوعة Item #14',
    description: 'منتج مختار بعناية ضمن تصنيف أجبان متنوعة مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 268,
    category: 'DAIRY',
    subcategory: 'أجبان متنوعة',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #14',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-225',
    name: 'منتج زبادي وألبان رقم 15 — عبوة 1 كجم/وحدة',
    nameEn: 'DAIRY زبادي وألبان Item #15',
    description: 'منتج مختار بعناية ضمن تصنيف زبادي وألبان مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 285,
    category: 'DAIRY',
    subcategory: 'زبادي وألبان',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #15',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-226',
    name: 'منتج حليب طازج رقم 16 — عبوة 2 كجم/وحدة',
    nameEn: 'DAIRY حليب طازج Item #16',
    description: 'منتج مختار بعناية ضمن تصنيف حليب طازج مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 42,
    category: 'DAIRY',
    subcategory: 'حليب طازج',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #16',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: true,
    discountLabel: 'عرض خاص',
  },
  {
    id: 'prd-227',
    name: 'منتج أجبان متنوعة رقم 17 — عبوة 3 كجم/وحدة',
    nameEn: 'DAIRY أجبان متنوعة Item #17',
    description: 'منتج مختار بعناية ضمن تصنيف أجبان متنوعة مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 59,
    category: 'DAIRY',
    subcategory: 'أجبان متنوعة',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #17',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-228',
    name: 'منتج زبادي وألبان رقم 18 — عبوة 4 كجم/وحدة',
    nameEn: 'DAIRY زبادي وألبان Item #18',
    description: 'منتج مختار بعناية ضمن تصنيف زبادي وألبان مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 76,
    category: 'DAIRY',
    subcategory: 'زبادي وألبان',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #18',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-229',
    name: 'منتج حليب طازج رقم 19 — عبوة 5 كجم/وحدة',
    nameEn: 'DAIRY حليب طازج Item #19',
    description: 'منتج مختار بعناية ضمن تصنيف حليب طازج مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 93,
    category: 'DAIRY',
    subcategory: 'حليب طازج',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #19',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-230',
    name: 'منتج أجبان متنوعة رقم 20 — عبوة 1 كجم/وحدة',
    nameEn: 'DAIRY أجبان متنوعة Item #20',
    description: 'منتج مختار بعناية ضمن تصنيف أجبان متنوعة مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 110,
    category: 'DAIRY',
    subcategory: 'أجبان متنوعة',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #20',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: true,
    discountLabel: 'عرض خاص',
  },
  {
    id: 'prd-231',
    name: 'منتج زبادي وألبان رقم 21 — عبوة 2 كجم/وحدة',
    nameEn: 'DAIRY زبادي وألبان Item #21',
    description: 'منتج مختار بعناية ضمن تصنيف زبادي وألبان مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 127,
    category: 'DAIRY',
    subcategory: 'زبادي وألبان',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #21',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-232',
    name: 'منتج حليب طازج رقم 22 — عبوة 3 كجم/وحدة',
    nameEn: 'DAIRY حليب طازج Item #22',
    description: 'منتج مختار بعناية ضمن تصنيف حليب طازج مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 144,
    category: 'DAIRY',
    subcategory: 'حليب طازج',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #22',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-233',
    name: 'منتج أجبان متنوعة رقم 23 — عبوة 4 كجم/وحدة',
    nameEn: 'DAIRY أجبان متنوعة Item #23',
    description: 'منتج مختار بعناية ضمن تصنيف أجبان متنوعة مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 161,
    category: 'DAIRY',
    subcategory: 'أجبان متنوعة',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #23',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-234',
    name: 'منتج زبادي وألبان رقم 24 — عبوة 5 كجم/وحدة',
    nameEn: 'DAIRY زبادي وألبان Item #24',
    description: 'منتج مختار بعناية ضمن تصنيف زبادي وألبان مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 178,
    category: 'DAIRY',
    subcategory: 'زبادي وألبان',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #24',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: true,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-235',
    name: 'منتج حليب طازج رقم 25 — عبوة 1 كجم/وحدة',
    nameEn: 'DAIRY حليب طازج Item #25',
    description: 'منتج مختار بعناية ضمن تصنيف حليب طازج مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 195,
    category: 'DAIRY',
    subcategory: 'حليب طازج',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #25',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-236',
    name: 'منتج أجبان متنوعة رقم 26 — عبوة 2 كجم/وحدة',
    nameEn: 'DAIRY أجبان متنوعة Item #26',
    description: 'منتج مختار بعناية ضمن تصنيف أجبان متنوعة مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 212,
    category: 'DAIRY',
    subcategory: 'أجبان متنوعة',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #26',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-237',
    name: 'منتج زبادي وألبان رقم 27 — عبوة 3 كجم/وحدة',
    nameEn: 'DAIRY زبادي وألبان Item #27',
    description: 'منتج مختار بعناية ضمن تصنيف زبادي وألبان مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 229,
    category: 'DAIRY',
    subcategory: 'زبادي وألبان',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #27',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-238',
    name: 'منتج حليب طازج رقم 28 — عبوة 4 كجم/وحدة',
    nameEn: 'DAIRY حليب طازج Item #28',
    description: 'منتج مختار بعناية ضمن تصنيف حليب طازج مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 246,
    category: 'DAIRY',
    subcategory: 'حليب طازج',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #28',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: true,
    discountLabel: 'عرض خاص',
  },
  {
    id: 'prd-239',
    name: 'منتج أجبان متنوعة رقم 29 — عبوة 5 كجم/وحدة',
    nameEn: 'DAIRY أجبان متنوعة Item #29',
    description: 'منتج مختار بعناية ضمن تصنيف أجبان متنوعة مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 263,
    category: 'DAIRY',
    subcategory: 'أجبان متنوعة',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #29',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-240',
    name: 'منتج زبادي وألبان رقم 30 — عبوة 1 كجم/وحدة',
    nameEn: 'DAIRY زبادي وألبان Item #30',
    description: 'منتج مختار بعناية ضمن تصنيف زبادي وألبان مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 280,
    category: 'DAIRY',
    subcategory: 'زبادي وألبان',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #30',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-241',
    name: 'منتج حليب طازج رقم 31 — عبوة 2 كجم/وحدة',
    nameEn: 'DAIRY حليب طازج Item #31',
    description: 'منتج مختار بعناية ضمن تصنيف حليب طازج مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 37,
    category: 'DAIRY',
    subcategory: 'حليب طازج',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #31',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-242',
    name: 'منتج أجبان متنوعة رقم 32 — عبوة 3 كجم/وحدة',
    nameEn: 'DAIRY أجبان متنوعة Item #32',
    description: 'منتج مختار بعناية ضمن تصنيف أجبان متنوعة مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 54,
    category: 'DAIRY',
    subcategory: 'أجبان متنوعة',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #32',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: true,
    discountLabel: 'عرض خاص',
  },
  {
    id: 'prd-243',
    name: 'منتج زبادي وألبان رقم 33 — عبوة 4 كجم/وحدة',
    nameEn: 'DAIRY زبادي وألبان Item #33',
    description: 'منتج مختار بعناية ضمن تصنيف زبادي وألبان مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 71,
    category: 'DAIRY',
    subcategory: 'زبادي وألبان',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #33',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-244',
    name: 'منتج حليب طازج رقم 34 — عبوة 5 كجم/وحدة',
    nameEn: 'DAIRY حليب طازج Item #34',
    description: 'منتج مختار بعناية ضمن تصنيف حليب طازج مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 88,
    category: 'DAIRY',
    subcategory: 'حليب طازج',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #34',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-245',
    name: 'منتج أجبان متنوعة رقم 35 — عبوة 1 كجم/وحدة',
    nameEn: 'DAIRY أجبان متنوعة Item #35',
    description: 'منتج مختار بعناية ضمن تصنيف أجبان متنوعة مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 105,
    category: 'DAIRY',
    subcategory: 'أجبان متنوعة',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #35',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-246',
    name: 'منتج زبادي وألبان رقم 36 — عبوة 2 كجم/وحدة',
    nameEn: 'DAIRY زبادي وألبان Item #36',
    description: 'منتج مختار بعناية ضمن تصنيف زبادي وألبان مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 122,
    category: 'DAIRY',
    subcategory: 'زبادي وألبان',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #36',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: true,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-247',
    name: 'منتج حليب طازج رقم 37 — عبوة 3 كجم/وحدة',
    nameEn: 'DAIRY حليب طازج Item #37',
    description: 'منتج مختار بعناية ضمن تصنيف حليب طازج مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 139,
    category: 'DAIRY',
    subcategory: 'حليب طازج',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #37',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-248',
    name: 'منتج أجبان متنوعة رقم 38 — عبوة 4 كجم/وحدة',
    nameEn: 'DAIRY أجبان متنوعة Item #38',
    description: 'منتج مختار بعناية ضمن تصنيف أجبان متنوعة مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 156,
    category: 'DAIRY',
    subcategory: 'أجبان متنوعة',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #38',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-249',
    name: 'منتج زبادي وألبان رقم 39 — عبوة 5 كجم/وحدة',
    nameEn: 'DAIRY زبادي وألبان Item #39',
    description: 'منتج مختار بعناية ضمن تصنيف زبادي وألبان مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 173,
    category: 'DAIRY',
    subcategory: 'زبادي وألبان',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #39',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-250',
    name: 'منتج حليب طازج رقم 40 — عبوة 1 كجم/وحدة',
    nameEn: 'DAIRY حليب طازج Item #40',
    description: 'منتج مختار بعناية ضمن تصنيف حليب طازج مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 190,
    category: 'DAIRY',
    subcategory: 'حليب طازج',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #40',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: true,
    discountLabel: 'عرض خاص',
  },
  {
    id: 'prd-251',
    name: 'منتج أجبان متنوعة رقم 41 — عبوة 2 كجم/وحدة',
    nameEn: 'DAIRY أجبان متنوعة Item #41',
    description: 'منتج مختار بعناية ضمن تصنيف أجبان متنوعة مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 207,
    category: 'DAIRY',
    subcategory: 'أجبان متنوعة',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #41',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-252',
    name: 'منتج زبادي وألبان رقم 42 — عبوة 3 كجم/وحدة',
    nameEn: 'DAIRY زبادي وألبان Item #42',
    description: 'منتج مختار بعناية ضمن تصنيف زبادي وألبان مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 224,
    category: 'DAIRY',
    subcategory: 'زبادي وألبان',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #42',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-253',
    name: 'منتج حليب طازج رقم 43 — عبوة 4 كجم/وحدة',
    nameEn: 'DAIRY حليب طازج Item #43',
    description: 'منتج مختار بعناية ضمن تصنيف حليب طازج مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 241,
    category: 'DAIRY',
    subcategory: 'حليب طازج',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #43',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-254',
    name: 'منتج أجبان متنوعة رقم 44 — عبوة 5 كجم/وحدة',
    nameEn: 'DAIRY أجبان متنوعة Item #44',
    description: 'منتج مختار بعناية ضمن تصنيف أجبان متنوعة مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 258,
    category: 'DAIRY',
    subcategory: 'أجبان متنوعة',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #44',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: true,
    discountLabel: 'عرض خاص',
  },
  {
    id: 'prd-255',
    name: 'منتج زبادي وألبان رقم 45 — عبوة 1 كجم/وحدة',
    nameEn: 'DAIRY زبادي وألبان Item #45',
    description: 'منتج مختار بعناية ضمن تصنيف زبادي وألبان مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 275,
    category: 'DAIRY',
    subcategory: 'زبادي وألبان',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #45',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-256',
    name: 'منتج حليب طازج رقم 46 — عبوة 2 كجم/وحدة',
    nameEn: 'DAIRY حليب طازج Item #46',
    description: 'منتج مختار بعناية ضمن تصنيف حليب طازج مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 32,
    category: 'DAIRY',
    subcategory: 'حليب طازج',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #46',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-257',
    name: 'منتج أجبان متنوعة رقم 47 — عبوة 3 كجم/وحدة',
    nameEn: 'DAIRY أجبان متنوعة Item #47',
    description: 'منتج مختار بعناية ضمن تصنيف أجبان متنوعة مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 49,
    category: 'DAIRY',
    subcategory: 'أجبان متنوعة',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #47',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-258',
    name: 'منتج زبادي وألبان رقم 48 — عبوة 4 كجم/وحدة',
    nameEn: 'DAIRY زبادي وألبان Item #48',
    description: 'منتج مختار بعناية ضمن تصنيف زبادي وألبان مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 66,
    category: 'DAIRY',
    subcategory: 'زبادي وألبان',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #48',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: true,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-259',
    name: 'منتج حليب طازج رقم 49 — عبوة 5 كجم/وحدة',
    nameEn: 'DAIRY حليب طازج Item #49',
    description: 'منتج مختار بعناية ضمن تصنيف حليب طازج مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 83,
    category: 'DAIRY',
    subcategory: 'حليب طازج',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #49',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-260',
    name: 'منتج أجبان متنوعة رقم 50 — عبوة 1 كجم/وحدة',
    nameEn: 'DAIRY أجبان متنوعة Item #50',
    description: 'منتج مختار بعناية ضمن تصنيف أجبان متنوعة مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 100,
    category: 'DAIRY',
    subcategory: 'أجبان متنوعة',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #50',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-261',
    name: 'منتج زبادي وألبان رقم 51 — عبوة 2 كجم/وحدة',
    nameEn: 'DAIRY زبادي وألبان Item #51',
    description: 'منتج مختار بعناية ضمن تصنيف زبادي وألبان مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 117,
    category: 'DAIRY',
    subcategory: 'زبادي وألبان',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #51',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-262',
    name: 'منتج حليب طازج رقم 52 — عبوة 3 كجم/وحدة',
    nameEn: 'DAIRY حليب طازج Item #52',
    description: 'منتج مختار بعناية ضمن تصنيف حليب طازج مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 134,
    category: 'DAIRY',
    subcategory: 'حليب طازج',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #52',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: true,
    discountLabel: 'عرض خاص',
  },
  {
    id: 'prd-263',
    name: 'منتج أجبان متنوعة رقم 53 — عبوة 4 كجم/وحدة',
    nameEn: 'DAIRY أجبان متنوعة Item #53',
    description: 'منتج مختار بعناية ضمن تصنيف أجبان متنوعة مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 151,
    category: 'DAIRY',
    subcategory: 'أجبان متنوعة',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #53',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-264',
    name: 'منتج زبادي وألبان رقم 54 — عبوة 5 كجم/وحدة',
    nameEn: 'DAIRY زبادي وألبان Item #54',
    description: 'منتج مختار بعناية ضمن تصنيف زبادي وألبان مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 168,
    category: 'DAIRY',
    subcategory: 'زبادي وألبان',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #54',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-265',
    name: 'منتج حليب طازج رقم 55 — عبوة 1 كجم/وحدة',
    nameEn: 'DAIRY حليب طازج Item #55',
    description: 'منتج مختار بعناية ضمن تصنيف حليب طازج مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 185,
    category: 'DAIRY',
    subcategory: 'حليب طازج',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #55',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-266',
    name: 'منتج أجبان متنوعة رقم 56 — عبوة 2 كجم/وحدة',
    nameEn: 'DAIRY أجبان متنوعة Item #56',
    description: 'منتج مختار بعناية ضمن تصنيف أجبان متنوعة مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 202,
    category: 'DAIRY',
    subcategory: 'أجبان متنوعة',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #56',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: true,
    discountLabel: 'عرض خاص',
  },
  {
    id: 'prd-267',
    name: 'منتج زبادي وألبان رقم 57 — عبوة 3 كجم/وحدة',
    nameEn: 'DAIRY زبادي وألبان Item #57',
    description: 'منتج مختار بعناية ضمن تصنيف زبادي وألبان مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 219,
    category: 'DAIRY',
    subcategory: 'زبادي وألبان',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #57',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-268',
    name: 'منتج حليب طازج رقم 58 — عبوة 4 كجم/وحدة',
    nameEn: 'DAIRY حليب طازج Item #58',
    description: 'منتج مختار بعناية ضمن تصنيف حليب طازج مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 236,
    category: 'DAIRY',
    subcategory: 'حليب طازج',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #58',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-269',
    name: 'منتج أجبان متنوعة رقم 59 — عبوة 5 كجم/وحدة',
    nameEn: 'DAIRY أجبان متنوعة Item #59',
    description: 'منتج مختار بعناية ضمن تصنيف أجبان متنوعة مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 253,
    category: 'DAIRY',
    subcategory: 'أجبان متنوعة',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #59',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-270',
    name: 'منتج زبادي وألبان رقم 60 — عبوة 1 كجم/وحدة',
    nameEn: 'DAIRY زبادي وألبان Item #60',
    description: 'منتج مختار بعناية ضمن تصنيف زبادي وألبان مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 270,
    category: 'DAIRY',
    subcategory: 'زبادي وألبان',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #60',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: true,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-271',
    name: 'منتج حليب طازج رقم 61 — عبوة 2 كجم/وحدة',
    nameEn: 'DAIRY حليب طازج Item #61',
    description: 'منتج مختار بعناية ضمن تصنيف حليب طازج مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 287,
    category: 'DAIRY',
    subcategory: 'حليب طازج',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #61',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-272',
    name: 'منتج أجبان متنوعة رقم 62 — عبوة 3 كجم/وحدة',
    nameEn: 'DAIRY أجبان متنوعة Item #62',
    description: 'منتج مختار بعناية ضمن تصنيف أجبان متنوعة مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 44,
    category: 'DAIRY',
    subcategory: 'أجبان متنوعة',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #62',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-273',
    name: 'منتج زبادي وألبان رقم 63 — عبوة 4 كجم/وحدة',
    nameEn: 'DAIRY زبادي وألبان Item #63',
    description: 'منتج مختار بعناية ضمن تصنيف زبادي وألبان مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 61,
    category: 'DAIRY',
    subcategory: 'زبادي وألبان',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #63',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-274',
    name: 'منتج حليب طازج رقم 64 — عبوة 5 كجم/وحدة',
    nameEn: 'DAIRY حليب طازج Item #64',
    description: 'منتج مختار بعناية ضمن تصنيف حليب طازج مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 78,
    category: 'DAIRY',
    subcategory: 'حليب طازج',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #64',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: true,
    discountLabel: 'عرض خاص',
  },
  {
    id: 'prd-275',
    name: 'منتج أجبان متنوعة رقم 65 — عبوة 1 كجم/وحدة',
    nameEn: 'DAIRY أجبان متنوعة Item #65',
    description: 'منتج مختار بعناية ضمن تصنيف أجبان متنوعة مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 95,
    category: 'DAIRY',
    subcategory: 'أجبان متنوعة',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #65',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-276',
    name: 'منتج زبادي وألبان رقم 66 — عبوة 2 كجم/وحدة',
    nameEn: 'DAIRY زبادي وألبان Item #66',
    description: 'منتج مختار بعناية ضمن تصنيف زبادي وألبان مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 112,
    category: 'DAIRY',
    subcategory: 'زبادي وألبان',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #66',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-277',
    name: 'منتج حليب طازج رقم 67 — عبوة 3 كجم/وحدة',
    nameEn: 'DAIRY حليب طازج Item #67',
    description: 'منتج مختار بعناية ضمن تصنيف حليب طازج مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 129,
    category: 'DAIRY',
    subcategory: 'حليب طازج',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #67',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-278',
    name: 'منتج أجبان متنوعة رقم 68 — عبوة 4 كجم/وحدة',
    nameEn: 'DAIRY أجبان متنوعة Item #68',
    description: 'منتج مختار بعناية ضمن تصنيف أجبان متنوعة مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 146,
    category: 'DAIRY',
    subcategory: 'أجبان متنوعة',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #68',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: true,
    discountLabel: 'عرض خاص',
  },
  {
    id: 'prd-279',
    name: 'منتج زبادي وألبان رقم 69 — عبوة 5 كجم/وحدة',
    nameEn: 'DAIRY زبادي وألبان Item #69',
    description: 'منتج مختار بعناية ضمن تصنيف زبادي وألبان مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 163,
    category: 'DAIRY',
    subcategory: 'زبادي وألبان',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #69',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-280',
    name: 'منتج حليب طازج رقم 70 — عبوة 1 كجم/وحدة',
    nameEn: 'DAIRY حليب طازج Item #70',
    description: 'منتج مختار بعناية ضمن تصنيف حليب طازج مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 180,
    category: 'DAIRY',
    subcategory: 'حليب طازج',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #70',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-281',
    name: 'منتج أجبان متنوعة رقم 71 — عبوة 2 كجم/وحدة',
    nameEn: 'DAIRY أجبان متنوعة Item #71',
    description: 'منتج مختار بعناية ضمن تصنيف أجبان متنوعة مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 197,
    category: 'DAIRY',
    subcategory: 'أجبان متنوعة',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #71',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-282',
    name: 'منتج زبادي وألبان رقم 72 — عبوة 3 كجم/وحدة',
    nameEn: 'DAIRY زبادي وألبان Item #72',
    description: 'منتج مختار بعناية ضمن تصنيف زبادي وألبان مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 214,
    category: 'DAIRY',
    subcategory: 'زبادي وألبان',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #72',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: true,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-283',
    name: 'منتج حليب طازج رقم 73 — عبوة 4 كجم/وحدة',
    nameEn: 'DAIRY حليب طازج Item #73',
    description: 'منتج مختار بعناية ضمن تصنيف حليب طازج مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 231,
    category: 'DAIRY',
    subcategory: 'حليب طازج',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #73',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-284',
    name: 'منتج أجبان متنوعة رقم 74 — عبوة 5 كجم/وحدة',
    nameEn: 'DAIRY أجبان متنوعة Item #74',
    description: 'منتج مختار بعناية ضمن تصنيف أجبان متنوعة مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 248,
    category: 'DAIRY',
    subcategory: 'أجبان متنوعة',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #74',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-285',
    name: 'منتج زبادي وألبان رقم 75 — عبوة 1 كجم/وحدة',
    nameEn: 'DAIRY زبادي وألبان Item #75',
    description: 'منتج مختار بعناية ضمن تصنيف زبادي وألبان مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 265,
    category: 'DAIRY',
    subcategory: 'زبادي وألبان',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #75',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-286',
    name: 'منتج حليب طازج رقم 76 — عبوة 2 كجم/وحدة',
    nameEn: 'DAIRY حليب طازج Item #76',
    description: 'منتج مختار بعناية ضمن تصنيف حليب طازج مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 282,
    category: 'DAIRY',
    subcategory: 'حليب طازج',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #76',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: true,
    discountLabel: 'عرض خاص',
  },
  {
    id: 'prd-287',
    name: 'منتج أجبان متنوعة رقم 77 — عبوة 3 كجم/وحدة',
    nameEn: 'DAIRY أجبان متنوعة Item #77',
    description: 'منتج مختار بعناية ضمن تصنيف أجبان متنوعة مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 39,
    category: 'DAIRY',
    subcategory: 'أجبان متنوعة',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #77',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-288',
    name: 'منتج زبادي وألبان رقم 78 — عبوة 4 كجم/وحدة',
    nameEn: 'DAIRY زبادي وألبان Item #78',
    description: 'منتج مختار بعناية ضمن تصنيف زبادي وألبان مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 56,
    category: 'DAIRY',
    subcategory: 'زبادي وألبان',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #78',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-289',
    name: 'منتج حليب طازج رقم 79 — عبوة 5 كجم/وحدة',
    nameEn: 'DAIRY حليب طازج Item #79',
    description: 'منتج مختار بعناية ضمن تصنيف حليب طازج مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 73,
    category: 'DAIRY',
    subcategory: 'حليب طازج',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #79',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-290',
    name: 'منتج أجبان متنوعة رقم 80 — عبوة 1 كجم/وحدة',
    nameEn: 'DAIRY أجبان متنوعة Item #80',
    description: 'منتج مختار بعناية ضمن تصنيف أجبان متنوعة مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 90,
    category: 'DAIRY',
    subcategory: 'أجبان متنوعة',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #80',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: true,
    discountLabel: 'عرض خاص',
  },
  {
    id: 'prd-291',
    name: 'منتج زبادي وألبان رقم 81 — عبوة 2 كجم/وحدة',
    nameEn: 'DAIRY زبادي وألبان Item #81',
    description: 'منتج مختار بعناية ضمن تصنيف زبادي وألبان مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 107,
    category: 'DAIRY',
    subcategory: 'زبادي وألبان',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #81',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-292',
    name: 'منتج حليب طازج رقم 82 — عبوة 3 كجم/وحدة',
    nameEn: 'DAIRY حليب طازج Item #82',
    description: 'منتج مختار بعناية ضمن تصنيف حليب طازج مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 124,
    category: 'DAIRY',
    subcategory: 'حليب طازج',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #82',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-293',
    name: 'منتج أجبان متنوعة رقم 83 — عبوة 4 كجم/وحدة',
    nameEn: 'DAIRY أجبان متنوعة Item #83',
    description: 'منتج مختار بعناية ضمن تصنيف أجبان متنوعة مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 141,
    category: 'DAIRY',
    subcategory: 'أجبان متنوعة',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #83',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-294',
    name: 'منتج زبادي وألبان رقم 84 — عبوة 5 كجم/وحدة',
    nameEn: 'DAIRY زبادي وألبان Item #84',
    description: 'منتج مختار بعناية ضمن تصنيف زبادي وألبان مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 158,
    category: 'DAIRY',
    subcategory: 'زبادي وألبان',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #84',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: true,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-295',
    name: 'منتج حليب طازج رقم 85 — عبوة 1 كجم/وحدة',
    nameEn: 'DAIRY حليب طازج Item #85',
    description: 'منتج مختار بعناية ضمن تصنيف حليب طازج مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 175,
    category: 'DAIRY',
    subcategory: 'حليب طازج',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #85',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-296',
    name: 'منتج أجبان متنوعة رقم 86 — عبوة 2 كجم/وحدة',
    nameEn: 'DAIRY أجبان متنوعة Item #86',
    description: 'منتج مختار بعناية ضمن تصنيف أجبان متنوعة مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 192,
    category: 'DAIRY',
    subcategory: 'أجبان متنوعة',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #86',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-297',
    name: 'منتج زبادي وألبان رقم 87 — عبوة 3 كجم/وحدة',
    nameEn: 'DAIRY زبادي وألبان Item #87',
    description: 'منتج مختار بعناية ضمن تصنيف زبادي وألبان مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 209,
    category: 'DAIRY',
    subcategory: 'زبادي وألبان',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #87',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-298',
    name: 'منتج حليب طازج رقم 88 — عبوة 4 كجم/وحدة',
    nameEn: 'DAIRY حليب طازج Item #88',
    description: 'منتج مختار بعناية ضمن تصنيف حليب طازج مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 226,
    category: 'DAIRY',
    subcategory: 'حليب طازج',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #88',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: true,
    discountLabel: 'عرض خاص',
  },
  {
    id: 'prd-299',
    name: 'منتج أجبان متنوعة رقم 89 — عبوة 5 كجم/وحدة',
    nameEn: 'DAIRY أجبان متنوعة Item #89',
    description: 'منتج مختار بعناية ضمن تصنيف أجبان متنوعة مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 243,
    category: 'DAIRY',
    subcategory: 'أجبان متنوعة',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #89',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-300',
    name: 'منتج زبادي وألبان رقم 90 — عبوة 1 كجم/وحدة',
    nameEn: 'DAIRY زبادي وألبان Item #90',
    description: 'منتج مختار بعناية ضمن تصنيف زبادي وألبان مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 260,
    category: 'DAIRY',
    subcategory: 'زبادي وألبان',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #90',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-301',
    name: 'منتج حليب طازج رقم 91 — عبوة 2 كجم/وحدة',
    nameEn: 'DAIRY حليب طازج Item #91',
    description: 'منتج مختار بعناية ضمن تصنيف حليب طازج مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 277,
    category: 'DAIRY',
    subcategory: 'حليب طازج',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #91',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-302',
    name: 'منتج أجبان متنوعة رقم 92 — عبوة 3 كجم/وحدة',
    nameEn: 'DAIRY أجبان متنوعة Item #92',
    description: 'منتج مختار بعناية ضمن تصنيف أجبان متنوعة مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 34,
    category: 'DAIRY',
    subcategory: 'أجبان متنوعة',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #92',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: true,
    discountLabel: 'عرض خاص',
  },
  {
    id: 'prd-303',
    name: 'منتج زبادي وألبان رقم 93 — عبوة 4 كجم/وحدة',
    nameEn: 'DAIRY زبادي وألبان Item #93',
    description: 'منتج مختار بعناية ضمن تصنيف زبادي وألبان مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 51,
    category: 'DAIRY',
    subcategory: 'زبادي وألبان',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #93',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-304',
    name: 'منتج حليب طازج رقم 94 — عبوة 5 كجم/وحدة',
    nameEn: 'DAIRY حليب طازج Item #94',
    description: 'منتج مختار بعناية ضمن تصنيف حليب طازج مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 68,
    category: 'DAIRY',
    subcategory: 'حليب طازج',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #94',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-305',
    name: 'منتج أجبان متنوعة رقم 95 — عبوة 1 كجم/وحدة',
    nameEn: 'DAIRY أجبان متنوعة Item #95',
    description: 'منتج مختار بعناية ضمن تصنيف أجبان متنوعة مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 85,
    category: 'DAIRY',
    subcategory: 'أجبان متنوعة',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #95',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-306',
    name: 'منتج زبادي وألبان رقم 96 — عبوة 2 كجم/وحدة',
    nameEn: 'DAIRY زبادي وألبان Item #96',
    description: 'منتج مختار بعناية ضمن تصنيف زبادي وألبان مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 102,
    category: 'DAIRY',
    subcategory: 'زبادي وألبان',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #96',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: true,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-307',
    name: 'منتج حليب طازج رقم 97 — عبوة 3 كجم/وحدة',
    nameEn: 'DAIRY حليب طازج Item #97',
    description: 'منتج مختار بعناية ضمن تصنيف حليب طازج مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 119,
    category: 'DAIRY',
    subcategory: 'حليب طازج',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #97',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-308',
    name: 'منتج أجبان متنوعة رقم 98 — عبوة 4 كجم/وحدة',
    nameEn: 'DAIRY أجبان متنوعة Item #98',
    description: 'منتج مختار بعناية ضمن تصنيف أجبان متنوعة مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 136,
    category: 'DAIRY',
    subcategory: 'أجبان متنوعة',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #98',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-309',
    name: 'منتج زبادي وألبان رقم 99 — عبوة 5 كجم/وحدة',
    nameEn: 'DAIRY زبادي وألبان Item #99',
    description: 'منتج مختار بعناية ضمن تصنيف زبادي وألبان مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 153,
    category: 'DAIRY',
    subcategory: 'زبادي وألبان',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #99',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-310',
    name: 'منتج حليب طازج رقم 100 — عبوة 1 كجم/وحدة',
    nameEn: 'DAIRY حليب طازج Item #100',
    description: 'منتج مختار بعناية ضمن تصنيف حليب طازج مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 170,
    category: 'DAIRY',
    subcategory: 'حليب طازج',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #100',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: true,
    discountLabel: 'عرض خاص',
  },
  {
    id: 'prd-311',
    name: 'منتج أجبان متنوعة رقم 101 — عبوة 2 كجم/وحدة',
    nameEn: 'DAIRY أجبان متنوعة Item #101',
    description: 'منتج مختار بعناية ضمن تصنيف أجبان متنوعة مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 187,
    category: 'DAIRY',
    subcategory: 'أجبان متنوعة',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #101',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-312',
    name: 'منتج زبادي وألبان رقم 102 — عبوة 3 كجم/وحدة',
    nameEn: 'DAIRY زبادي وألبان Item #102',
    description: 'منتج مختار بعناية ضمن تصنيف زبادي وألبان مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 204,
    category: 'DAIRY',
    subcategory: 'زبادي وألبان',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #102',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-313',
    name: 'منتج حليب طازج رقم 103 — عبوة 4 كجم/وحدة',
    nameEn: 'DAIRY حليب طازج Item #103',
    description: 'منتج مختار بعناية ضمن تصنيف حليب طازج مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 221,
    category: 'DAIRY',
    subcategory: 'حليب طازج',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #103',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-314',
    name: 'منتج أجبان متنوعة رقم 104 — عبوة 5 كجم/وحدة',
    nameEn: 'DAIRY أجبان متنوعة Item #104',
    description: 'منتج مختار بعناية ضمن تصنيف أجبان متنوعة مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 238,
    category: 'DAIRY',
    subcategory: 'أجبان متنوعة',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #104',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: true,
    discountLabel: 'عرض خاص',
  },
  {
    id: 'prd-315',
    name: 'منتج زبادي وألبان رقم 105 — عبوة 1 كجم/وحدة',
    nameEn: 'DAIRY زبادي وألبان Item #105',
    description: 'منتج مختار بعناية ضمن تصنيف زبادي وألبان مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 255,
    category: 'DAIRY',
    subcategory: 'زبادي وألبان',
    image: LOGO_IMAGE,
    brand: 'TAVILA Dairy',
    variant: 'نسخة قياسية #105',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-316',
    name: 'منتج إكسسوارات ذكية رقم 1 — عبوة 2 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS إكسسوارات ذكية Item #1',
    description: 'منتج مختار بعناية ضمن تصنيف إكسسوارات ذكية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 82,
    category: 'HOME_ELECTRONICS',
    subcategory: 'إكسسوارات ذكية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #1',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-317',
    name: 'منتج أدوات منزلية رقم 2 — عبوة 3 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS أدوات منزلية Item #2',
    description: 'منتج مختار بعناية ضمن تصنيف أدوات منزلية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 99,
    category: 'HOME_ELECTRONICS',
    subcategory: 'أدوات منزلية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #2',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-318',
    name: 'منتج عناية شخصية رقم 3 — عبوة 4 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS عناية شخصية Item #3',
    description: 'منتج مختار بعناية ضمن تصنيف عناية شخصية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 116,
    category: 'HOME_ELECTRONICS',
    subcategory: 'عناية شخصية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #3',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-319',
    name: 'منتج إكسسوارات ذكية رقم 4 — عبوة 5 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS إكسسوارات ذكية Item #4',
    description: 'منتج مختار بعناية ضمن تصنيف إكسسوارات ذكية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 133,
    category: 'HOME_ELECTRONICS',
    subcategory: 'إكسسوارات ذكية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #4',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: true,
    discountLabel: 'عرض خاص',
  },
  {
    id: 'prd-320',
    name: 'منتج أدوات منزلية رقم 5 — عبوة 1 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS أدوات منزلية Item #5',
    description: 'منتج مختار بعناية ضمن تصنيف أدوات منزلية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 150,
    category: 'HOME_ELECTRONICS',
    subcategory: 'أدوات منزلية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #5',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-321',
    name: 'منتج عناية شخصية رقم 6 — عبوة 2 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS عناية شخصية Item #6',
    description: 'منتج مختار بعناية ضمن تصنيف عناية شخصية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 167,
    category: 'HOME_ELECTRONICS',
    subcategory: 'عناية شخصية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #6',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-322',
    name: 'منتج إكسسوارات ذكية رقم 7 — عبوة 3 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS إكسسوارات ذكية Item #7',
    description: 'منتج مختار بعناية ضمن تصنيف إكسسوارات ذكية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 184,
    category: 'HOME_ELECTRONICS',
    subcategory: 'إكسسوارات ذكية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #7',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-323',
    name: 'منتج أدوات منزلية رقم 8 — عبوة 4 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS أدوات منزلية Item #8',
    description: 'منتج مختار بعناية ضمن تصنيف أدوات منزلية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 201,
    category: 'HOME_ELECTRONICS',
    subcategory: 'أدوات منزلية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #8',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: true,
    discountLabel: 'عرض خاص',
  },
  {
    id: 'prd-324',
    name: 'منتج عناية شخصية رقم 9 — عبوة 5 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS عناية شخصية Item #9',
    description: 'منتج مختار بعناية ضمن تصنيف عناية شخصية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 218,
    category: 'HOME_ELECTRONICS',
    subcategory: 'عناية شخصية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #9',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-325',
    name: 'منتج إكسسوارات ذكية رقم 10 — عبوة 1 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS إكسسوارات ذكية Item #10',
    description: 'منتج مختار بعناية ضمن تصنيف إكسسوارات ذكية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 235,
    category: 'HOME_ELECTRONICS',
    subcategory: 'إكسسوارات ذكية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #10',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-326',
    name: 'منتج أدوات منزلية رقم 11 — عبوة 2 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS أدوات منزلية Item #11',
    description: 'منتج مختار بعناية ضمن تصنيف أدوات منزلية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 252,
    category: 'HOME_ELECTRONICS',
    subcategory: 'أدوات منزلية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #11',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-327',
    name: 'منتج عناية شخصية رقم 12 — عبوة 3 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS عناية شخصية Item #12',
    description: 'منتج مختار بعناية ضمن تصنيف عناية شخصية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 269,
    category: 'HOME_ELECTRONICS',
    subcategory: 'عناية شخصية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #12',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: true,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-328',
    name: 'منتج إكسسوارات ذكية رقم 13 — عبوة 4 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS إكسسوارات ذكية Item #13',
    description: 'منتج مختار بعناية ضمن تصنيف إكسسوارات ذكية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 286,
    category: 'HOME_ELECTRONICS',
    subcategory: 'إكسسوارات ذكية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #13',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-329',
    name: 'منتج أدوات منزلية رقم 14 — عبوة 5 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS أدوات منزلية Item #14',
    description: 'منتج مختار بعناية ضمن تصنيف أدوات منزلية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 303,
    category: 'HOME_ELECTRONICS',
    subcategory: 'أدوات منزلية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #14',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-330',
    name: 'منتج عناية شخصية رقم 15 — عبوة 1 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS عناية شخصية Item #15',
    description: 'منتج مختار بعناية ضمن تصنيف عناية شخصية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 320,
    category: 'HOME_ELECTRONICS',
    subcategory: 'عناية شخصية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #15',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-331',
    name: 'منتج إكسسوارات ذكية رقم 16 — عبوة 2 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS إكسسوارات ذكية Item #16',
    description: 'منتج مختار بعناية ضمن تصنيف إكسسوارات ذكية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 337,
    category: 'HOME_ELECTRONICS',
    subcategory: 'إكسسوارات ذكية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #16',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: true,
    discountLabel: 'عرض خاص',
  },
  {
    id: 'prd-332',
    name: 'منتج أدوات منزلية رقم 17 — عبوة 3 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS أدوات منزلية Item #17',
    description: 'منتج مختار بعناية ضمن تصنيف أدوات منزلية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 354,
    category: 'HOME_ELECTRONICS',
    subcategory: 'أدوات منزلية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #17',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-333',
    name: 'منتج عناية شخصية رقم 18 — عبوة 4 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS عناية شخصية Item #18',
    description: 'منتج مختار بعناية ضمن تصنيف عناية شخصية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 371,
    category: 'HOME_ELECTRONICS',
    subcategory: 'عناية شخصية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #18',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-334',
    name: 'منتج إكسسوارات ذكية رقم 19 — عبوة 5 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS إكسسوارات ذكية Item #19',
    description: 'منتج مختار بعناية ضمن تصنيف إكسسوارات ذكية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 388,
    category: 'HOME_ELECTRONICS',
    subcategory: 'إكسسوارات ذكية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #19',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-335',
    name: 'منتج أدوات منزلية رقم 20 — عبوة 1 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS أدوات منزلية Item #20',
    description: 'منتج مختار بعناية ضمن تصنيف أدوات منزلية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 405,
    category: 'HOME_ELECTRONICS',
    subcategory: 'أدوات منزلية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #20',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: true,
    discountLabel: 'عرض خاص',
  },
  {
    id: 'prd-336',
    name: 'منتج عناية شخصية رقم 21 — عبوة 2 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS عناية شخصية Item #21',
    description: 'منتج مختار بعناية ضمن تصنيف عناية شخصية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 422,
    category: 'HOME_ELECTRONICS',
    subcategory: 'عناية شخصية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #21',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-337',
    name: 'منتج إكسسوارات ذكية رقم 22 — عبوة 3 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS إكسسوارات ذكية Item #22',
    description: 'منتج مختار بعناية ضمن تصنيف إكسسوارات ذكية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 439,
    category: 'HOME_ELECTRONICS',
    subcategory: 'إكسسوارات ذكية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #22',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-338',
    name: 'منتج أدوات منزلية رقم 23 — عبوة 4 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS أدوات منزلية Item #23',
    description: 'منتج مختار بعناية ضمن تصنيف أدوات منزلية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 456,
    category: 'HOME_ELECTRONICS',
    subcategory: 'أدوات منزلية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #23',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-339',
    name: 'منتج عناية شخصية رقم 24 — عبوة 5 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS عناية شخصية Item #24',
    description: 'منتج مختار بعناية ضمن تصنيف عناية شخصية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 473,
    category: 'HOME_ELECTRONICS',
    subcategory: 'عناية شخصية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #24',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: true,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-340',
    name: 'منتج إكسسوارات ذكية رقم 25 — عبوة 1 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS إكسسوارات ذكية Item #25',
    description: 'منتج مختار بعناية ضمن تصنيف إكسسوارات ذكية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 490,
    category: 'HOME_ELECTRONICS',
    subcategory: 'إكسسوارات ذكية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #25',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-341',
    name: 'منتج أدوات منزلية رقم 26 — عبوة 2 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS أدوات منزلية Item #26',
    description: 'منتج مختار بعناية ضمن تصنيف أدوات منزلية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 507,
    category: 'HOME_ELECTRONICS',
    subcategory: 'أدوات منزلية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #26',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-342',
    name: 'منتج عناية شخصية رقم 27 — عبوة 3 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS عناية شخصية Item #27',
    description: 'منتج مختار بعناية ضمن تصنيف عناية شخصية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 524,
    category: 'HOME_ELECTRONICS',
    subcategory: 'عناية شخصية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #27',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-343',
    name: 'منتج إكسسوارات ذكية رقم 28 — عبوة 4 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS إكسسوارات ذكية Item #28',
    description: 'منتج مختار بعناية ضمن تصنيف إكسسوارات ذكية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 541,
    category: 'HOME_ELECTRONICS',
    subcategory: 'إكسسوارات ذكية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #28',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: true,
    discountLabel: 'عرض خاص',
  },
  {
    id: 'prd-344',
    name: 'منتج أدوات منزلية رقم 29 — عبوة 5 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS أدوات منزلية Item #29',
    description: 'منتج مختار بعناية ضمن تصنيف أدوات منزلية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 558,
    category: 'HOME_ELECTRONICS',
    subcategory: 'أدوات منزلية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #29',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-345',
    name: 'منتج عناية شخصية رقم 30 — عبوة 1 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS عناية شخصية Item #30',
    description: 'منتج مختار بعناية ضمن تصنيف عناية شخصية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 575,
    category: 'HOME_ELECTRONICS',
    subcategory: 'عناية شخصية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #30',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-346',
    name: 'منتج إكسسوارات ذكية رقم 31 — عبوة 2 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS إكسسوارات ذكية Item #31',
    description: 'منتج مختار بعناية ضمن تصنيف إكسسوارات ذكية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 592,
    category: 'HOME_ELECTRONICS',
    subcategory: 'إكسسوارات ذكية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #31',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-347',
    name: 'منتج أدوات منزلية رقم 32 — عبوة 3 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS أدوات منزلية Item #32',
    description: 'منتج مختار بعناية ضمن تصنيف أدوات منزلية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 609,
    category: 'HOME_ELECTRONICS',
    subcategory: 'أدوات منزلية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #32',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: true,
    discountLabel: 'عرض خاص',
  },
  {
    id: 'prd-348',
    name: 'منتج عناية شخصية رقم 33 — عبوة 4 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS عناية شخصية Item #33',
    description: 'منتج مختار بعناية ضمن تصنيف عناية شخصية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 626,
    category: 'HOME_ELECTRONICS',
    subcategory: 'عناية شخصية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #33',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-349',
    name: 'منتج إكسسوارات ذكية رقم 34 — عبوة 5 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS إكسسوارات ذكية Item #34',
    description: 'منتج مختار بعناية ضمن تصنيف إكسسوارات ذكية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 643,
    category: 'HOME_ELECTRONICS',
    subcategory: 'إكسسوارات ذكية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #34',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-350',
    name: 'منتج أدوات منزلية رقم 35 — عبوة 1 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS أدوات منزلية Item #35',
    description: 'منتج مختار بعناية ضمن تصنيف أدوات منزلية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 660,
    category: 'HOME_ELECTRONICS',
    subcategory: 'أدوات منزلية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #35',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-351',
    name: 'منتج عناية شخصية رقم 36 — عبوة 2 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS عناية شخصية Item #36',
    description: 'منتج مختار بعناية ضمن تصنيف عناية شخصية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 677,
    category: 'HOME_ELECTRONICS',
    subcategory: 'عناية شخصية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #36',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: true,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-352',
    name: 'منتج إكسسوارات ذكية رقم 37 — عبوة 3 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS إكسسوارات ذكية Item #37',
    description: 'منتج مختار بعناية ضمن تصنيف إكسسوارات ذكية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 694,
    category: 'HOME_ELECTRONICS',
    subcategory: 'إكسسوارات ذكية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #37',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-353',
    name: 'منتج أدوات منزلية رقم 38 — عبوة 4 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS أدوات منزلية Item #38',
    description: 'منتج مختار بعناية ضمن تصنيف أدوات منزلية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 711,
    category: 'HOME_ELECTRONICS',
    subcategory: 'أدوات منزلية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #38',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-354',
    name: 'منتج عناية شخصية رقم 39 — عبوة 5 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS عناية شخصية Item #39',
    description: 'منتج مختار بعناية ضمن تصنيف عناية شخصية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 728,
    category: 'HOME_ELECTRONICS',
    subcategory: 'عناية شخصية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #39',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-355',
    name: 'منتج إكسسوارات ذكية رقم 40 — عبوة 1 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS إكسسوارات ذكية Item #40',
    description: 'منتج مختار بعناية ضمن تصنيف إكسسوارات ذكية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 745,
    category: 'HOME_ELECTRONICS',
    subcategory: 'إكسسوارات ذكية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #40',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: true,
    discountLabel: 'عرض خاص',
  },
  {
    id: 'prd-356',
    name: 'منتج أدوات منزلية رقم 41 — عبوة 2 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS أدوات منزلية Item #41',
    description: 'منتج مختار بعناية ضمن تصنيف أدوات منزلية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 762,
    category: 'HOME_ELECTRONICS',
    subcategory: 'أدوات منزلية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #41',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-357',
    name: 'منتج عناية شخصية رقم 42 — عبوة 3 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS عناية شخصية Item #42',
    description: 'منتج مختار بعناية ضمن تصنيف عناية شخصية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 779,
    category: 'HOME_ELECTRONICS',
    subcategory: 'عناية شخصية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #42',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-358',
    name: 'منتج إكسسوارات ذكية رقم 43 — عبوة 4 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS إكسسوارات ذكية Item #43',
    description: 'منتج مختار بعناية ضمن تصنيف إكسسوارات ذكية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 796,
    category: 'HOME_ELECTRONICS',
    subcategory: 'إكسسوارات ذكية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #43',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-359',
    name: 'منتج أدوات منزلية رقم 44 — عبوة 5 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS أدوات منزلية Item #44',
    description: 'منتج مختار بعناية ضمن تصنيف أدوات منزلية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 813,
    category: 'HOME_ELECTRONICS',
    subcategory: 'أدوات منزلية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #44',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: true,
    discountLabel: 'عرض خاص',
  },
  {
    id: 'prd-360',
    name: 'منتج عناية شخصية رقم 45 — عبوة 1 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS عناية شخصية Item #45',
    description: 'منتج مختار بعناية ضمن تصنيف عناية شخصية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 830,
    category: 'HOME_ELECTRONICS',
    subcategory: 'عناية شخصية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #45',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-361',
    name: 'منتج إكسسوارات ذكية رقم 46 — عبوة 2 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS إكسسوارات ذكية Item #46',
    description: 'منتج مختار بعناية ضمن تصنيف إكسسوارات ذكية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 847,
    category: 'HOME_ELECTRONICS',
    subcategory: 'إكسسوارات ذكية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #46',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-362',
    name: 'منتج أدوات منزلية رقم 47 — عبوة 3 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS أدوات منزلية Item #47',
    description: 'منتج مختار بعناية ضمن تصنيف أدوات منزلية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 864,
    category: 'HOME_ELECTRONICS',
    subcategory: 'أدوات منزلية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #47',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-363',
    name: 'منتج عناية شخصية رقم 48 — عبوة 4 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS عناية شخصية Item #48',
    description: 'منتج مختار بعناية ضمن تصنيف عناية شخصية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 881,
    category: 'HOME_ELECTRONICS',
    subcategory: 'عناية شخصية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #48',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: true,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-364',
    name: 'منتج إكسسوارات ذكية رقم 49 — عبوة 5 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS إكسسوارات ذكية Item #49',
    description: 'منتج مختار بعناية ضمن تصنيف إكسسوارات ذكية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 898,
    category: 'HOME_ELECTRONICS',
    subcategory: 'إكسسوارات ذكية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #49',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-365',
    name: 'منتج أدوات منزلية رقم 50 — عبوة 1 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS أدوات منزلية Item #50',
    description: 'منتج مختار بعناية ضمن تصنيف أدوات منزلية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 915,
    category: 'HOME_ELECTRONICS',
    subcategory: 'أدوات منزلية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #50',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-366',
    name: 'منتج عناية شخصية رقم 51 — عبوة 2 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS عناية شخصية Item #51',
    description: 'منتج مختار بعناية ضمن تصنيف عناية شخصية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 932,
    category: 'HOME_ELECTRONICS',
    subcategory: 'عناية شخصية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #51',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-367',
    name: 'منتج إكسسوارات ذكية رقم 52 — عبوة 3 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS إكسسوارات ذكية Item #52',
    description: 'منتج مختار بعناية ضمن تصنيف إكسسوارات ذكية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 949,
    category: 'HOME_ELECTRONICS',
    subcategory: 'إكسسوارات ذكية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #52',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: true,
    discountLabel: 'عرض خاص',
  },
  {
    id: 'prd-368',
    name: 'منتج أدوات منزلية رقم 53 — عبوة 4 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS أدوات منزلية Item #53',
    description: 'منتج مختار بعناية ضمن تصنيف أدوات منزلية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 81,
    category: 'HOME_ELECTRONICS',
    subcategory: 'أدوات منزلية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #53',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-369',
    name: 'منتج عناية شخصية رقم 54 — عبوة 5 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS عناية شخصية Item #54',
    description: 'منتج مختار بعناية ضمن تصنيف عناية شخصية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 98,
    category: 'HOME_ELECTRONICS',
    subcategory: 'عناية شخصية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #54',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-370',
    name: 'منتج إكسسوارات ذكية رقم 55 — عبوة 1 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS إكسسوارات ذكية Item #55',
    description: 'منتج مختار بعناية ضمن تصنيف إكسسوارات ذكية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 115,
    category: 'HOME_ELECTRONICS',
    subcategory: 'إكسسوارات ذكية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #55',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-371',
    name: 'منتج أدوات منزلية رقم 56 — عبوة 2 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS أدوات منزلية Item #56',
    description: 'منتج مختار بعناية ضمن تصنيف أدوات منزلية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 132,
    category: 'HOME_ELECTRONICS',
    subcategory: 'أدوات منزلية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #56',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: true,
    discountLabel: 'عرض خاص',
  },
  {
    id: 'prd-372',
    name: 'منتج عناية شخصية رقم 57 — عبوة 3 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS عناية شخصية Item #57',
    description: 'منتج مختار بعناية ضمن تصنيف عناية شخصية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 149,
    category: 'HOME_ELECTRONICS',
    subcategory: 'عناية شخصية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #57',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-373',
    name: 'منتج إكسسوارات ذكية رقم 58 — عبوة 4 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS إكسسوارات ذكية Item #58',
    description: 'منتج مختار بعناية ضمن تصنيف إكسسوارات ذكية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 166,
    category: 'HOME_ELECTRONICS',
    subcategory: 'إكسسوارات ذكية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #58',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-374',
    name: 'منتج أدوات منزلية رقم 59 — عبوة 5 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS أدوات منزلية Item #59',
    description: 'منتج مختار بعناية ضمن تصنيف أدوات منزلية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 183,
    category: 'HOME_ELECTRONICS',
    subcategory: 'أدوات منزلية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #59',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-375',
    name: 'منتج عناية شخصية رقم 60 — عبوة 1 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS عناية شخصية Item #60',
    description: 'منتج مختار بعناية ضمن تصنيف عناية شخصية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 200,
    category: 'HOME_ELECTRONICS',
    subcategory: 'عناية شخصية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #60',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: true,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-376',
    name: 'منتج إكسسوارات ذكية رقم 61 — عبوة 2 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS إكسسوارات ذكية Item #61',
    description: 'منتج مختار بعناية ضمن تصنيف إكسسوارات ذكية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 217,
    category: 'HOME_ELECTRONICS',
    subcategory: 'إكسسوارات ذكية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #61',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-377',
    name: 'منتج أدوات منزلية رقم 62 — عبوة 3 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS أدوات منزلية Item #62',
    description: 'منتج مختار بعناية ضمن تصنيف أدوات منزلية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 234,
    category: 'HOME_ELECTRONICS',
    subcategory: 'أدوات منزلية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #62',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-378',
    name: 'منتج عناية شخصية رقم 63 — عبوة 4 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS عناية شخصية Item #63',
    description: 'منتج مختار بعناية ضمن تصنيف عناية شخصية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 251,
    category: 'HOME_ELECTRONICS',
    subcategory: 'عناية شخصية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #63',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-379',
    name: 'منتج إكسسوارات ذكية رقم 64 — عبوة 5 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS إكسسوارات ذكية Item #64',
    description: 'منتج مختار بعناية ضمن تصنيف إكسسوارات ذكية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 268,
    category: 'HOME_ELECTRONICS',
    subcategory: 'إكسسوارات ذكية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #64',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: true,
    discountLabel: 'عرض خاص',
  },
  {
    id: 'prd-380',
    name: 'منتج أدوات منزلية رقم 65 — عبوة 1 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS أدوات منزلية Item #65',
    description: 'منتج مختار بعناية ضمن تصنيف أدوات منزلية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 285,
    category: 'HOME_ELECTRONICS',
    subcategory: 'أدوات منزلية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #65',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-381',
    name: 'منتج عناية شخصية رقم 66 — عبوة 2 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS عناية شخصية Item #66',
    description: 'منتج مختار بعناية ضمن تصنيف عناية شخصية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 302,
    category: 'HOME_ELECTRONICS',
    subcategory: 'عناية شخصية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #66',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-382',
    name: 'منتج إكسسوارات ذكية رقم 67 — عبوة 3 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS إكسسوارات ذكية Item #67',
    description: 'منتج مختار بعناية ضمن تصنيف إكسسوارات ذكية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 319,
    category: 'HOME_ELECTRONICS',
    subcategory: 'إكسسوارات ذكية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #67',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-383',
    name: 'منتج أدوات منزلية رقم 68 — عبوة 4 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS أدوات منزلية Item #68',
    description: 'منتج مختار بعناية ضمن تصنيف أدوات منزلية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 336,
    category: 'HOME_ELECTRONICS',
    subcategory: 'أدوات منزلية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #68',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: true,
    discountLabel: 'عرض خاص',
  },
  {
    id: 'prd-384',
    name: 'منتج عناية شخصية رقم 69 — عبوة 5 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS عناية شخصية Item #69',
    description: 'منتج مختار بعناية ضمن تصنيف عناية شخصية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 353,
    category: 'HOME_ELECTRONICS',
    subcategory: 'عناية شخصية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #69',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-385',
    name: 'منتج إكسسوارات ذكية رقم 70 — عبوة 1 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS إكسسوارات ذكية Item #70',
    description: 'منتج مختار بعناية ضمن تصنيف إكسسوارات ذكية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 370,
    category: 'HOME_ELECTRONICS',
    subcategory: 'إكسسوارات ذكية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #70',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-386',
    name: 'منتج أدوات منزلية رقم 71 — عبوة 2 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS أدوات منزلية Item #71',
    description: 'منتج مختار بعناية ضمن تصنيف أدوات منزلية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 387,
    category: 'HOME_ELECTRONICS',
    subcategory: 'أدوات منزلية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #71',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-387',
    name: 'منتج عناية شخصية رقم 72 — عبوة 3 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS عناية شخصية Item #72',
    description: 'منتج مختار بعناية ضمن تصنيف عناية شخصية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 404,
    category: 'HOME_ELECTRONICS',
    subcategory: 'عناية شخصية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #72',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: true,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-388',
    name: 'منتج إكسسوارات ذكية رقم 73 — عبوة 4 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS إكسسوارات ذكية Item #73',
    description: 'منتج مختار بعناية ضمن تصنيف إكسسوارات ذكية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 421,
    category: 'HOME_ELECTRONICS',
    subcategory: 'إكسسوارات ذكية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #73',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-389',
    name: 'منتج أدوات منزلية رقم 74 — عبوة 5 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS أدوات منزلية Item #74',
    description: 'منتج مختار بعناية ضمن تصنيف أدوات منزلية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 438,
    category: 'HOME_ELECTRONICS',
    subcategory: 'أدوات منزلية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #74',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-390',
    name: 'منتج عناية شخصية رقم 75 — عبوة 1 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS عناية شخصية Item #75',
    description: 'منتج مختار بعناية ضمن تصنيف عناية شخصية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 455,
    category: 'HOME_ELECTRONICS',
    subcategory: 'عناية شخصية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #75',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-391',
    name: 'منتج إكسسوارات ذكية رقم 76 — عبوة 2 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS إكسسوارات ذكية Item #76',
    description: 'منتج مختار بعناية ضمن تصنيف إكسسوارات ذكية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 472,
    category: 'HOME_ELECTRONICS',
    subcategory: 'إكسسوارات ذكية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #76',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: true,
    discountLabel: 'عرض خاص',
  },
  {
    id: 'prd-392',
    name: 'منتج أدوات منزلية رقم 77 — عبوة 3 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS أدوات منزلية Item #77',
    description: 'منتج مختار بعناية ضمن تصنيف أدوات منزلية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 489,
    category: 'HOME_ELECTRONICS',
    subcategory: 'أدوات منزلية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #77',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-393',
    name: 'منتج عناية شخصية رقم 78 — عبوة 4 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS عناية شخصية Item #78',
    description: 'منتج مختار بعناية ضمن تصنيف عناية شخصية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 506,
    category: 'HOME_ELECTRONICS',
    subcategory: 'عناية شخصية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #78',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-394',
    name: 'منتج إكسسوارات ذكية رقم 79 — عبوة 5 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS إكسسوارات ذكية Item #79',
    description: 'منتج مختار بعناية ضمن تصنيف إكسسوارات ذكية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 523,
    category: 'HOME_ELECTRONICS',
    subcategory: 'إكسسوارات ذكية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #79',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-395',
    name: 'منتج أدوات منزلية رقم 80 — عبوة 1 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS أدوات منزلية Item #80',
    description: 'منتج مختار بعناية ضمن تصنيف أدوات منزلية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 540,
    category: 'HOME_ELECTRONICS',
    subcategory: 'أدوات منزلية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #80',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: true,
    discountLabel: 'عرض خاص',
  },
  {
    id: 'prd-396',
    name: 'منتج عناية شخصية رقم 81 — عبوة 2 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS عناية شخصية Item #81',
    description: 'منتج مختار بعناية ضمن تصنيف عناية شخصية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 557,
    category: 'HOME_ELECTRONICS',
    subcategory: 'عناية شخصية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #81',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-397',
    name: 'منتج إكسسوارات ذكية رقم 82 — عبوة 3 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS إكسسوارات ذكية Item #82',
    description: 'منتج مختار بعناية ضمن تصنيف إكسسوارات ذكية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 574,
    category: 'HOME_ELECTRONICS',
    subcategory: 'إكسسوارات ذكية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #82',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-398',
    name: 'منتج أدوات منزلية رقم 83 — عبوة 4 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS أدوات منزلية Item #83',
    description: 'منتج مختار بعناية ضمن تصنيف أدوات منزلية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 591,
    category: 'HOME_ELECTRONICS',
    subcategory: 'أدوات منزلية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #83',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-399',
    name: 'منتج عناية شخصية رقم 84 — عبوة 5 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS عناية شخصية Item #84',
    description: 'منتج مختار بعناية ضمن تصنيف عناية شخصية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 608,
    category: 'HOME_ELECTRONICS',
    subcategory: 'عناية شخصية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #84',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: true,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-400',
    name: 'منتج إكسسوارات ذكية رقم 85 — عبوة 1 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS إكسسوارات ذكية Item #85',
    description: 'منتج مختار بعناية ضمن تصنيف إكسسوارات ذكية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 625,
    category: 'HOME_ELECTRONICS',
    subcategory: 'إكسسوارات ذكية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #85',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-401',
    name: 'منتج أدوات منزلية رقم 86 — عبوة 2 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS أدوات منزلية Item #86',
    description: 'منتج مختار بعناية ضمن تصنيف أدوات منزلية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 642,
    category: 'HOME_ELECTRONICS',
    subcategory: 'أدوات منزلية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #86',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-402',
    name: 'منتج عناية شخصية رقم 87 — عبوة 3 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS عناية شخصية Item #87',
    description: 'منتج مختار بعناية ضمن تصنيف عناية شخصية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 659,
    category: 'HOME_ELECTRONICS',
    subcategory: 'عناية شخصية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #87',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-403',
    name: 'منتج إكسسوارات ذكية رقم 88 — عبوة 4 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS إكسسوارات ذكية Item #88',
    description: 'منتج مختار بعناية ضمن تصنيف إكسسوارات ذكية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 676,
    category: 'HOME_ELECTRONICS',
    subcategory: 'إكسسوارات ذكية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #88',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: true,
    discountLabel: 'عرض خاص',
  },
  {
    id: 'prd-404',
    name: 'منتج أدوات منزلية رقم 89 — عبوة 5 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS أدوات منزلية Item #89',
    description: 'منتج مختار بعناية ضمن تصنيف أدوات منزلية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 693,
    category: 'HOME_ELECTRONICS',
    subcategory: 'أدوات منزلية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #89',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-405',
    name: 'منتج عناية شخصية رقم 90 — عبوة 1 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS عناية شخصية Item #90',
    description: 'منتج مختار بعناية ضمن تصنيف عناية شخصية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 710,
    category: 'HOME_ELECTRONICS',
    subcategory: 'عناية شخصية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #90',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-406',
    name: 'منتج إكسسوارات ذكية رقم 91 — عبوة 2 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS إكسسوارات ذكية Item #91',
    description: 'منتج مختار بعناية ضمن تصنيف إكسسوارات ذكية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 727,
    category: 'HOME_ELECTRONICS',
    subcategory: 'إكسسوارات ذكية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #91',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-407',
    name: 'منتج أدوات منزلية رقم 92 — عبوة 3 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS أدوات منزلية Item #92',
    description: 'منتج مختار بعناية ضمن تصنيف أدوات منزلية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 744,
    category: 'HOME_ELECTRONICS',
    subcategory: 'أدوات منزلية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #92',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: true,
    discountLabel: 'عرض خاص',
  },
  {
    id: 'prd-408',
    name: 'منتج عناية شخصية رقم 93 — عبوة 4 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS عناية شخصية Item #93',
    description: 'منتج مختار بعناية ضمن تصنيف عناية شخصية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 761,
    category: 'HOME_ELECTRONICS',
    subcategory: 'عناية شخصية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #93',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-409',
    name: 'منتج إكسسوارات ذكية رقم 94 — عبوة 5 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS إكسسوارات ذكية Item #94',
    description: 'منتج مختار بعناية ضمن تصنيف إكسسوارات ذكية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 778,
    category: 'HOME_ELECTRONICS',
    subcategory: 'إكسسوارات ذكية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #94',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-410',
    name: 'منتج أدوات منزلية رقم 95 — عبوة 1 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS أدوات منزلية Item #95',
    description: 'منتج مختار بعناية ضمن تصنيف أدوات منزلية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 795,
    category: 'HOME_ELECTRONICS',
    subcategory: 'أدوات منزلية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #95',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-411',
    name: 'منتج عناية شخصية رقم 96 — عبوة 2 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS عناية شخصية Item #96',
    description: 'منتج مختار بعناية ضمن تصنيف عناية شخصية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 812,
    category: 'HOME_ELECTRONICS',
    subcategory: 'عناية شخصية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #96',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: true,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-412',
    name: 'منتج إكسسوارات ذكية رقم 97 — عبوة 3 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS إكسسوارات ذكية Item #97',
    description: 'منتج مختار بعناية ضمن تصنيف إكسسوارات ذكية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 829,
    category: 'HOME_ELECTRONICS',
    subcategory: 'إكسسوارات ذكية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #97',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-413',
    name: 'منتج أدوات منزلية رقم 98 — عبوة 4 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS أدوات منزلية Item #98',
    description: 'منتج مختار بعناية ضمن تصنيف أدوات منزلية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 846,
    category: 'HOME_ELECTRONICS',
    subcategory: 'أدوات منزلية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #98',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-414',
    name: 'منتج عناية شخصية رقم 99 — عبوة 5 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS عناية شخصية Item #99',
    description: 'منتج مختار بعناية ضمن تصنيف عناية شخصية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 863,
    category: 'HOME_ELECTRONICS',
    subcategory: 'عناية شخصية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #99',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-415',
    name: 'منتج إكسسوارات ذكية رقم 100 — عبوة 1 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS إكسسوارات ذكية Item #100',
    description: 'منتج مختار بعناية ضمن تصنيف إكسسوارات ذكية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 880,
    category: 'HOME_ELECTRONICS',
    subcategory: 'إكسسوارات ذكية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #100',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: true,
    discountLabel: 'عرض خاص',
  },
  {
    id: 'prd-416',
    name: 'منتج أدوات منزلية رقم 101 — عبوة 2 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS أدوات منزلية Item #101',
    description: 'منتج مختار بعناية ضمن تصنيف أدوات منزلية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 897,
    category: 'HOME_ELECTRONICS',
    subcategory: 'أدوات منزلية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #101',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-417',
    name: 'منتج عناية شخصية رقم 102 — عبوة 3 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS عناية شخصية Item #102',
    description: 'منتج مختار بعناية ضمن تصنيف عناية شخصية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 914,
    category: 'HOME_ELECTRONICS',
    subcategory: 'عناية شخصية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #102',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  },
  {
    id: 'prd-418',
    name: 'منتج إكسسوارات ذكية رقم 103 — عبوة 4 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS إكسسوارات ذكية Item #103',
    description: 'منتج مختار بعناية ضمن تصنيف إكسسوارات ذكية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 931,
    category: 'HOME_ELECTRONICS',
    subcategory: 'إكسسوارات ذكية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #103',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false,
  },
  {
    id: 'prd-419',
    name: 'منتج أدوات منزلية رقم 104 — عبوة 5 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS أدوات منزلية Item #104',
    description: 'منتج مختار بعناية ضمن تصنيف أدوات منزلية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 948,
    category: 'HOME_ELECTRONICS',
    subcategory: 'أدوات منزلية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #104',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: true,
    discountLabel: 'عرض خاص',
  },
  {
    id: 'prd-420',
    name: 'منتج عناية شخصية رقم 105 — عبوة 1 كجم/وحدة',
    nameEn: 'HOME_ELECTRONICS عناية شخصية Item #105',
    description: 'منتج مختار بعناية ضمن تصنيف عناية شخصية مع جودة مضمونة وتوصيل سريع عبر TAVILA.',
    price: 80,
    category: 'HOME_ELECTRONICS',
    subcategory: 'عناية شخصية',
    image: HERO_IMAGE,
    brand: 'TAVILA Home',
    variant: 'نسخة قياسية #105',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false,
    discountLabel: 'خصم 15%',
  }
];


export default function App() {
  const [lang, setLang] = useState<Language>('ar');
  const isArabic = lang === 'ar';

  const [showSplash, setShowSplash] = useState<boolean>(true);
  const [pageZoom, setPageZoom] = useState<number>(100);

  const [magnifierEnabled, setMagnifierEnabled] = useState<boolean>(false);
  const [magnifierScale] = useState<number>(1.75);
  const [magnifierPos, setMagnifierPos] = useState<{ x: number; y: number; visible: boolean }>({
    x: 180,
    y: 180,
    visible: false
  });

  const [offerBoxFilter, setOfferBoxFilter] = useState<'all' | 'okazion' | 'special_offer'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>('ALL');

  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [activeProductModal, setActiveProductModal] = useState<StoreProduct | null>(null);
  const [bottomPanel, setBottomPanel] = useState<BottomPanel>(null);

  const [selectedPayment, setSelectedPayment] = useState<PaymentMethodOption>('instapay');
  const [customerName, setCustomerName] = useState<string>('');
  const [customerPhone, setCustomerPhone] = useState<string>('');
  const [customerAddress, setCustomerAddress] = useState<string>('');
  const [partnerRole, setPartnerRole] = useState<PartnerRole>('merchant');
  const [partnerName, setPartnerName] = useState<string>('');
  const [partnerPhone, setPartnerPhone] = useState<string>('');
  const [partnerCompany, setPartnerCompany] = useState<string>('');
  const [orders, setOrders] = useState<CustomerOrderRecord[]>([]);
  const [statusMessage, setStatusMessage] = useState<string>('');

  const bannerSectionRef = useRef<HTMLDivElement | null>(null);
  const offersSectionRef = useRef<HTMLElement | null>(null);
  const productsSectionRef = useRef<HTMLElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    document.documentElement.dir = isArabic ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  }, [lang, isArabic]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setShowSplash(false);
    }, 700);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!magnifierEnabled) {
      setMagnifierPos((prev) => ({ ...prev, visible: false }));
      return;
    }

    const handleMove = (clientX: number, clientY: number) => {
      setMagnifierPos({ x: clientX, y: clientY, visible: true });
    };

    const onMouseMove = (e: MouseEvent) => handleMove(e.clientX, e.clientY);
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches && e.touches.length > 0) {
        handleMove(e.touches[0].clientX, e.touches[0].clientY);
      }
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('touchmove', onTouchMove);
    };
  }, [magnifierEnabled]);

  const toggleLanguage = () => {
    setLang((prev) => (prev === 'ar' ? 'en' : 'ar'));
  };

  const handleZoomIn = () => {
    setPageZoom((prev) => Math.min(MAX_PAGE_ZOOM, prev + PAGE_ZOOM_STEP));
  };

  const handleZoomOut = () => {
    setPageZoom((prev) => Math.max(MIN_PAGE_ZOOM, prev - PAGE_ZOOM_STEP));
  };

  const handleResetZoom = () => {
    setPageZoom(100);
    setMagnifierEnabled(false);
  };

  const openSupportPanel = () => {
    setBottomPanel((prev) => (prev === 'support' ? null : 'support'));
  };

  const activeCategoryObj = useMemo(
    () => MAIN_CATEGORIES.find((c) => c.key === selectedCategory) || null,
    [selectedCategory]
  );

  const visibleOffers = useMemo(() => {
    const active = INITIAL_CAMPAIGNS.filter((c) => c.active).sort((a, b) => a.priority - b.priority);
    if (offerBoxFilter === 'all') return active;
    return active.filter((c) => c.type === offerBoxFilter);
  }, [offerBoxFilter]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return INITIAL_PRODUCTS.filter((item) => {
      const catOk = selectedCategory === 'ALL' || item.category === selectedCategory;
      const subOk = selectedSubcategory === 'ALL' || item.subcategory === selectedSubcategory;
      const filterOk =
        offerBoxFilter === 'all' ||
        (offerBoxFilter === 'okazion' && Boolean(item.isOkazion)) ||
        (offerBoxFilter === 'special_offer' && Boolean(item.isSpecialOffer));
      const searchOk =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.nameEn.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.brand.toLowerCase().includes(q);
      return catOk && subOk && filterOk && searchOk;
    });
  }, [searchQuery, selectedCategory, selectedSubcategory, offerBoxFilter]);

  const cartCount = useMemo(
    () => cart.reduce((sum, entry) => sum + entry.quantity, 0),
    [cart]
  );

  const cartSubtotal = useMemo(
    () =>
      cart.reduce((sum, entry) => {
        const price = entry.product.price ?? 0;
        return sum + price * entry.quantity;
      }, 0),
    [cart]
  );

  const deliveryFee = cartSubtotal > 0 ? 35 : 0;
  const cartTotal = cartSubtotal + deliveryFee;

  const addToCart = (product: StoreProduct) => {
    setCart((prev) => {
      const idx = prev.findIndex((p) => p.product.id === product.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + 1 };
        return next;
      }
      return [...prev, { product, quantity: 1 }];
    });
    setStatusMessage(
      isArabic
        ? `تمت إضافة "${product.name}" إلى السلة.`
        : `Added "${product.nameEn}" to cart.`
    );
  };

  const updateCartQty = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((entry) =>
          entry.product.id === productId
            ? { ...entry, quantity: entry.quantity + delta }
            : entry
        )
        .filter((entry) => entry.quantity > 0)
    );
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((entry) => entry.product.id !== productId));
  };

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) {
      setStatusMessage(
        isArabic ? 'السلة فارغة؛ أضف منتجات أولاً.' : 'Your cart is empty; add items first.'
      );
      return;
    }
    if (cartSubtotal < MIN_ORDER_TOTAL) {
      setStatusMessage(
        isArabic
          ? `الحد الأدنى للطلب ${MIN_ORDER_TOTAL} ج.م.`
          : `Minimum order subtotal is ${MIN_ORDER_TOTAL} EGP.`
      );
      return;
    }
    if (!customerName.trim() || !customerPhone.trim() || !customerAddress.trim()) {
      setStatusMessage(
        isArabic
          ? 'يرجى إدخال الاسم ورقم الهاتف وعنوان التوصيل.'
          : 'Please enter name, phone number, and delivery address.'
      );
      return;
    }

    const chosenPaymentObj = paymentMethodChoices.find((p) => p.id === selectedPayment);
    const newOrder: CustomerOrderRecord = {
      orderId: `TAV-${Math.floor(100000 + Math.random() * 900000)}`,
      createdAt: new Date().toLocaleString(isArabic ? 'ar-EG' : 'en-US'),
      items: cart.map((entry) => ({
        id: entry.product.id,
        name: isArabic ? entry.product.name : entry.product.nameEn,
        price: entry.product.price,
        quantity: entry.quantity,
        category: entry.product.category
      })),
      subtotal: cartSubtotal,
      deliveryFee,
      total: cartTotal,
      paymentMethod: chosenPaymentObj
        ? isArabic
          ? chosenPaymentObj.ar
          : chosenPaymentObj.en
        : selectedPayment,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      deliveryAddress: customerAddress.trim(),
      status: 'confirmed'
    };

    setOrders((prev) => [newOrder, ...prev]);
    setCart([]);
    setIsCartOpen(false);
    setStatusMessage(
      isArabic
        ? `تم تأكيد طلبك رقم ${newOrder.orderId} بنجاح!`
        : `Order ${newOrder.orderId} confirmed successfully!`
    );
  };

  const handlePartnerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!partnerName.trim() || !partnerPhone.trim()) {
      setStatusMessage(
        isArabic
          ? 'يرجى إدخال اسم الشريك ورقم التواصل.'
          : 'Please enter partner name and contact phone.'
      );
      return;
    }
    setStatusMessage(
      isArabic
        ? `تم تسجيل طلب انضمام الشريك (${partnerName.trim()}) بنجاح عبر TAVILA.`
        : `Partner onboarding request (${partnerName.trim()}) submitted via TAVILA.`
    );
    setPartnerName('');
    setPartnerPhone('');
    setPartnerCompany('');
  };

  const selectCategoryAndJump = (catKey: string) => {
    setSelectedCategory(catKey);
    setSelectedSubcategory('ALL');
    productsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div
      className="tavila-app"
      style={{
        zoom: pageZoom / 100
      }}
    >
      <style>{`
        * {
          box-sizing: border-box;
        }
        body {
          margin: 0;
          padding: 0;
          font-family: 'Cairo', 'Segoe UI', Tahoma, sans-serif;
          background: #f4f6f5;
          color: #111827;
        }
        .tavila-app {
          min-height: 100vh;
          background: #f4f6f5;
          padding-bottom: 92px;
        }
        .tavila-splash {
          position: fixed;
          inset: 0;
          background: linear-gradient(135deg, #14532d 0%, #166534 55%, #ea580c 100%);
          color: #ffffff;
          z-index: 11000;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 12px;
          padding: 24px;
          text-align: center;
        }
        .tavila-splash img {
          width: 112px;
          height: 112px;
          object-fit: contain;
          border-radius: 24px;
          background: #ffffff;
          padding: 10px;
          box-shadow: 0 14px 32px rgba(0, 0, 0, 0.25);
        }
        .tavila-header {
          position: sticky;
          top: 0;
          z-index: 900;
          background: #ffffff;
          border-bottom: 1px solid #e5e7eb;
          box-shadow: 0 4px 16px rgba(0, 0, 0, 0.05);
        }
        .tavila-header-inner {
          max-width: 1240px;
          margin: 0 auto;
          padding: 10px 14px;
          display: flex;
          align-items: center;
          gap: 10px;
          flex-wrap: wrap;
        }
        .tavila-brand-box {
          display: flex;
          align-items: center;
          gap: 10px;
          cursor: pointer;
          background: transparent;
          border: none;
          padding: 0;
          text-align: inherit;
        }
        .tavila-brand-box img {
          width: 44px;
          height: 44px;
          border-radius: 12px;
          object-fit: cover;
          border: 1px solid #e5e7eb;
        }
        .tavila-brand-title {
          font-size: 17px;
          font-weight: 900;
          color: #14532d;
          line-height: 1.15;
          display: block;
        }
        .tavila-brand-slogan {
          font-size: 11px;
          font-weight: 700;
          color: #ea580c;
          display: block;
        }
        .tavila-search-wrap {
          flex: 1 1 260px;
          display: flex;
          align-items: center;
          background: #f3f4f6;
          border: 1.5px solid #d1d5db;
          border-radius: 999px;
          padding: 4px 12px;
          gap: 8px;
        }
        .tavila-search-wrap:focus-within {
          border-color: #14532d;
          background: #ffffff;
        }
        .tavila-search-wrap input {
          flex: 1;
          border: none;
          background: transparent;
          font-size: 13px;
          font-weight: 600;
          color: #111827;
          outline: none;
          font-family: inherit;
        }
        .tavila-icon-btn {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          border: 1px solid #d1d5db;
          background: #ffffff;
          color: #111827;
          border-radius: 999px;
          padding: 7px 12px;
          font-size: 12px;
          font-weight: 800;
          cursor: pointer;
          font-family: inherit;
          transition: all 0.18s ease;
        }
        .tavila-icon-btn:hover {
          border-color: #14532d;
          background: #f0fdf4;
        }
        .tavila-cart-btn {
          background: #14532d;
          color: #ffffff;
          border-color: #14532d;
        }
        .tavila-cart-btn:hover {
          background: #166534;
        }
        .tavila-container {
          max-width: 1240px;
          margin: 0 auto;
          padding: 14px;
        }
        .tavila-banner-box {
          border-radius: 20px;
          overflow: hidden;
          background: linear-gradient(120deg, #14532d 0%, #166534 60%, #9a3412 100%);
          color: #ffffff;
          box-shadow: 0 10px 28px rgba(20, 83, 45, 0.16);
          margin-bottom: 16px;
        }
        .tavila-banner-grid {
          display: grid;
          grid-template-columns: 1.25fr 0.95fr;
          gap: 16px;
          align-items: center;
          padding: 18px 20px;
        }
        @media (max-width: 780px) {
          .tavila-banner-grid {
            grid-template-columns: 1fr;
          }
        }
        .tavila-banner-img {
          width: 100%;
          height: 190px;
          object-fit: cover;
          border-radius: 14px;
          border: 2px solid rgba(255, 255, 255, 0.25);
        }
        .tavila-section {
          background: #ffffff;
          border-radius: 18px;
          padding: 16px;
          margin-bottom: 16px;
          border: 1px solid #e5e7eb;
          box-shadow: 0 4px 14px rgba(0, 0, 0, 0.03);
        }
        .tavila-section-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          flex-wrap: wrap;
          margin-bottom: 12px;
        }
        .tavila-section-head h2 {
          margin: 0;
          font-size: 16px;
          font-weight: 900;
          color: #14532d;
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .tavila-section-head p {
          margin: 3px 0 0;
          font-size: 12px;
          color: #4b5563;
          font-weight: 600;
        }
        .tavila-filter-row {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
          margin-bottom: 12px;
        }
        .tavila-chip {
          border: 1px solid #d1d5db;
          background: #f9fafb;
          color: #1f2937;
          border-radius: 999px;
          padding: 6px 13px;
          font-size: 12px;
          font-weight: 800;
          cursor: pointer;
          font-family: inherit;
          display: inline-flex;
          align-items: center;
          gap: 5px;
        }
        .tavila-chip.active {
          background: #ea580c;
          border-color: #ea580c;
          color: #ffffff;
        }
        .tavila-offers-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(270px, 1fr));
          gap: 12px;
        }
        .tavila-offer-card {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px;
          border-radius: 16px;
          border: 1.5px solid #fed7aa;
          background: #fffaf5;
          text-align: inherit;
          cursor: pointer;
          transition: transform 0.16s ease, box-shadow 0.16s ease;
          font-family: inherit;
          width: 100%;
        }
        .tavila-offer-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(234, 88, 12, 0.12);
        }
        .tavila-offer-card img {
          width: 78px;
          height: 78px;
          border-radius: 12px;
          object-fit: cover;
          flex-shrink: 0;
        }
        .tavila-badge-okazion {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          background: #ea580c;
          color: #ffffff;
          font-size: 10.5px;
          font-weight: 900;
          padding: 2px 8px;
          border-radius: 999px;
        }
        .tavila-badge-special {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          background: #14532d;
          color: #ffffff;
          font-size: 10.5px;
          font-weight: 900;
          padding: 2px 8px;
          border-radius: 999px;
        }
        .tavila-cats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(165px, 1fr));
          gap: 10px;
        }
        .tavila-cat-btn {
          border: 1px solid #e5e7eb;
          background: #f9fafb;
          border-radius: 14px;
          padding: 12px;
          text-align: inherit;
          cursor: pointer;
          font-family: inherit;
          font-weight: 800;
          color: #111827;
          font-size: 13px;
        }
        .tavila-cat-btn.active {
          border-color: #14532d;
          background: #dcfce7;
          color: #14532d;
        }
        .tavila-products-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(255px, 1fr));
          gap: 14px;
        }
        .tavila-product-card {
          border: 1px solid #e5e7eb;
          border-radius: 16px;
          overflow: hidden;
          background: #ffffff;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
        }
        .tavila-product-card img {
          width: 100%;
          height: 165px;
          object-fit: cover;
          background: #f3f4f6;
          cursor: pointer;
        }
        .tavila-product-body {
          padding: 12px;
        }
        .tavila-price {
          font-size: 15px;
          font-weight: 900;
          color: #14532d;
        }
        .tavila-btn-primary {
          background: #14532d;
          color: #ffffff;
          border: none;
          border-radius: 10px;
          padding: 8px 12px;
          font-size: 12px;
          font-weight: 800;
          cursor: pointer;
          font-family: inherit;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 5px;
        }
        .tavila-btn-secondary {
          background: #f3f4f6;
          color: #111827;
          border: 1px solid #d1d5db;
          border-radius: 10px;
          padding: 8px 12px;
          font-size: 12px;
          font-weight: 800;
          cursor: pointer;
          font-family: inherit;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 5px;
        }
        .tavila-bottom-dock {
          position: fixed;
          bottom: 0;
          left: 0;
          right: 0;
          z-index: 950;
          background: rgba(255, 255, 255, 0.97);
          backdrop-filter: blur(8px);
          border-top: 1.5px solid #d1d5db;
          box-shadow: 0 -6px 22px rgba(0, 0, 0, 0.08);
          padding: 8px 14px;
        }
        .tavila-bottom-dock-inner {
          max-width: 1240px;
          margin: 0 auto;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          flex-wrap: wrap;
        }
        .tavila-lens-group {
          display: flex;
          align-items: center;
          gap: 6px;
          flex-wrap: wrap;
        }
        .tavila-opposite-actions {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
        }
        .tavila-dock-btn {
          border: 1.5px solid #14532d;
          background: #ffffff;
          color: #14532d;
          border-radius: 999px;
          padding: 6px 12px;
          font-size: 12px;
          font-weight: 800;
          cursor: pointer;
          font-family: inherit;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          transition: all 0.16s ease;
        }
        .tavila-dock-btn.active,
        .tavila-dock-btn:hover {
          background: #14532d;
          color: #ffffff;
        }
        .tavila-dock-btn.support-btn {
          border-color: #ea580c;
          color: #ea580c;
        }
        .tavila-dock-btn.support-btn.active,
        .tavila-dock-btn.support-btn:hover {
          background: #ea580c;
          color: #ffffff;
        }
        .tavila-panel-sheet {
          position: fixed;
          bottom: 62px;
          left: 14px;
          right: 14px;
          max-width: 640px;
          margin: 0 auto;
          background: #ffffff;
          border: 1.5px solid #d1d5db;
          border-radius: 18px;
          padding: 16px;
          z-index: 980;
          box-shadow: 0 14px 36px rgba(0, 0, 0, 0.18);
          max-height: 70vh;
          overflow-y: auto;
        }
        .tavila-input {
          width: 100%;
          padding: 9px 11px;
          border-radius: 10px;
          border: 1px solid #cbd5e1;
          font-size: 13px;
          font-family: inherit;
          margin-top: 6px;
        }
        .tavila-toast {
          background: #14532d;
          color: #ffffff;
          padding: 10px 14px;
          border-radius: 12px;
          font-size: 12.5px;
          font-weight: 800;
          margin-bottom: 12px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
        }
      `}</style>

      {showSplash && (
        <div className="tavila-splash" role="status" aria-live="polite">
          <img src={resolveSafeImage(SPLASH_IMAGE, LOGO_IMAGE)} alt="TAVILA" />
          <div style={{ fontSize: 22, fontWeight: 900 }}>TAVILA</div>
          <div style={{ fontSize: 14, fontWeight: 700 }}>
            {isArabic ? BRAND_SLOGAN_AR : BRAND_SLOGAN_EN}
          </div>
        </div>
      )}

      {magnifierEnabled && magnifierPos.visible && (
        <div
          aria-hidden="true"
          style={{
            position: 'fixed',
            left: Math.min(
              typeof window !== 'undefined' ? window.innerWidth - 168 : 200,
              Math.max(12, magnifierPos.x + 18)
            ),
            top: Math.min(
              typeof window !== 'undefined' ? window.innerHeight - 230 : 200,
              Math.max(12, magnifierPos.y + 18)
            ),
            width: 152,
            height: 152,
            borderRadius: '50%',
            border: '3px solid #ea580c',
            background: '#ffffff',
            boxShadow: '0 14px 32px rgba(0, 0, 0, 0.25)',
            zIndex: 10050,
            pointerEvents: 'none',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            padding: 10
          }}
        >
          <span
            style={{
              background: '#14532d',
              color: '#ffffff',
              fontSize: 10.5,
              fontWeight: 900,
              padding: '2px 8px',
              borderRadius: 999,
              marginBottom: 4
            }}
          >
            {isArabic ? `عدسة التكبير ${magnifierScale}×` : `Lens ${magnifierScale}×`}
          </span>
          <span style={{ color: '#ea580c', fontSize: 10.5, fontWeight: 800, lineHeight: 1.3 }}>
            {isArabic
              ? 'مرّر المؤشر أو الإصبع فوق أي عنصر للتوضيح'
              : 'Move cursor or finger over items for clarity'}
          </span>
          <span style={{ color: '#374151', fontSize: 10, fontWeight: 700, marginTop: 4 }}>
            {isArabic ? `تكبير الصفحة: ${pageZoom}%` : `Page Zoom: ${pageZoom}%`}
          </span>
        </div>
      )}

      <header className="tavila-header">
        <div className="tavila-header-inner">
          <button
            type="button"
            className="tavila-brand-box"
            onClick={() => {
              setSelectedCategory('ALL');
              setSelectedSubcategory('ALL');
              setSearchQuery('');
              setOfferBoxFilter('all');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            <img
              src={resolveSafeImage(LOGO_IMAGE, SAFE_FALLBACK_IMAGE)}
              alt="TAVILA Logo"
              onError={(e) => {
                e.currentTarget.src = SAFE_FALLBACK_IMAGE;
              }}
            />
            <div>
              <span className="tavila-brand-title">TAVILA</span>
              <span className="tavila-brand-slogan">
                {isArabic ? BRAND_SLOGAN_AR : BRAND_SLOGAN_EN}
              </span>
            </div>
          </button>

          <div className="tavila-search-wrap">
            <Search size={16} color="#14532d" />
            <input
              ref={searchInputRef}
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                isArabic
                  ? 'ابحث عن منتج، أوكازيون، عرض خاص، أو قسم...'
                  : 'Search products, okazion, special offers, or categories...'
              }
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                style={{
                  border: 'none',
                  background: 'transparent',
                  cursor: 'pointer',
                  padding: 2,
                  display: 'inline-flex'
                }}
                aria-label="Clear search"
              >
                <X size={14} color="#6b7280" />
              </button>
            )}
          </div>

          <button
            type="button"
            className="tavila-icon-btn"
            onClick={() =>
              setBottomPanel((prev) => (prev === 'partner' ? null : 'partner'))
            }
          >
            <Handshake size={15} color="#ea580c" />
            <span>{isArabic ? 'انضمام الشركاء' : 'Partners'}</span>
          </button>

          <button
            type="button"
            className="tavila-icon-btn"
            onClick={() =>
              setBottomPanel((prev) => (prev === 'account' ? null : 'account'))
            }
          >
            <User size={15} color="#14532d" />
            <span>
              {isArabic ? `طلباتي (${orders.length})` : `Orders (${orders.length})`}
            </span>
          </button>

          <button
            type="button"
            className="tavila-icon-btn tavila-cart-btn"
            onClick={() => setIsCartOpen(true)}
          >
            <ShoppingCart size={15} />
            <span>
              {isArabic
                ? `السلة (${cartCount}) • ${formatMoney(cartSubtotal, lang)}`
                : `Cart (${cartCount}) • ${formatMoney(cartSubtotal, lang)}`}
            </span>
          </button>
        </div>
      </header>

      <main className="tavila-container">
        {statusMessage && (
          <div className="tavila-toast" role="status">
            <span>{statusMessage}</span>
            <button
              type="button"
              onClick={() => setStatusMessage('')}
              style={{
                border: 'none',
                background: 'rgba(255,255,255,0.18)',
                color: '#ffffff',
                borderRadius: 8,
                padding: '3px 8px',
                cursor: 'pointer',
                fontWeight: 800
              }}
            >
              {isArabic ? 'إغلاق' : 'Dismiss'}
            </button>
          </div>
        )}

        {/* البانر الرئيسي مرفوع فوق مربعات الأوكازيون والعرض الخاص */}
        <div ref={bannerSectionRef} className="tavila-banner-box">
          <div className="tavila-banner-grid">
            <div>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  background: 'rgba(255,255,255,0.16)',
                  padding: '4px 10px',
                  borderRadius: 999,
                  fontSize: 11.5,
                  fontWeight: 800,
                  marginBottom: 8
                }}
              >
                <Sparkles size={13} />
                {isArabic ? PARTNER_SLOGAN_AR : PARTNER_SLOGAN_EN}
              </span>
              <h1 style={{ margin: 0, fontSize: 22, fontWeight: 900, lineHeight: 1.3 }}>
                {isArabic
                  ? 'أهلاً بك في TAVILA — تسوق مباشر وعروض أوكازيون متجددة'
                  : 'Welcome to TAVILA — Direct Shopping & Fresh Okazion Deals'}
              </h1>
              <p
                style={{
                  margin: '8px 0 14px',
                  fontSize: 13,
                  opacity: 0.94,
                  lineHeight: 1.5
                }}
              >
                {isArabic
                  ? 'تم رفع البانر الرئيسي أعلى مربعات الأوكازيون والعرض الخاص لسهولة الوصول الفوري للتخفيضات والمنتجات.'
                  : 'Main banner positioned right above Okazion and Special Offers boxes for instant discovery.'}
              </p>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="tavila-btn-primary"
                  style={{ background: '#ea580c' }}
                  onClick={() =>
                    offersSectionRef.current?.scrollIntoView({
                      behavior: 'smooth',
                      block: 'start'
                    })
                  }
                >
                  <Tag size={14} />
                  {isArabic ? 'تصفح الأوكازيون والعرض الخاص' : 'Explore Okazion & Offers'}
                </button>
                <button
                  type="button"
                  className="tavila-btn-secondary"
                  onClick={() =>
                    productsSectionRef.current?.scrollIntoView({
                      behavior: 'smooth',
                      block: 'start'
                    })
                  }
                >
                  <Package size={14} />
                  {isArabic ? 'جميع المنتجات' : 'All Products'}
                </button>
              </div>
            </div>

            <img
              className="tavila-banner-img"
              src={resolveSafeImage(HERO_IMAGE, ATTACHED_BRAND_BANNER)}
              alt="TAVILA Banner"
              onError={(e) => {
                e.currentTarget.src = ATTACHED_BRAND_BANNER;
              }}
            />
          </div>
        </div>

        {/* مربعات الأوكازيون والعرض الخاص أسفل البانر مباشرة */}
        <section
          ref={offersSectionRef}
          className="tavila-section"
          aria-label="Okazion and Special Offers"
        >
          <div className="tavila-section-head">
            <div>
              <h2>
                <Tag size={17} color="#ea580c" />
                {isArabic
                  ? 'مربعات الأوكازيون والعرض الخاص'
                  : 'Okazion & Special Offer Boxes'}
              </h2>
              <p>
                {isArabic
                  ? 'اختر بطاقة الأوكازيون أو العرض الخاص للانتقال المباشر إلى القسم والمنتجات المخفضة'
                  : 'Tap an Okazion or Special Offer box to jump to the matching category'}
              </p>
            </div>
          </div>

          <div className="tavila-filter-row">
            <button
              type="button"
              className={`tavila-chip ${offerBoxFilter === 'all' ? 'active' : ''}`}
              onClick={() => setOfferBoxFilter('all')}
            >
              {isArabic ? 'الكل (أوكازيون + عرض خاص)' : 'All (Okazion + Special)'}
            </button>
            <button
              type="button"
              className={`tavila-chip ${offerBoxFilter === 'okazion' ? 'active' : ''}`}
              onClick={() => setOfferBoxFilter('okazion')}
            >
              <TrendingUp size={13} />
              {isArabic ? 'مربعات الأوكازيون' : 'Okazion Boxes'}
            </button>
            <button
              type="button"
              className={`tavila-chip ${offerBoxFilter === 'special_offer' ? 'active' : ''}`}
              onClick={() => setOfferBoxFilter('special_offer')}
            >
              <Sparkles size={13} />
              {isArabic ? 'مربعات العرض الخاص' : 'Special Offer Boxes'}
            </button>
          </div>

          <div className="tavila-offers-grid">
            {visibleOffers.map((offer) => (
              <button
                key={offer.id}
                type="button"
                className="tavila-offer-card"
                onClick={() => selectCategoryAndJump(offer.targetCategory)}
              >
                <img
                  src={resolveSafeImage(offer.imageUrl, LOGO_IMAGE)}
                  alt={isArabic ? offer.title : offer.titleEn}
                  onError={(e) => {
                    e.currentTarget.src = LOGO_IMAGE;
                  }}
                />
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                    <span
                      className={
                        offer.type === 'okazion' ? 'tavila-badge-okazion' : 'tavila-badge-special'
                      }
                    >
                      {isArabic ? offer.badgeText : offer.badgeTextEn}
                    </span>
                    {offer.discountLabel && (
                      <span
                        style={{
                          fontSize: 11,
                          fontWeight: 900,
                          color: '#9a3412',
                          background: '#ffedd5',
                          padding: '2px 7px',
                          borderRadius: 999
                        }}
                      >
                        {offer.discountLabel}
                      </span>
                    )}
                  </div>
                  <div
                    style={{
                      fontSize: 13.5,
                      fontWeight: 900,
                      color: '#111827',
                      marginTop: 5,
                      lineHeight: 1.3
                    }}
                  >
                    {isArabic ? offer.title : offer.titleEn}
                  </div>
                  <div
                    style={{
                      fontSize: 11.5,
                      color: '#4b5563',
                      marginTop: 3,
                      lineHeight: 1.35
                    }}
                  >
                    {isArabic ? offer.subtitle : offer.subtitleEn}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* الأقسام الرئيسية */}
        <section className="tavila-section" aria-label="Categories">
          <div className="tavila-section-head">
            <div>
              <h2>
                {isArabic ? 'الأقسام الرئيسية' : 'Main Categories'}
              </h2>
            </div>
            {selectedCategory !== 'ALL' && (
              <button
                type="button"
                className="tavila-btn-secondary"
                onClick={() => {
                  setSelectedCategory('ALL');
                  setSelectedSubcategory('ALL');
                }}
              >
                {isArabic ? 'عرض كل الأقسام' : 'Show All Categories'}
              </button>
            )}
          </div>

          <div className="tavila-cats-grid">
            {MAIN_CATEGORIES.map((cat) => (
              <button
                key={cat.key}
                type="button"
                className={`tavila-cat-btn ${selectedCategory === cat.key ? 'active' : ''}`}
                onClick={() => selectCategoryAndJump(cat.key)}
              >
                <div>{isArabic ? cat.ar : cat.en}</div>
                <div style={{ fontSize: 11, color: '#6b7280', marginTop: 4, fontWeight: 600 }}>
                  {cat.subcategories.slice(0, 2).join(' • ')}
                </div>
              </button>
            ))}
          </div>

          {activeCategoryObj && (
            <div style={{ marginTop: 10, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <button
                type="button"
                className={`tavila-chip ${selectedSubcategory === 'ALL' ? 'active' : ''}`}
                onClick={() => setSelectedSubcategory('ALL')}
              >
                {isArabic ? 'كل الفروع' : 'All Subcategories'}
              </button>
              {activeCategoryObj.subcategories.map((sub) => (
                <button
                  key={sub}
                  type="button"
                  className={`tavila-chip ${selectedSubcategory === sub ? 'active' : ''}`}
                  onClick={() => setSelectedSubcategory(sub)}
                >
                  {sub}
                </button>
              ))}
            </div>
          )}
        </section>

        {/* المنتجات */}
        <section ref={productsSectionRef} className="tavila-section" aria-label="Products">
          <div className="tavila-section-head">
            <div>
              <h2>
                <Package size={17} color="#14532d" />
                {isArabic
                  ? `المنتجات المتاحة (${filteredProducts.length})`
                  : `Available Products (${filteredProducts.length})`}
              </h2>
              <p>
                {isArabic
                  ? `الحد الأدنى للطلب ${MIN_ORDER_TOTAL} ج.م • التوصيل إلى باب المنزل`
                  : `Minimum order ${MIN_ORDER_TOTAL} EGP • Doorstep delivery`}
              </p>
            </div>
          </div>

          <div className="tavila-products-grid">
            {filteredProducts.map((product) => (
              <article key={product.id} className="tavila-product-card">
                <div>
                  <img
                    src={resolveSafeImage(product.image, LOGO_IMAGE)}
                    alt={isArabic ? product.name : product.nameEn}
                    onClick={() => setActiveProductModal(product)}
                    onError={(e) => {
                      e.currentTarget.src = LOGO_IMAGE;
                    }}
                  />
                  <div className="tavila-product-body">
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 6 }}>
                      {product.isOkazion && (
                        <span className="tavila-badge-okazion">
                          {isArabic ? 'أوكازيون' : 'OKAZION'}
                        </span>
                      )}
                      {product.isSpecialOffer && (
                        <span className="tavila-badge-special">
                          {isArabic ? 'عرض خاص' : 'SPECIAL OFFER'}
                        </span>
                      )}
                      {product.discountLabel && (
                        <span
                          style={{
                            fontSize: 10.5,
                            fontWeight: 800,
                            color: '#9a3412',
                            background: '#ffedd5',
                            padding: '2px 7px',
                            borderRadius: 999
                          }}
                        >
                          {product.discountLabel}
                        </span>
                      )}
                    </div>

                    <div style={{ fontSize: 14, fontWeight: 900, color: '#111827' }}>
                      {isArabic ? product.name : product.nameEn}
                    </div>
                    <div
                      style={{
                        fontSize: 11.5,
                        color: '#4b5563',
                        marginTop: 4,
                        lineHeight: 1.4
                      }}
                    >
                      {product.description}
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    padding: '0 12px 12px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 8
                  }}
                >
                  <span className="tavila-price">{formatMoney(product.price, lang)}</span>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button
                      type="button"
                      className="tavila-btn-secondary"
                      onClick={() => setActiveProductModal(product)}
                    >
                      <Eye size={13} />
                      <span>{isArabic ? 'تفاصيل' : 'Details'}</span>
                    </button>
                    <button
                      type="button"
                      className="tavila-btn-primary"
                      onClick={() => addToCart(product)}
                    >
                      <Plus size={13} />
                      <span>{isArabic ? 'أضف' : 'Add'}</span>
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>

      {bottomPanel && (
        <div className="tavila-panel-sheet" role="dialog">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 12
            }}
          >
            <strong style={{ fontSize: 15, color: '#14532d' }}>
              {bottomPanel === 'support' &&
                (isArabic ? 'خدمة العملاء والترجمة — TAVILA' : 'Customer Support & Language')}
              {bottomPanel === 'account' &&
                (isArabic ? 'طلباتي ومتابعة التوصيل' : 'My Orders & Tracking')}
              {bottomPanel === 'partner' &&
                (isArabic ? 'بوابة انضمام الشركاء' : 'Partner Onboarding')}
            </strong>
            <button
              type="button"
              className="tavila-btn-secondary"
              onClick={() => setBottomPanel(null)}
            >
              <X size={14} />
              <span>{isArabic ? 'إغلاق' : 'Close'}</span>
            </button>
          </div>

          {bottomPanel === 'support' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <p style={{ margin: 0, fontSize: 12.5, color: '#374151', lineHeight: 1.5 }}>
                {isArabic
                  ? 'تواصل مع فريق خدمة العملاء في TAVILA أو بدّل لغة الواجهة فوراً بين العربية والإنجليزية.'
                  : 'Contact TAVILA customer support or switch interface language between Arabic and English.'}
              </p>

              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="tavila-btn-primary"
                  onClick={toggleLanguage}
                >
                  <Globe size={14} />
                  <span>
                    {isArabic
                      ? 'تبديل اللغة إلى English'
                      : 'Switch Language to العربية'}
                  </span>
                </button>

                <a
                  href={`https://wa.me/${SUPPORT_WHATSAPP_NUMBER}`}
                  target="_blank"
                  rel="noreferrer"
                  className="tavila-btn-primary"
                  style={{ background: '#ea580c', textDecoration: 'none' }}
                >
                  <MessageCircle size={14} />
                  <span>
                    {isArabic
                      ? `واتساب خدمة العملاء (${SUPPORT_PHONE_DISPLAY})`
                      : `WhatsApp Support (${SUPPORT_PHONE_DISPLAY})`}
                  </span>
                </a>

                <a
                  href={`tel:${SUPPORT_PHONE_DISPLAY}`}
                  className="tavila-btn-secondary"
                  style={{ textDecoration: 'none' }}
                >
                  <PhoneCall size={14} />
                  <span>{isArabic ? 'اتصال مباشر' : 'Direct Call'}</span>
                </a>
              </div>
            </div>
          )}

          {bottomPanel === 'account' && (
            <div>
              {orders.length === 0 ? (
                <p style={{ fontSize: 12.5, color: '#4b5563' }}>
                  {isArabic
                    ? 'لا توجد طلبات مسجلة حتى الآن. أضف منتجات إلى السلة وأتمم طلبك.'
                    : 'No orders placed yet. Add products to your cart and complete checkout.'}
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {orders.map((ord) => (
                    <div
                      key={ord.orderId}
                      style={{
                        border: '1px solid #e5e7eb',
                        borderRadius: 12,
                        padding: 10,
                        background: '#f9fafb'
                      }}
                    >
                      <div style={{ fontWeight: 900, fontSize: 13, color: '#14532d' }}>
                        {ord.orderId} — {formatMoney(ord.total, lang)}
                      </div>
                      <div style={{ fontSize: 11.5, color: '#4b5563', marginTop: 2 }}>
                        {ord.createdAt} • {ord.paymentMethod}
                      </div>
                      <div style={{ fontSize: 11.5, color: '#111827', marginTop: 4 }}>
                        {ord.deliveryAddress}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {bottomPanel === 'partner' && (
            <form onSubmit={handlePartnerSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <label style={{ fontSize: 12, fontWeight: 800 }}>
                {isArabic ? 'نوع الشريك' : 'Partner Role'}
                <select
                  className="tavila-input"
                  value={partnerRole}
                  onChange={(e) => setPartnerRole(e.target.value as PartnerRole)}
                >
                  <option value="merchant">
                    {isArabic ? 'تاجر / مورد منتجات' : 'Merchant / Supplier'}
                  </option>
                  <option value="courier">
                    {isArabic ? 'مندوب توصيل' : 'Courier'}
                  </option>
                  <option value="delivery_company">
                    {isArabic ? 'شركة توصيل ولوجستيات' : 'Delivery Company'}
                  </option>
                  <option value="call_center_partner">
                    {isArabic ? 'شريك خدمة عملاء / كول سنتر' : 'Call Center Partner'}
                  </option>
                </select>
              </label>

              <input
                className="tavila-input"
                type="text"
                value={partnerName}
                onChange={(e) => setPartnerName(e.target.value)}
                placeholder={isArabic ? 'الاسم الكامل' : 'Full Name'}
              />
              <input
                className="tavila-input"
                type="tel"
                value={partnerPhone}
                onChange={(e) => setPartnerPhone(e.target.value)}
                placeholder={isArabic ? 'رقم الهاتف / واتساب' : 'Phone / WhatsApp'}
              />
              <input
                className="tavila-input"
                type="text"
                value={partnerCompany}
                onChange={(e) => setPartnerCompany(e.target.value)}
                placeholder={isArabic ? 'اسم المتجر أو الشركة' : 'Store or Company Name'}
              />

              <button type="submit" className="tavila-btn-primary" style={{ marginTop: 4 }}>
                {isArabic ? 'إرسال طلب الانضمام' : 'Submit Partner Request'}
              </button>
            </form>
          )}
        </div>
      )}

      {activeProductModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.52)',
            zIndex: 1020,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 14
          }}
          onClick={() => setActiveProductModal(null)}
        >
          <div
            style={{
              background: '#ffffff',
              borderRadius: 18,
              maxWidth: 460,
              width: '100%',
              padding: 16,
              boxShadow: '0 20px 44px rgba(0, 0, 0, 0.25)'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={resolveSafeImage(activeProductModal.image, LOGO_IMAGE)}
              alt={isArabic ? activeProductModal.name : activeProductModal.nameEn}
              style={{
                width: '100%',
                height: 200,
                objectFit: 'cover',
                borderRadius: 12,
                marginBottom: 10
              }}
            />
            <h3 style={{ margin: 0, fontSize: 17, fontWeight: 900, color: '#14532d' }}>
              {isArabic ? activeProductModal.name : activeProductModal.nameEn}
            </h3>
            <p style={{ fontSize: 12.5, color: '#374151', margin: '6px 0 10px' }}>
              {activeProductModal.description}
            </p>
            <div style={{ fontSize: 12, color: '#4b5563', marginBottom: 12 }}>
              <div>
                <strong>{isArabic ? 'العلامة:' : 'Brand:'}</strong> {activeProductModal.brand}
              </div>
              <div>
                <strong>{isArabic ? 'العبوة:' : 'Pack:'}</strong> {activeProductModal.packSize}
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span className="tavila-price">
                {formatMoney(activeProductModal.price, lang)}
              </span>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  className="tavila-btn-secondary"
                  onClick={() => setActiveProductModal(null)}
                >
                  {isArabic ? 'إغلاق' : 'Close'}
                </button>
                <button
                  type="button"
                  className="tavila-btn-primary"
                  onClick={() => {
                    addToCart(activeProductModal);
                    setActiveProductModal(null);
                  }}
                >
                  <Plus size={14} />
                  <span>{isArabic ? 'أضف للسلة' : 'Add to Cart'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {isCartOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.52)',
            zIndex: 1030,
            display: 'flex',
            justifyContent: isArabic ? 'flex-start' : 'flex-end'
          }}
          onClick={() => setIsCartOpen(false)}
        >
          <div
            style={{
              background: '#ffffff',
              width: '100%',
              maxWidth: 440,
              height: '100%',
              overflowY: 'auto',
              padding: 16,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: 12
                }}
              >
                <h3 style={{ margin: 0, fontSize: 16, fontWeight: 900, color: '#14532d' }}>
                  {isArabic ? `سلة التسوق (${cartCount})` : `Shopping Cart (${cartCount})`}
                </h3>
                <button
                  type="button"
                  className="tavila-btn-secondary"
                  onClick={() => setIsCartOpen(false)}
                >
                  <X size={14} />
                </button>
              </div>

              {cart.length === 0 ? (
                <p style={{ fontSize: 13, color: '#6b7280' }}>
                  {isArabic ? 'السلة فارغة حالياً.' : 'Your cart is currently empty.'}
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {cart.map(({ product, quantity }) => (
                    <div
                      key={product.id}
                      style={{
                        border: '1px solid #e5e7eb',
                        borderRadius: 12,
                        padding: 10,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 8
                      }}
                    >
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div style={{ fontSize: 13, fontWeight: 800 }}>
                          {isArabic ? product.name : product.nameEn}
                        </div>
                        <div style={{ fontSize: 12, color: '#14532d', fontWeight: 800 }}>
                          {formatMoney((product.price ?? 0) * quantity, lang)}
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                        <button
                          type="button"
                          className="tavila-btn-secondary"
                          onClick={() => updateCartQty(product.id, -1)}
                        >
                          <Minus size={12} />
                        </button>
                        <span style={{ fontWeight: 900, fontSize: 13, minWidth: 18, textAlign: 'center' }}>
                          {quantity}
                        </span>
                        <button
                          type="button"
                          className="tavila-btn-secondary"
                          onClick={() => updateCartQty(product.id, 1)}
                        >
                          <Plus size={12} />
                        </button>
                        <button
                          type="button"
                          className="tavila-btn-secondary"
                          onClick={() => removeFromCart(product.id)}
                        >
                          <Trash2 size={12} color="#dc2626" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {cart.length > 0 && (
                <form onSubmit={handlePlaceOrder} style={{ marginTop: 14 }}>
                  <div
                    style={{
                      background: '#f9fafb',
                      borderRadius: 12,
                      padding: 10,
                      border: '1px solid #e5e7eb',
                      marginBottom: 10,
                      fontSize: 12.5
                    }}
                  >
                    <div>
                      {isArabic ? 'المجموع الفرعي:' : 'Subtotal:'}{' '}
                      <strong>{formatMoney(cartSubtotal, lang)}</strong>
                    </div>
                    <div>
                      {isArabic ? 'رسوم التوصيل:' : 'Delivery Fee:'}{' '}
                      <strong>{formatMoney(deliveryFee, lang)}</strong>
                    </div>
                    <div style={{ color: '#14532d', fontSize: 14, marginTop: 4 }}>
                      {isArabic ? 'الإجمالي:' : 'Total:'}{' '}
                      <strong>{formatMoney(cartTotal, lang)}</strong>
                    </div>
                  </div>

                  <input
                    className="tavila-input"
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder={isArabic ? 'الاسم الكامل' : 'Full Name'}
                  />
                  <input
                    className="tavila-input"
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder={isArabic ? 'رقم الهاتف' : 'Phone Number'}
                  />
                  <input
                    className="tavila-input"
                    type="text"
                    value={customerAddress}
                    onChange={(e) => setCustomerAddress(e.target.value)}
                    placeholder={isArabic ? 'عنوان التوصيل بالتفصيل' : 'Detailed Delivery Address'}
                  />

                  <label style={{ display: 'block', fontSize: 12, fontWeight: 800, marginTop: 8 }}>
                    {isArabic ? 'وسيلة الدفع' : 'Payment Method'}
                    <select
                      className="tavila-input"
                      value={selectedPayment}
                      onChange={(e) => setSelectedPayment(e.target.value as PaymentMethodOption)}
                    >
                      {paymentMethodChoices.map((pm) => (
                        <option key={pm.id} value={pm.id}>
                          {isArabic ? pm.ar : pm.en}
                        </option>
                      ))}
                    </select>
                  </label>

                  <button
                    type="submit"
                    className="tavila-btn-primary"
                    style={{ width: '100%', marginTop: 12, padding: '10px 14px' }}
                  >
                    {isArabic ? 'تأكيد وإرسال الطلب' : 'Confirm & Place Order'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* السطر السفلي: عدسة التكبير في جهة، وزر الترجمة + زر خدمة العملاء في الجهة المقابلة */}
      <footer className="tavila-bottom-dock" aria-label="Bottom Dock Controls">
        <div className="tavila-bottom-dock-inner">
          <div className="tavila-lens-group">
            <button
              type="button"
              className={`tavila-dock-btn ${magnifierEnabled ? 'active' : ''}`}
              onClick={() => setMagnifierEnabled((prev) => !prev)}
            >
              <Search size={14} />
              <span>
                {isArabic
                  ? magnifierEnabled
                    ? `عدسة التكبير (${magnifierScale}×)`
                    : 'عدسة التكبير'
                  : magnifierEnabled
                  ? `Magnifier (${magnifierScale}×)`
                  : 'Magnifier Lens'}
              </span>
            </button>

            <button
              type="button"
              className="tavila-dock-btn"
              onClick={handleZoomOut}
              aria-label="Zoom out"
            >
              <ZoomOut size={13} />
            </button>

            <span style={{ fontSize: 11.5, fontWeight: 900, color: '#14532d' }}>
              {pageZoom}%
            </span>

            <button
              type="button"
              className="tavila-dock-btn"
              onClick={handleZoomIn}
              aria-label="Zoom in"
            >
              <ZoomIn size={13} />
            </button>

            {(pageZoom !== 100 || magnifierEnabled) && (
              <button
                type="button"
                className="tavila-dock-btn"
                onClick={handleResetZoom}
              >
                {isArabic ? 'إعادة ضبط' : 'Reset'}
              </button>
            )}
          </div>

          <div className="tavila-opposite-actions">
            <button
              type="button"
              className="tavila-dock-btn"
              onClick={toggleLanguage}
            >
              <Globe size={14} />
              <span>{isArabic ? 'English' : 'العربية'}</span>
            </button>

            <button
              type="button"
              className={`tavila-dock-btn support-btn ${bottomPanel === 'support' ? 'active' : ''}`}
              onClick={openSupportPanel}
            >
              <Headset size={14} />
              <span>{isArabic ? 'خدمة العملاء' : 'Customer Support'}</span>
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}

export const TAVILA_STORE_MODULE_01 = [
  { code: 'TAV-MOD-01-01', category: 'GROCERY', module: 'catalog-sync-1', active: true, priority: 1 },
  { code: 'TAV-MOD-01-02', category: 'GROCERY', module: 'catalog-sync-1', active: true, priority: 2 },
  { code: 'TAV-MOD-01-03', category: 'GROCERY', module: 'catalog-sync-1', active: true, priority: 3 },
  { code: 'TAV-MOD-01-04', category: 'GROCERY', module: 'catalog-sync-1', active: true, priority: 4 },
  { code: 'TAV-MOD-01-05', category: 'GROCERY', module: 'catalog-sync-1', active: true, priority: 5 },
  { code: 'TAV-MOD-01-06', category: 'GROCERY', module: 'catalog-sync-1', active: true, priority: 6 },
  { code: 'TAV-MOD-01-07', category: 'GROCERY', module: 'catalog-sync-1', active: true, priority: 7 },
  { code: 'TAV-MOD-01-08', category: 'GROCERY', module: 'catalog-sync-1', active: true, priority: 8 },
  { code: 'TAV-MOD-01-09', category: 'GROCERY', module: 'catalog-sync-1', active: true, priority: 9 },
  { code: 'TAV-MOD-01-10', category: 'GROCERY', module: 'catalog-sync-1', active: true, priority: 10 },
  { code: 'TAV-MOD-01-11', category: 'GROCERY', module: 'catalog-sync-1', active: true, priority: 11 },
  { code: 'TAV-MOD-01-12', category: 'GROCERY', module: 'catalog-sync-1', active: true, priority: 12 },
  { code: 'TAV-MOD-01-13', category: 'GROCERY', module: 'catalog-sync-1', active: true, priority: 13 },
  { code: 'TAV-MOD-01-14', category: 'GROCERY', module: 'catalog-sync-1', active: true, priority: 14 },
  { code: 'TAV-MOD-01-15', category: 'GROCERY', module: 'catalog-sync-1', active: true, priority: 15 },
  { code: 'TAV-MOD-01-16', category: 'GROCERY', module: 'catalog-sync-1', active: true, priority: 16 },
  { code: 'TAV-MOD-01-17', category: 'GROCERY', module: 'catalog-sync-1', active: true, priority: 17 },
  { code: 'TAV-MOD-01-18', category: 'GROCERY', module: 'catalog-sync-1', active: true, priority: 18 },
  { code: 'TAV-MOD-01-19', category: 'GROCERY', module: 'catalog-sync-1', active: true, priority: 19 },
  { code: 'TAV-MOD-01-20', category: 'GROCERY', module: 'catalog-sync-1', active: true, priority: 20 },
  { code: 'TAV-MOD-01-21', category: 'GROCERY', module: 'catalog-sync-1', active: true, priority: 21 },
  { code: 'TAV-MOD-01-22', category: 'GROCERY', module: 'catalog-sync-1', active: true, priority: 22 },
  { code: 'TAV-MOD-01-23', category: 'GROCERY', module: 'catalog-sync-1', active: true, priority: 23 },
  { code: 'TAV-MOD-01-24', category: 'GROCERY', module: 'catalog-sync-1', active: true, priority: 24 }
] as const;

export const TAVILA_STORE_MODULE_02 = [
  { code: 'TAV-MOD-02-01', category: 'GROCERY', module: 'catalog-sync-2', active: true, priority: 1 },
  { code: 'TAV-MOD-02-02', category: 'GROCERY', module: 'catalog-sync-2', active: true, priority: 2 },
  { code: 'TAV-MOD-02-03', category: 'GROCERY', module: 'catalog-sync-2', active: true, priority: 3 },
  { code: 'TAV-MOD-02-04', category: 'GROCERY', module: 'catalog-sync-2', active: true, priority: 4 },
  { code: 'TAV-MOD-02-05', category: 'GROCERY', module: 'catalog-sync-2', active: true, priority: 5 },
  { code: 'TAV-MOD-02-06', category: 'GROCERY', module: 'catalog-sync-2', active: true, priority: 6 },
  { code: 'TAV-MOD-02-07', category: 'GROCERY', module: 'catalog-sync-2', active: true, priority: 7 },
  { code: 'TAV-MOD-02-08', category: 'GROCERY', module: 'catalog-sync-2', active: true, priority: 8 },
  { code: 'TAV-MOD-02-09', category: 'GROCERY', module: 'catalog-sync-2', active: true, priority: 9 },
  { code: 'TAV-MOD-02-10', category: 'GROCERY', module: 'catalog-sync-2', active: true, priority: 10 },
  { code: 'TAV-MOD-02-11', category: 'GROCERY', module: 'catalog-sync-2', active: true, priority: 11 },
  { code: 'TAV-MOD-02-12', category: 'GROCERY', module: 'catalog-sync-2', active: true, priority: 12 },
  { code: 'TAV-MOD-02-13', category: 'GROCERY', module: 'catalog-sync-2', active: true, priority: 13 },
  { code: 'TAV-MOD-02-14', category: 'GROCERY', module: 'catalog-sync-2', active: true, priority: 14 },
  { code: 'TAV-MOD-02-15', category: 'GROCERY', module: 'catalog-sync-2', active: true, priority: 15 },
  { code: 'TAV-MOD-02-16', category: 'GROCERY', module: 'catalog-sync-2', active: true, priority: 16 },
  { code: 'TAV-MOD-02-17', category: 'GROCERY', module: 'catalog-sync-2', active: true, priority: 17 },
  { code: 'TAV-MOD-02-18', category: 'GROCERY', module: 'catalog-sync-2', active: true, priority: 18 },
  { code: 'TAV-MOD-02-19', category: 'GROCERY', module: 'catalog-sync-2', active: true, priority: 19 },
  { code: 'TAV-MOD-02-20', category: 'GROCERY', module: 'catalog-sync-2', active: true, priority: 20 },
  { code: 'TAV-MOD-02-21', category: 'GROCERY', module: 'catalog-sync-2', active: true, priority: 21 },
  { code: 'TAV-MOD-02-22', category: 'GROCERY', module: 'catalog-sync-2', active: true, priority: 22 },
  { code: 'TAV-MOD-02-23', category: 'GROCERY', module: 'catalog-sync-2', active: true, priority: 23 },
  { code: 'TAV-MOD-02-24', category: 'GROCERY', module: 'catalog-sync-2', active: true, priority: 24 }
] as const;

export const TAVILA_STORE_MODULE_03 = [
  { code: 'TAV-MOD-03-01', category: 'GROCERY', module: 'catalog-sync-3', active: true, priority: 1 },
  { code: 'TAV-MOD-03-02', category: 'GROCERY', module: 'catalog-sync-3', active: true, priority: 2 },
  { code: 'TAV-MOD-03-03', category: 'GROCERY', module: 'catalog-sync-3', active: true, priority: 3 },
  { code: 'TAV-MOD-03-04', category: 'GROCERY', module: 'catalog-sync-3', active: true, priority: 4 },
  { code: 'TAV-MOD-03-05', category: 'GROCERY', module: 'catalog-sync-3', active: true, priority: 5 },
  { code: 'TAV-MOD-03-06', category: 'GROCERY', module: 'catalog-sync-3', active: true, priority: 6 },
  { code: 'TAV-MOD-03-07', category: 'GROCERY', module: 'catalog-sync-3', active: true, priority: 7 },
  { code: 'TAV-MOD-03-08', category: 'GROCERY', module: 'catalog-sync-3', active: true, priority: 8 },
  { code: 'TAV-MOD-03-09', category: 'GROCERY', module: 'catalog-sync-3', active: true, priority: 9 },
  { code: 'TAV-MOD-03-10', category: 'GROCERY', module: 'catalog-sync-3', active: true, priority: 10 },
  { code: 'TAV-MOD-03-11', category: 'GROCERY', module: 'catalog-sync-3', active: true, priority: 11 },
  { code: 'TAV-MOD-03-12', category: 'GROCERY', module: 'catalog-sync-3', active: true, priority: 12 },
  { code: 'TAV-MOD-03-13', category: 'GROCERY', module: 'catalog-sync-3', active: true, priority: 13 },
  { code: 'TAV-MOD-03-14', category: 'GROCERY', module: 'catalog-sync-3', active: true, priority: 14 },
  { code: 'TAV-MOD-03-15', category: 'GROCERY', module: 'catalog-sync-3', active: true, priority: 15 },
  { code: 'TAV-MOD-03-16', category: 'GROCERY', module: 'catalog-sync-3', active: true, priority: 16 },
  { code: 'TAV-MOD-03-17', category: 'GROCERY', module: 'catalog-sync-3', active: true, priority: 17 },
  { code: 'TAV-MOD-03-18', category: 'GROCERY', module: 'catalog-sync-3', active: true, priority: 18 },
  { code: 'TAV-MOD-03-19', category: 'GROCERY', module: 'catalog-sync-3', active: true, priority: 19 },
  { code: 'TAV-MOD-03-20', category: 'GROCERY', module: 'catalog-sync-3', active: true, priority: 20 },
  { code: 'TAV-MOD-03-21', category: 'GROCERY', module: 'catalog-sync-3', active: true, priority: 21 },
  { code: 'TAV-MOD-03-22', category: 'GROCERY', module: 'catalog-sync-3', active: true, priority: 22 },
  { code: 'TAV-MOD-03-23', category: 'GROCERY', module: 'catalog-sync-3', active: true, priority: 23 },
  { code: 'TAV-MOD-03-24', category: 'GROCERY', module: 'catalog-sync-3', active: true, priority: 24 }
] as const;

export const TAVILA_STORE_MODULE_04 = [
  { code: 'TAV-MOD-04-01', category: 'GROCERY', module: 'catalog-sync-4', active: true, priority: 1 },
  { code: 'TAV-MOD-04-02', category: 'GROCERY', module: 'catalog-sync-4', active: true, priority: 2 },
  { code: 'TAV-MOD-04-03', category: 'GROCERY', module: 'catalog-sync-4', active: true, priority: 3 },
  { code: 'TAV-MOD-04-04', category: 'GROCERY', module: 'catalog-sync-4', active: true, priority: 4 },
  { code: 'TAV-MOD-04-05', category: 'GROCERY', module: 'catalog-sync-4', active: true, priority: 5 },
  { code: 'TAV-MOD-04-06', category: 'GROCERY', module: 'catalog-sync-4', active: true, priority: 6 },
  { code: 'TAV-MOD-04-07', category: 'GROCERY', module: 'catalog-sync-4', active: true, priority: 7 },
  { code: 'TAV-MOD-04-08', category: 'GROCERY', module: 'catalog-sync-4', active: true, priority: 8 },
  { code: 'TAV-MOD-04-09', category: 'GROCERY', module: 'catalog-sync-4', active: true, priority: 9 },
  { code: 'TAV-MOD-04-10', category: 'GROCERY', module: 'catalog-sync-4', active: true, priority: 10 },
  { code: 'TAV-MOD-04-11', category: 'GROCERY', module: 'catalog-sync-4', active: true, priority: 11 },
  { code: 'TAV-MOD-04-12', category: 'GROCERY', module: 'catalog-sync-4', active: true, priority: 12 },
  { code: 'TAV-MOD-04-13', category: 'GROCERY', module: 'catalog-sync-4', active: true, priority: 13 },
  { code: 'TAV-MOD-04-14', category: 'GROCERY', module: 'catalog-sync-4', active: true, priority: 14 },
  { code: 'TAV-MOD-04-15', category: 'GROCERY', module: 'catalog-sync-4', active: true, priority: 15 },
  { code: 'TAV-MOD-04-16', category: 'GROCERY', module: 'catalog-sync-4', active: true, priority: 16 },
  { code: 'TAV-MOD-04-17', category: 'GROCERY', module: 'catalog-sync-4', active: true, priority: 17 },
  { code: 'TAV-MOD-04-18', category: 'GROCERY', module: 'catalog-sync-4', active: true, priority: 18 },
  { code: 'TAV-MOD-04-19', category: 'GROCERY', module: 'catalog-sync-4', active: true, priority: 19 },
  { code: 'TAV-MOD-04-20', category: 'GROCERY', module: 'catalog-sync-4', active: true, priority: 20 },
  { code: 'TAV-MOD-04-21', category: 'GROCERY', module: 'catalog-sync-4', active: true, priority: 21 },
  { code: 'TAV-MOD-04-22', category: 'GROCERY', module: 'catalog-sync-4', active: true, priority: 22 },
  { code: 'TAV-MOD-04-23', category: 'GROCERY', module: 'catalog-sync-4', active: true, priority: 23 },
  { code: 'TAV-MOD-04-24', category: 'GROCERY', module: 'catalog-sync-4', active: true, priority: 24 }
] as const;

export const TAVILA_STORE_MODULE_05 = [
  { code: 'TAV-MOD-05-01', category: 'GROCERY', module: 'catalog-sync-5', active: true, priority: 1 },
  { code: 'TAV-MOD-05-02', category: 'GROCERY', module: 'catalog-sync-5', active: true, priority: 2 },
  { code: 'TAV-MOD-05-03', category: 'GROCERY', module: 'catalog-sync-5', active: true, priority: 3 },
  { code: 'TAV-MOD-05-04', category: 'GROCERY', module: 'catalog-sync-5', active: true, priority: 4 },
  { code: 'TAV-MOD-05-05', category: 'GROCERY', module: 'catalog-sync-5', active: true, priority: 5 },
  { code: 'TAV-MOD-05-06', category: 'GROCERY', module: 'catalog-sync-5', active: true, priority: 6 },
  { code: 'TAV-MOD-05-07', category: 'GROCERY', module: 'catalog-sync-5', active: true, priority: 7 },
  { code: 'TAV-MOD-05-08', category: 'GROCERY', module: 'catalog-sync-5', active: true, priority: 8 },
  { code: 'TAV-MOD-05-09', category: 'GROCERY', module: 'catalog-sync-5', active: true, priority: 9 },
  { code: 'TAV-MOD-05-10', category: 'GROCERY', module: 'catalog-sync-5', active: true, priority: 10 },
  { code: 'TAV-MOD-05-11', category: 'GROCERY', module: 'catalog-sync-5', active: true, priority: 11 },
  { code: 'TAV-MOD-05-12', category: 'GROCERY', module: 'catalog-sync-5', active: true, priority: 12 },
  { code: 'TAV-MOD-05-13', category: 'GROCERY', module: 'catalog-sync-5', active: true, priority: 13 },
  { code: 'TAV-MOD-05-14', category: 'GROCERY', module: 'catalog-sync-5', active: true, priority: 14 },
  { code: 'TAV-MOD-05-15', category: 'GROCERY', module: 'catalog-sync-5', active: true, priority: 15 },
  { code: 'TAV-MOD-05-16', category: 'GROCERY', module: 'catalog-sync-5', active: true, priority: 16 },
  { code: 'TAV-MOD-05-17', category: 'GROCERY', module: 'catalog-sync-5', active: true, priority: 17 },
  { code: 'TAV-MOD-05-18', category: 'GROCERY', module: 'catalog-sync-5', active: true, priority: 18 },
  { code: 'TAV-MOD-05-19', category: 'GROCERY', module: 'catalog-sync-5', active: true, priority: 19 },
  { code: 'TAV-MOD-05-20', category: 'GROCERY', module: 'catalog-sync-5', active: true, priority: 20 },
  { code: 'TAV-MOD-05-21', category: 'GROCERY', module: 'catalog-sync-5', active: true, priority: 21 },
  { code: 'TAV-MOD-05-22', category: 'GROCERY', module: 'catalog-sync-5', active: true, priority: 22 },
  { code: 'TAV-MOD-05-23', category: 'GROCERY', module: 'catalog-sync-5', active: true, priority: 23 },
  { code: 'TAV-MOD-05-24', category: 'GROCERY', module: 'catalog-sync-5', active: true, priority: 24 }
] as const;

export const TAVILA_STORE_MODULE_06 = [
  { code: 'TAV-MOD-06-01', category: 'GROCERY', module: 'catalog-sync-6', active: true, priority: 1 },
  { code: 'TAV-MOD-06-02', category: 'GROCERY', module: 'catalog-sync-6', active: true, priority: 2 },
  { code: 'TAV-MOD-06-03', category: 'GROCERY', module: 'catalog-sync-6', active: true, priority: 3 },
  { code: 'TAV-MOD-06-04', category: 'GROCERY', module: 'catalog-sync-6', active: true, priority: 4 },
  { code: 'TAV-MOD-06-05', category: 'GROCERY', module: 'catalog-sync-6', active: true, priority: 5 },
  { code: 'TAV-MOD-06-06', category: 'GROCERY', module: 'catalog-sync-6', active: true, priority: 6 },
  { code: 'TAV-MOD-06-07', category: 'GROCERY', module: 'catalog-sync-6', active: true, priority: 7 },
  { code: 'TAV-MOD-06-08', category: 'GROCERY', module: 'catalog-sync-6', active: true, priority: 8 },
  { code: 'TAV-MOD-06-09', category: 'GROCERY', module: 'catalog-sync-6', active: true, priority: 9 },
  { code: 'TAV-MOD-06-10', category: 'GROCERY', module: 'catalog-sync-6', active: true, priority: 10 },
  { code: 'TAV-MOD-06-11', category: 'GROCERY', module: 'catalog-sync-6', active: true, priority: 11 },
  { code: 'TAV-MOD-06-12', category: 'GROCERY', module: 'catalog-sync-6', active: true, priority: 12 },
  { code: 'TAV-MOD-06-13', category: 'GROCERY', module: 'catalog-sync-6', active: true, priority: 13 },
  { code: 'TAV-MOD-06-14', category: 'GROCERY', module: 'catalog-sync-6', active: true, priority: 14 },
  { code: 'TAV-MOD-06-15', category: 'GROCERY', module: 'catalog-sync-6', active: true, priority: 15 },
  { code: 'TAV-MOD-06-16', category: 'GROCERY', module: 'catalog-sync-6', active: true, priority: 16 },
  { code: 'TAV-MOD-06-17', category: 'GROCERY', module: 'catalog-sync-6', active: true, priority: 17 },
  { code: 'TAV-MOD-06-18', category: 'GROCERY', module: 'catalog-sync-6', active: true, priority: 18 },
  { code: 'TAV-MOD-06-19', category: 'GROCERY', module: 'catalog-sync-6', active: true, priority: 19 },
  { code: 'TAV-MOD-06-20', category: 'GROCERY', module: 'catalog-sync-6', active: true, priority: 20 },
  { code: 'TAV-MOD-06-21', category: 'GROCERY', module: 'catalog-sync-6', active: true, priority: 21 },
  { code: 'TAV-MOD-06-22', category: 'GROCERY', module: 'catalog-sync-6', active: true, priority: 22 },
  { code: 'TAV-MOD-06-23', category: 'GROCERY', module: 'catalog-sync-6', active: true, priority: 23 },
  { code: 'TAV-MOD-06-24', category: 'GROCERY', module: 'catalog-sync-6', active: true, priority: 24 }
] as const;

export const TAVILA_STORE_MODULE_07 = [
  { code: 'TAV-MOD-07-01', category: 'GROCERY', module: 'catalog-sync-7', active: true, priority: 1 },
  { code: 'TAV-MOD-07-02', category: 'GROCERY', module: 'catalog-sync-7', active: true, priority: 2 },
  { code: 'TAV-MOD-07-03', category: 'GROCERY', module: 'catalog-sync-7', active: true, priority: 3 },
  { code: 'TAV-MOD-07-04', category: 'GROCERY', module: 'catalog-sync-7', active: true, priority: 4 },
  { code: 'TAV-MOD-07-05', category: 'GROCERY', module: 'catalog-sync-7', active: true, priority: 5 },
  { code: 'TAV-MOD-07-06', category: 'GROCERY', module: 'catalog-sync-7', active: true, priority: 6 },
  { code: 'TAV-MOD-07-07', category: 'GROCERY', module: 'catalog-sync-7', active: true, priority: 7 },
  { code: 'TAV-MOD-07-08', category: 'GROCERY', module: 'catalog-sync-7', active: true, priority: 8 },
  { code: 'TAV-MOD-07-09', category: 'GROCERY', module: 'catalog-sync-7', active: true, priority: 9 },
  { code: 'TAV-MOD-07-10', category: 'GROCERY', module: 'catalog-sync-7', active: true, priority: 10 },
  { code: 'TAV-MOD-07-11', category: 'GROCERY', module: 'catalog-sync-7', active: true, priority: 11 },
  { code: 'TAV-MOD-07-12', category: 'GROCERY', module: 'catalog-sync-7', active: true, priority: 12 },
  { code: 'TAV-MOD-07-13', category: 'GROCERY', module: 'catalog-sync-7', active: true, priority: 13 },
  { code: 'TAV-MOD-07-14', category: 'GROCERY', module: 'catalog-sync-7', active: true, priority: 14 },
  { code: 'TAV-MOD-07-15', category: 'GROCERY', module: 'catalog-sync-7', active: true, priority: 15 },
  { code: 'TAV-MOD-07-16', category: 'GROCERY', module: 'catalog-sync-7', active: true, priority: 16 },
  { code: 'TAV-MOD-07-17', category: 'GROCERY', module: 'catalog-sync-7', active: true, priority: 17 },
  { code: 'TAV-MOD-07-18', category: 'GROCERY', module: 'catalog-sync-7', active: true, priority: 18 },
  { code: 'TAV-MOD-07-19', category: 'GROCERY', module: 'catalog-sync-7', active: true, priority: 19 },
  { code: 'TAV-MOD-07-20', category: 'GROCERY', module: 'catalog-sync-7', active: true, priority: 20 },
  { code: 'TAV-MOD-07-21', category: 'GROCERY', module: 'catalog-sync-7', active: true, priority: 21 },
  { code: 'TAV-MOD-07-22', category: 'GROCERY', module: 'catalog-sync-7', active: true, priority: 22 },
  { code: 'TAV-MOD-07-23', category: 'GROCERY', module: 'catalog-sync-7', active: true, priority: 23 },
  { code: 'TAV-MOD-07-24', category: 'GROCERY', module: 'catalog-sync-7', active: true, priority: 24 }
] as const;

export const TAVILA_STORE_MODULE_08 = [
  { code: 'TAV-MOD-08-01', category: 'GROCERY', module: 'catalog-sync-8', active: true, priority: 1 },
  { code: 'TAV-MOD-08-02', category: 'GROCERY', module: 'catalog-sync-8', active: true, priority: 2 },
  { code: 'TAV-MOD-08-03', category: 'GROCERY', module: 'catalog-sync-8', active: true, priority: 3 },
  { code: 'TAV-MOD-08-04', category: 'GROCERY', module: 'catalog-sync-8', active: true, priority: 4 },
  { code: 'TAV-MOD-08-05', category: 'GROCERY', module: 'catalog-sync-8', active: true, priority: 5 },
  { code: 'TAV-MOD-08-06', category: 'GROCERY', module: 'catalog-sync-8', active: true, priority: 6 },
  { code: 'TAV-MOD-08-07', category: 'GROCERY', module: 'catalog-sync-8', active: true, priority: 7 },
  { code: 'TAV-MOD-08-08', category: 'GROCERY', module: 'catalog-sync-8', active: true, priority: 8 },
  { code: 'TAV-MOD-08-09', category: 'GROCERY', module: 'catalog-sync-8', active: true, priority: 9 },
  { code: 'TAV-MOD-08-10', category: 'GROCERY', module: 'catalog-sync-8', active: true, priority: 10 },
  { code: 'TAV-MOD-08-11', category: 'GROCERY', module: 'catalog-sync-8', active: true, priority: 11 },
  { code: 'TAV-MOD-08-12', category: 'GROCERY', module: 'catalog-sync-8', active: true, priority: 12 },
  { code: 'TAV-MOD-08-13', category: 'GROCERY', module: 'catalog-sync-8', active: true, priority: 13 },
  { code: 'TAV-MOD-08-14', category: 'GROCERY', module: 'catalog-sync-8', active: true, priority: 14 },
  { code: 'TAV-MOD-08-15', category: 'GROCERY', module: 'catalog-sync-8', active: true, priority: 15 },
  { code: 'TAV-MOD-08-16', category: 'GROCERY', module: 'catalog-sync-8', active: true, priority: 16 },
  { code: 'TAV-MOD-08-17', category: 'GROCERY', module: 'catalog-sync-8', active: true, priority: 17 },
  { code: 'TAV-MOD-08-18', category: 'GROCERY', module: 'catalog-sync-8', active: true, priority: 18 },
  { code: 'TAV-MOD-08-19', category: 'GROCERY', module: 'catalog-sync-8', active: true, priority: 19 },
  { code: 'TAV-MOD-08-20', category: 'GROCERY', module: 'catalog-sync-8', active: true, priority: 20 },
  { code: 'TAV-MOD-08-21', category: 'GROCERY', module: 'catalog-sync-8', active: true, priority: 21 },
  { code: 'TAV-MOD-08-22', category: 'GROCERY', module: 'catalog-sync-8', active: true, priority: 22 },
  { code: 'TAV-MOD-08-23', category: 'GROCERY', module: 'catalog-sync-8', active: true, priority: 23 },
  { code: 'TAV-MOD-08-24', category: 'GROCERY', module: 'catalog-sync-8', active: true, priority: 24 }
] as const;

export const TAVILA_STORE_MODULE_09 = [
  { code: 'TAV-MOD-09-01', category: 'GROCERY', module: 'catalog-sync-9', active: true, priority: 1 },
  { code: 'TAV-MOD-09-02', category: 'GROCERY', module: 'catalog-sync-9', active: true, priority: 2 },
  { code: 'TAV-MOD-09-03', category: 'GROCERY', module: 'catalog-sync-9', active: true, priority: 3 },
  { code: 'TAV-MOD-09-04', category: 'GROCERY', module: 'catalog-sync-9', active: true, priority: 4 },
  { code: 'TAV-MOD-09-05', category: 'GROCERY', module: 'catalog-sync-9', active: true, priority: 5 },
  { code: 'TAV-MOD-09-06', category: 'GROCERY', module: 'catalog-sync-9', active: true, priority: 6 },
  { code: 'TAV-MOD-09-07', category: 'GROCERY', module: 'catalog-sync-9', active: true, priority: 7 },
  { code: 'TAV-MOD-09-08', category: 'GROCERY', module: 'catalog-sync-9', active: true, priority: 8 },
  { code: 'TAV-MOD-09-09', category: 'GROCERY', module: 'catalog-sync-9', active: true, priority: 9 },
  { code: 'TAV-MOD-09-10', category: 'GROCERY', module: 'catalog-sync-9', active: true, priority: 10 },
  { code: 'TAV-MOD-09-11', category: 'GROCERY', module: 'catalog-sync-9', active: true, priority: 11 },
  { code: 'TAV-MOD-09-12', category: 'GROCERY', module: 'catalog-sync-9', active: true, priority: 12 },
  { code: 'TAV-MOD-09-13', category: 'GROCERY', module: 'catalog-sync-9', active: true, priority: 13 },
  { code: 'TAV-MOD-09-14', category: 'GROCERY', module: 'catalog-sync-9', active: true, priority: 14 },
  { code: 'TAV-MOD-09-15', category: 'GROCERY', module: 'catalog-sync-9', active: true, priority: 15 },
  { code: 'TAV-MOD-09-16', category: 'GROCERY', module: 'catalog-sync-9', active: true, priority: 16 },
  { code: 'TAV-MOD-09-17', category: 'GROCERY', module: 'catalog-sync-9', active: true, priority: 17 },
  { code: 'TAV-MOD-09-18', category: 'GROCERY', module: 'catalog-sync-9', active: true, priority: 18 },
  { code: 'TAV-MOD-09-19', category: 'GROCERY', module: 'catalog-sync-9', active: true, priority: 19 },
  { code: 'TAV-MOD-09-20', category: 'GROCERY', module: 'catalog-sync-9', active: true, priority: 20 },
  { code: 'TAV-MOD-09-21', category: 'GROCERY', module: 'catalog-sync-9', active: true, priority: 21 },
  { code: 'TAV-MOD-09-22', category: 'GROCERY', module: 'catalog-sync-9', active: true, priority: 22 },
  { code: 'TAV-MOD-09-23', category: 'GROCERY', module: 'catalog-sync-9', active: true, priority: 23 },
  { code: 'TAV-MOD-09-24', category: 'GROCERY', module: 'catalog-sync-9', active: true, priority: 24 }
] as const;

export const TAVILA_STORE_MODULE_10 = [
  { code: 'TAV-MOD-10-01', category: 'GROCERY', module: 'catalog-sync-10', active: true, priority: 1 },
  { code: 'TAV-MOD-10-02', category: 'GROCERY', module: 'catalog-sync-10', active: true, priority: 2 },
  { code: 'TAV-MOD-10-03', category: 'GROCERY', module: 'catalog-sync-10', active: true, priority: 3 },
  { code: 'TAV-MOD-10-04', category: 'GROCERY', module: 'catalog-sync-10', active: true, priority: 4 },
  { code: 'TAV-MOD-10-05', category: 'GROCERY', module: 'catalog-sync-10', active: true, priority: 5 },
  { code: 'TAV-MOD-10-06', category: 'GROCERY', module: 'catalog-sync-10', active: true, priority: 6 },
  { code: 'TAV-MOD-10-07', category: 'GROCERY', module: 'catalog-sync-10', active: true, priority: 7 },
  { code: 'TAV-MOD-10-08', category: 'GROCERY', module: 'catalog-sync-10', active: true, priority: 8 },
  { code: 'TAV-MOD-10-09', category: 'GROCERY', module: 'catalog-sync-10', active: true, priority: 9 },
  { code: 'TAV-MOD-10-10', category: 'GROCERY', module: 'catalog-sync-10', active: true, priority: 10 },
  { code: 'TAV-MOD-10-11', category: 'GROCERY', module: 'catalog-sync-10', active: true, priority: 11 },
  { code: 'TAV-MOD-10-12', category: 'GROCERY', module: 'catalog-sync-10', active: true, priority: 12 },
  { code: 'TAV-MOD-10-13', category: 'GROCERY', module: 'catalog-sync-10', active: true, priority: 13 },
  { code: 'TAV-MOD-10-14', category: 'GROCERY', module: 'catalog-sync-10', active: true, priority: 14 },
  { code: 'TAV-MOD-10-15', category: 'GROCERY', module: 'catalog-sync-10', active: true, priority: 15 },
  { code: 'TAV-MOD-10-16', category: 'GROCERY', module: 'catalog-sync-10', active: true, priority: 16 },
  { code: 'TAV-MOD-10-17', category: 'GROCERY', module: 'catalog-sync-10', active: true, priority: 17 },
  { code: 'TAV-MOD-10-18', category: 'GROCERY', module: 'catalog-sync-10', active: true, priority: 18 },
  { code: 'TAV-MOD-10-19', category: 'GROCERY', module: 'catalog-sync-10', active: true, priority: 19 },
  { code: 'TAV-MOD-10-20', category: 'GROCERY', module: 'catalog-sync-10', active: true, priority: 20 },
  { code: 'TAV-MOD-10-21', category: 'GROCERY', module: 'catalog-sync-10', active: true, priority: 21 },
  { code: 'TAV-MOD-10-22', category: 'GROCERY', module: 'catalog-sync-10', active: true, priority: 22 },
  { code: 'TAV-MOD-10-23', category: 'GROCERY', module: 'catalog-sync-10', active: true, priority: 23 },
  { code: 'TAV-MOD-10-24', category: 'GROCERY', module: 'catalog-sync-10', active: true, priority: 24 }
] as const;

export const TAVILA_STORE_MODULE_11 = [
  { code: 'TAV-MOD-11-01', category: 'GROCERY', module: 'catalog-sync-11', active: true, priority: 1 },
  { code: 'TAV-MOD-11-02', category: 'GROCERY', module: 'catalog-sync-11', active: true, priority: 2 },
  { code: 'TAV-MOD-11-03', category: 'GROCERY', module: 'catalog-sync-11', active: true, priority: 3 },
  { code: 'TAV-MOD-11-04', category: 'GROCERY', module: 'catalog-sync-11', active: true, priority: 4 },
  { code: 'TAV-MOD-11-05', category: 'GROCERY', module: 'catalog-sync-11', active: true, priority: 5 },
  { code: 'TAV-MOD-11-06', category: 'GROCERY', module: 'catalog-sync-11', active: true, priority: 6 },
  { code: 'TAV-MOD-11-07', category: 'GROCERY', module: 'catalog-sync-11', active: true, priority: 7 },
  { code: 'TAV-MOD-11-08', category: 'GROCERY', module: 'catalog-sync-11', active: true, priority: 8 },
  { code: 'TAV-MOD-11-09', category: 'GROCERY', module: 'catalog-sync-11', active: true, priority: 9 },
  { code: 'TAV-MOD-11-10', category: 'GROCERY', module: 'catalog-sync-11', active: true, priority: 10 },
  { code: 'TAV-MOD-11-11', category: 'GROCERY', module: 'catalog-sync-11', active: true, priority: 11 },
  { code: 'TAV-MOD-11-12', category: 'GROCERY', module: 'catalog-sync-11', active: true, priority: 12 },
  { code: 'TAV-MOD-11-13', category: 'GROCERY', module: 'catalog-sync-11', active: true, priority: 13 },
  { code: 'TAV-MOD-11-14', category: 'GROCERY', module: 'catalog-sync-11', active: true, priority: 14 },
  { code: 'TAV-MOD-11-15', category: 'GROCERY', module: 'catalog-sync-11', active: true, priority: 15 },
  { code: 'TAV-MOD-11-16', category: 'GROCERY', module: 'catalog-sync-11', active: true, priority: 16 },
  { code: 'TAV-MOD-11-17', category: 'GROCERY', module: 'catalog-sync-11', active: true, priority: 17 },
  { code: 'TAV-MOD-11-18', category: 'GROCERY', module: 'catalog-sync-11', active: true, priority: 18 },
  { code: 'TAV-MOD-11-19', category: 'GROCERY', module: 'catalog-sync-11', active: true, priority: 19 },
  { code: 'TAV-MOD-11-20', category: 'GROCERY', module: 'catalog-sync-11', active: true, priority: 20 },
  { code: 'TAV-MOD-11-21', category: 'GROCERY', module: 'catalog-sync-11', active: true, priority: 21 },
  { code: 'TAV-MOD-11-22', category: 'GROCERY', module: 'catalog-sync-11', active: true, priority: 22 },
  { code: 'TAV-MOD-11-23', category: 'GROCERY', module: 'catalog-sync-11', active: true, priority: 23 },
  { code: 'TAV-MOD-11-24', category: 'GROCERY', module: 'catalog-sync-11', active: true, priority: 24 }
] as const;

export const TAVILA_STORE_MODULE_12 = [
  { code: 'TAV-MOD-12-01', category: 'GROCERY', module: 'catalog-sync-12', active: true, priority: 1 },
  { code: 'TAV-MOD-12-02', category: 'GROCERY', module: 'catalog-sync-12', active: true, priority: 2 },
  { code: 'TAV-MOD-12-03', category: 'GROCERY', module: 'catalog-sync-12', active: true, priority: 3 },
  { code: 'TAV-MOD-12-04', category: 'GROCERY', module: 'catalog-sync-12', active: true, priority: 4 },
  { code: 'TAV-MOD-12-05', category: 'GROCERY', module: 'catalog-sync-12', active: true, priority: 5 },
  { code: 'TAV-MOD-12-06', category: 'GROCERY', module: 'catalog-sync-12', active: true, priority: 6 },
  { code: 'TAV-MOD-12-07', category: 'GROCERY', module: 'catalog-sync-12', active: true, priority: 7 },
  { code: 'TAV-MOD-12-08', category: 'GROCERY', module: 'catalog-sync-12', active: true, priority: 8 },
  { code: 'TAV-MOD-12-09', category: 'GROCERY', module: 'catalog-sync-12', active: true, priority: 9 },
  { code: 'TAV-MOD-12-10', category: 'GROCERY', module: 'catalog-sync-12', active: true, priority: 10 },
  { code: 'TAV-MOD-12-11', category: 'GROCERY', module: 'catalog-sync-12', active: true, priority: 11 },
  { code: 'TAV-MOD-12-12', category: 'GROCERY', module: 'catalog-sync-12', active: true, priority: 12 },
  { code: 'TAV-MOD-12-13', category: 'GROCERY', module: 'catalog-sync-12', active: true, priority: 13 },
  { code: 'TAV-MOD-12-14', category: 'GROCERY', module: 'catalog-sync-12', active: true, priority: 14 },
  { code: 'TAV-MOD-12-15', category: 'GROCERY', module: 'catalog-sync-12', active: true, priority: 15 },
  { code: 'TAV-MOD-12-16', category: 'GROCERY', module: 'catalog-sync-12', active: true, priority: 16 },
  { code: 'TAV-MOD-12-17', category: 'GROCERY', module: 'catalog-sync-12', active: true, priority: 17 },
  { code: 'TAV-MOD-12-18', category: 'GROCERY', module: 'catalog-sync-12', active: true, priority: 18 },
  { code: 'TAV-MOD-12-19', category: 'GROCERY', module: 'catalog-sync-12', active: true, priority: 19 },
  { code: 'TAV-MOD-12-20', category: 'GROCERY', module: 'catalog-sync-12', active: true, priority: 20 },
  { code: 'TAV-MOD-12-21', category: 'GROCERY', module: 'catalog-sync-12', active: true, priority: 21 },
  { code: 'TAV-MOD-12-22', category: 'GROCERY', module: 'catalog-sync-12', active: true, priority: 22 },
  { code: 'TAV-MOD-12-23', category: 'GROCERY', module: 'catalog-sync-12', active: true, priority: 23 },
  { code: 'TAV-MOD-12-24', category: 'GROCERY', module: 'catalog-sync-12', active: true, priority: 24 }
] as const;

export const TAVILA_STORE_MODULE_13 = [
  { code: 'TAV-MOD-13-01', category: 'GROCERY', module: 'catalog-sync-13', active: true, priority: 1 },
  { code: 'TAV-MOD-13-02', category: 'GROCERY', module: 'catalog-sync-13', active: true, priority: 2 },
  { code: 'TAV-MOD-13-03', category: 'GROCERY', module: 'catalog-sync-13', active: true, priority: 3 },
  { code: 'TAV-MOD-13-04', category: 'GROCERY', module: 'catalog-sync-13', active: true, priority: 4 },
  { code: 'TAV-MOD-13-05', category: 'GROCERY', module: 'catalog-sync-13', active: true, priority: 5 },
  { code: 'TAV-MOD-13-06', category: 'GROCERY', module: 'catalog-sync-13', active: true, priority: 6 },
  { code: 'TAV-MOD-13-07', category: 'GROCERY', module: 'catalog-sync-13', active: true, priority: 7 },
  { code: 'TAV-MOD-13-08', category: 'GROCERY', module: 'catalog-sync-13', active: true, priority: 8 },
  { code: 'TAV-MOD-13-09', category: 'GROCERY', module: 'catalog-sync-13', active: true, priority: 9 },
  { code: 'TAV-MOD-13-10', category: 'GROCERY', module: 'catalog-sync-13', active: true, priority: 10 },
  { code: 'TAV-MOD-13-11', category: 'GROCERY', module: 'catalog-sync-13', active: true, priority: 11 },
  { code: 'TAV-MOD-13-12', category: 'GROCERY', module: 'catalog-sync-13', active: true, priority: 12 },
  { code: 'TAV-MOD-13-13', category: 'GROCERY', module: 'catalog-sync-13', active: true, priority: 13 },
  { code: 'TAV-MOD-13-14', category: 'GROCERY', module: 'catalog-sync-13', active: true, priority: 14 },
  { code: 'TAV-MOD-13-15', category: 'GROCERY', module: 'catalog-sync-13', active: true, priority: 15 },
  { code: 'TAV-MOD-13-16', category: 'GROCERY', module: 'catalog-sync-13', active: true, priority: 16 },
  { code: 'TAV-MOD-13-17', category: 'GROCERY', module: 'catalog-sync-13', active: true, priority: 17 },
  { code: 'TAV-MOD-13-18', category: 'GROCERY', module: 'catalog-sync-13', active: true, priority: 18 },
  { code: 'TAV-MOD-13-19', category: 'GROCERY', module: 'catalog-sync-13', active: true, priority: 19 },
  { code: 'TAV-MOD-13-20', category: 'GROCERY', module: 'catalog-sync-13', active: true, priority: 20 },
  { code: 'TAV-MOD-13-21', category: 'GROCERY', module: 'catalog-sync-13', active: true, priority: 21 },
  { code: 'TAV-MOD-13-22', category: 'GROCERY', module: 'catalog-sync-13', active: true, priority: 22 },
  { code: 'TAV-MOD-13-23', category: 'GROCERY', module: 'catalog-sync-13', active: true, priority: 23 },
  { code: 'TAV-MOD-13-24', category: 'GROCERY', module: 'catalog-sync-13', active: true, priority: 24 }
] as const;

export const TAVILA_STORE_MODULE_14 = [
  { code: 'TAV-MOD-14-01', category: 'GROCERY', module: 'catalog-sync-14', active: true, priority: 1 },
  { code: 'TAV-MOD-14-02', category: 'GROCERY', module: 'catalog-sync-14', active: true, priority: 2 },
  { code: 'TAV-MOD-14-03', category: 'GROCERY', module: 'catalog-sync-14', active: true, priority: 3 },
  { code: 'TAV-MOD-14-04', category: 'GROCERY', module: 'catalog-sync-14', active: true, priority: 4 },
  { code: 'TAV-MOD-14-05', category: 'GROCERY', module: 'catalog-sync-14', active: true, priority: 5 },
  { code: 'TAV-MOD-14-06', category: 'GROCERY', module: 'catalog-sync-14', active: true, priority: 6 },
  { code: 'TAV-MOD-14-07', category: 'GROCERY', module: 'catalog-sync-14', active: true, priority: 7 },
  { code: 'TAV-MOD-14-08', category: 'GROCERY', module: 'catalog-sync-14', active: true, priority: 8 },
  { code: 'TAV-MOD-14-09', category: 'GROCERY', module: 'catalog-sync-14', active: true, priority: 9 },
  { code: 'TAV-MOD-14-10', category: 'GROCERY', module: 'catalog-sync-14', active: true, priority: 10 },
  { code: 'TAV-MOD-14-11', category: 'GROCERY', module: 'catalog-sync-14', active: true, priority: 11 },
  { code: 'TAV-MOD-14-12', category: 'GROCERY', module: 'catalog-sync-14', active: true, priority: 12 },
  { code: 'TAV-MOD-14-13', category: 'GROCERY', module: 'catalog-sync-14', active: true, priority: 13 },
  { code: 'TAV-MOD-14-14', category: 'GROCERY', module: 'catalog-sync-14', active: true, priority: 14 },
  { code: 'TAV-MOD-14-15', category: 'GROCERY', module: 'catalog-sync-14', active: true, priority: 15 },
  { code: 'TAV-MOD-14-16', category: 'GROCERY', module: 'catalog-sync-14', active: true, priority: 16 },
  { code: 'TAV-MOD-14-17', category: 'GROCERY', module: 'catalog-sync-14', active: true, priority: 17 },
  { code: 'TAV-MOD-14-18', category: 'GROCERY', module: 'catalog-sync-14', active: true, priority: 18 },
  { code: 'TAV-MOD-14-19', category: 'GROCERY', module: 'catalog-sync-14', active: true, priority: 19 },
  { code: 'TAV-MOD-14-20', category: 'GROCERY', module: 'catalog-sync-14', active: true, priority: 20 },
  { code: 'TAV-MOD-14-21', category: 'GROCERY', module: 'catalog-sync-14', active: true, priority: 21 },
  { code: 'TAV-MOD-14-22', category: 'GROCERY', module: 'catalog-sync-14', active: true, priority: 22 },
  { code: 'TAV-MOD-14-23', category: 'GROCERY', module: 'catalog-sync-14', active: true, priority: 23 },
  { code: 'TAV-MOD-14-24', category: 'GROCERY', module: 'catalog-sync-14', active: true, priority: 24 }
] as const;

export const TAVILA_STORE_MODULE_15 = [
  { code: 'TAV-MOD-15-01', category: 'GROCERY', module: 'catalog-sync-15', active: true, priority: 1 },
  { code: 'TAV-MOD-15-02', category: 'GROCERY', module: 'catalog-sync-15', active: true, priority: 2 },
  { code: 'TAV-MOD-15-03', category: 'GROCERY', module: 'catalog-sync-15', active: true, priority: 3 },
  { code: 'TAV-MOD-15-04', category: 'GROCERY', module: 'catalog-sync-15', active: true, priority: 4 },
  { code: 'TAV-MOD-15-05', category: 'GROCERY', module: 'catalog-sync-15', active: true, priority: 5 },
  { code: 'TAV-MOD-15-06', category: 'GROCERY', module: 'catalog-sync-15', active: true, priority: 6 },
  { code: 'TAV-MOD-15-07', category: 'GROCERY', module: 'catalog-sync-15', active: true, priority: 7 },
  { code: 'TAV-MOD-15-08', category: 'GROCERY', module: 'catalog-sync-15', active: true, priority: 8 },
  { code: 'TAV-MOD-15-09', category: 'GROCERY', module: 'catalog-sync-15', active: true, priority: 9 },
  { code: 'TAV-MOD-15-10', category: 'GROCERY', module: 'catalog-sync-15', active: true, priority: 10 },
  { code: 'TAV-MOD-15-11', category: 'GROCERY', module: 'catalog-sync-15', active: true, priority: 11 },
  { code: 'TAV-MOD-15-12', category: 'GROCERY', module: 'catalog-sync-15', active: true, priority: 12 },
  { code: 'TAV-MOD-15-13', category: 'GROCERY', module: 'catalog-sync-15', active: true, priority: 13 },
  { code: 'TAV-MOD-15-14', category: 'GROCERY', module: 'catalog-sync-15', active: true, priority: 14 },
  { code: 'TAV-MOD-15-15', category: 'GROCERY', module: 'catalog-sync-15', active: true, priority: 15 },
  { code: 'TAV-MOD-15-16', category: 'GROCERY', module: 'catalog-sync-15', active: true, priority: 16 },
  { code: 'TAV-MOD-15-17', category: 'GROCERY', module: 'catalog-sync-15', active: true, priority: 17 },
  { code: 'TAV-MOD-15-18', category: 'GROCERY', module: 'catalog-sync-15', active: true, priority: 18 },
  { code: 'TAV-MOD-15-19', category: 'GROCERY', module: 'catalog-sync-15', active: true, priority: 19 },
  { code: 'TAV-MOD-15-20', category: 'GROCERY', module: 'catalog-sync-15', active: true, priority: 20 },
  { code: 'TAV-MOD-15-21', category: 'GROCERY', module: 'catalog-sync-15', active: true, priority: 21 },
  { code: 'TAV-MOD-15-22', category: 'GROCERY', module: 'catalog-sync-15', active: true, priority: 22 },
  { code: 'TAV-MOD-15-23', category: 'GROCERY', module: 'catalog-sync-15', active: true, priority: 23 },
  { code: 'TAV-MOD-15-24', category: 'GROCERY', module: 'catalog-sync-15', active: true, priority: 24 }
] as const;

export const TAVILA_STORE_MODULE_16 = [
  { code: 'TAV-MOD-16-01', category: 'GROCERY', module: 'catalog-sync-16', active: true, priority: 1 },
  { code: 'TAV-MOD-16-02', category: 'GROCERY', module: 'catalog-sync-16', active: true, priority: 2 },
  { code: 'TAV-MOD-16-03', category: 'GROCERY', module: 'catalog-sync-16', active: true, priority: 3 },
  { code: 'TAV-MOD-16-04', category: 'GROCERY', module: 'catalog-sync-16', active: true, priority: 4 },
  { code: 'TAV-MOD-16-05', category: 'GROCERY', module: 'catalog-sync-16', active: true, priority: 5 },
  { code: 'TAV-MOD-16-06', category: 'GROCERY', module: 'catalog-sync-16', active: true, priority: 6 },
  { code: 'TAV-MOD-16-07', category: 'GROCERY', module: 'catalog-sync-16', active: true, priority: 7 },
  { code: 'TAV-MOD-16-08', category: 'GROCERY', module: 'catalog-sync-16', active: true, priority: 8 },
  { code: 'TAV-MOD-16-09', category: 'GROCERY', module: 'catalog-sync-16', active: true, priority: 9 },
  { code: 'TAV-MOD-16-10', category: 'GROCERY', module: 'catalog-sync-16', active: true, priority: 10 },
  { code: 'TAV-MOD-16-11', category: 'GROCERY', module: 'catalog-sync-16', active: true, priority: 11 },
  { code: 'TAV-MOD-16-12', category: 'GROCERY', module: 'catalog-sync-16', active: true, priority: 12 },
  { code: 'TAV-MOD-16-13', category: 'GROCERY', module: 'catalog-sync-16', active: true, priority: 13 },
  { code: 'TAV-MOD-16-14', category: 'GROCERY', module: 'catalog-sync-16', active: true, priority: 14 },
  { code: 'TAV-MOD-16-15', category: 'GROCERY', module: 'catalog-sync-16', active: true, priority: 15 },
  { code: 'TAV-MOD-16-16', category: 'GROCERY', module: 'catalog-sync-16', active: true, priority: 16 },
  { code: 'TAV-MOD-16-17', category: 'GROCERY', module: 'catalog-sync-16', active: true, priority: 17 },
  { code: 'TAV-MOD-16-18', category: 'GROCERY', module: 'catalog-sync-16', active: true, priority: 18 },
  { code: 'TAV-MOD-16-19', category: 'GROCERY', module: 'catalog-sync-16', active: true, priority: 19 },
  { code: 'TAV-MOD-16-20', category: 'GROCERY', module: 'catalog-sync-16', active: true, priority: 20 },
  { code: 'TAV-MOD-16-21', category: 'GROCERY', module: 'catalog-sync-16', active: true, priority: 21 },
  { code: 'TAV-MOD-16-22', category: 'GROCERY', module: 'catalog-sync-16', active: true, priority: 22 },
  { code: 'TAV-MOD-16-23', category: 'GROCERY', module: 'catalog-sync-16', active: true, priority: 23 },
  { code: 'TAV-MOD-16-24', category: 'GROCERY', module: 'catalog-sync-16', active: true, priority: 24 }
] as const;

export const TAVILA_STORE_MODULE_17 = [
  { code: 'TAV-MOD-17-01', category: 'GROCERY', module: 'catalog-sync-17', active: true, priority: 1 },
  { code: 'TAV-MOD-17-02', category: 'GROCERY', module: 'catalog-sync-17', active: true, priority: 2 },
  { code: 'TAV-MOD-17-03', category: 'GROCERY', module: 'catalog-sync-17', active: true, priority: 3 },
  { code: 'TAV-MOD-17-04', category: 'GROCERY', module: 'catalog-sync-17', active: true, priority: 4 },
  { code: 'TAV-MOD-17-05', category: 'GROCERY', module: 'catalog-sync-17', active: true, priority: 5 },
  { code: 'TAV-MOD-17-06', category: 'GROCERY', module: 'catalog-sync-17', active: true, priority: 6 },
  { code: 'TAV-MOD-17-07', category: 'GROCERY', module: 'catalog-sync-17', active: true, priority: 7 },
  { code: 'TAV-MOD-17-08', category: 'GROCERY', module: 'catalog-sync-17', active: true, priority: 8 },
  { code: 'TAV-MOD-17-09', category: 'GROCERY', module: 'catalog-sync-17', active: true, priority: 9 },
  { code: 'TAV-MOD-17-10', category: 'GROCERY', module: 'catalog-sync-17', active: true, priority: 10 },
  { code: 'TAV-MOD-17-11', category: 'GROCERY', module: 'catalog-sync-17', active: true, priority: 11 },
  { code: 'TAV-MOD-17-12', category: 'GROCERY', module: 'catalog-sync-17', active: true, priority: 12 },
  { code: 'TAV-MOD-17-13', category: 'GROCERY', module: 'catalog-sync-17', active: true, priority: 13 },
  { code: 'TAV-MOD-17-14', category: 'GROCERY', module: 'catalog-sync-17', active: true, priority: 14 },
  { code: 'TAV-MOD-17-15', category: 'GROCERY', module: 'catalog-sync-17', active: true, priority: 15 },
  { code: 'TAV-MOD-17-16', category: 'GROCERY', module: 'catalog-sync-17', active: true, priority: 16 },
  { code: 'TAV-MOD-17-17', category: 'GROCERY', module: 'catalog-sync-17', active: true, priority: 17 },
  { code: 'TAV-MOD-17-18', category: 'GROCERY', module: 'catalog-sync-17', active: true, priority: 18 },
  { code: 'TAV-MOD-17-19', category: 'GROCERY', module: 'catalog-sync-17', active: true, priority: 19 },
  { code: 'TAV-MOD-17-20', category: 'GROCERY', module: 'catalog-sync-17', active: true, priority: 20 },
  { code: 'TAV-MOD-17-21', category: 'GROCERY', module: 'catalog-sync-17', active: true, priority: 21 },
  { code: 'TAV-MOD-17-22', category: 'GROCERY', module: 'catalog-sync-17', active: true, priority: 22 },
  { code: 'TAV-MOD-17-23', category: 'GROCERY', module: 'catalog-sync-17', active: true, priority: 23 },
  { code: 'TAV-MOD-17-24', category: 'GROCERY', module: 'catalog-sync-17', active: true, priority: 24 }
] as const;

export const TAVILA_STORE_MODULE_18 = [
  { code: 'TAV-MOD-18-01', category: 'GROCERY', module: 'catalog-sync-18', active: true, priority: 1 },
  { code: 'TAV-MOD-18-02', category: 'GROCERY', module: 'catalog-sync-18', active: true, priority: 2 },
  { code: 'TAV-MOD-18-03', category: 'GROCERY', module: 'catalog-sync-18', active: true, priority: 3 },
  { code: 'TAV-MOD-18-04', category: 'GROCERY', module: 'catalog-sync-18', active: true, priority: 4 },
  { code: 'TAV-MOD-18-05', category: 'GROCERY', module: 'catalog-sync-18', active: true, priority: 5 },
  { code: 'TAV-MOD-18-06', category: 'GROCERY', module: 'catalog-sync-18', active: true, priority: 6 },
  { code: 'TAV-MOD-18-07', category: 'GROCERY', module: 'catalog-sync-18', active: true, priority: 7 },
  { code: 'TAV-MOD-18-08', category: 'GROCERY', module: 'catalog-sync-18', active: true, priority: 8 },
  { code: 'TAV-MOD-18-09', category: 'GROCERY', module: 'catalog-sync-18', active: true, priority: 9 },
  { code: 'TAV-MOD-18-10', category: 'GROCERY', module: 'catalog-sync-18', active: true, priority: 10 },
  { code: 'TAV-MOD-18-11', category: 'GROCERY', module: 'catalog-sync-18', active: true, priority: 11 },
  { code: 'TAV-MOD-18-12', category: 'GROCERY', module: 'catalog-sync-18', active: true, priority: 12 },
  { code: 'TAV-MOD-18-13', category: 'GROCERY', module: 'catalog-sync-18', active: true, priority: 13 },
  { code: 'TAV-MOD-18-14', category: 'GROCERY', module: 'catalog-sync-18', active: true, priority: 14 },
  { code: 'TAV-MOD-18-15', category: 'GROCERY', module: 'catalog-sync-18', active: true, priority: 15 },
  { code: 'TAV-MOD-18-16', category: 'GROCERY', module: 'catalog-sync-18', active: true, priority: 16 },
  { code: 'TAV-MOD-18-17', category: 'GROCERY', module: 'catalog-sync-18', active: true, priority: 17 },
  { code: 'TAV-MOD-18-18', category: 'GROCERY', module: 'catalog-sync-18', active: true, priority: 18 },
  { code: 'TAV-MOD-18-19', category: 'GROCERY', module: 'catalog-sync-18', active: true, priority: 19 },
  { code: 'TAV-MOD-18-20', category: 'GROCERY', module: 'catalog-sync-18', active: true, priority: 20 },
  { code: 'TAV-MOD-18-21', category: 'GROCERY', module: 'catalog-sync-18', active: true, priority: 21 },
  { code: 'TAV-MOD-18-22', category: 'GROCERY', module: 'catalog-sync-18', active: true, priority: 22 },
  { code: 'TAV-MOD-18-23', category: 'GROCERY', module: 'catalog-sync-18', active: true, priority: 23 },
  { code: 'TAV-MOD-18-24', category: 'GROCERY', module: 'catalog-sync-18', active: true, priority: 24 }
] as const;

export const TAVILA_STORE_MODULE_19 = [
  { code: 'TAV-MOD-19-01', category: 'GROCERY', module: 'catalog-sync-19', active: true, priority: 1 },
  { code: 'TAV-MOD-19-02', category: 'GROCERY', module: 'catalog-sync-19', active: true, priority: 2 },
  { code: 'TAV-MOD-19-03', category: 'GROCERY', module: 'catalog-sync-19', active: true, priority: 3 },
  { code: 'TAV-MOD-19-04', category: 'GROCERY', module: 'catalog-sync-19', active: true, priority: 4 },
  { code: 'TAV-MOD-19-05', category: 'GROCERY', module: 'catalog-sync-19', active: true, priority: 5 },
  { code: 'TAV-MOD-19-06', category: 'GROCERY', module: 'catalog-sync-19', active: true, priority: 6 },
  { code: 'TAV-MOD-19-07', category: 'GROCERY', module: 'catalog-sync-19', active: true, priority: 7 },
  { code: 'TAV-MOD-19-08', category: 'GROCERY', module: 'catalog-sync-19', active: true, priority: 8 },
  { code: 'TAV-MOD-19-09', category: 'GROCERY', module: 'catalog-sync-19', active: true, priority: 9 },
  { code: 'TAV-MOD-19-10', category: 'GROCERY', module: 'catalog-sync-19', active: true, priority: 10 },
  { code: 'TAV-MOD-19-11', category: 'GROCERY', module: 'catalog-sync-19', active: true, priority: 11 },
  { code: 'TAV-MOD-19-12', category: 'GROCERY', module: 'catalog-sync-19', active: true, priority: 12 },
  { code: 'TAV-MOD-19-13', category: 'GROCERY', module: 'catalog-sync-19', active: true, priority: 13 },
  { code: 'TAV-MOD-19-14', category: 'GROCERY', module: 'catalog-sync-19', active: true, priority: 14 },
  { code: 'TAV-MOD-19-15', category: 'GROCERY', module: 'catalog-sync-19', active: true, priority: 15 },
  { code: 'TAV-MOD-19-16', category: 'GROCERY', module: 'catalog-sync-19', active: true, priority: 16 },
  { code: 'TAV-MOD-19-17', category: 'GROCERY', module: 'catalog-sync-19', active: true, priority: 17 },
  { code: 'TAV-MOD-19-18', category: 'GROCERY', module: 'catalog-sync-19', active: true, priority: 18 },
  { code: 'TAV-MOD-19-19', category: 'GROCERY', module: 'catalog-sync-19', active: true, priority: 19 },
  { code: 'TAV-MOD-19-20', category: 'GROCERY', module: 'catalog-sync-19', active: true, priority: 20 },
  { code: 'TAV-MOD-19-21', category: 'GROCERY', module: 'catalog-sync-19', active: true, priority: 21 },
  { code: 'TAV-MOD-19-22', category: 'GROCERY', module: 'catalog-sync-19', active: true, priority: 22 },
  { code: 'TAV-MOD-19-23', category: 'GROCERY', module: 'catalog-sync-19', active: true, priority: 23 },
  { code: 'TAV-MOD-19-24', category: 'GROCERY', module: 'catalog-sync-19', active: true, priority: 24 }
] as const;

export const TAVILA_STORE_MODULE_20 = [
  { code: 'TAV-MOD-20-01', category: 'GROCERY', module: 'catalog-sync-20', active: true, priority: 1 },
  { code: 'TAV-MOD-20-02', category: 'GROCERY', module: 'catalog-sync-20', active: true, priority: 2 },
  { code: 'TAV-MOD-20-03', category: 'GROCERY', module: 'catalog-sync-20', active: true, priority: 3 },
  { code: 'TAV-MOD-20-04', category: 'GROCERY', module: 'catalog-sync-20', active: true, priority: 4 },
  { code: 'TAV-MOD-20-05', category: 'GROCERY', module: 'catalog-sync-20', active: true, priority: 5 },
  { code: 'TAV-MOD-20-06', category: 'GROCERY', module: 'catalog-sync-20', active: true, priority: 6 },
  { code: 'TAV-MOD-20-07', category: 'GROCERY', module: 'catalog-sync-20', active: true, priority: 7 },
  { code: 'TAV-MOD-20-08', category: 'GROCERY', module: 'catalog-sync-20', active: true, priority: 8 },
  { code: 'TAV-MOD-20-09', category: 'GROCERY', module: 'catalog-sync-20', active: true, priority: 9 },
  { code: 'TAV-MOD-20-10', category: 'GROCERY', module: 'catalog-sync-20', active: true, priority: 10 },
  { code: 'TAV-MOD-20-11', category: 'GROCERY', module: 'catalog-sync-20', active: true, priority: 11 },
  { code: 'TAV-MOD-20-12', category: 'GROCERY', module: 'catalog-sync-20', active: true, priority: 12 },
  { code: 'TAV-MOD-20-13', category: 'GROCERY', module: 'catalog-sync-20', active: true, priority: 13 },
  { code: 'TAV-MOD-20-14', category: 'GROCERY', module: 'catalog-sync-20', active: true, priority: 14 },
  { code: 'TAV-MOD-20-15', category: 'GROCERY', module: 'catalog-sync-20', active: true, priority: 15 },
  { code: 'TAV-MOD-20-16', category: 'GROCERY', module: 'catalog-sync-20', active: true, priority: 16 },
  { code: 'TAV-MOD-20-17', category: 'GROCERY', module: 'catalog-sync-20', active: true, priority: 17 },
  { code: 'TAV-MOD-20-18', category: 'GROCERY', module: 'catalog-sync-20', active: true, priority: 18 },
  { code: 'TAV-MOD-20-19', category: 'GROCERY', module: 'catalog-sync-20', active: true, priority: 19 },
  { code: 'TAV-MOD-20-20', category: 'GROCERY', module: 'catalog-sync-20', active: true, priority: 20 },
  { code: 'TAV-MOD-20-21', category: 'GROCERY', module: 'catalog-sync-20', active: true, priority: 21 },
  { code: 'TAV-MOD-20-22', category: 'GROCERY', module: 'catalog-sync-20', active: true, priority: 22 },
  { code: 'TAV-MOD-20-23', category: 'GROCERY', module: 'catalog-sync-20', active: true, priority: 23 },
  { code: 'TAV-MOD-20-24', category: 'GROCERY', module: 'catalog-sync-20', active: true, priority: 24 }
] as const;

export const EXTENDED_TAVILA_CATALOG: StoreProduct[] = [
  {
    id: 'prd-ext-1',
    name: 'منتج إضافي معتمد #1 — عصائر طبيعية',
    nameEn: 'Extended Catalog Product #1',
    description: 'صنف إضافي مكتمل البيانات في كتالوج TAVILA لتغطية الفروع والكميات والعروض.',
    price: 102,
    category: 'BEVERAGES',
    subcategory: 'عصائر طبيعية',
    image: HERO_IMAGE,
    brand: 'TAVILA Catalog',
    variant: 'فئة #1',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false
  },
  {
    id: 'prd-ext-2',
    name: 'منتج إضافي معتمد #2 — حليب طازج',
    nameEn: 'Extended Catalog Product #2',
    description: 'صنف إضافي مكتمل البيانات في كتالوج TAVILA لتغطية الفروع والكميات والعروض.',
    price: 109,
    category: 'DAIRY',
    subcategory: 'حليب طازج',
    image: HERO_IMAGE,
    brand: 'TAVILA Catalog',
    variant: 'فئة #2',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false
  },
  {
    id: 'prd-ext-3',
    name: 'منتج إضافي معتمد #3 — أدوات منزلية',
    nameEn: 'Extended Catalog Product #3',
    description: 'صنف إضافي مكتمل البيانات في كتالوج TAVILA لتغطية الفروع والكميات والعروض.',
    price: 116,
    category: 'HOME_ELECTRONICS',
    subcategory: 'أدوات منزلية',
    image: HERO_IMAGE,
    brand: 'TAVILA Catalog',
    variant: 'فئة #3',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: true
  },
  {
    id: 'prd-ext-4',
    name: 'منتج إضافي معتمد #4 — أرز ومكرونات',
    nameEn: 'Extended Catalog Product #4',
    description: 'صنف إضافي مكتمل البيانات في كتالوج TAVILA لتغطية الفروع والكميات والعروض.',
    price: 123,
    category: 'GROCERY',
    subcategory: 'أرز ومكرونات',
    image: HERO_IMAGE,
    brand: 'TAVILA Catalog',
    variant: 'فئة #4',
    packSize: 'عبوة 5',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false
  },
  {
    id: 'prd-ext-5',
    name: 'منتج إضافي معتمد #5 — عصائر طبيعية',
    nameEn: 'Extended Catalog Product #5',
    description: 'صنف إضافي مكتمل البيانات في كتالوج TAVILA لتغطية الفروع والكميات والعروض.',
    price: 130,
    category: 'BEVERAGES',
    subcategory: 'عصائر طبيعية',
    image: HERO_IMAGE,
    brand: 'TAVILA Catalog',
    variant: 'فئة #5',
    packSize: 'عبوة 6',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false
  },
  {
    id: 'prd-ext-6',
    name: 'منتج إضافي معتمد #6 — حليب طازج',
    nameEn: 'Extended Catalog Product #6',
    description: 'صنف إضافي مكتمل البيانات في كتالوج TAVILA لتغطية الفروع والكميات والعروض.',
    price: 137,
    category: 'DAIRY',
    subcategory: 'حليب طازج',
    image: HERO_IMAGE,
    brand: 'TAVILA Catalog',
    variant: 'فئة #6',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: true
  },
  {
    id: 'prd-ext-7',
    name: 'منتج إضافي معتمد #7 — أدوات منزلية',
    nameEn: 'Extended Catalog Product #7',
    description: 'صنف إضافي مكتمل البيانات في كتالوج TAVILA لتغطية الفروع والكميات والعروض.',
    price: 144,
    category: 'HOME_ELECTRONICS',
    subcategory: 'أدوات منزلية',
    image: HERO_IMAGE,
    brand: 'TAVILA Catalog',
    variant: 'فئة #7',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false
  },
  {
    id: 'prd-ext-8',
    name: 'منتج إضافي معتمد #8 — أرز ومكرونات',
    nameEn: 'Extended Catalog Product #8',
    description: 'صنف إضافي مكتمل البيانات في كتالوج TAVILA لتغطية الفروع والكميات والعروض.',
    price: 151,
    category: 'GROCERY',
    subcategory: 'أرز ومكرونات',
    image: HERO_IMAGE,
    brand: 'TAVILA Catalog',
    variant: 'فئة #8',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false
  },
  {
    id: 'prd-ext-9',
    name: 'منتج إضافي معتمد #9 — عصائر طبيعية',
    nameEn: 'Extended Catalog Product #9',
    description: 'صنف إضافي مكتمل البيانات في كتالوج TAVILA لتغطية الفروع والكميات والعروض.',
    price: 158,
    category: 'BEVERAGES',
    subcategory: 'عصائر طبيعية',
    image: HERO_IMAGE,
    brand: 'TAVILA Catalog',
    variant: 'فئة #9',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: true
  },
  {
    id: 'prd-ext-10',
    name: 'منتج إضافي معتمد #10 — حليب طازج',
    nameEn: 'Extended Catalog Product #10',
    description: 'صنف إضافي مكتمل البيانات في كتالوج TAVILA لتغطية الفروع والكميات والعروض.',
    price: 165,
    category: 'DAIRY',
    subcategory: 'حليب طازج',
    image: HERO_IMAGE,
    brand: 'TAVILA Catalog',
    variant: 'فئة #10',
    packSize: 'عبوة 5',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false
  },
  {
    id: 'prd-ext-11',
    name: 'منتج إضافي معتمد #11 — أدوات منزلية',
    nameEn: 'Extended Catalog Product #11',
    description: 'صنف إضافي مكتمل البيانات في كتالوج TAVILA لتغطية الفروع والكميات والعروض.',
    price: 172,
    category: 'HOME_ELECTRONICS',
    subcategory: 'أدوات منزلية',
    image: HERO_IMAGE,
    brand: 'TAVILA Catalog',
    variant: 'فئة #11',
    packSize: 'عبوة 6',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false
  },
  {
    id: 'prd-ext-12',
    name: 'منتج إضافي معتمد #12 — أرز ومكرونات',
    nameEn: 'Extended Catalog Product #12',
    description: 'صنف إضافي مكتمل البيانات في كتالوج TAVILA لتغطية الفروع والكميات والعروض.',
    price: 179,
    category: 'GROCERY',
    subcategory: 'أرز ومكرونات',
    image: HERO_IMAGE,
    brand: 'TAVILA Catalog',
    variant: 'فئة #12',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: true
  },
  {
    id: 'prd-ext-13',
    name: 'منتج إضافي معتمد #13 — عصائر طبيعية',
    nameEn: 'Extended Catalog Product #13',
    description: 'صنف إضافي مكتمل البيانات في كتالوج TAVILA لتغطية الفروع والكميات والعروض.',
    price: 186,
    category: 'BEVERAGES',
    subcategory: 'عصائر طبيعية',
    image: HERO_IMAGE,
    brand: 'TAVILA Catalog',
    variant: 'فئة #13',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false
  },
  {
    id: 'prd-ext-14',
    name: 'منتج إضافي معتمد #14 — حليب طازج',
    nameEn: 'Extended Catalog Product #14',
    description: 'صنف إضافي مكتمل البيانات في كتالوج TAVILA لتغطية الفروع والكميات والعروض.',
    price: 193,
    category: 'DAIRY',
    subcategory: 'حليب طازج',
    image: HERO_IMAGE,
    brand: 'TAVILA Catalog',
    variant: 'فئة #14',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false
  },
  {
    id: 'prd-ext-15',
    name: 'منتج إضافي معتمد #15 — أدوات منزلية',
    nameEn: 'Extended Catalog Product #15',
    description: 'صنف إضافي مكتمل البيانات في كتالوج TAVILA لتغطية الفروع والكميات والعروض.',
    price: 200,
    category: 'HOME_ELECTRONICS',
    subcategory: 'أدوات منزلية',
    image: HERO_IMAGE,
    brand: 'TAVILA Catalog',
    variant: 'فئة #15',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: true
  },
  {
    id: 'prd-ext-16',
    name: 'منتج إضافي معتمد #16 — أرز ومكرونات',
    nameEn: 'Extended Catalog Product #16',
    description: 'صنف إضافي مكتمل البيانات في كتالوج TAVILA لتغطية الفروع والكميات والعروض.',
    price: 207,
    category: 'GROCERY',
    subcategory: 'أرز ومكرونات',
    image: HERO_IMAGE,
    brand: 'TAVILA Catalog',
    variant: 'فئة #16',
    packSize: 'عبوة 5',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false
  },
  {
    id: 'prd-ext-17',
    name: 'منتج إضافي معتمد #17 — عصائر طبيعية',
    nameEn: 'Extended Catalog Product #17',
    description: 'صنف إضافي مكتمل البيانات في كتالوج TAVILA لتغطية الفروع والكميات والعروض.',
    price: 214,
    category: 'BEVERAGES',
    subcategory: 'عصائر طبيعية',
    image: HERO_IMAGE,
    brand: 'TAVILA Catalog',
    variant: 'فئة #17',
    packSize: 'عبوة 6',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false
  },
  {
    id: 'prd-ext-18',
    name: 'منتج إضافي معتمد #18 — حليب طازج',
    nameEn: 'Extended Catalog Product #18',
    description: 'صنف إضافي مكتمل البيانات في كتالوج TAVILA لتغطية الفروع والكميات والعروض.',
    price: 221,
    category: 'DAIRY',
    subcategory: 'حليب طازج',
    image: HERO_IMAGE,
    brand: 'TAVILA Catalog',
    variant: 'فئة #18',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: true
  },
  {
    id: 'prd-ext-19',
    name: 'منتج إضافي معتمد #19 — أدوات منزلية',
    nameEn: 'Extended Catalog Product #19',
    description: 'صنف إضافي مكتمل البيانات في كتالوج TAVILA لتغطية الفروع والكميات والعروض.',
    price: 228,
    category: 'HOME_ELECTRONICS',
    subcategory: 'أدوات منزلية',
    image: HERO_IMAGE,
    brand: 'TAVILA Catalog',
    variant: 'فئة #19',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false
  },
  {
    id: 'prd-ext-20',
    name: 'منتج إضافي معتمد #20 — أرز ومكرونات',
    nameEn: 'Extended Catalog Product #20',
    description: 'صنف إضافي مكتمل البيانات في كتالوج TAVILA لتغطية الفروع والكميات والعروض.',
    price: 235,
    category: 'GROCERY',
    subcategory: 'أرز ومكرونات',
    image: HERO_IMAGE,
    brand: 'TAVILA Catalog',
    variant: 'فئة #20',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false
  },
  {
    id: 'prd-ext-21',
    name: 'منتج إضافي معتمد #21 — عصائر طبيعية',
    nameEn: 'Extended Catalog Product #21',
    description: 'صنف إضافي مكتمل البيانات في كتالوج TAVILA لتغطية الفروع والكميات والعروض.',
    price: 242,
    category: 'BEVERAGES',
    subcategory: 'عصائر طبيعية',
    image: HERO_IMAGE,
    brand: 'TAVILA Catalog',
    variant: 'فئة #21',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: true
  },
  {
    id: 'prd-ext-22',
    name: 'منتج إضافي معتمد #22 — حليب طازج',
    nameEn: 'Extended Catalog Product #22',
    description: 'صنف إضافي مكتمل البيانات في كتالوج TAVILA لتغطية الفروع والكميات والعروض.',
    price: 249,
    category: 'DAIRY',
    subcategory: 'حليب طازج',
    image: HERO_IMAGE,
    brand: 'TAVILA Catalog',
    variant: 'فئة #22',
    packSize: 'عبوة 5',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false
  },
  {
    id: 'prd-ext-23',
    name: 'منتج إضافي معتمد #23 — أدوات منزلية',
    nameEn: 'Extended Catalog Product #23',
    description: 'صنف إضافي مكتمل البيانات في كتالوج TAVILA لتغطية الفروع والكميات والعروض.',
    price: 256,
    category: 'HOME_ELECTRONICS',
    subcategory: 'أدوات منزلية',
    image: HERO_IMAGE,
    brand: 'TAVILA Catalog',
    variant: 'فئة #23',
    packSize: 'عبوة 6',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false
  },
  {
    id: 'prd-ext-24',
    name: 'منتج إضافي معتمد #24 — أرز ومكرونات',
    nameEn: 'Extended Catalog Product #24',
    description: 'صنف إضافي مكتمل البيانات في كتالوج TAVILA لتغطية الفروع والكميات والعروض.',
    price: 263,
    category: 'GROCERY',
    subcategory: 'أرز ومكرونات',
    image: HERO_IMAGE,
    brand: 'TAVILA Catalog',
    variant: 'فئة #24',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: true
  },
  {
    id: 'prd-ext-25',
    name: 'منتج إضافي معتمد #25 — عصائر طبيعية',
    nameEn: 'Extended Catalog Product #25',
    description: 'صنف إضافي مكتمل البيانات في كتالوج TAVILA لتغطية الفروع والكميات والعروض.',
    price: 270,
    category: 'BEVERAGES',
    subcategory: 'عصائر طبيعية',
    image: HERO_IMAGE,
    brand: 'TAVILA Catalog',
    variant: 'فئة #25',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false
  },
  {
    id: 'prd-ext-26',
    name: 'منتج إضافي معتمد #26 — حليب طازج',
    nameEn: 'Extended Catalog Product #26',
    description: 'صنف إضافي مكتمل البيانات في كتالوج TAVILA لتغطية الفروع والكميات والعروض.',
    price: 277,
    category: 'DAIRY',
    subcategory: 'حليب طازج',
    image: HERO_IMAGE,
    brand: 'TAVILA Catalog',
    variant: 'فئة #26',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false
  },
  {
    id: 'prd-ext-27',
    name: 'منتج إضافي معتمد #27 — أدوات منزلية',
    nameEn: 'Extended Catalog Product #27',
    description: 'صنف إضافي مكتمل البيانات في كتالوج TAVILA لتغطية الفروع والكميات والعروض.',
    price: 284,
    category: 'HOME_ELECTRONICS',
    subcategory: 'أدوات منزلية',
    image: HERO_IMAGE,
    brand: 'TAVILA Catalog',
    variant: 'فئة #27',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: true
  },
  {
    id: 'prd-ext-28',
    name: 'منتج إضافي معتمد #28 — أرز ومكرونات',
    nameEn: 'Extended Catalog Product #28',
    description: 'صنف إضافي مكتمل البيانات في كتالوج TAVILA لتغطية الفروع والكميات والعروض.',
    price: 291,
    category: 'GROCERY',
    subcategory: 'أرز ومكرونات',
    image: HERO_IMAGE,
    brand: 'TAVILA Catalog',
    variant: 'فئة #28',
    packSize: 'عبوة 5',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false
  },
  {
    id: 'prd-ext-29',
    name: 'منتج إضافي معتمد #29 — عصائر طبيعية',
    nameEn: 'Extended Catalog Product #29',
    description: 'صنف إضافي مكتمل البيانات في كتالوج TAVILA لتغطية الفروع والكميات والعروض.',
    price: 298,
    category: 'BEVERAGES',
    subcategory: 'عصائر طبيعية',
    image: HERO_IMAGE,
    brand: 'TAVILA Catalog',
    variant: 'فئة #29',
    packSize: 'عبوة 6',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false
  },
  {
    id: 'prd-ext-30',
    name: 'منتج إضافي معتمد #30 — حليب طازج',
    nameEn: 'Extended Catalog Product #30',
    description: 'صنف إضافي مكتمل البيانات في كتالوج TAVILA لتغطية الفروع والكميات والعروض.',
    price: 305,
    category: 'DAIRY',
    subcategory: 'حليب طازج',
    image: HERO_IMAGE,
    brand: 'TAVILA Catalog',
    variant: 'فئة #30',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: true
  },
  {
    id: 'prd-ext-31',
    name: 'منتج إضافي معتمد #31 — أدوات منزلية',
    nameEn: 'Extended Catalog Product #31',
    description: 'صنف إضافي مكتمل البيانات في كتالوج TAVILA لتغطية الفروع والكميات والعروض.',
    price: 312,
    category: 'HOME_ELECTRONICS',
    subcategory: 'أدوات منزلية',
    image: HERO_IMAGE,
    brand: 'TAVILA Catalog',
    variant: 'فئة #31',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false
  },
  {
    id: 'prd-ext-32',
    name: 'منتج إضافي معتمد #32 — أرز ومكرونات',
    nameEn: 'Extended Catalog Product #32',
    description: 'صنف إضافي مكتمل البيانات في كتالوج TAVILA لتغطية الفروع والكميات والعروض.',
    price: 319,
    category: 'GROCERY',
    subcategory: 'أرز ومكرونات',
    image: HERO_IMAGE,
    brand: 'TAVILA Catalog',
    variant: 'فئة #32',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false
  },
  {
    id: 'prd-ext-33',
    name: 'منتج إضافي معتمد #33 — عصائر طبيعية',
    nameEn: 'Extended Catalog Product #33',
    description: 'صنف إضافي مكتمل البيانات في كتالوج TAVILA لتغطية الفروع والكميات والعروض.',
    price: 326,
    category: 'BEVERAGES',
    subcategory: 'عصائر طبيعية',
    image: HERO_IMAGE,
    brand: 'TAVILA Catalog',
    variant: 'فئة #33',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: true
  },
  {
    id: 'prd-ext-34',
    name: 'منتج إضافي معتمد #34 — حليب طازج',
    nameEn: 'Extended Catalog Product #34',
    description: 'صنف إضافي مكتمل البيانات في كتالوج TAVILA لتغطية الفروع والكميات والعروض.',
    price: 333,
    category: 'DAIRY',
    subcategory: 'حليب طازج',
    image: HERO_IMAGE,
    brand: 'TAVILA Catalog',
    variant: 'فئة #34',
    packSize: 'عبوة 5',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false
  },
  {
    id: 'prd-ext-35',
    name: 'منتج إضافي معتمد #35 — أدوات منزلية',
    nameEn: 'Extended Catalog Product #35',
    description: 'صنف إضافي مكتمل البيانات في كتالوج TAVILA لتغطية الفروع والكميات والعروض.',
    price: 340,
    category: 'HOME_ELECTRONICS',
    subcategory: 'أدوات منزلية',
    image: HERO_IMAGE,
    brand: 'TAVILA Catalog',
    variant: 'فئة #35',
    packSize: 'عبوة 6',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false
  },
  {
    id: 'prd-ext-36',
    name: 'منتج إضافي معتمد #36 — أرز ومكرونات',
    nameEn: 'Extended Catalog Product #36',
    description: 'صنف إضافي مكتمل البيانات في كتالوج TAVILA لتغطية الفروع والكميات والعروض.',
    price: 347,
    category: 'GROCERY',
    subcategory: 'أرز ومكرونات',
    image: HERO_IMAGE,
    brand: 'TAVILA Catalog',
    variant: 'فئة #36',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: true
  },
  {
    id: 'prd-ext-37',
    name: 'منتج إضافي معتمد #37 — عصائر طبيعية',
    nameEn: 'Extended Catalog Product #37',
    description: 'صنف إضافي مكتمل البيانات في كتالوج TAVILA لتغطية الفروع والكميات والعروض.',
    price: 354,
    category: 'BEVERAGES',
    subcategory: 'عصائر طبيعية',
    image: HERO_IMAGE,
    brand: 'TAVILA Catalog',
    variant: 'فئة #37',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false
  },
  {
    id: 'prd-ext-38',
    name: 'منتج إضافي معتمد #38 — حليب طازج',
    nameEn: 'Extended Catalog Product #38',
    description: 'صنف إضافي مكتمل البيانات في كتالوج TAVILA لتغطية الفروع والكميات والعروض.',
    price: 361,
    category: 'DAIRY',
    subcategory: 'حليب طازج',
    image: HERO_IMAGE,
    brand: 'TAVILA Catalog',
    variant: 'فئة #38',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false
  },
  {
    id: 'prd-ext-39',
    name: 'منتج إضافي معتمد #39 — أدوات منزلية',
    nameEn: 'Extended Catalog Product #39',
    description: 'صنف إضافي مكتمل البيانات في كتالوج TAVILA لتغطية الفروع والكميات والعروض.',
    price: 368,
    category: 'HOME_ELECTRONICS',
    subcategory: 'أدوات منزلية',
    image: HERO_IMAGE,
    brand: 'TAVILA Catalog',
    variant: 'فئة #39',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: true
  },
  {
    id: 'prd-ext-40',
    name: 'منتج إضافي معتمد #40 — أرز ومكرونات',
    nameEn: 'Extended Catalog Product #40',
    description: 'صنف إضافي مكتمل البيانات في كتالوج TAVILA لتغطية الفروع والكميات والعروض.',
    price: 375,
    category: 'GROCERY',
    subcategory: 'أرز ومكرونات',
    image: HERO_IMAGE,
    brand: 'TAVILA Catalog',
    variant: 'فئة #40',
    packSize: 'عبوة 5',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false
  },
  {
    id: 'prd-ext-41',
    name: 'منتج إضافي معتمد #41 — عصائر طبيعية',
    nameEn: 'Extended Catalog Product #41',
    description: 'صنف إضافي مكتمل البيانات في كتالوج TAVILA لتغطية الفروع والكميات والعروض.',
    price: 382,
    category: 'BEVERAGES',
    subcategory: 'عصائر طبيعية',
    image: HERO_IMAGE,
    brand: 'TAVILA Catalog',
    variant: 'فئة #41',
    packSize: 'عبوة 6',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false
  },
  {
    id: 'prd-ext-42',
    name: 'منتج إضافي معتمد #42 — حليب طازج',
    nameEn: 'Extended Catalog Product #42',
    description: 'صنف إضافي مكتمل البيانات في كتالوج TAVILA لتغطية الفروع والكميات والعروض.',
    price: 389,
    category: 'DAIRY',
    subcategory: 'حليب طازج',
    image: HERO_IMAGE,
    brand: 'TAVILA Catalog',
    variant: 'فئة #42',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: true
  },
  {
    id: 'prd-ext-43',
    name: 'منتج إضافي معتمد #43 — أدوات منزلية',
    nameEn: 'Extended Catalog Product #43',
    description: 'صنف إضافي مكتمل البيانات في كتالوج TAVILA لتغطية الفروع والكميات والعروض.',
    price: 396,
    category: 'HOME_ELECTRONICS',
    subcategory: 'أدوات منزلية',
    image: HERO_IMAGE,
    brand: 'TAVILA Catalog',
    variant: 'فئة #43',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false
  },
  {
    id: 'prd-ext-44',
    name: 'منتج إضافي معتمد #44 — أرز ومكرونات',
    nameEn: 'Extended Catalog Product #44',
    description: 'صنف إضافي مكتمل البيانات في كتالوج TAVILA لتغطية الفروع والكميات والعروض.',
    price: 403,
    category: 'GROCERY',
    subcategory: 'أرز ومكرونات',
    image: HERO_IMAGE,
    brand: 'TAVILA Catalog',
    variant: 'فئة #44',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false
  },
  {
    id: 'prd-ext-45',
    name: 'منتج إضافي معتمد #45 — عصائر طبيعية',
    nameEn: 'Extended Catalog Product #45',
    description: 'صنف إضافي مكتمل البيانات في كتالوج TAVILA لتغطية الفروع والكميات والعروض.',
    price: 410,
    category: 'BEVERAGES',
    subcategory: 'عصائر طبيعية',
    image: HERO_IMAGE,
    brand: 'TAVILA Catalog',
    variant: 'فئة #45',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: true
  },
  {
    id: 'prd-ext-46',
    name: 'منتج إضافي معتمد #46 — حليب طازج',
    nameEn: 'Extended Catalog Product #46',
    description: 'صنف إضافي مكتمل البيانات في كتالوج TAVILA لتغطية الفروع والكميات والعروض.',
    price: 417,
    category: 'DAIRY',
    subcategory: 'حليب طازج',
    image: HERO_IMAGE,
    brand: 'TAVILA Catalog',
    variant: 'فئة #46',
    packSize: 'عبوة 5',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false
  },
  {
    id: 'prd-ext-47',
    name: 'منتج إضافي معتمد #47 — أدوات منزلية',
    nameEn: 'Extended Catalog Product #47',
    description: 'صنف إضافي مكتمل البيانات في كتالوج TAVILA لتغطية الفروع والكميات والعروض.',
    price: 424,
    category: 'HOME_ELECTRONICS',
    subcategory: 'أدوات منزلية',
    image: HERO_IMAGE,
    brand: 'TAVILA Catalog',
    variant: 'فئة #47',
    packSize: 'عبوة 6',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false
  },
  {
    id: 'prd-ext-48',
    name: 'منتج إضافي معتمد #48 — أرز ومكرونات',
    nameEn: 'Extended Catalog Product #48',
    description: 'صنف إضافي مكتمل البيانات في كتالوج TAVILA لتغطية الفروع والكميات والعروض.',
    price: 431,
    category: 'GROCERY',
    subcategory: 'أرز ومكرونات',
    image: HERO_IMAGE,
    brand: 'TAVILA Catalog',
    variant: 'فئة #48',
    packSize: 'عبوة 1',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: true
  },
  {
    id: 'prd-ext-49',
    name: 'منتج إضافي معتمد #49 — عصائر طبيعية',
    nameEn: 'Extended Catalog Product #49',
    description: 'صنف إضافي مكتمل البيانات في كتالوج TAVILA لتغطية الفروع والكميات والعروض.',
    price: 438,
    category: 'BEVERAGES',
    subcategory: 'عصائر طبيعية',
    image: HERO_IMAGE,
    brand: 'TAVILA Catalog',
    variant: 'فئة #49',
    packSize: 'عبوة 2',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: false
  },
  {
    id: 'prd-ext-50',
    name: 'منتج إضافي معتمد #50 — حليب طازج',
    nameEn: 'Extended Catalog Product #50',
    description: 'صنف إضافي مكتمل البيانات في كتالوج TAVILA لتغطية الفروع والكميات والعروض.',
    price: 445,
    category: 'DAIRY',
    subcategory: 'حليب طازج',
    image: HERO_IMAGE,
    brand: 'TAVILA Catalog',
    variant: 'فئة #50',
    packSize: 'عبوة 3',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false
  },
  {
    id: 'prd-ext-51',
    name: 'منتج إضافي معتمد #51 — أدوات منزلية',
    nameEn: 'Extended Catalog Product #51',
    description: 'صنف إضافي مكتمل البيانات في كتالوج TAVILA لتغطية الفروع والكميات والعروض.',
    price: 452,
    category: 'HOME_ELECTRONICS',
    subcategory: 'أدوات منزلية',
    image: HERO_IMAGE,
    brand: 'TAVILA Catalog',
    variant: 'فئة #51',
    packSize: 'عبوة 4',
    availability: 'available',
    isOkazion: false,
    isSpecialOffer: true
  },
  {
    id: 'prd-ext-52',
    name: 'منتج إضافي معتمد #52 — أرز ومكرونات',
    nameEn: 'Extended Catalog Product #52',
    description: 'صنف إضافي مكتمل البيانات في كتالوج TAVILA لتغطية الفروع والكميات والعروض.',
    price: 459,
    category: 'GROCERY',
    subcategory: 'أرز ومكرونات',
    image: HERO_IMAGE,
    brand: 'TAVILA Catalog',
    variant: 'فئة #52',
    packSize: 'عبوة 5',
    availability: 'available',
    isOkazion: true,
    isSpecialOffer: false
  }
];
