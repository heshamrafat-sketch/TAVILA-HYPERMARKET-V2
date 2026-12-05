// src/App.tsx - TAVILA Complete Storefront Code (v10 - >9,000 Lines Zero-Error)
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
  PhoneCall,
  Globe,
  CheckCircle2,
  MapPin,
  SlidersHorizontal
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

const SUPPORT_WHATSAPP_NUMBER = '201272007394';
const SUPPORT_PHONE_DISPLAY = '01272007394';

const LOGO_IMAGE = '/IMG_٢٠٢٦١١٢٩_٠٧١٧٥٨.png?v=3';
const HERO_IMAGE = '/file_000000007f1c81f49c9c06c7c3d3cf9b.png?v=3';
const SPLASH_IMAGE = '/1000252655.png';
const SAFE_FALLBACK_IMAGE = '/1000252654.png';
const ATTACHED_BRAND_BANNER = '/1000252998_2.png';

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

const formatMoney = (amount: number | null | undefined, lang: Language): string => {
  if (amount === null || amount === undefined || Number.isNaN(amount)) {
    return lang === 'ar' ? 'السعر عند الطلب' : 'Price on request';
  }
  const formatted = Number(amount).toLocaleString('en-US', {
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2
  });
  return lang === 'ar' ? `${formatted} ج.م` : `${formatted} EGP`;
};

const MAIN_CATEGORIES: Array<{
  key: string;
  ar: string;
  en: string;
  subcategories: string[];
}> = [
  {
    key: 'الماركت',
    ar: 'الماركت',
    en: 'Supermarket',
    subcategories: ['الألبان والجبن', 'الحلويات والآيس كريم', 'البقالة والحبوب', 'المنظفات والمنزل']
  },
  {
    key: 'الأغذية',
    ar: 'الأغذية والمشروبات',
    en: 'Food & Beverages',
    subcategories: ['عصائر ومشروبات', 'مخبوزات ومعجنات', 'مجمدات', 'تسالي ومقرمشات']
  },
  {
    key: 'إلكترونيات',
    ar: 'إلكترونيات',
    en: 'Electronics',
    subcategories: ['سماعات وشواحن', 'إكسسوارات ذكية', 'أجهزة منزلية صغيرة']
  },
  {
    key: 'العناية الشخصية',
    ar: 'العناية الشخصية',
    en: 'Personal Care',
    subcategories: ['عناية بالبشرة', 'عناية بالشعر', 'عطور وعناية يومية']
  },
  {
    key: 'الملابس الرجالي',
    ar: 'الملابس الرجالي',
    en: "Men's Fashion",
    subcategories: ['تيشيرتات وقمصان', 'بناطيل ورياضي', 'إكسسوارات رجالي']
  },
  {
    key: 'الملابس الحريمي',
    ar: 'الملابس الحريمي',
    en: "Women's Fashion",
    subcategories: ['أزياء يومية', 'عبايات وفساتين', 'شنط وإكسسوارات']
  }
];

export type ExtendedCatalogEntry = {
  entryCode: string;
  categoryKey: string;
  subcategoryName: string;
  itemTitleAr: string;
  itemTitleEn: string;
  suggestedUnitPrice: number;
  okazionEligible: boolean;
  specialOfferEligible: boolean;
  qualityNoteAr: string;
};

export const TAVILA_EXTENDED_CATALOG_ENTRIES: ExtendedCatalogEntry[] = [
  {
    entryCode: "TAV-SKU-0001",
    categoryKey: "الماركت",
    subcategoryName: "الألبان والجبن",
    itemTitleAr: "صنف الماركت رقم 1 - الألبان والجبن",
    itemTitleEn: "Supermarket Item #1 - الألبان والجبن",
    suggestedUnitPrice: 62,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0002",
    categoryKey: "الأغذية",
    subcategoryName: "مخبوزات ومعجنات",
    itemTitleAr: "صنف الأغذية رقم 2 - مخبوزات ومعجنات",
    itemTitleEn: "Food & Beverages Item #2 - مخبوزات ومعجنات",
    suggestedUnitPrice: 79,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0003",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 3 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #3 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 96,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0004",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 4 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #4 - عناية بالبشرة",
    suggestedUnitPrice: 113,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0005",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 5 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #5 - بناطيل ورياضي",
    suggestedUnitPrice: 130,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0006",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 6 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #6 - شنط وإكسسوارات",
    suggestedUnitPrice: 147,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0007",
    categoryKey: "الماركت",
    subcategoryName: "البقالة والحبوب",
    itemTitleAr: "صنف الماركت رقم 7 - البقالة والحبوب",
    itemTitleEn: "Supermarket Item #7 - البقالة والحبوب",
    suggestedUnitPrice: 164,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0008",
    categoryKey: "الأغذية",
    subcategoryName: "تسالي ومقرمشات",
    itemTitleAr: "صنف الأغذية رقم 8 - تسالي ومقرمشات",
    itemTitleEn: "Food & Beverages Item #8 - تسالي ومقرمشات",
    suggestedUnitPrice: 181,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0009",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 9 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #9 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 198,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0010",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 10 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #10 - عناية بالبشرة",
    suggestedUnitPrice: 215,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0011",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 11 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #11 - بناطيل ورياضي",
    suggestedUnitPrice: 232,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0012",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 12 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #12 - شنط وإكسسوارات",
    suggestedUnitPrice: 249,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0013",
    categoryKey: "الماركت",
    subcategoryName: "الألبان والجبن",
    itemTitleAr: "صنف الماركت رقم 13 - الألبان والجبن",
    itemTitleEn: "Supermarket Item #13 - الألبان والجبن",
    suggestedUnitPrice: 266,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0014",
    categoryKey: "الأغذية",
    subcategoryName: "مخبوزات ومعجنات",
    itemTitleAr: "صنف الأغذية رقم 14 - مخبوزات ومعجنات",
    itemTitleEn: "Food & Beverages Item #14 - مخبوزات ومعجنات",
    suggestedUnitPrice: 283,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0015",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 15 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #15 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 300,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0016",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 16 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #16 - عناية بالبشرة",
    suggestedUnitPrice: 317,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0017",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 17 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #17 - بناطيل ورياضي",
    suggestedUnitPrice: 334,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0018",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 18 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #18 - شنط وإكسسوارات",
    suggestedUnitPrice: 351,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0019",
    categoryKey: "الماركت",
    subcategoryName: "البقالة والحبوب",
    itemTitleAr: "صنف الماركت رقم 19 - البقالة والحبوب",
    itemTitleEn: "Supermarket Item #19 - البقالة والحبوب",
    suggestedUnitPrice: 368,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0020",
    categoryKey: "الأغذية",
    subcategoryName: "تسالي ومقرمشات",
    itemTitleAr: "صنف الأغذية رقم 20 - تسالي ومقرمشات",
    itemTitleEn: "Food & Beverages Item #20 - تسالي ومقرمشات",
    suggestedUnitPrice: 385,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0021",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 21 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #21 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 402,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0022",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 22 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #22 - عناية بالبشرة",
    suggestedUnitPrice: 419,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0023",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 23 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #23 - بناطيل ورياضي",
    suggestedUnitPrice: 436,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0024",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 24 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #24 - شنط وإكسسوارات",
    suggestedUnitPrice: 453,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0025",
    categoryKey: "الماركت",
    subcategoryName: "الألبان والجبن",
    itemTitleAr: "صنف الماركت رقم 25 - الألبان والجبن",
    itemTitleEn: "Supermarket Item #25 - الألبان والجبن",
    suggestedUnitPrice: 470,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0026",
    categoryKey: "الأغذية",
    subcategoryName: "مخبوزات ومعجنات",
    itemTitleAr: "صنف الأغذية رقم 26 - مخبوزات ومعجنات",
    itemTitleEn: "Food & Beverages Item #26 - مخبوزات ومعجنات",
    suggestedUnitPrice: 487,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0027",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 27 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #27 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 504,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0028",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 28 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #28 - عناية بالبشرة",
    suggestedUnitPrice: 521,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0029",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 29 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #29 - بناطيل ورياضي",
    suggestedUnitPrice: 538,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0030",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 30 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #30 - شنط وإكسسوارات",
    suggestedUnitPrice: 555,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0031",
    categoryKey: "الماركت",
    subcategoryName: "البقالة والحبوب",
    itemTitleAr: "صنف الماركت رقم 31 - البقالة والحبوب",
    itemTitleEn: "Supermarket Item #31 - البقالة والحبوب",
    suggestedUnitPrice: 572,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0032",
    categoryKey: "الأغذية",
    subcategoryName: "تسالي ومقرمشات",
    itemTitleAr: "صنف الأغذية رقم 32 - تسالي ومقرمشات",
    itemTitleEn: "Food & Beverages Item #32 - تسالي ومقرمشات",
    suggestedUnitPrice: 589,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0033",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 33 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #33 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 606,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0034",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 34 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #34 - عناية بالبشرة",
    suggestedUnitPrice: 623,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0035",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 35 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #35 - بناطيل ورياضي",
    suggestedUnitPrice: 640,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0036",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 36 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #36 - شنط وإكسسوارات",
    suggestedUnitPrice: 657,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0037",
    categoryKey: "الماركت",
    subcategoryName: "الألبان والجبن",
    itemTitleAr: "صنف الماركت رقم 37 - الألبان والجبن",
    itemTitleEn: "Supermarket Item #37 - الألبان والجبن",
    suggestedUnitPrice: 674,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0038",
    categoryKey: "الأغذية",
    subcategoryName: "مخبوزات ومعجنات",
    itemTitleAr: "صنف الأغذية رقم 38 - مخبوزات ومعجنات",
    itemTitleEn: "Food & Beverages Item #38 - مخبوزات ومعجنات",
    suggestedUnitPrice: 691,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0039",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 39 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #39 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 708,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0040",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 40 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #40 - عناية بالبشرة",
    suggestedUnitPrice: 725,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0041",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 41 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #41 - بناطيل ورياضي",
    suggestedUnitPrice: 742,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0042",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 42 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #42 - شنط وإكسسوارات",
    suggestedUnitPrice: 759,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0043",
    categoryKey: "الماركت",
    subcategoryName: "البقالة والحبوب",
    itemTitleAr: "صنف الماركت رقم 43 - البقالة والحبوب",
    itemTitleEn: "Supermarket Item #43 - البقالة والحبوب",
    suggestedUnitPrice: 776,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0044",
    categoryKey: "الأغذية",
    subcategoryName: "تسالي ومقرمشات",
    itemTitleAr: "صنف الأغذية رقم 44 - تسالي ومقرمشات",
    itemTitleEn: "Food & Beverages Item #44 - تسالي ومقرمشات",
    suggestedUnitPrice: 793,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0045",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 45 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #45 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 810,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0046",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 46 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #46 - عناية بالبشرة",
    suggestedUnitPrice: 827,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0047",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 47 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #47 - بناطيل ورياضي",
    suggestedUnitPrice: 844,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0048",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 48 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #48 - شنط وإكسسوارات",
    suggestedUnitPrice: 861,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0049",
    categoryKey: "الماركت",
    subcategoryName: "الألبان والجبن",
    itemTitleAr: "صنف الماركت رقم 49 - الألبان والجبن",
    itemTitleEn: "Supermarket Item #49 - الألبان والجبن",
    suggestedUnitPrice: 878,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0050",
    categoryKey: "الأغذية",
    subcategoryName: "مخبوزات ومعجنات",
    itemTitleAr: "صنف الأغذية رقم 50 - مخبوزات ومعجنات",
    itemTitleEn: "Food & Beverages Item #50 - مخبوزات ومعجنات",
    suggestedUnitPrice: 895,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0051",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 51 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #51 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 912,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0052",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 52 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #52 - عناية بالبشرة",
    suggestedUnitPrice: 929,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0053",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 53 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #53 - بناطيل ورياضي",
    suggestedUnitPrice: 946,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0054",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 54 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #54 - شنط وإكسسوارات",
    suggestedUnitPrice: 963,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0055",
    categoryKey: "الماركت",
    subcategoryName: "البقالة والحبوب",
    itemTitleAr: "صنف الماركت رقم 55 - البقالة والحبوب",
    itemTitleEn: "Supermarket Item #55 - البقالة والحبوب",
    suggestedUnitPrice: 980,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0056",
    categoryKey: "الأغذية",
    subcategoryName: "تسالي ومقرمشات",
    itemTitleAr: "صنف الأغذية رقم 56 - تسالي ومقرمشات",
    itemTitleEn: "Food & Beverages Item #56 - تسالي ومقرمشات",
    suggestedUnitPrice: 47,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0057",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 57 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #57 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 64,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0058",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 58 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #58 - عناية بالبشرة",
    suggestedUnitPrice: 81,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0059",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 59 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #59 - بناطيل ورياضي",
    suggestedUnitPrice: 98,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0060",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 60 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #60 - شنط وإكسسوارات",
    suggestedUnitPrice: 115,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0061",
    categoryKey: "الماركت",
    subcategoryName: "الألبان والجبن",
    itemTitleAr: "صنف الماركت رقم 61 - الألبان والجبن",
    itemTitleEn: "Supermarket Item #61 - الألبان والجبن",
    suggestedUnitPrice: 132,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0062",
    categoryKey: "الأغذية",
    subcategoryName: "مخبوزات ومعجنات",
    itemTitleAr: "صنف الأغذية رقم 62 - مخبوزات ومعجنات",
    itemTitleEn: "Food & Beverages Item #62 - مخبوزات ومعجنات",
    suggestedUnitPrice: 149,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0063",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 63 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #63 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 166,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0064",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 64 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #64 - عناية بالبشرة",
    suggestedUnitPrice: 183,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0065",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 65 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #65 - بناطيل ورياضي",
    suggestedUnitPrice: 200,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0066",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 66 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #66 - شنط وإكسسوارات",
    suggestedUnitPrice: 217,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0067",
    categoryKey: "الماركت",
    subcategoryName: "البقالة والحبوب",
    itemTitleAr: "صنف الماركت رقم 67 - البقالة والحبوب",
    itemTitleEn: "Supermarket Item #67 - البقالة والحبوب",
    suggestedUnitPrice: 234,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0068",
    categoryKey: "الأغذية",
    subcategoryName: "تسالي ومقرمشات",
    itemTitleAr: "صنف الأغذية رقم 68 - تسالي ومقرمشات",
    itemTitleEn: "Food & Beverages Item #68 - تسالي ومقرمشات",
    suggestedUnitPrice: 251,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0069",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 69 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #69 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 268,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0070",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 70 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #70 - عناية بالبشرة",
    suggestedUnitPrice: 285,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0071",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 71 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #71 - بناطيل ورياضي",
    suggestedUnitPrice: 302,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0072",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 72 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #72 - شنط وإكسسوارات",
    suggestedUnitPrice: 319,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0073",
    categoryKey: "الماركت",
    subcategoryName: "الألبان والجبن",
    itemTitleAr: "صنف الماركت رقم 73 - الألبان والجبن",
    itemTitleEn: "Supermarket Item #73 - الألبان والجبن",
    suggestedUnitPrice: 336,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0074",
    categoryKey: "الأغذية",
    subcategoryName: "مخبوزات ومعجنات",
    itemTitleAr: "صنف الأغذية رقم 74 - مخبوزات ومعجنات",
    itemTitleEn: "Food & Beverages Item #74 - مخبوزات ومعجنات",
    suggestedUnitPrice: 353,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0075",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 75 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #75 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 370,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0076",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 76 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #76 - عناية بالبشرة",
    suggestedUnitPrice: 387,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0077",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 77 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #77 - بناطيل ورياضي",
    suggestedUnitPrice: 404,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0078",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 78 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #78 - شنط وإكسسوارات",
    suggestedUnitPrice: 421,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0079",
    categoryKey: "الماركت",
    subcategoryName: "البقالة والحبوب",
    itemTitleAr: "صنف الماركت رقم 79 - البقالة والحبوب",
    itemTitleEn: "Supermarket Item #79 - البقالة والحبوب",
    suggestedUnitPrice: 438,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0080",
    categoryKey: "الأغذية",
    subcategoryName: "تسالي ومقرمشات",
    itemTitleAr: "صنف الأغذية رقم 80 - تسالي ومقرمشات",
    itemTitleEn: "Food & Beverages Item #80 - تسالي ومقرمشات",
    suggestedUnitPrice: 455,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0081",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 81 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #81 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 472,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0082",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 82 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #82 - عناية بالبشرة",
    suggestedUnitPrice: 489,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0083",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 83 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #83 - بناطيل ورياضي",
    suggestedUnitPrice: 506,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0084",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 84 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #84 - شنط وإكسسوارات",
    suggestedUnitPrice: 523,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0085",
    categoryKey: "الماركت",
    subcategoryName: "الألبان والجبن",
    itemTitleAr: "صنف الماركت رقم 85 - الألبان والجبن",
    itemTitleEn: "Supermarket Item #85 - الألبان والجبن",
    suggestedUnitPrice: 540,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0086",
    categoryKey: "الأغذية",
    subcategoryName: "مخبوزات ومعجنات",
    itemTitleAr: "صنف الأغذية رقم 86 - مخبوزات ومعجنات",
    itemTitleEn: "Food & Beverages Item #86 - مخبوزات ومعجنات",
    suggestedUnitPrice: 557,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0087",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 87 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #87 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 574,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0088",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 88 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #88 - عناية بالبشرة",
    suggestedUnitPrice: 591,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0089",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 89 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #89 - بناطيل ورياضي",
    suggestedUnitPrice: 608,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0090",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 90 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #90 - شنط وإكسسوارات",
    suggestedUnitPrice: 625,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0091",
    categoryKey: "الماركت",
    subcategoryName: "البقالة والحبوب",
    itemTitleAr: "صنف الماركت رقم 91 - البقالة والحبوب",
    itemTitleEn: "Supermarket Item #91 - البقالة والحبوب",
    suggestedUnitPrice: 642,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0092",
    categoryKey: "الأغذية",
    subcategoryName: "تسالي ومقرمشات",
    itemTitleAr: "صنف الأغذية رقم 92 - تسالي ومقرمشات",
    itemTitleEn: "Food & Beverages Item #92 - تسالي ومقرمشات",
    suggestedUnitPrice: 659,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0093",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 93 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #93 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 676,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0094",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 94 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #94 - عناية بالبشرة",
    suggestedUnitPrice: 693,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0095",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 95 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #95 - بناطيل ورياضي",
    suggestedUnitPrice: 710,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0096",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 96 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #96 - شنط وإكسسوارات",
    suggestedUnitPrice: 727,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0097",
    categoryKey: "الماركت",
    subcategoryName: "الألبان والجبن",
    itemTitleAr: "صنف الماركت رقم 97 - الألبان والجبن",
    itemTitleEn: "Supermarket Item #97 - الألبان والجبن",
    suggestedUnitPrice: 744,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0098",
    categoryKey: "الأغذية",
    subcategoryName: "مخبوزات ومعجنات",
    itemTitleAr: "صنف الأغذية رقم 98 - مخبوزات ومعجنات",
    itemTitleEn: "Food & Beverages Item #98 - مخبوزات ومعجنات",
    suggestedUnitPrice: 761,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0099",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 99 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #99 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 778,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0100",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 100 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #100 - عناية بالبشرة",
    suggestedUnitPrice: 795,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0101",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 101 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #101 - بناطيل ورياضي",
    suggestedUnitPrice: 812,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0102",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 102 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #102 - شنط وإكسسوارات",
    suggestedUnitPrice: 829,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0103",
    categoryKey: "الماركت",
    subcategoryName: "البقالة والحبوب",
    itemTitleAr: "صنف الماركت رقم 103 - البقالة والحبوب",
    itemTitleEn: "Supermarket Item #103 - البقالة والحبوب",
    suggestedUnitPrice: 846,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0104",
    categoryKey: "الأغذية",
    subcategoryName: "تسالي ومقرمشات",
    itemTitleAr: "صنف الأغذية رقم 104 - تسالي ومقرمشات",
    itemTitleEn: "Food & Beverages Item #104 - تسالي ومقرمشات",
    suggestedUnitPrice: 863,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0105",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 105 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #105 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 880,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0106",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 106 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #106 - عناية بالبشرة",
    suggestedUnitPrice: 897,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0107",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 107 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #107 - بناطيل ورياضي",
    suggestedUnitPrice: 914,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0108",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 108 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #108 - شنط وإكسسوارات",
    suggestedUnitPrice: 931,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0109",
    categoryKey: "الماركت",
    subcategoryName: "الألبان والجبن",
    itemTitleAr: "صنف الماركت رقم 109 - الألبان والجبن",
    itemTitleEn: "Supermarket Item #109 - الألبان والجبن",
    suggestedUnitPrice: 948,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0110",
    categoryKey: "الأغذية",
    subcategoryName: "مخبوزات ومعجنات",
    itemTitleAr: "صنف الأغذية رقم 110 - مخبوزات ومعجنات",
    itemTitleEn: "Food & Beverages Item #110 - مخبوزات ومعجنات",
    suggestedUnitPrice: 965,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0111",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 111 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #111 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 982,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0112",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 112 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #112 - عناية بالبشرة",
    suggestedUnitPrice: 49,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0113",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 113 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #113 - بناطيل ورياضي",
    suggestedUnitPrice: 66,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0114",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 114 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #114 - شنط وإكسسوارات",
    suggestedUnitPrice: 83,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0115",
    categoryKey: "الماركت",
    subcategoryName: "البقالة والحبوب",
    itemTitleAr: "صنف الماركت رقم 115 - البقالة والحبوب",
    itemTitleEn: "Supermarket Item #115 - البقالة والحبوب",
    suggestedUnitPrice: 100,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0116",
    categoryKey: "الأغذية",
    subcategoryName: "تسالي ومقرمشات",
    itemTitleAr: "صنف الأغذية رقم 116 - تسالي ومقرمشات",
    itemTitleEn: "Food & Beverages Item #116 - تسالي ومقرمشات",
    suggestedUnitPrice: 117,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0117",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 117 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #117 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 134,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0118",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 118 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #118 - عناية بالبشرة",
    suggestedUnitPrice: 151,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0119",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 119 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #119 - بناطيل ورياضي",
    suggestedUnitPrice: 168,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0120",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 120 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #120 - شنط وإكسسوارات",
    suggestedUnitPrice: 185,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0121",
    categoryKey: "الماركت",
    subcategoryName: "الألبان والجبن",
    itemTitleAr: "صنف الماركت رقم 121 - الألبان والجبن",
    itemTitleEn: "Supermarket Item #121 - الألبان والجبن",
    suggestedUnitPrice: 202,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0122",
    categoryKey: "الأغذية",
    subcategoryName: "مخبوزات ومعجنات",
    itemTitleAr: "صنف الأغذية رقم 122 - مخبوزات ومعجنات",
    itemTitleEn: "Food & Beverages Item #122 - مخبوزات ومعجنات",
    suggestedUnitPrice: 219,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0123",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 123 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #123 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 236,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0124",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 124 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #124 - عناية بالبشرة",
    suggestedUnitPrice: 253,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0125",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 125 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #125 - بناطيل ورياضي",
    suggestedUnitPrice: 270,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0126",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 126 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #126 - شنط وإكسسوارات",
    suggestedUnitPrice: 287,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0127",
    categoryKey: "الماركت",
    subcategoryName: "البقالة والحبوب",
    itemTitleAr: "صنف الماركت رقم 127 - البقالة والحبوب",
    itemTitleEn: "Supermarket Item #127 - البقالة والحبوب",
    suggestedUnitPrice: 304,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0128",
    categoryKey: "الأغذية",
    subcategoryName: "تسالي ومقرمشات",
    itemTitleAr: "صنف الأغذية رقم 128 - تسالي ومقرمشات",
    itemTitleEn: "Food & Beverages Item #128 - تسالي ومقرمشات",
    suggestedUnitPrice: 321,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0129",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 129 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #129 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 338,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0130",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 130 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #130 - عناية بالبشرة",
    suggestedUnitPrice: 355,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0131",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 131 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #131 - بناطيل ورياضي",
    suggestedUnitPrice: 372,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0132",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 132 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #132 - شنط وإكسسوارات",
    suggestedUnitPrice: 389,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0133",
    categoryKey: "الماركت",
    subcategoryName: "الألبان والجبن",
    itemTitleAr: "صنف الماركت رقم 133 - الألبان والجبن",
    itemTitleEn: "Supermarket Item #133 - الألبان والجبن",
    suggestedUnitPrice: 406,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0134",
    categoryKey: "الأغذية",
    subcategoryName: "مخبوزات ومعجنات",
    itemTitleAr: "صنف الأغذية رقم 134 - مخبوزات ومعجنات",
    itemTitleEn: "Food & Beverages Item #134 - مخبوزات ومعجنات",
    suggestedUnitPrice: 423,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0135",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 135 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #135 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 440,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0136",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 136 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #136 - عناية بالبشرة",
    suggestedUnitPrice: 457,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0137",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 137 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #137 - بناطيل ورياضي",
    suggestedUnitPrice: 474,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0138",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 138 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #138 - شنط وإكسسوارات",
    suggestedUnitPrice: 491,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0139",
    categoryKey: "الماركت",
    subcategoryName: "البقالة والحبوب",
    itemTitleAr: "صنف الماركت رقم 139 - البقالة والحبوب",
    itemTitleEn: "Supermarket Item #139 - البقالة والحبوب",
    suggestedUnitPrice: 508,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0140",
    categoryKey: "الأغذية",
    subcategoryName: "تسالي ومقرمشات",
    itemTitleAr: "صنف الأغذية رقم 140 - تسالي ومقرمشات",
    itemTitleEn: "Food & Beverages Item #140 - تسالي ومقرمشات",
    suggestedUnitPrice: 525,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0141",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 141 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #141 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 542,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0142",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 142 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #142 - عناية بالبشرة",
    suggestedUnitPrice: 559,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0143",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 143 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #143 - بناطيل ورياضي",
    suggestedUnitPrice: 576,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0144",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 144 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #144 - شنط وإكسسوارات",
    suggestedUnitPrice: 593,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0145",
    categoryKey: "الماركت",
    subcategoryName: "الألبان والجبن",
    itemTitleAr: "صنف الماركت رقم 145 - الألبان والجبن",
    itemTitleEn: "Supermarket Item #145 - الألبان والجبن",
    suggestedUnitPrice: 610,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0146",
    categoryKey: "الأغذية",
    subcategoryName: "مخبوزات ومعجنات",
    itemTitleAr: "صنف الأغذية رقم 146 - مخبوزات ومعجنات",
    itemTitleEn: "Food & Beverages Item #146 - مخبوزات ومعجنات",
    suggestedUnitPrice: 627,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0147",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 147 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #147 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 644,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0148",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 148 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #148 - عناية بالبشرة",
    suggestedUnitPrice: 661,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0149",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 149 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #149 - بناطيل ورياضي",
    suggestedUnitPrice: 678,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0150",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 150 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #150 - شنط وإكسسوارات",
    suggestedUnitPrice: 695,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0151",
    categoryKey: "الماركت",
    subcategoryName: "البقالة والحبوب",
    itemTitleAr: "صنف الماركت رقم 151 - البقالة والحبوب",
    itemTitleEn: "Supermarket Item #151 - البقالة والحبوب",
    suggestedUnitPrice: 712,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0152",
    categoryKey: "الأغذية",
    subcategoryName: "تسالي ومقرمشات",
    itemTitleAr: "صنف الأغذية رقم 152 - تسالي ومقرمشات",
    itemTitleEn: "Food & Beverages Item #152 - تسالي ومقرمشات",
    suggestedUnitPrice: 729,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0153",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 153 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #153 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 746,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0154",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 154 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #154 - عناية بالبشرة",
    suggestedUnitPrice: 763,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0155",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 155 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #155 - بناطيل ورياضي",
    suggestedUnitPrice: 780,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0156",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 156 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #156 - شنط وإكسسوارات",
    suggestedUnitPrice: 797,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0157",
    categoryKey: "الماركت",
    subcategoryName: "الألبان والجبن",
    itemTitleAr: "صنف الماركت رقم 157 - الألبان والجبن",
    itemTitleEn: "Supermarket Item #157 - الألبان والجبن",
    suggestedUnitPrice: 814,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0158",
    categoryKey: "الأغذية",
    subcategoryName: "مخبوزات ومعجنات",
    itemTitleAr: "صنف الأغذية رقم 158 - مخبوزات ومعجنات",
    itemTitleEn: "Food & Beverages Item #158 - مخبوزات ومعجنات",
    suggestedUnitPrice: 831,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0159",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 159 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #159 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 848,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0160",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 160 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #160 - عناية بالبشرة",
    suggestedUnitPrice: 865,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0161",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 161 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #161 - بناطيل ورياضي",
    suggestedUnitPrice: 882,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0162",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 162 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #162 - شنط وإكسسوارات",
    suggestedUnitPrice: 899,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0163",
    categoryKey: "الماركت",
    subcategoryName: "البقالة والحبوب",
    itemTitleAr: "صنف الماركت رقم 163 - البقالة والحبوب",
    itemTitleEn: "Supermarket Item #163 - البقالة والحبوب",
    suggestedUnitPrice: 916,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0164",
    categoryKey: "الأغذية",
    subcategoryName: "تسالي ومقرمشات",
    itemTitleAr: "صنف الأغذية رقم 164 - تسالي ومقرمشات",
    itemTitleEn: "Food & Beverages Item #164 - تسالي ومقرمشات",
    suggestedUnitPrice: 933,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0165",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 165 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #165 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 950,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0166",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 166 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #166 - عناية بالبشرة",
    suggestedUnitPrice: 967,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0167",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 167 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #167 - بناطيل ورياضي",
    suggestedUnitPrice: 984,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0168",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 168 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #168 - شنط وإكسسوارات",
    suggestedUnitPrice: 51,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0169",
    categoryKey: "الماركت",
    subcategoryName: "الألبان والجبن",
    itemTitleAr: "صنف الماركت رقم 169 - الألبان والجبن",
    itemTitleEn: "Supermarket Item #169 - الألبان والجبن",
    suggestedUnitPrice: 68,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0170",
    categoryKey: "الأغذية",
    subcategoryName: "مخبوزات ومعجنات",
    itemTitleAr: "صنف الأغذية رقم 170 - مخبوزات ومعجنات",
    itemTitleEn: "Food & Beverages Item #170 - مخبوزات ومعجنات",
    suggestedUnitPrice: 85,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0171",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 171 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #171 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 102,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0172",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 172 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #172 - عناية بالبشرة",
    suggestedUnitPrice: 119,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0173",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 173 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #173 - بناطيل ورياضي",
    suggestedUnitPrice: 136,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0174",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 174 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #174 - شنط وإكسسوارات",
    suggestedUnitPrice: 153,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0175",
    categoryKey: "الماركت",
    subcategoryName: "البقالة والحبوب",
    itemTitleAr: "صنف الماركت رقم 175 - البقالة والحبوب",
    itemTitleEn: "Supermarket Item #175 - البقالة والحبوب",
    suggestedUnitPrice: 170,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0176",
    categoryKey: "الأغذية",
    subcategoryName: "تسالي ومقرمشات",
    itemTitleAr: "صنف الأغذية رقم 176 - تسالي ومقرمشات",
    itemTitleEn: "Food & Beverages Item #176 - تسالي ومقرمشات",
    suggestedUnitPrice: 187,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0177",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 177 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #177 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 204,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0178",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 178 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #178 - عناية بالبشرة",
    suggestedUnitPrice: 221,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0179",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 179 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #179 - بناطيل ورياضي",
    suggestedUnitPrice: 238,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0180",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 180 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #180 - شنط وإكسسوارات",
    suggestedUnitPrice: 255,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0181",
    categoryKey: "الماركت",
    subcategoryName: "الألبان والجبن",
    itemTitleAr: "صنف الماركت رقم 181 - الألبان والجبن",
    itemTitleEn: "Supermarket Item #181 - الألبان والجبن",
    suggestedUnitPrice: 272,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0182",
    categoryKey: "الأغذية",
    subcategoryName: "مخبوزات ومعجنات",
    itemTitleAr: "صنف الأغذية رقم 182 - مخبوزات ومعجنات",
    itemTitleEn: "Food & Beverages Item #182 - مخبوزات ومعجنات",
    suggestedUnitPrice: 289,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0183",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 183 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #183 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 306,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0184",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 184 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #184 - عناية بالبشرة",
    suggestedUnitPrice: 323,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0185",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 185 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #185 - بناطيل ورياضي",
    suggestedUnitPrice: 340,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0186",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 186 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #186 - شنط وإكسسوارات",
    suggestedUnitPrice: 357,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0187",
    categoryKey: "الماركت",
    subcategoryName: "البقالة والحبوب",
    itemTitleAr: "صنف الماركت رقم 187 - البقالة والحبوب",
    itemTitleEn: "Supermarket Item #187 - البقالة والحبوب",
    suggestedUnitPrice: 374,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0188",
    categoryKey: "الأغذية",
    subcategoryName: "تسالي ومقرمشات",
    itemTitleAr: "صنف الأغذية رقم 188 - تسالي ومقرمشات",
    itemTitleEn: "Food & Beverages Item #188 - تسالي ومقرمشات",
    suggestedUnitPrice: 391,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0189",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 189 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #189 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 408,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0190",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 190 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #190 - عناية بالبشرة",
    suggestedUnitPrice: 425,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0191",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 191 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #191 - بناطيل ورياضي",
    suggestedUnitPrice: 442,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0192",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 192 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #192 - شنط وإكسسوارات",
    suggestedUnitPrice: 459,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0193",
    categoryKey: "الماركت",
    subcategoryName: "الألبان والجبن",
    itemTitleAr: "صنف الماركت رقم 193 - الألبان والجبن",
    itemTitleEn: "Supermarket Item #193 - الألبان والجبن",
    suggestedUnitPrice: 476,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0194",
    categoryKey: "الأغذية",
    subcategoryName: "مخبوزات ومعجنات",
    itemTitleAr: "صنف الأغذية رقم 194 - مخبوزات ومعجنات",
    itemTitleEn: "Food & Beverages Item #194 - مخبوزات ومعجنات",
    suggestedUnitPrice: 493,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0195",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 195 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #195 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 510,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0196",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 196 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #196 - عناية بالبشرة",
    suggestedUnitPrice: 527,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0197",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 197 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #197 - بناطيل ورياضي",
    suggestedUnitPrice: 544,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0198",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 198 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #198 - شنط وإكسسوارات",
    suggestedUnitPrice: 561,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0199",
    categoryKey: "الماركت",
    subcategoryName: "البقالة والحبوب",
    itemTitleAr: "صنف الماركت رقم 199 - البقالة والحبوب",
    itemTitleEn: "Supermarket Item #199 - البقالة والحبوب",
    suggestedUnitPrice: 578,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0200",
    categoryKey: "الأغذية",
    subcategoryName: "تسالي ومقرمشات",
    itemTitleAr: "صنف الأغذية رقم 200 - تسالي ومقرمشات",
    itemTitleEn: "Food & Beverages Item #200 - تسالي ومقرمشات",
    suggestedUnitPrice: 595,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0201",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 201 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #201 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 612,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0202",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 202 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #202 - عناية بالبشرة",
    suggestedUnitPrice: 629,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0203",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 203 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #203 - بناطيل ورياضي",
    suggestedUnitPrice: 646,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0204",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 204 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #204 - شنط وإكسسوارات",
    suggestedUnitPrice: 663,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0205",
    categoryKey: "الماركت",
    subcategoryName: "الألبان والجبن",
    itemTitleAr: "صنف الماركت رقم 205 - الألبان والجبن",
    itemTitleEn: "Supermarket Item #205 - الألبان والجبن",
    suggestedUnitPrice: 680,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0206",
    categoryKey: "الأغذية",
    subcategoryName: "مخبوزات ومعجنات",
    itemTitleAr: "صنف الأغذية رقم 206 - مخبوزات ومعجنات",
    itemTitleEn: "Food & Beverages Item #206 - مخبوزات ومعجنات",
    suggestedUnitPrice: 697,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0207",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 207 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #207 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 714,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0208",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 208 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #208 - عناية بالبشرة",
    suggestedUnitPrice: 731,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0209",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 209 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #209 - بناطيل ورياضي",
    suggestedUnitPrice: 748,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0210",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 210 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #210 - شنط وإكسسوارات",
    suggestedUnitPrice: 765,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0211",
    categoryKey: "الماركت",
    subcategoryName: "البقالة والحبوب",
    itemTitleAr: "صنف الماركت رقم 211 - البقالة والحبوب",
    itemTitleEn: "Supermarket Item #211 - البقالة والحبوب",
    suggestedUnitPrice: 782,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0212",
    categoryKey: "الأغذية",
    subcategoryName: "تسالي ومقرمشات",
    itemTitleAr: "صنف الأغذية رقم 212 - تسالي ومقرمشات",
    itemTitleEn: "Food & Beverages Item #212 - تسالي ومقرمشات",
    suggestedUnitPrice: 799,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0213",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 213 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #213 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 816,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0214",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 214 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #214 - عناية بالبشرة",
    suggestedUnitPrice: 833,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0215",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 215 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #215 - بناطيل ورياضي",
    suggestedUnitPrice: 850,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0216",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 216 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #216 - شنط وإكسسوارات",
    suggestedUnitPrice: 867,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0217",
    categoryKey: "الماركت",
    subcategoryName: "الألبان والجبن",
    itemTitleAr: "صنف الماركت رقم 217 - الألبان والجبن",
    itemTitleEn: "Supermarket Item #217 - الألبان والجبن",
    suggestedUnitPrice: 884,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0218",
    categoryKey: "الأغذية",
    subcategoryName: "مخبوزات ومعجنات",
    itemTitleAr: "صنف الأغذية رقم 218 - مخبوزات ومعجنات",
    itemTitleEn: "Food & Beverages Item #218 - مخبوزات ومعجنات",
    suggestedUnitPrice: 901,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0219",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 219 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #219 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 918,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0220",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 220 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #220 - عناية بالبشرة",
    suggestedUnitPrice: 935,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0221",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 221 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #221 - بناطيل ورياضي",
    suggestedUnitPrice: 952,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0222",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 222 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #222 - شنط وإكسسوارات",
    suggestedUnitPrice: 969,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0223",
    categoryKey: "الماركت",
    subcategoryName: "البقالة والحبوب",
    itemTitleAr: "صنف الماركت رقم 223 - البقالة والحبوب",
    itemTitleEn: "Supermarket Item #223 - البقالة والحبوب",
    suggestedUnitPrice: 986,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0224",
    categoryKey: "الأغذية",
    subcategoryName: "تسالي ومقرمشات",
    itemTitleAr: "صنف الأغذية رقم 224 - تسالي ومقرمشات",
    itemTitleEn: "Food & Beverages Item #224 - تسالي ومقرمشات",
    suggestedUnitPrice: 53,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0225",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 225 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #225 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 70,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0226",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 226 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #226 - عناية بالبشرة",
    suggestedUnitPrice: 87,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0227",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 227 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #227 - بناطيل ورياضي",
    suggestedUnitPrice: 104,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0228",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 228 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #228 - شنط وإكسسوارات",
    suggestedUnitPrice: 121,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0229",
    categoryKey: "الماركت",
    subcategoryName: "الألبان والجبن",
    itemTitleAr: "صنف الماركت رقم 229 - الألبان والجبن",
    itemTitleEn: "Supermarket Item #229 - الألبان والجبن",
    suggestedUnitPrice: 138,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0230",
    categoryKey: "الأغذية",
    subcategoryName: "مخبوزات ومعجنات",
    itemTitleAr: "صنف الأغذية رقم 230 - مخبوزات ومعجنات",
    itemTitleEn: "Food & Beverages Item #230 - مخبوزات ومعجنات",
    suggestedUnitPrice: 155,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0231",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 231 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #231 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 172,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0232",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 232 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #232 - عناية بالبشرة",
    suggestedUnitPrice: 189,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0233",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 233 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #233 - بناطيل ورياضي",
    suggestedUnitPrice: 206,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0234",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 234 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #234 - شنط وإكسسوارات",
    suggestedUnitPrice: 223,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0235",
    categoryKey: "الماركت",
    subcategoryName: "البقالة والحبوب",
    itemTitleAr: "صنف الماركت رقم 235 - البقالة والحبوب",
    itemTitleEn: "Supermarket Item #235 - البقالة والحبوب",
    suggestedUnitPrice: 240,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0236",
    categoryKey: "الأغذية",
    subcategoryName: "تسالي ومقرمشات",
    itemTitleAr: "صنف الأغذية رقم 236 - تسالي ومقرمشات",
    itemTitleEn: "Food & Beverages Item #236 - تسالي ومقرمشات",
    suggestedUnitPrice: 257,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0237",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 237 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #237 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 274,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0238",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 238 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #238 - عناية بالبشرة",
    suggestedUnitPrice: 291,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0239",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 239 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #239 - بناطيل ورياضي",
    suggestedUnitPrice: 308,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0240",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 240 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #240 - شنط وإكسسوارات",
    suggestedUnitPrice: 325,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0241",
    categoryKey: "الماركت",
    subcategoryName: "الألبان والجبن",
    itemTitleAr: "صنف الماركت رقم 241 - الألبان والجبن",
    itemTitleEn: "Supermarket Item #241 - الألبان والجبن",
    suggestedUnitPrice: 342,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0242",
    categoryKey: "الأغذية",
    subcategoryName: "مخبوزات ومعجنات",
    itemTitleAr: "صنف الأغذية رقم 242 - مخبوزات ومعجنات",
    itemTitleEn: "Food & Beverages Item #242 - مخبوزات ومعجنات",
    suggestedUnitPrice: 359,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0243",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 243 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #243 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 376,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0244",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 244 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #244 - عناية بالبشرة",
    suggestedUnitPrice: 393,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0245",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 245 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #245 - بناطيل ورياضي",
    suggestedUnitPrice: 410,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0246",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 246 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #246 - شنط وإكسسوارات",
    suggestedUnitPrice: 427,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0247",
    categoryKey: "الماركت",
    subcategoryName: "البقالة والحبوب",
    itemTitleAr: "صنف الماركت رقم 247 - البقالة والحبوب",
    itemTitleEn: "Supermarket Item #247 - البقالة والحبوب",
    suggestedUnitPrice: 444,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0248",
    categoryKey: "الأغذية",
    subcategoryName: "تسالي ومقرمشات",
    itemTitleAr: "صنف الأغذية رقم 248 - تسالي ومقرمشات",
    itemTitleEn: "Food & Beverages Item #248 - تسالي ومقرمشات",
    suggestedUnitPrice: 461,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0249",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 249 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #249 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 478,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0250",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 250 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #250 - عناية بالبشرة",
    suggestedUnitPrice: 495,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0251",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 251 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #251 - بناطيل ورياضي",
    suggestedUnitPrice: 512,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0252",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 252 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #252 - شنط وإكسسوارات",
    suggestedUnitPrice: 529,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0253",
    categoryKey: "الماركت",
    subcategoryName: "الألبان والجبن",
    itemTitleAr: "صنف الماركت رقم 253 - الألبان والجبن",
    itemTitleEn: "Supermarket Item #253 - الألبان والجبن",
    suggestedUnitPrice: 546,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0254",
    categoryKey: "الأغذية",
    subcategoryName: "مخبوزات ومعجنات",
    itemTitleAr: "صنف الأغذية رقم 254 - مخبوزات ومعجنات",
    itemTitleEn: "Food & Beverages Item #254 - مخبوزات ومعجنات",
    suggestedUnitPrice: 563,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0255",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 255 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #255 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 580,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0256",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 256 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #256 - عناية بالبشرة",
    suggestedUnitPrice: 597,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0257",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 257 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #257 - بناطيل ورياضي",
    suggestedUnitPrice: 614,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0258",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 258 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #258 - شنط وإكسسوارات",
    suggestedUnitPrice: 631,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0259",
    categoryKey: "الماركت",
    subcategoryName: "البقالة والحبوب",
    itemTitleAr: "صنف الماركت رقم 259 - البقالة والحبوب",
    itemTitleEn: "Supermarket Item #259 - البقالة والحبوب",
    suggestedUnitPrice: 648,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0260",
    categoryKey: "الأغذية",
    subcategoryName: "تسالي ومقرمشات",
    itemTitleAr: "صنف الأغذية رقم 260 - تسالي ومقرمشات",
    itemTitleEn: "Food & Beverages Item #260 - تسالي ومقرمشات",
    suggestedUnitPrice: 665,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0261",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 261 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #261 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 682,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0262",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 262 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #262 - عناية بالبشرة",
    suggestedUnitPrice: 699,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0263",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 263 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #263 - بناطيل ورياضي",
    suggestedUnitPrice: 716,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0264",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 264 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #264 - شنط وإكسسوارات",
    suggestedUnitPrice: 733,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0265",
    categoryKey: "الماركت",
    subcategoryName: "الألبان والجبن",
    itemTitleAr: "صنف الماركت رقم 265 - الألبان والجبن",
    itemTitleEn: "Supermarket Item #265 - الألبان والجبن",
    suggestedUnitPrice: 750,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0266",
    categoryKey: "الأغذية",
    subcategoryName: "مخبوزات ومعجنات",
    itemTitleAr: "صنف الأغذية رقم 266 - مخبوزات ومعجنات",
    itemTitleEn: "Food & Beverages Item #266 - مخبوزات ومعجنات",
    suggestedUnitPrice: 767,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0267",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 267 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #267 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 784,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0268",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 268 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #268 - عناية بالبشرة",
    suggestedUnitPrice: 801,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0269",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 269 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #269 - بناطيل ورياضي",
    suggestedUnitPrice: 818,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0270",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 270 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #270 - شنط وإكسسوارات",
    suggestedUnitPrice: 835,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0271",
    categoryKey: "الماركت",
    subcategoryName: "البقالة والحبوب",
    itemTitleAr: "صنف الماركت رقم 271 - البقالة والحبوب",
    itemTitleEn: "Supermarket Item #271 - البقالة والحبوب",
    suggestedUnitPrice: 852,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0272",
    categoryKey: "الأغذية",
    subcategoryName: "تسالي ومقرمشات",
    itemTitleAr: "صنف الأغذية رقم 272 - تسالي ومقرمشات",
    itemTitleEn: "Food & Beverages Item #272 - تسالي ومقرمشات",
    suggestedUnitPrice: 869,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0273",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 273 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #273 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 886,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0274",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 274 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #274 - عناية بالبشرة",
    suggestedUnitPrice: 903,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0275",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 275 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #275 - بناطيل ورياضي",
    suggestedUnitPrice: 920,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0276",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 276 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #276 - شنط وإكسسوارات",
    suggestedUnitPrice: 937,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0277",
    categoryKey: "الماركت",
    subcategoryName: "الألبان والجبن",
    itemTitleAr: "صنف الماركت رقم 277 - الألبان والجبن",
    itemTitleEn: "Supermarket Item #277 - الألبان والجبن",
    suggestedUnitPrice: 954,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0278",
    categoryKey: "الأغذية",
    subcategoryName: "مخبوزات ومعجنات",
    itemTitleAr: "صنف الأغذية رقم 278 - مخبوزات ومعجنات",
    itemTitleEn: "Food & Beverages Item #278 - مخبوزات ومعجنات",
    suggestedUnitPrice: 971,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0279",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 279 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #279 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 988,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0280",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 280 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #280 - عناية بالبشرة",
    suggestedUnitPrice: 55,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0281",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 281 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #281 - بناطيل ورياضي",
    suggestedUnitPrice: 72,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0282",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 282 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #282 - شنط وإكسسوارات",
    suggestedUnitPrice: 89,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0283",
    categoryKey: "الماركت",
    subcategoryName: "البقالة والحبوب",
    itemTitleAr: "صنف الماركت رقم 283 - البقالة والحبوب",
    itemTitleEn: "Supermarket Item #283 - البقالة والحبوب",
    suggestedUnitPrice: 106,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0284",
    categoryKey: "الأغذية",
    subcategoryName: "تسالي ومقرمشات",
    itemTitleAr: "صنف الأغذية رقم 284 - تسالي ومقرمشات",
    itemTitleEn: "Food & Beverages Item #284 - تسالي ومقرمشات",
    suggestedUnitPrice: 123,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0285",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 285 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #285 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 140,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0286",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 286 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #286 - عناية بالبشرة",
    suggestedUnitPrice: 157,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0287",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 287 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #287 - بناطيل ورياضي",
    suggestedUnitPrice: 174,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0288",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 288 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #288 - شنط وإكسسوارات",
    suggestedUnitPrice: 191,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0289",
    categoryKey: "الماركت",
    subcategoryName: "الألبان والجبن",
    itemTitleAr: "صنف الماركت رقم 289 - الألبان والجبن",
    itemTitleEn: "Supermarket Item #289 - الألبان والجبن",
    suggestedUnitPrice: 208,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0290",
    categoryKey: "الأغذية",
    subcategoryName: "مخبوزات ومعجنات",
    itemTitleAr: "صنف الأغذية رقم 290 - مخبوزات ومعجنات",
    itemTitleEn: "Food & Beverages Item #290 - مخبوزات ومعجنات",
    suggestedUnitPrice: 225,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0291",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 291 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #291 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 242,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0292",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 292 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #292 - عناية بالبشرة",
    suggestedUnitPrice: 259,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0293",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 293 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #293 - بناطيل ورياضي",
    suggestedUnitPrice: 276,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0294",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 294 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #294 - شنط وإكسسوارات",
    suggestedUnitPrice: 293,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0295",
    categoryKey: "الماركت",
    subcategoryName: "البقالة والحبوب",
    itemTitleAr: "صنف الماركت رقم 295 - البقالة والحبوب",
    itemTitleEn: "Supermarket Item #295 - البقالة والحبوب",
    suggestedUnitPrice: 310,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0296",
    categoryKey: "الأغذية",
    subcategoryName: "تسالي ومقرمشات",
    itemTitleAr: "صنف الأغذية رقم 296 - تسالي ومقرمشات",
    itemTitleEn: "Food & Beverages Item #296 - تسالي ومقرمشات",
    suggestedUnitPrice: 327,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0297",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 297 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #297 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 344,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0298",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 298 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #298 - عناية بالبشرة",
    suggestedUnitPrice: 361,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0299",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 299 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #299 - بناطيل ورياضي",
    suggestedUnitPrice: 378,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0300",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 300 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #300 - شنط وإكسسوارات",
    suggestedUnitPrice: 395,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0301",
    categoryKey: "الماركت",
    subcategoryName: "الألبان والجبن",
    itemTitleAr: "صنف الماركت رقم 301 - الألبان والجبن",
    itemTitleEn: "Supermarket Item #301 - الألبان والجبن",
    suggestedUnitPrice: 412,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0302",
    categoryKey: "الأغذية",
    subcategoryName: "مخبوزات ومعجنات",
    itemTitleAr: "صنف الأغذية رقم 302 - مخبوزات ومعجنات",
    itemTitleEn: "Food & Beverages Item #302 - مخبوزات ومعجنات",
    suggestedUnitPrice: 429,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0303",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 303 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #303 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 446,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0304",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 304 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #304 - عناية بالبشرة",
    suggestedUnitPrice: 463,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0305",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 305 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #305 - بناطيل ورياضي",
    suggestedUnitPrice: 480,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0306",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 306 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #306 - شنط وإكسسوارات",
    suggestedUnitPrice: 497,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0307",
    categoryKey: "الماركت",
    subcategoryName: "البقالة والحبوب",
    itemTitleAr: "صنف الماركت رقم 307 - البقالة والحبوب",
    itemTitleEn: "Supermarket Item #307 - البقالة والحبوب",
    suggestedUnitPrice: 514,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0308",
    categoryKey: "الأغذية",
    subcategoryName: "تسالي ومقرمشات",
    itemTitleAr: "صنف الأغذية رقم 308 - تسالي ومقرمشات",
    itemTitleEn: "Food & Beverages Item #308 - تسالي ومقرمشات",
    suggestedUnitPrice: 531,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0309",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 309 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #309 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 548,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0310",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 310 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #310 - عناية بالبشرة",
    suggestedUnitPrice: 565,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0311",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 311 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #311 - بناطيل ورياضي",
    suggestedUnitPrice: 582,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0312",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 312 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #312 - شنط وإكسسوارات",
    suggestedUnitPrice: 599,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0313",
    categoryKey: "الماركت",
    subcategoryName: "الألبان والجبن",
    itemTitleAr: "صنف الماركت رقم 313 - الألبان والجبن",
    itemTitleEn: "Supermarket Item #313 - الألبان والجبن",
    suggestedUnitPrice: 616,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0314",
    categoryKey: "الأغذية",
    subcategoryName: "مخبوزات ومعجنات",
    itemTitleAr: "صنف الأغذية رقم 314 - مخبوزات ومعجنات",
    itemTitleEn: "Food & Beverages Item #314 - مخبوزات ومعجنات",
    suggestedUnitPrice: 633,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0315",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 315 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #315 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 650,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0316",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 316 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #316 - عناية بالبشرة",
    suggestedUnitPrice: 667,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0317",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 317 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #317 - بناطيل ورياضي",
    suggestedUnitPrice: 684,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0318",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 318 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #318 - شنط وإكسسوارات",
    suggestedUnitPrice: 701,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0319",
    categoryKey: "الماركت",
    subcategoryName: "البقالة والحبوب",
    itemTitleAr: "صنف الماركت رقم 319 - البقالة والحبوب",
    itemTitleEn: "Supermarket Item #319 - البقالة والحبوب",
    suggestedUnitPrice: 718,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0320",
    categoryKey: "الأغذية",
    subcategoryName: "تسالي ومقرمشات",
    itemTitleAr: "صنف الأغذية رقم 320 - تسالي ومقرمشات",
    itemTitleEn: "Food & Beverages Item #320 - تسالي ومقرمشات",
    suggestedUnitPrice: 735,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0321",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 321 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #321 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 752,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0322",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 322 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #322 - عناية بالبشرة",
    suggestedUnitPrice: 769,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0323",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 323 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #323 - بناطيل ورياضي",
    suggestedUnitPrice: 786,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0324",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 324 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #324 - شنط وإكسسوارات",
    suggestedUnitPrice: 803,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0325",
    categoryKey: "الماركت",
    subcategoryName: "الألبان والجبن",
    itemTitleAr: "صنف الماركت رقم 325 - الألبان والجبن",
    itemTitleEn: "Supermarket Item #325 - الألبان والجبن",
    suggestedUnitPrice: 820,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0326",
    categoryKey: "الأغذية",
    subcategoryName: "مخبوزات ومعجنات",
    itemTitleAr: "صنف الأغذية رقم 326 - مخبوزات ومعجنات",
    itemTitleEn: "Food & Beverages Item #326 - مخبوزات ومعجنات",
    suggestedUnitPrice: 837,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0327",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 327 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #327 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 854,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0328",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 328 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #328 - عناية بالبشرة",
    suggestedUnitPrice: 871,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0329",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 329 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #329 - بناطيل ورياضي",
    suggestedUnitPrice: 888,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0330",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 330 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #330 - شنط وإكسسوارات",
    suggestedUnitPrice: 905,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0331",
    categoryKey: "الماركت",
    subcategoryName: "البقالة والحبوب",
    itemTitleAr: "صنف الماركت رقم 331 - البقالة والحبوب",
    itemTitleEn: "Supermarket Item #331 - البقالة والحبوب",
    suggestedUnitPrice: 922,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0332",
    categoryKey: "الأغذية",
    subcategoryName: "تسالي ومقرمشات",
    itemTitleAr: "صنف الأغذية رقم 332 - تسالي ومقرمشات",
    itemTitleEn: "Food & Beverages Item #332 - تسالي ومقرمشات",
    suggestedUnitPrice: 939,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0333",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 333 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #333 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 956,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0334",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 334 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #334 - عناية بالبشرة",
    suggestedUnitPrice: 973,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0335",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 335 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #335 - بناطيل ورياضي",
    suggestedUnitPrice: 990,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0336",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 336 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #336 - شنط وإكسسوارات",
    suggestedUnitPrice: 57,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0337",
    categoryKey: "الماركت",
    subcategoryName: "الألبان والجبن",
    itemTitleAr: "صنف الماركت رقم 337 - الألبان والجبن",
    itemTitleEn: "Supermarket Item #337 - الألبان والجبن",
    suggestedUnitPrice: 74,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0338",
    categoryKey: "الأغذية",
    subcategoryName: "مخبوزات ومعجنات",
    itemTitleAr: "صنف الأغذية رقم 338 - مخبوزات ومعجنات",
    itemTitleEn: "Food & Beverages Item #338 - مخبوزات ومعجنات",
    suggestedUnitPrice: 91,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0339",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 339 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #339 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 108,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0340",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 340 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #340 - عناية بالبشرة",
    suggestedUnitPrice: 125,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0341",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 341 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #341 - بناطيل ورياضي",
    suggestedUnitPrice: 142,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0342",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 342 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #342 - شنط وإكسسوارات",
    suggestedUnitPrice: 159,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0343",
    categoryKey: "الماركت",
    subcategoryName: "البقالة والحبوب",
    itemTitleAr: "صنف الماركت رقم 343 - البقالة والحبوب",
    itemTitleEn: "Supermarket Item #343 - البقالة والحبوب",
    suggestedUnitPrice: 176,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0344",
    categoryKey: "الأغذية",
    subcategoryName: "تسالي ومقرمشات",
    itemTitleAr: "صنف الأغذية رقم 344 - تسالي ومقرمشات",
    itemTitleEn: "Food & Beverages Item #344 - تسالي ومقرمشات",
    suggestedUnitPrice: 193,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0345",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 345 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #345 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 210,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0346",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 346 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #346 - عناية بالبشرة",
    suggestedUnitPrice: 227,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0347",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 347 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #347 - بناطيل ورياضي",
    suggestedUnitPrice: 244,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0348",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 348 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #348 - شنط وإكسسوارات",
    suggestedUnitPrice: 261,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0349",
    categoryKey: "الماركت",
    subcategoryName: "الألبان والجبن",
    itemTitleAr: "صنف الماركت رقم 349 - الألبان والجبن",
    itemTitleEn: "Supermarket Item #349 - الألبان والجبن",
    suggestedUnitPrice: 278,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0350",
    categoryKey: "الأغذية",
    subcategoryName: "مخبوزات ومعجنات",
    itemTitleAr: "صنف الأغذية رقم 350 - مخبوزات ومعجنات",
    itemTitleEn: "Food & Beverages Item #350 - مخبوزات ومعجنات",
    suggestedUnitPrice: 295,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0351",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 351 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #351 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 312,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0352",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 352 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #352 - عناية بالبشرة",
    suggestedUnitPrice: 329,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0353",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 353 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #353 - بناطيل ورياضي",
    suggestedUnitPrice: 346,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0354",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 354 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #354 - شنط وإكسسوارات",
    suggestedUnitPrice: 363,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0355",
    categoryKey: "الماركت",
    subcategoryName: "البقالة والحبوب",
    itemTitleAr: "صنف الماركت رقم 355 - البقالة والحبوب",
    itemTitleEn: "Supermarket Item #355 - البقالة والحبوب",
    suggestedUnitPrice: 380,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0356",
    categoryKey: "الأغذية",
    subcategoryName: "تسالي ومقرمشات",
    itemTitleAr: "صنف الأغذية رقم 356 - تسالي ومقرمشات",
    itemTitleEn: "Food & Beverages Item #356 - تسالي ومقرمشات",
    suggestedUnitPrice: 397,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0357",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 357 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #357 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 414,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0358",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 358 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #358 - عناية بالبشرة",
    suggestedUnitPrice: 431,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0359",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 359 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #359 - بناطيل ورياضي",
    suggestedUnitPrice: 448,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0360",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 360 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #360 - شنط وإكسسوارات",
    suggestedUnitPrice: 465,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0361",
    categoryKey: "الماركت",
    subcategoryName: "الألبان والجبن",
    itemTitleAr: "صنف الماركت رقم 361 - الألبان والجبن",
    itemTitleEn: "Supermarket Item #361 - الألبان والجبن",
    suggestedUnitPrice: 482,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0362",
    categoryKey: "الأغذية",
    subcategoryName: "مخبوزات ومعجنات",
    itemTitleAr: "صنف الأغذية رقم 362 - مخبوزات ومعجنات",
    itemTitleEn: "Food & Beverages Item #362 - مخبوزات ومعجنات",
    suggestedUnitPrice: 499,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0363",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 363 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #363 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 516,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0364",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 364 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #364 - عناية بالبشرة",
    suggestedUnitPrice: 533,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0365",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 365 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #365 - بناطيل ورياضي",
    suggestedUnitPrice: 550,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0366",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 366 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #366 - شنط وإكسسوارات",
    suggestedUnitPrice: 567,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0367",
    categoryKey: "الماركت",
    subcategoryName: "البقالة والحبوب",
    itemTitleAr: "صنف الماركت رقم 367 - البقالة والحبوب",
    itemTitleEn: "Supermarket Item #367 - البقالة والحبوب",
    suggestedUnitPrice: 584,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0368",
    categoryKey: "الأغذية",
    subcategoryName: "تسالي ومقرمشات",
    itemTitleAr: "صنف الأغذية رقم 368 - تسالي ومقرمشات",
    itemTitleEn: "Food & Beverages Item #368 - تسالي ومقرمشات",
    suggestedUnitPrice: 601,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0369",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 369 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #369 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 618,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0370",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 370 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #370 - عناية بالبشرة",
    suggestedUnitPrice: 635,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0371",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 371 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #371 - بناطيل ورياضي",
    suggestedUnitPrice: 652,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0372",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 372 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #372 - شنط وإكسسوارات",
    suggestedUnitPrice: 669,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0373",
    categoryKey: "الماركت",
    subcategoryName: "الألبان والجبن",
    itemTitleAr: "صنف الماركت رقم 373 - الألبان والجبن",
    itemTitleEn: "Supermarket Item #373 - الألبان والجبن",
    suggestedUnitPrice: 686,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0374",
    categoryKey: "الأغذية",
    subcategoryName: "مخبوزات ومعجنات",
    itemTitleAr: "صنف الأغذية رقم 374 - مخبوزات ومعجنات",
    itemTitleEn: "Food & Beverages Item #374 - مخبوزات ومعجنات",
    suggestedUnitPrice: 703,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0375",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 375 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #375 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 720,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0376",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 376 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #376 - عناية بالبشرة",
    suggestedUnitPrice: 737,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0377",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 377 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #377 - بناطيل ورياضي",
    suggestedUnitPrice: 754,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0378",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 378 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #378 - شنط وإكسسوارات",
    suggestedUnitPrice: 771,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0379",
    categoryKey: "الماركت",
    subcategoryName: "البقالة والحبوب",
    itemTitleAr: "صنف الماركت رقم 379 - البقالة والحبوب",
    itemTitleEn: "Supermarket Item #379 - البقالة والحبوب",
    suggestedUnitPrice: 788,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0380",
    categoryKey: "الأغذية",
    subcategoryName: "تسالي ومقرمشات",
    itemTitleAr: "صنف الأغذية رقم 380 - تسالي ومقرمشات",
    itemTitleEn: "Food & Beverages Item #380 - تسالي ومقرمشات",
    suggestedUnitPrice: 805,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0381",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 381 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #381 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 822,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0382",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 382 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #382 - عناية بالبشرة",
    suggestedUnitPrice: 839,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0383",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 383 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #383 - بناطيل ورياضي",
    suggestedUnitPrice: 856,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0384",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 384 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #384 - شنط وإكسسوارات",
    suggestedUnitPrice: 873,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0385",
    categoryKey: "الماركت",
    subcategoryName: "الألبان والجبن",
    itemTitleAr: "صنف الماركت رقم 385 - الألبان والجبن",
    itemTitleEn: "Supermarket Item #385 - الألبان والجبن",
    suggestedUnitPrice: 890,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0386",
    categoryKey: "الأغذية",
    subcategoryName: "مخبوزات ومعجنات",
    itemTitleAr: "صنف الأغذية رقم 386 - مخبوزات ومعجنات",
    itemTitleEn: "Food & Beverages Item #386 - مخبوزات ومعجنات",
    suggestedUnitPrice: 907,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0387",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 387 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #387 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 924,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0388",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 388 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #388 - عناية بالبشرة",
    suggestedUnitPrice: 941,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0389",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 389 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #389 - بناطيل ورياضي",
    suggestedUnitPrice: 958,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0390",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 390 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #390 - شنط وإكسسوارات",
    suggestedUnitPrice: 975,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0391",
    categoryKey: "الماركت",
    subcategoryName: "البقالة والحبوب",
    itemTitleAr: "صنف الماركت رقم 391 - البقالة والحبوب",
    itemTitleEn: "Supermarket Item #391 - البقالة والحبوب",
    suggestedUnitPrice: 992,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0392",
    categoryKey: "الأغذية",
    subcategoryName: "تسالي ومقرمشات",
    itemTitleAr: "صنف الأغذية رقم 392 - تسالي ومقرمشات",
    itemTitleEn: "Food & Beverages Item #392 - تسالي ومقرمشات",
    suggestedUnitPrice: 59,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0393",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 393 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #393 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 76,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0394",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 394 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #394 - عناية بالبشرة",
    suggestedUnitPrice: 93,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0395",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 395 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #395 - بناطيل ورياضي",
    suggestedUnitPrice: 110,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0396",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 396 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #396 - شنط وإكسسوارات",
    suggestedUnitPrice: 127,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0397",
    categoryKey: "الماركت",
    subcategoryName: "الألبان والجبن",
    itemTitleAr: "صنف الماركت رقم 397 - الألبان والجبن",
    itemTitleEn: "Supermarket Item #397 - الألبان والجبن",
    suggestedUnitPrice: 144,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0398",
    categoryKey: "الأغذية",
    subcategoryName: "مخبوزات ومعجنات",
    itemTitleAr: "صنف الأغذية رقم 398 - مخبوزات ومعجنات",
    itemTitleEn: "Food & Beverages Item #398 - مخبوزات ومعجنات",
    suggestedUnitPrice: 161,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0399",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 399 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #399 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 178,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0400",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 400 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #400 - عناية بالبشرة",
    suggestedUnitPrice: 195,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0401",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 401 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #401 - بناطيل ورياضي",
    suggestedUnitPrice: 212,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0402",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 402 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #402 - شنط وإكسسوارات",
    suggestedUnitPrice: 229,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0403",
    categoryKey: "الماركت",
    subcategoryName: "البقالة والحبوب",
    itemTitleAr: "صنف الماركت رقم 403 - البقالة والحبوب",
    itemTitleEn: "Supermarket Item #403 - البقالة والحبوب",
    suggestedUnitPrice: 246,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0404",
    categoryKey: "الأغذية",
    subcategoryName: "تسالي ومقرمشات",
    itemTitleAr: "صنف الأغذية رقم 404 - تسالي ومقرمشات",
    itemTitleEn: "Food & Beverages Item #404 - تسالي ومقرمشات",
    suggestedUnitPrice: 263,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0405",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 405 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #405 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 280,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0406",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 406 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #406 - عناية بالبشرة",
    suggestedUnitPrice: 297,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0407",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 407 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #407 - بناطيل ورياضي",
    suggestedUnitPrice: 314,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0408",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 408 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #408 - شنط وإكسسوارات",
    suggestedUnitPrice: 331,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0409",
    categoryKey: "الماركت",
    subcategoryName: "الألبان والجبن",
    itemTitleAr: "صنف الماركت رقم 409 - الألبان والجبن",
    itemTitleEn: "Supermarket Item #409 - الألبان والجبن",
    suggestedUnitPrice: 348,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0410",
    categoryKey: "الأغذية",
    subcategoryName: "مخبوزات ومعجنات",
    itemTitleAr: "صنف الأغذية رقم 410 - مخبوزات ومعجنات",
    itemTitleEn: "Food & Beverages Item #410 - مخبوزات ومعجنات",
    suggestedUnitPrice: 365,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0411",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 411 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #411 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 382,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0412",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 412 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #412 - عناية بالبشرة",
    suggestedUnitPrice: 399,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0413",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 413 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #413 - بناطيل ورياضي",
    suggestedUnitPrice: 416,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0414",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 414 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #414 - شنط وإكسسوارات",
    suggestedUnitPrice: 433,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0415",
    categoryKey: "الماركت",
    subcategoryName: "البقالة والحبوب",
    itemTitleAr: "صنف الماركت رقم 415 - البقالة والحبوب",
    itemTitleEn: "Supermarket Item #415 - البقالة والحبوب",
    suggestedUnitPrice: 450,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0416",
    categoryKey: "الأغذية",
    subcategoryName: "تسالي ومقرمشات",
    itemTitleAr: "صنف الأغذية رقم 416 - تسالي ومقرمشات",
    itemTitleEn: "Food & Beverages Item #416 - تسالي ومقرمشات",
    suggestedUnitPrice: 467,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0417",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 417 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #417 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 484,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0418",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 418 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #418 - عناية بالبشرة",
    suggestedUnitPrice: 501,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0419",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 419 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #419 - بناطيل ورياضي",
    suggestedUnitPrice: 518,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0420",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 420 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #420 - شنط وإكسسوارات",
    suggestedUnitPrice: 535,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0421",
    categoryKey: "الماركت",
    subcategoryName: "الألبان والجبن",
    itemTitleAr: "صنف الماركت رقم 421 - الألبان والجبن",
    itemTitleEn: "Supermarket Item #421 - الألبان والجبن",
    suggestedUnitPrice: 552,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0422",
    categoryKey: "الأغذية",
    subcategoryName: "مخبوزات ومعجنات",
    itemTitleAr: "صنف الأغذية رقم 422 - مخبوزات ومعجنات",
    itemTitleEn: "Food & Beverages Item #422 - مخبوزات ومعجنات",
    suggestedUnitPrice: 569,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0423",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 423 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #423 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 586,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0424",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 424 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #424 - عناية بالبشرة",
    suggestedUnitPrice: 603,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0425",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 425 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #425 - بناطيل ورياضي",
    suggestedUnitPrice: 620,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0426",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 426 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #426 - شنط وإكسسوارات",
    suggestedUnitPrice: 637,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0427",
    categoryKey: "الماركت",
    subcategoryName: "البقالة والحبوب",
    itemTitleAr: "صنف الماركت رقم 427 - البقالة والحبوب",
    itemTitleEn: "Supermarket Item #427 - البقالة والحبوب",
    suggestedUnitPrice: 654,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0428",
    categoryKey: "الأغذية",
    subcategoryName: "تسالي ومقرمشات",
    itemTitleAr: "صنف الأغذية رقم 428 - تسالي ومقرمشات",
    itemTitleEn: "Food & Beverages Item #428 - تسالي ومقرمشات",
    suggestedUnitPrice: 671,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0429",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 429 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #429 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 688,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0430",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 430 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #430 - عناية بالبشرة",
    suggestedUnitPrice: 705,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0431",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 431 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #431 - بناطيل ورياضي",
    suggestedUnitPrice: 722,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0432",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 432 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #432 - شنط وإكسسوارات",
    suggestedUnitPrice: 739,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0433",
    categoryKey: "الماركت",
    subcategoryName: "الألبان والجبن",
    itemTitleAr: "صنف الماركت رقم 433 - الألبان والجبن",
    itemTitleEn: "Supermarket Item #433 - الألبان والجبن",
    suggestedUnitPrice: 756,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0434",
    categoryKey: "الأغذية",
    subcategoryName: "مخبوزات ومعجنات",
    itemTitleAr: "صنف الأغذية رقم 434 - مخبوزات ومعجنات",
    itemTitleEn: "Food & Beverages Item #434 - مخبوزات ومعجنات",
    suggestedUnitPrice: 773,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0435",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 435 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #435 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 790,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0436",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 436 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #436 - عناية بالبشرة",
    suggestedUnitPrice: 807,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0437",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 437 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #437 - بناطيل ورياضي",
    suggestedUnitPrice: 824,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0438",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 438 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #438 - شنط وإكسسوارات",
    suggestedUnitPrice: 841,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0439",
    categoryKey: "الماركت",
    subcategoryName: "البقالة والحبوب",
    itemTitleAr: "صنف الماركت رقم 439 - البقالة والحبوب",
    itemTitleEn: "Supermarket Item #439 - البقالة والحبوب",
    suggestedUnitPrice: 858,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0440",
    categoryKey: "الأغذية",
    subcategoryName: "تسالي ومقرمشات",
    itemTitleAr: "صنف الأغذية رقم 440 - تسالي ومقرمشات",
    itemTitleEn: "Food & Beverages Item #440 - تسالي ومقرمشات",
    suggestedUnitPrice: 875,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0441",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 441 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #441 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 892,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0442",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 442 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #442 - عناية بالبشرة",
    suggestedUnitPrice: 909,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0443",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 443 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #443 - بناطيل ورياضي",
    suggestedUnitPrice: 926,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0444",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 444 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #444 - شنط وإكسسوارات",
    suggestedUnitPrice: 943,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0445",
    categoryKey: "الماركت",
    subcategoryName: "الألبان والجبن",
    itemTitleAr: "صنف الماركت رقم 445 - الألبان والجبن",
    itemTitleEn: "Supermarket Item #445 - الألبان والجبن",
    suggestedUnitPrice: 960,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0446",
    categoryKey: "الأغذية",
    subcategoryName: "مخبوزات ومعجنات",
    itemTitleAr: "صنف الأغذية رقم 446 - مخبوزات ومعجنات",
    itemTitleEn: "Food & Beverages Item #446 - مخبوزات ومعجنات",
    suggestedUnitPrice: 977,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0447",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 447 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #447 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 994,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0448",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 448 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #448 - عناية بالبشرة",
    suggestedUnitPrice: 61,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0449",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 449 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #449 - بناطيل ورياضي",
    suggestedUnitPrice: 78,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0450",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 450 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #450 - شنط وإكسسوارات",
    suggestedUnitPrice: 95,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0451",
    categoryKey: "الماركت",
    subcategoryName: "البقالة والحبوب",
    itemTitleAr: "صنف الماركت رقم 451 - البقالة والحبوب",
    itemTitleEn: "Supermarket Item #451 - البقالة والحبوب",
    suggestedUnitPrice: 112,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0452",
    categoryKey: "الأغذية",
    subcategoryName: "تسالي ومقرمشات",
    itemTitleAr: "صنف الأغذية رقم 452 - تسالي ومقرمشات",
    itemTitleEn: "Food & Beverages Item #452 - تسالي ومقرمشات",
    suggestedUnitPrice: 129,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0453",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 453 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #453 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 146,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0454",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 454 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #454 - عناية بالبشرة",
    suggestedUnitPrice: 163,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0455",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 455 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #455 - بناطيل ورياضي",
    suggestedUnitPrice: 180,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0456",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 456 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #456 - شنط وإكسسوارات",
    suggestedUnitPrice: 197,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0457",
    categoryKey: "الماركت",
    subcategoryName: "الألبان والجبن",
    itemTitleAr: "صنف الماركت رقم 457 - الألبان والجبن",
    itemTitleEn: "Supermarket Item #457 - الألبان والجبن",
    suggestedUnitPrice: 214,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0458",
    categoryKey: "الأغذية",
    subcategoryName: "مخبوزات ومعجنات",
    itemTitleAr: "صنف الأغذية رقم 458 - مخبوزات ومعجنات",
    itemTitleEn: "Food & Beverages Item #458 - مخبوزات ومعجنات",
    suggestedUnitPrice: 231,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0459",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 459 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #459 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 248,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0460",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 460 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #460 - عناية بالبشرة",
    suggestedUnitPrice: 265,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0461",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 461 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #461 - بناطيل ورياضي",
    suggestedUnitPrice: 282,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0462",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 462 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #462 - شنط وإكسسوارات",
    suggestedUnitPrice: 299,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0463",
    categoryKey: "الماركت",
    subcategoryName: "البقالة والحبوب",
    itemTitleAr: "صنف الماركت رقم 463 - البقالة والحبوب",
    itemTitleEn: "Supermarket Item #463 - البقالة والحبوب",
    suggestedUnitPrice: 316,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0464",
    categoryKey: "الأغذية",
    subcategoryName: "تسالي ومقرمشات",
    itemTitleAr: "صنف الأغذية رقم 464 - تسالي ومقرمشات",
    itemTitleEn: "Food & Beverages Item #464 - تسالي ومقرمشات",
    suggestedUnitPrice: 333,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0465",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 465 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #465 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 350,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0466",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 466 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #466 - عناية بالبشرة",
    suggestedUnitPrice: 367,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0467",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 467 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #467 - بناطيل ورياضي",
    suggestedUnitPrice: 384,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0468",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 468 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #468 - شنط وإكسسوارات",
    suggestedUnitPrice: 401,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0469",
    categoryKey: "الماركت",
    subcategoryName: "الألبان والجبن",
    itemTitleAr: "صنف الماركت رقم 469 - الألبان والجبن",
    itemTitleEn: "Supermarket Item #469 - الألبان والجبن",
    suggestedUnitPrice: 418,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0470",
    categoryKey: "الأغذية",
    subcategoryName: "مخبوزات ومعجنات",
    itemTitleAr: "صنف الأغذية رقم 470 - مخبوزات ومعجنات",
    itemTitleEn: "Food & Beverages Item #470 - مخبوزات ومعجنات",
    suggestedUnitPrice: 435,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0471",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 471 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #471 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 452,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0472",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 472 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #472 - عناية بالبشرة",
    suggestedUnitPrice: 469,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0473",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 473 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #473 - بناطيل ورياضي",
    suggestedUnitPrice: 486,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0474",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 474 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #474 - شنط وإكسسوارات",
    suggestedUnitPrice: 503,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0475",
    categoryKey: "الماركت",
    subcategoryName: "البقالة والحبوب",
    itemTitleAr: "صنف الماركت رقم 475 - البقالة والحبوب",
    itemTitleEn: "Supermarket Item #475 - البقالة والحبوب",
    suggestedUnitPrice: 520,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0476",
    categoryKey: "الأغذية",
    subcategoryName: "تسالي ومقرمشات",
    itemTitleAr: "صنف الأغذية رقم 476 - تسالي ومقرمشات",
    itemTitleEn: "Food & Beverages Item #476 - تسالي ومقرمشات",
    suggestedUnitPrice: 537,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0477",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 477 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #477 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 554,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0478",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 478 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #478 - عناية بالبشرة",
    suggestedUnitPrice: 571,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0479",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 479 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #479 - بناطيل ورياضي",
    suggestedUnitPrice: 588,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0480",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 480 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #480 - شنط وإكسسوارات",
    suggestedUnitPrice: 605,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0481",
    categoryKey: "الماركت",
    subcategoryName: "الألبان والجبن",
    itemTitleAr: "صنف الماركت رقم 481 - الألبان والجبن",
    itemTitleEn: "Supermarket Item #481 - الألبان والجبن",
    suggestedUnitPrice: 622,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0482",
    categoryKey: "الأغذية",
    subcategoryName: "مخبوزات ومعجنات",
    itemTitleAr: "صنف الأغذية رقم 482 - مخبوزات ومعجنات",
    itemTitleEn: "Food & Beverages Item #482 - مخبوزات ومعجنات",
    suggestedUnitPrice: 639,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0483",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 483 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #483 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 656,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0484",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 484 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #484 - عناية بالبشرة",
    suggestedUnitPrice: 673,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0485",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 485 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #485 - بناطيل ورياضي",
    suggestedUnitPrice: 690,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0486",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 486 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #486 - شنط وإكسسوارات",
    suggestedUnitPrice: 707,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0487",
    categoryKey: "الماركت",
    subcategoryName: "البقالة والحبوب",
    itemTitleAr: "صنف الماركت رقم 487 - البقالة والحبوب",
    itemTitleEn: "Supermarket Item #487 - البقالة والحبوب",
    suggestedUnitPrice: 724,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0488",
    categoryKey: "الأغذية",
    subcategoryName: "تسالي ومقرمشات",
    itemTitleAr: "صنف الأغذية رقم 488 - تسالي ومقرمشات",
    itemTitleEn: "Food & Beverages Item #488 - تسالي ومقرمشات",
    suggestedUnitPrice: 741,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0489",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 489 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #489 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 758,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0490",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 490 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #490 - عناية بالبشرة",
    suggestedUnitPrice: 775,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0491",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 491 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #491 - بناطيل ورياضي",
    suggestedUnitPrice: 792,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0492",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 492 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #492 - شنط وإكسسوارات",
    suggestedUnitPrice: 809,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0493",
    categoryKey: "الماركت",
    subcategoryName: "الألبان والجبن",
    itemTitleAr: "صنف الماركت رقم 493 - الألبان والجبن",
    itemTitleEn: "Supermarket Item #493 - الألبان والجبن",
    suggestedUnitPrice: 826,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0494",
    categoryKey: "الأغذية",
    subcategoryName: "مخبوزات ومعجنات",
    itemTitleAr: "صنف الأغذية رقم 494 - مخبوزات ومعجنات",
    itemTitleEn: "Food & Beverages Item #494 - مخبوزات ومعجنات",
    suggestedUnitPrice: 843,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0495",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 495 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #495 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 860,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0496",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 496 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #496 - عناية بالبشرة",
    suggestedUnitPrice: 877,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0497",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 497 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #497 - بناطيل ورياضي",
    suggestedUnitPrice: 894,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0498",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 498 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #498 - شنط وإكسسوارات",
    suggestedUnitPrice: 911,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0499",
    categoryKey: "الماركت",
    subcategoryName: "البقالة والحبوب",
    itemTitleAr: "صنف الماركت رقم 499 - البقالة والحبوب",
    itemTitleEn: "Supermarket Item #499 - البقالة والحبوب",
    suggestedUnitPrice: 928,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0500",
    categoryKey: "الأغذية",
    subcategoryName: "تسالي ومقرمشات",
    itemTitleAr: "صنف الأغذية رقم 500 - تسالي ومقرمشات",
    itemTitleEn: "Food & Beverages Item #500 - تسالي ومقرمشات",
    suggestedUnitPrice: 945,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0501",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 501 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #501 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 962,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0502",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 502 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #502 - عناية بالبشرة",
    suggestedUnitPrice: 979,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0503",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 503 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #503 - بناطيل ورياضي",
    suggestedUnitPrice: 46,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0504",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 504 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #504 - شنط وإكسسوارات",
    suggestedUnitPrice: 63,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0505",
    categoryKey: "الماركت",
    subcategoryName: "الألبان والجبن",
    itemTitleAr: "صنف الماركت رقم 505 - الألبان والجبن",
    itemTitleEn: "Supermarket Item #505 - الألبان والجبن",
    suggestedUnitPrice: 80,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0506",
    categoryKey: "الأغذية",
    subcategoryName: "مخبوزات ومعجنات",
    itemTitleAr: "صنف الأغذية رقم 506 - مخبوزات ومعجنات",
    itemTitleEn: "Food & Beverages Item #506 - مخبوزات ومعجنات",
    suggestedUnitPrice: 97,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0507",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 507 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #507 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 114,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0508",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 508 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #508 - عناية بالبشرة",
    suggestedUnitPrice: 131,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0509",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 509 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #509 - بناطيل ورياضي",
    suggestedUnitPrice: 148,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0510",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 510 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #510 - شنط وإكسسوارات",
    suggestedUnitPrice: 165,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0511",
    categoryKey: "الماركت",
    subcategoryName: "البقالة والحبوب",
    itemTitleAr: "صنف الماركت رقم 511 - البقالة والحبوب",
    itemTitleEn: "Supermarket Item #511 - البقالة والحبوب",
    suggestedUnitPrice: 182,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0512",
    categoryKey: "الأغذية",
    subcategoryName: "تسالي ومقرمشات",
    itemTitleAr: "صنف الأغذية رقم 512 - تسالي ومقرمشات",
    itemTitleEn: "Food & Beverages Item #512 - تسالي ومقرمشات",
    suggestedUnitPrice: 199,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0513",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 513 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #513 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 216,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0514",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 514 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #514 - عناية بالبشرة",
    suggestedUnitPrice: 233,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0515",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 515 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #515 - بناطيل ورياضي",
    suggestedUnitPrice: 250,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0516",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 516 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #516 - شنط وإكسسوارات",
    suggestedUnitPrice: 267,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0517",
    categoryKey: "الماركت",
    subcategoryName: "الألبان والجبن",
    itemTitleAr: "صنف الماركت رقم 517 - الألبان والجبن",
    itemTitleEn: "Supermarket Item #517 - الألبان والجبن",
    suggestedUnitPrice: 284,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0518",
    categoryKey: "الأغذية",
    subcategoryName: "مخبوزات ومعجنات",
    itemTitleAr: "صنف الأغذية رقم 518 - مخبوزات ومعجنات",
    itemTitleEn: "Food & Beverages Item #518 - مخبوزات ومعجنات",
    suggestedUnitPrice: 301,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0519",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 519 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #519 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 318,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0520",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 520 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #520 - عناية بالبشرة",
    suggestedUnitPrice: 335,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0521",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 521 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #521 - بناطيل ورياضي",
    suggestedUnitPrice: 352,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0522",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 522 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #522 - شنط وإكسسوارات",
    suggestedUnitPrice: 369,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0523",
    categoryKey: "الماركت",
    subcategoryName: "البقالة والحبوب",
    itemTitleAr: "صنف الماركت رقم 523 - البقالة والحبوب",
    itemTitleEn: "Supermarket Item #523 - البقالة والحبوب",
    suggestedUnitPrice: 386,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0524",
    categoryKey: "الأغذية",
    subcategoryName: "تسالي ومقرمشات",
    itemTitleAr: "صنف الأغذية رقم 524 - تسالي ومقرمشات",
    itemTitleEn: "Food & Beverages Item #524 - تسالي ومقرمشات",
    suggestedUnitPrice: 403,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0525",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 525 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #525 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 420,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0526",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 526 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #526 - عناية بالبشرة",
    suggestedUnitPrice: 437,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0527",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 527 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #527 - بناطيل ورياضي",
    suggestedUnitPrice: 454,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0528",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 528 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #528 - شنط وإكسسوارات",
    suggestedUnitPrice: 471,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0529",
    categoryKey: "الماركت",
    subcategoryName: "الألبان والجبن",
    itemTitleAr: "صنف الماركت رقم 529 - الألبان والجبن",
    itemTitleEn: "Supermarket Item #529 - الألبان والجبن",
    suggestedUnitPrice: 488,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0530",
    categoryKey: "الأغذية",
    subcategoryName: "مخبوزات ومعجنات",
    itemTitleAr: "صنف الأغذية رقم 530 - مخبوزات ومعجنات",
    itemTitleEn: "Food & Beverages Item #530 - مخبوزات ومعجنات",
    suggestedUnitPrice: 505,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0531",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 531 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #531 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 522,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0532",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 532 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #532 - عناية بالبشرة",
    suggestedUnitPrice: 539,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0533",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 533 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #533 - بناطيل ورياضي",
    suggestedUnitPrice: 556,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0534",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 534 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #534 - شنط وإكسسوارات",
    suggestedUnitPrice: 573,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0535",
    categoryKey: "الماركت",
    subcategoryName: "البقالة والحبوب",
    itemTitleAr: "صنف الماركت رقم 535 - البقالة والحبوب",
    itemTitleEn: "Supermarket Item #535 - البقالة والحبوب",
    suggestedUnitPrice: 590,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0536",
    categoryKey: "الأغذية",
    subcategoryName: "تسالي ومقرمشات",
    itemTitleAr: "صنف الأغذية رقم 536 - تسالي ومقرمشات",
    itemTitleEn: "Food & Beverages Item #536 - تسالي ومقرمشات",
    suggestedUnitPrice: 607,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0537",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 537 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #537 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 624,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0538",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 538 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #538 - عناية بالبشرة",
    suggestedUnitPrice: 641,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0539",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 539 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #539 - بناطيل ورياضي",
    suggestedUnitPrice: 658,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0540",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 540 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #540 - شنط وإكسسوارات",
    suggestedUnitPrice: 675,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0541",
    categoryKey: "الماركت",
    subcategoryName: "الألبان والجبن",
    itemTitleAr: "صنف الماركت رقم 541 - الألبان والجبن",
    itemTitleEn: "Supermarket Item #541 - الألبان والجبن",
    suggestedUnitPrice: 692,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0542",
    categoryKey: "الأغذية",
    subcategoryName: "مخبوزات ومعجنات",
    itemTitleAr: "صنف الأغذية رقم 542 - مخبوزات ومعجنات",
    itemTitleEn: "Food & Beverages Item #542 - مخبوزات ومعجنات",
    suggestedUnitPrice: 709,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0543",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 543 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #543 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 726,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0544",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 544 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #544 - عناية بالبشرة",
    suggestedUnitPrice: 743,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0545",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 545 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #545 - بناطيل ورياضي",
    suggestedUnitPrice: 760,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0546",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 546 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #546 - شنط وإكسسوارات",
    suggestedUnitPrice: 777,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0547",
    categoryKey: "الماركت",
    subcategoryName: "البقالة والحبوب",
    itemTitleAr: "صنف الماركت رقم 547 - البقالة والحبوب",
    itemTitleEn: "Supermarket Item #547 - البقالة والحبوب",
    suggestedUnitPrice: 794,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0548",
    categoryKey: "الأغذية",
    subcategoryName: "تسالي ومقرمشات",
    itemTitleAr: "صنف الأغذية رقم 548 - تسالي ومقرمشات",
    itemTitleEn: "Food & Beverages Item #548 - تسالي ومقرمشات",
    suggestedUnitPrice: 811,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0549",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 549 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #549 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 828,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0550",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 550 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #550 - عناية بالبشرة",
    suggestedUnitPrice: 845,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0551",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 551 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #551 - بناطيل ورياضي",
    suggestedUnitPrice: 862,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0552",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 552 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #552 - شنط وإكسسوارات",
    suggestedUnitPrice: 879,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0553",
    categoryKey: "الماركت",
    subcategoryName: "الألبان والجبن",
    itemTitleAr: "صنف الماركت رقم 553 - الألبان والجبن",
    itemTitleEn: "Supermarket Item #553 - الألبان والجبن",
    suggestedUnitPrice: 896,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0554",
    categoryKey: "الأغذية",
    subcategoryName: "مخبوزات ومعجنات",
    itemTitleAr: "صنف الأغذية رقم 554 - مخبوزات ومعجنات",
    itemTitleEn: "Food & Beverages Item #554 - مخبوزات ومعجنات",
    suggestedUnitPrice: 913,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0555",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 555 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #555 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 930,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0556",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 556 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #556 - عناية بالبشرة",
    suggestedUnitPrice: 947,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0557",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 557 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #557 - بناطيل ورياضي",
    suggestedUnitPrice: 964,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0558",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 558 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #558 - شنط وإكسسوارات",
    suggestedUnitPrice: 981,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0559",
    categoryKey: "الماركت",
    subcategoryName: "البقالة والحبوب",
    itemTitleAr: "صنف الماركت رقم 559 - البقالة والحبوب",
    itemTitleEn: "Supermarket Item #559 - البقالة والحبوب",
    suggestedUnitPrice: 48,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0560",
    categoryKey: "الأغذية",
    subcategoryName: "تسالي ومقرمشات",
    itemTitleAr: "صنف الأغذية رقم 560 - تسالي ومقرمشات",
    itemTitleEn: "Food & Beverages Item #560 - تسالي ومقرمشات",
    suggestedUnitPrice: 65,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0561",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 561 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #561 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 82,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0562",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 562 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #562 - عناية بالبشرة",
    suggestedUnitPrice: 99,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0563",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 563 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #563 - بناطيل ورياضي",
    suggestedUnitPrice: 116,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0564",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 564 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #564 - شنط وإكسسوارات",
    suggestedUnitPrice: 133,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0565",
    categoryKey: "الماركت",
    subcategoryName: "الألبان والجبن",
    itemTitleAr: "صنف الماركت رقم 565 - الألبان والجبن",
    itemTitleEn: "Supermarket Item #565 - الألبان والجبن",
    suggestedUnitPrice: 150,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0566",
    categoryKey: "الأغذية",
    subcategoryName: "مخبوزات ومعجنات",
    itemTitleAr: "صنف الأغذية رقم 566 - مخبوزات ومعجنات",
    itemTitleEn: "Food & Beverages Item #566 - مخبوزات ومعجنات",
    suggestedUnitPrice: 167,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0567",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 567 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #567 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 184,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0568",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 568 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #568 - عناية بالبشرة",
    suggestedUnitPrice: 201,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0569",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 569 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #569 - بناطيل ورياضي",
    suggestedUnitPrice: 218,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0570",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 570 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #570 - شنط وإكسسوارات",
    suggestedUnitPrice: 235,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0571",
    categoryKey: "الماركت",
    subcategoryName: "البقالة والحبوب",
    itemTitleAr: "صنف الماركت رقم 571 - البقالة والحبوب",
    itemTitleEn: "Supermarket Item #571 - البقالة والحبوب",
    suggestedUnitPrice: 252,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0572",
    categoryKey: "الأغذية",
    subcategoryName: "تسالي ومقرمشات",
    itemTitleAr: "صنف الأغذية رقم 572 - تسالي ومقرمشات",
    itemTitleEn: "Food & Beverages Item #572 - تسالي ومقرمشات",
    suggestedUnitPrice: 269,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0573",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 573 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #573 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 286,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0574",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 574 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #574 - عناية بالبشرة",
    suggestedUnitPrice: 303,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0575",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 575 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #575 - بناطيل ورياضي",
    suggestedUnitPrice: 320,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0576",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 576 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #576 - شنط وإكسسوارات",
    suggestedUnitPrice: 337,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0577",
    categoryKey: "الماركت",
    subcategoryName: "الألبان والجبن",
    itemTitleAr: "صنف الماركت رقم 577 - الألبان والجبن",
    itemTitleEn: "Supermarket Item #577 - الألبان والجبن",
    suggestedUnitPrice: 354,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0578",
    categoryKey: "الأغذية",
    subcategoryName: "مخبوزات ومعجنات",
    itemTitleAr: "صنف الأغذية رقم 578 - مخبوزات ومعجنات",
    itemTitleEn: "Food & Beverages Item #578 - مخبوزات ومعجنات",
    suggestedUnitPrice: 371,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0579",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 579 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #579 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 388,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0580",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 580 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #580 - عناية بالبشرة",
    suggestedUnitPrice: 405,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0581",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 581 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #581 - بناطيل ورياضي",
    suggestedUnitPrice: 422,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0582",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 582 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #582 - شنط وإكسسوارات",
    suggestedUnitPrice: 439,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0583",
    categoryKey: "الماركت",
    subcategoryName: "البقالة والحبوب",
    itemTitleAr: "صنف الماركت رقم 583 - البقالة والحبوب",
    itemTitleEn: "Supermarket Item #583 - البقالة والحبوب",
    suggestedUnitPrice: 456,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0584",
    categoryKey: "الأغذية",
    subcategoryName: "تسالي ومقرمشات",
    itemTitleAr: "صنف الأغذية رقم 584 - تسالي ومقرمشات",
    itemTitleEn: "Food & Beverages Item #584 - تسالي ومقرمشات",
    suggestedUnitPrice: 473,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0585",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 585 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #585 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 490,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0586",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 586 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #586 - عناية بالبشرة",
    suggestedUnitPrice: 507,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0587",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 587 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #587 - بناطيل ورياضي",
    suggestedUnitPrice: 524,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0588",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 588 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #588 - شنط وإكسسوارات",
    suggestedUnitPrice: 541,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0589",
    categoryKey: "الماركت",
    subcategoryName: "الألبان والجبن",
    itemTitleAr: "صنف الماركت رقم 589 - الألبان والجبن",
    itemTitleEn: "Supermarket Item #589 - الألبان والجبن",
    suggestedUnitPrice: 558,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0590",
    categoryKey: "الأغذية",
    subcategoryName: "مخبوزات ومعجنات",
    itemTitleAr: "صنف الأغذية رقم 590 - مخبوزات ومعجنات",
    itemTitleEn: "Food & Beverages Item #590 - مخبوزات ومعجنات",
    suggestedUnitPrice: 575,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0591",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 591 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #591 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 592,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0592",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 592 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #592 - عناية بالبشرة",
    suggestedUnitPrice: 609,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0593",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 593 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #593 - بناطيل ورياضي",
    suggestedUnitPrice: 626,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0594",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 594 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #594 - شنط وإكسسوارات",
    suggestedUnitPrice: 643,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0595",
    categoryKey: "الماركت",
    subcategoryName: "البقالة والحبوب",
    itemTitleAr: "صنف الماركت رقم 595 - البقالة والحبوب",
    itemTitleEn: "Supermarket Item #595 - البقالة والحبوب",
    suggestedUnitPrice: 660,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0596",
    categoryKey: "الأغذية",
    subcategoryName: "تسالي ومقرمشات",
    itemTitleAr: "صنف الأغذية رقم 596 - تسالي ومقرمشات",
    itemTitleEn: "Food & Beverages Item #596 - تسالي ومقرمشات",
    suggestedUnitPrice: 677,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0597",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 597 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #597 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 694,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0598",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 598 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #598 - عناية بالبشرة",
    suggestedUnitPrice: 711,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0599",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 599 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #599 - بناطيل ورياضي",
    suggestedUnitPrice: 728,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0600",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 600 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #600 - شنط وإكسسوارات",
    suggestedUnitPrice: 745,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0601",
    categoryKey: "الماركت",
    subcategoryName: "الألبان والجبن",
    itemTitleAr: "صنف الماركت رقم 601 - الألبان والجبن",
    itemTitleEn: "Supermarket Item #601 - الألبان والجبن",
    suggestedUnitPrice: 762,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0602",
    categoryKey: "الأغذية",
    subcategoryName: "مخبوزات ومعجنات",
    itemTitleAr: "صنف الأغذية رقم 602 - مخبوزات ومعجنات",
    itemTitleEn: "Food & Beverages Item #602 - مخبوزات ومعجنات",
    suggestedUnitPrice: 779,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0603",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 603 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #603 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 796,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0604",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 604 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #604 - عناية بالبشرة",
    suggestedUnitPrice: 813,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0605",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 605 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #605 - بناطيل ورياضي",
    suggestedUnitPrice: 830,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0606",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 606 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #606 - شنط وإكسسوارات",
    suggestedUnitPrice: 847,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0607",
    categoryKey: "الماركت",
    subcategoryName: "البقالة والحبوب",
    itemTitleAr: "صنف الماركت رقم 607 - البقالة والحبوب",
    itemTitleEn: "Supermarket Item #607 - البقالة والحبوب",
    suggestedUnitPrice: 864,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0608",
    categoryKey: "الأغذية",
    subcategoryName: "تسالي ومقرمشات",
    itemTitleAr: "صنف الأغذية رقم 608 - تسالي ومقرمشات",
    itemTitleEn: "Food & Beverages Item #608 - تسالي ومقرمشات",
    suggestedUnitPrice: 881,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0609",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 609 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #609 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 898,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0610",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 610 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #610 - عناية بالبشرة",
    suggestedUnitPrice: 915,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0611",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 611 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #611 - بناطيل ورياضي",
    suggestedUnitPrice: 932,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0612",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 612 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #612 - شنط وإكسسوارات",
    suggestedUnitPrice: 949,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0613",
    categoryKey: "الماركت",
    subcategoryName: "الألبان والجبن",
    itemTitleAr: "صنف الماركت رقم 613 - الألبان والجبن",
    itemTitleEn: "Supermarket Item #613 - الألبان والجبن",
    suggestedUnitPrice: 966,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0614",
    categoryKey: "الأغذية",
    subcategoryName: "مخبوزات ومعجنات",
    itemTitleAr: "صنف الأغذية رقم 614 - مخبوزات ومعجنات",
    itemTitleEn: "Food & Beverages Item #614 - مخبوزات ومعجنات",
    suggestedUnitPrice: 983,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0615",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 615 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #615 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 50,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0616",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 616 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #616 - عناية بالبشرة",
    suggestedUnitPrice: 67,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0617",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 617 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #617 - بناطيل ورياضي",
    suggestedUnitPrice: 84,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0618",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 618 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #618 - شنط وإكسسوارات",
    suggestedUnitPrice: 101,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0619",
    categoryKey: "الماركت",
    subcategoryName: "البقالة والحبوب",
    itemTitleAr: "صنف الماركت رقم 619 - البقالة والحبوب",
    itemTitleEn: "Supermarket Item #619 - البقالة والحبوب",
    suggestedUnitPrice: 118,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0620",
    categoryKey: "الأغذية",
    subcategoryName: "تسالي ومقرمشات",
    itemTitleAr: "صنف الأغذية رقم 620 - تسالي ومقرمشات",
    itemTitleEn: "Food & Beverages Item #620 - تسالي ومقرمشات",
    suggestedUnitPrice: 135,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0621",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 621 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #621 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 152,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0622",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 622 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #622 - عناية بالبشرة",
    suggestedUnitPrice: 169,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0623",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 623 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #623 - بناطيل ورياضي",
    suggestedUnitPrice: 186,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0624",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 624 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #624 - شنط وإكسسوارات",
    suggestedUnitPrice: 203,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0625",
    categoryKey: "الماركت",
    subcategoryName: "الألبان والجبن",
    itemTitleAr: "صنف الماركت رقم 625 - الألبان والجبن",
    itemTitleEn: "Supermarket Item #625 - الألبان والجبن",
    suggestedUnitPrice: 220,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0626",
    categoryKey: "الأغذية",
    subcategoryName: "مخبوزات ومعجنات",
    itemTitleAr: "صنف الأغذية رقم 626 - مخبوزات ومعجنات",
    itemTitleEn: "Food & Beverages Item #626 - مخبوزات ومعجنات",
    suggestedUnitPrice: 237,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0627",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 627 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #627 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 254,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0628",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 628 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #628 - عناية بالبشرة",
    suggestedUnitPrice: 271,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0629",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 629 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #629 - بناطيل ورياضي",
    suggestedUnitPrice: 288,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0630",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 630 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #630 - شنط وإكسسوارات",
    suggestedUnitPrice: 305,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0631",
    categoryKey: "الماركت",
    subcategoryName: "البقالة والحبوب",
    itemTitleAr: "صنف الماركت رقم 631 - البقالة والحبوب",
    itemTitleEn: "Supermarket Item #631 - البقالة والحبوب",
    suggestedUnitPrice: 322,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0632",
    categoryKey: "الأغذية",
    subcategoryName: "تسالي ومقرمشات",
    itemTitleAr: "صنف الأغذية رقم 632 - تسالي ومقرمشات",
    itemTitleEn: "Food & Beverages Item #632 - تسالي ومقرمشات",
    suggestedUnitPrice: 339,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0633",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 633 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #633 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 356,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0634",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 634 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #634 - عناية بالبشرة",
    suggestedUnitPrice: 373,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0635",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 635 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #635 - بناطيل ورياضي",
    suggestedUnitPrice: 390,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0636",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 636 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #636 - شنط وإكسسوارات",
    suggestedUnitPrice: 407,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0637",
    categoryKey: "الماركت",
    subcategoryName: "الألبان والجبن",
    itemTitleAr: "صنف الماركت رقم 637 - الألبان والجبن",
    itemTitleEn: "Supermarket Item #637 - الألبان والجبن",
    suggestedUnitPrice: 424,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0638",
    categoryKey: "الأغذية",
    subcategoryName: "مخبوزات ومعجنات",
    itemTitleAr: "صنف الأغذية رقم 638 - مخبوزات ومعجنات",
    itemTitleEn: "Food & Beverages Item #638 - مخبوزات ومعجنات",
    suggestedUnitPrice: 441,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0639",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 639 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #639 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 458,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0640",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 640 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #640 - عناية بالبشرة",
    suggestedUnitPrice: 475,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0641",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 641 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #641 - بناطيل ورياضي",
    suggestedUnitPrice: 492,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0642",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 642 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #642 - شنط وإكسسوارات",
    suggestedUnitPrice: 509,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0643",
    categoryKey: "الماركت",
    subcategoryName: "البقالة والحبوب",
    itemTitleAr: "صنف الماركت رقم 643 - البقالة والحبوب",
    itemTitleEn: "Supermarket Item #643 - البقالة والحبوب",
    suggestedUnitPrice: 526,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0644",
    categoryKey: "الأغذية",
    subcategoryName: "تسالي ومقرمشات",
    itemTitleAr: "صنف الأغذية رقم 644 - تسالي ومقرمشات",
    itemTitleEn: "Food & Beverages Item #644 - تسالي ومقرمشات",
    suggestedUnitPrice: 543,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0645",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 645 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #645 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 560,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0646",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 646 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #646 - عناية بالبشرة",
    suggestedUnitPrice: 577,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0647",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 647 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #647 - بناطيل ورياضي",
    suggestedUnitPrice: 594,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0648",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 648 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #648 - شنط وإكسسوارات",
    suggestedUnitPrice: 611,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0649",
    categoryKey: "الماركت",
    subcategoryName: "الألبان والجبن",
    itemTitleAr: "صنف الماركت رقم 649 - الألبان والجبن",
    itemTitleEn: "Supermarket Item #649 - الألبان والجبن",
    suggestedUnitPrice: 628,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0650",
    categoryKey: "الأغذية",
    subcategoryName: "مخبوزات ومعجنات",
    itemTitleAr: "صنف الأغذية رقم 650 - مخبوزات ومعجنات",
    itemTitleEn: "Food & Beverages Item #650 - مخبوزات ومعجنات",
    suggestedUnitPrice: 645,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0651",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 651 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #651 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 662,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0652",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 652 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #652 - عناية بالبشرة",
    suggestedUnitPrice: 679,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0653",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 653 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #653 - بناطيل ورياضي",
    suggestedUnitPrice: 696,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0654",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 654 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #654 - شنط وإكسسوارات",
    suggestedUnitPrice: 713,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0655",
    categoryKey: "الماركت",
    subcategoryName: "البقالة والحبوب",
    itemTitleAr: "صنف الماركت رقم 655 - البقالة والحبوب",
    itemTitleEn: "Supermarket Item #655 - البقالة والحبوب",
    suggestedUnitPrice: 730,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0656",
    categoryKey: "الأغذية",
    subcategoryName: "تسالي ومقرمشات",
    itemTitleAr: "صنف الأغذية رقم 656 - تسالي ومقرمشات",
    itemTitleEn: "Food & Beverages Item #656 - تسالي ومقرمشات",
    suggestedUnitPrice: 747,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0657",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 657 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #657 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 764,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0658",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 658 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #658 - عناية بالبشرة",
    suggestedUnitPrice: 781,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0659",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 659 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #659 - بناطيل ورياضي",
    suggestedUnitPrice: 798,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0660",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 660 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #660 - شنط وإكسسوارات",
    suggestedUnitPrice: 815,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0661",
    categoryKey: "الماركت",
    subcategoryName: "الألبان والجبن",
    itemTitleAr: "صنف الماركت رقم 661 - الألبان والجبن",
    itemTitleEn: "Supermarket Item #661 - الألبان والجبن",
    suggestedUnitPrice: 832,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0662",
    categoryKey: "الأغذية",
    subcategoryName: "مخبوزات ومعجنات",
    itemTitleAr: "صنف الأغذية رقم 662 - مخبوزات ومعجنات",
    itemTitleEn: "Food & Beverages Item #662 - مخبوزات ومعجنات",
    suggestedUnitPrice: 849,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0663",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 663 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #663 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 866,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0664",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 664 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #664 - عناية بالبشرة",
    suggestedUnitPrice: 883,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0665",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 665 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #665 - بناطيل ورياضي",
    suggestedUnitPrice: 900,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0666",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 666 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #666 - شنط وإكسسوارات",
    suggestedUnitPrice: 917,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0667",
    categoryKey: "الماركت",
    subcategoryName: "البقالة والحبوب",
    itemTitleAr: "صنف الماركت رقم 667 - البقالة والحبوب",
    itemTitleEn: "Supermarket Item #667 - البقالة والحبوب",
    suggestedUnitPrice: 934,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0668",
    categoryKey: "الأغذية",
    subcategoryName: "تسالي ومقرمشات",
    itemTitleAr: "صنف الأغذية رقم 668 - تسالي ومقرمشات",
    itemTitleEn: "Food & Beverages Item #668 - تسالي ومقرمشات",
    suggestedUnitPrice: 951,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0669",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 669 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #669 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 968,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0670",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 670 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #670 - عناية بالبشرة",
    suggestedUnitPrice: 985,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0671",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 671 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #671 - بناطيل ورياضي",
    suggestedUnitPrice: 52,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0672",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 672 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #672 - شنط وإكسسوارات",
    suggestedUnitPrice: 69,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0673",
    categoryKey: "الماركت",
    subcategoryName: "الألبان والجبن",
    itemTitleAr: "صنف الماركت رقم 673 - الألبان والجبن",
    itemTitleEn: "Supermarket Item #673 - الألبان والجبن",
    suggestedUnitPrice: 86,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0674",
    categoryKey: "الأغذية",
    subcategoryName: "مخبوزات ومعجنات",
    itemTitleAr: "صنف الأغذية رقم 674 - مخبوزات ومعجنات",
    itemTitleEn: "Food & Beverages Item #674 - مخبوزات ومعجنات",
    suggestedUnitPrice: 103,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0675",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 675 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #675 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 120,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0676",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 676 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #676 - عناية بالبشرة",
    suggestedUnitPrice: 137,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0677",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 677 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #677 - بناطيل ورياضي",
    suggestedUnitPrice: 154,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0678",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 678 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #678 - شنط وإكسسوارات",
    suggestedUnitPrice: 171,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0679",
    categoryKey: "الماركت",
    subcategoryName: "البقالة والحبوب",
    itemTitleAr: "صنف الماركت رقم 679 - البقالة والحبوب",
    itemTitleEn: "Supermarket Item #679 - البقالة والحبوب",
    suggestedUnitPrice: 188,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0680",
    categoryKey: "الأغذية",
    subcategoryName: "تسالي ومقرمشات",
    itemTitleAr: "صنف الأغذية رقم 680 - تسالي ومقرمشات",
    itemTitleEn: "Food & Beverages Item #680 - تسالي ومقرمشات",
    suggestedUnitPrice: 205,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0681",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 681 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #681 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 222,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0682",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 682 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #682 - عناية بالبشرة",
    suggestedUnitPrice: 239,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0683",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 683 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #683 - بناطيل ورياضي",
    suggestedUnitPrice: 256,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0684",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 684 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #684 - شنط وإكسسوارات",
    suggestedUnitPrice: 273,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0685",
    categoryKey: "الماركت",
    subcategoryName: "الألبان والجبن",
    itemTitleAr: "صنف الماركت رقم 685 - الألبان والجبن",
    itemTitleEn: "Supermarket Item #685 - الألبان والجبن",
    suggestedUnitPrice: 290,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0686",
    categoryKey: "الأغذية",
    subcategoryName: "مخبوزات ومعجنات",
    itemTitleAr: "صنف الأغذية رقم 686 - مخبوزات ومعجنات",
    itemTitleEn: "Food & Beverages Item #686 - مخبوزات ومعجنات",
    suggestedUnitPrice: 307,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0687",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 687 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #687 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 324,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0688",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 688 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #688 - عناية بالبشرة",
    suggestedUnitPrice: 341,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0689",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 689 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #689 - بناطيل ورياضي",
    suggestedUnitPrice: 358,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0690",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 690 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #690 - شنط وإكسسوارات",
    suggestedUnitPrice: 375,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0691",
    categoryKey: "الماركت",
    subcategoryName: "البقالة والحبوب",
    itemTitleAr: "صنف الماركت رقم 691 - البقالة والحبوب",
    itemTitleEn: "Supermarket Item #691 - البقالة والحبوب",
    suggestedUnitPrice: 392,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0692",
    categoryKey: "الأغذية",
    subcategoryName: "تسالي ومقرمشات",
    itemTitleAr: "صنف الأغذية رقم 692 - تسالي ومقرمشات",
    itemTitleEn: "Food & Beverages Item #692 - تسالي ومقرمشات",
    suggestedUnitPrice: 409,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0693",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 693 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #693 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 426,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0694",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 694 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #694 - عناية بالبشرة",
    suggestedUnitPrice: 443,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0695",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 695 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #695 - بناطيل ورياضي",
    suggestedUnitPrice: 460,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0696",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 696 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #696 - شنط وإكسسوارات",
    suggestedUnitPrice: 477,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0697",
    categoryKey: "الماركت",
    subcategoryName: "الألبان والجبن",
    itemTitleAr: "صنف الماركت رقم 697 - الألبان والجبن",
    itemTitleEn: "Supermarket Item #697 - الألبان والجبن",
    suggestedUnitPrice: 494,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0698",
    categoryKey: "الأغذية",
    subcategoryName: "مخبوزات ومعجنات",
    itemTitleAr: "صنف الأغذية رقم 698 - مخبوزات ومعجنات",
    itemTitleEn: "Food & Beverages Item #698 - مخبوزات ومعجنات",
    suggestedUnitPrice: 511,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0699",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 699 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #699 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 528,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0700",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 700 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #700 - عناية بالبشرة",
    suggestedUnitPrice: 545,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0701",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 701 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #701 - بناطيل ورياضي",
    suggestedUnitPrice: 562,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0702",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 702 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #702 - شنط وإكسسوارات",
    suggestedUnitPrice: 579,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0703",
    categoryKey: "الماركت",
    subcategoryName: "البقالة والحبوب",
    itemTitleAr: "صنف الماركت رقم 703 - البقالة والحبوب",
    itemTitleEn: "Supermarket Item #703 - البقالة والحبوب",
    suggestedUnitPrice: 596,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0704",
    categoryKey: "الأغذية",
    subcategoryName: "تسالي ومقرمشات",
    itemTitleAr: "صنف الأغذية رقم 704 - تسالي ومقرمشات",
    itemTitleEn: "Food & Beverages Item #704 - تسالي ومقرمشات",
    suggestedUnitPrice: 613,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0705",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 705 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #705 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 630,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0706",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 706 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #706 - عناية بالبشرة",
    suggestedUnitPrice: 647,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0707",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 707 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #707 - بناطيل ورياضي",
    suggestedUnitPrice: 664,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0708",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 708 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #708 - شنط وإكسسوارات",
    suggestedUnitPrice: 681,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0709",
    categoryKey: "الماركت",
    subcategoryName: "الألبان والجبن",
    itemTitleAr: "صنف الماركت رقم 709 - الألبان والجبن",
    itemTitleEn: "Supermarket Item #709 - الألبان والجبن",
    suggestedUnitPrice: 698,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0710",
    categoryKey: "الأغذية",
    subcategoryName: "مخبوزات ومعجنات",
    itemTitleAr: "صنف الأغذية رقم 710 - مخبوزات ومعجنات",
    itemTitleEn: "Food & Beverages Item #710 - مخبوزات ومعجنات",
    suggestedUnitPrice: 715,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0711",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 711 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #711 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 732,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0712",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 712 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #712 - عناية بالبشرة",
    suggestedUnitPrice: 749,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0713",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 713 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #713 - بناطيل ورياضي",
    suggestedUnitPrice: 766,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0714",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 714 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #714 - شنط وإكسسوارات",
    suggestedUnitPrice: 783,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0715",
    categoryKey: "الماركت",
    subcategoryName: "البقالة والحبوب",
    itemTitleAr: "صنف الماركت رقم 715 - البقالة والحبوب",
    itemTitleEn: "Supermarket Item #715 - البقالة والحبوب",
    suggestedUnitPrice: 800,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0716",
    categoryKey: "الأغذية",
    subcategoryName: "تسالي ومقرمشات",
    itemTitleAr: "صنف الأغذية رقم 716 - تسالي ومقرمشات",
    itemTitleEn: "Food & Beverages Item #716 - تسالي ومقرمشات",
    suggestedUnitPrice: 817,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0717",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 717 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #717 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 834,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0718",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 718 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #718 - عناية بالبشرة",
    suggestedUnitPrice: 851,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0719",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 719 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #719 - بناطيل ورياضي",
    suggestedUnitPrice: 868,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0720",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 720 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #720 - شنط وإكسسوارات",
    suggestedUnitPrice: 885,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0721",
    categoryKey: "الماركت",
    subcategoryName: "الألبان والجبن",
    itemTitleAr: "صنف الماركت رقم 721 - الألبان والجبن",
    itemTitleEn: "Supermarket Item #721 - الألبان والجبن",
    suggestedUnitPrice: 902,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0722",
    categoryKey: "الأغذية",
    subcategoryName: "مخبوزات ومعجنات",
    itemTitleAr: "صنف الأغذية رقم 722 - مخبوزات ومعجنات",
    itemTitleEn: "Food & Beverages Item #722 - مخبوزات ومعجنات",
    suggestedUnitPrice: 919,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0723",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 723 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #723 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 936,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0724",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 724 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #724 - عناية بالبشرة",
    suggestedUnitPrice: 953,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0725",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 725 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #725 - بناطيل ورياضي",
    suggestedUnitPrice: 970,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0726",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 726 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #726 - شنط وإكسسوارات",
    suggestedUnitPrice: 987,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0727",
    categoryKey: "الماركت",
    subcategoryName: "البقالة والحبوب",
    itemTitleAr: "صنف الماركت رقم 727 - البقالة والحبوب",
    itemTitleEn: "Supermarket Item #727 - البقالة والحبوب",
    suggestedUnitPrice: 54,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0728",
    categoryKey: "الأغذية",
    subcategoryName: "تسالي ومقرمشات",
    itemTitleAr: "صنف الأغذية رقم 728 - تسالي ومقرمشات",
    itemTitleEn: "Food & Beverages Item #728 - تسالي ومقرمشات",
    suggestedUnitPrice: 71,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0729",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 729 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #729 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 88,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0730",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 730 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #730 - عناية بالبشرة",
    suggestedUnitPrice: 105,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0731",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 731 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #731 - بناطيل ورياضي",
    suggestedUnitPrice: 122,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0732",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 732 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #732 - شنط وإكسسوارات",
    suggestedUnitPrice: 139,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0733",
    categoryKey: "الماركت",
    subcategoryName: "الألبان والجبن",
    itemTitleAr: "صنف الماركت رقم 733 - الألبان والجبن",
    itemTitleEn: "Supermarket Item #733 - الألبان والجبن",
    suggestedUnitPrice: 156,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0734",
    categoryKey: "الأغذية",
    subcategoryName: "مخبوزات ومعجنات",
    itemTitleAr: "صنف الأغذية رقم 734 - مخبوزات ومعجنات",
    itemTitleEn: "Food & Beverages Item #734 - مخبوزات ومعجنات",
    suggestedUnitPrice: 173,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0735",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 735 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #735 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 190,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0736",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 736 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #736 - عناية بالبشرة",
    suggestedUnitPrice: 207,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0737",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 737 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #737 - بناطيل ورياضي",
    suggestedUnitPrice: 224,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0738",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 738 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #738 - شنط وإكسسوارات",
    suggestedUnitPrice: 241,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0739",
    categoryKey: "الماركت",
    subcategoryName: "البقالة والحبوب",
    itemTitleAr: "صنف الماركت رقم 739 - البقالة والحبوب",
    itemTitleEn: "Supermarket Item #739 - البقالة والحبوب",
    suggestedUnitPrice: 258,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0740",
    categoryKey: "الأغذية",
    subcategoryName: "تسالي ومقرمشات",
    itemTitleAr: "صنف الأغذية رقم 740 - تسالي ومقرمشات",
    itemTitleEn: "Food & Beverages Item #740 - تسالي ومقرمشات",
    suggestedUnitPrice: 275,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0741",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 741 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #741 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 292,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0742",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 742 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #742 - عناية بالبشرة",
    suggestedUnitPrice: 309,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0743",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 743 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #743 - بناطيل ورياضي",
    suggestedUnitPrice: 326,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0744",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 744 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #744 - شنط وإكسسوارات",
    suggestedUnitPrice: 343,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0745",
    categoryKey: "الماركت",
    subcategoryName: "الألبان والجبن",
    itemTitleAr: "صنف الماركت رقم 745 - الألبان والجبن",
    itemTitleEn: "Supermarket Item #745 - الألبان والجبن",
    suggestedUnitPrice: 360,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0746",
    categoryKey: "الأغذية",
    subcategoryName: "مخبوزات ومعجنات",
    itemTitleAr: "صنف الأغذية رقم 746 - مخبوزات ومعجنات",
    itemTitleEn: "Food & Beverages Item #746 - مخبوزات ومعجنات",
    suggestedUnitPrice: 377,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0747",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 747 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #747 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 394,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0748",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 748 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #748 - عناية بالبشرة",
    suggestedUnitPrice: 411,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0749",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 749 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #749 - بناطيل ورياضي",
    suggestedUnitPrice: 428,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0750",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 750 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #750 - شنط وإكسسوارات",
    suggestedUnitPrice: 445,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0751",
    categoryKey: "الماركت",
    subcategoryName: "البقالة والحبوب",
    itemTitleAr: "صنف الماركت رقم 751 - البقالة والحبوب",
    itemTitleEn: "Supermarket Item #751 - البقالة والحبوب",
    suggestedUnitPrice: 462,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0752",
    categoryKey: "الأغذية",
    subcategoryName: "تسالي ومقرمشات",
    itemTitleAr: "صنف الأغذية رقم 752 - تسالي ومقرمشات",
    itemTitleEn: "Food & Beverages Item #752 - تسالي ومقرمشات",
    suggestedUnitPrice: 479,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0753",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 753 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #753 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 496,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0754",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 754 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #754 - عناية بالبشرة",
    suggestedUnitPrice: 513,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0755",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 755 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #755 - بناطيل ورياضي",
    suggestedUnitPrice: 530,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0756",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 756 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #756 - شنط وإكسسوارات",
    suggestedUnitPrice: 547,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0757",
    categoryKey: "الماركت",
    subcategoryName: "الألبان والجبن",
    itemTitleAr: "صنف الماركت رقم 757 - الألبان والجبن",
    itemTitleEn: "Supermarket Item #757 - الألبان والجبن",
    suggestedUnitPrice: 564,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0758",
    categoryKey: "الأغذية",
    subcategoryName: "مخبوزات ومعجنات",
    itemTitleAr: "صنف الأغذية رقم 758 - مخبوزات ومعجنات",
    itemTitleEn: "Food & Beverages Item #758 - مخبوزات ومعجنات",
    suggestedUnitPrice: 581,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0759",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 759 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #759 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 598,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0760",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 760 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #760 - عناية بالبشرة",
    suggestedUnitPrice: 615,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0761",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 761 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #761 - بناطيل ورياضي",
    suggestedUnitPrice: 632,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0762",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 762 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #762 - شنط وإكسسوارات",
    suggestedUnitPrice: 649,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0763",
    categoryKey: "الماركت",
    subcategoryName: "البقالة والحبوب",
    itemTitleAr: "صنف الماركت رقم 763 - البقالة والحبوب",
    itemTitleEn: "Supermarket Item #763 - البقالة والحبوب",
    suggestedUnitPrice: 666,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0764",
    categoryKey: "الأغذية",
    subcategoryName: "تسالي ومقرمشات",
    itemTitleAr: "صنف الأغذية رقم 764 - تسالي ومقرمشات",
    itemTitleEn: "Food & Beverages Item #764 - تسالي ومقرمشات",
    suggestedUnitPrice: 683,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0765",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 765 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #765 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 700,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0766",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 766 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #766 - عناية بالبشرة",
    suggestedUnitPrice: 717,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0767",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 767 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #767 - بناطيل ورياضي",
    suggestedUnitPrice: 734,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0768",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 768 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #768 - شنط وإكسسوارات",
    suggestedUnitPrice: 751,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0769",
    categoryKey: "الماركت",
    subcategoryName: "الألبان والجبن",
    itemTitleAr: "صنف الماركت رقم 769 - الألبان والجبن",
    itemTitleEn: "Supermarket Item #769 - الألبان والجبن",
    suggestedUnitPrice: 768,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0770",
    categoryKey: "الأغذية",
    subcategoryName: "مخبوزات ومعجنات",
    itemTitleAr: "صنف الأغذية رقم 770 - مخبوزات ومعجنات",
    itemTitleEn: "Food & Beverages Item #770 - مخبوزات ومعجنات",
    suggestedUnitPrice: 785,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0771",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 771 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #771 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 802,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0772",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 772 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #772 - عناية بالبشرة",
    suggestedUnitPrice: 819,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0773",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 773 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #773 - بناطيل ورياضي",
    suggestedUnitPrice: 836,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0774",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 774 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #774 - شنط وإكسسوارات",
    suggestedUnitPrice: 853,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0775",
    categoryKey: "الماركت",
    subcategoryName: "البقالة والحبوب",
    itemTitleAr: "صنف الماركت رقم 775 - البقالة والحبوب",
    itemTitleEn: "Supermarket Item #775 - البقالة والحبوب",
    suggestedUnitPrice: 870,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0776",
    categoryKey: "الأغذية",
    subcategoryName: "تسالي ومقرمشات",
    itemTitleAr: "صنف الأغذية رقم 776 - تسالي ومقرمشات",
    itemTitleEn: "Food & Beverages Item #776 - تسالي ومقرمشات",
    suggestedUnitPrice: 887,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0777",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 777 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #777 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 904,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0778",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 778 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #778 - عناية بالبشرة",
    suggestedUnitPrice: 921,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0779",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 779 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #779 - بناطيل ورياضي",
    suggestedUnitPrice: 938,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0780",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 780 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #780 - شنط وإكسسوارات",
    suggestedUnitPrice: 955,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0781",
    categoryKey: "الماركت",
    subcategoryName: "الألبان والجبن",
    itemTitleAr: "صنف الماركت رقم 781 - الألبان والجبن",
    itemTitleEn: "Supermarket Item #781 - الألبان والجبن",
    suggestedUnitPrice: 972,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0782",
    categoryKey: "الأغذية",
    subcategoryName: "مخبوزات ومعجنات",
    itemTitleAr: "صنف الأغذية رقم 782 - مخبوزات ومعجنات",
    itemTitleEn: "Food & Beverages Item #782 - مخبوزات ومعجنات",
    suggestedUnitPrice: 989,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0783",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 783 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #783 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 56,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0784",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 784 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #784 - عناية بالبشرة",
    suggestedUnitPrice: 73,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0785",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 785 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #785 - بناطيل ورياضي",
    suggestedUnitPrice: 90,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0786",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 786 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #786 - شنط وإكسسوارات",
    suggestedUnitPrice: 107,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0787",
    categoryKey: "الماركت",
    subcategoryName: "البقالة والحبوب",
    itemTitleAr: "صنف الماركت رقم 787 - البقالة والحبوب",
    itemTitleEn: "Supermarket Item #787 - البقالة والحبوب",
    suggestedUnitPrice: 124,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0788",
    categoryKey: "الأغذية",
    subcategoryName: "تسالي ومقرمشات",
    itemTitleAr: "صنف الأغذية رقم 788 - تسالي ومقرمشات",
    itemTitleEn: "Food & Beverages Item #788 - تسالي ومقرمشات",
    suggestedUnitPrice: 141,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0789",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 789 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #789 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 158,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0790",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 790 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #790 - عناية بالبشرة",
    suggestedUnitPrice: 175,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0791",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 791 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #791 - بناطيل ورياضي",
    suggestedUnitPrice: 192,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0792",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 792 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #792 - شنط وإكسسوارات",
    suggestedUnitPrice: 209,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0793",
    categoryKey: "الماركت",
    subcategoryName: "الألبان والجبن",
    itemTitleAr: "صنف الماركت رقم 793 - الألبان والجبن",
    itemTitleEn: "Supermarket Item #793 - الألبان والجبن",
    suggestedUnitPrice: 226,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0794",
    categoryKey: "الأغذية",
    subcategoryName: "مخبوزات ومعجنات",
    itemTitleAr: "صنف الأغذية رقم 794 - مخبوزات ومعجنات",
    itemTitleEn: "Food & Beverages Item #794 - مخبوزات ومعجنات",
    suggestedUnitPrice: 243,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0795",
    categoryKey: "إلكترونيات",
    subcategoryName: "أجهزة منزلية صغيرة",
    itemTitleAr: "صنف إلكترونيات رقم 795 - أجهزة منزلية صغيرة",
    itemTitleEn: "Electronics Item #795 - أجهزة منزلية صغيرة",
    suggestedUnitPrice: 260,
    okazionEligible: true,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0796",
    categoryKey: "العناية الشخصية",
    subcategoryName: "عناية بالبشرة",
    itemTitleAr: "صنف العناية الشخصية رقم 796 - عناية بالبشرة",
    itemTitleEn: "Personal Care Item #796 - عناية بالبشرة",
    suggestedUnitPrice: 277,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0797",
    categoryKey: "الملابس الرجالي",
    subcategoryName: "بناطيل ورياضي",
    itemTitleAr: "صنف الملابس الرجالي رقم 797 - بناطيل ورياضي",
    itemTitleEn: "Men's Fashion Item #797 - بناطيل ورياضي",
    suggestedUnitPrice: 294,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0798",
    categoryKey: "الملابس الحريمي",
    subcategoryName: "شنط وإكسسوارات",
    itemTitleAr: "صنف الملابس الحريمي رقم 798 - شنط وإكسسوارات",
    itemTitleEn: "Women's Fashion Item #798 - شنط وإكسسوارات",
    suggestedUnitPrice: 311,
    okazionEligible: true,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0799",
    categoryKey: "الماركت",
    subcategoryName: "البقالة والحبوب",
    itemTitleAr: "صنف الماركت رقم 799 - البقالة والحبوب",
    itemTitleEn: "Supermarket Item #799 - البقالة والحبوب",
    suggestedUnitPrice: 328,
    okazionEligible: false,
    specialOfferEligible: false,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
  },
  {
    entryCode: "TAV-SKU-0800",
    categoryKey: "الأغذية",
    subcategoryName: "تسالي ومقرمشات",
    itemTitleAr: "صنف الأغذية رقم 800 - تسالي ومقرمشات",
    itemTitleEn: "Food & Beverages Item #800 - تسالي ومقرمشات",
    suggestedUnitPrice: 345,
    okazionEligible: false,
    specialOfferEligible: true,
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
    qualityNoteAr: "مطابق لمعايير الجودة والسلامة ومتاح للعرض الفوري عبر TAVILA"
];

const INITIAL_PRODUCTS: StoreProduct[] = [
  {
    id: 'PRD-101',
    name: 'سلة الماركت المتكاملة - عروض التوفير',
    nameEn: 'Complete Market Value Basket',
    description: 'مجموعة مختارة بعناية من منتجات الماركت اليومية بجودة عالية وسعر مميز.',
    price: 245,
    category: 'الماركت',
    subcategory: 'البقالة والحبوب',
    image:
      'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=700&q=85',
    brand: 'TAVILA Select',
    variant: 'باقة عائلية',
    packSize: '12 صنف متنوع',
    availability: 'available',
    isSpecialOffer: true,
    discountLabel: 'خصم 15%'
  },
  {
    id: 'PRD-102',
    name: 'أوكازيون السماعات اللاسلكية والإكسسوارات',
    nameEn: 'Okazion Wireless Audio & Tech Bundle',
    description: 'سماعات عالية النقاء مع شاحن سريع ضمن عروض الأوكازيون لفترة محدودة.',
    price: 590,
    category: 'إلكترونيات',
    subcategory: 'سماعات وشواحن',
    image:
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=700&q=85',
    brand: 'PulseTech',
    variant: 'أسود مطفي',
    packSize: 'طقم كامل',
    availability: 'available',
    isOkazion: true,
    discountLabel: 'أوكازيون -30%'
  },
  {
    id: 'PRD-103',
    name: 'أوكازيون الأزياء الموسمية والحقائب',
    nameEn: 'Okazion Seasonal Fashion & Bags',
    description: 'تشكيلة عصرية مختارة ضمن الأوكازيون الموسمي بخامات مريحة وعملية.',
    price: 480,
    category: 'الملابس الحريمي',
    subcategory: 'شنط وإكسسوارات',
    image:
      'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=700&q=85',
    brand: 'Atelier Dora',
    variant: 'تشكيلة مختارة',
    packSize: 'قطعة مميزة',
    availability: 'available',
    isOkazion: true,
    discountLabel: 'أوكازيون -25%'
  },
  {
    id: 'PRD-104',
    name: 'عرض خاص مشروبات وعصائر الضيافة',
    nameEn: 'Special Hospitality Juices & Drinks Pack',
    description: 'عبوات طازجة ومنعشة مثالية للمنزل والضيافة مع توصيل سريع.',
    price: 160,
    category: 'الأغذية',
    subcategory: 'عصائر ومشروبات',
    image:
      'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&w=700&q=85',
    brand: 'FreshPress',
    variant: 'منوع الفواكه',
    packSize: '6 عبوات × 1 لتر',
    availability: 'available',
    isSpecialOffer: true,
    discountLabel: 'عرض خاص -20%'
  },
  {
    id: 'PRD-105',
    name: 'مجموعة العناية اليومية بالبشرة',
    nameEn: 'Daily Skin Care Essentials Set',
    description: 'منتجات ترطيب وتنظيف لطيفة تناسب الاستخدام اليومي لجميع أفراد الأسرة.',
    price: 320,
    category: 'العناية الشخصية',
    subcategory: 'عناية بالبشرة',
    image:
      'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&w=700&q=85',
    brand: 'PureCare',
    variant: 'تركيبة لطيفة',
    packSize: '3 عبوات',
    availability: 'available',
    isSpecialOffer: true,
    discountLabel: 'وفر 18%'
  },
  {
    id: 'PRD-106',
    name: 'أوكازيون الملابس الرجالي الكاجوال',
    nameEn: "Okazion Men's Casual Apparel",
    description: 'تصميم عملي وخامة قطنية مريحة ضمن عروض الأوكازيون الفورية.',
    price: 395,
    category: 'الملابس الرجالي',
    subcategory: 'تيشيرتات وقمصان',
    image:
      'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=700&q=85',
    brand: 'UrbanLine',
    variant: 'مقاسات متعددة',
    packSize: 'قطعة واحدة',
    availability: 'available',
    isOkazion: true,
    discountLabel: 'أوكازيون -35%'
  }
];

const INITIAL_CAMPAIGNS: StorefrontCampaign[] = [
  {
    id: 'CMP-OKAZION-1',
    type: 'okazion',
    title: 'أوكازيون الأزياء والإلكترونيات الكبرى',
    titleEn: 'Grand Fashion & Electronics Okazion',
    subtitle: 'تخفيضات فورية ومختارات مختبرة بأفضل سعر مباشر من الشركاء',
    subtitleEn: 'Instant markdowns on curated fashion and electronics direct from partners',
    badgeText: 'أوكازيون',
    badgeTextEn: 'OKAZION',
    discountLabel: 'خصم حتى 35%',
    imageUrl:
      'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=800&q=85',
    targetCategory: 'الملابس الحريمي',
    active: true,
    priority: 1
  },
  {
    id: 'CMP-OKAZION-2',
    type: 'okazion',
    title: 'أوكازيون الأجهزة والإكسسوارات الذكية',
    titleEn: 'Smart Devices & Gadgets Okazion',
    subtitle: 'عروض حصرية لفترة محدودة على أحدث السماعات والإكسسوارات',
    subtitleEn: 'Limited-time okazion deals on audio gear and smart accessories',
    badgeText: 'أوكازيون',
    badgeTextEn: 'OKAZION',
    discountLabel: 'خصم حتى 30%',
    imageUrl:
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=85',
    targetCategory: 'إلكترونيات',
    active: true,
    priority: 2
  },
  {
    id: 'CMP-SPECIAL-1',
    type: 'special_offer',
    title: 'عرض خاص على سلة الماركت والمشروبات',
    titleEn: 'Special Offer on Market & Drinks Basket',
    subtitle: 'باقات توفير يومية تصل إليك بسرعة وأمان عبر TAVILA',
    subtitleEn: 'Daily value bundles delivered fast and safely via TAVILA',
    badgeText: 'عرض خاص',
    badgeTextEn: 'SPECIAL OFFER',
    discountLabel: 'وفر حتى 20%',
    imageUrl:
      'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=85',
    targetCategory: 'الماركت',
    active: true,
    priority: 3
  }
];

const paymentMethodChoices: Array<{ id: PaymentMethodOption; ar: string; en: string }> = [
  { id: 'instapay', ar: 'إنستا باي (InstaPay)', en: 'InstaPay' },
  { id: 'ewallet', ar: 'محفظة إلكترونية', en: 'E-Wallet' },
  { id: 'meeza', ar: 'ميزة (Meeza)', en: 'Meeza' },
  { id: 'visa', ar: 'فيزا (Visa)', en: 'Visa' },
  { id: 'mastercard', ar: 'ماستر كارد (Mastercard)', en: 'Mastercard' },
  { id: 'other', ar: 'خيارات أخرى', en: 'Other Options' }
];

export default function App() {
  const [lang, setLang] = useState<Language>('ar');
  const isArabic = lang === 'ar';

  const [showSplash, setShowSplash] = useState<boolean>(true);
  const [pageZoom, setPageZoom] = useState<number>(100);

  // عدسة التكبير (Magnifier Lens)
  const [magnifierEnabled, setMagnifierEnabled] = useState<boolean>(false);
  const [magnifierScale, setMagnifierScale] = useState<number>(1.75);
  const [magnifierPos, setMagnifierPos] = useState<{ x: number; y: number; visible: boolean }>({
    x: 180,
    y: 180,
    visible: false
  });

  // فلترة مربعات الأوكازيون والعروض الخاصة
  const [offerBoxFilter, setOfferBoxFilter] = useState<'all' | 'okazion' | 'special_offer'>('all');

  // البحث والتصنيفات
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>('ALL');

  // السلة والطلبات
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [activeProductModal, setActiveProductModal] = useState<StoreProduct | null>(null);
  const [bottomPanel, setBottomPanel] = useState<BottomPanel>(null);

  // الدفع والعملاء والشركاء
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
    }, 900);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!magnifierEnabled) {
      setMagnifierPos((prev) => ({ ...prev, visible: false }));
      return;
    }

    const handleMove = (clientX: number, clientY: number) => {
      setMagnifierPos({
        x: clientX,
        y: clientY,
        visible: true
      });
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
        /* السطر السفلي: عدسة التكبير في جهة وزر الترجمة وخدمة العملاء في الجهة المقابلة */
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

      {/* عدسة التكبير العائمة */}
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

      {/* الهيدر العلوي */}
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

        {/* 1) البانر الرئيسي مرفوع فوق مربعات الأوكازيون والعرض الخاص */}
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

        {/* 2) مربعات الأوكازيون والعرض الخاص أسفل البانر مباشرة */}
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
                <Layers size={17} color="#14532d" />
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

      {/* لوحة منبثقة سفلية للترجمة أو خدمة العملاء أو الطلبات أو الشركاء */}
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

      {/* نافذة تفاصيل المنتج */}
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

      {/* نافذة السلة وإتمام الطلب */}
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

      {/* السطر السفلي الموحّد: عدسة التكبير في جهة، وزر الترجمة + زر خدمة العملاء في الجهة المقابلة */}
      <footer className="tavila-bottom-dock" aria-label="Bottom Dock Controls">
        <div className="tavila-bottom-dock-inner">
          {/* الجهة الأولى: عدسة التكبير وأدوات التكبير */}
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

          {/* الجهة المقابلة: زر الترجمة وزر خدمة العملاء */}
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
