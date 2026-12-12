import './notifications-mobile-fix.css';
import StaffCodeEntry from './access/StaffCodeEntry';
import { requestStaffCode } from './access/staffCode';
// src/App.tsx
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ShoppingCart,
  User,
  Home,
  CreditCard,
  Search,
  ChevronRight,
  ChevronLeft,
  Share2,
  Plus,
  Minus,
  Trash2,
  LogOut,
  Clock,
  Edit3,
  Handshake,
  Sparkles,
  Tag,
  Megaphone,
  Layers,
  TrendingUp,
  MessageCircle,
  PhoneCall,
  Headset, 
  Truck,
  ShieldCheck,
  X,
  Eye,
  Package,
  Check,
  ArrowRight,
  Star,
  Store,
  Wrench,
  Share,
  PlusSquare
} from 'lucide-react';
import { createPortal } from 'react-dom';
import GlobalProductSearch from './GlobalProductSearch';
import { searchProducts } from './lib/productSearch';
import { logSearchMiss } from './lib/searchMissLog';
import { catalog, categoryMergeMap } from './catalog';
const WhatsAppSheet = React.lazy(() => import('./whatsapp/WhatsAppSheet'));
import { products as catalogProducts } from './products';
import {
  getPlatformCommissionRate
} from './platformSettings';
import type CustomerLocationType from './CustomerLocation';
import type CheckoutType from './Checkout';
import type PartnerLoginType from './PartnerLogin';
import type ProductPageType from './ProductPage';
import type MobileCameraUploaderType from './MobileCameraUploader';
import type CallCenterDashboardType from './CallCenterDashboard';
// الشاشات اللي مش أول حاجة العميل بيشوفها بتتحمّل لوحدها: صفحة المنتج، الدفع،
// تسجيل الشريك، الكاميرا، والموقع. كده أول شاشة بتوصل قبل باقي المتجر.
const LazyCheckout = React.lazy(() => import('./Checkout'));
const LazyProductPage = React.lazy(() => import('./ProductPage'));
const LazyShopPage = React.lazy(() => import('./shops/ShopPage'));
const LazyShopsStrip = React.lazy(() => import('./shops/ShopsStrip'));
const LazyShopsPage = React.lazy(() => import('./shops/ShopsPage'));
const LazyDbProductPage = React.lazy(() => import('./product/DbProductPage'));
const LazyPartnerLogin = React.lazy(() => import('./PartnerLogin'));

// شاشات الشركاء (الاشتراك والدخول) بتتحمّل عند الحاجة بس، فالمتجر مايدفعش
// حجمها في التحميل الأول.
const LazyPartnerSignupSheet = React.lazy(() =>
  import('./design/PartnerSignupSheet').then((module) => ({
    default: module.PartnerSignupSheet
  }))
);
const LazyPartnerLoginSheet = React.lazy(() =>
  import('./design/PartnerSignupSheet').then((module) => ({
    default: module.PartnerLoginSheet
  }))
);
const LazyMobileCameraUploader = React.lazy(
  () => import('./MobileCameraUploader')
);
const LazyCallCenterDashboard = React.lazy(() => import('./CallCenterDashboard'));
const LazyCustomerLocation = React.lazy(() => import('./CustomerLocation'));

// غلاف بسيط بيفضل نفس الاسم والخصائص، فالاستخدام في الشاشات ما اتغيرش.
const CustomerLocation = (
  props: React.ComponentProps<typeof CustomerLocationType>
) => (
  <React.Suspense fallback={null}>
    <LazyCustomerLocation {...props} />
  </React.Suspense>
);
const MobileCameraUploader = (
  props: React.ComponentProps<typeof MobileCameraUploaderType>
) => (
  <React.Suspense fallback={null}>
    <LazyMobileCameraUploader {...props} />
  </React.Suspense>
);
const CallCenterDashboard = (
  props: React.ComponentProps<typeof CallCenterDashboardType>
) => (
  <React.Suspense fallback={null}>
    <LazyCallCenterDashboard {...props} />
  </React.Suspense>
);

// جلسة صاحب الصلاحيات في التاب: بتُكتب لما يختار لوحته، وبتُقرا وقت تحميل
// الصفحة عشان الريفريش يرجّعه لنفس اللوحة. sessionStorage بتاعة التاب بس.
type OwnerTabSession = {
  name?: string;
  email?: string;
  phone?: string;
  workspace?: string;
  ownerVerified?: boolean;
};

const readOwnerTabSession = (): OwnerTabSession | null => {
  try {
    const raw = window.sessionStorage.getItem('tavila-owner-session');
    if (!raw) return null;
    const parsed = JSON.parse(raw) as OwnerTabSession;
    // الجلسة المحفوظة بتتعتمد على علامة تحقق كتبها السيرفر، مش على بيانات مكتوبة هنا.
    return parsed && parsed.ownerVerified ? parsed : null;
  } catch {
    return null;
  }
};

// لما السيرفر يتأكد من كود المدير، الجلسة بتبقى هوية صاحب المتجر نفسه.
// بنعلّم التاب بعلامة تحقق عشان بوابة الملكية ماتقفلش لوحة المدير بعد الدخول.
const markOwnerTabSessionVerified = (workspace: string): void => {
  try {
    const raw = window.sessionStorage.getItem('tavila-owner-session');
    const parsed = raw ? (JSON.parse(raw) as OwnerTabSession) : {};
    window.sessionStorage.setItem(
      'tavila-owner-session',
      JSON.stringify({ ...parsed, workspace, ownerVerified: true })
    );
  } catch {
    /* التخزين مقفول */
  }
};

const RolePortal = React.lazy(() => import('./access/RolePortal'));
const GmSetup = React.lazy(() => import('./access/GmSetup'));
const ManagerChangeCode = React.lazy(() => import('./access/ManagerChangeCode'));
const ManagerCommission = React.lazy(() => import('./access/ManagerCommission'));
const ManagerActivity = React.lazy(() => import('./access/ManagerActivity'));
const ManagerEmailLogin = React.lazy(() => import('./access/ManagerEmailLogin'));
const ManagerWhatsAppApi = React.lazy(() => import('./access/ManagerWhatsAppApi'));
const ManagerDomainCheck = React.lazy(() => import('./access/ManagerDomainCheck'));
const ManagerPricingCenter = React.lazy(() => import('./access/ManagerPricingCenter'));
const ManagerAds = React.lazy(() => import('./access/ManagerAds'));
const ManagerLinks = React.lazy(() => import('./access/ManagerLinks'));
const LinkRedeem = React.lazy(() => import('./access/LinkRedeem'));
import { supabase } from './lib/supabase';
const CityRouter = React.lazy(() => import('./city/CityRouter'));
import { translate, translateCategory, formatMoney } from './translations';
import { formatDigits, formatTextDigits } from './lib/digits';
import { HOME_SERVICE_TRADES, tradeLabel } from './lib/homeServiceTrades';
import { StallFacade } from './souq/StallArt';
import { SHOP_RENDERS } from './souq/shopRenders';
import LegalPage, { LEGAL_LINKS, type LegalSlug } from './legal/LegalPages';
import { pickStallPhoto } from './souq/StallArt';
import CategoryBand from './souq/CategoryBand';
import { hasConfiguredSupabase, supabaseUrl, supabaseAnonKey } from './lib/supabaseEnv';
import { normalizeInternationalPhone } from './lib/phone';
import { getSupabaseClient } from './lib/supabaseClientLazy';
import { readGeo } from './city/geo';
import LocationPicker from './location/LocationPicker';
import { merchantServesArea, readCoverageMap } from './location/merchantCoverage';
import {
  areaLabel,
  readCustomerArea,
  writeCustomerArea,
  type CustomerArea
} from './location/customerArea';
import { resolveOrderGovernorateId, submitOrder } from './services/orders';
import { STORE_WHATSAPP_DISPLAY } from './lib/storeContact';

import {
  CODE_CHECK_MESSAGES,
  PARTNER_KIND_LABELS,
  applicationWhatsAppMessage,
  findDemoCode,
  buildWhatsAppLink,
  checkActivationCode,
  consumeActivationCode,
  createApplication,
  formatDateShort,
  readApplications,
  readSettings
} from './lib/partnerProgram';
import type { PartnerApplicationRecord, PartnerKind } from './lib/partnerProgram';
import {
  DEFAULT_SHOP_PAGE_SETTINGS,
  bandMatchesPrice,
  readShopPageSettings
} from './lib/shopSettings';
import type { ShopPageSettings, ShopPriceBand } from './lib/shopSettings';
import { offerForProduct, offerStatus, readOffers } from './lib/offers';
import type { OfferRecord } from './lib/offers';
import {
  CATALOG_UPDATED_EVENT,
  PRODUCT_IMAGE_PLACEHOLDER,
  mergeCatalogSeed,
  removeCatalogProductsOnce,
  syncCatalogPrices,
  readCatalog,
  upsertCatalogProduct
} from './lib/catalogStore';
import {
  CATALOG_PRICE_STAMP,
  EXPORT_IMPORT_FLAG,
  HERB_REMOVAL_FLAG,
  ISIS_REMOVAL_FLAG,
  PRICE_SYNC_STAMP_KEY,
  REMOVED_HERB_IDS,
  REMOVED_ISIS_IDS,
  catalogExportSeed,
  catalogFilePrices
} from './lib/catalogImport';
import {
  catalogNodePaths,
  ensureCatalogAssignments
} from './lib/catalogSections';
import { consolidateDairy } from './lib/treeConsolidation';
import { savingsBadge, unitPriceLabel } from './lib/priceExtras';
import { isShelfVisible } from './lib/shelfVisibility';
import type { CatalogRecord } from './lib/catalogStore';
import { profileAddressLine, readSavedProfile } from './lib/savedProfile';
import type { SavedDeliveryProfile } from './lib/savedProfile';
import {
  sessionOnlyGet,
  sessionOnlyRemove,
  sessionOnlySet
} from './lib/sessionOnlyStorage';


import type {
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
import RewardsHomeSection from './points/RewardsHomeSection';
import { getCategoryMark } from './lib/categoryMarks';
import SouqPage from './souq/SouqPage';
import ShopTile from './souq/ShopTile';
import { buildSouqStalls } from './souq/stalls';
import InlineAdStripView from './ads/InlineAdStripView';
import AnnouncementBar from './marketing/AnnouncementBar';
import TrustBar from './marketing/TrustBar';
import RecentlyViewedRail from './marketing/RecentlyViewedRail';
import ShareRow from './marketing/ShareRow';
import {
  readRecentlyViewedIds,
  recordProductView
} from './marketing/marketingState';
import {
  buildCategoryOrder,
  ROTATION_WINDOW_HOURS
} from './sections/categoryOrder';
import {
  INTEREST_RETENTION_DAYS,
  categoryInterestScores,
  clearCategoryInterest,
  readInterestEvents,
  recordInterest,
  topInterestCategories
} from './personalization/categoryInterest';
import {
  AD_DESTINATIONS_STORAGE_KEY,
  AD_EVERY_N_PRODUCTS,
  MAX_ADS_PER_PAGE,
  INLINE_ADS_UPDATED_EVENT,
  readInlineAds,
  renderableAds,
  trackAdTap,
  type CategorySignal,
  type InlineAdStrip
} from './ads/inlineAds';
import { isUncoveredAreaError } from './lib/deliveryFeeRules';
import { fetchCatalogFromDb } from './lib/catalogDb';
import { getSellingPrice } from './lib/sellingPrice';
import './ads/inlineAds.css';
import PointsPage from './points/PointsPage';
import { shareProductLink } from './lib/productLink';

type Language = 'ar' | 'en';
type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{
    outcome: 'accepted' | 'dismissed';
    platform: string;
  }>;
};
type MerchantOffer = {
  id: string;
  merchantId?: string;
  merchantDraftId: string;
  catalogProductId?: string;
  price: number | null;
  stockCount: number;
  availability:
    | 'available'
    | 'out_of_stock'
    | 'coming_soon'
    | 'price_pending';
};

type StoreProduct = {
  id: string;       
  merchantId?: string;
  merchantDraftId?: string;
  catalogProductId?: string;
  /** عقدة شجرة الأقسام اللي المنتج فيها. */
  sectionId?: string;
  stockCount?: number;
  merchantOffers?: MerchantOffer[];
  name: string;
  description: string;
  price: number | null;
  category: string;
  subcategory: string;
  image: string | null;
  /** صورة محايدة من دفعات الكتالوج (من غير ماركة) — بتترتب الأول. */
  imageNeutral?: boolean;
  brand: string;
  variant: string;
  packSize: string;
  availability: 'available' | 'out_of_stock' | 'coming_soon' | 'price_pending';
  /** مرجع سوق مؤرخ من ملف بحث الأسعار. الشارة مش بتظهر من غيره. */
  referencePrice?: number | null;
  referenceSourceUrl?: string;
  referenceDate?: string;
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
    | 'rewards'
    | 'featured_products'
    | 'interesting_cats'
    | 'opening_soon'
    | 'trust_bar'
    | 'recently_viewed'
    | 'share_row';
  visible: boolean;
};

type BottomPanel =
  | 'account'
  | 'payment'
  | 'partner'
  | 'merchant_login'
  | 'sections'
  | 'service'
  | null;
type PartnerRole = 'merchant' | 'courier' | 'delivery_company' | 'call_center_partner' | 'home_services';

// الخدمات المنزلية بتتسجل كنوع تاجر في السجلات القديمة، لحد ما يبقى ليها مسارها.
const partnerKindOf = (role: PartnerRole): PartnerKind =>
  (role === 'home_services' ? 'merchant' : role) as PartnerKind;
type PaymentMethodOption =
  // الدفع عند الاستلام هو الوحيد الشغال دلوقتي. الباقي معروض «قريباً» لحد ما
  // تبقى فيه بوابة دفع حقيقية، عشان العميل ما يختارش حاجة تتسجل غيرها.
  | 'cod'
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
  customerLatitude?: number | null;
  customerLongitude?: number | null;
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
  merchantId?: string;
  catalogProductId?: string;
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
    commissionRate?: number;
    commissionAmount?: number;
  }>;
  subtotal: number;
  commissionTotal?: number;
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
  deliveryAreaId?: string;
  deliveryAreaName?: string | null;
  geoLocationText: string;
  customerLatitude?: number | null;
customerLongitude?: number | null;
  status: CustomerOrderStatus;
  failureReason?: string;
  // نسخة السيرفر: رقم الطلب عنده والتوكن اللي العميل بيشوف بيه طلبه.
  serverOrderId?: string;
  customerToken?: string;
  serverStatus?: 'saved' | 'failed';
  serverError?: string;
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



const SUPER_ADMIN_OWNER_FIRST_NAME = 'هشام';
// بيانات صاحب المتجر مابقيتش في الكود: المقارنة بتتم على السيرفر في دالة
// gm-unlock (action: owner_check) واللي بيرجع أيوة/لأ بس.

// مفيش كود مدير عام مكتوب في الكود: أي حد يقرا ملف الجافاسكربت كان بياخده.
// الكود بيتقرا من إعداد محفوظ على الجهاز، ولو مفيش كود متعين البوابة بترفض.
const readOwnerSecret = (key: string): string => {
  try {
    return localStorage.getItem(key) || '';
  } catch {
    return '';
  }
};

// كل تنسيقات المتجر في مكان واحد، عشان صفحة السوق كمان تاخدها.
const APP_STYLESHEET = `
        .tavila-app { --tavila-green: #14532d; --tavila-green-bright: #16a34a; --tavila-orange: #f97316; --tavila-orange-deep: #ea580c; --tavila-pale: #fff7ed; --tavila-border: #fed7aa; --tavila-zoom: 1; background: linear-gradient(180deg, #fffaf5 0%, #ffffff 38%, #fff7ed 100%); color: #252525; padding-bottom: 126px; min-height: 100vh; font-family: var(--font-body); font-variant-numeric: tabular-nums; }
        .tavila-app, .tavila-app input, .tavila-app select, .tavila-app button, .tavila-app textarea { box-sizing: border-box; font-family: var(--font-body); }
        .tavila-app h1, .tavila-app h2, .tavila-app .tavila-opening-heading, .tavila-app .tavila-partner-ad-title, .tavila-app .tavila-brand h1, .tavila-app .tavila-section-head h2 { font-family: var(--font-display); letter-spacing: -0.01em; }
        .tavila-app .tavila-product-item-title { font-family: var(--font-body); letter-spacing: 0; }
        .tavila-app .tavila-product-price, .tavila-app .tavila-product-price-pending, .tavila-app .tavila-cart-line strong { font-variant-numeric: tabular-nums; font-feature-settings: 'tnum' 1; }
        /* أي قفز لكارت منتج لازم يعدّي الهيدر اللاصق (٥٠px) والشريط اللي تحته */
        .tavila-app { scroll-padding-top: 96px; }
        .tavila-product-square, .tavila-product-item, .tavila-section { scroll-margin-top: 96px; }
        .tavila-header {
  position: sticky;
  top: 0;
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 4px 3%;
  min-height: 50px;
  background: linear-gradient(90deg, rgba(255,247,237,.98) 0%, rgba(255,255,255,.99) 52%, rgba(255,250,245,.98) 100%);
  border-bottom: 2px solid #fed7aa;
  backdrop-filter: blur(10px);
}
.tavila-brand {
  display: flex;
  align-items: center;
  gap: 7px;
  min-width: 0;
  flex: 1 1 auto;
}
.tavila-brand > div {
  min-width: 0;
  flex: 0 1 auto;
}
.tavila-brand img {
  display: block;
  width: 42px;
  height: 42px;
  object-fit: contain;
  border-radius: 9px;
  flex: 0 0 42px;
  border: 1px solid #fed7aa;
  background: #fff;
}
.tavila-brand h1 {
  margin: 0;
  color: var(--tavila-green);
  font-size: 18px;
  font-weight: 900;
  letter-spacing: .3px;
  line-height: 1.05;
  white-space: nowrap;
}
.tavila-brand h1 span {
  color: var(--tavila-orange);
}
.tavila-header-slogan {
  display: block;
  max-width: 100%;
  color: var(--tavila-orange-deep);
  font-size: 9px;
  font-weight: 800;
  line-height: 1.15;
  margin-top: 2px;
  white-space: normal;
  overflow-wrap: break-word;
  word-break: normal;
} 
        .tavila-brand > div { min-width:0; flex:1 1 auto; }
        .tavila-brand img { width:34px; height:34px; object-fit:contain; border-radius:8px; flex-shrink:0; border:1px solid #fed7aa; background:#fff; }
        .tavila-brand h1 { margin:0; color:var(--tavila-green); font-size:17px; font-weight:900; letter-spacing:.4px; line-height:1.1; }
        .tavila-brand h1 span { color:var(--tavila-orange); }
      .tavila-header-slogan { display:block; max-width:100%; color:var(--tavila-orange-deep); font-size:9px; font-weight:900; line-height:1.2; margin-top:1px; white-space:normal; overflow-wrap:break-word; word-break:normal; } 
        .tavila-owner-name-btn { margin-top:2px; border:1px solid #fed7aa; background:#fff7ed; color:#14532d; border-radius:7px; padding:1px 6px; font-size:10px; font-weight:800; cursor:pointer; }
        .tavila-header-actions { display:flex; align-items:center; justify-content:flex-end; gap:5px; flex-wrap:nowrap; flex-shrink:0; }
        .tavila-live-clock { display:inline-flex; align-items:center; gap:3px; padding:3px 7px; border-radius:8px; background:#fff7ed; border:1px solid var(--tavila-border); color:var(--tavila-green); font-size:10px; font-weight:800; white-space:nowrap; height:32px; }
        .tavila-icon-btn,.tavila-language-btn { position:relative; width:32px; height:32px; border:1px solid var(--tavila-border); border-radius:9px; background:#fff; color:var(--tavila-green); display:inline-flex; align-items:center; justify-content:center; cursor:pointer; flex-shrink:0; }
        .tavila-icon-btn:hover,.tavila-language-btn:hover { background:#fff7ed; border-color:var(--tavila-orange); color:var(--tavila-orange-deep); }
        .tavila-language-btn { width:auto; min-width:34px; padding:0 7px; font-weight:800; font-size:11px; }
        
.tavila-exit-subbar {
  padding: 5px 3%;
  background: #fff7ed;
  border-bottom: 1px solid #fed7aa;
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 5px;
}
.tavila-exit-subbar > div:nth-child(2) {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex: 1 1 190px;
  min-width: 0;
  gap: 5px;
}
.tavila-exit-subbar > div:nth-child(2) > div {
  min-width: 0;
  flex: 1 1 auto;
} 
.tavila-exit-btn {
  margin-inline-start: 0;
  flex-shrink: 0;
  height: 30px;
  padding: 0 12px;
  gap: 5px;
  border: 1px solid #fed7aa;
  border-radius: 10px;
  background: #fff;
  color: var(--tavila-green);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  font-weight: 800;
  cursor: pointer;
}
.tavila-exit-btn:hover {
  background: #fffaf5;
  border-color: var(--tavila-orange);
  color: var(--tavila-orange);
}
.tavila-location {
  padding: 5px 3%;
  background: #fffaf5;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  flex-wrap: wrap;
}

@media (max-width: 600px) {
  .tavila-exit-subbar {
    display: flex;
    align-items: center;
    flex-wrap: nowrap;
    gap: 6px;
    padding: 6px 3%;
  }

  .tavila-exit-subbar > div {
    flex: 1 1 auto;
    min-width: 0;
    overflow: hidden;
  }

  .tavila-exit-subbar > div:nth-child(2) {
    display: flex;
    align-items: center;
    flex-wrap: nowrap !important;
    min-width: 0;
    width: 100%;
    flex: 1 1 auto;
    gap: 5px;
  }

  .tavila-exit-subbar > div:nth-child(2) > div {
    min-width: 0;
    flex: 1 1 auto;
    white-space: nowrap;
    overflow: hidden;
    padding: 2px 6px;
  }

  .tavila-exit-subbar > div:nth-child(2) > div > span:nth-child(2) {
    min-width: 0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .tavila-exit-btn {
    height: 28px;
    padding: 0 8px;
    flex: 0 0 auto;
  }
      }
        .tavila-mini-cats-bar { padding:5px 3%; background:#fff; border-bottom:1px solid #fed7aa; display:flex; align-items:center; justify-content:center; gap:4px; }
        .tavila-mini-cats-scroll { display:flex; flex-wrap:wrap; justify-content:center; gap:5px; flex:1; padding:1px 0; }
        .tavila-mini-cats-scroll::-webkit-scrollbar { display:none; }
        .tavila-service-entry { display:flex; align-items:center; gap:10px; width:calc(100% - 24px); box-sizing:border-box; height:82px; margin:0 12px 10px; padding:8px 10px; border:1px solid #fdba74; border-radius:16px; background:linear-gradient(135deg,#fff7ed,#f0fdf4); cursor:pointer; text-align:start; }
        .tavila-service-entry img { width:64px; height:64px; flex:0 0 64px; object-fit:contain; display:block; }
        .tavila-service-entry-text { display:grid; gap:2px; min-width:0; }
        .tavila-service-entry-text strong { font-size:16px; font-weight:900; color:#14532d; line-height:1.2; }
        .tavila-service-entry-text span { font-size:11.5px; font-weight:700; color:#9a3412; line-height:1.35; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
        .tavila-service-entry-go { margin-inline-start:auto; color:#ea580c; display:inline-flex; align-items:center; }
        .tavila-product-under-actions { display:flex; gap:4px; align-items:stretch; }
        .tavila-product-under-actions .tavila-product-go-cat { flex:1 1 auto; }
        .tavila-product-share.is-compact { width:24px; height:24px; padding:0; display:grid; place-items:center; margin:0; }
        .tavila-product-share { flex:0 0 auto; margin:4px 0 2px; padding:4px 9px; border:1px solid #f1e5dc; border-radius:999px; background:#fff; color:#14532d; font-size:10.5px; font-weight:800; cursor:pointer; }
        .tavila-product-share.is-copied { border-color:#14532d; background:#14532d; color:#fff; }
        .tavila-product-go-cat { display:inline-flex; align-items:center; justify-content:center; gap:3px; width:100%; margin:4px 0 2px; padding:4px 6px; border:1px solid #f1e5dc; border-radius:999px; background:#fffaf6; color:#14532d; font-size:10.5px; font-weight:800; cursor:pointer; }
        .tavila-product-go-cat:hover { border-color:#f97316; color:#ea580c; }
        .tavila-mini-cat-btn { border:1px solid var(--tavila-border); background:#fffaf5; color:var(--tavila-green); border-radius:999px; padding:3px 9px; font-size:10px; font-weight:800; cursor:pointer; white-space:nowrap; flex:0 0 auto; }
        .tavila-mini-cat-more { background:#fff0e5; border-color:#fdba74; color:#ea580c; }
        .tavila-mini-cat-btn.market-priority { background:linear-gradient(135deg,#14532d,#ea580c); color:#fff; border-color:#14532d; box-shadow:0 2px 6px #ea580c33; }
        .tavila-mini-cat-btn:hover { border-color:var(--tavila-orange); color:var(--tavila-orange); }
        .tavila-mini-cat-btn.market-priority:hover { color:#fff; border-color:#14532d; }
        .tavila-mini-cats-bar .tavila-mini-nav-arrow { display:none; }
        .tavila-mini-nav-arrow { width:24px; height:24px; border:1px solid var(--tavila-border); border-radius:7px; background:#fff; color:var(--tavila-green); display:grid; place-items:center; cursor:pointer; flex-shrink:0; }
        .tavila-attached-banner-card { margin:5px 3%; padding:7px; border-radius:12px; background:linear-gradient(125deg,#fff7ed,#fffaf5); border:1px solid var(--tavila-border); box-shadow:0 2px 8px #f9731612; display:flex; flex-direction:column; align-items:center; justify-content:center; }
        .tavila-attached-banner-card img { width:100%; max-width:calc(420px * var(--tavila-zoom)); max-height:calc(112px * var(--tavila-zoom)); object-fit:contain; border-radius:9px; background:#fff; padding:2px; }
        .tavila-brand-band { margin:4px 3%; border-radius:14px; overflow:hidden; border:0; background:transparent; box-shadow:none; }
        .tavila-brand-band img { display:block; width:100%; height:auto; aspect-ratio:2400/391; object-fit:cover; border-radius:14px; }
        .tavila-partner-cards { display:grid; grid-template-columns:1fr 1fr; gap:6px; margin:2px 0 4px; }
        .tavila-partner-card { padding:0; border:2px solid #ece6da; border-radius:12px; overflow:hidden; background:#fff; cursor:pointer; display:flex; flex-direction:column; }
        .tavila-partner-card img { display:block; width:100%; height:auto; aspect-ratio:780/504; object-fit:cover; }
        .tavila-partner-card span { display:block; padding:4px 2px; background:#fffaf5; border-top:1px solid #f1e5dc; color:#14532d; font-size:10.5px; font-weight:800; }
        .tavila-partner-card.active { border-color:#14532d; box-shadow:0 0 0 2px #14532d22; }
        @media (max-width:640px) {
          .tavila-brand-band picture img { aspect-ratio:780/278; }
          .tavila-partner-ad-banner picture img { aspect-ratio:auto; max-height:260px; }
        }
        .tavila-couriers-strip { display:none; }
        .tavila-couriers-strip img { display:block; width:100%; height:auto; aspect-ratio:1600/400; object-fit:cover; border-radius:14px; border:1px solid var(--tavila-border); }
        @media (min-width:768px) { .tavila-couriers-strip { display:block; margin:16px auto 4px; max-width:800px; } }
        .tavila-banner-slogan-pill { display:inline-flex; align-items:center; gap:5px; padding:3px 12px; border-radius:999px; background:linear-gradient(90deg,#14532d,#ea580c); color:#fff; font-size:11px; font-weight:900; box-shadow:0 2px 6px #ea580c26; }
        .tavila-campaigns-strip { margin:4px 3%; display:grid; grid-template-columns:repeat(auto-fit,minmax(250px,1fr)); gap:8px; }
        /* كارت واحد ميفردش على عرض الصفحة كلها: بيتحدد بعرض معقول ويتوسّط الشريط. */
        .tavila-campaigns-strip:has(.tavila-campaign-card:only-child) { grid-template-columns:minmax(0,560px); justify-content:center; }
        .tavila-home-ad-slot { margin:4px 3%; }
        .tavila-campaign-card > div { flex:1 1 auto; min-width:0; }
        .tavila-campaign-card { border:1.5px solid #fdba74; border-radius:13px; background:linear-gradient(135deg,#ffffff 0%,#fff7ed 100%); padding:6px; display:flex; align-items:center; gap:7px; box-shadow:0 4px 12px #ea580c1f; text-align:start; }
        .tavila-campaign-card img { width:92px; align-self:stretch; min-height:72px; border-radius:10px; object-fit:cover; flex-shrink:0; border:1px solid #fdba74; background:#dcfce7; }
        /* على الشاشات الكبيرة الكارت بياخد عرض الصف، فالصورة بتكبر معاه بدل ما تفضل ٩٢px في الركن. */
        @media (min-width:700px) {
          .tavila-campaigns-strip:has(.tavila-campaign-card:only-child) .tavila-campaign-card img { width:210px; min-height:124px; }
        }
        .tavila-campaign-badge { display:inline-flex; align-items:center; gap:3px; padding:2px 9px; border-radius:999px; font-size:10px; font-weight:900; background:#fff7ed; color:#ea580c; border:1px solid #fdba74; }
        .tavila-campaign-discount { display:inline-block; margin-inline-start:5px; padding:2px 9px; border-radius:999px; font-size:11px; font-weight:900; background:#14532d; color:#fff; }
        .tavila-partner-ad-banner { margin:4px 3%; padding:0; border-radius:14px; background:#fffaf5; color:#fff; border:1px solid #fed7aa; box-shadow:0 4px 14px #ea580c29; cursor:pointer; display:block; text-align:start; width:calc(100% - 6%); overflow:hidden; }
        .tavila-partner-ad-banner img { display:block; width:100%; height:auto; max-height:300px; object-fit:contain; }
        /* مكان الأربع خانات: المساحة محفوظة زي ما هي والخانات مخفية،
           والإعلان بيقعد فوقها. من غير إعلان المساحة تفضل زي ما هي. */
        .tavila-trust-ad-slot { display:grid; margin:0; }
        .tavila-trust-ad-slot > * { grid-area:1 / 1; }
        .tavila-trust-hidden { visibility:hidden; }
        .tavila-trust-ad-slot.has-ad .tavila-trust-hidden { display:none; }
        .tavila-trust-ad { margin:10px 3%; width:auto; border:1px solid #f1e5dc; border-radius:12px; overflow:hidden; background:#fffaf6; display:block; padding:0; width:100%; align-self:center; }
        .tavila-trust-ad img, .tavila-category-ad img { display:block; width:100%; height:auto; max-height:calc(94vw * 1.25); object-fit:contain; }
        .tavila-ad-linked { cursor:pointer; border:1px solid #f1e5dc; background:#fffaf6; padding:0; display:block; width:100%; }
        .tavila-category-ad { margin:0 0 10px; border:1px solid #f1e5dc; border-radius:12px; overflow:hidden; background:#fffaf6; display:block; width:100%; padding:0; }
        .tavila-partner-ad-banner:hover { filter:brightness(1.03); }
        .tavila-partner-ad-badge { display:inline-flex; align-items:center; gap:4px; background:#fff7ed; color:#14532d; font-size:9px; font-weight:900; padding:2px 7px; border-radius:999px; flex-shrink:0; }
        .tavila-partner-ad-title { font-size:10.5px; font-weight:800; color:#fff; line-height:1.3; flex:1 1 auto; min-width:0; }
        .tavila-partner-ad-sub { margin:0; font-size:10.5px; font-weight:700; color:#ffedd5; line-height:1.35; }
        .tavila-partner-ad-cta { background:#fff; color:#ea580c; border-radius:10px; padding:7px 11px; font-size:11px; font-weight:900; white-space:nowrap; flex-shrink:0; box-shadow:0 2px 6px #0002; }
        .tavila-opening-soon-card { margin:6px 3%; padding:14px 14px; border-radius:15px; background:linear-gradient(125deg,#14532d 0%,#166534 58%,#ea580c 100%); color:#fff; border:1.5px solid #fed7aa; box-shadow:0 6px 18px #14532d2b; display:flex; align-items:center; justify-content:space-between; gap:12px; text-align:start; }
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
        .tavila-section { margin:4px 3%; }
        .tavila-section-head { display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:3px; text-align:center; }
        .tavila-section-head h2 { color:var(--tavila-green); font-size:17px; font-weight:800; margin:0; line-height:1.25; }
        .tavila-section-head h2::before { content:""; display:inline-block; width:5px; height:15px; border-radius:3px; margin-inline-end:7px; vertical-align:-2px; background:linear-gradient(180deg,var(--tavila-orange),var(--tavila-orange-deep)); }
        .tavila-section-head p { color:#8a8a8a; font-size:11px; font-weight:600; margin:1px 0 0; }
        .tavila-view-all { border:1px solid var(--tavila-border); background:#fff7ed; color:var(--tavila-orange-deep); font-size:11px; font-weight:800; cursor:pointer; white-space:nowrap; padding:4px 11px; border-radius:999px; }
         
        /* شبكة الأقسام في الرئيسية: عمودين × 3 صفوف، تمرير أفقي، 6 أقسام في الشاشة */
        .tavila-home-category-grid {
          display:grid;
          grid-template-columns:repeat(2,minmax(0,1fr));
          gap:8px;
          padding:4px 2px 9px;
        }
        .tavila-home-category-grid .tavila-category-tile { scroll-snap-align:none; }
        .tavila-home-category-grid .tavila-category-tile.section-not-ready { opacity:.72; cursor:default; }
        /* قلب أفقي بين الصفحات: كل صفحة ٣ أعمدة، والصفحة الأولى ٣ صفوف (٩ مربعات).
           آخر صفحة بتاخد اللي فاضل بس، فمفيش تكرار ومفيش مربعات فاضية. */
        .tavila-category-grid-3x3 {
          display:flex;
          gap:8px;
          overflow-x:auto;
          padding:4px 2px 9px;
          scroll-snap-type:x mandatory;
          -webkit-overflow-scrolling:touch;
          scrollbar-width:none;
        }
        .tavila-category-grid-3x3::-webkit-scrollbar { display:none; }
        .tavila-category-page {
          flex:0 0 100%;
          display:grid;
          grid-template-columns:repeat(3,minmax(0,1fr));
          grid-auto-rows:minmax(118px,auto);
          gap:8px;
          align-content:start;
          scroll-snap-align:start;
        }
        .tavila-category-grid-3x3 .tavila-category-tile { scroll-snap-align:none; }
        /* شيت الأقسام: شبكة رأسية بعمودين، من غير قلب أفقي */
        .tavila-sections-sheet-grid {
          display:grid;
          grid-template-columns:repeat(2,minmax(0,1fr));
          gap:8px;
          padding:2px 2px 4px;
        }
        .tavila-sections-sheet-grid .tavila-category-tile {
          scroll-snap-align:none;
          padding:6px;
        }
        .tavila-sections-sheet-grid .tavila-category-tile img {
          width:100%;
          height:52px;
          object-fit:cover;
          object-position:center;
          border-radius:9px;
        }
        .tavila-sections-sheet-grid .tavila-category-tile strong {
          font-size:11px;
          line-height:1.3;
        }
        .tavila-sections-sheet-grid .tavila-category-tile small {
          font-size:10px;
          font-weight:800;
          color:#b45309;
        }
        .tavila-sections-sheet-grid .tavila-category-tile.section-not-ready {
          opacity:.72;
          cursor:default;
        }
        .tavila-interesting-two-row-card { background:#fffaf5; border:1.5px solid var(--tavila-border); border-radius:13px; padding:8px; box-shadow:0 3px 10px #f9731610; }
        .tavila-interesting-two-row-wrap { display:flex; align-items:center; gap:4px; }
        .tavila-interesting-grid { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:7px; padding:1px 1px 3px; }
        @media(min-width:640px) { .tavila-interesting-grid { grid-template-columns:repeat(4,minmax(0,1fr)); gap:9px; } }
        .tavila-interesting-grid .tavila-category-tile { padding:6px; justify-content:flex-start; border-radius:12px; }
        .tavila-interesting-grid .tavila-category-tile img {
          width:100%;
          height:auto;
          aspect-ratio:1 / 1;
          object-fit:contain;
          background:#fff;
          border-radius:10px;
        }
        .tavila-interesting-grid .tavila-category-tile strong {
          display:block;
          width:100%;
          font-size:11px;
          line-height:1.3;
          min-height:0;
          max-height:none;
          white-space:normal;
          overflow:visible;
          overflow-wrap:anywhere;
          word-break:normal;
          -webkit-line-clamp:unset;
        }
        .tavila-interesting-grid .tavila-category-tile small {
          font-size:9.5px;
          color:var(--tavila-orange);
          font-weight:800;
        }
        .tavila-interesting-grid-2x { display:grid; grid-template-rows:repeat(2,minmax(0,1fr)); grid-auto-flow:column; grid-auto-columns:calc((100% - 10px) / 3); gap:6px; overflow-x:auto; flex:1; padding:1px 1px 5px; scroll-snap-type:x mandatory; -webkit-overflow-scrolling:touch; scrollbar-width:none; }
        .tavila-interesting-grid-2x::-webkit-scrollbar { display:none; }
        
        .tavila-interesting-grid-2x .tavila-category-tile {
          padding:5px;
          min-width:0;
          justify-content:flex-start;
          border-radius:12px;
        }
        .tavila-interesting-grid-2x .tavila-category-tile img {
          width:100%;
          height:62px;
          aspect-ratio:4 / 3;
          object-fit:cover;
          object-position:center;
          border-radius:9px;
        }
        
        .tavila-interesting-grid-2x .tavila-category-tile strong {
          display:-webkit-box;
          width:100%;
          font-size:10.5px;
          line-height:1.25;
          min-height:39px;
          max-height:39px;
          white-space:normal;
          overflow:hidden;
          overflow-wrap:break-word; word-break:normal;
          -webkit-box-orient:vertical;
          -webkit-line-clamp:3;
        }

        .tavila-interesting-grid-2x .tavila-category-tile small {
          font-size:8.5px;
        }
        .tavila-category-panel .tavila-section-head h2 {
          font-size:17px;
          line-height:1.4;
          font-weight:900;
        }
        .tavila-category-panel .tavila-section-head p {
          font-size:11px;
          line-height:1.5;
        }

        .tavila-category-tile {
          scroll-snap-align:start;
          border:1px solid var(--tavila-border);
          border-radius:14px;
          background:#fff;
          padding:7px;
          text-align:center;
          cursor:pointer;
          display:flex;
          flex-direction:column;
          align-items:center;
          justify-content:center;
          gap:3px;
          min-width:0;
          box-shadow:0 3px 9px #14532d10;
          transition:transform .16s ease,border-color .16s ease,box-shadow .16s ease;
        }
        .tavila-category-tile.market-center-tile {
          border:1.5px solid #14532d;
          background:linear-gradient(180deg,#f0fdf4,#fff7ed);
          box-shadow:0 3px 11px #14532d18;
        }
        .tavila-category-tile:hover,
        .tavila-category-tile:focus-visible {
          border-color:var(--tavila-orange);
          box-shadow:0 4px 12px #f9731624;
        }
        .tavila-category-tile:active { transform:scale(.98); }
        .tavila-category-tile img {
          display:block;
          width:100%;
          height:calc(76px * var(--tavila-zoom));
          border-radius:10px;
          object-fit:cover;
        }
        .tavila-category-tile strong {
          display:block;
          width:100%;
          color:#252525;
          font-size:11.5px;
          font-weight:900;
          line-height:1.35;
          margin-top:3px;
          text-align:center;
        }
        .tavila-category-tile small {
          display:block;
          color:#ea580c;
          font-weight:800;
          font-size:9px;
          margin-top:1px;
          line-height:1.2;
          text-align:center;
        }

        .tavila-bare-add { position:relative; width:32px; height:32px; border-radius:999px; border:none; background:#ea580c; color:#fff; display:inline-flex; align-items:center; justify-content:center; cursor:pointer; }
        .tavila-bare-add:active { transform:scale(.94); }
        .tavila-bare-add-badge { position:absolute; top:-5px; inset-inline-start:-5px; min-width:16px; height:16px; border-radius:999px; background:#14532d; color:#fff; font-size:9.5px; font-weight:900; display:inline-flex; align-items:center; justify-content:center; padding:0 3px; }
        .tavila-home-feed .tavila-product-square { padding:6px; gap:3px; border-radius:12px; width:auto !important; min-width:0 !important; max-width:100%; }
        .tavila-home-feed .tavila-product-square-actions { justify-content:flex-end; gap:0; }
        .tavila-home-feed .tavila-product-item-title { font-size:12px; line-height:1.35; }
        .tavila-home-feed .tavila-product-price { font-size:15px !important; }
        .tavila-home-feed .tavila-product-under-actions { display:none; }
        .tavila-home-feed-wrap { margin:2px 0 6px; }
        .tavila-home-feed { display:flex; overflow-x:auto; overflow-y:hidden; scroll-snap-type:x mandatory; -webkit-overflow-scrolling:touch; touch-action:pan-x pan-y; scrollbar-width:none; }
        .tavila-home-feed::-webkit-scrollbar { display:none; }
        .tavila-home-feed-page > * { min-width:0; width:100%; }
        .tavila-home-feed-page { flex:0 0 100%; scroll-snap-align:start; display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); grid-auto-rows:auto; gap:6px; padding:0 10px; box-sizing:border-box; }
        .tavila-home-feed-dots { display:flex; justify-content:center; align-items:center; gap:5px; margin-top:7px; }
        .tavila-home-feed-dot { width:6px; height:6px; border-radius:999px; background:#e7d8cc; display:block; }
        .tavila-home-feed-dot.is-active { background:#ea580c; width:16px; }
        .tavila-featured-strip { display:flex; gap:7px; overflow-x:auto; padding:2px 12px 6px; scroll-padding-inline-start:12px; scroll-snap-type:x mandatory; -webkit-overflow-scrolling:touch; }
        
        .tavila-product-square {
          position:relative;
          flex:0 0 calc(204px * var(--tavila-zoom));
          width:calc(204px * var(--tavila-zoom));
          min-width:0;
          border:1px solid var(--tavila-border);
          border-radius:14px;
          background:#fff;
          padding:9px;
          scroll-snap-align:start;
          display:flex;
          flex-direction:column;
          justify-content:space-between;
          gap:6px;
          box-shadow:0 3px 10px #14532d0d;
        }
        .tavila-promo-badge {
          display:inline-flex;
          align-items:center;
          justify-content:center;
          gap:3px;
          background:#fff7ed;
          color:#ea580c;
          border:1px solid #fed7aa;
          border-radius:999px;
          padding:2px 7px;
          font-size:8.5px;
          font-weight:900;
          align-self:flex-start;
        }
        .tavila-product-square-column {
          display:flex;
          flex-direction:column;
          gap:6px;
          text-align:start;
          min-width:0;
        }
        .tavila-product-top-img {
          display:block;
          width:100%;
          height:calc(118px * var(--tavila-zoom));
          border-radius:9px;
          object-fit:contain;
          background:#fff;
          border:1px solid #f1f1f1;
        }
        .tavila-product-horizontal-meta {
          display:flex;
          flex-direction:column;
          gap:4px;
          padding:2px 2px 0;
          min-width:0;
        }
        .tavila-product-item-title {
          display:-webkit-box;
          margin:0;
          font-size:12.5px;
          font-weight:900;
          color:#14532d;
          line-height:1.4;
          white-space:normal;
          overflow:hidden;
          overflow-wrap:break-word; word-break:normal;
          -webkit-box-orient:vertical;
          -webkit-line-clamp:2;
          min-height:34px;
        }
        .tavila-product-bold-details {
          margin:0;
          font-size:10px;
          font-weight:700;
          color:#8a8378;
          line-height:1.3;
          white-space:normal;
          overflow:hidden;
          overflow-wrap:break-word; word-break:normal;
          max-height:26px;
        }
        .tavila-product-price {
          display:block;
          color:#14532d;
          font-size:17px;
          line-height:1.35;
          font-weight:900;
        }
        .tavila-product-square-actions {
          display:grid;
          grid-template-columns:1.6fr 1fr;
          gap:6px;
        }
        .tavila-card-btn {
          width:100%;
          min-height:40px;
          border:0;
          border-radius:10px;
          padding:6px 4px;
          background:var(--tavila-green);
          color:#fff;
          font-size:12px;
          font-weight:800;
          cursor:pointer;
        }
        .tavila-card-btn.ghost {
          background:#fff;
          color:#14532d;
          border:1px solid #e7dccd;
        }
        .tavila-card-btn.orange {
          background:var(--tavila-orange);
        }
        .tavila-card-btn:disabled {
          background:#aaa;
          cursor:not-allowed;
        }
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
        .tavila-floating-search { top:auto !important; bottom:calc(66px + env(safe-area-inset-bottom)) !important; } 
        .tavila-top-btn { bottom:58px; }
        .tavila-floating-search {
          top: auto !important;
          bottom: calc(66px + env(safe-area-inset-bottom)) !important;
          background: #14532d;
          border: 2px solid #f97316;
          border-radius: 50%;
          color: #ffffff;
          box-shadow: 0 3px 12px #14532d35;
        }
         .tavila-panel-backdrop {
          position: fixed;
          inset: 0;
          z-index: 10030;
          background: #0006;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 12px;
          box-sizing: border-box;
        }
        .tavila-panel {
          width: 100%;
          max-width: 600px;
          max-height: 85vh;
          overflow: auto;
          background: #fff;
          border-radius: 18px;
          padding: 14px;
          /* آخر صف في الشيت ما ينزلش تحت شريط التنقل الثابت */
          padding-bottom: calc(72px + env(safe-area-inset-bottom));
          text-align: center;
          box-sizing: border-box;
          -webkit-overflow-scrolling: touch;
        }
         .tavila-floating-search-panel {
          position: fixed !important;
          top: 50% !important;
          left: 50% !important;
          right: auto !important;
          bottom: auto !important;
          transform: translate(-50%, -50%) !important;
          width: calc(100% - 24px);
          max-width: 600px;
          max-height: 80vh;
          overflow: visible;
          z-index: 10035;
          background: #ffffff;
          padding: 12px;
          border: 2px solid #14532d;
          border-radius: 16px;
          box-shadow: 0 8px 30px #0004;
          box-sizing: border-box;
        }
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
        .tavila-welcome-card { text-align:center; padding:14px 12px; border-radius:0; background:#ffffff; border:1.5px solid #f97316; display:grid; gap:10px; }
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
        @media(min-width:700px) { .tavila-trust-ad img, .tavila-category-ad img { max-height:calc(1040px * 1.1); } .tavila-product-grid { grid-template-columns:repeat(3,minmax(0,1fr)); } .tavila-home-ad-slot,.tavila-attached-banner-card,.tavila-brand-band,.tavila-workspace-box,.tavila-partner-ad-banner,.tavila-opening-soon-card,.tavila-campaigns-strip { max-width:1040px; margin:5px auto; } .tavila-section,.tavila-search-box { max-width:1140px; margin:7px auto; } }
`;

const LOGO_IMAGE = '/IMG_٢٠٢٦١١٢٩_٠٧١٧٥٨.png?v=3';
const HERO_IMAGE = '/file_000000007f1c81f49c9c06c7c3d3cf9b.png?v=3';
const SPLASH_IMAGE = '/1000252655.png';
const SAFE_FALLBACK_IMAGE = '/1000252654.png';
const PRODUCT_PLACEHOLDER_IMAGE =
  'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=700&q=85';

const ATTACHED_BRAND_BANNER = '/1000252998_2.png';
// صورة حقيقية لكارت «عرض خاص على سلة الماركت اليومية» (Pexels، ترخيص يسمح بالاستخدام التجاري بدون إسناد).
const SPECIAL_OFFER_CARD_IMAGE = '/campaigns/daily-market-basket.jpg';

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
  const normalizedName = catName.trim();

  if (normalizedName === 'الماركت') {
    return 'الماركت والاحتياجات اليومية';
  }

  return categoryMergeMap[normalizedName] ?? normalizedName;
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

// أرقام الدفع والخط الساخن بقت من قاعدة البيانات (tavila_public_settings)،
// مش مكتوبة في الكود: نفس الرقم بيتعدل من مكان واحد ومش بيتوزّع مع الباندل.

const sanitizeInput = (val: string): string =>
  val
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<[^>]*>?/gm, '')
    .replace(/javascript:/gi, '');

const normalizeDigits = (val: string): string => val.replace(/\D/g, '').trim();

// أرقام المالك بتتكتب بصيغ مختلفة: 01xxxxxxxxx أو +201xxxxxxxxx أو 0020...
// فالمقارنة بتتم على آخر 10 أرقام بعد شيل كود الدولة والأصفار.
const canonicalPhone = (val: string): string => {
  const digits = normalizeDigits(val);
  if (!digits) return '';
  const withoutCountry = digits.replace(/^00/, '').replace(/^20/, '');
  const trimmed = withoutCountry.replace(/^0+/, '');
  return trimmed.slice(-10);
};

const normalizeArabicName = (val: string): string =>
  val
    .replace(/[أإآا]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/\s+/g, ' ')
    .trim();

// المالك بيتأكد من السيرفر. أي حد يقرا الباندل مايقدرش يعرف إيميله ولا أرقامه.
const checkOwnerIdentityOnServer = async (params: {
  name?: string;
  email?: string;
  phone?: string;
}): Promise<boolean> => {
  try {
    const client = await getSupabaseClient();
    const { data } = await client.functions.invoke('gm-unlock', {
      body: {
        action: 'owner_check',
        name: params.name || '',
        email: params.email || '',
        phone: params.phone || ''
      }
    });
    return Boolean(data && data.match);
  } catch {
    return false;
  }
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

// Writes that the shopper is told about need to know whether they landed:
// private mode and a full quota both fail silently otherwise.
const safeStorageSetOk = (key: string, value: string): boolean => {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
};

const normalizeRoutePath = (rawPath: string): string => {
  if (!rawPath || rawPath === '/') return '/';
  const cleaned = rawPath.replace(/\/+$/, '');
  return cleaned || '/';
};

const paymentMethodChoices: Array<{
  id: PaymentMethodOption;
  ar: string;
  en: string;
  // available = العميل يقدر يختارها فعلاً. غير كده بتظهر «قريباً» ومتقفولة.
  available: boolean;
}> = [
  { id: 'cod', ar: 'الدفع عند الاستلام (كاش للمندوب)', en: 'Cash on delivery', available: true },
  { id: 'visa', ar: 'فيزا (Visa)', en: 'Visa', available: false },
  { id: 'mastercard', ar: 'ماستر كارد (Mastercard)', en: 'Mastercard', available: false },
  { id: 'meeza', ar: 'ميزة (Meeza)', en: 'Meeza', available: false },
  { id: 'ewallet', ar: 'محفظة إلكترونية', en: 'E-Wallet', available: false },
  { id: 'instapay', ar: 'إنستا باي (InstaPay)', en: 'InstaPay', available: false },
  { id: 'other', ar: 'خيارات أخرى', en: 'Other Options', available: false }
];

// اسم المندوب في سجل البيع بيتشال قبل أي تخزين: ده اسم موظف، مش بيانات
// منتج. باقي المسودة (اسم المنتج والسعر والصورة والمخزون) بتفضل زي ما هي.
const withoutCourierName = (
  draft: MerchantProductDraft
): MerchantProductDraft =>
  draft.soldLog
    ? { ...draft, soldLog: { ...draft.soldLog, courierName: '' } }
    : draft;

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
    imageUrl: SPECIAL_OFFER_CARD_IMAGE,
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
    id: 'SV-8',
    labelAr: 'مميزات الشراء (دفع عند الاستلام • توصيل • سلة واحدة • تواصل)',
    labelEn: 'Why Buy From Us Bar',
    valueText: 'قيمة 7',
    sectionKey: 'trust_bar',
    visible: true
  },
  {
    id: 'SV-7',
    labelAr: 'قسم النقاط والاستقطاب (نقاط • دعوة صديق • أول طلب)',
    labelEn: 'Points & Acquisition Section',
    valueText: 'قيمة 4',
    sectionKey: 'rewards',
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
    id: 'SV-9',
    labelAr: 'شوفته قبل كده (سجل تصفح الزائر)',
    labelEn: 'Recently Viewed Rail',
    valueText: 'قيمة 8',
    sectionKey: 'recently_viewed',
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
    id: 'SV-2',
    labelAr: 'إعلان انضمام الشركاء',
    labelEn: 'Partner Join Banner',
    valueText: 'قيمة 2',
    sectionKey: 'partner_cta',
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
  },
  {
    id: 'SV-10',
    labelAr: 'شارك تافيلا (واتساب + نسخ اللينك)',
    labelEn: 'Share TAVILA Row',
    valueText: 'قيمة 9',
    sectionKey: 'share_row',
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
  // الأقسام الرئيسية
  'الماركت والاحتياجات اليومية':
    'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=700&q=85',
  'المطاعم والوجبات الجاهزة':
    'https://data.eu.cntmbr.com/objev-brno/objev-brno/6b15e74e-6591-43a6-bbd8-76d66dee1270.jpeg',
  'المنزل والمنظفات والأدوات المنزلية':
    'https://images.unsplash.com/photo-1563453392212-326f5e854473?auto=format&fit=crop&w=700&q=85',
  'الصحة والعناية الشخصية والتجميل':
    'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=700&q=85',
  'الأطفال والرضع':
    'https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=700&q=85',
  'الحيوانات الأليفة':
    'https://images.unsplash.com/photo-1450778869180-41d0601e046e?auto=format&fit=crop&w=700&q=85',
  'الملابس والأزياء والأحذية والحقائب':
    'https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=700&q=85',
  'الإكسسوارات والهدايا':
    'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=700&q=85',
  'التعليم والمكتبات والألعاب':
    'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=700&q=85',
  'الإلكترونيات والموبايلات والأجهزة':
    'https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=700&q=85',
  'الأثاث والمفروشات والديكور':
    'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=700&q=85',
  'الأدوات والصيانة والسيارات':
    'https://images.unsplash.com/photo-1530124566582-a618bc2615dc?auto=format&fit=crop&w=700&q=85',
  'الزهور والنباتات':
    'https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=700&q=85',
  'التوريدات والجملة والمصانع':
    'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=700&q=85',

  // الماركت والأغذية
  الماركت:
    'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=700&q=85',
  الأغذية:
    'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=700&q=85',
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
  'التسالي والمقرمشات والشيبس':
    'https://images.unsplash.com/photo-1621447504864-d8686e12698c?auto=format&fit=crop&w=700&q=85',
  'المياه الغازية':
    'https://images.unsplash.com/photo-1554866585-cd94860890b7?auto=format&fit=crop&w=700&q=85',

  // المطاعم والكافيهات
  'البيتزا والفطائر':
    'https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?auto=format&fit=crop&w=700&q=85',
  'الكافيهات والمشروبات الساخنة':
    'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=700&q=85',

  // المنزل والتنظيف
  'المنظفات والمنزل':
    'https://images.unsplash.com/photo-1585421514284-efb74c2b69ba?auto=format&fit=crop&w=700&q=85',
  'الأدوات المنزلية والمطبخ':
    'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=700&q=85',

  // العناية والتجميل
  'العناية الشخصية':
    'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=700&q=85',
  'مستحضرات التجميل والعناية بالبشرة':
    'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=700&q=85',
  المكياج:
    'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=700&q=85',

  // الملابس والحقائب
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

  // الإلكترونيات والأجهزة
  إلكترونيات:
    'https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=700&q=85',
  'الموبايلات والإكسسوارات':
    'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=700&q=85',
  'الأجهزة المنزلية والإلكترونيات':
    'https://images.unsplash.com/photo-1558008258-3256797b43f3?auto=format&fit=crop&w=700&q=85',

  // باقي الأقسام
  إكسسوارات:
    'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=700&q=85',
  'الأدوات المكتبية والمدرسية':
    'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=700&q=85',
  'الكتب والقرطاسية':
    'https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=700&q=85',
  'الألعاب والترفيه':
    'https://images.unsplash.com/photo-1558877385-81a1e7e3c9a4?auto=format&fit=crop&w=700&q=85',
  'العدد والأدوات ومستلزمات الصيانة':
    'https://images.unsplash.com/photo-1581147036324-c1c89c2c8b5c?auto=format&fit=crop&w=700&q=85',
  'مستلزمات السيارات':
    'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=700&q=85',
  'مستلزمات المطاعم والفنادق':
    'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=700&q=85',
  'مستلزمات السوبر ماركت والتجار':
    'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=700&q=85',
  'منتجات المصانع والموردين':
    'https://images.unsplash.com/photo-1567789884554-0b844b597180?auto=format&fit=crop&w=700&q=85'
};

const subcategoryImages: Record<string, string> = {
  // الخضروات والفاكهة
  'الخضروات الطازجة':
    'https://images.unsplash.com/photo-1767978529638-ff1faefa00c5?auto=format&fit=crop&w=700&q=85',
  'الفاكهة الطازجة':
    'https://images.unsplash.com/photo-1610832958506-aa56368176cf?auto=format&fit=crop&w=700&q=85',
  'الأعشاب والخضروات الورقية':
    'https://lineageceramics.com/cdn/shop/articles/Heart-Herbs-Garden.jpg?v=1649394076',
  'الفاكهة المجففة والمكسرات': 'https://images.unsplash.com/photo-1608797178974-15b35a64ede9?auto=format&fit=crop&w=600&q=85',

  // اللحوم والدواجن والأسماك
  'اللحوم الحمراء': 'https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?auto=format&fit=crop&w=600&q=85',
  'الدواجن': 'https://images.unsplash.com/photo-1587593810167-a84920ea0781?auto=format&fit=crop&w=600&q=85',
  'المصنعات واللحوم الجاهزة': 'https://images.unsplash.com/photo-1529692236671-f1f6cf9683ba?auto=format&fit=crop&w=600&q=85',
  'الأحشاء ومستلزمات الطبخ': 'https://images.unsplash.com/photo-1602470520998-f4a52199a3d6?auto=format&fit=crop&w=600&q=85',
  'الأسماك الطازجة': 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=600&q=85',
  'المأكولات البحرية': 'https://images.unsplash.com/photo-1559737558-2f5a35f4523b?auto=format&fit=crop&w=600&q=85',
  'الأسماك المجمدة': 'https://images.unsplash.com/photo-1498654896293-37aaffe113fd?auto=format&fit=crop&w=600&q=85',
  'الأسماك المملحة والمدخنة': 'https://images.unsplash.com/photo-1535399831218-d5bd36d1a6b3?auto=format&fit=crop&w=600&q=85',

  // الألبان والبقالة
  'الألبان': 'https://images.unsplash.com/photo-1563636619-e9143da7973b?auto=format&fit=crop&w=600&q=85',
  'الجبن الأبيض': 'https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?auto=format&fit=crop&w=600&q=85',
  'الجبن المطبوخ': 'https://images.unsplash.com/photo-1452195100486-9cc805987862?auto=format&fit=crop&w=600&q=85',
  'منتجات الألبان': 'https://images.unsplash.com/photo-1571212515416-fef01fc43637?auto=format&fit=crop&w=600&q=85',
  'البيض': 'https://images.unsplash.com/photo-1506976785307-8732e854ad03?auto=format&fit=crop&w=600&q=85',
  'الأرز والمكرونة': 'https://images.unsplash.com/photo-1551462147-ff29053bfc14?auto=format&fit=crop&w=600&q=85',
  'الزيوت والسمن': 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=600&q=85',
  'السكر والمحليات': 'https://images.unsplash.com/photo-1581441363689-1f3c3c414635?auto=format&fit=crop&w=600&q=85',
  'البقوليات والحبوب': 'https://images.unsplash.com/photo-1515543904379-3d757afe72e4?auto=format&fit=crop&w=600&q=85',
  'الدقيق ومستلزمات الخبز': 'https://images.unsplash.com/photo-1627485937980-221c88ac04f9?auto=format&fit=crop&w=600&q=85',
  'المعلبات': 'https://images.unsplash.com/photo-1584263347416-85a696b4eda7?auto=format&fit=crop&w=600&q=85',
  'التوابل والصلصات': 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=600&q=85',
  'الشاي والقهوة والمشروبات الساخنة': 'https://images.unsplash.com/photo-1445116572660-236099ec97a0?auto=format&fit=crop&w=600&q=85',

  // المجمدات والمخبوزات والحلويات
  'الخضروات المجمدة': 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=600&q=85',
  'البطاطس والمقبلات': 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=600&q=85',
  'الدواجن واللحوم المجمدة': 'https://images.unsplash.com/photo-1604503468506-a8da13d82791?auto=format&fit=crop&w=600&q=85',
  'العجين والمخبوزات المجمدة': 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=85',
  'الخبز': 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=85',
  'المعجنات': 'https://images.unsplash.com/photo-1509365465985-25d11c17e812?auto=format&fit=crop&w=600&q=85',
  'الحلويات الشرقية': 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=600&q=85',
  'الحلويات الغربية': 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=600&q=85',
  'الآيس كريم': 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=600&q=85',

  // المطاعم والمشروبات
  'الوجبات المصرية': 'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=600&q=85',
  'الوجبات السريعة': 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=85',
  'الوجبات الصحية': 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=600&q=85',
  'الوجبات العائلية': 'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=600&q=85',
  'البيتزا': 'https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?auto=format&fit=crop&w=600&q=85',
  'الفطائر الحادقة': 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=85',
  'الفطائر الحلوة': 'https://images.unsplash.com/photo-1509365465985-25d11c17e812?auto=format&fit=crop&w=600&q=85',
  'القهوة': 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=600&q=85',
  'الشاي': 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=600&q=85',
  'المشروبات الباردة': 'https://images.unsplash.com/photo-1544145945-f9045340c7ee?auto=format&fit=crop&w=600&q=85',

  // المنزل والعناية
  'منظفات الملابس': 'https://images.unsplash.com/photo-1604335399105-a0c585fd81a1?auto=format&fit=crop&w=600&q=85',
  'منظفات المطبخ': 'https://images.unsplash.com/photo-1563453392212-326f5e854473?auto=format&fit=crop&w=600&q=85',
  'منظفات الحمام': 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=600&q=85',
  'أدوات النظافة': 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=600&q=85',
  'العناية بالشعر': 'https://images.unsplash.com/photo-1527799820374-dcf8d9d4a388?auto=format&fit=crop&w=600&q=85',
  'العناية بالبشرة': 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=600&q=85',
  'العناية بالجسم': 'https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?auto=format&fit=crop&w=600&q=85',
  'العناية بالفم والأسنان': 'https://images.unsplash.com/photo-1609840114035-3c981b782dfe?auto=format&fit=crop&w=600&q=85',
  'الحلاقة': 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=600&q=85',
  'المكياج': 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=600&q=85',
  'العطور': 'https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=600&q=85',

  // الأطفال والحيوانات
  'الحفاضات': 'https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=600&q=85',
  'طعام الأطفال': 'https://images.unsplash.com/photo-1566004100631-35d015d6a491?auto=format&fit=crop&w=600&q=85',
  'مستلزمات الرضاعة': 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=600&q=85',
  'طعام القطط': 'https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&w=600&q=85',
  'طعام الكلاب': 'https://images.unsplash.com/photo-1589924691995-400dc9ecc119?auto=format&fit=crop&w=600&q=85',

  // الملابس والإلكترونيات
  'ملابس رجالي': 'https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&w=600&q=85',
  'ملابس حريمي': 'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=600&q=85',
  'ملابس أطفال': 'https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=600&q=85',
  'الأحذية': 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=85',
  'الحقائب': 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=600&q=85',
  'الهواتف': 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=600&q=85',
  'إكسسوارات الموبايل': 'https://images.unsplash.com/photo-1605236453806-6ff36851218e?auto=format&fit=crop&w=600&q=85',
  'أجهزة المطبخ': 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=600&q=85',
  'الأثاث': 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=600&q=85',
  'الديكور': 'https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?auto=format&fit=crop&w=600&q=85',

  // الكتب والألعاب والأدوات
  'الكتابة': 'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=600&q=85',
  'الكراسات والورق': 'https://images.unsplash.com/photo-1531346878377-a5be20888e57?auto=format&fit=crop&w=600&q=85',
  'الكتب التعليمية': 'https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=600&q=85',
  'الكتب العامة': 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=600&q=85',
  'ألعاب الأطفال': 'https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?auto=format&fit=crop&w=600&q=85',
  'العدد اليدوية': 'https://images.unsplash.com/photo-1581147036324-c1c89c2c8b5c?auto=format&fit=crop&w=600&q=85',
  'الزهور الطبيعية': 'https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=600&q=85',
  'النباتات المنزلية': 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&w=600&q=85'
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

const normalizeSubcategoryKey = (value: string): string =>
  value
    .normalize('NFKC')
    .replace(/[\u064B-\u065F\u0670]/g, '')
    .replace(/\u0640/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLocaleLowerCase('ar');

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

  for (const rawCat of rawCombinedCategories) {
    const targetCat = ensureCat(rawCat.name);
    const wasMerged = targetCat.name !== rawCat.name.trim();
    for (const sub of rawCat.subcategories) {
      const subLabel = wasMerged
        ? `${rawCat.name} - ${sub.name}`
        : sub.name;
      const existingSub = targetCat.subcategories.find(
        (s) => normalizeSubcategoryKey(s.name) === normalizeSubcategoryKey(subLabel)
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

    const resolvedRetailPrice =
      typeof item.retailPrice === 'number' &&
      Number.isFinite(item.retailPrice) &&
      item.retailPrice > 0
        ? item.retailPrice
        : null;

    return {
      id: item.id || `detailed-${idx}`,
      name: item.name,
      description: item.variant,
      price: resolvedRetailPrice,
      category: mappedCategory,
      subcategory: mappedSubcategory,
      image: resolveSafeImage(
  item.imageUrl ||
    subcategoryImages[mappedSubcategory] ||
    categoryImages[mappedCategory] ||
    LOGO_IMAGE,
  LOGO_IMAGE
),
      brand: item.brand,
      variant: item.variant,
      packSize: item.packSize,
      availability:
        resolvedRetailPrice === null
          ? item.availability === 'out_of_stock' ||
            item.availability === 'coming_soon'
            ? item.availability
            : 'price_pending'
          : item.availability === 'price_pending'
            ? 'available'
            : item.availability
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
        .map((productName, productIndex): StoreProduct | null => {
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
            image: PRODUCT_IMAGE_PLACEHOLDER,
            brand: 'تافيلا',
            variant: subcategory.name,
            packSize: 'متوفر',
            availability: 'price_pending' as const
          };
        })
        .filter((item): item is StoreProduct => item !== null)
    )
);

const baseProducts: StoreProduct[] = [
  ...uniqueInitialProducts,
  ...additionalCatalogProducts
];

/** أرقام الواجهة: عربي-هندي في العربي، لاتيني في الإنجليزي، زي باقي الشاشة. */
const formatCount = (value: number, _language?: Language): string =>
  String(Math.max(0, Math.round(value)));

// المنتج اللي سعره «حسب سعر اليوم» (لحوم وأسماك طازة) بيتضاف للسلة من غير
// رقم، والسعر بيتأكد وقت التجهيز — مش بنعرضه بـ٠ جنيه.
const canAddToCart = (item: StoreProduct): boolean => {
  if (item.availability === 'price_pending') return true;
  if (item.availability !== 'available') return false;
  if (item.price === null || item.price === undefined) return true;
  return Number.isFinite(item.price) && item.price > 0;
};

// --- Product page helpers -------------------------------------------------
// Similar: same section, priced products inside a close price band first.
const buildSimilarProducts = (
  all: StoreProduct[],
  product: StoreProduct,
  limit = 8
): StoreProduct[] => {
  const basePrice =
    typeof product.price === 'number' && product.price > 0 ? product.price : null;
  const subKey = normalizeSubcategoryKey(product.subcategory || '');

  return all
    .filter(
      (candidate) =>
        candidate.id !== product.id && candidate.category === product.category
    )
    .map((candidate) => {
      const candidatePrice =
        typeof candidate.price === 'number' && candidate.price > 0
          ? candidate.price
          : null;
      const sameSubcategory =
        normalizeSubcategoryKey(candidate.subcategory || '') === subKey ? 1 : 0;
      const inBand =
        basePrice !== null &&
        candidatePrice !== null &&
        candidatePrice >= basePrice * 0.6 &&
        candidatePrice <= basePrice * 1.6
          ? 1
          : 0;
      const priceGap =
        basePrice !== null && candidatePrice !== null
          ? Math.abs(candidatePrice - basePrice)
          : Number.MAX_SAFE_INTEGER;

      return { candidate, sameSubcategory, inBand, priceGap };
    })
    .sort(
      (a, b) =>
        b.inBand - a.inBand ||
        b.sameSubcategory - a.sameSubcategory ||
        a.priceGap - b.priceGap
    )
    .slice(0, limit)
    .map((entry) => entry.candidate);
};

// Pairings: honest "goes with it" suggestions from complementary sections.
// There is no order history on the site yet, so this never claims that people
// buy these together; it is a rule over the product data we do have.
// خريطة «بيكمل إيه»: بتتكتب بالإيد لكل نوع أكل، ومصدرها الكتالوج الحقيقي.
// الهدف إن اللي بيشتري لحمة يشوف بطاطس وأرز وكاتشب، مش مسحوق غسيل.
const PAIRING_MAP: Array<{ match: RegExp; targets: string[] }> = [
  {
    match: /لحم|لحوم|بقري|ضاني|جاموس|دواجن|فراخ|دجاج|بانيه|كفتة|سجق|برجر|كبد|نعام/,
    targets: ['بطاطس', 'أرز', 'كاتشب', 'مايونيز', 'خضار مشكل', 'توابل', 'زيت', 'عيش', 'خبز', 'مكرونة']
  },
  {
    match: /سمك|أسماك|جمبري|بوري|بلطي|رنجة|سردين|ماكريل|حبار|كاليماري|سي فود|فيليه/,
    targets: ['أرز', 'ليمون', 'زيت', 'خضار مشكل', 'طحينة', 'مكرونة', 'توابل']
  },
  {
    match: /لبن|ألبان|جبن|زبادي|قشطة|بيض|لبنة|زبدة/,
    targets: ['عيش', 'خبز', 'مربى', 'شاي', 'بيض', 'عسل', 'حلاوة', 'بسكويت']
  },
  {
    match: /مكرونة|اسباجيتي|فيوزيلي|شعرية|لازانيا|مرمرية|قواقع|صدف|لسان عصفور/,
    targets: ['صلصة', 'جبنة', 'مفروم', 'كاتشب', 'توابل']
  },
  {
    match: /أرز|بقوليات|عدس|فول|حمص|دقيق|برغل/,
    targets: ['زيت', 'صلصة', 'توابل', 'فراخ', 'لحمة', 'سمن']
  },
  {
    match: /طماطم|خيار|بطاطس|بصل|جزر|ليمون|تفاح|موز|فراولة|رمان|أفوكادو|خضار|فاكهة/,
    targets: ['أرز', 'زيت', 'توابل', 'فراخ', 'لحمة', 'ليمون']
  },
  {
    match: /عيش|خبز|توست|فينو|كرواسون|باتيه|معجن|مخبوز/,
    targets: ['جبنة', 'لبن', 'بيض', 'مربى', 'عسل', 'شاي']
  },
  {
    match: /شاي|قهوة|نسكافيه|سكر|بن |كابتشينو|لاتيه|امريكانو|موكا/,
    targets: ['عيش', 'بسكويت', 'حلاوة', 'مربى', 'لبن', 'شوكولاتة']
  },
  {
    match: /عصير|مياه|كولا|بيبسي|فانتا|سفن أب|شويبس|ريد بول|مشروب/,
    targets: ['شيبس', 'بسكويت', 'شوكولاتة', 'عيش', 'كيك']
  },
  {
    match: /مجمد|فريز|ناجتس|ويدجز|بطاطس نصف/,
    targets: ['كاتشب', 'مايونيز', 'برجر', 'دجاج', 'عيش', 'خبز']
  },
  {
    match: /بيتزا|وجبة|كشري|شاورما|ساندوتش/,
    targets: ['بيبسي', 'كولا', 'عصير', 'كاتشب', 'مايونيز']
  },
  {
    match: /شوكولاتة|كيك|بسكويت|حلويات|بسكويت|براونيز/,
    targets: ['عصير', 'شاي', 'قهوة', 'لبن']
  },
  {
    match: /منظف|مسحوق|صابون|كلور|معطر|مطهر|شايني|برسيل|أريال|تايد|باهي|أوكسي/,
    targets: ['مناديل', 'أكياس', 'إسفنج', 'صابون', 'معطر', 'مقشة', 'فرشاة']
  },
  {
    match: /شامبو|معجون|كريم|عطر|غسول|مزيل|فرشاة أسنان|صابون/,
    targets: ['صابون', 'مناديل', 'معجون', 'شامبو', 'بلسم']
  },
  {
    match: /حفاض|بامبرز|فاين|رضع|أطفال/,
    targets: ['مناديل', 'صابون', 'شامبو', 'غسول']
  }
];

/**
 * المقترحات: الأول من خريطة «بيكمل إيه» (حاجة بتتاكل أو بتستخدم معاها)، وبعدين
 * نفس القسم الفرعي، وبعده نفس القسم الأب. ممنوع أكتر من صنفين من نفس القسم
 * الفرعي في الصف، وممنوع أي حاجة من قسم تاني غير اللي في الخريطة.
 */
const buildPairingProducts = (
  all: StoreProduct[],
  product: StoreProduct,
  limit = 6
): StoreProduct[] => {
  const hay = `${product.name} ${product.subcategory || ''} ${product.category}`;
  const rule = PAIRING_MAP.find((entry) => entry.match.test(hay));
  const targets = rule ? rule.targets : [];

  const subKey = (item: StoreProduct) =>
    normalizeSubcategoryKey(item.subcategory || '') ||
    normalizeMergedCategory(item.category || '');
  const productSub = normalizeSubcategoryKey(product.subcategory || '');

  const picked: StoreProduct[] = [];
  const perSub = new Map<string, number>();

  const take = (candidate: StoreProduct): boolean => {
    if (picked.length >= limit) return false;
    if (candidate.id === product.id) return false;
    if (picked.some((entry) => entry.id === candidate.id)) return false;
    if (typeof candidate.price !== 'number' || candidate.price <= 0) return false;
    const key = subKey(candidate);
    if ((perSub.get(key) || 0) >= 2) return false;
    perSub.set(key, (perSub.get(key) || 0) + 1);
    picked.push(candidate);
    return true;
  };

  // ١) خريطة «بيكمل إيه» — بالتناوب: صنف من كل نوع في الدورة الأولى،
  // وبعدين التاني، عشان أول كارتين ما يبقوش نفس الحاجة (بطاطس وبطاطس).
  const buckets = targets.map((token) => ({
    token,
    items: all.filter(
      (candidate) =>
        candidate.id !== product.id &&
        typeof candidate.price === 'number' &&
        candidate.price > 0 &&
        `${candidate.name} ${candidate.subcategory || ''}`.includes(token)
    )
  }));
  for (let round = 0; round < 3 && picked.length < limit; round += 1) {
    for (const bucket of buckets) {
      if (picked.length >= limit) break;
      const next = bucket.items.shift();
      if (next) take(next);
    }
  }

  // ٢) نفس القسم الفرعي
  if (picked.length < limit && productSub) {
    for (const candidate of all) {
      if (picked.length >= limit) break;
      if (normalizeSubcategoryKey(candidate.subcategory || '') === productSub) {
        take(candidate);
      }
    }
  }

  // ٣) نفس القسم الأب
  if (picked.length < limit) {
    for (const candidate of all) {
      if (picked.length >= limit) break;
      if (candidate.category === product.category) take(candidate);
    }
  }

  return picked;
};

/**
 * «منوعات من السوق الكبير»: صنف من كل دكان، دكاكين مختلفة، بس اللي ليه سعر
 * وصورة حقيقية. البذرة بتتحفظ في الجلسة، فالشاشة بتتغير من زيارة لزيارة
 * وبتفضل ثابتة في نفس الزيارة.
 */
const buildSouqVariety = (
  all: StoreProduct[],
  excludeId?: string,
  limit = 3
): { id: string; name: string; image: string; price: number; stallName: string }[] => {
  let seed = 1;
  try {
    const key = 'tavila-variety-seed';
    const stored = window.sessionStorage.getItem(key);
    if (stored) seed = Number(stored) || 1;
    else {
      seed = Math.floor(Math.random() * 100000) + 1;
      window.sessionStorage.setItem(key, String(seed));
    }
  } catch {
    seed = 1;
  }
  // مولّد أرقام ثابت من البذرة
  let state = seed % 2147483647;
  const next = () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };

  const stalls = buildSouqStalls(all);
  const eligible = stalls
    .map((stall) => ({
      stall,
      items: stall.items.filter(
        (item) =>
          item.id !== excludeId &&
          typeof item.price === 'number' &&
          item.price > 0 &&
          Boolean(item.image && String(item.image).trim())
      )
    }))
    .filter((entry) => entry.items.length > 0);

  if (eligible.length < 2) return [];

  // ترتيب عشوائي ثابت ثم أول دكان مختلف كل مرة
  const order = eligible
    .map((entry) => ({ entry, k: next() }))
    .sort((a, b) => a.k - b.k)
    .map((row) => row.entry);

  const out: { id: string; name: string; image: string; price: number; stallName: string }[] = [];
  for (const entry of order) {
    if (out.length >= limit) break;
    const pick = entry.items[Math.floor(next() * entry.items.length) % entry.items.length];
    out.push({
      id: pick.id,
      name: pick.name,
      image: String(pick.image),
      price: pick.price as number,
      stallName: entry.stall.name
    });
  }
  return out;
};

const getCategoryImage = (name: string): string =>
  resolveSafeImage(categoryImages[name], PRODUCT_PLACEHOLDER_IMAGE);

// لو صورة قسم أو تقسيم فشلت في التحميل، بنعرض علامة داخلية من الحزمة نفسها.
// مفيش استبدال بصورة تانية، ومفيش تغيير في صور المنتجات.
const TILE_FALLBACK_IMAGE = '/1000252654.png';
const handleTileImageError = (
  event: React.SyntheticEvent<HTMLImageElement>
): void => {
  const image = event.currentTarget;
  const fallback = new URL(TILE_FALLBACK_IMAGE, window.location.href).href;
  if (image.src === fallback) {
    image.onerror = null;
    return;
  }
  image.src = TILE_FALLBACK_IMAGE;
};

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
  onDetails,
  onOpenPage,
  quantityInCart = 0,
  onDecrease,
  deal = null,
  onGoToCategory,
  compactShare = false,
  bare = false
}: {
  item: StoreProduct;
  language: Language;
  onAdd: (id: string) => void;
  onDecrease?: (id: string) => void;
  onDetails: (item: StoreProduct) => void;
  onOpenPage?: (id: string) => void;
  quantityInCart?: number;
  deal?: { label: string; finalPrice: number } | null;
  onGoToCategory?: (item: StoreProduct) => void;
  /** جوه صفحة الدكان: «شارك» أيقونة صغيرة على ركن الصورة بدل زرار بعرض الكارت */
  compactShare?: boolean;
  /** كارت الشبكة: من غير أي أزرار زيادة — صورة واسم ومقاس وسعر وزرار + */
  bare?: boolean;
}) {
  const isAr = language === 'ar';
  const [justAdded, setJustAdded] = useState(false);
  const [shareState, setShareState] = useState<'idle' | 'copied' | 'shared'>('idle');
  const openPage = () => {
    if (onOpenPage) onOpenPage(item.id);
    else onDetails(item);
  };
  const briefSpecs = formatTextDigits(
    [item.brand, item.packSize].filter(Boolean).join(' • '),
    language
  );
  const offers = item.merchantOffers || [];

  // عرض أغلى من سعر الكتالوج مش عرض — بيتجاهل خالص، وسعر الكتالوج هو اللي بيظهر.
  const availableOffers = offers.filter(
    (offer) =>
      offer.availability === 'available' &&
      typeof offer.price === 'number' &&
      offer.price > 0 &&
      (typeof item.price !== 'number' || offer.price < item.price)
  );

  const lowestOfferPrice =
    availableOffers.length > 0
      ? Math.min(...availableOffers.map((offer) => offer.price as number))
      : null;
  return (
    <div className="tavila-product-square">
      <div className="tavila-product-square-column">
        <button
          type="button"
          onClick={openPage}
          aria-label={
            isAr
              ? `صفحة المنتج ${item.name}`
              : `Open ${item.name} page`
          }
          style={{
            display: 'block',
            width: '100%',
            padding: 0,
            border: 'none',
            background: 'transparent',
            cursor: 'pointer',
            borderRadius: 12,
            overflow: 'hidden'
          }}
        >
          <img
            src={resolveSafeImage(item.image, PRODUCT_IMAGE_PLACEHOLDER)}
            alt={item.name}
            loading="lazy"
            className="tavila-product-top-img"
            onError={(event) => {
              event.currentTarget.src = PRODUCT_IMAGE_PLACEHOLDER;
            }}
          />
        </button>

        {/* كل صورة منتج تحتها طريق مباشر لقسمها، وزرار شير للينك المنتج */}
        <div className="tavila-product-under-actions">
          <button
            type="button"
            style={bare ? { display: 'none' } : undefined}
            className={`tavila-product-share${shareState === 'copied' ? ' is-copied' : ''}${
              compactShare ? ' is-compact' : ''
            }`}
            onClick={async () => {
              const result = await shareProductLink(item.id, item.name);
              setShareState(result === 'copied' ? 'copied' : result === 'shared' ? 'shared' : 'idle');
              window.setTimeout(() => setShareState('idle'), 1800);
            }}
            aria-label={isAr ? 'شارك المنتج' : 'Share product'}
          >
            {compactShare ? (
              <Share2 size={12} />
            ) : shareState === 'copied' ? (
              isAr ? 'اتنسخ' : 'Copied'
            ) : shareState === 'shared' ? (
              isAr ? 'اتشير' : 'Shared'
            ) : isAr ? (
              'شارك'
            ) : (
              'Share'
            )}
          </button>
        </div>

        <div className="tavila-product-horizontal-meta">
          <h3
            className="tavila-product-item-title"
            onClick={openPage}
            style={{ cursor: 'pointer' }}
          >
            {formatTextDigits(item.name, language)}
          </h3>

          {briefSpecs && (
            <p className="tavila-product-bold-details">{briefSpecs}</p>
          )}

          <div style={{ marginTop: 2 }}>
            {getSellingPrice(item) === null ? (
              <span
                className="tavila-product-price-pending"
                style={{
                  display: 'inline-block',
                  padding: '3px 10px',
                  borderRadius: 999,
                  background: '#fde9d7',
                  color: '#b45309',
                  fontSize: 11.5,
                  fontWeight: 800
                }}
              >
                {isAr ? 'حسب سعر اليوم' : 'Price of the day'}
              </span>
            ) : (
              <div>
                <strong
                  className="tavila-product-price"
                  style={{
                    display: 'block',
                    color: deal ? '#c2410c' : '#14532d',
                    fontSize: 17,
                    fontWeight: 900,
                    lineHeight: 1.35
                  }}
                >
                  {formatMoney(
                    language,
                    deal ? deal.finalPrice : item.price
                  )}
                </strong>
                {(() => {
                  const unitLabel = unitPriceLabel(
                    deal ? deal.finalPrice : item.price,
                    item.packSize,
                    { subdivision: item.subcategory, name: item.name }
                  );
                  const badge = savingsBadge({
                    price: deal ? deal.finalPrice : item.price,
                    referencePrice: item.referencePrice,
                    referenceSourceUrl: item.referenceSourceUrl,
                    referenceDate: item.referenceDate
                  });
                  if (!unitLabel && !badge) return null;
                  return (
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 5,
                        flexWrap: 'wrap',
                        marginTop: 1
                      }}
                    >
                      {unitLabel && (
                        <span
                          style={{
                            fontSize: 10.5,
                            fontWeight: 700,
                            color: '#777'
                          }}
                        >
                          {formatTextDigits(unitLabel, language)}
                        </span>
                      )}
                      {badge && (
                        <span
                          style={{
                            fontSize: 10,
                            fontWeight: 900,
                            color: '#166534',
                            background: '#dcfce7',
                            border: '1px solid #86efac',
                            borderRadius: 999,
                            padding: '1px 7px'
                          }}
                        >
                          {formatTextDigits(badge.text, language)}
                        </span>
                      )}
                    </div>
                  );
                })()}
                {deal && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                      flexWrap: 'wrap'
                    }}
                  >
                    <span
                      style={{
                        fontSize: 11,
                        color: '#9ca3af',
                        textDecoration: 'line-through'
                      }}
                    >
                      {formatMoney(language, item.price)}
                    </span>
                    <span
                      style={{
                        fontSize: 9.5,
                        fontWeight: 900,
                        color: '#c2410c',
                        background: '#fff0e5',
                        border: '1px solid #fdba74',
                        borderRadius: 999,
                        padding: '2px 6px'
                      }}
                    >
                      {deal.label}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>
          {/* رقم المخزون اتشال من الكارت: الأرقام اللي كانت بتظهر كانت رقم
              واحد متكرر على كل منتج، فمش معلومة حقيقية للعميل. اللي بيفضل
              ظاهر هو حالة «غير متوفر» بس لما المنتج فعلاً مقفول. */}
          {offers.length > 0 && (
            <div
              style={{
                marginTop: 7,
                padding: '8px',
                borderRadius: 9,
                background: '#f0fdf4',
                border: '1px solid #bbf7d0',
                color: '#166534',
                fontSize: 10.5,
                fontWeight: 800,
                lineHeight: 1.7
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 5,
                  flexWrap: 'wrap'
                }}
              >
                <span>
                  {isAr
                    ? `عروض الشركاء: ${offers.length}`
                    : `Partner offers: ${offers.length}`}
                </span>

                <span style={{ color: '#15803d' }}>
                  {isAr
                    ? `متاح الآن: ${availableOffers.length}`
                    : `Available: ${availableOffers.length}`}
                </span>
              </div>

              {lowestOfferPrice !== null ? (
                <div
                  style={{
                    marginTop: 5,
                    paddingTop: 5,
                    borderTop: '1px solid #bbf7d0',
                    color: '#ea580c',
                    fontSize: 11,
                    fontWeight: 900
                  }}
                >
                  {isAr ? 'أقل سعر متاح: ' : 'Lowest available price: '}
                  {formatMoney(language, lowestOfferPrice)}
                </div>
              ) : (
                <div
                  style={{
                    marginTop: 5,
                    paddingTop: 5,
                    borderTop: '1px solid #bbf7d0',
                    color: '#a16207'
                  }}
                >
                  {isAr
                    ? 'لا توجد عروض متاحة بسعر محدد حالياً'
                    : 'No priced offers currently available'}
                </div>
              )}

              <div
                style={{
                  marginTop: 5,
                  color: '#166534',
                  fontSize: 10,
                  fontWeight: 700
                }}
              >
                {isAr
                  ? 'اضغط على التفاصيل لمقارنة العروض'
                  : 'Open details to compare offers'}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="tavila-product-square-actions">
        {canAddToCart(item) && quantityInCart > 0 && onDecrease ? (
          // الكمية بتتعدل في نفس الكارت: مفيش تنقّل ومفيش حركة للكارت.
          <div
            className="tavila-card-stepper"
            dir="ltr"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 4,
              minHeight: 40,
              width: '100%',
              border: '1px solid #ea580c',
              borderRadius: 10,
              background: '#fff7ed',
              padding: '2px 4px'
            }}
          >
            <button
              type="button"
              aria-label={isAr ? `قلل ${item.name}` : `Decrease ${item.name}`}
              onClick={() => onDecrease(item.id)}
              style={{
                width: 32,
                height: 34,
                border: 'none',
                borderRadius: 8,
                background: '#ffffff',
                color: '#ea580c',
                fontSize: 18,
                fontWeight: 900,
                lineHeight: 1,
                cursor: 'pointer'
              }}
            >
              −
            </button>
            <strong
              aria-live="polite"
              style={{
                fontSize: 14,
                fontWeight: 900,
                color: '#14532d',
                minWidth: 22,
                textAlign: 'center'
              }}
            >
              {formatCount(quantityInCart, language)}
            </strong>
            <button
              type="button"
              aria-label={isAr ? `زيد ${item.name}` : `Increase ${item.name}`}
              onClick={() => onAdd(item.id)}
              style={{
                width: 32,
                height: 34,
                border: 'none',
                borderRadius: 8,
                background: '#ea580c',
                color: '#ffffff',
                fontSize: 18,
                fontWeight: 900,
                lineHeight: 1,
                cursor: 'pointer'
              }}
            >
              +
            </button>
          </div>
        ) : canAddToCart(item) ? (
          bare ? (
            // كارت شبكة الرئيسية: زرار «+» صغير مدوّر، من غير نص ولا أزرار تانية.
            <button
              type="button"
              className="tavila-bare-add"
              aria-label={isAr ? `أضف ${item.name} للسلة` : `Add ${item.name} to cart`}
              onClick={() => {
                onAdd(item.id);
                setJustAdded(true);
                window.setTimeout(() => setJustAdded(false), 1100);
              }}
            >
              {justAdded ? <Check size={16} /> : <Plus size={16} />}
              {quantityInCart > 0 && (
                <span className="tavila-bare-add-badge">
                  {formatCount(quantityInCart, language)}
                </span>
              )}
            </button>
          ) : (
          <button
            type="button"
            aria-label={isAr ? `أضف ${item.name} للسلة` : `Add ${item.name} to cart`}
            onClick={() => {
              onAdd(item.id);
              setJustAdded(true);
              window.setTimeout(() => setJustAdded(false), 1100);
            }}
            style={{
              position: 'relative',
              minHeight: 40,
              borderRadius: 10,
              border: 'none',
              background: justAdded ? '#15803d' : '#ea580c',
              color: '#ffffff',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              cursor: 'pointer',
              transition: 'background .18s ease',
              fontSize: 12.5,
              fontWeight: 900
            }}
          >
            {justAdded ? <Check size={17} /> : <Plus size={17} />}
            {justAdded
              ? isAr
                ? 'أضيف'
                : 'Added'
              : isAr
                ? 'أضف'
                : 'Add'}
            {quantityInCart > 0 && (
              <span
                style={{
                  position: 'absolute',
                  top: -6,
                  insetInlineStart: -6,
                  minWidth: 18,
                  height: 18,
                  borderRadius: 999,
                  background: '#14532d',
                  color: '#ffffff',
                  fontSize: 10,
                  fontWeight: 900,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '0 4px'
                }}
              >
                {formatCount(quantityInCart, language)}
              </span>
            )}
          </button>
          )
        ) : (
          <span
            className="tavila-card-btn muted"
            aria-disabled="true"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: '#f3f0e9',
              color: '#8a7f6b',
              cursor: 'default',
              fontSize: 11,
              fontWeight: 800,
              borderRadius: 9,
              padding: '7px 10px'
            }}
          >
            {item.price === null
              ? isAr
                ? 'قريباً'
                : 'Soon'
              : isAr
                ? 'غير متوفر'
                : 'Unavailable'}
          </span>
        )}

        <button
          type="button"
          className="tavila-card-btn ghost"
          onClick={() => onDetails(item)}
          style={bare ? { display: 'none' } : undefined}
        >
          {isAr ? 'التفاصيل' : 'Details'}
        </button>
      </div>
    </div>
  );
}

type ShopFilters = {
  band: string;
  minPrice: string;
  maxPrice: string;
  category: string;
  merchant: string;
  sort: 'default' | 'price_asc' | 'price_desc';
};

const EMPTY_SHOP_FILTERS: ShopFilters = {
  band: 'all',
  minPrice: '',
  maxPrice: '',
  category: 'all',
  merchant: 'all',
  sort: 'default'
};

const FALLBACK_PRICE_BANDS: ShopPriceBand[] =
  DEFAULT_SHOP_PAGE_SETTINGS.priceBands;

const toNumberOrNull = (value: string): number | null => {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const numeric = Number(trimmed.replace(/[^\d.]/g, ''));
  return Number.isFinite(numeric) ? numeric : null;
};

/** التصفية بتشتغل على قائمة المنتجات المعروضة بس؛ الأسعار والسلة زي ما هي. */
const applyShopFilters = (
  list: StoreProduct[],
  filters: ShopFilters,
  bands: ShopPriceBand[] = FALLBACK_PRICE_BANDS
): StoreProduct[] => {
  const minPrice = toNumberOrNull(filters.minPrice);
  const maxPrice = toNumberOrNull(filters.maxPrice);
  const hasCustomRange = minPrice !== null || maxPrice !== null;

  const filtered = list.filter((item) => {
    if (filters.category !== 'all' && item.category !== filters.category) {
      return false;
    }

    if (filters.merchant !== 'all') {
      const merchantMatchesItem =
        filters.merchant === 'tavila'
          ? !item.merchantId
          : item.merchantId === filters.merchant;
      const merchantHasOffer =
        filters.merchant !== 'tavila' &&
        (item.merchantOffers || []).some(
          (offer) => offer.merchantId === filters.merchant
        );
      if (!merchantMatchesItem && !merchantHasOffer) return false;
    }

    const priceIsFiltered =
      filters.band !== 'all' || hasCustomRange;
    if (!priceIsFiltered) return true;
    if (typeof item.price !== 'number') return false;

    if (hasCustomRange) {
      if (minPrice !== null && item.price < minPrice) return false;
      if (maxPrice !== null && item.price > maxPrice) return false;
      return true;
    }

    const band = bands.find((entry) => entry.id === filters.band);
    if (!band) return true;
    return bandMatchesPrice(band, item.price);
  });

  if (filters.sort === 'default') return filtered;

  return [...filtered].sort((a, b) => {
    const priceA = typeof a.price === 'number' ? a.price : null;
    const priceB = typeof b.price === 'number' ? b.price : null;
    if (priceA === null && priceB === null) return 0;
    if (priceA === null) return 1;
    if (priceB === null) return -1;
    return filters.sort === 'price_asc' ? priceA - priceB : priceB - priceA;
  });
};

const shopFiltersAreActive = (filters: ShopFilters): boolean =>
  filters.band !== 'all' ||
  filters.category !== 'all' ||
  filters.merchant !== 'all' ||
  filters.sort !== 'default' ||
  filters.minPrice.trim() !== '' ||
  filters.maxPrice.trim() !== '';

const arabicDigits = (value: number | string): string =>
  String(value).replace(/[0-9]/g, (digit) => '٠١٢٣٤٥٦٧٨٩'[Number(digit)]);

function ShopFilterBar({
  language,
  filters,
  onChange,
  categories,
  merchants,
  resultCount,
  activeSort,
  bands,
  showPrice = true,
  showCategory = true,
  showMerchant = true,
  showSort = true
}: {
  language: Language;
  filters: ShopFilters;
  onChange: (next: ShopFilters) => void;
  categories: string[];
  merchants: Array<{ id: string; name: string }>;
  resultCount: number;
  /** الترتيب الشغال فعلاً، حتى لو العميل مختارش حاجة (الافتراضي التلقائي). */
  activeSort?: ShopFilters['sort'];
  bands: ShopPriceBand[];
  showPrice?: boolean;
  showCategory?: boolean;
  showMerchant?: boolean;
  showSort?: boolean;
}) {
  const isAr = language === 'ar';
  // الفلاتر التفصيلية مقفولة: سطر واحد فوق والمنتجات تبدأ بدري.
  const [open, setOpen] = useState(false);
  const chipStyle = (active: boolean): React.CSSProperties => ({
    padding: '7px 11px',
    borderRadius: 999,
    border: active ? '1px solid #14532d' : '1px solid #e5e7eb',
    background: active ? '#14532d' : '#ffffff',
    color: active ? '#ffffff' : '#374151',
    fontSize: 11.5,
    fontWeight: 800,
    whiteSpace: 'nowrap',
    flex: '0 0 auto',
    cursor: 'pointer'
  });

  const bandLabel =
    bands.find((band) => band.id === filters.band)?.label || '';
  const merchantLabel =
    filters.merchant === 'tavila'
      ? isAr
        ? 'تافيلا مباشر'
        : 'TAVILA direct'
      : merchants.find((merchant) => merchant.id === filters.merchant)?.name ||
        '';
  const activeFilterChips: Array<{
    key: string;
    label: string;
    next: ShopFilters;
  }> = [];
  if (filters.band !== 'all' && bandLabel) {
    activeFilterChips.push({
      key: 'band',
      label: bandLabel,
      next: { ...filters, band: 'all' }
    });
  }
  if (filters.minPrice || filters.maxPrice) {
    activeFilterChips.push({
      key: 'range',
      label: isAr
        ? `سعر ${filters.minPrice || '٠'} لـ ${filters.maxPrice || 'مفتوح'}`
        : `${filters.minPrice || '0'} - ${filters.maxPrice || 'any'}`,
      next: { ...filters, minPrice: '', maxPrice: '' }
    });
  }
  if (filters.category !== 'all') {
    activeFilterChips.push({
      key: 'category',
      label: filters.category,
      next: { ...filters, category: 'all' }
    });
  }
  if (filters.merchant !== 'all' && merchantLabel) {
    activeFilterChips.push({
      key: 'merchant',
      label: merchantLabel,
      next: { ...filters, merchant: 'all' }
    });
  }

  const selectStyle: React.CSSProperties = {
    flex: '1 1 140px',
    minWidth: 0,
    padding: '9px 10px',
    borderRadius: 11,
    border: '1px solid #e5e7eb',
    background: '#ffffff',
    fontSize: 12.5,
    fontWeight: 700,
    color: '#252525'
  };

  const activeCount = activeFilterChips.length;

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      style={{ marginBottom: 8, maxWidth: '100%', minWidth: 0 }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            flex: '1 1 auto',
            minWidth: 0,
            overflowX: 'auto',
            paddingBottom: 2,
            WebkitOverflowScrolling: 'touch'
          }}
        >
        {showSort && (
          <>
            <button
              type="button"
              onClick={() =>
                onChange({
                  ...filters,
                  sort: filters.sort === 'price_asc' ? 'default' : 'price_asc'
                })
              }
              style={chipStyle((activeSort ?? filters.sort) === 'price_asc')}
            >
              {isAr ? 'الأقل سعرًا' : 'Lowest price'}
            </button>
            <button
              type="button"
              onClick={() =>
                onChange({
                  ...filters,
                  sort: filters.sort === 'price_desc' ? 'default' : 'price_desc'
                })
              }
              style={chipStyle((activeSort ?? filters.sort) === 'price_desc')}
            >
              {isAr ? 'الأعلى سعرًا' : 'Highest price'}
            </button>
          </>
        )}

        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-label={isAr ? 'الفلاتر' : 'Filters'}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 5,
            padding: '7px 11px',
            borderRadius: 999,
            border:
              open || activeCount > 0
                ? '1px solid #14532d'
                : '1px solid #e5e7eb',
            background: open || activeCount > 0 ? '#f0fdf4' : '#ffffff',
            color: open || activeCount > 0 ? '#14532d' : '#374151',
            fontSize: 11.5,
            fontWeight: 800,
            whiteSpace: 'nowrap',
            flex: '0 0 auto',
            cursor: 'pointer'
          }}
        >
          <Layers size={12} />
          {isAr ? 'فلترة' : 'Filters'}
          {activeCount > 0 ? ` (${activeCount})` : ''}
        </button>

        </div>

        <span
          style={{
            flex: '0 0 auto',
            fontSize: 11,
            fontWeight: 800,
            color: '#777',
            whiteSpace: 'nowrap'
          }}
        >
          {isAr
            ? `${arabicDigits(resultCount)} منتج`
            : `${resultCount} products`}
        </span>
      </div>

      {open && (
        <div
          style={{
            marginTop: 8,
            border: '1px solid #f1e5dc',
            borderRadius: 12,
            background: '#fffdfb',
            padding: '10px 11px',
            boxShadow: '0 6px 18px rgba(80,45,20,.05)',
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
            minWidth: 0
          }}
        >
          {showPrice && (
            <div
              style={{
                display: 'flex',
                gap: 6,
                overflowX: 'auto',
                paddingBottom: 4,
                minWidth: 0,
                WebkitOverflowScrolling: 'touch'
              }}
            >
              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...filters,
                    band: 'all',
                    minPrice: '',
                    maxPrice: ''
                  })
                }
                aria-pressed={filters.band === 'all'}
                style={chipStyle(filters.band === 'all')}
              >
                {isAr ? 'كل الأسعار' : 'Any price'}
              </button>
              {bands.map((band) => (
                <button
                  key={band.id}
                  type="button"
                  onClick={() =>
                    onChange({
                      ...filters,
                      band: band.id,
                      minPrice: '',
                      maxPrice: ''
                    })
                  }
                  aria-pressed={filters.band === band.id}
                  style={chipStyle(filters.band === band.id)}
                >
                  {band.label}
                </button>
              ))}
            </div>
          )}

          {(showCategory || showMerchant) && (
            <div
              style={{ display: 'flex', gap: 6, flexWrap: 'wrap', minWidth: 0 }}
            >
              {showCategory && (
                <select
                  value={filters.category}
                  onChange={(event) =>
                    onChange({ ...filters, category: event.target.value })
                  }
                  style={selectStyle}
                  aria-label={isAr ? 'القسم' : 'Category'}
                >
                  <option value="all">
                    {isAr ? 'كل الأقسام' : 'All categories'}
                  </option>
                  {categories.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              )}

              {showMerchant && (
                <select
                  value={filters.merchant}
                  onChange={(event) =>
                    onChange({ ...filters, merchant: event.target.value })
                  }
                  style={selectStyle}
                  aria-label={isAr ? 'التاجر' : 'Merchant'}
                >
                  <option value="all">
                    {isAr ? 'كل التجار' : 'All merchants'}
                  </option>
                  <option value="tavila">
                    {isAr ? 'تافيلا مباشر' : 'TAVILA direct'}
                  </option>
                  {merchants.map((merchant) => (
                    <option key={merchant.id} value={merchant.id}>
                      {merchant.name}
                    </option>
                  ))}
                </select>
              )}
            </div>
          )}

          {showPrice && (
            <div style={{ display: 'flex', gap: 6 }}>
              <input
                type="number"
                inputMode="numeric"
                value={filters.minPrice}
                onChange={(event) =>
                  onChange({
                    ...filters,
                    minPrice: event.target.value,
                    band: 'all'
                  })
                }
                placeholder={isAr ? 'من سعر' : 'Min'}
                style={{ ...selectStyle, flex: '1 1 80px' }}
              />
              <input
                type="number"
                inputMode="numeric"
                value={filters.maxPrice}
                onChange={(event) =>
                  onChange({
                    ...filters,
                    maxPrice: event.target.value,
                    band: 'all'
                  })
                }
                placeholder={isAr ? 'لحد سعر' : 'Max'}
                style={{ ...selectStyle, flex: '1 1 80px' }}
              />
            </div>
          )}

          {activeFilterChips.length > 0 && (
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {activeFilterChips.map((chip) => (
                <button
                  key={chip.key}
                  type="button"
                  onClick={() => onChange(chip.next)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 5,
                    padding: '5px 9px',
                    borderRadius: 999,
                    border: '1px solid #14532d',
                    background: '#f0fdf4',
                    color: '#14532d',
                    fontSize: 11,
                    fontWeight: 800,
                    cursor: 'pointer'
                  }}
                >
                  {chip.label}
                  <X size={11} />
                </button>
              ))}
            </div>
          )}

          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            {shopFiltersAreActive(filters) && (
              <button
                type="button"
                onClick={() => onChange({ ...EMPTY_SHOP_FILTERS })}
                style={{
                  padding: '6px 10px',
                  borderRadius: 9,
                  border: '1px solid #fca5a5',
                  background: '#fef2f2',
                  color: '#b91c1c',
                  fontSize: 11.5,
                  fontWeight: 800
                }}
              >
                {isAr ? 'مسح الفلاتر' : 'Clear filters'}
              </button>
            )}
            <button
              type="button"
              onClick={() => setOpen(false)}
              style={{
                marginInlineStart: 'auto',
                padding: '6px 16px',
                borderRadius: 9,
                border: '1px solid #14532d',
                background: '#14532d',
                color: '#ffffff',
                fontSize: 11.5,
                fontWeight: 800
              }}
            >
              {isAr ? 'تم' : 'Done'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

type CartToastKind = 'add' | 'remove' | 'error';

type CartToastState = {
  kind: CartToastKind;
  title: string;
  detail: string;
  actionLabel?: string;
  seq: number;
};

// Fixed above the bottom bar so a confirmation never moves the page under him.
function CartToast({
  toast,
  onAction,
  onDismiss
}: {
  toast: CartToastState;
  onAction?: () => void;
  onDismiss: () => void;
}) {
  const tone =
    toast.kind === 'error'
      ? { background: '#7f1d1d', borderColor: '#fca5a5' }
      : toast.kind === 'remove'
        ? { background: '#1f2937', borderColor: '#9ca3af' }
        : { background: '#14532d', borderColor: '#86efac' };

  return (
    <div
      className="tavila-cart-toast"
      role="status"
      aria-live="polite"
      style={tone}
    >
      <span className="tavila-cart-toast-icon">
        {toast.kind === 'error' ? (
          <X size={15} />
        ) : toast.kind === 'remove' ? (
          <Trash2 size={15} />
        ) : (
          <Check size={15} />
        )}
      </span>
      <div className="tavila-cart-toast-text">
        <strong>{toast.title}</strong>
        {toast.detail && <span>{toast.detail}</span>}
      </div>
      {toast.actionLabel && onAction && (
        <button
          type="button"
          className="tavila-cart-toast-action"
          onClick={onAction}
        >
          {toast.actionLabel}
        </button>
      )}
      <button
        type="button"
        className="tavila-cart-toast-close"
        aria-label="إغلاق"
        onClick={onDismiss}
      >
        <X size={14} />
      </button>
    </div>
  );
}

export default // كل تنسيقات المتجر في مكان واحد، عشان صفحة السوق كمان تاخدها.
function App() {
  const [language, setLanguage] = useState<Language>(() =>
    safeStorageGet('tavila-language') === 'en' ? 'en' : 'ar'
  );

  // أرقام التواصل العامة: رقم المتجر الرسمي افتراضيًا، وأي قيمة محفوظة من
  // لوحة التحكم بتغلب عليه.
  const [customerServicePhone, setCustomerServicePhone] = useState<string>(
    () => safeStorageGet('tavila-cs-phone') || STORE_WHATSAPP_DISPLAY
  );
  const [whatsappSupportNumber, setWhatsappSupportNumber] = useState<string>(
    () => safeStorageGet('tavila-wa-number') || STORE_WHATSAPP_DISPLAY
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

  const [livePreviewEnabled, setLivePreviewEnabled] = useState<boolean>(false);
  // إعلانات الواجهة من الداتابيز: اللي شغال دلوقتي وبس (التاريخ بيتفلتر في السياسة).
  // صورة بوابة السوق: بتبان لما تتحمّل، والرسمة تحتها طول الوقت.
  const [gateShopLoaded, setGateShopLoaded] = useState(false);

  const [liveAds, setLiveAds] = useState<
    {
      id: string;
      slot: string;
      title: string | null;
      subtitle: string | null;
      image_url: string;
      link_kind?: string | null;
      link_value?: string | null;
      link_sub?: string | null;
    }[]
  >([]);

  useEffect(() => {
    let alive = true;
    const load = async () => {
      const { data } = await supabase
        .from('storefront_ads')
        .select('id, slot, title, subtitle, image_url, link_kind, link_value, link_sub')
        .order('created_at', { ascending: false });
      if (!alive) return;
      setLiveAds(
        (data as {
          id: string;
          slot: string;
          title: string | null;
          subtitle: string | null;
          image_url: string;
          link_kind?: string | null;
          link_value?: string | null;
          link_sub?: string | null;
        }[]) || []
      );
    };
    load();
    return () => {
      alive = false;
    };
  }, []);

  const adFor = (slot: string) => liveAds.find((ad) => ad.slot === slot) || null;

  // وجهة الإعلان: صفحة أو لينك، أو قسم، أو قسم فرعي. مفيش ربط = الإعلان
  // بيتعرض بس ومش بيتضغط عليه.
  const openAdTarget = (ad: {
    link_kind?: string | null;
    link_value?: string | null;
    link_sub?: string | null;
  }) => {
    const kind = ad.link_kind || '';
    const value = (ad.link_value || '').trim();
    if (!kind) return;
    if (kind === 'url') {
      const target = /^https?:\/\//i.test(value) ? value : `https://${value}`;
      window.location.href = target;
      return;
    }
    if (kind === 'offers') {
      // نفس صفحة العروض اللي زرار «شوف العروض» بيروحها: المنتجات اللي عليها
      // خصم حقيقي.
      setSavingsOnly(true);
      navigateToPath('/products');
      return;
    }
    if (kind === 'category') {
      openCategory(value);
      return;
    }
    if (kind === 'subcategory') {
      openCategory(value);
      setSelectedSubcategory((ad.link_sub || '').trim() || null);
    }
  };

  const adIsLinked = (ad: {
    link_kind?: string | null;
    link_value?: string | null;
  }) => {
    const kind = ad.link_kind || '';
    if (kind === 'offers') return true;
    return Boolean(kind && (ad.link_value || '').trim());
  };

  const renderAdBanner = (
    ad: {
      image_url: string;
      title?: string | null;
      link_kind?: string | null;
      link_value?: string | null;
      link_sub?: string | null;
    },
    className: string,
    key?: string
  ) => {
    const inner = (
      <img
        src={ad.image_url}
        alt={ad.title || (isArabic ? 'إعلان' : 'Advertisement')}
        loading="lazy"
      />
    );
    if (!adIsLinked(ad)) {
      return (
        <div key={key} className={className}>
          {inner}
        </div>
      );
    }
    return (
      <button
        key={key}
        type="button"
        className={`${className} tavila-ad-linked`}
        onClick={() => openAdTarget(ad)}
        aria-label={ad.title || (isArabic ? 'إعلان' : 'Advertisement')}
      >
        {inner}
      </button>
    );
  };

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

  // ملفات موظفي الكول سنتر فيها باسورد وصور بطاقة هوية، فمش بتتخزن على الجهاز
  // خالص: بتفضل في الذاكرة للجلسة دي، ومصدرها الحقيقي السيرفر.
  const [callCenterPartners, setCallCenterPartners] = useState<
    CallCenterPartnerRecord[]
  >([]);

  const [activeCallCenterAgentId, setActiveCallCenterAgentId] = useState<
    string | null
  >(null);

  // الشكاوى فيها اسم العميل ورقمه وتفاصيل شكوته: للجلسة دي بس.
  const [callCenterComplaints, setCallCenterComplaints] = useState<
    CallCenterComplaintRecord[]
  >([]);

  // سجل نشاط الكول سنتر بيمسك أرقام العملاء في الملاحظات: للجلسة دي بس.
  const [callCenterActivityLogs, setCallCenterActivityLogs] = useState<
    CallCenterActivityLogRecord[]
  >([]);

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
  // طريقة ترتيب الأقسام: «ذكي» هي الافتراضي — الاحتياجات اليومية في الأول،
  // وبعدهم الأقسام باهتمام العميل ودوران كل كام ساعة. التلاتة التانية اختيار
  // يدوي من المدير العام لما يحب يثبّت ترتيب معيّن.
  const [displayLayoutMode, setDisplayLayoutMode] = useState<
    'smart' | 'priority' | 'best_selling' | 'alphabetical'
  >('smart');
  // سجل اهتمام العميل: بيتقرا من متصفحه مرة واحدة، وكل فتح أو بحث أو شراء
  // بيضيف عليه.
  const [interestEvents, setInterestEvents] = useState(() =>
    readInterestEvents()
  );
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
  // الكتالوج بقى بيانات محفوظة: ملف المنتجات بيانات أول تشغيل بس.
  const [catalogRecords, setCatalogRecords] = useState<CatalogRecord[]>(() => {
    let extra: StoreProduct[] = [];
    try {
      const raw = safeStorageGet('tavila-custom-products');
      const parsed = raw ? JSON.parse(raw) : [];
      if (Array.isArray(parsed)) extra = parsed as StoreProduct[];
    } catch {
      extra = [];
    }
    // ملف الأسعار والصور بيدخل مرة واحدة كبيانات أول تشغيل، وكل id زي ما هو.
    mergeCatalogSeed(catalogExportSeed(), EXPORT_IMPORT_FLAG);
    // وبعدين مزامنة أسعار الملف لو بصمته اتغيرت: السعر وملاحظته ومصدره بس،
    // والصور والترتيب وتعديلات اللوحة زي ما هم، والسعر المثبّت بإيد مش بتلمسه.
    syncCatalogPrices(catalogFilePrices(), PRICE_SYNC_STAMP_KEY, CATALOG_PRICE_STAMP);
    // حذف منتجات إيزيس اللي اتشالت بقرار الإدارة: مرة واحدة، وبس المنتجات دي.
    removeCatalogProductsOnce(REMOVED_ISIS_IDS, ISIS_REMOVAL_FLAG);
    // والتنضيف التاني: أربع منتجات أعشاب من غير براند، بنفس الطريقة وبعلم لوحده.
    removeCatalogProductsOnce(REMOVED_HERB_IDS, HERB_REMOVAL_FLAG);
    const exportIds = new Set(catalogExportSeed().map((item) => item.id));
    // الترتيب مهم: الشجرة والربط الأول، وبعدين توحيد الألبان، وبعدها قراءة نهائية.
    ensureCatalogAssignments(
      readCatalog([
        ...catalogExportSeed(),
        ...(baseProducts as unknown as CatalogRecord[]).filter(
          (item) => !exportIds.has(item.id)
        ),
        ...(extra as unknown as CatalogRecord[])
      ])
    );
    consolidateDairy();
    return ensureCatalogAssignments(
      readCatalog([
        ...catalogExportSeed(),
        ...(baseProducts as unknown as CatalogRecord[]).filter(
          (item) => !exportIds.has(item.id)
        ),
        ...(extra as unknown as CatalogRecord[])
      ])
    );
  });

  // رجوع اللوحة بعد الريفريش: اللوحة اللي بتتفتح من «حسابي» في المتجر حالة
  // في الصفحة مش عنوان، فالريفريش كان بيرجّع الزائر للصفحة الرئيسية. الحل
  // بيعتمد على الجلسة نفسها: لو فيه جلسة موظف سارية، بنقرا دوره من
  // staff_profiles وبنفتح بابه، فالريفريش بيرجّعه للوحة اللي هو فيها.
  useEffect(() => {
    if (!hasConfiguredSupabase) return;
    let cancelled = false;
    void (async () => {
      const here = normalizeRoutePath(window.location.pathname);
      if (here !== '/' && here !== '/staff') return;
      const client = await getSupabaseClient();
      if (!client) return;
      const { data: sessionData } = await client.auth.getSession();
      if (cancelled || !sessionData?.session) return;
      const { data } = await client
        .from('staff_profiles')
        .select('role,active')
        .eq('user_id', sessionData.session.user.id)
        .maybeSingle();
      if (cancelled || !data || !data.active) return;
      const slugByRole: Record<string, string> = {
        GM: 'manager',
        ADMIN: 'admin',
        CALL_CENTER: 'admin',
        MERCHANT: 'merchants',
        PARTNER: 'partners',
        COURIER: 'couriers',
        SERVICE: 'services'
      };
      const slug = slugByRole[String(data.role)] || '';
      if (!slug) return;
      navigateToPath(`/enter/${slug}`);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // أي تعديل من لوحة الكتالوج (إضافة، صورة، نقل، ترتيب) بيوصل للمتجر على طول.
  useEffect(() => {
    const refreshCatalog = () => {
      const exportIds = new Set(catalogExportSeed().map((item) => item.id));
      let extra: StoreProduct[] = [];
      try {
        const raw = safeStorageGet('tavila-custom-products');
        const parsed = raw ? JSON.parse(raw) : [];
        if (Array.isArray(parsed)) extra = parsed as StoreProduct[];
      } catch {
        extra = [];
      }
      ensureCatalogAssignments(
        readCatalog([
          ...catalogExportSeed(),
          ...(baseProducts as unknown as CatalogRecord[]).filter(
            (item) => !exportIds.has(item.id)
          ),
          ...(extra as unknown as CatalogRecord[])
        ])
      );
      consolidateDairy();
      setCatalogRecords(
        ensureCatalogAssignments(
          readCatalog([
          ...(baseProducts as unknown as CatalogRecord[]),
          ...(extra as unknown as CatalogRecord[])
        ])
        )
      );
    };
    window.addEventListener(CATALOG_UPDATED_EVENT, refreshCatalog);
    return () =>
      window.removeEventListener(CATALOG_UPDATED_EVENT, refreshCatalog);
  }, []);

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
      if (!Array.isArray(parsed) || parsed.length === 0) {
        return initialShowcaseValues;
      }
      // ترتيب الصفحة الرئيسية اتظبط مرة واحدة: النقاط شريط، وإعلان الشركاء تحت الأقسام.
      let items = parsed as ShowcaseValueItem[];
      if (!safeStorageGet('tavila-showcase-order-v2')) {
        const rank = new Map(
          initialShowcaseValues.map((item, index) => [item.sectionKey, index])
        );
        items = [...items].sort(
          (a, b) =>
            (rank.get(a.sectionKey) ?? 99) - (rank.get(b.sectionKey) ?? 99)
        );
        safeStorageSet('tavila-showcase-order-v2', '1');
      }
      // أي قسم جديد يتضاف للكود بيظهر عند الزوار القدامى كمان، مش بس عند الجداد.
      const knownKeys = new Set(
        items.map((item: ShowcaseValueItem) => item.sectionKey)
      );
      const missing = initialShowcaseValues.filter(
        (item) => !knownKeys.has(item.sectionKey)
      );
      return missing.length > 0 ? [...items, ...missing] : items;
    } catch {
      return initialShowcaseValues;
    }
  });
  const [inlineAds, setInlineAds] = useState<InlineAdStrip[]>(() => readInlineAds());

  useEffect(() => {
    const refresh = () => setInlineAds(readInlineAds());
    window.addEventListener(INLINE_ADS_UPDATED_EVENT, refresh);
    return () => window.removeEventListener(INLINE_ADS_UPDATED_EVENT, refresh);
  }, []);

  const [campaigns, setCampaigns] = useState<StorefrontCampaign[]>(() => {
    try {
      const raw = safeStorageGet('tavila-campaigns');
      const parsed = raw ? JSON.parse(raw) : null;
      const items: StorefrontCampaign[] =
        Array.isArray(parsed) && parsed.length > 0 ? parsed : initialCampaigns;
      // صورة حقيقية بدل الرسم الخطي في كارت «عرض خاص»، مرة واحدة، ومن غير ما نلمس صورة اختارها بنفسه.
      let base = items;
      if (!safeStorageGet('tavila-campaigns-real-offer-photo-v1')) {
        base = items.map((cmp) =>
          cmp.id === 'CMP-1' &&
          (!cmp.imageUrl || cmp.imageUrl === '/category-marks/mark-01.svg')
            ? { ...cmp, imageUrl: SPECIAL_OFFER_CARD_IMAGE }
            : cmp
        );
        safeStorageSet('tavila-campaigns', JSON.stringify(base));
        safeStorageSet('tavila-campaigns-real-offer-photo-v1', '1');
      }
      // شيل أي نسبة خصم كانت مخترعة في البذرة. النسبة بتتكتب من استوديو الإعلانات بس.
      if (!safeStorageGet('tavila-campaigns-invented-discount-v1')) {
        const invented = new Set(['وفر حتى 15%', 'خصم حتى 30%']);
        const cleaned = base.map((cmp) =>
          cmp.discountLabel && invented.has(cmp.discountLabel)
            ? { ...cmp, discountLabel: '' }
            : cmp
        );
        safeStorageSet('tavila-campaigns', JSON.stringify(cleaned));
        safeStorageSet('tavila-campaigns-invented-discount-v1', '1');
        return cleaned;
      }
      return base;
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
        availability?: string;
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

  // The old page-zoom widget is gone; clear any zoom it left behind so the
  // storefront always renders at the browser's normal text size.
  useEffect(() => {
    safeStorageRemove('tavila-page-zoom');
    document.documentElement.style.fontSize = '';
  }, []);

  useEffect(() => {
    if (!hasConfiguredSupabase) return;
    let active = true;
    void (async () => {
      const client = await getSupabaseClient();
      const { data } = await client
        .from('tavila_homepage_settings')
        .select('*')
        .eq('id', 'default')
        .maybeSingle();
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
    })();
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

  const [showSessionSplash, setShowSessionSplash] = useState<boolean>(() => {
    // صاحب الصلاحيات الراجع بعد ريفريش بيدخل على لوحته على طول، من غير شاشة
    // البداية.
    if (readOwnerTabSession()?.workspace) return false;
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

  // أرقام الدفع والخط الساخن: من قاعدة البيانات، مش من الباندل.
  const [publicSettings, setPublicSettings] = useState<Record<string, string>>({});

  useEffect(() => {
    let alive = true;
    void (async () => {
      try {
        const client = await getSupabaseClient();
        const { data } = await client
          .from('tavila_public_settings')
          .select('key,value');
        if (!alive || !Array.isArray(data)) return;
        const next: Record<string, string> = {};
        data.forEach((row: { key?: string; value?: string }) => {
          if (row && row.key) next[row.key] = String(row.value ?? '');
        });
        setPublicSettings(next);
        if (next.instapay_number) {
          setHiddenInstaPayNumber(next.instapay_number);
          setNewInstaPayDraft(next.instapay_number);
        }
        if (next.wallet_number) {
          setHiddenWalletNumber(next.wallet_number);
          setNewWalletDraft(next.wallet_number);
        }
      } catch {
        /* لو القراءة فشلت، الحقول تفضل فاضية بدل ما نعرض رقم غلط */
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  const [hiddenInstaPayNumber, setHiddenInstaPayNumber] = useState<string>('');
  const [hiddenWalletNumber, setHiddenWalletNumber] = useState<string>('');
  const [newInstaPayDraft, setNewInstaPayDraft] = useState<string>('');
  const [newWalletDraft, setNewWalletDraft] = useState<string>('');
  const [showHiddenChannelsForGM, setShowHiddenChannelsForGM] =
    useState<boolean>(false);

  const [activeAdminPin, setActiveAdminPin] = useState<string>(() =>
    readOwnerSecret('tavila-gm-pin')
  );
  const [activeAdminGoogleCode, setActiveAdminGoogleCode] = useState<string>(() =>
    readOwnerSecret('tavila-gm-google-code')
  );
  const [newAdminPinDraft, setNewAdminPinDraft] = useState<string>('');
  const [gmailApprovalChecked, setGmailApprovalChecked] = useState<boolean>(false);

  const [merchantOrderNotificationsActive, setMerchantOrderNotificationsActive] =
    useState<boolean>(true);
  const [courierOrderNotificationsActive, setCourierOrderNotificationsActive] =
    useState<boolean>(true);


  const [orderFinancialAdj, setOrderFinancialAdj] = useState<
    Record<
      string,
      { discount: number; bonus: number; settledToTavila: boolean }
    >
  >({});

  // اسم صاحب الهوية لازم يتعرّف قبل سجل التنبيهات، لأنه بيتكتب في أول سطر فيه.
  const [ownerDisplayName, setOwnerDisplayName] = useState('');

  const [securityAlertsLog, setSecurityAlertsLog] = useState<string[]>([
    `المدير العام المعتمد: ${ownerDisplayName}`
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
      void getSupabaseClient().then((client) =>
        client
        .from('call_center_activity_logs')
        .insert({
          actor_name: record.actorName,
          actor_role: record.actorRole,
          order_id: record.orderId,
          action_type: record.actionType,
          action_result: record.actionResult,
          notes: record.notes
        })
        .then(() => undefined)
      );
    }
  };

  const miniCatsScrollRef = useRef<HTMLDivElement | null>(null);
  // شريط الأقسام في الرئيسية: سطرين ملفوفين، والباقي ورا «المزيد» عشان مايتقطعش نص كلمة
  const [showAllMiniCats, setShowAllMiniCats] = useState(false);
  const interestingTwoRowRef = useRef<HTMLDivElement | null>(null);

  const [authenticatedMemberRole, setAuthenticatedMemberRole] =
    useState<ActiveWorkspaceRole>(null);

  const [adminPinInput, setAdminPinInput] = useState('');
  const [adminGoogleCodeInput, setAdminGoogleCodeInput] = useState('');
  const [superAdminUnlocked, setSuperAdminUnlocked] = useState(false);
  // علامة إن السيرفر أكّد إن اللي داخل هو صاحب المتجر (مش تخمين من بيانات محلية).
  // اسم صاحب المتجر بييجي من السيرفر بعد التحقق من جلسة المدير.
  const [ownerVerified, setOwnerVerified] = useState<boolean>(() =>
    Boolean(readOwnerTabSession()?.ownerVerified)
  );
  const [superAdminTab, setSuperAdminTab] = useState<
    | 'home'
    | 'change_code'
    | 'commission'
    | 'ads'
    | 'links'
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

  const [activeRoleWorkspace, setActiveRoleWorkspace] = useState<string | null>(
    () => readOwnerTabSession()?.workspace || null
  );

  const [showOwnerRoleConfirmation, setShowOwnerRoleConfirmation] =
    useState(false);
  const [pendingOwnerRoleChoice, setPendingOwnerRoleChoice] =
    useState<ActiveWorkspaceRole>('super_admin');

  // حساب العميل فيه باسورد وعنوان وتليفون، فمش بيتخزن على الجهاز: بيتفضل
  // في الذاكرة للجلسة دي بس، وأي حساب حقيقي مكانه السيرفر.
  const [customerSub, setCustomerSub] = useState<CustomerSubscriptionData>(() => {
    const ownerSession = readOwnerTabSession();
    return {
      name: ownerSession?.name || '',
      email: ownerSession?.email || '',
      password: '',
      address: '',
      phone: ownerSession?.phone || '',
      activationCode: generateActivationCode(),
      isVerified: Boolean(ownerSession),
      isPaid: false,
      lastVisitedSection: 'الصفحة الرئيسية'
    };
  });
  const [customerCodeInput, setCustomerCodeInput] = useState('');
  // كود دخول الطاقم: نفس الشكل لكل الناس، والفرق بس إن الكود بيوصل لبريد الموظف.
  const [staffCodeOpen, setStaffCodeOpen] = useState(false);
  const [staffCodeEmail, setStaffCodeEmail] = useState('');
  // صاحب الصلاحيات اللي رجع بعد ريفريش بيفتح على لوحته مباشرة، مش على شاشة
  // الترحيب.
  const [customerConfirmedWelcome, setCustomerConfirmedWelcome] = useState(
    () => Boolean(readOwnerTabSession()?.workspace)
  );
  const [welcomeSearchQuery, setWelcomeSearchQuery] = useState('');

    // مكان العميل المختار: محافظة ← مدينة ← منطقة، ومحفوظ في التخزين الجلسي بس.
    const [customerArea, setCustomerArea] = useState<CustomerArea | null>(() =>
      readCustomerArea()
    );
    const [showLocationPicker, setShowLocationPicker] = useState(false);
    const [showLocationPickerNote, setShowLocationPickerNote] = useState('');
    const [liveGeoLocation, setLiveGeoLocation] = useState<{
    street: string;
    district: string;
    city: string;
    latitude: number | null;
    longitude: number | null;
    fullLabelAr: string;
    fullLabelEn: string;
    loading: boolean;
  }>(() => ({
    street: '',
    district: 'حي الضواحي',
    city: 'بورسعيد',
      latitude: null,
    longitude: null, 
    fullLabelAr: 'حي الضواحي - بورسعيد',
    fullLabelEn: 'Al Dawahy District - Port Said',
    loading: false
  }));

  // الطلبات فيها اسم العميل ورقمه وعنوانه وإحداثياته: للجلسة دي بس.
  const [customerOrders, setCustomerOrders] = useState<CustomerOrderRecord[]>(
    []
  );

  const [unreadNotificationsCount, setUnreadNotificationsCount] =
    useState<number>(0);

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

  const isArabic = language === 'ar';
  const direction = isArabic ? 'rtl' : 'ltr';

  useEffect(() => {
    const t = window.setInterval(() => setNowTickMs(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, []);

  const FIVE_MINUTES_MS = 5 * 60 * 1000;

  const canCancelOrderWithin5Mins = (
    ord: CustomerOrderRecord | CustomerOrderNotificationItem
  ): boolean => {
    if (
      ord.status === 'cancelled' ||
      ord.status === 'failed' ||
      ord.status === 'delivered'
    ) {
      return false;
    }
    const createdMs = ord.createdAtMs || Date.now();
    return nowTickMs - createdMs <= FIVE_MINUTES_MS;
  };

  const getRemainingCancelSeconds = (
    ord: CustomerOrderRecord | CustomerOrderNotificationItem
  ): number => {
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
          ? 'انتهت مهلة الـ ٥ دقائق المسموحة لإلغاء الطلب.'
          : 'The 5-minute cancellation window has expired.'
      );
      return;
    }

    const cancelledTime = new Date().toLocaleTimeString(
      isArabic ? 'ar-EG' : 'en-US'
    );

    setCustomerOrders((prev) =>
      prev.map((o) =>
        o.orderId === orderId
          ? {
              ...o,
              status: 'cancelled',
              failureReason: isArabic
                ? `تم إلغاء الطلب بواسطة العميل خلال أول ٥ دقائق (${cancelledTime})`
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
          ? `تم إلغاء الطلب بواسطة العميل خلال أول ٥ دقائق (${cancelledTime})`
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
        ? 'إلغاء الطلب خلال أول ٥ دقائق'
        : 'Order Cancelled Within 5 Minutes',
      actionResult: isArabic ? 'تم الإلغاء بنجاح' : 'Cancelled Successfully',
      notes: orderId
    });

    setCancelNoticeMsg(
      isArabic
        ? `تم إلغاء الطلب #${orderId} بنجاح خلال فترة الـ 5 دقائق.`
        : `Order #${orderId} cancelled within the 5-minute window.`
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
        detailedAddress:
          activeOrderInvoice.deliveryAddress || customerSub.address || '',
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
    // الطلبات بتفضل في الذاكرة للجلسة دي بس: مفيش نسخة على الجهاز، ولسه
    // مفيش نسخة على السيرفر كمان.
    setUnreadNotificationsCount(customerOrders.length);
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
            addr.suburb ||
            addr.neighbourhood ||
            addr.quarter ||
            addr.city_district ||
            '';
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
  latitude,
  longitude,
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
  const [merchantLoginIdentifier, setMerchantLoginIdentifier] =
  useState('');
const [merchantLoginPassword, setMerchantLoginPassword] =
  useState('');
  const [partnerCodeInput, setPartnerCodeInput] = useState('');

  // سجل الشركاء فيه باسورد وصور سجل تجاري وبطاقة هوية ورخص: للجلسة دي بس.
  const [partnerRecords, setPartnerRecords] = useState<
    PartnerSubscriptionRecord[]
  >([]);


  // سجل التوصيل فيه بيانات العميل والمندوب: للجلسة دي بس.
  // الطلبات بتبدأ فاضية: مفيش أي طلب تجريبي في اللوحة. الطلب الحقيقي
  // بيتضاف لما العميل يخلصه من المتجر على نفس الجهاز.
  const [deliveryOrders, setDeliveryOrders] = useState<DeliveryOrderRecord[]>([]);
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
          ? (saved as MerchantProductDraft[]).map(withoutCourierName)
          : initialMerchantDrafts;
      } catch {
        return initialMerchantDrafts;
      }
    }
  );
  const [editingDraftId, setEditingDraftId] = useState<string | null>(null);
  const [selectedCatalogProductId, setSelectedCatalogProductId] = useState('');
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
    'ديسمبر ٢٠٢٦ - الفترة الحالية'
  );
  const [pnlRevenues, setPnlRevenues] = useState(48500);
  const [pnlExpenses, setPnlExpenses] = useState(19200);

  const [selectedPaymentMethod, setSelectedPaymentMethod] =
    useState<PaymentMethodOption>(() => {
      // الاختيار الافتراضي كاش عند الاستلام. الاختيارات القديمة المحفوظة على
      // الجهاز (فيزا/محفظة) مش بتترجع، عشان مايبقاش العميل على طريقة مش شغالة.
      return 'cod';
    });
  // رقم الكارت وتاريخه ورقم المحفظة: في الذاكرة للجلسة دي بس، وعمرهم ما
  // بيتخزنوا على الجهاز.

  const [paymentCardNumber, setPaymentCardNumber] = useState<string>('');
  const [paymentCardExpiry, setPaymentCardExpiry] = useState<string>('');
  const [walletOrInstapayPhone, setWalletOrInstapayPhone] = useState<string>(
    ''
  );
  const [otherPaymentOptionText, setOtherPaymentOptionText] = useState<string>(
    ''
  );
  const [cardEnabledForLater, setCardEnabledForLater] = useState<boolean>(
    () => safeStorageGet('tavila-card-enabled-later') !== 'false'
  );

  const [panelFeedback, setPanelFeedback] = useState('');
  const [cartWarning, setCartWarning] = useState('');

  const [cartToast, setCartToast] = useState<CartToastState | null>(null);
  const cartToastTimer = useRef<number | null>(null);
  const cartToastSeq = useRef(0);

  const dismissCartToast = () => {
    if (cartToastTimer.current !== null) {
      window.clearTimeout(cartToastTimer.current);
      cartToastTimer.current = null;
    }
    setCartToast(null);
  };

  const pushCartToast = (
    toast: Omit<CartToastState, 'seq'>,
    holdMs = 4200
  ) => {
    if (cartToastTimer.current !== null) {
      window.clearTimeout(cartToastTimer.current);
    }
    cartToastSeq.current += 1;
    setCartToast({ ...toast, seq: cartToastSeq.current });
    cartToastTimer.current = window.setTimeout(() => {
      cartToastTimer.current = null;
      setCartToast(null);
    }, holdMs);
  };

  useEffect(
    () => () => {
      if (cartToastTimer.current !== null) {
        window.clearTimeout(cartToastTimer.current);
      }
    },
    []
  );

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
  const [selectedOfferByProduct, setSelectedOfferByProduct] = useState<
    Record<string, string>
  >(() => {
    const savedOffers = safeStorageGet('tavila-cart-offers');
    if (!savedOffers) return {};

    try {
      const parsed: unknown = JSON.parse(savedOffers);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        return {};
      }

      return Object.fromEntries(
        Object.entries(parsed as Record<string, unknown>).filter(
          ([productId, offerId]) =>
            Boolean(productId) &&
            typeof offerId === 'string' &&
            offerId.length > 0
        )
      ) as Record<string, string>;
    } catch {
      return {};
    }
  });
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [subcategorySearch, setSubcategorySearch] = useState('');
  const [selectedSubcategory, setSelectedSubcategory] = useState<string | null>(
    null
  );
  const [selectedProduct, setSelectedProduct] = useState<StoreProduct | null>(
    null
  );
  const [sheetQuantity, setSheetQuantity] = useState<number>(1);
    const [selectedCampaign, setSelectedCampaign] =
    useState<StorefrontCampaign | null>(null);
  const [showCart, setShowCart] = useState(false);
  const [shopFilters, setShopFilters] = useState<ShopFilters>({
    ...EMPTY_SHOP_FILTERS
  });
  const [savedDeliveryProfile, setSavedDeliveryProfile] = useState<
    SavedDeliveryProfile | null
  >(() => readSavedProfile());
  const [partnerApplication, setPartnerApplication] =
    useState<PartnerApplicationRecord | null>(null);
  // «اطلب فني»: طلب خدمة منزلية بيتسجل على السيرفر برقم مرجعي.
  const [serviceTradeId, setServiceTradeId] = useState('plumber');
  const [serviceName, setServiceName] = useState('');
  const [serviceMobile, setServiceMobile] = useState('');
  const [serviceAddress, setServiceAddress] = useState('');
  const [servicePreferred, setServicePreferred] = useState('');
  const [serviceNotes, setServiceNotes] = useState('');
  const [serviceFeedback, setServiceFeedback] = useState('');
  const [serviceFeedbackTone, setServiceFeedbackTone] = useState<'error' | 'success'>('error');
  const [serviceRef, setServiceRef] = useState('');
  const [serviceBusy, setServiceBusy] = useState(false);
  // مهنة الخدمة المنزلية اللي بيختارها المتقدم كشريك: لازم توصل للسيرفر مع الطلب.
  const [partnerServiceTrade, setPartnerServiceTrade] = useState('');
  // لون تنبيه فورم الشريك: أخضر لما الطلب يتسجل، أحمر لأي خطأ.
  const [partnerFeedbackTone, setPartnerFeedbackTone] = useState<'error' | 'success'>(
    'error'
  );
  const [statusLookupInput, setStatusLookupInput] = useState('');
  const [statusLookupResult, setStatusLookupResult] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [showSearchIcon, setShowSearchIcon] = useState(false);
  const [bottomPanel, setBottomPanel] = useState<BottomPanel>(null);
    const [installAfterWelcome, setInstallAfterWelcome] = useState(false);
  const [installShowCount, setInstallShowCount] = useState(0);
  const [installPromptEvent, setInstallPromptEvent] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [showInstallCard, setShowInstallCard] = useState(false);
  const [showInstallHelp, setShowInstallHelp] = useState(false);
  // التطبيق متثبت خلاص؟ الصف بتاع التثبيت بيختفي بالكامل.
  const [isStandaloneApp, setIsStandaloneApp] = useState(false);
  // ورقة خطوات التثبيت اليدوية (سفاري/آيفون أو متصفح مش بيدعم النافذة).
  const [installStepsOpen, setInstallStepsOpen] = useState(false);
  const [currentPath, setCurrentPath] = useState<string>(() =>
    normalizeRoutePath(window.location.pathname)
  );
  // إعدادات صفحة التسوق والعروض بتتقرأ من التخزين، مش مكتوبة في الصفحة.
  const shopPageSettings = useMemo<ShopPageSettings>(
    () => readShopPageSettings(),
    [currentPath]
  );
  const shopBands: ShopPriceBand[] =
    shopPageSettings.priceBands.length > 0
      ? shopPageSettings.priceBands
      : FALLBACK_PRICE_BANDS;
  const offerRecords = useMemo<OfferRecord[]>(
    () => readOffers(),
    [currentPath]
  );


  // العنوان المحفوظ بيتقرأ من جديد مع كل تنقل، عشان بعد ما العميل يحفظ بياناته
  // في الشيك أوت، السلة توريه «اطلب في خطوة واحدة» على طول.
  useEffect(() => {
    setSavedDeliveryProfile(readSavedProfile());
  }, [currentPath]);

  // تعديلات لوحة الإدارة على المنتجات (السعر/الصورة/التوفر) تُقرأ من نفس المخزن
  // الذي يكتب فيه محرر المنتجات، وتُحدَّث عند كل تغيير في المسار.
  useEffect(() => {
    try {
      const raw = localStorage.getItem('tavila_catalog_overrides_v1');
      if (!raw) {
        setProductOverrides({});
        return;
      }
      const parsed = JSON.parse(raw) as Record<
        string,
        { price?: number | null; availability?: string; imageUrl?: string }
      >;
      const mapped: Record<string, {
        price?: number | null;
        image?: string;
        availability?: string;
      }> = {};
      Object.entries(parsed || {}).forEach(([id, ov]) => {
        if (!ov) return;
        mapped[id] = {
          price: ov.price === undefined ? undefined : ov.price,
          image: ov.imageUrl ? ov.imageUrl : undefined,
          availability: ov.availability
        };
      });
      setProductOverrides(mapped);
    } catch {
      setProductOverrides({});
    }
  }, [currentPath]);

  // قفل البطاقة = قرار محفوظ على الجهاز، مش مجرد إخفاء للزيارة دي
  const dismissInstallCard = () => {
    safeStorageSet('tavila-install-card-dismissed', 'true');
    setShowInstallCard(false);
    setShowInstallHelp(false);
  };

  const handleTavilaInstall = async () => {
    if (!installPromptEvent) {
      // مفيش نافذة تثبيت من المتصفح: بنوري الخطوتين بالعربي.
      setInstallStepsOpen(true);
      setShowInstallHelp(true);
      return;
    }

    try {
      await installPromptEvent.prompt();
      const choice = await installPromptEvent.userChoice;

      setInstallPromptEvent(null);

      if (choice.outcome === 'accepted') {
        safeStorageSet('tavila-install-card-installed', 'true');
        setShowInstallCard(false);
        setShowInstallHelp(false);
      } else {
        safeStorageSet('tavila-install-card-dismissed', 'true');
        setShowInstallCard(false);
      }
    } catch {
      setInstallStepsOpen(true);
      setShowInstallHelp(true);
    }
  };
  const navigateToPath = (targetPath: string) => {
    hasInAppHistory.current = true;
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

  const hasInAppHistory = useRef(false);
  const cartSectionRef = useRef<HTMLElement | null>(null);
  const productScrollPosition = useRef<number | null>(null);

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



  const handleCustomerCallButtonClick = () => {
    setPanelFeedback('');
    const effectivePhone = parsedCustomerServicePhone.isValid
      ? customerServicePhone
      : publicSettings.support_hotline || customerServicePhone;
    const telTarget = parsedCustomerServicePhone.isValid
      ? parsedCustomerServicePhone.telHref
      : `tel:${
          normalizeInternationalPhone(effectivePhone).telHref || effectivePhone
        }`;

    appendCallCenterLog({
      actorName:
        customerSub.name || (isArabic ? 'عميل / زائر' : 'Customer / Guest'),
      actorRole: 'customer_call',
      orderId: customerOrders[0]?.orderId || '-',
      actionType: isArabic
        ? 'اتصال مباشر بالسماعة مع خدمة العملاء'
        : 'Direct Customer Support Handset Call',
      actionResult: isArabic
        ? 'بدء الاتصال الهاتفي المباشر'
        : 'Direct dialer launched',
      notes: effectivePhone
    });

    window.location.href = telTarget;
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

  // اسم مختصر للشريحة: أول كلمة من اسم القسم، عشان الشريحة تبان كاملة على ٣٩٠
  const getMiniCatLabel = (rawName: string): string => {
    const full = getDisplayCategoryName(rawName);
    if (normalizeMergedCategory(rawName) === 'الماركت') {
      return isArabic ? 'الماركت' : 'Market';
    }
    if (full.length <= 14) return full;
    const firstPart = full.split(' و')[0].trim();
    return firstPart.length > 2 ? firstPart : full;
  };

  // لو القسم مالوش صورة حقيقية، بنعرض أيقونته المحايدة بدل المربع الأبيض
  const getDisplayCategoryPhoto = (rawName: string): string =>
    resolveSafeImage(
      customCategoryImages[normalizeMergedCategory(rawName)] ||
        getCategoryImage(normalizeMergedCategory(rawName)),
      getCategoryMark(normalizeMergedCategory(rawName)) || PRODUCT_PLACEHOLDER_IMAGE
    );

  // الكتالوج بيتقرا من الداتابيز: أي تعديل سعر من اللوحة يبان على الموقع
  // في أقل من ٣٠ ثانية من غير نشر. الملف المدمج fallback لو القراءة فشلت.
  useEffect(() => {
    let alive = true;
    const load = async () => {
      const dbRecords = await fetchCatalogFromDb();
      if (!alive || !dbRecords || dbRecords.length === 0) return;
      setCatalogRecords(ensureCatalogAssignments(dbRecords));
    };
    load();
    const timer = window.setInterval(load, 30000);
    const onVisible = () => {
      if (document.visibilityState === 'visible') load();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      alive = false;
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, []);

  const products = useMemo<StoreProduct[]>(() => {
    const approvedMerchantDrafts = merchantDrafts.filter(
      (d) =>
        d.approvalStatus === 'approved_by_management_and_admin' &&
        !removedCategories.includes(d.category) &&
        !isIsisItem(d.name, d.details, d.category, d.subcategory)
    );

    const catalogSourceProducts = catalogRecords as unknown as StoreProduct[];
    // أسماء القسم والتقسيم بتتقرا من شجرة الأقسام نفسها، فالتعديل فيها بيوصل للمتجر.
    const sectionPaths = catalogNodePaths();

    const catalogProductIds = new Set(
      catalogSourceProducts.map((item) => item.id)
    );

    // الحقول الخام للرف: السعر والصورة اللي جايين من السجل نفسه، قبل أي صورة بديلة.
    const rawShelfFields = new Map<
      string,
      { price: number | null | undefined; image: string }
    >();
    catalogSourceProducts.forEach((item) => {
      rawShelfFields.set(item.id, {
        price: item.price,
        image: (item.image || '').trim()
      });
    });

    const offersByProductId = new Map<string, MerchantOffer[]>();

    approvedMerchantDrafts.forEach((d) => {
      if (!d.catalogProductId || !catalogProductIds.has(d.catalogProductId)) {
        return;
      }

      const stockCount = Math.max(0, Number(d.stockCount) || 0);
      const numericPrice = Number(d.price);

      const offer: MerchantOffer = {
        id: `merchant-offer-${d.id}`,
        merchantId: d.merchantId,
        merchantDraftId: d.id,
        catalogProductId: d.catalogProductId,
        price:
          d.price.trim() !== '' && Number.isFinite(numericPrice) && numericPrice > 0
            ? numericPrice
            : null,
        stockCount,
        availability:
          stockCount <= 0
            ? 'out_of_stock'
            : d.price.trim() !== '' &&
                Number.isFinite(numericPrice) &&
                numericPrice > 0
              ? 'available'
              : 'price_pending'
      };

      const existingOffers =
        offersByProductId.get(d.catalogProductId) || [];

      offersByProductId.set(d.catalogProductId, [
        ...existingOffers,
        offer
      ]);
    });

    const catalogProductsWithOffers = catalogSourceProducts.map((item) => {
      const newOffers = offersByProductId.get(item.id) || [];

      return newOffers.length > 0
        ? {
            ...item,
            merchantOffers: [
              ...(item.merchantOffers || []),
              ...newOffers
            ]
          }
        : item;
    });

    const approvedMerchantItems: StoreProduct[] = approvedMerchantDrafts
      .filter(
        (d) =>
          !d.catalogProductId || !catalogProductIds.has(d.catalogProductId)
      )
      .map((d) => {
        const mappedCat = normalizeMergedCategory(d.category);
        rawShelfFields.set(`merchant-approved-${d.id}`, {
          price:
            d.price.trim() !== '' && Number(d.price) > 0 ? Number(d.price) : null,
          image: (d.imageUrl || '').trim()
        });
        const mappedSub =
          mappedCat === 'الماركت' && d.category !== 'الماركت'
            ? `${d.category} - ${d.subcategory || 'عام'}`
            : d.subcategory || 'عام';

        const stockCount = Math.max(0, Number(d.stockCount) || 0);
        const numericPrice = Number(d.price);
        const validPrice =
          d.price.trim() !== '' &&
          Number.isFinite(numericPrice) &&
          numericPrice > 0;

        return {
          id: `merchant-approved-${d.id}`,
          merchantId: d.merchantId,
          merchantDraftId: d.id,
          catalogProductId: d.catalogProductId,
          stockCount,
          name: d.name,
          description: d.details,
          price: validPrice ? numericPrice : null,
          category: mappedCat,
          subcategory: mappedSub,
          image: resolveSafeImage(
            d.imageUrl || categoryImages[mappedCat],
            LOGO_IMAGE
          ),
          brand: 'تاجر تافيلا',
          variant: d.details,
          packSize: d.weightOrVolume || '',
          availability:
            stockCount <= 0
              ? 'out_of_stock'
              : validPrice
                ? 'available'
                : 'price_pending'
        };
      });

    return [...catalogProductsWithOffers, ...approvedMerchantItems]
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
        const treePath = item.sectionId ? sectionPaths.get(item.sectionId) : undefined;
        const resolvedCat = normalizeMergedCategory(
          ov?.category ?? treePath?.category ?? item.category
        );

        // منتج من غير صورة بياخد البلاسهولدر المحايد، مش لوجو تافيلا.
        const safeImg = resolveSafeImage(
          ov?.image ??
            item.image ??
            customCategoryImages[resolvedCat] ??
            categoryImages[resolvedCat] ??
            '',
          PRODUCT_IMAGE_PLACEHOLDER
        );

        // سعر الكتالوج من الداتابيز هو المصدر الوحيد للسعر اللي بيظهر للعميل.
        // أي تعديل سعر محلي (override) بيتجاهل، والتعديل الحقيقي بيتكتب في الداتابيز.
        const resolvedPrice = item.price;

        if (!ov) {
          return {
            ...item,
            category: resolvedCat,
            subcategory: treePath?.subcategory ?? item.subcategory,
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
          image: ov.image ?? safeImg,
          category: resolvedCat,
          subcategory: ov.subcategory ?? item.subcategory,
          availability:
            (ov.availability as typeof item.availability) ?? item.availability
        };
      })
      // بوابة العرض: من غير سعر أو من غير صورة مش بيتعرض ومش بيتحسب.
      .filter((item) => {
        const ov = productOverrides[item.id];
        const raw = rawShelfFields.get(item.id);
        return isShelfVisible({
          price: item.price,
          image: ov?.image ?? (raw ? raw.image : item.image),
          availability: item.availability
        });
      })
      // الصور المحايدة الأول في كل مكان (الرئيسية، الأقسام، صفحة التصفح، السوق)،
      // من غير ما نشيل أي منتج. الترتيب مستقر فباقي الترتيب زي ما هو.
      .sort(
        (a, b) => Number(Boolean(b.imageNeutral)) - Number(Boolean(a.imageNeutral))
      );
  }, [
    // الكتالوج نفسه لازم يكون في التبعيات، وإلا المصفوفة بتفضل على نسخة
    // أول تحميل (الأسعار القديمة) حتى بعد ما الداتابيز ترجع.
    catalogRecords,
    customCatalogProducts,
    merchantDrafts,
    removedCategories,
    removedProductIds,
    productOverrides,
    customCategoryImages
  ]);

  // ── ترتيب الأقسام: الاحتياجات اليومية، وبعدهم اهتمام العميل والدوران ──
  // كل إشارة اهتمام بتتسجل هنا، والترتيب بيعيد حساب نفسه على طول من غير ما
  // الصفحة تتحمل تاني.
  const rememberInterest = (event: Parameters<typeof recordInterest>[0]) => {
    setInterestEvents(recordInterest(event));
  };

  const categoryInterest = useMemo(
    () => categoryInterestScores(interestEvents, nowTickMs),
    [interestEvents, nowTickMs]
  );

  // نسبة توفر كل قسم في منطقة العميل: قسم فيه منتجات فعلية من تجار بيوصلوا
  // منطقته بيطلع قبل قسم مش متوفر فيها. من غير منطقة مختارة مفيش دفعة خالص.
  const areaStockRatio = useMemo(() => {
    if (!customerArea) return {};
    const coverage = readCoverageMap();
    const byCategory = new Map<string, { total: number; inArea: number }>();
    products.forEach((item) => {
      const name = normalizeMergedCategory(item.category || '');
      if (!name) return;
      const row = byCategory.get(name) || { total: 0, inArea: 0 };
      row.total += 1;
      if (merchantServesArea(item.merchantId, customerArea, coverage)) {
        row.inArea += 1;
      }
      byCategory.set(name, row);
    });
    const ratios: Record<string, number> = {};
    byCategory.forEach((row, name) => {
      if (row.total > 0) ratios[name] = row.inArea / row.total;
    });
    return ratios;
  }, [products, customerArea]);

  const smartOrderedCategories = useMemo<CatalogCategoryDef[]>(() => {
    const byName = new Map(activeCategories.map((cat) => [cat.name, cat]));
    // مؤشر السوق بيتحسب على اسم القسم النهائي: القسم بياخد أعلى مؤشر في
    // أعضائه (يعني «الصحة والعناية الشخصية والتجميل» بتاخد مؤشر «العناية
    // الشخصية» اللي هو ٩٤٥)، وبعدها تعديلات اللوحة.
    const baseScores: Record<string, number> = {};
    activeCategories.forEach((cat) => {
      baseScores[cat.name] = 0;
    });
    Object.entries(MARKET_BEST_SELLER_SCORE).forEach(([rawName, score]) => {
      const topName = normalizeMergedCategory(rawName);
      if (baseScores[topName] === undefined) return;
      baseScores[topName] = Math.max(baseScores[topName], score);
    });
    Object.entries(categorySalesBoost).forEach(([rawName, boost]) => {
      const topName = normalizeMergedCategory(rawName);
      if (baseScores[topName] === undefined) return;
      baseScores[topName] += boost;
    });
    // القسم اللي مالوش مؤشر سوق مسجل بياخد ٥٠٠: مش الأول ومش الأخير.
    Object.keys(baseScores).forEach((name) => {
      if (baseScores[name] === 0) baseScores[name] = 500;
    });
    return buildCategoryOrder({
      categories: activeCategories.map((cat) => cat.name),
      baseScores,
      interestScores: categoryInterest,
      areaStockRatio,
      nowMs: nowTickMs
    })
      .map((entry) => byName.get(entry.name))
      .filter((cat): cat is CatalogCategoryDef => Boolean(cat));
  }, [activeCategories, categoryInterest, areaStockRatio, nowTickMs, categorySalesBoost]);

  // الترتيب اللي بيتعرض فعلاً: «ذكي» افتراضيًا، وأي وضع يدوي من اللوحة بياخد
  // مكانه زي ما هو.
  // قسم واحد لكل اسم ظاهر: كان في أقسام مكررة بنفس الاسم بتظهر مرتين في الشبكة
  const displayCategories = (
    displayLayoutMode === 'smart' ? smartOrderedCategories : activeCategories
  ).filter(
    (cat, index, list) =>
      list.findIndex(
        (other) => getDisplayCategoryName(other.name) === getDisplayCategoryName(cat.name)
      ) === index
  );
  // الأقسام اللي فيها منتجات فعلًا في الكتالوج: اللي مالهاش ولا صف مش بيتعرض
  // للعميل، عشان مايفتحش قسم فاضي. الرئيسية والسوق بيقروا من نفس القايمة.
  // القسم بيتعرض بس لو فيه صف بيظهر فعلًا للعميل: سعر وصورة،
  // أو «حسب سعر اليوم» (سعر فاضي بيتحدد من الفرع). صف بدون صورة مش بيتعرض.
  const categoriesWithProducts = useMemo(() => {
    const set = new Set<string>();
    for (const row of catalogRecords) {
      const key = normalizeMergedCategory((row.category || '').trim());
      if (!key) continue;
      const price = typeof row.price === 'number' ? row.price : Number(row.price);
      const pending = row.price === null || row.price === undefined || !Number.isFinite(price);
      const hasImage = typeof row.image === 'string' && row.image.trim() !== '';
      if (pending || (price > 0 && hasImage)) set.add(key);
    }
    return set;
  }, [catalogRecords]);

  const liveCategories = useMemo(
    () =>
      displayCategories.filter((category) =>
        categoriesWithProducts.has(normalizeMergedCategory(category.name))
      ),
    [displayCategories, categoriesWithProducts]
  );

  // بصمة الترتيب: بتتغير بس لما الترتيب نفسه يتغير، مش كل ثانية.
  const categoryOrderKey = displayCategories.map((cat) => cat.name).join('|');

  // سجل البحث: الكلمة بتتحسب بعد ما العميل يبطّل كتابة، وعلى الأقسام اللي
  // نتايجها طلعت فعلًا، مش على تخمين من اسم الكلمة.
  useEffect(() => {
    const query = search.trim();
    if (query.length < 2) return;
    const timer = window.setTimeout(() => {
      const categories = Array.from(
        new Set(
          searchProducts(products, query)
            .slice(0, 8)
            .map((item) => normalizeMergedCategory(item.category || ''))
            .filter(Boolean)
        )
      ).slice(0, 3);
      categories.forEach((category) => {
        setInterestEvents(recordInterest({ kind: 'search', category, query }));
      });
    }, 900);
    return () => window.clearTimeout(timer);
  }, [search, products]);

  // هوية المالك بتتأكد من جلسة الحساب نفسه: الإيميل المعتمد على السيرفر.
  // ده أهم من حقول بروفايل المتجر، لأن البروفايل ممكن يكون فاضي (اسم وتليفون).
  const [ownerSessionEmail, setOwnerSessionEmail] = useState('');
  const [ownerSessionPresent, setOwnerSessionPresent] = useState(false);

  useEffect(() => {
    let alive = true;
    const read = async () => {
      const { data } = await supabase.auth.getSession();
      if (!alive) return;
      setOwnerSessionPresent(Boolean(data?.session?.access_token));
      setOwnerSessionEmail((data?.session?.user?.email || '').trim().toLowerCase());
    };
    read();
    const { data: sub } = supabase.auth.onAuthStateChange(() => {
      read();
    });
    return () => {
      alive = false;
      sub?.subscription?.unsubscribe?.();
    };
  }, []);

  const isAuthorizedOwner = useMemo(() => {
    // علامة تحقق بيكتبها السيرفر بعد ما يتأكد من هوية المالك.
    return ownerVerified;
  }, [
    customerSub.name,
    customerSub.email,
    customerSub.phone,
    partnerRecords,
    ownerSessionEmail
  ]);

  const headerFirstNameOnly = useMemo(() => {
    if (!customerSub.isVerified || !customerSub.name) return '';
    return getFirstNameOnly(customerSub.name);
  }, [customerSub.isVerified, customerSub.name]);
  useEffect(() => {
    const handleBeforeInstallPrompt = () => {
      const pendingEvent = (
        window as Window & { __tavilaInstallPrompt?: Event }
      ).__tavilaInstallPrompt;

      if (pendingEvent) {
        setInstallPromptEvent(
          pendingEvent as BeforeInstallPromptEvent
        );
      }
    };

    handleBeforeInstallPrompt();

    const handleAppInstalled = () => {
      safeStorageSet('tavila-install-card-installed', 'true');
      setShowInstallCard(false);
      setShowInstallHelp(false);
    };

    window.addEventListener(
      'tavila-beforeinstallprompt',
      handleBeforeInstallPrompt
    );
    const onRegistered = () => setInstallAfterWelcome(true);
    window.addEventListener('tavila-customer-registered', onRegistered);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener(
        'tavila-beforeinstallprompt',
        handleBeforeInstallPrompt
      );
      window.removeEventListener('tavila-customer-registered', onRegistered);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  // بطاقة التثبيت: ٢٠ ثانية للمتصفح العادي، أو بعد التسجيل. لو قفلها الزائر
  // بترجع تاني بعد ٣٠ ثانية، وبحد أقصى ٣ مرات في الزيارة الواحدة.
  // المتصفح نفسه بيتمنع إنه يعرض شرطه (preventDefault في main.tsx).
  useEffect(() => {
    const query = window.matchMedia('(display-mode: standalone)');
    const read = () =>
      setIsStandaloneApp(
        query.matches ||
          (window.navigator as Navigator & { standalone?: boolean }).standalone === true
      );
    read();
    const handler = () => read();
    if (query.addEventListener) query.addEventListener('change', handler);
    else query.addListener(handler);
    return () => {
      if (query.removeEventListener) query.removeEventListener('change', handler);
      else query.removeListener(handler);
    };
  }, []);

  const installBlocked = () => {
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
    return (
      isStandalone ||
      safeStorageGet('tavila-install-card-installed') === 'true' ||
      safeStorageGet('tavila-install-card-dismissed') === 'true'
    );
  };

  // أي شيت مفتوح أو أي إجراء في النص = البطاقة مبتظهرش خالص، والعدّاد يبدأ
  // لما الشاشة تفضى قدام الزائر تاني.
  const installBusy =
    bottomPanel !== null ||
    showCart ||
    showSearch ||
    Boolean(selectedProduct) ||
    Boolean(selectedCampaign) ||
    Boolean(activeOrderInvoice) ||
    showLocationPicker ||
    showOwnerRoleConfirmation ||
    showOrderSuccessModal ||
    staffCodeOpen ||
    customerConfirmedWelcome;

  useEffect(() => {
    if (showInstallCard || installBlocked() || installBusy) return;
    if (installShowCount >= 1) return;
    const delay = 20000;
    const timer = window.setTimeout(() => {
      setShowInstallCard(true);
      setInstallShowCount((n) => n + 1);
    }, delay);
    return () => window.clearTimeout(timer);
  }, [showInstallCard, installShowCount, installBusy]);

  // بعد التسجيل: تستنى كارت الترحيب يخرج من الشاشة، وبعدها بلحظة.
  useEffect(() => {
    if (!installAfterWelcome || showInstallCard) return;
    const welcomeOnScreen = customerConfirmedWelcome && bottomPanel === 'account';
    if (welcomeOnScreen) return;
    if (installBlocked() || installShowCount >= 1) {
      setInstallAfterWelcome(false);
      return;
    }
    const t = window.setTimeout(() => {
      setInstallAfterWelcome(false);
      setShowInstallCard(true);
      setInstallShowCount((n) => n + 1);
    }, 1500);
    return () => window.clearTimeout(t);
  }, [installAfterWelcome, customerConfirmedWelcome, bottomPanel, showInstallCard, installShowCount]);

    
  useEffect(() => {
    if (!safeStorageSetOk('tavila-cart', JSON.stringify(cart))) {
      pushCartToast(
        {
          kind: 'error',
          title: isArabic ? 'التغيير مش اتحفظ' : 'That change did not save',
          detail: isArabic
            ? 'مساحة التخزين على المتصفح ممتلئة. امسح بيانات الموقع وجرب تاني.'
            : 'Browser storage is full. Clear this site data and try again.'
        },
        7000
      );
    }
  }, [cart]);
  useEffect(() => {
    safeStorageSet(
      'tavila-cart-offers',
      JSON.stringify(selectedOfferByProduct)
    );
  }, [selectedOfferByProduct]);
  useEffect(() => {
    safeStorageSet('tavila-language', language);
    document.documentElement.lang = language;
    document.documentElement.dir = direction;
  }, [language, direction]);

  // بيانات العميل والشركاء والطلبات وسجل التوصيل مالهاش نسخة على الجهاز:
  // بتفضل في الذاكرة للجلسة دي بس.
  useEffect(() => {
    const merchantSessionId = sessionOnlyGet('tavila-merchant-session');


    if (!merchantSessionId) return;

    const savedMerchant = partnerRecords.find(
      (record) =>
        record.id === merchantSessionId &&
        record.role === 'merchant' &&
        record.isVerified
    );

    if (savedMerchant) {
      setAuthenticatedMemberRole('merchant');
      setActiveRoleWorkspace('merchant');
    } else {
      sessionOnlyRemove('tavila-merchant-session');
    }
  }, [partnerRecords]);

  useEffect(() => {
    // مسودة المنتج بتفضل متخزنة (شغل التاجر نفسه)، لكن من غير اسم المندوب
    // اللي جوه سجل البيع: ده اسم موظف مش بيانات منتج.
    safeStorageSet(
      'tavila-merchant-drafts',
      JSON.stringify(merchantDrafts.map(withoutCourierName))
    );
  }, [merchantDrafts]);

  useEffect(() => {
    // طريقة الدفع المختارة والإعدادات بس. رقم الكارت وتاريخه ورقم المحفظة
    // عمرهم ما بيتخزنوا على الجهاز.
    safeStorageSet('tavila-payment-method', selectedPaymentMethod);

    safeStorageSet('tavila-card-enabled-later', String(cardEnabledForLater));
  }, [selectedPaymentMethod, cardEnabledForLater]);

  // مسح أي رقم كارت أو رقم محفظة كان متخزن على الجهاز من نسخة قديمة.
  useEffect(() => {
    safeStorageRemove('tavila-card-number');
    safeStorageRemove('tavila-card-expiry');
    safeStorageRemove('tavila-wallet-instapay-phone');
    safeStorageRemove('tavila-other-payment-text');
  }, []);

  useEffect(() => {
    // الزرار العائم مش بيقف فوق نص أو سعر حد بيقراه: بيختفي وانت بتنزل،
    // وبيرجع وانت طالع تدور على حاجة.
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      lastY = y;
      // العدسة العائمة مش بتظهر من أول ما الصفحة تفتح: بتظهر بعد أول سكرول،
      // وبترجع تختفي لو رجعت لأول الصفحة.
      setShowSearchIcon(y > 60);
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

  const selectedCatalogCategory = activeCategories.find(
    (category) =>
      category.name === normalizeMergedCategory(selectedCategory || '')
  );

// أقل عدد منتجات قابلة للبيع (سعر حقيقي + صورة حقيقية) عشان القسم الفرعي يظهر
// للعميل. أقل من كده بيتخفي زي الفاضي بالظبط، وبيرجع لوحده أول ما المنتجات تكمل.
const MIN_SELLABLE_PER_SUBCATEGORY = 3;

const availableSubcategories = useMemo(() => {
  const targetCat = normalizeMergedCategory(selectedCategory || '');

  // القاعدة: القسم الفرعي يظهر لو فيه ٣ منتجات قابلة للبيع على الأقل
  // (سعر حقيقي وصورة حقيقية). شجرة الأقسام نفسها ماتلمسش، ولوحة الإدارة
  // بتقرا منها على طول فبتفضل شايفة كل حاجة.
  const counts = new Map<string, number>();
  const display = new Map<string, string>();
  for (const row of catalogRecords) {
    if (normalizeMergedCategory((row.category || '').trim()) !== targetCat) continue;
    const rawPrice =
      typeof row.price === 'number'
        ? row.price
        : parseFloat(String(row.price ?? '').replace(/[^0-9.]/g, ''));
    const hasPrice = Number.isFinite(rawPrice) && rawPrice > 0;
    const hasImage = typeof row.image === 'string' && row.image.trim().length > 0;
    if (!hasPrice || !hasImage) continue;
    const name = (row.subcategory || '').trim();
    if (!name) continue;
    const key = normalizeSubcategoryKey(name);
    if (!key) continue;
    counts.set(key, (counts.get(key) || 0) + 1);
    if (!display.has(key)) display.set(key, name);
  }

  const grouped = new Map<string, string>();
  const push = (name: string) => {
    const key = normalizeSubcategoryKey(name);
    if (!key) return;
    if ((counts.get(key) || 0) < MIN_SELLABLE_PER_SUBCATEGORY) return;
    if (grouped.has(key)) return;
    grouped.set(key, display.get(key) || name.trim());
  };

  (selectedCatalogCategory?.subcategories || []).forEach((item) => push(item.name));
  display.forEach((name) => push(name));

  return Array.from(grouped.values());
}, [selectedCategory, selectedCatalogCategory, catalogRecords]);

  const merchantSubcategories = useMemo(() => {
    const targetCat = normalizeMergedCategory(newProdCategory);
    return (
      activeCategories
        .find((cat) => cat.name === targetCat)
        ?.subcategories.map((s) => s.name) || []
    );
  }, [newProdCategory, activeCategories]);

  const filteredCategories = useMemo(() => {
    return displayCategories.filter((category) =>
      normalizeText(getDisplayCategoryName(category.name)).includes(
        normalizeText(search)
      )
    );
  }, [search, displayCategories, renamedCategories, language]);

  // عدد الأقسام الفرعية الجاهزة لكل قسم رئيسي: صف له سعر وصورة بس.
  // القاعدة: اللي مالهوش سعر أو مالهوش صورة مايتعدّش ومايتعرضش.
  const sectionReadyCounts = useMemo(() => {
    // نفس قاعدة الظهور: بنعدّ المنتجات القابلة للبيع في كل قسم فرعي،
    // وبنسيب الأقسام اللي عندها ٣ على الأقل، عشان عدّاد المربع يطابق الشرائح.
    const counts = new Map<string, Map<string, number>>();
    for (const row of catalogRecords) {
      const rawPrice =
        typeof row.price === 'number'
          ? row.price
          : parseFloat(String(row.price ?? '').replace(/[^0-9.]/g, ''));
      const hasPrice = Number.isFinite(rawPrice) && rawPrice > 0;
      const hasImage =
        typeof row.image === 'string' && row.image.trim().length > 0;
      if (!hasPrice || !hasImage) continue;
      const sectionName = normalizeMergedCategory((row.category || '').trim());
      if (!sectionName) continue;
      const subKey = normalizeSubcategoryKey((row.subcategory || '').trim());
      if (!subKey) continue;
      const perSection = counts.get(sectionName) || new Map<string, number>();
      perSection.set(subKey, (perSection.get(subKey) || 0) + 1);
      counts.set(sectionName, perSection);
    }
    const map = new Map<string, Set<string>>();
    counts.forEach((perSection, sectionName) => {
      const ready = new Set<string>();
      perSection.forEach((n, subKey) => {
        if (n >= MIN_SELLABLE_PER_SUBCATEGORY) ready.add(subKey);
      });
      map.set(sectionName, ready);
    });
    return map;
  }, [catalogRecords]);

  // نتيجة البحث بتيجي من محرك البحث الموحّد (مرادفات عربي/إنجليزي وأخطاء كتابة)،
  // وهنا بنستخدمها كفلتر جوه القسم.
  const searchMatchedIds = useMemo(() => {
    if (!search.trim()) return null;
    return new Set(searchProducts(products, search).map((item) => item.id));
  }, [products, search]);

  // بحث من غير ولا نتيجة: بيتسجل على الجهاز عشان القاموس يكبر من اللي
  // العميل كتبه فعلًا (السجل في lib/searchMissLog.ts وبيتعرض في لوحة المتجر).
  useEffect(() => {
    const typed = search.trim();
    if (typed.length < 2) return;
    if (searchMatchedIds && searchMatchedIds.size === 0) {
      const timer = window.setTimeout(() => {
        logSearchMiss(typed, 'صفحة المنتجات', 0);
      }, 900);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [search, searchMatchedIds]);

  // تغطية التجار: منتج تاجر مش بيوصل المكان المختار ما بيظهرش في المكان ده.
  // المتجر الكبير (منتج من غير تاجر) بيظهر في كل حتة دايمًا.
  const coverageMap = useMemo(() => readCoverageMap(), [customerArea]);
  const hiddenByCoverage = useMemo(
    () => products.filter((item) => !merchantServesArea(item.merchantId, customerArea, coverageMap)).length,
    [products, customerArea, coverageMap]
  );

  const filteredProducts = useMemo(() => {
    const targetCat = selectedCategory
      ? normalizeMergedCategory(selectedCategory)
      : null;
    return products.filter((item) => {
      if (!merchantServesArea(item.merchantId, customerArea, coverageMap)) return false;
      const matchesCategory = !targetCat || item.category === targetCat;
      const matchesSubcategory =
        !selectedSubcategory ||
        normalizeSubcategoryKey(item.subcategory || '') ===
          normalizeSubcategoryKey(selectedSubcategory);

      return (
        matchesCategory &&
        matchesSubcategory &&
        (!searchMatchedIds || searchMatchedIds.has(item.id))
      );
    });
  }, [searchMatchedIds, selectedCategory, selectedSubcategory, products]);

  const shopCategories = useMemo(() => {
    const names = new Set<string>();
    products.forEach((item) => {
      if (item.category) names.add(item.category);
    });
    // نفس ترتيب الأقسام في الواجهة: اليوميات الأول وبعدهم الترتيب الذكي،
    // وأي اسم مش في الترتيب بيكمل أبجديًا في الآخر.
    const rank = new Map<string, number>(
      categoryOrderKey
        ? (categoryOrderKey
            .split('|')
            .map((name, index) => [name, index]) as Array<[string, number]>)
        : []
    );
    return Array.from(names).sort((a, b) => {
      const rankA = rank.has(a) ? rank.get(a)! : Number.MAX_SAFE_INTEGER;
      const rankB = rank.has(b) ? rank.get(b)! : Number.MAX_SAFE_INTEGER;
      if (rankA !== rankB) return rankA - rankB;
      return a.localeCompare(b, 'ar');
    });
  }, [products, categoryOrderKey]);

  const shopMerchants = useMemo(() => {
    const byId = new Map<string, string>();
    products.forEach((item) => {
      const ids = [
        item.merchantId,
        ...(item.merchantOffers || []).map((offer) => offer.merchantId)
      ].filter((value): value is string => Boolean(value));
      ids.forEach((id) => {
        if (byId.has(id)) return;
        const record = partnerRecords.find((partner) => partner.id === id);
        byId.set(
          id,
          record?.storeName?.trim() || record?.name?.trim() || `شريك ${id}`
        );
      });
    });
    return [
      { id: 'tavila', name: 'منتجات تافيلا' },
      ...Array.from(byId.entries())
        .map(([id, name]) => ({ id, name }))
        .sort((a, b) => a.name.localeCompare(b.name, 'ar'))
    ];
  }, [products, partnerRecords]);

  // القوائم الحقيقية بتتخزن عشان اللوحة تعدّل عليها من غير ما تحتاج كود.
  useEffect(() => {
    try {
      window.localStorage.setItem(
        'tavila-shop-categories-v1',
        JSON.stringify(shopCategories)
      );
      window.localStorage.setItem(
        'tavila-shop-merchants-v1',
        JSON.stringify(shopMerchants)
      );
    } catch {
      /* التخزين مش متاح */
    }
  }, [shopCategories, shopMerchants]);

  // مفيش سجل مبيعات يعني مفيش «الأكثر مبيعًا» نرتب بيه، فالافتراضي الأرخص أولًا.
  // أول ما يبقى في طلبات، الافتراضي يرجع لترتيب المتجر.
  const hasSalesHistory = customerOrders.length > 0;
  const effectiveSort: ShopFilters['sort'] =
    shopFilters.sort !== 'default'
      ? shopFilters.sort
      : hasSalesHistory
        ? 'default'
        : 'price_asc';
  const effectiveShopFilters = useMemo(
    () => ({ ...shopFilters, sort: effectiveSort }),
    [shopFilters, effectiveSort]
  );

  const allProductsFiltered = useMemo(() => {
    const needle = search.trim();
    const searched = needle ? searchProducts(products, needle) : products;
    const filtered = applyShopFilters(
      searched,
      effectiveShopFilters,
      shopBands
    );
    if (!needle) return filtered;
    // وقت البحث الترتيب بالأقرب للكلمة، مش بالسعر.
    const rank = new Map(searched.map((item, index) => [item.id, index]));
    return filtered
      .slice()
      .sort((a, b) => (rank.get(a.id) ?? 0) - (rank.get(b.id) ?? 0));
  }, [products, effectiveShopFilters, search, shopBands]);

  const categoryProductsFiltered = useMemo(
    () => applyShopFilters(filteredProducts, effectiveShopFilters, shopBands),
    [filteredProducts, effectiveShopFilters, shopBands]
  );

  const activeOfferRecords = useMemo(
    () => offerRecords.filter((offer) => offerStatus(offer) === 'active'),
    [offerRecords]
  );

  // هل فيه منتج واحد فعلاً عليه خصم حقيقي؟ بنفس دالة الشارة بالظبط، عشان الاتنين ما يختلفوش أبداً.
  const anyRealSaving = useMemo(
    () =>
      products.some(
        (item) =>
          savingsBadge({
            price: item.price,
            referencePrice: item.referencePrice,
            referenceSourceUrl: item.referenceSourceUrl,
            referenceDate: item.referenceDate
          }) !== null
      ),
    [products]
  );
  const [savingsOnly, setSavingsOnly] = useState(false);
  const shownAllProducts = useMemo(
    () =>
      savingsOnly
        ? allProductsFiltered.filter(
            (item) =>
              savingsBadge({
                price: item.price,
                referencePrice: item.referencePrice,
                referenceSourceUrl: item.referenceSourceUrl,
                referenceDate: item.referenceDate
              }) !== null
          )
        : allProductsFiltered,
    [allProductsFiltered, savingsOnly, anyRealSaving]
  );

  const shownProducts = useMemo(
    () =>
      savingsOnly
        ? categoryProductsFiltered.filter(
            (item) =>
              savingsBadge({
                price: item.price,
                referencePrice: item.referencePrice,
                referenceSourceUrl: item.referenceSourceUrl,
                referenceDate: item.referenceDate
              }) !== null
          )
        : categoryProductsFiltered,
    [categoryProductsFiltered, savingsOnly, anyRealSaving]
  );

  const offerPriceFor = (item: StoreProduct): number | null => {
    const deal = offerForProduct(
      {
        id: item.id,
        category: item.category,
        merchantId: item.merchantId ?? null,
        price: item.price,
        sectionId: item.sectionId ?? null
      },
      offerRecords
    );
    if (deal) return deal.finalPrice;
    return typeof item.price === 'number' ? item.price : null;
  };

  const cartItems = products.filter((item) => (cart[item.id] || 0) > 0);

  // Only items with a real price can reach the order total or an invoice.
  const purchasableCartItems = cartItems.filter((item) => canAddToCart(item));
  const cartCount = Object.values(cart).reduce(
    (sum, count) =>
      sum +
      (Number.isFinite(Number(count)) && Number(count) > 0
        ? Number(count)
        : 0),
    0
  );

  // عدد المنتجات الظاهرة في كل قسم (بعد بوابة العرض)، عشان الكروت ما تودّي لقسم فاضي.
  const visibleCountByCategory = useMemo(() => {
    const counts = new Map<string, number>();
    products.forEach((item) => {
      const key = normalizeMergedCategory(item.category);
      counts.set(key, (counts.get(key) || 0) + 1);
    });
    return counts;
  }, [products]);

  // أول صورة منتج حقيقية في كل قسم: هي صورة القسم في «تصنيفات تهمك».
  // مفيش صور ستوك ولا أيقونات — دي صورة منتج من الكتالوج نفسه.
  const firstProductImageByCategory = useMemo(() => {
    const map = new Map<string, string>();
    products.forEach((item) => {
      const key = normalizeMergedCategory(item.category);
      if (map.has(key)) return;
      const image = (item.image || '').trim();
      if (!image) return;
      map.set(key, image);
    });
    return map;
  }, [products]);

  // «تصنيفات تهمك»: كل قسم فيه منتجات ظاهرة فعلاً، بالعدد الحقيقي، والأكثر أولاً.
  const interestingCategories = useMemo(() => {
    return activeCategories
      .map((cat) => ({
        name: cat.name,
        count:
          visibleCountByCategory.get(normalizeMergedCategory(cat.name)) || 0
      }))
      .filter((row) => row.count > 0)
      .sort((a, b) => b.count - a.count);
  }, [activeCategories, visibleCountByCategory]);

  // عدد المنتجات في نص عربي سليم: ١ «منتج واحد»، ٢ «منتجان»، ٣–١٠ «منتجات»، ١١+ «منتجًا».
  const productCountLabel = (count: number, arabic: boolean): string => {
    if (!arabic) return count === 1 ? '1 product' : `${count} products`;
    if (count === 1) return 'منتج واحد';
    if (count === 2) return 'منتجان';
    if (count <= 10) return `${count} منتجات`;
    return `${count} منتجًا`;
  };

  const knownTotal = purchasableCartItems.reduce((sum, item) => {
    const price = offerPriceFor(item);
    return sum + (price ?? 0) * cart[item.id];
  }, 0);

  // السوق الكبير: الدكاكين بتتبني من الكتالوج نفسه
  const souqStalls = useMemo(() => buildSouqStalls(products), [products]);

  // أقسام المتجر زي ما هي، للأبواب اللي بتفتح من «السوق الكبير».
  // أقسام «السوق الكبير» بنفس قايمة الرئيسية بالظبط: نفس الأقسام اللي
  // فيها منتجات جاهزة، عشان العدد في التاب يطابق اللي العميل شايفه فوق.
  const souqCategories = useMemo(() => {
    // نفس قايمة الرئيسية: قسم واحد لكل اسم، والعدّاد مجموع صفوف الكتالوج
    // اللي تحت القسم ده — عشان الرقم في التاب يطابق اللي العميل شايفه فوق.
    const merged = new Map<
      string,
      { name: string; rawName: string; count: number; fromPrice: number | null; image: string | null }
    >();
    filteredCategories.forEach((category) => {
      const norm = normalizeMergedCategory(category.name);
      const rows = catalogRecords.filter(
        (row) => normalizeMergedCategory((row.category || '').trim()) === norm
      );
      const prices = rows
        .map((row) => row.price)
        .filter((price): price is number => typeof price === 'number' && price > 0);
      const displayName = getDisplayCategoryName(category.name);
      const prev = merged.get(displayName);
      const fromPrice = prices.length ? Math.min(...prices) : null;
      const image = categoryImages[norm] || getCategoryMark(norm) || null;
      if (!prev) {
        merged.set(displayName, {
          name: displayName,
          rawName: category.name,
          count: rows.length,
          fromPrice,
          image
        });
        return;
      }
      prev.count += rows.length;
      if (fromPrice !== null && (prev.fromPrice === null || fromPrice < prev.fromPrice)) {
        prev.fromPrice = fromPrice;
      }
      if (!prev.image && image) prev.image = image;
    });
    return [...merged.values()].filter((category) => category.count > 0);
  }, [filteredCategories, catalogRecords, categoryImages, renamedCategories, language]);

  const pendingPriceCount = cartItems
    .filter((item) => item.price === null)
    .reduce((sum, item) => sum + cart[item.id], 0);

  // مفيش حد أدنى للطلب، فالسلة جاهزة للدفع على طول.
  const isCartMinimumMet = true;
  const remainingForMinimum = 0;
  const minimumProgressPercent = 100;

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
    // السعر اللي هيتحسب فعلاً في السلة، مش سعر الرف.
    const charged = (p: StoreProduct) => offerPriceFor(p) ?? p.price ?? 0;
    return (
      pool.find((p) => charged(p) >= remainingForMinimum) ||
      [...pool].sort((a, b) => charged(b) - charged(a))[0]
    );
  }, [products, remainingForMinimum, offerRecords]);

  // نفس السعر اللي هيتحسب في السطر: العرض لو موجود، وسعر الرف مشطوب.
  const quickBoostCharged = quickBoostProduct
    ? offerPriceFor(quickBoostProduct) ?? quickBoostProduct.price ?? 0
    : 0;
  const quickBoostBase = quickBoostProduct?.price ?? null;
  const quickBoostHasOffer =
    quickBoostBase !== null && quickBoostCharged < quickBoostBase;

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
      const client = await getSupabaseClient();
      await client.from('tavila_homepage_settings').upsert({
        id: 'default',
        customer_service_phone: cleanCs,
        whatsapp_number: cleanWa,
        whatsapp_welcome_message: cleanMsg,
        nearby_stores_visible: showNearbyStoresSection,
        updated_by: ownerDisplayName,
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
      subtitle: sanitizeInput(cmpSubtitle.trim()),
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
    setShowNotificationsDrawer(false);
    setPanelFeedback('');
    setBottomPanel('partner');
  };

  const openProductDetails = (item: StoreProduct) => {
    // سجل التصفح: أساس قسم «شوفته قبل كده».
    recordProductView(item.id);
    // وسجل الاهتمام: فتح المنتج بيتحسب على قسمه.
    rememberInterest({
      kind: 'product_view',
      category: normalizeMergedCategory(item.category || ''),
      productId: item.id
    });
    productScrollPosition.current = window.scrollY;
    setSheetQuantity(1);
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
    setSheetQuantity(1);
    if (productScrollPosition.current !== null) {
      window.scrollTo(0, productScrollPosition.current);
      productScrollPosition.current = null;
    }
  };

  const addToCart = (id: string, quantity = 1) => {
    const item = products.find((product) => product.id === id);
    if (!item || !canAddToCart(item)) return;

    rememberInterest({
      kind: 'cart_add',
      category: normalizeMergedCategory(item.category || ''),
      productId: item.id
    });

    const safeQuantity = Math.max(1, Math.floor(Number(quantity) || 1));

    setCartWarning('');
    setCart((old) => ({
      ...old,
      [id]: Math.max(0, Number(old[id]) || 0) + safeQuantity
    }));
    setCustomerSub((prev) => ({
      ...prev,
      lastVisitedSection: `اتضاف للسلة: ${item.name}`
    }));
    // التغذية الراجعة تحت الإبهام، جنب التاب بار، مش فوق الصفحة.
    showCartBar();
  };

  // Quick add from a card plus or the product page: the page never moves and
  // the confirmation sits above the bottom bar with a way into the cart.
  // شريط السلة: بيظهر بعد الإضافة، بيفضل شوية، وبيروح لوحده.
  const [cartBarVisible, setCartBarVisible] = useState(false);
  const cartBarTimer = useRef<number | null>(null);
  const showCartBar = () => {
    if (cartBarTimer.current !== null) {
      window.clearTimeout(cartBarTimer.current);
    }
    setCartBarVisible(true);
    cartBarTimer.current = window.setTimeout(() => {
      cartBarTimer.current = null;
      setCartBarVisible(false);
    }, 4500);
  };
  useEffect(
    () => () => {
      if (cartBarTimer.current !== null) {
        window.clearTimeout(cartBarTimer.current);
      }
    },
    []
  );

  // شريط السلة تحت، مستخدم في الصفحة الرئيسية وصفحة المنتج على السواسية.
  const renderCartBar = () =>
    cartBarVisible && !showCart && cartCount > 0 ? (
  <div
            className="tavila-cart-bar"
            role="status"
            aria-live="polite"
            dir={direction}
            style={{
              position: 'fixed',
              insetInline: 10,
              bottom: 'calc(66px + env(safe-area-inset-bottom))',
              marginInline: 'auto',
              maxWidth: 420,
              zIndex: 10050,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
              padding: '9px 12px',
              borderRadius: 14,
              background: '#14532d',
              color: '#ffffff',
              boxShadow: '0 10px 26px #0000002e'
            }}
          >
            <strong style={{ fontSize: 12.5, fontWeight: 900 }}>
              {isArabic
                ? `السلة (${formatCount(cartCount, language)})`
                : `Cart (${formatCount(cartCount, language)})`}
            </strong>
            <button
              type="button"
              onClick={() => {
                setCartBarVisible(false);
                setShowCart(true);
              }}
              style={{
                border: 'none',
                borderRadius: 10,
                padding: '7px 12px',
                background: '#f97316',
                color: '#ffffff',
                fontSize: 12,
                fontWeight: 900,
                cursor: 'pointer'
              }}
            >
              {isArabic ? 'اذهب للسلة' : 'Go to cart'}
            </button>
          </div>
    ) : null;

  const decreaseCartQuantity = (id: string) => {
    setCart((old) => {
      const current = Math.max(0, Number(old[id]) || 0);
      if (current <= 1) {
        const next = { ...old };
        delete next[id];
        return next;
      }
      return { ...old, [id]: current - 1 };
    });
  };

  const addToCartQuick = (id: string, quantity = 1) => {
    const item = products.find((product) => product.id === id);
    if (!item || !canAddToCart(item)) return;

    rememberInterest({
      kind: 'cart_add',
      category: normalizeMergedCategory(item.category || ''),
      productId: item.id
    });

    const safeQuantity = Math.max(1, Math.floor(Number(quantity) || 1));

    setCartWarning('');
    setCart((old) => ({
      ...old,
      [id]: Math.max(0, Number(old[id]) || 0) + safeQuantity
    }));
    setCustomerSub((prev) => ({
      ...prev,
      lastVisitedSection: `اتضاف للسلة: ${item.name}`
    }));
    // التغذية الراجعة تحت الإبهام، جنب التاب بار، مش فوق الصفحة.
    showCartBar();
  };

  // Remember where the shopper came from so رجوع returns there, not to the browser
  // entry the SPA happened to push last.
  const productReturnPath = useRef('/products');
  const productListScroll = useRef<number | null>(null);
  // رجوع من صفحة منتج (زرار رجوع أو رجوع المتصفح): نرجّع الليستة لمكانها.
  useEffect(() => {
    if (currentPath.startsWith('/product/')) return;
    if (
      productListScroll.current !== null &&
      currentPath === productReturnPath.current
    ) {
      const restoreTo = productListScroll.current;
      productListScroll.current = null;
      requestAnimationFrame(() => window.scrollTo(0, restoreTo));
    }
  }, [currentPath]);

  const openProductPage = (id: string) => {
    // سجل التصفح: صفحة المنتج هي الطريق الأساسي لفتح منتج.
    recordProductView(id);
    const viewedProduct = products.find((product) => product.id === id);
    if (viewedProduct) {
      rememberInterest({
        kind: 'product_view',
        category: normalizeMergedCategory(viewedProduct.category || ''),
        productId: viewedProduct.id
      });
    }
    if (!currentPath.startsWith('/product/')) {
      productReturnPath.current = currentPath || '/products';
      // نحفظ مكان الليستة عشان الرجوع يرجّعه، وصفحة المنتج نفسها تبدأ من فوق.
      productListScroll.current = window.scrollY;
    }
    navigateToPath(`/product/${encodeURIComponent(id)}`);
    window.scrollTo(0, 0);
  };

  const handleReorderItems = (
    items: Array<{ id: string; quantity: number }>
  ) => {
    let addedCount = 0;
    setCart((old) => {
      const next = { ...old };
      for (const it of items) {
        const found = products.find((p) => p.id === it.id);
        if (found && canAddToCart(found) && it.quantity > 0) {
          next[it.id] = Math.max(0, Number(next[it.id]) || 0) + it.quantity;
          addedCount += 1;
        }
      }
      return next;
    });
    if (addedCount > 0) {
      setCartWarning('');
      setShowNotificationsDrawer(false);
      setShowCart(true);
      pushCartToast({
        kind: 'add',
        title: isArabic
          ? `اتضاف ${addedCount} صنف للسلة`
          : `${addedCount} item(s) added to cart`,
        detail: isArabic
          ? 'السلة اتفتحت على اللي أضفته'
          : 'Your cart is open with those items',
        actionLabel: isArabic ? 'عرض السلة' : 'View cart'
      });
    }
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
    const item = products.find((product) => product.id === id);
    const remainingLines = cartItems.filter((line) => line.id !== id).length;
    setCartWarning('');
    setCart((old) => {
      const next = { ...old };
      delete next[id];
      return next;
    });
    pushCartToast({
      kind: 'remove',
      title: isArabic
        ? `اتشال من السلة: ${item?.name ?? ''}`
        : `Removed from cart: ${item?.name ?? ''}`,
      detail:
        remainingLines === 0
          ? isArabic
            ? 'السلة بقت فاضية'
            : 'Your cart is empty now'
          : isArabic
            ? `باقي ${remainingLines} صنف في السلة`
            : `${remainingLines} item(s) still in the cart`
    });
  };

  const clearCartCompletely = () => {
    const removedCount = cartItems.length;
    setCart({});
    setCartWarning('');
    safeStorageRemove('tavila-cart');
    pushCartToast({
      kind: 'remove',
      title: isArabic ? 'اتفرغت السلة' : 'Cart cleared',
      detail: isArabic
        ? `اتشال ${removedCount} صنف من السلة`
        : `${removedCount} item(s) removed`
    });
  };

  const openCategory = (name: string) => {
    const targetName = normalizeMergedCategory(name);
    // فتح القسم نفسه إشارة اهتمام قوية.
    rememberInterest({ kind: 'category_view', category: targetName });
    if (currentPath !== '/') {
      navigateToPath('/');
    }
    setActiveRoleWorkspace(null);
    setLivePreviewEnabled(false);
    setShowNotificationsDrawer(false);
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

  // «اذهب للقسم» من كارت المنتج: بيفتح القسم، وبينزل للقسم الفرعي نفسه
  // لو المنتج قاعد جواه، مش للقسم الرئيسي.
  const goToProductCategory = (item: StoreProduct) => {
    const targetCategory = normalizeMergedCategory(item.category || '');
    if (!targetCategory) return;
    openCategory(targetCategory);
    if (item.subcategory) {
      setSelectedSubcategory(item.subcategory);
    }
    window.setTimeout(() => {
      document.querySelector('.tavila-category-panel')?.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }, 100);
  };
  // فهرس وجهات الشرايط: كل قسم، وحداته المباعة، وآخر طلب عليه.
  useEffect(() => {
    try {
      const now = Date.now();
      const byCategory = new Map<
        string,
        { units: number; orders: number; last: number | null }
      >();
      activeCategories.forEach((cat) => {
        byCategory.set(cat.name, { units: 0, orders: 0, last: null });
      });
      customerOrders.forEach((order) => {
        const seen = new Set<string>();
        order.items.forEach((item) => {
          if (!item.category) return;
          const name = normalizeMergedCategory(item.category);
          const record =
            byCategory.get(name) ?? { units: 0, orders: 0, last: null };
          record.units += item.quantity;
          if (!seen.has(name)) {
            record.orders += 1;
            seen.add(name);
          }
          const stamp =
            order.createdAtMs ??
            new Date(order.createdAt).getTime();
          if (Number.isFinite(stamp) && (record.last === null || stamp > record.last)) {
            record.last = stamp;
          }
          byCategory.set(name, record);
        });
      });
      const categories: CategorySignal[] = Array.from(byCategory.entries()).map(
        ([name, record]) => ({
          name,
          units: record.units,
          orders: record.orders,
          daysSinceLastOrder:
            record.last === null
              ? null
              : Math.floor((now - record.last) / 86400000),
          hasHistory: record.units > 0
        })
      );
      localStorage.setItem(
        AD_DESTINATIONS_STORAGE_KEY,
        JSON.stringify({
          categories,
          hasSalesHistory: customerOrders.length > 0,
          updatedAt: new Date().toISOString()
        })
      );
    } catch {
      // تجاهل أخطاء التخزين
    }
  }, [activeCategories, customerOrders]);

  // ضغطة على شريط إعلاني: تتحسب، وبعدين تودّي على وجهتها.
  const openAdDestination = (strip: InlineAdStrip) => {
    setInlineAds(trackAdTap(strip.id));
    if (strip.destinationType === 'offers') {
      if (currentPath !== '/') navigateToPath('/');
      window.setTimeout(() => {
        const target = document.getElementById('tavila-offers');
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 80);
      return;
    }
    if (strip.destinationType === 'category' && strip.destinationValue) {
      openCategory(strip.destinationValue);
    }
  };

  // شبكة المنتجات بشرايط إعلانية بعد كل ٣ صفوف (٦ منتجات على شاشة ٣٩٠).
  // شريط المنتجات في الرئيسية: صنف واحد من كل قسم بالتناوب، وبس اللي ليه سعر
  // حقيقي. الترتيب ثابت على ترتيب الكتالوج، فالشريط ما بيتغيّرش بين التحميلات.
  // بذرة الترتيب بتتغير كل ساعة: الشريط بيتنوّع ومش نفس ١٤ صنف كل مرة
  const [stripSeed, setStripSeed] = useState(() => Math.floor(Date.now() / 3600000));
  useEffect(() => {
    const timer = window.setInterval(
      () => setStripSeed(Math.floor(Date.now() / 3600000)),
      5 * 60 * 1000
    );
    return () => window.clearInterval(timer);
  }, []);

  // شبكة الرئيسية: ٣×٣ = ٩ منتجات في الصفحة، والصفحة بتتقلّب بالسحب الأفقي.
  // بتتحمّل ٩ في الأول و٩ كل ما توصل آخر صفحة.
  const HOME_FEED_PAGE_SIZE = 6;
  const [homeFeedCount, setHomeFeedCount] = useState(12);
  const [homeFeedPage, setHomeFeedPage] = useState(0);
  const homeFeedProducts = useMemo<StoreProduct[]>(() => {
    let seed = (stripSeed || 1) + 7;
    const rand = () => {
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      return seed / 0x7fffffff;
    };
    const priced = products.filter(
      (item) => typeof item.price === 'number' && item.price > 0
    );
    const out = [...priced];
    for (let i = out.length - 1; i > 0; i -= 1) {
      const j = Math.floor(rand() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    // الصور المحايدة الأول: الزائر يشوف منتجات نضيفة من غير ماركة قبل الباقي.
    // الترتيب مستقر، فالخلط بيفضل شغال جوه كل مجموعة.
    return out.sort(
      (a, b) => Number(Boolean(b.imageNeutral)) - Number(Boolean(a.imageNeutral))
    );
  }, [products, stripSeed]);

  const featuredStripProducts = useMemo<StoreProduct[]>(() => {
    // خلط شبه عشوائي ببذرة ثابتة في الساعة: نفس النتيجة في كل ريفريش، مختلفة كل ساعة
    let seed = stripSeed || 1;
    const rand = () => {
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      return seed / 0x7fffffff;
    };
    const shuffled = [...products];
    for (let i = shuffled.length - 1; i > 0; i -= 1) {
      const j = Math.floor(rand() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    const buckets = new Map<string, StoreProduct[]>();
    shuffled.forEach((item) => {
      if (typeof item.price !== 'number' || item.price <= 0) return;
      const key = normalizeMergedCategory(item.category || '') || 'غير مصنّف';
      const bucket = buckets.get(key);
      if (bucket) bucket.push(item);
      else buckets.set(key, [item]);
    });
    const queues = [...buckets.values()];
    const out: StoreProduct[] = [];
    let round = 0;
    while (out.length < 14 && round < 50) {
      let added = false;
      for (const queue of queues) {
        if (out.length >= 14) break;
        const next = queue.shift();
        if (next) {
          out.push(next);
          added = true;
        }
      }
      if (!added) break;
      round += 1;
    }
    return out;
  }, [products, stripSeed]);

  const renderProductGridItems = (items: StoreProduct[]) => {
    const ads = renderableAds(inlineAds);
    const nodes: React.ReactNode[] = [];
    let adsPlaced = 0;
    items.forEach((item, index) => {
      nodes.push(
        <ProductCardDetails
          key={item.id}
          item={item}
          language={language}
          onAdd={addToCart}
          onDetails={openProductDetails}
          onGoToCategory={goToProductCategory}
        />
      );
      const position = index + 1;
      const isRowBoundary = position % AD_EVERY_N_PRODUCTS === 0;
      if (
        ads.length > 0 &&
        isRowBoundary &&
        position < items.length &&
        adsPlaced < MAX_ADS_PER_PAGE
      ) {
        const strip = ads[(position / AD_EVERY_N_PRODUCTS - 1) % ads.length];
        adsPlaced += 1;
        nodes.push(
          <InlineAdStripView
            key={`inline-ad-${strip.id}-${position}`}
            strip={strip}
            language={language}
            onTap={openAdDestination}
          />
        );
      }
    });
    return nodes;
  };

  const openCampaign = (campaign: StorefrontCampaign) => {
    setSelectedCampaign(campaign);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const browseCampaignProducts = () => {
    if (!selectedCampaign) return;

    const targetCategory = selectedCampaign.targetCategory;

    setSelectedCampaign(null);
    openCategory(targetCategory);
  };
  const closeCategory = () => {
    setSelectedCategory(null);
    setSelectedSubcategory(null);
    setSearch('');
  };

  const goToProducts = () => {
    setActiveRoleWorkspace(null);
    setLivePreviewEnabled(false);
    setShowNotificationsDrawer(false);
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
    setShowNotificationsDrawer(false);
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
    setShowNotificationsDrawer(false);
    setAuthenticatedMemberRole(null);
    setActiveCallCenterAgentId(null);
    setShowOwnerRoleConfirmation(false);
    setSuperAdminUnlocked(false);
    setShowHiddenChannelsForGM(false);
    setCustomerConfirmedWelcome(false);
    setPanelFeedback('');
  };

  // «إغلاق» في صفحة المدير بينهي جلسة الإدارة: توكن المدير وجلسة الصاحب
  // بيتشالوا من التاب، والدور المرتفع بيتقفل، والمتجر يرجع لشكل العميل العادي.
  const handleCloseManagerPage = () => {
    try {
      window.sessionStorage.removeItem('tavila-manager-token');
      window.sessionStorage.removeItem('tavila-owner-session');
    } catch {
      /* التخزين مقفول */
    }
    setOwnerSessionPresent(false);
    setOwnerSessionEmail('');
    // المتجر يرجع لزائر عادي: مفيش اسم ومفيش «خروج» في الهيدر.
    setCustomerSub({
      name: '',
      email: '',
      password: '',
      address: '',
      phone: '',
      activationCode: generateActivationCode(),
      isVerified: false,
      isPaid: false,
      lastVisitedSection: 'الصفحة الرئيسية'
    });
    handleLogoutRole();
    navigateToPath('/');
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

    sessionOnlyRemove('tavila-customer-sub');
    sessionOnlyRemove('tavila-temp-subscription');
    // الخروج بيمسح سجل الاهتمام كمان: الجلسة الجديدة بتبدأ من غير أي سجل قديم.
    clearCategoryInterest();
    setInterestEvents([]);
    navigateToPath('/');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goToCheckout = () => {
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
      openProductDetails(item);
      setShowSearch(false);
    }
  };
  const browseSearchProductCategory = (product: { category: string }) => {
    setShowSearch(false);
    openCategory(product.category);

    window.setTimeout(() => {
      document.querySelector('.tavila-category-panel')?.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }, 100);
  };

  const showSimilarSearchProducts = (product: {
    category: string;
    subcategory: string;
  }) => {
    setShowSearch(false);
    openCategory(product.category);

    if (product.subcategory) {
      setSelectedSubcategory(product.subcategory);
    }

    window.setTimeout(() => {
      document.querySelector('.tavila-category-panel')?.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }, 100);
  };
  const scrollMiniCategories = (delta: number) => {
    miniCatsScrollRef.current?.scrollBy({ left: delta, behavior: 'smooth' });
  };

  const scrollInterestingTwoRow = (delta: number) => {
    interestingTwoRowRef.current?.scrollBy({ left: delta, behavior: 'smooth' });
  };

  const handleCustomerSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();

    // حساب العميل مش محتاج كود تفعيل: التسجيل بالاسم والتليفون والعنوان.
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

    const matchedOwner = await checkOwnerIdentityOnServer({
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone
    });
    if (matchedOwner) setOwnerVerified(true);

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
      setBottomPanel(null);
      window.dispatchEvent(new Event('tavila-customer-registered'));
      if (cleanEmail) {
        setStaffCodeEmail(cleanEmail);
        void requestStaffCode(cleanEmail);
      }
    }
  };

  // تقديم الطلب على واتساب: بيتسجل طلب برقم مرجعي، والرسالة بتتفتح على رقم
  // الإدارة اللي متخزن في الإعدادات (مش مكتوب في الكود).
  const handleApplyOnWhatsApp = () => {
    if (partnerRole === 'call_center_partner') {
      setPanelFeedback(
        isArabic
          ? 'طلب خدمة العملاء لسه بيتم من الفورم نفسه.'
          : 'Call-center applications still go through this form.'
      );
      return;
    }

    const applicantName = partnerName.trim();
    const applicantPhone = partnerPhone.trim();
    if (!applicantName || !applicantPhone) {
      setPanelFeedback(
        isArabic
          ? 'اكتب الاسم ورقم الهاتف الأول عشان نبعت طلبك على واتساب.'
          : 'Add your name and phone number first.'
      );
      return;
    }

    const application = createApplication({
      kind: partnerKindOf(partnerRole),
      name: applicantName,
      storeName: partnerStoreName,
      phone: applicantPhone,
      email: partnerEmail,
      address: partnerAddress,
      vehicleType
    });
    setPartnerApplication(application);
    setStatusLookupInput(application.reference);

    const link = buildWhatsAppLink(
      readSettings().applicationsWhatsApp,
      applicationWhatsAppMessage(application)
    );

    if (link) {
      window.open(link, '_blank', 'noopener,noreferrer');
      setPanelFeedback(
        isArabic
          ? `طلبك اتسجل بالرقم المرجعي ${application.reference}، وواتساب اتفتح بالبيانات. ابعتها وهنراجعها.`
          : `Your application is saved as ${application.reference} and WhatsApp opened with the details.`
      );
      return;
    }

    setPanelFeedback(
      isArabic
        ? `طلبك اتسجل بالرقم المرجعي ${application.reference}. رقم واتساب الطلبات لسه مش متسجل عند الإدارة، فتقدر تتابع حالته بالرقم المرجعي ده.`
        : `Your application is saved as ${application.reference}. The WhatsApp number is not set yet; use the reference to check the status.`
    );
  };

  // كل طلبات الشركاء بتروح السيرفر: المتصفح بيبعت البيانات وبياخد رقم مرجعي،
  // ومش بيصدر أي كود تفعيل. الكود بيتصدر من الإدارة بعد الموافقة بس.
  const postPartnerRequestToServer = async (payload: {
    applicantName: string;
    businessName?: string;
    trade?: string;
    phone: string;
    whatsapp: string;
    email?: string;
    partnerType?: string;
  }): Promise<{ reference: string; status: string } | { error: string }> => {
    try {
      const client = await getSupabaseClient();
      const { data, error } = await client.functions.invoke('partner-request', {
        body: {
          applicant_name: payload.applicantName,
          business_name: payload.businessName || '',
          trade: payload.trade || '',
          phone: payload.phone,
          whatsapp: payload.whatsapp,
          email: payload.email || '',
          partner_type: payload.partnerType || '',
          service_trade: payload.trade || ''
        }
      });
      if (error) return { error: 'network' };
      if (data && data.ok && data.request) {
        return { reference: String(data.request.reference), status: String(data.request.status) };
      }
      const code = data && data.error ? String(data.error) : 'failed';
      return { error: code };
    } catch {
      return { error: 'network' };
    }
  };

  const fetchPartnerStatusFromServer = async (
    reference: string,
    whatsapp: string
  ): Promise<
    | { ok: true; status: string; code: string | null; codeState?: string; rejection?: string | null }
    | { ok: false; reason: 'not_found' | 'rate_limited' | 'bad_whatsapp' | 'network' }
  > => {
    try {
      const client = await getSupabaseClient();
      const { data, error } = await client.functions.invoke('partner-status', {
        body: { reference, whatsapp }
      });
      if (error) return { ok: false, reason: 'network' };
      if (data && data.ok && data.request) {
        return {
          ok: true,
          status: String(data.request.status),
          code: data.code ? String(data.code) : null,
          codeState: data.code_state ? String(data.code_state) : undefined,
          rejection: data.request.rejection_reason ?? null
        };
      }
      const reason = data && data.error ? String(data.error) : 'network';
      if (reason === 'too_many_requests') return { ok: false, reason: 'rate_limited' };
      if (reason === 'bad_whatsapp') return { ok: false, reason: 'bad_whatsapp' };
      if (reason === 'not_found') return { ok: false, reason: 'not_found' };
      return { ok: false, reason: 'network' };
    } catch {
      return { ok: false, reason: 'network' };
    }
  };

  const handleApplicationStatusLookup = async () => {
    const wanted = statusLookupInput.trim().toUpperCase();
    if (!wanted) {
      setStatusLookupResult(
        isArabic ? 'اكتب الرقم المرجعي الأول.' : 'Enter the reference first.'
      );
      return;
    }
    const wa = partnerWhatsapp.trim();
    if (!wa) {
      setStatusLookupResult(
        isArabic
          ? 'اكتب رقم الواتساب اللي قدمت بيه مع الرقم المرجعي.'
          : 'Enter the WhatsApp number you applied with, along with the reference.'
      );
      return;
    }

    setStatusLookupResult(isArabic ? 'بنسأل السيرفر…' : 'Checking…');
    const result = await fetchPartnerStatusFromServer(wanted, wa);

    if (!result.ok) {
      if (result.reason === 'rate_limited') {
        setStatusLookupResult(
          'محاولات كتير في وقت قصير. استنى ساعة وجرّب تاني، أو كلّمنا على واتساب.'
        );
        return;
      }
      if (result.reason === 'bad_whatsapp') {
        setStatusLookupResult(
          isArabic ? 'رقم الواتساب شكله مش سليم. راجعه وجرّب تاني.' : 'That WhatsApp number does not look valid.'
        );
        return;
      }
      setStatusLookupResult(
        isArabic
          ? 'مفيش طلب مطابق للرقم المرجعي والرقم ده مع بعض. راجع الاتنين.'
          : 'No request matches that reference and number together.'
      );
      return;
    }

    if (result.status === 'pending') {
      setStatusLookupResult(
        `طلب ${wanted} لسه قيد المراجعة. هنكلمك على واتساب أول ما يتراجع.`
      );
      return;
    }
    if (result.status === 'rejected') {
      setStatusLookupResult(
        `طلب ${wanted} مرفوض.${result.rejection ? ` السبب: ${result.rejection}` : ''} كلّمنا على واتساب لو محتاج توضيح.`
      );
      return;
    }
    if (result.status === 'approved' && result.code) {
      setStatusLookupResult(`طلب ${wanted} اتقبل. كود التفعيل: ${result.code}`);
      return;
    }
    setStatusLookupResult(
      result.codeState === 'used'
        ? `طلب ${wanted} اتقبل، والكود اتحرق خلاص (استخدام واحد). كلّمنا لو محتاج كود جديد.`
        : result.codeState === 'expired'
          ? `طلب ${wanted} اتقبل، بس الكود انتهت صلاحيته. كلّمنا على واتساب نجددلك.`
          : `طلب ${wanted} اتقبل. الكود بيظهر هنا أول ما الإدارة تصدره.`
    );
  };

  // طلب فني: مفيش أي كتابة على الجدول من المتصفح. الدالة بتتحقق من المهنة
  // والرقم والعنوان، وبترجع رقم مرجعي، وبحد 5 طلبات في الساعة لكل IP.
  const handleServiceRequestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (serviceBusy) return;
    setServiceFeedbackTone('error');

    if (serviceName.trim().length < 3) {
      setServiceFeedback(isArabic ? 'اكتب اسمك كامل.' : 'Please write your full name.');
      return;
    }
    if (serviceMobile.replace(/[^0-9]/g, '').length < 10) {
      setServiceFeedback(
        isArabic ? 'رقم الموبايل مش مظبوط.' : 'That mobile number does not look right.'
      );
      return;
    }
    if (serviceAddress.trim().length < 5) {
      setServiceFeedback(
        isArabic
          ? 'اكتب العنوان بالتفصيل (المحافظة - الشارع - رقم العقار).'
          : 'Add the full address.'
      );
      return;
    }

    setServiceBusy(true);
    try {
      const client = await getSupabaseClient();
      // المحافظة بتتحدد من نفس مكان التوصيل المختار في المتجر، مش افتراض بورسعيد.
      const serviceGovernorateId = await resolveOrderGovernorateId(
        checkoutPayload?.location?.address || liveGeoLocation.city
      );
      if (!serviceGovernorateId) {
        setServiceFeedback(
          isArabic
            ? 'اختار منطقتك من فوق الأول عشان نعرف المحافظة.'
            : 'Choose your area above first so we know the governorate.'
        );
        return;
      }
      const { data, error } = await client.functions.invoke('service-request', {
        body: {
          trade: serviceTradeId,
          customer_name: sanitizeInput(serviceName.trim()),
          mobile: serviceMobile.trim(),
          address: sanitizeInput(serviceAddress.trim()),
          governorate_id: serviceGovernorateId,
          preferred_time: sanitizeInput(servicePreferred.trim()),
          notes: sanitizeInput(serviceNotes.trim())
        }
      });

      if (error || !data || !data.ok) {
        const code = data && data.error ? String(data.error) : 'network';
        setServiceFeedback(
          code === 'too_many_requests'
            ? isArabic
              ? 'وصلت حد الطلبات من الجهاز ده. استنى شوية وجرب تاني.'
              : 'Too many requests from this device. Try again later.'
            : isArabic
              ? 'مش قادرين نسجل الطلب دلوقتي. جرب تاني بعد شوية.'
              : 'We could not save the request right now. Please try again.'
        );
        return;
      }

      const reference = String(data.request.ref);
      setServiceRef(reference);
      setServiceFeedbackTone('success');
      setServiceFeedback(
        isArabic
          ? `طلبك اتسجل. رقمك المرجعي ${reference} — احتفظ بيه، بيه تتابع الطلب.`
          : `Request saved. Your reference is ${reference}.`
      );
      recordAuditEntry(`طلب فني (${serviceTradeId}): ${reference}`);
      setServiceName('');
      setServiceMobile('');
      setServiceAddress('');
      setServicePreferred('');
      setServiceNotes('');
    } catch {
      setServiceFeedback(
        isArabic
          ? 'مش قادرين نسجل الطلب دلوقتي. جرب تاني.'
          : 'We could not save the request right now.'
      );
    } finally {
      setServiceBusy(false);
    }
  };

  const handlePartnerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPartnerFeedbackTone('error');
    const entered = partnerCodeInput.trim();
    const partnerKind: PartnerKind | null =
      partnerRole === 'call_center_partner' ? null : partnerKindOf(partnerRole);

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
        const client = await getSupabaseClient();
        await client.from('call_center_profiles').insert({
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

    // مفيش كود مكتوب = ده طلب انضمام عادي. الطلب بيتسجل على السيرفر وبياخد رقم
    // مرجعي، ومش بيدّي أي صلاحية ولا بيفتح مساحة شغل. الكود واللينك بيجوا من
    // الإدارة بعد الموافقة بس.
    if (!entered) {
      const tradeText = sanitizeInput(partnerStoreName.trim());
      const serverResult = await postPartnerRequestToServer({
        applicantName: cleanPartnerName,
        businessName: tradeText,
        trade: partnerRole === 'home_services' ? partnerServiceTrade : '',
        phone: cleanPartnerPhone,
        whatsapp: cleanPartnerWhatsapp,
        email: cleanPartnerEmail,
        partnerType: partnerRole
      });

      if ('error' in serverResult) {
        setPanelFeedback(
          serverResult.error === 'too_many_requests'
            ? isArabic
              ? 'وصلت حد الطلبات من الجهاز ده. استنى ساعة وجرب تاني.'
              : 'Too many requests from this device. Try again in an hour.'
            : serverResult.error === 'invalid_whatsapp' ||
                serverResult.error === 'bad_whatsapp'
              ? isArabic
                ? 'رقم الواتساب مش مظبوط. اكتبه بالكود الدولي، مثال: +201012345678.'
                : 'That WhatsApp number does not look right. Use the international format.'
              : isArabic
                ? 'مش قادرين نسجل الطلب دلوقتي. جرب تاني بعد شوية.'
                : 'We could not save the request right now. Please try again.'
        );
        return;
      }

      const application: PartnerApplicationRecord = {
        id: `app-${Date.now().toString(36)}`,
        reference: serverResult.reference,
        kind: partnerKindOf(partnerRole),
        name: cleanPartnerName,
        storeName: sanitizeInput(partnerStoreName.trim()),
        phone: cleanPartnerPhone,
        email: cleanPartnerEmail,
        address: cleanPartnerAddress,
        vehicleType: sanitizeInput(vehicleType.trim()),
        notes: '',
        createdAt: new Date().toISOString(),
        status: 'pending',
        isDemo: false
      };

      setPartnerApplication(application);
      setStatusLookupInput(application.reference);
      setStatusLookupResult('');
      recordAuditEntry(`طلب انضمام شريك (${partnerRole}): ${application.name} — ${application.reference}`);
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
      setPartnerFeedbackTone('success');
      setPanelFeedback(
        isArabic
          ? `طلبك اتسجل. رقمك المرجعي ${application.reference} — احتفظ بيه، بيه تتابع الحالة. الكود بييجي على واتساب بعد المراجعة.`
          : `Request saved. Your reference is ${application.reference}. The code arrives on WhatsApp after review.`
      );
      return;
    }

    // كود التفعيل: للتاجر والمندوب وشركة التوصيل. الكود لازم يكون من الأكواد
    // المولّدة من لوحة الإدارة: موجود، من نفس النوع، لسه ما اتستخدمنش، وصلاحيته
    // سارية. الكود التجريبي القديم بيتحسب ديمو بس ومش بيفتح مسار تسجيل.
    let registryCode: string | null = null;
    if (partnerKind) {
      const check = checkActivationCode(entered, partnerKind);

      if (!check.ok) {
        setPanelFeedback(CODE_CHECK_MESSAGES[check.reason]);
        return;
      }

      registryCode = entered;
    }

    // الطلب ما بيدّيش أي صلاحية: مفيش كود بيتستهلك هنا ومفيش تفعيل. الكود
    // واللينك بيجوا من الإدارة بعد المراجعة.
    const newRecord: PartnerSubscriptionRecord = {
      id: `PRT-${Date.now().toString().slice(-5)}`,
      role: partnerRole,
      name: cleanPartnerName,
      email: cleanPartnerEmail,
      phone: cleanPartnerPhone,
      whatsapp: cleanPartnerWhatsapp,
      storeName: sanitizeInput(partnerStoreName.trim()),
      address: cleanPartnerAddress,
      commercialRegisterImage,
      idCardImage,
      vehicleType: sanitizeInput(vehicleType.trim()),
      driverLicenseImage,
      vehicleLicenseImage,
      activationCode: '',
      status: 'pending_approval',
      isVerified: false,
      isPaid: false
    };

    const matchedOwner = await checkOwnerIdentityOnServer({
      name: cleanPartnerName,
      email: cleanPartnerEmail,
      phone: cleanPartnerPhone
    });
    if (matchedOwner) setOwnerVerified(true);

    setPartnerRecords((prev) => [newRecord, ...prev]);

    if (matchedOwner) {
      setAuthenticatedMemberRole('super_admin');
      setPendingOwnerRoleChoice(partnerRole === 'home_services' ? 'merchant' : partnerRole);
      setShowOwnerRoleConfirmation(true);
      setBottomPanel(null);
      recordAuditEntry(
        `دخول صاحب الهوية المعتمدة كشريك (${partnerRole}): ${newRecord.name}`
      );
    } else {
      // مساحة العمل للخدمات المنزلية هي مساحة التاجر: نفس لوحة المنتجات/الطلبات.
      const workspaceRole: ActiveWorkspaceRole = (partnerRole === 'home_services' ? 'merchant' : partnerRole) as ActiveWorkspaceRole;
      setAuthenticatedMemberRole(partnerRole);
      setActiveRoleWorkspace(workspaceRole);
      setShowOwnerRoleConfirmation(false);
      setBottomPanel(null);
      recordAuditEntry(`اشتراك شريك (${partnerRole}): ${newRecord.name}`);
    }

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
      const handleMerchantLogin = (e: React.FormEvent) => {
    e.preventDefault();

    const rawIdentifier = merchantLoginIdentifier.trim();
    const normalizedPhone = normalizeDigits(rawIdentifier);
    const normalizedEmail = rawIdentifier.toLowerCase();

    const merchantMatch = partnerRecords.find((record) => {
      if (record.role !== 'merchant' || !record.isVerified) {
        return false;
      }
      const phoneMatch =
        normalizedPhone !== '' &&
        normalizeDigits(record.phone) === normalizedPhone;
      const emailMatch = record.email.trim().toLowerCase() === normalizedEmail;
      return phoneMatch || emailMatch;
    });

    if (merchantMatch && !merchantMatch.password) {
      setPanelFeedback(
        isArabic
          ? 'الحساب موجود على الجهاز، بس كلمة السر مش بتتحفظ هنا لأسباب أمان. سجّل الدخول من الجهاز اللي عملت عليه الحساب، أو كلّم الإدارة.'
          : 'The account exists on this device, but passwords are not stored here for security. Sign in from the device where you created it, or contact the administration.'
      );
      return;
    }

    const found =
      merchantMatch && merchantMatch.password === merchantLoginPassword
        ? merchantMatch
        : undefined;

    if (!found) {
      setPanelFeedback(
        isArabic
          ? 'بيانات دخول التاجر غير صحيحة.'
          : 'Invalid merchant login credentials.'
      );
      return;
    }

    sessionOnlySet('tavila-merchant-session', found.id);

    setAuthenticatedMemberRole('merchant');
    setActiveRoleWorkspace('merchant');
    setBottomPanel(null);
    setMerchantLoginIdentifier('');
    setMerchantLoginPassword('');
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
    // جلسة صاحب الصلاحيات: في sessionStorage بتاعة التاب بس، عشان الريفريش
    // يرجّعه لنفس اللوحة، وتخلص لوحدها أول ما يقفل التاب (مفيش اسم وتليفون
    // بيفضلوا على الجهاز).
    try {
      window.sessionStorage.setItem(
        'tavila-owner-session',
        JSON.stringify({
          name: customerSub.name,
          email: customerSub.email,
          phone: customerSub.phone,
          workspace: String(pendingOwnerRoleChoice)
        })
      );
    } catch {
      /* التخزين مقفول */
    }
    setPanelFeedback('');
    recordAuditEntry(
      `تأكيد دخول صاحب الصلاحيات بصفة: ${pendingOwnerRoleChoice}`
    );
  };

  const handleUnlockSuperAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    // الكود بيتحقق منه على السيرفر. مفيش أي مقارنة كود في المتصفح.
    try {
      const res = await fetch(`${supabaseUrl}/functions/v1/gm-unlock`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${supabaseAnonKey}`,
          apikey: supabaseAnonKey
        },
        body: JSON.stringify({
          action: 'unlock',
          pin: adminPinInput.trim(),
          googleCode: adminGoogleCodeInput.trim()
        })
      });
      const body = await res.json().catch(() => ({}));
      if (res.ok && body?.ok && body?.token) {
        try {
          sessionStorage.setItem('tavila-manager-token', body.token);
        } catch {
          /* التخزين مش متاح */
        }
        // جلسة حقيقية من السيرفر: بعدها الشاشات اللي بتقرا من الداتابيز
        // (زي آخر الحركة) بتشتغل بنفس صلاحيات صاحب المتجر.
        if (body?.session?.access_token && body?.session?.refresh_token) {
          try {
            const client = await getSupabaseClient();
            await client.auth.setSession({
              access_token: body.session.access_token,
              refresh_token: body.session.refresh_token
            });
          } catch {
            /* الجلسة فشلت — الدخول بالكود لسه شغال */
          }
        }
        setSuperAdminUnlocked(true);
        setOwnerVerified(true);
        markOwnerTabSessionVerified('super_admin');
        setAuthenticatedMemberRole('super_admin');
        setActiveRoleWorkspace('super_admin');
        setAdminPinInput('');
        setAdminGoogleCodeInput('');
        setPanelFeedback('');
        recordAuditEntry(`دخول المدير العام: ${ownerDisplayName}`);
        return;
      }
      if (res.status === 423) {
        const minutes = Math.max(1, Math.ceil((body?.retryAfter || 60) / 60));
        setPanelFeedback(
          isArabic
            ? `المحاولات كترت. جرّب تاني بعد ${minutes} دقيقة، أو اطلب لينك جديد.`
            : `Too many attempts. Try again in ${minutes} minutes.`
        );
        return;
      }
      if (body?.error === 'google_required') {
        setPanelFeedback(
          isArabic
            ? 'الكود ده متسجل معاه كود جوجل، اكتبه كمان.'
            : 'This code needs the Google code too.'
        );
        return;
      }
      if (body?.error === 'not_configured') {
        setPanelFeedback(
          isArabic
            ? 'مفيش كود متعيّن على السيرفر. اطلب لينك تعيين جديد.'
            : 'No code set on the server yet.'
        );
        return;
      }
      setPanelFeedback(
        isArabic
          ? 'الكود غلط. جرّب تاني.'
          : 'Wrong code. Try again.'
      );
      recordAuditEntry('محاولة دخول غير صحيحة لصفحة المدير العام');
    } catch {
      setPanelFeedback(
        isArabic
          ? 'مش قادر أوصل للسيرفر دلوقتي. جرّب تاني.'
          : 'Could not reach the server.'
      );
    }
  };

  const updateOrderStage = (orderId: string, stage: OrderStage) => {
    let nextReturnedFlag = false;
    setDeliveryOrders((prev) =>
      prev.map((ord) => {
        if (ord.id !== orderId) return ord;
        nextReturnedFlag = ord.returned;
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

    const mappedStatus = mapDeliveryStageToCustomerStatus(
      stage,
      nextReturnedFlag
    );
    const nowTimeStr = new Date().toLocaleTimeString(
      isArabic ? 'ar-EG' : 'en-US'
    );

    setCustomerOrders((prev) =>
      prev.map((cOrd) => {
        if (cOrd.orderId !== orderId) return cOrd;
        const updatedSteps = cOrd.steps.map((st) => {
          if (stage === 'approved_with_merchant' || stage === 'heading_to_merchant') {
            return st.key === 'merchant_prep'
              ? { ...st, completed: true, timestamp: nowTimeStr }
              : st;
          }
          if (stage === 'picked_up_from_merchant' || stage === 'on_the_way') {
            return st.key === 'merchant_prep' || st.key === 'courier_pickup'
              ? { ...st, completed: true, timestamp: st.timestamp || nowTimeStr }
              : st;
          }
          if (
            stage === 'delivered_to_customer' ||
            stage === 'cash_collected' ||
            stage === 'settled_to_management_net_fee'
          ) {
            return { ...st, completed: true, timestamp: st.timestamp || nowTimeStr };
          }
          return st;
        });

        return {
          ...cOrd,
          status: mappedStatus,
          steps: updatedSteps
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
    if (
      activeRoleWorkspace === 'merchant' &&
      draft.approvalStatus === 'approved_by_management_and_admin'
    ) {
      setPanelFeedback(
        isArabic
          ? 'لا يمكن تعديل منتج معتمد للنشر. تواصل مع الإدارة لطلب التعديل.'
          : 'Approved products cannot be edited by merchants. Contact management.'
      );
      return;
    }

    setEditingDraftId(draft.id);
    setNewProdName(draft.name);
    setNewProdPrice(draft.price);
    setNewProdWeightOrVolume(draft.weightOrVolume || '');
    setNewProdDetails(draft.details);
    setNewProdStock(draft.stockCount);
    setNewProdCategory(normalizeMergedCategory(draft.category));
    setNewProdSubcategory(draft.subcategory);
    setSelectedCatalogProductId(draft.catalogProductId || '');
    setNewProdImage(draft.imageUrl);
  };

  const handleSaveMerchantProductDraft = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProdName.trim()) return;
    const numericPrice = Number(newProdPrice) || 0;
    const normalizedCat = normalizeMergedCategory(newProdCategory);
    
    if (
      editingDraftId &&
      activeRoleWorkspace === 'merchant' &&
      merchantDrafts.some(
        (draft) =>
          draft.id === editingDraftId &&
          draft.approvalStatus === 'approved_by_management_and_admin'
      )
    ) {
      setEditingDraftId(null);
      setPanelFeedback(
        isArabic
          ? 'لا يمكن تعديل منتج معتمد للنشر. تواصل مع الإدارة لطلب التعديل.'
          : 'Approved products cannot be edited by merchants. Contact management.'
      );
      return;
    }

    if (editingDraftId) {
      setMerchantDrafts((prev) =>
        prev.map((d) =>
          d.id === editingDraftId
            ? {
                ...d,
                catalogProductId: selectedCatalogProductId || undefined,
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
        merchantId:
          activeRoleWorkspace === 'merchant'
            ? sessionOnlyGet('tavila-merchant-session') || undefined
            : undefined,
        catalogProductId: selectedCatalogProductId || undefined,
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
          price: numericPrice > 0 ? numericPrice : null,
          category: normalizedCat,
          subcategory: created.subcategory || 'عام',
          image: resolveSafeImage(created.imageUrl, PRODUCT_IMAGE_PLACEHOLDER),
          brand: 'تافيلا',
          variant: created.details,
          packSize: created.weightOrVolume || 'متوفر',
          availability:
            numericPrice > 0
              ? Number(created.stockCount) > 0
                ? 'available'
                : 'out_of_stock'
              : 'price_pending'
        };
        setCustomCatalogProducts((prev) => [directProduct, ...prev]);
        setCatalogRecords(
          upsertCatalogProduct(directProduct as unknown as CatalogRecord)
        );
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
    setSelectedCatalogProductId('');    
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
    const targetDraft = merchantDrafts.find(
      (draft) => draft.id === draftId
    );

    if (
      activeRoleWorkspace === 'merchant' &&
      targetDraft?.approvalStatus === 'approved_by_management_and_admin'
    ) {
      setPanelFeedback(
        isArabic
          ? 'لا يمكن حذف منتج معتمد للنشر. تواصل مع الإدارة.'
          : 'Approved products cannot be deleted by merchants. Contact management.'
      );
      return;
    }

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
              setSelectedCatalogProductId('');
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
          <select
  className="tavila-input"
  value={selectedCatalogProductId}
  onChange={(e) => {
    const selectedId = e.target.value;
    setSelectedCatalogProductId(selectedId);

    const selectedProduct = catalogProducts.find(
      (product) => product.id === selectedId
    );

    if (selectedProduct) {
      setNewProdName(selectedProduct.name);
      setNewProdCategory(normalizeMergedCategory(selectedProduct.category));
      setNewProdSubcategory(selectedProduct.subcategory);
      setNewProdWeightOrVolume(selectedProduct.packSize || '');
      setNewProdDetails(selectedProduct.variant || '');
      setNewProdImage(selectedProduct.imageUrl || '');
    }
  }}
>
  <option value="">
    {isArabic ? 'اختر المنتج من كتالوج TAVILA' : 'Select a TAVILA catalog product'}
  </option>
  {catalogProducts.map((product) => (
    <option key={product.id} value={product.id}>
      {product.name} - {product.packSize || ''}
    </option>
  ))}
</select>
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

          {(newProdName.trim() || newProdImage) && (
            <div
              style={{
                border: '1px solid #f1e5dc',
                borderRadius: 14,
                padding: 10,
                background: '#fffdfb',
                display: 'grid',
                gap: 8
              }}
            >
              <div className="mgr-label">
                {isArabic
                  ? 'معاينة على الموبايل — زي ما هتظهر في المتجر'
                  : 'Phone preview — as it appears in the store'}
              </div>
              <div
                className="tavila-product-square"
                style={{ flex: '0 0 204px', width: 204, cursor: 'default' }}
              >
                <div className="tavila-product-square-column">
                  <img
                    className="tavila-product-top-img"
                    src={newProdImage || PRODUCT_IMAGE_PLACEHOLDER}
                    alt=""
                  />
                  <h3 className="tavila-product-item-title">
                    {newProdName.trim() ||
                      (isArabic ? 'اسم المنتج' : 'Product name')}
                  </h3>
                  {newProdWeightOrVolume && (
                    <p className="tavila-product-bold-details">
                      {newProdWeightOrVolume}
                    </p>
                  )}
                  <strong className="tavila-product-price">
                    {newProdPrice ? `${newProdPrice} ج.م` : '—'}
                  </strong>
                  {newProdStock && (
                    <span style={{ fontSize: 10, color: '#777' }}>
                      {isArabic ? 'متوفر' : 'In stock'}: {newProdStock}
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}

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
            
              {(
                activeRoleWorkspace !== 'merchant' ||
                draft.approvalStatus !== 'approved_by_management_and_admin'
              ) && (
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
              )}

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

  const handleCompleteOrderSubmission = async (checkoutPayload?: {
    customerName?: string;
    customerPhone?: string;
    customerAddress?: string;
        phone?: string;
    address?: string;
    paymentMethod?: string;
    deliveryFee?: number;
    deliveryAreaId?: string;
    deliveryAreaName?: string;
    simulateFailure?: boolean;
    failureReason?: string;
    location?: {
  address: string;
  latitude: number | null;
  longitude: number | null;
  method: 'gps' | 'manual';
} | null;
  }) => {
    const orderId = `TVL-${Date.now().toString().slice(-6)}`;
    const nowFormatted = new Date().toLocaleString(
      isArabic ? 'ar-EG' : 'en-US'
    );

    const orderItems = purchasableCartItems.map((item) => {
      const commissionRate = getPlatformCommissionRate(item.category);
      const lineValue =
        typeof item.price === 'number'
          ? item.price * (cart[item.id] || 1)
          : 0;
      const commissionAmount = Number(
        ((lineValue * commissionRate) / 100).toFixed(2)
      );

      return {
        id: item.id,
        name: item.name,
        price: item.price,
        quantity: cart[item.id] || 1,
        category: item.category,
        commissionRate,
        commissionAmount
      };
    });

    const subtotal = orderItems.reduce(
      (sum, item) =>
        sum +
        (typeof item.price === 'number'
          ? item.price * item.quantity
          : 0),
      0
    );

    const commissionTotal = Number(
      orderItems
        .reduce((sum, item) => sum + item.commissionAmount, 0)
        .toFixed(2)
    );

    // الرسوم بتيجي من صفحة الطلب (منطقة التوصيل). مفيش رقم افتراضي بيتحسب
    // من غير ما حد يحدده.
    const deliveryFee =
      typeof checkoutPayload?.deliveryFee === 'number' &&
      Number.isFinite(checkoutPayload.deliveryFee) &&
      checkoutPayload.deliveryFee >= 0
        ? checkoutPayload.deliveryFee
        : null;
    const total = subtotal + commissionTotal + (deliveryFee ?? 0);
    const isFailed =
      Boolean(checkoutPayload?.simulateFailure) || orderItems.length === 0;

    const resolvedCustomerName =
      checkoutPayload?.customerName?.trim() ||
      customerSub.name ||
      (isArabic ? 'عميل TAVILA' : 'TAVILA Customer');
    const resolvedPhone =
            checkoutPayload?.phone?.trim() ||
      checkoutPayload?.customerPhone?.trim() ||
      customerSub.phone ||
      '';
    const resolvedAddress =
            checkoutPayload?.address?.trim() ||
      checkoutPayload?.customerAddress?.trim() ||
      customerSub.address ||
      (isArabic ? liveGeoLocation.fullLabelAr : liveGeoLocation.fullLabelEn);

    const createdAtMs = Date.now();
    // اللي العميل شايفه في الفاتورة، ونفس الاختيار هو اللي بيتسجل في القاعدة.
    const chosenPaymentChoice =
      paymentMethodChoices.find((pm) => pm.id === selectedPaymentMethod) ||
      paymentMethodChoices[0];

    const newOrder: CustomerOrderRecord = {
      orderId,
      createdAt: nowFormatted,
      createdAtMs,
      items: orderItems,
      subtotal,
      commissionTotal,
      // الرسوم هنا رقم مؤكد: الطلب مش بيتسجل من غير رسوم متحددة.
      deliveryFee: deliveryFee as number,
      total,
      paymentMethod: isArabic ? chosenPaymentChoice.ar : chosenPaymentChoice.en,
      customerName: resolvedCustomerName,
      customerPhone: resolvedPhone,
      deliveryAddress: resolvedAddress,
      deliveryAreaId: checkoutPayload?.deliveryAreaId || '',
      deliveryAreaName: checkoutPayload?.deliveryAreaName || '',
      geoLocationText:
        checkoutPayload?.location?.address?.trim() ||
        (isArabic
          ? liveGeoLocation.fullLabelAr
          : liveGeoLocation.fullLabelEn),
      customerLatitude: checkoutPayload?.location?.latitude ?? null,
      customerLongitude: checkoutPayload?.location?.longitude ?? null,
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

    // الطلب بيتسجل على السيرفر قبل ما يظهر في الواجهة كطلب مؤكد.
    let serverOrderId: string | undefined;
    let customerToken: string | undefined;
    let serverStatus: 'saved' | 'failed' | undefined;
    let serverError: string | undefined;

    if (!isFailed && deliveryFee === null) {
      serverStatus = 'failed';
      serverError = 'fee_unresolved';
    } else if (!isFailed) {
      const governorateId = await resolveOrderGovernorateId(
        checkoutPayload?.location?.address || liveGeoLocation.city
      );
      if (!governorateId) {
        serverStatus = 'failed';
        serverError = 'governorate_unresolved';
      } else {
        const submitted = await submitOrder({
          customerName: resolvedCustomerName,
          customerPhone: resolvedPhone,
          deliveryAddress: resolvedAddress,
          governorateId,
          deliveryArea: checkoutPayload?.deliveryAreaName ?? null,
          deliveryFee: deliveryFee as number,
          // الخريطة الصريحة في services/orders.ts بتحوّل المعرّف لطريقة القاعدة.
          paymentMethod: selectedPaymentMethod,
          latitude: checkoutPayload?.location?.latitude ?? null,
          longitude: checkoutPayload?.location?.longitude ?? null,
          items: orderItems.map((item) => ({
            product_name: item.name,
            unit_price: typeof item.price === 'number' ? item.price : 0,
            quantity: item.quantity
          }))
        });
        if (submitted.ok) {
          serverStatus = 'saved';
          serverOrderId = submitted.orderId;
          customerToken = submitted.token;
        } else {
          serverStatus = 'failed';
          serverError = submitted.reason;
        }
      }
    }

    // الطلب ما بيتأكدش غير لما يتسجل على السيرفر فعلاً. لو الحفظ فشل: مفيش
    // رقم طلب، مفيش رسالة استلام، والسلة بتفضل زي ما هي عشان يقدر يجرّب تاني.
    if (isFailed || serverStatus !== 'saved') {
      return {
        ok: false as const,
        message: isFailed
          ? 'الطلب ما اتحفظش، فمش متسجل. سلة الطلب زي ما هي، جرّب تاني.'
          : serverError === 'governorate_unresolved'
            ? 'مش قادرين نحدد المحافظة من العنوان، فمش ممكن نسجل الطلب. راجع العنوان وجرّب تاني.'
              : isUncoveredAreaError(serverError)
              ? 'مفيش توصيل للمنطقة دي. اختار منطقة تانية أو كلّمنا.'
            : serverError === 'delivery_area_unresolved'
              ? 'منطقة التوصيل دي مش متسجلة عندنا، فمش ممكن نسعّر الطلب. اختار منطقة تانية أو كلّمنا.'
            : serverError === 'fee_unresolved'
                ? 'منطقة التوصيل دي لسه من غير رسوم متحددة، فمش ممكن نسعّر الطلب. اختار منطقة تانية أو كلّمنا.'
            : 'الطلب ما وصلش للسيرفر، فمش متسجل. سلة الطلب زي ما هي، وجرّب تاني بعد شوية.'
      };
    }

    const finalOrder: CustomerOrderRecord = {
      ...newOrder,
      serverOrderId,
      customerToken,
      serverStatus,
      serverError
    };

    setCustomerOrders((prev) => [finalOrder, ...prev]);

    // شراء فعلي: أقوى إشارة اهتمام، بتتحسب لكل قسم في الطلب.
    const orderedCategories = new Set(
      (finalOrder.items || [])
        .map((item) =>
          normalizeMergedCategory(
            item.category ||
              products.find((product) => product.id === item.id)?.category ||
              ''
          )
        )
        .filter(Boolean)
    );
    orderedCategories.forEach((category) => {
      setInterestEvents(recordInterest({ kind: 'order', category }));
    });

    if (!isFailed) {
      const deliveryRecord: DeliveryOrderRecord = {
        id: orderId,
        customerName: resolvedCustomerName,
        customerPhone: resolvedPhone,
        customerAddress: resolvedAddress,
        customerLatitude: checkoutPayload?.location?.latitude ?? null,
        customerLongitude: checkoutPayload?.location?.longitude ?? null,
        merchantName: 'شركاء TAVILA',
        merchantLocation: liveGeoLocation.city || 'بورسعيد',
        courierName: 'قيد التعيين التلقائي',
        deliveryCompanyName: 'TAVILA Express',
        itemSummary: orderItems
          .map((i) => `${i.name} × ${i.quantity}`)
          .join(' | '),
        dateTime: nowFormatted,
        amount: total,
        // مستحيل نوصل هنا والرسوم null: البوابة فوق بترجع قبل كده.
        deliveryFee: deliveryFee as number,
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
        notes: `${orderItems.length} items — Total ${total}`
      });

      setCart({});
      safeStorageRemove('tavila-cart');
    }

    setActiveOrderInvoice(finalOrder);
    setShowOrderSuccessModal(Boolean(customerSub.isVerified) && serverStatus === 'saved');
    navigateToPath('/');
    return { ok: true as const, orderId: serverOrderId || orderId };
  };


  // ورقة نقل يدوي لكتالوج واتساب: مسار مستقل، من غير هيدر المتجر ولا سلة.
  if (currentPath === '/whatsapp-sheet') {
    return (
      <React.Suspense fallback={null}>
        <WhatsAppSheet />
      </React.Suspense>
    );
  }

  if (currentPath === '/city' || currentPath.startsWith('/city/')) {
    return (
      <div className="app tavila-app" dir={direction} lang={language}>
        <React.Suspense fallback={null}>
          <CityRouter
            path={currentPath}
            onNavigate={navigateToPath}
            onBackToStore={() => navigateToPath('/')}
          />
        </React.Suspense>
      </div>
    );
  }

  // شاشة كود المدير العام انتقلت لمكان المدير. اللينك القديم بيتحوّل عليها
  // عشان أي حد عنده اللينك القديم ما يتلخبطش.
  // مسار المدير العام منفصل عن بوابة الإدارة: صفحته وصفحة كوده في مكانه.
  const isManagerRoute =
    currentPath === '/enter/manager' || currentPath.startsWith('/enter/manager/');

  // كل شاشة في صفحة المدير ليها مسارها، عشان الريفريش يرجع لنفس الشاشة
  // واللينك يفتح الشاشة نفسها.
  const managerScreenFromPath = currentPath.startsWith('/enter/manager/')
    ? currentPath.split('/')[3] || ''
    : '';
  const MANAGER_SCREENS = [
    'change_code',
    'commission',
    'ads',
    'links',
    'storefront_studio',
    'call_center_admin',
    'products_manager',
    'subscribers',
    'orders',
    'delivered',
    'returned',
    'accounts',
    'ledger',
    'pnl',
    'activity',
    'whatsapp_api',
    'domain_check',
    'pricing_center'
  ] as const;

  // قايمة الشاشات: الاسم اللي بيتعرض لكل شاشة، والترتيب اللي بيتفتح بيه
  const MANAGER_SCREEN_LIST: {
    key: (typeof MANAGER_SCREENS)[number];
    ar: string;
    en: string;
  }[] = [
    { key: 'storefront_studio', ar: 'إدارة الواجهة الرئيسية', en: 'Homepage Management' },
    { key: 'products_manager', ar: 'إضافة/تعديل منتج', en: 'Add/Edit Product' },
    { key: 'orders', ar: 'الطلبات', en: 'Orders' },
    { key: 'delivered', ar: 'تم التسليم', en: 'Delivered' },
    { key: 'returned', ar: 'المرتجع', en: 'Returned' },
    { key: 'call_center_admin', ar: 'كول سنتر', en: 'Call Center' },
    { key: 'subscribers', ar: 'المشتركين', en: 'Subscribers' },
    { key: 'accounts', ar: 'الحسابات والأمان', en: 'Accounts & Security' },
    { key: 'ledger', ar: 'كشف حساب', en: 'Ledger' },
    { key: 'pnl', ar: 'الأرباح والخسائر', en: 'P&L' },
    { key: 'links', ar: 'روابط الإسناد', en: 'Access Links' },
    { key: 'ads', ar: 'إعلانات الواجهة', en: 'Storefront Ads' },
    { key: 'commission', ar: 'نسبة عمولة المنصة', en: 'Platform Commission' },
    { key: 'change_code', ar: 'تغيير كود المدير', en: 'Change GM Code' },
    { key: 'activity', ar: 'آخر الحركة والإشعارات', en: 'Activity & Notifications' },
    { key: 'whatsapp_api', ar: 'ربط واتساب API', en: 'WhatsApp API' },
    { key: 'domain_check', ar: 'الدومين والـDNS', en: 'Domain & DNS' },
    { key: 'pricing_center', ar: 'العمولات والتسعير', en: 'Commissions & Pricing' }
  ];

  // الشاشة اللي بتتعرض جاية من المسار نفسه مش من حالة داخلية، عشان مستحيل
  // الصفحة تفضل على شاشة قديمة وهي واقفة على مسار تاني.
  const activeTab = (
    isManagerRoute ? managerScreenFromPath || 'home' : superAdminTab
  ) as typeof superAdminTab;

  const MANAGER_SCREEN_GROUPS: {
    title: string;
    titleEn: string;
    keys: (typeof MANAGER_SCREENS)[number][];
  }[] = [
    {
      title: 'الإشعارات',
      titleEn: 'Notifications',
      keys: ['activity', 'whatsapp_api']
    },
    {
      title: 'الموقع والنشر',
      titleEn: 'Site & Publishing',
      keys: ['domain_check']
    },
    {
      title: 'العمولات والتسعير',
      titleEn: 'Commissions & Pricing',
      keys: ['pricing_center']
    },
    {
      title: 'الطلبات والتوصيل',
      titleEn: 'Orders & delivery',
      keys: ['orders', 'delivered', 'returned']
    },
    {
      title: 'الكتالوج والواجهة',
      titleEn: 'Catalogue & storefront',
      keys: ['storefront_studio', 'products_manager', 'ads']
    },
    {
      title: 'الحسابات والتقارير',
      titleEn: 'Accounts & reports',
      keys: ['ledger', 'pnl', 'accounts']
    },
    {
      title: 'الفريق والصلاحيات',
      titleEn: 'Team & permissions',
      keys: ['links', 'subscribers', 'call_center_admin', 'commission', 'change_code']
    }
  ];

  const managerScreenCount = (key: string) => {
    if (key === 'orders') return deliveryOrders.length;
    if (key === 'delivered') return deliveredOrders.length;
    if (key === 'returned') return returnedOrders.length;
    if (key === 'subscribers') {
      return (
        (customerSub.name ? 1 : 0) + partnerRecords.length + callCenterPartners.length
      );
    }
    return 0;
  };

  useEffect(() => {
    if (!isManagerRoute) return;
    const screen = MANAGER_SCREENS.find((x) => x === managerScreenFromPath);
    if (screen) {
      if (screen !== superAdminTab) setSuperAdminTab(screen);
    } else if (activeTab !== 'home') {
      // صفحة المدير من غير شاشة في المسار = قايمة الشاشات بس
      setSuperAdminTab('home');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isManagerRoute, managerScreenFromPath]);

  // صفحة المدير معزولة: مانيفست لوحدها عشان تتحط أيقونة على الهاتف وتفتح
  // standalone، ومنع الفهرسة، ومفيش أي لينك ليها من المتجر.
  useEffect(() => {
    const head = document.head;
    const manifestLink = head.querySelector('link[rel="manifest"]');
    const previousManifest = manifestLink?.getAttribute('href') || '/manifest.webmanifest';
    const previousTitle = document.title;
    let robots = head.querySelector('meta[name="robots"]');
    const hadRobots = Boolean(robots);
    const previousRobots = robots?.getAttribute('content') || '';

    if (isManagerRoute) {
      if (manifestLink) manifestLink.setAttribute('href', '/manifest-manager.webmanifest');
      if (!robots) {
        robots = document.createElement('meta');
        robots.setAttribute('name', 'robots');
        head.appendChild(robots);
      }
      robots.setAttribute('content', 'noindex, nofollow, noarchive');
      document.title = 'تافيلا — المدير العام';
    } else {
      if (manifestLink) manifestLink.setAttribute('href', previousManifest);
      if (robots && hadRobots) robots.setAttribute('content', previousRobots);
      else if (robots && !hadRobots) robots.remove();
      document.title = previousTitle;
    }
  }, [isManagerRoute]);

  useEffect(() => {
    if (!isManagerRoute) return;
    // جلسة المدير بتتحقق من السيرفر: وجود مفتاح في sessionStorage مش دليل.
    // لو السيرفر رفض، المفتاح بيتشال والشاشة بترجع لتسجيل الدخول.
    let token: string | null = null;
    try {
      token = sessionStorage.getItem('tavila-manager-token');
    } catch {
      token = null;
    }
    if (token) {
      void (async () => {
        try {
          const client = await getSupabaseClient();
          const { data } = await client.functions.invoke('gm-unlock', {
            body: { action: 'verify_manager', token },
            // الدالة بترفض أي نداء من غير توكن في الهيدر، والعميل هنا ممكن
            // يبقى من غير جلسة، فبنبعت مفتاح الـanon صريح.
            headers: {
              Authorization: `Bearer ${supabaseAnonKey}`,
              apikey: supabaseAnonKey
            }
          });
          if (data && data.ok) {
            setSuperAdminUnlocked(true);
            setOwnerVerified(true);
            markOwnerTabSessionVerified('super_admin');
            if (data.fullName) setOwnerDisplayName(String(data.fullName));
          } else {
            try {
              sessionStorage.removeItem('tavila-manager-token');
            } catch {
              /* التخزين مقفول */
            }
            setSuperAdminUnlocked(false);
          }
        } catch {
          setSuperAdminUnlocked(false);
        }
      })();
    }
    dismissSessionSplash();
    setAuthenticatedMemberRole('super_admin');
    setActiveRoleWorkspace('super_admin');
    // مرة واحدة عند فتح مسار المدير
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isManagerRoute]);

  // صفحة كل المحلات: /shops — بحث وفلتر بالمنطقة والفئة.
  if (currentPath === '/shops') {
    return (
      <div className="app tavila-app" dir={direction} lang={language}>
        <React.Suspense fallback={null}>
          <LazyShopsPage onOpenShop={(id) => navigateToPath(`/shop/${encodeURIComponent(id)}`)} />
        </React.Suspense>
      </div>
    );
  }

  // صفحة المحل: /shop/<id> — بيانات المحل ومنتجاته (أو «المنتجات قادمة»).
  const shopPageMatch = currentPath.match(/^\/shop\/(.+)$/);
  if (shopPageMatch) {
    return (
      <div className="app tavila-app" dir={direction} lang={language}>
        <React.Suspense fallback={null}>
          <LazyShopPage
            shopId={decodeURIComponent(shopPageMatch[1])}
            onBack={() => navigateToPath('/')}
          />
        </React.Suspense>
      </div>
    );
  }

  // لينك المنتج المباشر /p/<id> بيفتح نفس صفحة المنتج من غير تنقّل
  const productPageMatch = currentPath.match(/^\/(?:p|product)\/(.+)$/);
  if (productPageMatch) {
    // منتج من الداتابيز (مش في الكتالوج الثابت): بيتقرأ من catalog_products + store_offers
    const dbCandidateId = decodeURIComponent(productPageMatch[1]);
    const inStatic = products.some((item) => item.id === dbCandidateId);
    if (!inStatic) {
      return (
        <div className="app tavila-app" dir={direction} lang={language}>
          <React.Suspense fallback={null}>
            <LazyDbProductPage productId={dbCandidateId} onBack={() => navigateToPath('/')} />
          </React.Suspense>
        </div>
      );
    }
  }
  if (productPageMatch) {
    // إعلان التسويق اللي بيتحط مكان قسم فاضي في صفحة المنتج
    const pagePromoAd =
      liveAds.find((ad) => ad.image_url && ad.slot !== 'partner_cta') || null;
    const requestedProductId = decodeURIComponent(productPageMatch[1]);
    const pageProduct =
      products.find((item) => item.id === requestedProductId) || null;
    // دكان المنتج: بندور عليه في دكاكين السوق الكبير عشان نعرضه فوق السعر
    const pageStall = pageProduct
      ? buildSouqStalls(products).find((stall) =>
          stall.items.some((entry) => entry.id === pageProduct.id)
        ) || null
      : null;
    // The product page must show the same price the card and the cart use.
    const pageProductDeal = pageProduct
      ? offerForProduct(
          {
            id: pageProduct.id,
            category: pageProduct.category,
            merchantId: pageProduct.merchantId ?? null,
            price: pageProduct.price,
            sectionId: pageProduct.sectionId ?? null
          },
          offerRecords
        )
      : null;

    return (
      <div className="app tavila-app" dir={direction} lang={language}>
        {pageProduct ? (
          <React.Suspense fallback={null}>
          <LazyProductPage
            product={pageProduct}
            similar={buildSimilarProducts(products, pageProduct)}
            pairings={buildPairingProducts(products, pageProduct)}
            variety={buildSouqVariety(products, pageProduct.id)}
            stallName={pageStall ? pageStall.name : null}
            onOpenStall={() =>
              pageStall ? navigateToPath(`/souq/${encodeURIComponent(pageStall.id)}`) : undefined
            }
            promo={
              pagePromoAd
                ? {
                    title:
                      pagePromoAd.title ||
                      (isArabic ? 'عرض من تافيلا' : 'TAVILA offer'),
                    subtitle: pagePromoAd.subtitle,
                    imageUrl: pagePromoAd.image_url,
                    ctaLabel: isArabic ? 'شوف العرض' : 'See the offer',
                    onOpen: () => openAdTarget(pagePromoAd)
                  }
                : null
            }
            language={language}
            placeholderImage={PRODUCT_IMAGE_PLACEHOLDER}
            quantityInCart={cart[pageProduct.id] || 0}
            deal={
              pageProductDeal
                ? {
                    label: pageProductDeal.offer.label,
                    finalPrice: pageProductDeal.finalPrice
                  }
                : null
            }
            cartCount={cartCount}
            onOpenCart={() => {
              navigateToPath('/');
              setShowCart(true);
            }}
            onChangeQuantity={changeQuantity}
            onBack={() => {
              navigateToPath(productReturnPath.current);
              const restoreTo = productListScroll.current;
              productListScroll.current = null;
              if (restoreTo !== null) {
                window.setTimeout(() => window.scrollTo(0, restoreTo), 0);
              }
            }}
            onAdd={addToCartQuick}
            onOpen={openProductPage}
          />
          </React.Suspense>
        ) : (
          <div style={{ padding: '48px 18px', textAlign: 'center' }}>
            <h2 style={{ color: '#14532d', fontSize: 18, margin: '0 0 6px' }}>
              {isArabic ? 'المنتج غير موجود' : 'Product not found'}
            </h2>
            <p style={{ color: '#78716c', fontSize: 13, margin: 0 }}>
              {isArabic
                ? 'الرابط قد يكون قديم أو المنتج اتشال من الكتالوج.'
                : 'The link may be old or the product was removed from the catalog.'}
            </p>
            <button
              type="button"
              className="tavila-primary"
              style={{ marginTop: 16 }}
              onClick={() => navigateToPath('/products')}
            >
              {isArabic ? 'رجوع للمنتجات' : 'Back to products'}
            </button>
          </div>
        )}
        {renderCartBar()}
        {cartToast && (
          <CartToast
            key={cartToast.seq}
            toast={cartToast}
            onDismiss={dismissCartToast}
            onAction={() => {
              dismissCartToast();
              navigateToPath('/');
              setShowCart(true);
            }}
          />
        )}
      </div>
    );
  }

  const legalSlug = LEGAL_LINKS.find(
    (link) => currentPath === `/${link.slug}`
  )?.slug;
  if (legalSlug) {
    return (
      <div className="app tavila-app" dir={direction} lang={language}>
        <LegalPage
          slug={legalSlug as LegalSlug}
          isArabic={isArabic}
          onBack={() => navigateToPath('/')}
          onOpen={(next) => navigateToPath(`/${next}`)}
          supportPhone={parsedCustomerServicePhone.e164 || ''}
          whatsappHref={
            parsedWhatsappSupport.isValid
              ? `https://wa.me/${parsedWhatsappSupport.e164.replace('+', '')}?text=${encodeURIComponent(
                  translate(language, 'whatsappDefaultGreeting')
                )}`
              : ''
          }
        />
      </div>
    );
  }

  if (currentPath === '/souq' || currentPath.startsWith('/souq/')) {
    const stallParam = currentPath.startsWith('/souq/')
      ? decodeURIComponent(currentPath.slice('/souq/'.length))
      : null;
    return (
      <div className="app tavila-app" dir={direction} lang={language}>
        <style>{APP_STYLESHEET}</style>
        <SouqPage
          stalls={souqStalls}
          categories={souqCategories.map(({ name, count, fromPrice, image }) => ({ name, count, fromPrice, image }))}
          onOpenCategory={(name) => {
            const match = souqCategories.find((category) => category.name === name);
            navigateToPath('/');
            if (match) {
              openCategory(match.rawName);
            }
          }}
          activeStallId={stallParam}
          cartCount={cartCount}
          renderProduct={(item) => (
            <ProductCardDetails
              item={item}
              language={language}
              onAdd={addToCartQuick}
              onDetails={openProductDetails}
              onOpenPage={openProductPage}
              quantityInCart={cart[item.id] || 0}
              onDecrease={decreaseCartQuantity}
              deal={null}
              compactShare
            />
          )}
          onOpenStall={(stallId) => navigateToPath(`/souq/${encodeURIComponent(stallId)}`)}
          onBack={() => {
            if (stallParam) navigateToPath('/souq');
            else navigateToPath('/');
          }}
          onOpenCart={() => {
            navigateToPath('/');
            setShowCart(true);
          }}
        />
      </div>
    );
  }

  if (currentPath === '/enter/link') {
    const linkToken =
      typeof window === 'undefined'
        ? ''
        : new URLSearchParams(window.location.search).get('t') || '';
    return (
      <div className="app tavila-app" dir={direction} lang={language}>
        <React.Suspense fallback={null}>
          <LinkRedeem token={linkToken} />
        </React.Suspense>
      </div>
    );
  }

  if (currentPath === '/enter/manager/code') {
    return (
      <div className="app tavila-app" dir={direction} lang={language}>
        <React.Suspense fallback={null}>
          <GmSetup onBack={() => navigateToPath('/enter/manager')} />
        </React.Suspense>
      </div>
    );
  }

  if (currentPath === '/enter/admin/gm-setup') {
    return (
      <div className="app tavila-app" dir={direction} lang={language}>
        <React.Suspense fallback={null}>
          <GmSetup onBack={() => navigateToPath('/enter/manager')} />
        </React.Suspense>
      </div>
    );
  }

  if (
    (currentPath === '/enter' || currentPath.startsWith('/enter/')) &&
    !isManagerRoute
  ) {
    return (
      <div className="app tavila-app" dir={direction} lang={language}>
        <React.Suspense fallback={null}>
          <RolePortal
            path={currentPath}
            onNavigate={navigateToPath}
            onBackToStore={() => navigateToPath('/')}
          />
        </React.Suspense>
      </div>
    );
  }

  // /staff القديم يفتح بوابة الإدارة الجديدة بنفس الحساب والصلاحيات.
  if (currentPath === '/staff') {
    return (
      <div className="app tavila-app" dir={direction} lang={language}>
        <React.Suspense fallback={null}>
          <RolePortal
            path="/enter/admin"
            onNavigate={navigateToPath}
            onBackToStore={() => navigateToPath('/')}
          />
        </React.Suspense>
      </div>
    );
  }

  // مفيش دخول للشركاء من الموقع. طلب الشراكة بيتعرض على الإدارة، والدخول
  // بعد كده بكود ولينك على واتساب بس.
  if (currentPath === '/partner/login') {
    return (
      <div
        className="app tavila-app"
        dir={direction}
        lang={language}
        style={{ padding: '28px 18px', display: 'grid', gap: 12, justifyItems: 'center' }}
      >
        <strong style={{ color: '#14532d', fontSize: 16 }}>
          {isArabic ? 'دخول الشركاء بقى بكود ولينك' : 'Partner access is by code and link'}
        </strong>
        <p style={{ margin: 0, fontSize: 13, color: '#777', textAlign: 'center', lineHeight: 1.8 }}>
          {isArabic
            ? 'مفيش تسجيل دخول للشركاء من هنا. ابعت طلب اشتراك، ولما يتقبل بيوصلك كود ولينك خاصين بك على واتساب.'
            : 'There is no partner login here. Send a subscription request; once accepted, your own code and link arrive on WhatsApp.'}
        </p>
        <button
          type="button"
          className="tavila-primary"
          onClick={() => navigateToPath('/')}
        >
          {isArabic ? 'ارجع للمتجر' : 'Back to the store'}
        </button>
      </div>
    );
  }

  if (currentPath === '/points') {
    return (
      <div className="app tavila-app" dir={direction} lang={language}>
        <PointsPage
          language={language}
          onBack={() => navigateToPath('/')}
        />
      </div>
    );
  }

  if (currentPath === '/checkout') {
    return (
      <div className="app tavila-app" dir={direction} lang={language}>
        <React.Suspense fallback={null}>
        <LazyCheckout
           items={purchasableCartItems.map((item) => ({
            id: item.id,
            name: item.name,
            price: offerPriceFor(item) ?? item.price,
            quantity: cart[item.id],
            category: item.category,
            commissionRate: getPlatformCommissionRate(item.category)
          }))}
          onBackToCart={() => {
            navigateToPath('/');
            setShowCart(true);
          }}
          onSubmitOrder={(details?: any) => handleCompleteOrderSubmission(details)}
        />
        </React.Suspense>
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

  // كارت حملة بيوعد بقسم فيه أقل من عشرة منتجات ظاهرة ما بيتعرضش، وبيرجع لوحده
  // لما الكتالوج يتعبّى.
  const activeCampaigns = campaigns.filter(
    (c) =>
      c.active &&
      (visibleCountByCategory.get(normalizeMergedCategory(c.targetCategory)) ||
        0) >= 10
  );

  // شريط إعلاني مصمّم في الصفحة (مش صورة) عشان العربي يطلع نضيف وحدّ.
  // نفس الكارت بيستخدم في شبكة المنتجات وفي فتحة البانر في الرئيسية (home).
  const renderInlineAdCard = (key: string, home = false) => (
    <button
      key={key}
      type="button"
      className="tavila-inline-ad"
      onClick={() => {
        // الكارت ده بيفتح صفحة العروض على طول: المنتجات اللي عليها خصم حقيقي.
        // مفيش أي رجوع لصف حملات ممكن ما يكونش موجود.
        setSavingsOnly(true);
        navigateToPath('/products');
      }}
      aria-label={
        isArabic
          ? 'إعلان - اضغط ووفّر مع تافيلا، شوف العروض'
          : 'Advertisement - tap to save with TAVILA, see the offers'
      }
      style={{
        gridColumn: home ? undefined : '1 / -1',
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        width: '100%',
        minHeight: home ? 96 : 110,
        padding: '10px 12px',
        border: '1px solid #fed7aa',
        borderRadius: home ? 14 : 12,
        background:
          'linear-gradient(90deg, #fffaf5 0%, #fff0e5 55%, #ffe2ca 100%)',
        cursor: 'pointer',
        textAlign: 'start',
        overflow: 'hidden',
        fontFamily: 'inherit'
      }}
    >
      <span
        style={{
          position: 'absolute',
          top: 6,
          left: 8,
          fontSize: 9.5,
          fontWeight: 700,
          color: '#8a6a4f',
          background: '#fffdf9',
          border: '1px solid #f3dcc6',
          borderRadius: 6,
          padding: '1px 6px'
        }}
      >
        {translate(language, 'adLabel')}
      </span>
      <img
        src="/tavila-logo-transparent.png"
        alt="TAVILA"
        loading="lazy"
        style={{
          width: home ? 116 : 132,
          height: 'auto',
          flex: '0 0 auto'
        }}
      />
      <span
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          gap: 2,
          flex: '1 1 auto',
          minWidth: 0,
          paddingTop: 6
        }}
      >
        <span
          style={{
            fontSize: 13.5,
            fontWeight: 800,
            color: '#14532d',
            lineHeight: 1.3
          }}
        >
          {translate(language, 'adHeadline')}
        </span>
        <span style={{ fontSize: 10.5, color: '#7a6a5c' }}>
          {translate(language, 'adSubline')}
        </span>
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 2,
            marginTop: 3,
            background: '#f97316',
            color: '#fff',
            fontSize: 10.5,
            fontWeight: 700,
            borderRadius: 999,
            padding: '4px 10px'
          }}
        >
          {translate(language, 'adCta')} <ChevronLeft size={11} />
        </span>
      </span>
    </button>
  );

  const renderShowcaseSectionByKey = (
    key?: ShowcaseValueItem['sectionKey'],
    forceVisible = false
  ): React.ReactNode => {
    // في المعاينة بنعرض كل الأقسام حتى المخفي منها، عشان يشوف اللي هيظهر
    // واللي مش هيظهر في نفس الشاشة.
    if (!key || (!forceVisible && !isShowcaseSectionVisible(key))) return null;

    // مميزات الشراء: كل خانة حقيقة في المتجر، والرابعة بتظهر بس لو فيه رقم متظبط.
    if (key === 'trust_bar') {
      // الأربع خانات اتشالت من مكانها: بنحجز نفس المساحة بالظبط (الخانات
      // موجودة ومخفية فالصفحة مش بتتنطط) وبنحط إعلان المكان فوقها.
      const trustAd = adFor('campaigns');
      return (
        <>
          {/* اطلب فني: باب الخدمة فوق أول الطية، بصورة الفني واسم واضح */}
          <button
            type="button"
            className="tavila-service-entry"
            onClick={() => {
              setServiceFeedback('');
              setServiceFeedbackTone('error');
              setBottomPanel('service');
            }}
            aria-label={isArabic ? 'اطلب فني' : 'Request a technician'}
          >
            <img
              src="/banners/shops/tech-200.webp"
              alt=""
              width={200}
              height={200}
              loading="lazy"
              decoding="async"
            />
            <span className="tavila-service-entry-text">
              <strong>{isArabic ? 'اطلب فني' : 'Request a technician'}</strong>
              <span>
                {isArabic
                  ? 'سباك، كهربائي، نجار، تكييف… وحد يكلمك'
                  : 'Plumber, electrician, carpenter, AC…'}
              </span>
            </span>
            <span className="tavila-service-entry-go" aria-hidden="true">
              <ChevronLeft size={16} />
            </span>
          </button>
        <div key="sec-trust-bar" className="tavila-trust-ad-slot has-ad">
          {/* شريط إعلانات الأقسام المتحرك: بياخد نفس المساحة المحجوزة (167px)
              فالصفحة ما بتتنططش، وبيتحرك بس وهو ظاهر على الشاشة. */}
          <CategoryBand
            slides={[
              ...souqStalls.slice(0, 8).map((stall) => ({
                id: stall.id,
                name: stall.name,
                from: stall.fromPrice,
                art: SHOP_RENDERS[stall.icon] ? (
                  <img
                    src={SHOP_RENDERS[stall.icon]}
                    alt=""
                    loading="lazy"
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'contain',
                      display: 'block'
                    }}
                  />
                ) : (
                  <StallFacade
                    icon={stall.icon}
                    photo={pickStallPhoto(stall.items, stall.icon)}
                  />
                ),
                onOpen: () => navigateToPath(`/souq/${encodeURIComponent(stall.id)}`)
              })),
              ...liveAds
                .filter((ad) => ad.slot === 'campaigns')
                .map((ad) => ({
                  id: ad.id,
                  name: ad.title || (isArabic ? 'عرض من تافيلا' : 'TAVILA offer'),
                  from: null,
                  art: null,
                  adImage: ad.image_url,
                  onOpen: () => openAdTarget(ad)
                }))
            ]}
          />
        </div>
        </>
      );
    }

    // سجل تصفح الزائر نفسه: منتجات فتحها في المتصفح ده، من الكتالوج الحقيقي.
    if (key === 'recently_viewed') {
      const recentItems = readRecentlyViewedIds()
        .map((id) => products.find((item) => item.id === id))
        .filter((item): item is StoreProduct => Boolean(item))
        .slice(0, 8)
        .map((item) => ({
          id: item.id,
          name: item.name,
          price: offerPriceFor(item),
          image: item.image
        }));
      if (recentItems.length < 2) return null;
      return (
        <RecentlyViewedRail
          key="sec-recently-viewed"
          language={language}
          items={recentItems}
          onOpen={(id) => openProductPage(id)}
          onAdd={(id) => addToCart(id)}
        />
      );
    }

    if (key === 'share_row') {
      return (
        <ShareRow
          key="sec-share-row"
          language={language}
          url={window.location.origin}
        />
      );
    }

    if (key === 'banner') {
      return (
        <div key="sec-banner" className="tavila-brand-band">
          <picture>
            <source
              media="(max-width: 640px)"
              srcSet={adFor('banner')?.image_url || '/banners/brand-band-phone.png'}
            />
            <img
              src={adFor('banner')?.image_url || '/banners/brand-band-desktop.png'}
              alt={
                isArabic ? 'تافيلا TAVILA' : 'TAVILA'
              }
              width={2400}
              height={391}
              loading="lazy"
              onError={(e) => {
                e.currentTarget.src = HERO_IMAGE;
              }}
            />
          </picture>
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
          <picture>
            <source
              media="(max-width: 640px)"
              srcSet={adFor('partner_cta')?.image_url || '/banners/partners-phone.png'}
            />
            <img
              src={adFor('partner_cta')?.image_url || '/banners/partners-desktop.png'}
              alt={
                isArabic
                  ? 'انضمام الشركاء والتجار - سجّل كشريك الآن'
                  : 'Join TAVILA as a partner or merchant - register now'
              }
              width={2400}
              height={584}
              loading="lazy"
            />
          </picture>
        </button>
      );
    }

    if (key === 'rewards') {
      return (
        <RewardsHomeSection
          key="sec-rewards"
          language={language}
          onOpenPoints={() => navigateToPath('/points')}
        />
      );
    }

    if (key === 'main_cats') {
      // الأقسام اللي مفيش فيها ولا منتج جاهز مش بتظهر للعميل خالص — لا مربع
      // «قريباً» ولا قسم فاضي. بتفضل موجودة في الكتالوج وبس.
      const homeGridCategories = liveCategories.filter((category) =>
        normalizeText(getDisplayCategoryName(category.name)).includes(normalizeText(search))
      );
      return (
        <section key="sec-main-cats" className="tavila-section">
          {/* بوابة دخول السوق الكبير: باب واضح فوق شبكة الأقسام */}
          {/* الباب الرئيسي للسوق: كلمتين واضحتين على رسم الدكان نفسه */}
          <button
            type="button"
            onClick={() => navigateToPath('/souq')}
            style={{
              display: 'grid',
              gap: 10,
              width: '100%',
              padding: '10px 10px 12px',
              marginBottom: 12,
              border: '1px solid #fdba74',
              borderRadius: 18,
              background: 'linear-gradient(135deg,#fff7ed,#f0fdf4)',
              cursor: 'pointer',
              textAlign: 'start'
            }}
          >
            {/* صورة بوابة السوق: مدخل السوق بعرض الكارت، جوه إطار ثابت ونسبة
                2:1، والرسمة المرسومة بتحت طول الوقت لحد ما الصورة تتحمّل. */}
            <span
              aria-hidden="true"
              style={{
                position: 'relative',
                display: 'grid',
                placeItems: 'center',
                width: '100%',
                aspectRatio: '2 / 1',
                borderRadius: 14,
                overflow: 'hidden',
                background: '#fffaf1',
                border: '1px solid #f3e6d6'
              }}
            >
              {!gateShopLoaded && (
                <span
                  style={{
                    position: 'absolute',
                    inset: 0,
                    display: 'grid',
                    placeItems: 'center',
                    padding: 6
                  }}
                >
                  <StallFacade icon="grocery" photo={null} />
                </span>
              )}
              <img
                src="/banners/shops/gate-1200x600.webp"
                alt=""
                width={1200}
                height={600}
                loading="eager"
                decoding="async"
                onLoad={() => setGateShopLoaded(true)}
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain',
                  opacity: gateShopLoaded ? 1 : 0,
                  transition: 'opacity 0.3s ease'
                }}
              />
            </span>
            <span style={{ display: 'grid', gap: 3, paddingInline: 6 }}>
              <strong style={{ fontSize: 22, fontWeight: 900, color: '#14532d', lineHeight: 1.2 }}>
                تعالي السوق
              </strong>
              <span style={{ fontSize: 13, fontWeight: 800, color: '#9a3412' }}>
                بوابة السوق الكبير
              </span>
              <span style={{ fontSize: 11, color: '#7a5b3a', fontWeight: 700 }}>
                {isArabic
                  ? `${souqStalls.length} دكان بأسمائهم وأسعارهم`
                  : `${souqStalls.length} stalls with prices`}
              </span>
            </span>
          </button>
                    <div className="tavila-section-head">
            <div>
              <h2>{translate(language, 'mainCategories')}</h2>
              <p>
                {isArabic
                  ? 'الاحتياجات اليومية في المقدمة دايمًا (الماركت، الوجبات الجاهزة، المنزل)، وبعدها الأقسام حسب اهتمامك وترتيبها بيتغيّر كل فترة'
                  : 'Daily needs always lead (Market, prepared meals, household), then the rest by your interest, rotating over time'}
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
          {homeGridCategories.length === 0 ? (
            <p style={{ color: '#666', fontSize: 11.5 }}>
              {translate(language, 'noMatchingCategories')}
            </p>
          ) : (
            <div className="tavila-category-grid-3x3">
              {/* نفس عدّاد شيت الأقسام: عدد الأقسام الفرعية الجاهزة من الكتالوج،
                  والقسم اللي مالوش ولا قسم جاهز بيتكتب «قريباً» ومش بيفتح صفحة فاضية. */}
              {/* صفحات: كل صفحة ٩ مربعات (٣×٣). آخر صفحة بتخلص عند آخر قسم،
                  من غير تكرار ومن غير مربعات فاضية. */}
              {Array.from(
                { length: Math.max(1, Math.ceil(homeGridCategories.length / 9)) },
                (_, pageIndex) =>
                  homeGridCategories.slice(pageIndex * 9, pageIndex * 9 + 9)
              ).map((page, pageIndex) => (
                <div className="tavila-category-page" key={`cat-page-${pageIndex}`}>
                  {page.map((category) => {
                const readySubs =
                  sectionReadyCounts.get(normalizeMergedCategory(category.name))?.size || 0;
                const hasReady = readySubs > 0;
                return (
                  <button
                    type="button"
                    className={`tavila-category-tile ${
                      category.name === 'الماركت' ? 'market-center-tile' : ''
                    }${hasReady ? '' : ' section-not-ready'}`}
                    key={category.name}
                    aria-disabled={!hasReady}
                    onClick={() => {
                      if (!hasReady) return;
                      openCategory(category.name);
                    }}
                  >
                    <img
                      src={getDisplayCategoryPhoto(category.name)}
                      alt={getDisplayCategoryName(category.name)}
                      loading="lazy"
                      onError={handleTileImageError}
                    />
                    <strong>{getDisplayCategoryName(category.name)}</strong>
                    <small>
                      {hasReady
                        ? `${arabicDigits(readySubs)} ${isArabic ? 'قسم فرعي' : 'subcategories'}`
                        : isArabic
                          ? 'قريباً'
                          : 'Coming soon'}
                    </small>
                  </button>
                );
                  })}
                </div>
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
                  ? 'المنتجات'
                  : 'Products'}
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
          {/* شبكة المنتجات: ٣ أعمدة × ٣ صفوف في كل صفحة، بتتقلّب بالسحب الأفقي
              (snap page by page)، وكل صفحة بتتحمّل لما توصلها. */}
          <div className="tavila-home-feed-wrap">
            <div
              className="tavila-home-feed"
              onScroll={(event) => {
                const el = event.currentTarget;
                // الصفحة عربية (RTL)، فـscrollLeft بيبقى سالب — بنقيس بالقيمة المطلقة.
                const page = Math.round(Math.abs(el.scrollLeft) / Math.max(1, el.clientWidth));
                setHomeFeedPage((prev) => (prev === page ? prev : page));
                const pages = Math.ceil(
                  Math.min(homeFeedCount, homeFeedProducts.length) /
                    HOME_FEED_PAGE_SIZE
                );
                if (page >= pages - 1 && homeFeedCount < homeFeedProducts.length) {
                  setHomeFeedCount((n) => n + HOME_FEED_PAGE_SIZE);
                }
              }}
            >
              {Array.from({
                length: Math.ceil(
                  Math.min(homeFeedCount, homeFeedProducts.length) /
                    HOME_FEED_PAGE_SIZE
                )
              }).map((_, pageIndex) => (
                <div className="tavila-home-feed-page" key={`feed-page-${pageIndex}`}>
                  {homeFeedProducts
                    .slice(
                      pageIndex * HOME_FEED_PAGE_SIZE,
                      pageIndex * HOME_FEED_PAGE_SIZE + HOME_FEED_PAGE_SIZE
                    )
                    .map((item) => (
                      <ProductCardDetails
                        key={item.id}
                        item={item}
                        language={language}
                        onAdd={addToCartQuick}
                        onDetails={openProductDetails}
                        onOpenPage={openProductPage}
                        quantityInCart={cart[item.id] || 0}
                        onDecrease={decreaseCartQuantity}
                        bare
                      />
                    ))}
                </div>
              ))}
            </div>
            {Math.ceil(
              Math.min(homeFeedCount, homeFeedProducts.length) / HOME_FEED_PAGE_SIZE
            ) > 1 && (
              <div className="tavila-home-feed-dots" aria-hidden="true">
                {Array.from({
                  length: Math.ceil(
                    Math.min(homeFeedCount, homeFeedProducts.length) /
                      HOME_FEED_PAGE_SIZE
                  )
                }).map((_, dotIndex) => (
                  <span
                    key={`feed-dot-${dotIndex}`}
                    className={
                      dotIndex === homeFeedPage
                        ? 'tavila-home-feed-dot is-active'
                        : 'tavila-home-feed-dot'
                    }
                  />
                ))}
              </div>
            )}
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
                    ? 'كل قسم فيه منتجات جاهزة للطلب دلوقتي'
                    : 'Every category with products ready to order'}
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
            {/* شبكة كاملة لكل الأقسام اللي فيها منتجات ظاهرة: صورة منتج ١:١ على
                أبيض، الاسم كامل من غير قطع، والعدد الحقيقي بدل «الأعلى مبيعاً». */}
            <div className="tavila-interesting-grid" ref={interestingTwoRowRef}>
              {interestingCategories.map((cat) => (
                <button
                  type="button"
                  className="tavila-category-tile"
                  key={`interest-${cat.name}`}
                  onClick={() => openCategory(cat.name)}
                >
                  <img
                    src={
                      firstProductImageByCategory.get(
                        normalizeMergedCategory(cat.name)
                      ) || getDisplayCategoryPhoto(cat.name)
                    }
                    alt={getDisplayCategoryName(cat.name)}
                    loading="eager"
                    onError={handleTileImageError}
                  />
                  <strong>{getDisplayCategoryName(cat.name)}</strong>
                  <small>{productCountLabel(cat.count, isArabic)}</small>
                </button>
              ))}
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
              ? 'منصة بيع وشراء لكل احتياجاتك اليومية والأسرية والشخصية من تجار موثوقين بكل سهولة وأمان.'
              : 'A buying and selling platform for your daily, family, and personal needs, from trusted merchants.'}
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
      className={`app tavila-app ${selectedCategory ? 'category-open' : ''} ${
        isManagerRoute ? 'mgr-route' : ''
      }`}
      dir={direction}
      lang={language}
    >
      <style>{APP_STYLESHEET}</style>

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

      {showStorefrontHomeBlocks && (
        <AnnouncementBar
          language={language}
          activeOfferLabel={activeOfferRecords[0]?.label || ''}
          cartItemCount={cartItems.length}
          onOpenOffers={() => {
            if (anyRealSaving) {
              setSavingsOnly(true);
              navigateToPath('/products');
              return;
            }
            window.setTimeout(() => {
              const row = document.querySelector('.tavila-campaigns-strip');
              if (row) {
                row.scrollIntoView({ block: 'center', behavior: 'smooth' });
              }
            }, 300);
          }}
          onOpenCart={() => setShowCart(true)}
        />
      )}

      <header className="tavila-header">
        <div className="tavila-brand">
          {/* علامة واحدة في الهيدر: الكلمة. صورة اللوجو القديمة (اللي فيها HYPERMARKET) اتشالت. */}
          <div>
            <h1>
              TA<span>VILA</span>
            </h1>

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
            title={
              isArabic
                ? 'إشعاراتي ومتابعة التنفيذ'
                : 'My Notifications & Tracking'
            }
          >
            <svg
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
              <path d="M13.73 21a2 2 0 0 1-3.46 0" />
            </svg>
            {customerSub.isVerified && unreadNotificationsCount > 0 && (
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
                {unreadNotificationsCount}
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
                key={cartCount}
                className="tavila-cart-badge"
                style={{
                  position: 'absolute',
                  top: -4,
                  right: -4,
                  minWidth: 17,
                  height: 17,
                  padding: '0 4px',
                  borderRadius: 99,
                  background: '#f97316',
                  color: '#fff',
                  fontSize: 10.5,
                  fontWeight: 900,
                  display: 'grid',
                  placeItems: 'center',
                  boxShadow: '0 0 0 2px #fffaf6'
                }}
              >
                {formatCount(cartCount, language)}
              </span>
            )}
          </button>
        </div>
        </header>
      <div className="tavila-exit-subbar">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            flexWrap: 'nowrap',
            flex: '1 1 auto',
            minWidth: 0,
            width: '100%'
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
              padding: '2px 9px',
              minWidth: 0,
              maxWidth: '100%',
              overflow: 'hidden'
            }}
          >
            <span>📍</span>
            {customerArea ? (
              <span
                style={{
                  minWidth: 0,
                  overflow: 'hidden',
                  whiteSpace: 'nowrap',
                  textOverflow: 'ellipsis'
                }}
              >
                {areaLabel(customerArea, readGeo(), isArabic ? 'ar' : 'en')}
              </span>
            ) : null}
            {!customerArea && (liveGeoLocation.latitude !== null &&
liveGeoLocation.longitude !== null ? (
  <a
    href={`https://www.google.com/maps?q=${liveGeoLocation.latitude},${liveGeoLocation.longitude}`}
    target="_blank"
    rel="noopener noreferrer"
    title={isArabic ? 'افتح موقعك على خرائط Google' : 'Open your location in Google Maps'}
    style={{
      color: 'inherit',
      textDecoration: 'underline',
      textUnderlineOffset: 2,
      cursor: 'pointer',
      minWidth: 0,
      overflow: 'hidden',
      whiteSpace: 'nowrap',
      textOverflow: 'ellipsis'
    }}
  >
    {liveGeoLocation.loading
      ? isArabic
        ? 'جاري تحديد موقعك...'
        : 'Locating...'
      : isArabic
        ? liveGeoLocation.fullLabelAr
        : liveGeoLocation.fullLabelEn}
  </a>
) : (
  <span
    style={{
      minWidth: 0,
      overflow: 'hidden',
      whiteSpace: 'nowrap',
      textOverflow: 'ellipsis'
    }}
  >
    {liveGeoLocation.loading
      ? isArabic
        ? 'جاري تحديد موقعك...'
        : 'Locating...'
      : isArabic
        ? liveGeoLocation.fullLabelAr
        : liveGeoLocation.fullLabelEn}
  </span>
))}
            <button
              type="button"
              onClick={() => setShowLocationPicker(true)}
              style={{
                background: 'transparent',
                border: 'none',
                color: '#c2410c',
                textDecoration: 'underline',
                cursor: 'pointer',
                fontSize: 10.5,
                fontWeight: 700,
                padding: 0,
                flexShrink: 0
              }}
            >
              {customerArea ? (isArabic ? 'تغيير' : 'Change') : isArabic ? 'اختار مكانك' : 'Choose'}
            </button>
          </div>

          {showNearbyStoresSection && <CustomerLocation compact />}

          {showLocationPicker ? (
            <LocationPicker
              language={isArabic ? 'ar' : 'en'}
              initial={customerArea}
              onClose={() => setShowLocationPicker(false)}
              onSave={(area) => {
                writeCustomerArea(area);
                setCustomerArea(area);
                setShowLocationPicker(false);
              }}
              onUseGps={async () => {
                await detectCustomerGeoLocation();
                const geoNow = readGeo();
                const label = liveGeoLocation.fullLabelAr || '';
                const matched = geoNow.governorates.find(
                  (item) => item.active && label.includes(item.name)
                );
                const governorate = matched ?? geoNow.governorates.find((item) => item.active);
                if (!governorate) return null;
                const city = geoNow.cities.find(
                  (item) => item.governorateId === governorate.id && item.active
                );
                if (!city) return null;
                const district = city.districts.find((item) => item.active);
                return {
                  governorateId: governorate.id,
                  cityId: city.id,
                  districtId: district?.id ?? '',
                  source: 'gps' as const
                };
              }}
            />
          ) : null}

          {customerSub.isVerified ? (
          <button
            type="button"
            className="tavila-exit-btn"
            onClick={handleExitButtonClick}
            aria-label={
              isArabic ? 'خروج وإغلاق الجلسة' : 'Exit and clear session'
            }
            title={
              isArabic
                ? 'خروج وإلغاء الاشتراك المؤقت والسلة'
                : 'Exit & Clear Session'
            }
          >
            <LogOut size={11} />
            <span>{isArabic ? 'خروج' : 'Exit'}</span>
          </button>
          ) : null}
        </div>
      </div>

      {/* شريط المحلات في مسار الصفحة العادي تحت شريط العنوان — مش جوه الشريط نفسه */}
      <div className="tavila-home-shops-row" style={{ padding: '0 3%' }}>
        <React.Suspense fallback={null}>
          <LazyShopsStrip
            onOpenShop={(id) => navigateToPath(`/shop/${encodeURIComponent(id)}`)}
            onOpenAll={() => navigateToPath('/shops')}
          />
        </React.Suspense>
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
          {(showAllMiniCats ? liveCategories : liveCategories.slice(0, 8)).map(
            (cat) => (
              <button
                type="button"
                key={cat.name}
                className={`tavila-mini-cat-btn ${
                  cat.name === 'الماركت' ? 'market-priority' : ''
                }`}
                onClick={() => openCategory(cat.name)}
              >
                {getMiniCatLabel(cat.name)}
              </button>
            )
          )}
          {liveCategories.length > 8 && (
            <button
              type="button"
              className="tavila-mini-cat-btn tavila-mini-cat-more"
              onClick={() => setShowAllMiniCats((v) => !v)}
            >
              {showAllMiniCats
                ? isArabic
                  ? 'أقل'
                  : 'Less'
                : isArabic
                ? `+${liveCategories.length - 8} أقسام`
                : `+${liveCategories.length - 8} more`}
            </button>
          )}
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
        <section
          className={`tavila-workspace-box${
            isManagerRoute && !managerScreenFromPath ? ' mgr-list-mode' : ''
          }`}
        >
          <div className="tavila-section-head">
            <div>
              <h2>
                {isArabic ? 'صفحة المدير العام' : 'General Manager'}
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
                onClick={handleCloseManagerPage}
              >
                {translate(language, 'close')} <X size={13} />
              </button>
            </div>
          </div>

          {isManagerRoute && !managerScreenFromPath && (
            <div className="mgr-screens-list">
              <p className="mgr-screens-hint">
                اختار شاشة. كل شاشة ليها مسارها وممكن تتحفظ في المفضلة.
              </p>
              {MANAGER_SCREEN_GROUPS.map((group) => (
                <div key={group.title} className="mgr-screen-group">
                  <p className="mgr-screens-hint">
                    {isArabic ? group.title : group.titleEn}
                  </p>
                  {group.keys.map((key) => {
                    const sc = MANAGER_SCREEN_LIST.find((x) => x.key === key);
                    if (!sc) return null;
                    const count = managerScreenCount(key);
                    return (
                      <button
                        key={sc.key}
                        type="button"
                        className={`mgr-screen-row${
                          activeTab === sc.key ? ' active' : ''
                        }`}
                        onClick={() => {
                          navigateToPath(`/enter/manager/${sc.key}`);
                          setSuperAdminTab(sc.key);
                        }}
                      >
                        <span>{isArabic ? sc.ar : sc.en}</span>
                        <span style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                          {count > 0 && (
                            <span
                              style={{
                                background: '#dcfce7',
                                color: '#14532d',
                                borderRadius: 999,
                                padding: '1px 8px',
                                fontSize: 11,
                                fontWeight: 800
                              }}
                            >
                              {formatDigits(count, language)}
                            </span>
                          )}
                          <span aria-hidden="true">‹</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          )}

          {!isAuthorizedOwner &&
          !superAdminUnlocked &&
          (!isManagerRoute || ownerSessionPresent) ? (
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
                className="tavila-input"
                value={adminGoogleCodeInput}
                onChange={(e) => setAdminGoogleCodeInput(e.target.value)}
                placeholder={
                  isArabic
                    ? 'كود جوجل للتحقق'
                    : 'Google Verification Code'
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
              {isManagerRoute && activeTab !== 'home' && (
                <button
                  type="button"
                  className="tavila-role-chip mgr-back-chip"
                  onClick={() => {
                    navigateToPath('/enter/manager');
                    setSuperAdminTab('home');
                  }}
                >
                  {isArabic ? '→ رجوع لقايمة الشاشات' : 'Back to screens'}
                </button>
              )}
              {!isManagerRoute && (
              <div className="tavila-role-row">
                <button
                  type="button"
                  className={`tavila-role-chip ${
                    activeTab === 'storefront_studio' ? 'active' : ''
                  }`}
                  onClick={() => {
                    if (isManagerRoute) {
                      navigateToPath(`/enter/manager/storefront_studio`);
                    }
                    setSuperAdminTab('storefront_studio');
                  }}
                >
                  {isArabic
                    ? 'إدارة الواجهة الرئيسية'
                    : 'Homepage Management'}
                </button>
                <button
                  type="button"
                  className={`tavila-role-chip ${
                    activeTab === 'call_center_admin' ? 'active' : ''
                  }`}
                  onClick={() => {
                    if (isManagerRoute) {
                      navigateToPath(`/enter/manager/call_center_admin`);
                    }
                    setSuperAdminTab('call_center_admin');
                  }}
                >
                  {isArabic
                    ? `الكول سنتر (${callCenterPartners.length})`
                    : `Call Center (${callCenterPartners.length})`}
                </button>
                <button
                  type="button"
                  className={`tavila-role-chip ${
                    activeTab === 'products_manager' ? 'active' : ''
                  }`}
                  onClick={() => {
                    if (isManagerRoute) {
                      navigateToPath(`/enter/manager/products_manager`);
                    }
                    setSuperAdminTab('products_manager');
                  }}
                >
                  {isArabic ? 'إضافة/تعديل منتج' : 'Add/Edit Product'}
                </button>
                <button
                  type="button"
                  className={`tavila-role-chip ${
                    activeTab === 'subscribers' ? 'active' : ''
                  }`}
                  onClick={() => {
                    if (isManagerRoute) {
                      navigateToPath(`/enter/manager/subscribers`);
                    }
                    setSuperAdminTab('subscribers');
                  }}
                >
                  {isArabic ? 'المشتركين' : 'Subscribers'} (
                  {partnerRecords.length + (customerSub.name ? 1 : 0)})
                </button>
                <button
                  type="button"
                  className={`tavila-role-chip ${
                    activeTab === 'orders' ? 'active' : ''
                  }`}
                  onClick={() => {
                    if (isManagerRoute) {
                      navigateToPath(`/enter/manager/orders`);
                    }
                    setSuperAdminTab('orders');
                  }}
                >
                  {isArabic ? 'الطلبات' : 'Orders'} ({deliveryOrders.length})
                </button>
                <button
                  type="button"
                  className={`tavila-role-chip ${
                    activeTab === 'delivered' ? 'active' : ''
                  }`}
                  onClick={() => {
                    if (isManagerRoute) {
                      navigateToPath(`/enter/manager/delivered`);
                    }
                    setSuperAdminTab('delivered');
                  }}
                >
                  {isArabic ? 'تم التسليم' : 'Delivered'} (
                  {deliveredOrders.length})
                </button>
                <button
                  type="button"
                  className={`tavila-role-chip ${
                    activeTab === 'returned' ? 'active' : ''
                  }`}
                  onClick={() => {
                    if (isManagerRoute) {
                      navigateToPath(`/enter/manager/returned`);
                    }
                    setSuperAdminTab('returned');
                  }}
                >
                  {isArabic ? 'المرتجع' : 'Returned'} ({returnedOrders.length})
                </button>
                <button
                  type="button"
                  className={`tavila-role-chip ${
                    activeTab === 'accounts' ? 'active' : ''
                  }`}
                  onClick={() => {
                    if (isManagerRoute) {
                      navigateToPath(`/enter/manager/accounts`);
                    }
                    setSuperAdminTab('accounts');
                  }}
                >
                  {isArabic ? 'الحسابات والأمان' : 'Accounts & Security'}
                </button>
                <button
                  type="button"
                  className={`tavila-role-chip ${
                    activeTab === 'ledger' ? 'active' : ''
                  }`}
                  onClick={() => {
                    if (isManagerRoute) {
                      navigateToPath(`/enter/manager/ledger`);
                    }
                    setSuperAdminTab('ledger');
                  }}
                >
                  {isArabic ? 'كشف حساب' : 'Ledger'}
                </button>
                <button
                  type="button"
                  className={`tavila-role-chip ${
                    activeTab === 'pnl' ? 'active' : ''
                  }`}
                  onClick={() => {
                    if (isManagerRoute) {
                      navigateToPath(`/enter/manager/pnl`);
                    }
                    setSuperAdminTab('pnl');
                  }}
                >
                  {isArabic ? 'الأرباح والخسائر' : 'P&L'}
                </button>

                <button
                  type="button"
                  className={`tavila-role-chip ${
                    activeTab === 'links' ? 'active' : ''
                  }`}
                  onClick={() => {
                    if (isManagerRoute) {
                      navigateToPath(`/enter/manager/links`);
                    }
                    setSuperAdminTab('links');
                  }}
                >
                  {isArabic ? 'روابط الإسناد' : 'Access Links'}
                </button>

                <button
                  type="button"
                  className={`tavila-role-chip ${
                    activeTab === 'ads' ? 'active' : ''
                  }`}
                  onClick={() => {
                    if (isManagerRoute) {
                      navigateToPath(`/enter/manager/ads`);
                    }
                    setSuperAdminTab('ads');
                  }}
                >
                  {isArabic ? 'إعلانات الواجهة' : 'Storefront Ads'}
                </button>

                <button
                  type="button"
                  className={`tavila-role-chip ${
                    activeTab === 'commission' ? 'active' : ''
                  }`}
                  onClick={() => {
                    if (isManagerRoute) {
                      navigateToPath(`/enter/manager/commission`);
                    }
                    setSuperAdminTab('commission');
                  }}
                >
                  {isArabic ? 'نسبة عمولة المنصة' : 'Platform Commission'}
                </button>

                <button
                  type="button"
                  className={`tavila-role-chip ${
                    activeTab === 'change_code' ? 'active' : ''
                  }`}
                  onClick={() => {
                    if (isManagerRoute) {
                      navigateToPath(`/enter/manager/change_code`);
                    }
                    setSuperAdminTab('change_code');
                  }}
                >
                  {isArabic ? 'تغيير كود المدير' : 'Change GM Code'}
                </button>
              </div>
              )}

              {livePreviewEnabled && (
                <div className="mgr-preview-overlay">
                  <div className="mgr-preview-bar">
                    <strong style={{ color: '#ea580c', fontSize: 12 }}>
                      <Eye size={13} style={{ verticalAlign: 'middle' }} />{' '}
                      {isArabic
                        ? 'معاينة الواجهة الحقيقية'
                        : 'Real storefront preview'}
                    </strong>
                    <button
                      type="button"
                      className="tavila-view-all"
                      onClick={() => setLivePreviewEnabled(false)}
                    >
                      {isArabic ? 'إغلاق المعاينة' : 'Close preview'}
                    </button>
                  </div>
                  <div className="mgr-preview-stage">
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
                      renderShowcaseSectionByKey(sv.sectionKey, true)
                    )}
                  </div>
                </div>
              )}

              {isManagerRoute && activeTab === 'links' && <ManagerLinks />}
              {isManagerRoute && activeTab === 'ads' && <ManagerAds />}
              {isManagerRoute && activeTab === 'commission' && (
                <ManagerCommission />
              )}
              {isManagerRoute && activeTab === 'change_code' && (
                <ManagerChangeCode />
              )}
              {isManagerRoute && activeTab === 'activity' && (
                <React.Suspense fallback={null}>
                  <ManagerActivity />
                </React.Suspense>
              )}
              {isManagerRoute && activeTab === 'whatsapp_api' && (
                <React.Suspense fallback={null}>
                  <ManagerWhatsAppApi />
                </React.Suspense>
              )}
              {isManagerRoute && activeTab === 'domain_check' && (
                <React.Suspense fallback={null}>
                  <ManagerDomainCheck />
                </React.Suspense>
              )}
              {isManagerRoute && activeTab === 'pricing_center' && (
                <React.Suspense fallback={null}>
                  <ManagerPricingCenter />
                </React.Suspense>
              )}

              {activeTab === 'call_center_admin' &&
                renderCallCenterManagementPanel()}

              {activeTab === 'storefront_studio' && (
                <div style={{ display: 'grid', gap: 10, marginTop: 8 }}>
                  <div className="tavila-order-card mgr-panel-card">
                    <strong className="mgr-card-title">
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
                            placeholder="01xxxxxxxxx"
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
                    <strong className="mgr-card-title">
                      <Layers
                        size={13}
                        style={{ verticalAlign: 'middle', color: '#ea580c' }}
                      />{' '}
                      {isArabic
                        ? '1) إدارة قيم الواجهة الرئيسية وترتيب الظهور (قيمة 1 إلى قيمة 6)'
                        : '1) Storefront Showcase Values & Section Ordering'}
                    </strong>
                    <div className="mgr-value-list">
                      {showcaseValues.map((sv, idx) => (
                        <div
                          key={sv.id}
                          className={`mgr-value-row${
                            sv.visible ? '' : ' is-hidden'
                          }`}
                        >
                          <div className="mgr-value-text">
                            <strong className="mgr-value-num">
                              {isArabic
                                ? `قيمة ${idx + 1}: `
                                : `Value ${idx + 1}: `}
                            </strong>
                            <span>{isArabic ? sv.labelAr : sv.labelEn}</span>
                          </div>
                          <div className="mgr-value-actions">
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
                    <strong className="mgr-card-title">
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
                            className={`mgr-value-row mgr-cms-row${
                              sv.visible ? '' : ' is-hidden'
                            }`}
                          >
                            {editingItemId === sv.id ? (
                              <div
                                style={{
                                  display: 'flex',
                                  gap: 4,
                                  flex: 1,
                                  minWidth: 170
                                }}
                              >
                                <input
                                  type="text"
                                  className="tavila-input"
                                  value={editingItemTitle}
                                  onChange={(e) =>
                                    setEditingItemTitle(e.target.value)
                                  }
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
                                <strong style={{ color: '#ea580c' }}>
                                  #{idx + 1}{' '}
                                </strong>
                                <span>
                                  {isArabic ? sv.labelAr : sv.labelEn}
                                </span>
                              </div>
                            )}

                            <div
                              style={{
                                display: 'flex',
                                gap: 4,
                                alignItems: 'center',
                                flexWrap: 'wrap'
                              }}
                            >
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
                                style={{
                                  width: 'auto',
                                  padding: '2px 6px',
                                  fontSize: 11
                                }}
                                value={idx}
                                onChange={(e) =>
                                  relocateItemToIndex(
                                    idx,
                                    Number(e.target.value)
                                  )
                                }
                                title={
                                  isArabic
                                    ? 'ترحيل إلى موضع'
                                    : 'Relocate to slot'
                                }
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
                                  setEditingItemTitle(
                                    isArabic ? sv.labelAr : sv.labelEn
                                  );
                                }}
                              >
                                {isArabic ? 'تعديل' : 'Edit'}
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
                                    ? 'إخفاء'
                                    : 'Hide'
                                  : isArabic
                                    ? 'إظهار'
                                    : 'Show'}
                              </button>
                              <button
                                type="button"
                                className="tavila-role-chip"
                                style={{
                                  borderColor: '#fca5a5',
                                  color: '#b91c1c'
                                }}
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
                      <div
                        style={{
                          display: 'flex',
                          gap: 6,
                          flexWrap: 'wrap',
                          marginTop: 6
                        }}
                      >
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
                    <strong className="mgr-card-title">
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

                      {(cmpTitle.trim() || cmpImageUrl) && (
                        <div
                          style={{
                            border: '1px solid #f1e5dc',
                            borderRadius: 14,
                            padding: 10,
                            background: '#fffdfb',
                            display: 'grid',
                            gap: 6
                          }}
                        >
                          <div className="mgr-label">
                            {isArabic
                              ? 'معاينة على الموبايل — زي ما هتظهر في المتجر'
                              : 'Phone preview — as it appears in the store'}
                          </div>
                          <div
                            className="tavila-campaign-card"
                            style={{ display: 'flex', alignItems: 'stretch', pointerEvents: 'none' }}
                          >
                            <img
                              src={
                                cmpImageUrl ||
                                resolveSafeImage(
                                  categoryImages[cmpTargetCategory],
                                  LOGO_IMAGE
                                )
                              }
                              alt=""
                              style={{
                                width: 92,
                                minHeight: 72,
                                alignSelf: 'stretch',
                                objectFit: 'cover',
                                borderRadius: 10,
                                border: '1px solid #fdba74',
                                background: '#dcfce7',
                                flexShrink: 0
                              }}
                            />
                            <div style={{ display: 'grid', gap: 3, alignContent: 'center', textAlign: 'start' }}>
                              <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', alignItems: 'center' }}>
                                <span className="tavila-campaign-badge">
                                  <Tag size={10} />{' '}
                                  {cmpBadgeText.trim() ||
                                    (isArabic ? 'شارة' : 'Badge')}
                                </span>
                                {cmpDiscountLabel.trim() && (
                                  <span className="tavila-campaign-discount">
                                    {cmpDiscountLabel.trim()}
                                  </span>
                                )}
                              </div>
                              <strong style={{ display: 'block', fontSize: 13.5, color: '#14532d' }}>
                                {cmpTitle.trim() ||
                                  (isArabic ? 'عنوان البوستر' : 'Poster title')}
                              </strong>
                              {cmpSubtitle.trim() && (
                                <span style={{ fontSize: 11, color: '#777' }}>
                                  {cmpSubtitle.trim()}
                                </span>
                              )}
                              <span style={{ fontSize: 10, color: '#9a8f88' }}>
                                {isArabic ? 'يفتح قسم: ' : 'Opens: '}
                                {getDisplayCategoryName(cmpTargetCategory)}
                              </span>
                            </div>
                          </div>
                          {!cmpImageUrl && (
                            <div style={{ fontSize: 10, color: '#9a8f88' }}>
                              {isArabic
                                ? 'الصورة اللي فوق دي صورة القسم — المتجر بيعرضها لحد ما ترفع بوستر.'
                                : 'The image above is the category image — the store shows it until you upload a poster.'}
                            </div>
                          )}
                        </div>
                      )}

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
                    <strong className="mgr-card-title">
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
                          displayLayoutMode === 'smart' ? 'active' : ''
                        }`}
                        onClick={() => setDisplayLayoutMode('smart')}
                      >
                        {isArabic
                          ? 'ذكي: اليوميات الأول + اهتمام العميل + دوران'
                          : 'Smart: daily needs, interest, rotation'}
                      </button>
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

                    <p style={{ fontSize: 11, color: '#555', margin: '6px 0 0' }}>
                      {isArabic
                        ? `القاعدة الشغالة: الاحتياجات اليومية بترتيبها الثابت في الأول، وبعدهم الأقسام بنقاط اهتمام العميل (بحثه، اللي فتحه، اللي ضافه للسلة، اللي اشتراه) وتوفرها في منطقته، والدوران بيغيّر ترتيب الباقي كل ${ROTATION_WINDOW_HOURS} ساعات. سجل الاهتمام بيتحفظ على متصفح الزائر ${INTEREST_RETENTION_DAYS} يوم بس، ومفيش فيه اسم ولا رقم ولا عنوان.`
                        : `Rule in effect: daily-needs categories always lead in a fixed order, then categories by the customer's own interest (searches, opens, cart adds, purchases) and local availability, with the rest rotating every ${ROTATION_WINDOW_HOURS} hours. The interest log lives on the visitor's browser for ${INTEREST_RETENTION_DAYS} days only, with no name, phone or address in it.`}
                    </p>
                    <p style={{ fontSize: 11, color: '#555', margin: '4px 0 0' }}>
                      {isArabic
                        ? `اهتمامات المتصفح ده: ${
                            topInterestCategories(interestEvents, nowTickMs)
                              .map(
                                (row) =>
                                  `${getDisplayCategoryName(row.category)} (${row.score})`
                              )
                              .join('، ') || 'مفيش سجل لسه'
                          }`
                        : `Interest on this browser: ${
                            topInterestCategories(interestEvents, nowTickMs)
                              .map((row) => `${row.category} (${row.score})`)
                              .join(', ') || 'no history yet'
                          }`}
                    </p>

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
                      {(gmNewCatName.trim() || gmNewCatImage) && (
                        <div
                          style={{
                            border: '1px solid #f1e5dc',
                            borderRadius: 14,
                            padding: 10,
                            background: '#fffdfb',
                            display: 'grid',
                            gap: 6
                          }}
                        >
                          <div className="mgr-label">
                            {isArabic
                              ? 'معاينة على الموبايل — زي ما هتظهر في المتجر'
                              : 'Phone preview — as it appears in the store'}
                          </div>
                          <div
                            className="tavila-category-tile"
                            style={{ width: 150, cursor: 'default' }}
                          >
                            <img src={gmNewCatImage || LOGO_IMAGE} alt="" />
                            <strong>
                              {gmNewCatName.trim() ||
                                (isArabic ? 'اسم القسم' : 'Category name')}
                            </strong>
                            <small>
                              {isArabic ? 'قسم فرعي: 0' : 'subcategories: 0'}
                            </small>
                          </div>
                        </div>
                      )}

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
                                  setRemovedCategories((prev) => [
                                    ...prev,
                                    cat.name
                                  ])
                                }
                              >
                                {isArabic ? 'حذف' : 'Delete'}
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'products_manager' &&
                renderProductAddEditSection(
                  isArabic
                    ? 'إضافة وتعديل وحذف المنتجات والمخزون بواسطة المدير العام'
                    : 'Add, Edit, Delete Products & Stock (General Manager)'
                )}

              {activeTab === 'subscribers' && (
                <div style={{ marginTop: 6 }}>
                  {!customerSub.name &&
                    partnerRecords.length === 0 &&
                    callCenterPartners.length === 0 && (
                      <p className="mgr-screens-hint">
                        {isArabic ? 'مفيش مشتركين لسه.' : 'No subscribers yet.'}
                      </p>
                    )}
                  {customerSub.name && (
                    <div className="tavila-order-card">
                      <strong>{customerSub.name}</strong> —{' '}
                      {isArabic ? 'عميل' : 'Customer'} | {customerSub.phone} |{' '}
                      {customerSub.email} | {customerSub.address}
                    </div>
                  )}
                  {partnerRecords.map((rec) => (
                    <div className="tavila-order-card" key={rec.id}>
                      <strong>{rec.name}</strong> — {rec.role} | {rec.phone} |{' '}
                      {rec.email} | {rec.storeName} | {rec.address}
                    </div>
                  ))}
                  {callCenterPartners.map((cc) => (
                    <div className="tavila-order-card" key={cc.id}>
                      <strong>{cc.name}</strong> —{' '}
                      {isArabic ? 'موظف خدمة عملاء' : 'Call Center Staff'} (
                      {cc.status}) | {cc.phone} | {cc.whatsapp} |{' '}
                      {cc.email || '-'}
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'orders' && (
                <div style={{ marginTop: 6 }}>
                  {deliveryOrders.length === 0 && (
                    <p className="mgr-screens-hint">
                      {isArabic ? 'مفيش طلبات مسجلة لسه.' : 'No orders yet.'}
                    </p>
                  )}
                  {deliveryOrders.map((ord) => (
                    <div className="tavila-order-card" key={ord.id}>
                      <strong>{ord.id}</strong> — {ord.customerName} |{' '}
                      {ord.merchantName} | {ord.courierName} |{' '}
                      {ord.deliveryCompanyName} | {ord.amount}
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'delivered' && (
                <div style={{ marginTop: 6 }}>
                  {deliveredOrders.length === 0 && (
                    <p className="mgr-screens-hint">
                      {isArabic ? 'مفيش طلبات اتسلّمت لسه.' : 'Nothing delivered yet.'}
                    </p>
                  )}
                  {deliveredOrders.map((ord) => (
                    <div className="tavila-order-card" key={ord.id}>
                      <strong>{ord.id}</strong> — {ord.customerName} |{' '}
                      {ord.courierName} | {ord.amount}
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'returned' && (
                <div style={{ marginTop: 6 }}>
                  {returnedOrders.length === 0 && (
                    <p className="mgr-screens-hint">
                      {isArabic ? 'مفيش مرتجعات لسه.' : 'No returns yet.'}
                    </p>
                  )}
                  {returnedOrders.map((ord) => (
                    <div className="tavila-order-card" key={ord.id}>
                      <strong>{ord.id}</strong> — {ord.customerName} |{' '}
                      {ord.merchantName} | {ord.amount}
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'accounts' && (
                <React.Suspense fallback={null}>
                  <ManagerEmailLogin />
                </React.Suspense>
              )}

              {activeTab === 'accounts' && (
                <div className="tavila-order-card">
                  <div>
                    <strong>
                      {isArabic
                        ? 'المدير العام المعتمد:'
                        : 'Authorized General Manager:'}
                    </strong>{' '}
                    {ownerDisplayName}
                  </div>
                  <div style={{ marginTop: 4 }}>
                    <strong>
                      {isArabic
                        ? 'أكواد التحقق المعتمدة:'
                        : 'Authorized Verification Codes:'}
                    </strong>{' '}
                    {activeAdminPin || activeAdminGoogleCode
                      ? `PIN (${activeAdminPin || '—'}) • Google (${activeAdminGoogleCode || '—'})`
                      : isArabic
                        ? 'لسه مفيش أكواد متعينة على الجهاز ده'
                        : 'No codes set on this device yet'}
                  </div>

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr auto',
                      gap: 6,
                      marginTop: 6
                    }}
                  >
                    <input
                      type="text"
                      className="tavila-input"
                      value={newAdminPinDraft}
                      onChange={(e) => setNewAdminPinDraft(e.target.value)}
                      placeholder={
                        isArabic
                          ? 'تعيين رقم سري جديد للمدير العام'
                          : 'Set new Super Admin PIN'
                      }
                    />
                    <button
                      type="button"
                      className="tavila-role-chip"
                      onClick={() => {
                        if (!newAdminPinDraft.trim()) return;
                        setActiveAdminPin(newAdminPinDraft.trim());
                        setNewAdminPinDraft('');
                        recordAuditEntry('تحديث الرقم السري الخاص بالمدير العام');
                      }}
                    >
                      {isArabic ? 'حفظ PIN' : 'Save PIN'}
                    </button>
                  </div>

                  <div style={{ marginTop: 8 }}>
                    <button
                      type="button"
                      className="tavila-role-chip"
                      onClick={() =>
                        setShowHiddenChannelsForGM((v) => !v)
                      }
                    >
                      {showHiddenChannelsForGM
                        ? isArabic
                          ? 'إخفاء أرقام التحصيل والربط السرية'
                          : 'Hide Secret Collection Channels'
                        : isArabic
                          ? 'إظهار أرقام التحصيل والربط السرية'
                          : 'Show Secret Collection Channels'}
                    </button>
                    {showHiddenChannelsForGM && (
                      <div style={{ marginTop: 6 }}>
                        <div>InstaPay: {hiddenInstaPayNumber}</div>
                        <div>Wallet: {hiddenWalletNumber}</div>
                      </div>
                    )}
                  </div>

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr auto',
                      gap: 6,
                      marginTop: 6
                    }}
                  >
                    <input
                      type="text"
                      className="tavila-input"
                      value={newInstaPayDraft}
                      onChange={(e) => setNewInstaPayDraft(e.target.value)}
                      placeholder="رقم InstaPay"
                    />
                    <input
                      type="text"
                      className="tavila-input"
                      value={newWalletDraft}
                      onChange={(e) => setNewWalletDraft(e.target.value)}
                      placeholder="رقم المحفظة"
                    />
                    <button
                      type="button"
                      className="tavila-role-chip"
                      onClick={() => {
                        if (newInstaPayDraft.trim()) {
                          setHiddenInstaPayNumber(newInstaPayDraft.trim());
                        }
                        if (newWalletDraft.trim()) {
                          setHiddenWalletNumber(newWalletDraft.trim());
                        }
                        recordAuditEntry('تحديث أرقام التحصيل والربط');
                      }}
                    >
                      {isArabic ? 'حفظ' : 'Save'}
                    </button>
                  </div>

                  <div style={{ marginTop: 8 }}>
                    <label
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                        fontSize: 11,
                        fontWeight: 700
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={gmailApprovalChecked}
                        onChange={(e) =>
                          setGmailApprovalChecked(e.target.checked)
                        }
                      />
                      <span>
                        {isArabic
                          ? 'اعتماد الربط الرسمي عبر Gmail الخاص بالمدير العام'
                          : 'Approve official Gmail connection for General Manager'}
                      </span>
                    </label>
                  </div>

                  <div style={{ marginTop: 8 }}>
                    <strong>
                      {isArabic ? 'سجل الأمان والمراجعة:' : 'Security Audit Log:'}
                    </strong>
                    {securityAlertsLog.map((alertItem, idx) => (
                      <div key={idx} style={{ marginTop: 2 }}>
                        • {alertItem}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'ledger' && (
                <div style={{ marginTop: 6 }}>
                  {deliveryOrders.length === 0 && (
                    <p className="mgr-screens-hint">
                      {isArabic ? 'مفيش حركة حساب لسه.' : 'No ledger entries yet.'}
                    </p>
                  )}
                  {deliveryOrders.map((ord) => {
                    const adj = orderFinancialAdj[ord.id] || {
                      discount: 0,
                      bonus: 0,
                      settledToTavila: ord.settledToManagement
                    };
                    const netForTavila = Math.max(
                      0,
                      ord.amount - ord.deliveryFee - adj.discount + adj.bonus
                    );

                    return (
                      <div className="tavila-order-card" key={ord.id}>
                        <div>
                          <strong>{ord.id}</strong> — {ord.customerName} |{' '}
                          {isArabic ? 'التاريخ:' : 'Date:'} {ord.dateTime} |{' '}
                          {isArabic ? 'القيمة:' : 'Amount:'} {ord.amount} |{' '}
                          {isArabic ? 'التوصيل:' : 'Fee:'} {ord.deliveryFee}
                        </div>
                        <div style={{ marginTop: 4 }}>
                          {isArabic ? 'الخصم:' : 'Discount:'}{' '}
                          <strong>{adj.discount}</strong> |{' '}
                          {isArabic ? 'المكافأة:' : 'Bonus:'}{' '}
                          <strong>{adj.bonus}</strong> |{' '}
                          {isArabic ? 'صافي المستحق لتافيلا:' : 'Net TAVILA:'}{' '}
                          <strong>{netForTavila}</strong>
                        </div>
                        <div
                          style={{
                            display: 'flex',
                            gap: 5,
                            flexWrap: 'wrap',
                            marginTop: 5
                          }}
                        >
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
                            {isArabic ? '+ خصم 10' : '+10 Discount'}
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
                            {isArabic ? '+ مكافأة 10' : '+10 Bonus'}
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
                                ? 'تم التحصيل لصالح TAVILA'
                                : 'Settled to TAVILA'
                              : isArabic
                                ? 'تأكيد التحصيل لصالح TAVILA'
                                : 'Mark Settled to TAVILA'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {activeTab === 'pnl' && (
                <div className="tavila-order-card">
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr 1fr',
                      gap: 6
                    }}
                  >
                    <input
                      type="text"
                      className="tavila-input"
                      value={pnlPeriodLabel}
                      onChange={(e) => setPnlPeriodLabel(e.target.value)}
                    />
                    <input
                      type="number"
                      className="tavila-input"
                      value={pnlRevenues}
                      onChange={(e) => setPnlRevenues(Number(e.target.value) || 0)}
                    />
                    <input
                      type="number"
                      className="tavila-input"
                      value={pnlExpenses}
                      onChange={(e) => setPnlExpenses(Number(e.target.value) || 0)}
                    />
                  </div>
                  <div style={{ marginTop: 6 }}>
                    <strong>{pnlPeriodLabel}</strong> —{' '}
                    {isArabic ? 'الإيرادات:' : 'Revenues:'}{' '}
                    {pnlRevenues + totalSalesAmount} |{' '}
                    {isArabic ? 'المصروفات:' : 'Expenses:'} {pnlExpenses} |{' '}
                    {isArabic ? 'صافي الربح:' : 'Net Profit:'}{' '}
                    <strong>
                      {pnlRevenues + totalSalesAmount - pnlExpenses}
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
                  : 'Management & Daily Operations'}
              </h2>
              <p>
                {isArabic
                  ? `التاريخ: ${todayDateString} • إجمالي الطلبات: ${deliveryOrders.length} • إجمالي المبيعات: ${totalSalesAmount} • رسوم التوصيل: ${totalDeliveryFees}`
                  : `Date: ${todayDateString} • Orders: ${deliveryOrders.length} • Sales: ${totalSalesAmount} • Fees: ${totalDeliveryFees}`}
              </p>
            </div>
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 6,
                alignItems: 'center',
                justifyContent: 'flex-end',
                minWidth: 0
              }}
            >
              <button
                type="button"
                className="tavila-role-chip"
                style={{ whiteSpace: 'nowrap', flex: '0 0 auto' }}
                onClick={() => setActiveRoleWorkspace('call_center')}
              >
                {isArabic ? 'لوحة الكول سنتر' : 'Call Center'}
              </button>
              <button
                type="button"
                className="tavila-view-all"
                style={{ whiteSpace: 'nowrap', flex: '0 0 auto' }}
                onClick={handleLogoutRole}
              >
                {isArabic ? 'تسجيل خروج' : 'Logout'}
              </button>
              <button
                type="button"
                className="tavila-view-all"
                style={{ whiteSpace: 'nowrap', flex: '0 0 auto' }}
                onClick={() => setActiveRoleWorkspace(null)}
              >
                {translate(language, 'close')} <X size={13} />
              </button>
            </div>
          </div>

          {renderCallCenterManagementPanel()}
          {renderProductAddEditSection(
            isArabic
              ? 'إضافة وتعديل وحذف المنتجات والمخزون بواسطة الإدارة'
              : 'Add, Edit, Delete Products & Stock (Management)'
          )}

          {deliveryOrders.map((ord) => (
            <div className="tavila-order-card" key={ord.id}>
              <strong>{ord.id}</strong> — {ord.customerName} |{' '}
              {ord.merchantName} | {ord.courierName} |{' '}
              {ord.deliveryCompanyName} | {ord.amount}
            </div>
          ))}
        </section>
      )}

      {activeRoleWorkspace === 'merchant' && (
        <section className="tavila-workspace-box">
          <div className="tavila-section-head">
            <div>
              <h2>{isArabic ? 'صفحة التاجر' : 'Merchant Workspace'}</h2>
              <p>
                {isArabic
                  ? 'إضافة وتعديل وحذف المنتجات والوزن/الحجم والمخزون واعتماد الطلبات'
                  : 'Add, edit, delete products, weight/volume & stock, and manage orders'}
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
            <button
              type="button"
              className={`tavila-role-chip ${
                merchantOrderNotificationsActive ? 'active' : ''
              }`}
              onClick={() => setMerchantOrderNotificationsActive((v) => !v)}
            >
              {merchantOrderNotificationsActive
                ? isArabic
                  ? 'إشعارات الطلبات للتاجر: مفعّلة'
                  : 'Merchant Order Alerts: ON'
                : isArabic
                  ? 'إشعارات الطلبات للتاجر: متوقفة'
                  : 'Merchant Order Alerts: OFF'}
            </button>
          </div>

          {renderProductAddEditSection(
            isArabic
              ? 'إضافة وتعديل وحذف المنتجات والوزن/الحجم والعدد في المخزن'
              : 'Add, Edit, Delete Products, Weight/Volume & Stock Count'
          )}

          {merchantOrderNotificationsActive ? (
            deliveryOrders.map((ord) => (
              <div className="tavila-order-card" key={ord.id}>
                <div>
                  <strong>{ord.id}</strong> — {ord.itemSummary} |{' '}
                  {isArabic ? 'القيمة:' : 'Value:'} {ord.amount} |{' '}
                  {isArabic ? 'المندوب:' : 'Courier:'} {ord.courierName}
                </div>
                <div className="tavila-role-row" style={{ marginTop: 5 }}>
                  <button
                    type="button"
                    className={`tavila-role-chip ${
                      ord.stage === 'approved_with_merchant' ? 'active' : ''
                    }`}
                    onClick={() =>
                      updateOrderStage(ord.id, 'approved_with_merchant')
                    }
                  >
                    {isArabic
                      ? 'تمت الموافقة مع التاجر'
                      : 'Approved with Merchant'}
                  </button>
                  <button
                    type="button"
                    className={`tavila-role-chip ${
                      ord.stage === 'picked_up_from_merchant' ? 'active' : ''
                    }`}
                    onClick={() =>
                      updateOrderStage(ord.id, 'picked_up_from_merchant')
                    }
                  >
                    {isArabic
                      ? 'تم التسليم للمندوب'
                      : 'Handed Over to Courier'}
                  </button>
                </div>
              </div>
            ))
          ) : (
            <p style={{ color: '#6b7280', fontSize: 11.5 }}>
              {isArabic
                ? 'تم إيقاف استقبال إشعارات الطلبات للتاجر مؤقتاً.'
                : 'Merchant order notifications are currently paused.'}
            </p>
          )}
        </section>
      )}

      {activeRoleWorkspace === 'courier' && (
        <section className="tavila-workspace-box">
          <div className="tavila-section-head">
            <div>
              <h2>{isArabic ? 'صفحة المندوب' : 'Courier Workspace'}</h2>
              <p>
                {isArabic
                  ? 'متابعة الطلبات وتحصيل النقدية وتصفية المستحقات'
                  : 'Track orders, collect cash, and settle balances'}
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
            <input
              type="text"
              className="tavila-input"
              style={{ maxWidth: 240 }}
              value={selectedCourierName}
              onChange={(e) => setSelectedCourierName(e.target.value)}
              placeholder={isArabic ? 'اسم المندوب' : 'Courier name'}
            />
            <button
              type="button"
              className={`tavila-role-chip ${
                courierOrderNotificationsActive ? 'active' : ''
              }`}
              onClick={() => setCourierOrderNotificationsActive((v) => !v)}
            >
              {courierOrderNotificationsActive
                ? isArabic
                  ? 'إشعارات الطلبات للمندوب: مفعّلة'
                  : 'Courier Order Alerts: ON'
                : isArabic
                  ? 'إشعارات الطلبات للمندوب: متوقفة'
                  : 'Courier Order Alerts: OFF'}
            </button>
          </div>

          {courierOrderNotificationsActive ? (
            deliveryOrders.map((ord) => (
              <div
                className={`tavila-order-card ${
                  highlightedOrderIds[ord.id] ? 'highlighted' : ''
                }`}
                key={ord.id}
              >
                <div>
                  <strong>{ord.id}</strong> — {ord.customerName} |{' '}
                  {ord.merchantName} ({ord.merchantLocation}) |{' '}
                  {isArabic ? 'القيمة:' : 'Amount:'} {ord.amount} |{' '}
                  {isArabic ? 'التوصيل:' : 'Fee:'} {ord.deliveryFee}
                </div>
                <div className="tavila-role-row" style={{ marginTop: 5 }}>
                  <button
                    type="button"
                    className={`tavila-role-chip ${
                      ord.stage === 'heading_to_merchant' ? 'active' : ''
                    }`}
                    onClick={() =>
                      updateOrderStage(ord.id, 'heading_to_merchant')
                    }
                  >
                    {isArabic ? 'متجه للتاجر' : 'Heading to Merchant'}
                  </button>
                  <button
                    type="button"
                    className={`tavila-role-chip ${
                      ord.stage === 'picked_up_from_merchant' ? 'active' : ''
                    }`}
                    onClick={() =>
                      updateOrderStage(ord.id, 'picked_up_from_merchant')
                    }
                  >
                    {isArabic
                      ? 'استلم من التاجر'
                      : 'Picked Up from Merchant'}
                  </button>
                  <button
                    type="button"
                    className={`tavila-role-chip ${
                      ord.stage === 'on_the_way' ? 'active' : ''
                    }`}
                    onClick={() => updateOrderStage(ord.id, 'on_the_way')}
                  >
                    {isArabic ? 'في الطريق للعميل' : 'On the Way to Customer'}
                  </button>
                  <button
                    type="button"
                    className={`tavila-role-chip ${
                      ord.stage === 'delivered_to_customer' ? 'active' : ''
                    }`}
                    onClick={() =>
                      updateOrderStage(ord.id, 'delivered_to_customer')
                    }
                  >
                    {isArabic ? 'تم التسليم للعميل' : 'Delivered to Customer'}
                  </button>
                  <button
                    type="button"
                    className={`tavila-role-chip ${
                      ord.cashCollected ? 'active' : ''
                    }`}
                    onClick={() => updateOrderStage(ord.id, 'cash_collected')}
                  >
                    {isArabic ? 'تم تحصيل النقدية' : 'Cash Collected'}
                  </button>
                  <button
                    type="button"
                    className={`tavila-role-chip ${
                      ord.settledToManagement ? 'active' : ''
                    }`}
                    onClick={() =>
                      updateOrderStage(ord.id, 'settled_to_management_net_fee')
                    }
                  >
                    {isArabic
                      ? 'تمت التصفية للإدارة'
                      : 'Settled to Management'}
                  </button>
                  <button
                    type="button"
                    className="tavila-role-chip"
                    onClick={() => toggleHighlightOrder(ord.id)}
                  >
                    {highlightedOrderIds[ord.id]
                      ? isArabic
                        ? 'إلغاء التظليل'
                        : 'Unhighlight'
                      : isArabic
                        ? 'تظليل الطلب'
                        : 'Highlight'}
                  </button>
                </div>
              </div>
            ))
          ) : (
            <p style={{ color: '#6b7280', fontSize: 11.5 }}>
              {isArabic
                ? 'تم إيقاف استقبال إشعارات الطلبات للمندوب مؤقتاً.'
                : 'Courier order notifications are currently paused.'}
            </p>
          )}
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
                  ? 'إدارة مناديب الشركة والطلبات وتحصيل وتسوية المستحقات'
                  : 'Manage company couriers, orders, cash collection & settlement'}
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

          <input
            type="text"
            className="tavila-input"
            style={{ maxWidth: 260, marginBottom: 6 }}
            value={selectedDeliveryCompanyName}
            onChange={(e) => setSelectedDeliveryCompanyName(e.target.value)}
            placeholder={
              isArabic ? 'اسم شركة التوصيل' : 'Delivery company name'
            }
          />

          {deliveryOrders.map((ord) => (
            <div className="tavila-order-card" key={ord.id}>
              <div>
                <strong>{ord.id}</strong> — {ord.customerName} |{' '}
                {ord.courierName} | {isArabic ? 'القيمة:' : 'Amount:'}{' '}
                {ord.amount} | {isArabic ? 'التوصيل:' : 'Fee:'}{' '}
                {ord.deliveryFee}
              </div>
              <div className="tavila-role-row" style={{ marginTop: 5 }}>
                <button
                  type="button"
                  className={`tavila-role-chip ${
                    ord.cashCollected ? 'active' : ''
                  }`}
                  onClick={() => updateOrderStage(ord.id, 'cash_collected')}
                >
                  {isArabic ? 'تم تحصيل النقدية' : 'Cash Collected'}
                </button>
                <button
                  type="button"
                  className={`tavila-role-chip ${
                    ord.settledToManagement ? 'active' : ''
                  }`}
                  onClick={() =>
                    updateOrderStage(ord.id, 'settled_to_management_net_fee')
                  }
                >
                  {isArabic ? 'تمت التصفية للإدارة' : 'Settled to Management'}
                </button>
              </div>
            </div>
          ))}
        </section>
      )}

      {showNotificationsDrawer &&
        !activeRoleWorkspace &&
        customerSub.isVerified && (
          <CustomerNotificationsPage
            language={language}
            customerName={customerSub.name}
            customerPhone={customerSub.phone}
            orders={customerOrders}
            onClose={() => setShowNotificationsDrawer(false)}
            onSelectOrder={(ord) => {
              setShowNotificationsDrawer(false);
              setActiveOrderInvoice(ord as CustomerOrderRecord);
            }}
            onCancelOrder={handleCancelOrderWithinWindow}
            canCancelOrder={canCancelOrderWithin5Mins}
            getRemainingSeconds={getRemainingCancelSeconds}
            formatCountdown={formatCountdownMMSS}
            onReorderItems={handleReorderItems}
          />
        )}

      {showStorefrontHomeBlocks && (
        <>
          {/* فتحة البانر في الرئيسية اتشالت بقرار هشام: الإعلان يبقى كارت صغير وسط
              المنتجات جوه صفحة القسم، مش بلوك كبير فوق الصفحة. */}
          {activeCampaigns.length > 0 && (
            <section
              id="tavila-offers"
              className="tavila-campaigns-strip"
              aria-label="Campaigns & Offers"
            >
              {activeCampaigns.map((cmp) => (
                <button
                  type="button"
                  key={cmp.id}
                  className="tavila-campaign-card"
                  onClick={() => openCampaign(cmp)}
                >
                  <img
                    src={resolveSafeImage(
                      cmp.imageUrl || categoryImages[cmp.targetCategory],
                      LOGO_IMAGE
                    )}
                    alt={cmp.title}
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.src = LOGO_IMAGE;
                    }}
                  />
                  <div>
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
                        fontSize: 13.5,
                        fontWeight: 800,
                        color: '#14532d',
                        marginTop: 3
                      }}
                    >
                      {cmp.title}
                    </strong>
                    <span
                      style={{
                        display: 'block',
                        fontSize: 10,
                        color: '#6b7280',
                        marginTop: 1
                      }}
                    >
                      {cmp.subtitle}
                    </span>
                  </div>
                </button>
              ))}
            </section>
          )}

       {(() => {
         const visible = showcaseValues.filter(
           (sv) => sv.sectionKey !== 'banner'
         );
         const partner = visible.filter(
           (sv) => sv.sectionKey === 'partner_cta'
         );
         const rest = visible.filter((sv) => sv.sectionKey !== 'partner_cta');
         const out: React.ReactNode[] = [];
         rest.forEach((sv) => {
           out.push(renderShowcaseSectionByKey(sv.sectionKey));
           // بانر الشركاء بيتعرض بعد شبكة الأقسام، مش قبل الرفوف.
           if (sv.sectionKey === 'main_cats') {
             partner.forEach((pv) =>
               out.push(renderShowcaseSectionByKey(pv.sectionKey))
             );
           }
         });
         if (!rest.some((sv) => sv.sectionKey === 'main_cats')) {
           partner.forEach((pv) =>
             out.push(renderShowcaseSectionByKey(pv.sectionKey))
           );
         }
         return out;
       })()}
        </>
      )}

      {!activeRoleWorkspace &&
        !showOwnerRoleConfirmation &&
        currentPath === '/products' && (
          <section className="tavila-category-panel">
            <div className="tavila-section-head">
              <div>
                <h2>
                  {savingsOnly
                    ? isArabic
                      ? 'العروض'
                      : 'Offers'
                    : isArabic
                      ? 'كل المنتجات'
                      : 'All Products'}
                </h2>
                <p>
                  {formatDigits(
                    savingsOnly ? shownAllProducts.length : products.length,
                    language
                  )}{' '}
                  {isArabic ? 'منتج متاح' : 'products'}
                </p>
              </div>
              <button
                type="button"
                className="tavila-view-all"
                onClick={goToHome}
              >
                {translate(language, 'backToHome')}
              </button>
            </div>
            {shopPageSettings.showOffersStrip &&
              activeOfferRecords.length > 0 && (
                <div
                  dir={isArabic ? 'rtl' : 'ltr'}
                  style={{
                    display: 'flex',
                    gap: 8,
                    overflowX: 'auto',
                    paddingBottom: 6,
                    marginBottom: 10,
                    WebkitOverflowScrolling: 'touch'
                  }}
                >
                  {activeOfferRecords.map((offer) => (
                    <div
                      key={offer.id}
                      style={{
                        flex: '0 0 auto',
                        minWidth: 168,
                        border: '1px solid #fdba74',
                        background: '#fff7ed',
                        borderRadius: 12,
                        padding: '8px 10px'
                      }}
                    >
                      <div
                        style={{
                          fontSize: 10,
                          fontWeight: 800,
                          color: '#c2410c'
                        }}
                      >
                        {offer.type === 'coupon'
                          ? isArabic
                            ? 'كوبون'
                            : 'Coupon'
                          : offer.type === 'category'
                            ? isArabic
                              ? 'عرض قسم'
                              : 'Category offer'
                            : offer.type === 'merchant'
                              ? isArabic
                                ? 'عرض تاجر'
                                : 'Merchant offer'
                              : isArabic
                                ? 'عرض منتج'
                                : 'Product offer'}
                      </div>
                      <div
                        style={{
                          fontSize: 12,
                          fontWeight: 900,
                          color: '#252525',
                          lineHeight: 1.5
                        }}
                      >
                        {offer.label}
                      </div>
                      <div style={{ fontSize: 10, color: '#777', marginTop: 2 }}>
                        {isArabic ? 'لحد ' : 'Until '}
                        {formatDateShort(offer.endsAt)}
                        {offer.type === 'coupon' && offer.code
                          ? ` • ${offer.code}`
                          : ''}
                      </div>
                    </div>
                  ))}
                </div>
              )}

            {shopPageSettings.showReorderStrip &&
              customerOrders.length > 0 &&
              customerOrders[0].items.length > 0 && (
                <div
                  dir={isArabic ? 'rtl' : 'ltr'}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 8,
                    flexWrap: 'wrap',
                    border: '1px solid #bbf7d0',
                    background: '#f0fdf4',
                    borderRadius: 12,
                    padding: '9px 11px',
                    marginBottom: 10
                  }}
                >
                  <div style={{ fontSize: 11.5, fontWeight: 800, color: '#14532d' }}>
                    {isArabic
                      ? `اطلب تاني آخر طلب (${customerOrders[0].items.length} صنف)`
                      : `Reorder your last order (${customerOrders[0].items.length} items)`}
                    <div style={{ fontSize: 10.5, color: '#4b5563', fontWeight: 700 }}>
                      {isArabic ? 'طلب رقم ' : 'Order '}
                      {customerOrders[0].orderId}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      handleReorderItems(
                        customerOrders[0].items.map((it) => ({
                          id: it.id,
                          quantity: it.quantity
                        }))
                      )
                    }
                    style={{
                      padding: '8px 12px',
                      borderRadius: 10,
                      border: 'none',
                      background: '#14532d',
                      color: '#fff',
                      fontSize: 11.5,
                      fontWeight: 900
                    }}
                  >
                    {isArabic ? 'أضف للسلة' : 'Add to cart'}
                  </button>
                </div>
              )}

            <div style={{ position: 'relative', marginBottom: 10 }}>
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={
                  isArabic ? 'ابحث عن منتج أو قسم...' : 'Search products...'
                }
                aria-label={isArabic ? 'بحث فوري في المنتجات' : 'Search products'}
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  padding: '12px 14px',
                  borderRadius: 12,
                  border: '1px solid #f1e5dc',
                  background: '#fff',
                  color: '#252525',
                  fontSize: 13.5,
                  fontWeight: 700
                }}
              />
              {search.trim() && (
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 8,
                    marginTop: 6,
                    fontSize: 11.5,
                    fontWeight: 800,
                    color: '#14532d'
                  }}
                >
                  <span>
                    {isArabic
                      ? `${allProductsFiltered.length} نتيجة لـ "${search.trim()}"`
                      : `${allProductsFiltered.length} results for "${search.trim()}"`}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSearch('')}
                    style={{
                      padding: '5px 10px',
                      borderRadius: 9,
                      border: '1px solid #f1e5dc',
                      background: '#fff',
                      color: '#777',
                      fontSize: 11,
                      fontWeight: 800
                    }}
                  >
                    {isArabic ? 'مسح البحث' : 'Clear search'}
                  </button>
                </div>
              )}
            </div>

            <ShopFilterBar
              language={language}
              filters={shopFilters}
              onChange={setShopFilters}
              categories={shopCategories}
              merchants={shopMerchants}
              resultCount={
                (savingsOnly ? shownAllProducts : allProductsFiltered).length
              }
              activeSort={effectiveSort}
              bands={shopBands}
              showPrice={shopPageSettings.showPriceFilter}
              showCategory={shopPageSettings.showCategoryFilter}
              showMerchant={shopPageSettings.showMerchantFilter}
              showSort={shopPageSettings.showSortOptions}
            />
            {(savingsOnly ? shownAllProducts : allProductsFiltered).length === 0 ? (
              <div
                style={{
                  border: '1px dashed #f1e5dc',
                  borderRadius: 12,
                  padding: '14px 12px',
                  textAlign: 'center',
                  background: '#fffdfb'
                }}
              >
                <p style={{ color: '#666', fontSize: 12.5, lineHeight: 1.8, margin: 0 }}>
                  {savingsOnly
                    ? translate(language, 'savingsEmpty')
                    : isArabic
                      ? 'مفيش منتج مطابق للفلتر الحالي. جرّب توسّع نطاق السعر أو امسح الفلاتر.'
                      : 'No products match these filters. Try a wider price range or clear the filters.'}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setShopFilters({ ...EMPTY_SHOP_FILTERS });
                    if (savingsOnly) setSavingsOnly(false);
                  }}
                  style={{
                    marginTop: 8,
                    padding: '8px 14px',
                    borderRadius: 10,
                    border: '1px solid #14532d',
                    background: '#fff',
                    color: '#14532d',
                    fontSize: 12,
                    fontWeight: 900
                  }}
                >
                  {isArabic ? 'امسح الفلاتر' : 'Clear filters'}
                </button>
              </div>
            ) : (
              <>
              {anyRealSaving && (
                <button
                  type="button"
                  onClick={() => setSavingsOnly((v) => !v)}
                  style={{
                    marginBottom: 8,
                    padding: '6px 12px',
                    borderRadius: 999,
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: 'pointer',
                    border: savingsOnly ? '1px solid #ea580c' : '1px solid #f1e5dc',
                    background: savingsOnly ? '#fff0e5' : '#fff',
                    color: savingsOnly ? '#ea580c' : '#555'
                  }}
                >
                  {translate(language, 'savingsFilter')}
                </button>
              )}
              <div className="tavila-product-grid">
                {shownAllProducts.map((item, idx) => {
                  const deal = offerForProduct(
                    {
                      id: item.id,
                      category: item.category,
                      merchantId: item.merchantId ?? null,
                      price: item.price,
                      sectionId: item.sectionId ?? null
                    },
                    offerRecords
                  );
                  return (
                    <React.Fragment key={item.id}>
                      <ProductCardDetails
                        item={item}
                        language={language}
                        onAdd={addToCartQuick}
                        onDetails={openProductDetails}
          onGoToCategory={goToProductCategory}
                        onOpenPage={openProductPage}
                        quantityInCart={cart[item.id] || 0}
                      onDecrease={decreaseCartQuantity}
                        deal={
                          deal
                            ? { label: deal.offer.label, finalPrice: deal.finalPrice }
                            : null
                        }
                      />
                      {idx === 3 && renderInlineAdCard(item.id + '-ad')}
                    </React.Fragment>
                  );
                })}
              </div>
              </>
            )}
          </section>
        )}

      {showStorefrontCatalogSection && selectedCategory && (
        <section className="tavila-category-panel">
          <div className="tavila-section-head">
           <div>
              <h2>{getDisplayCategoryName(selectedCategory)}</h2>
              <p>
                {selectedSubcategory
                  ? `${selectedSubcategory} • ${formatDigits(categoryProductsFiltered.length, language)} ${
                      isArabic ? 'منتج' : 'items'
                    }`
                  : `${formatDigits(categoryProductsFiltered.length, language)} ${
                      isArabic ? 'منتج متاح' : 'products'
                    }`}
              </p>
            </div>
            <button
              type="button"
              className="tavila-view-all"
              onClick={closeCategory}
            >
              {translate(language, 'close')} <X size={13} />
            </button>
          </div>

          {(() => {
            const categoryAd = adFor('category_page');
            if (!categoryAd) return null;
            return renderAdBanner(categoryAd, 'tavila-category-ad', 'category-ad');
          })()}

          {availableSubcategories.length > 0 && (
  <div style={{ marginBottom: 12 }}>
    <input
      type="text"
      value={subcategorySearch}
      onChange={(event) => setSubcategorySearch(event.target.value)}
      placeholder={isArabic ? 'ابحث عن تقسيم فرعي...' : 'Search subcategories...'}
      style={{
        width: '100%',
        padding: '10px 12px',
        marginBottom: 10,
        border: '1px solid #ddd',
        borderRadius: 10,
        fontSize: 14,
        boxSizing: 'border-box',
      }}
    />

    <div
  style={{
    display: 'grid',
    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
    gap: 8,
    marginBottom: 12
  }}
>
<ShopTile
  name={isArabic ? 'كل المنتجات' : 'All products'}
  count={categoryProductsFiltered.length}
  fromPrice={(() => {
    const prices = categoryProductsFiltered
      .map((item) => item.price)
      .filter((price): price is number => typeof price === 'number' && price > 0);
    return prices.length ? Math.min(...prices) : null;
  })()}
  image={
    categoryImages[normalizeMergedCategory(selectedCategory || '')] || LOGO_IMAGE
  }
  selected={selectedSubcategory === null}
  onClick={() => {
    setSelectedSubcategory(null);
    setSubcategorySearch('');
  }}
  onImageError={handleTileImageError}
/>

  {availableSubcategories
    .filter((subName) =>
      normalizeSubcategoryKey(subName).includes(
        normalizeSubcategoryKey(subcategorySearch)
      )
    )
    .map((subName) => {
  const isSelected =
    normalizeSubcategoryKey(selectedSubcategory || '') ===
    normalizeSubcategoryKey(subName);

  const previewProduct = products.find(
        (item) =>
          item.category === normalizeMergedCategory(selectedCategory || '') &&
          normalizeSubcategoryKey(item.subcategory || '') ===
            normalizeSubcategoryKey(subName) &&
          item.image
      );

  const subItems = products.filter(
    (item) =>
      item.category === normalizeMergedCategory(selectedCategory || '') &&
      normalizeSubcategoryKey(item.subcategory || '') ===
        normalizeSubcategoryKey(subName)
  );

      return (
        <ShopTile
          key={subName}
          name={subName}
          count={subItems.length}
          fromPrice={(() => {
            const prices = subItems
              .map((item) => item.price)
              .filter((price): price is number => typeof price === 'number' && price > 0);
            return prices.length ? Math.min(...prices) : null;
          })()}
          image={
            previewProduct?.image ||
            subcategoryImages[subName] ||
            categoryImages[normalizeMergedCategory(selectedCategory || '')] ||
            LOGO_IMAGE
          }
          selected={isSelected}
          onClick={() => {
            setSelectedSubcategory(subName);
            setSubcategorySearch('');

            requestAnimationFrame(() => {
              requestAnimationFrame(() => {
                document
                  .querySelector('.tavila-product-grid')
                  ?.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                  });
              });
            });
          }}
          onImageError={handleTileImageError}
        />
      );
    })}
</div>
  </div>
)}
            <ShopFilterBar
              language={language}
              filters={shopFilters}
              onChange={setShopFilters}
              categories={[]}
              merchants={shopMerchants}
              resultCount={categoryProductsFiltered.length}
              activeSort={effectiveSort}
              bands={shopBands}
              showPrice={shopPageSettings.showPriceFilter}
              showCategory={shopPageSettings.showCategoryFilter}
              showMerchant={shopPageSettings.showMerchantFilter}
              showSort={shopPageSettings.showSortOptions}
            />
            {categoryProductsFiltered.length === 0 ? (
            <p style={{ color: '#666', fontSize: 12 }}>
              {isArabic
                ? 'لا توجد منتجات مطابقة للتصفية الحالية.'
                : 'No products match the current filter.'}
            </p>
          ) : (
            <>
              {anyRealSaving && (
                <button
                  type="button"
                  onClick={() => setSavingsOnly((v) => !v)}
                  style={{
                    marginBottom: 8,
                    padding: '6px 12px',
                    borderRadius: 999,
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: 'pointer',
                    border: savingsOnly
                      ? '1px solid #ea580c'
                      : '1px solid #f1e5dc',
                    background: savingsOnly ? '#fff0e5' : '#fff',
                    color: savingsOnly ? '#ea580c' : '#555'
                  }}
                >
                  {translate(language, 'savingsFilter')}
                </button>
              )}
              <div className="tavila-product-grid">
                {shownProducts.map((item, idx) => (
                  <React.Fragment key={item.id}>
                    <ProductCardDetails
                      item={item}
                      language={language}
                      onAdd={addToCartQuick}
                      onDetails={openProductDetails}
          onGoToCategory={goToProductCategory}
                      onOpenPage={openProductPage}
                      quantityInCart={cart[item.id] || 0}
                      onDecrease={decreaseCartQuantity}
                    />
                    {idx === 3 && renderInlineAdCard(item.id + '-ad')}
                  </React.Fragment>
                ))}
              </div>
            </>
          )}

        </section>
      )}

      {!activeRoleWorkspace &&
        !showOwnerRoleConfirmation &&
        currentPath === '/products' && (
          <div className="tavila-couriers-strip">
            <img
              src="/banners/couriers-strip.png"
              alt={
                isArabic
                  ? 'انضمام شركات التوصيل - بأنحاء الجمهورية مع تافيلا TAVILA: صورة ظلية لمندوب توصيل على دراجة في شارع عند الغروب'
                  : 'Join TAVILA delivery companies - across the governorate: a delivery rider silhouette on a scooter in a street at dusk'
              }
              width={1600}
              height={400}
              loading="lazy"
            />
          </div>
        )}

      {panelFeedback && (
        <div
          className="tavila-workspace-box"
          style={{ borderColor: '#f97316', background: '#fff7ed' }}
        >
          <strong style={{ color: '#9a3412', fontSize: 12 }}>
            {panelFeedback}
          </strong>
        </div>
      )}

      {cancelNoticeMsg && (
        <div
          className="tavila-workspace-box"
          style={{ borderColor: '#16a34a', background: '#f0fdf4' }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 8
            }}
          >
            <strong style={{ color: '#14532d', fontSize: 12 }}>
              {cancelNoticeMsg}
            </strong>
            <button
              type="button"
              className="tavila-role-chip"
              onClick={() => setCancelNoticeMsg('')}
            >
              {isArabic ? 'إغلاق' : 'Close'}
            </button>
          </div>
        </div>
      )}

      {showCart && (
        <div
          className="tavila-cart-overlay"
          onClick={() => setShowCart(false)}
          role="presentation"
        >
        <section
          ref={cartSectionRef}
          className="tavila-cart-sheet"
          role="dialog"
          aria-modal="true"
          aria-label={translate(language, 'shoppingCart')}
          onClick={(event) => event.stopPropagation()}
        >
          <div className="tavila-cart-sheet-head">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 7,
                minWidth: 0
              }}
            >
              <h2
                style={{
                  margin: 0,
                  color: '#14532d',
                  fontSize: 16,
                  fontWeight: 900
                }}
              >
                {translate(language, 'shoppingCart')}
              </h2>
              <span className="tavila-cart-sheet-count">
                {formatCount(cartCount, language)} {isArabic ? 'صنف' : 'items'}
              </span>
            </div>
            <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
              {cartItems.length > 0 && (
                <button
                  type="button"
                  className="tavila-role-chip"
                  style={{
                    borderColor: '#fca5a5',
                    color: '#b91c1c',
                    background: '#fef2f2'
                  }}
                  onClick={clearCartCompletely}
                >
                  {isArabic ? 'تفريغ السلة' : 'Clear Cart'}
                </button>
              )}
              <button
                type="button"
                className="tavila-cart-close"
                onClick={() => setShowCart(false)}
                aria-label={isArabic ? 'إغلاق السلة' : 'Close cart'}
                title={isArabic ? 'إغلاق السلة' : 'Close cart'}
              >
                <X size={16} />
              </button>
            </div>
          </div>

          <div className="tavila-cart-sheet-body">
            {cartToast && (
              <CartToast
                key={`sheet-${cartToast.seq}`}
                toast={cartToast}
                onDismiss={dismissCartToast}
              />
            )}

          {cartItems.length > 0 && (
          <div
            style={{
              marginBottom: 8,
              padding: '8px 10px',
              borderRadius: 10,
              border: `1px solid ${isCartMinimumMet ? '#86efac' : '#fed7aa'}`,
              background: isCartMinimumMet ? '#f0fdf4' : '#fff7ed'
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 6,
                fontSize: 11.5,
                fontWeight: 800,
                color: isCartMinimumMet ? '#14532d' : '#9a3412'
              }}
            >
              <span>
                {isArabic ? 'السلة جاهزة للإتمام' : 'Cart ready for checkout'}
              </span>
              <span>{minimumProgressPercent}%</span>
            </div>

            <div
              style={{
                height: 6,
                borderRadius: 999,
                background: '#ffedd5',
                overflow: 'hidden',
                marginTop: 5
              }}
            >
              <div
                style={{
                  width: `${minimumProgressPercent}%`,
                  height: '100%',
                  borderRadius: 999,
                  background: isCartMinimumMet
                    ? 'linear-gradient(90deg, #16a34a, #14532d)'
                    : 'linear-gradient(90deg, #f97316, #ea580c)',
                  transition: 'width 0.25s ease'
                }}
              />
            </div>

            {!isCartMinimumMet && quickBoostProduct && (
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 6,
                  marginTop: 6,
                  fontSize: 11
                }}
              >
                <span
                  style={{
                    color: '#4b5563',
                    fontWeight: 700,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    flexWrap: 'wrap',
                    minWidth: 0
                  }}
                >
                  <span>{isArabic ? 'إضافة سريعة:' : 'Quick add:'}</span>
                  <strong>{quickBoostProduct.name}</strong>
                  <span style={{ color: '#c2410c', fontWeight: 900 }}>
                    {formatMoney(language, quickBoostCharged)}
                  </span>
                  {quickBoostHasOffer && (
                    <span
                      style={{
                        color: '#9ca3af',
                        textDecoration: 'line-through',
                        fontSize: 10.5
                      }}
                    >
                      {formatMoney(language, quickBoostBase as number)}
                    </span>
                  )}
                </span>
                <button
                  type="button"
                  className="tavila-role-chip active"
                  onClick={() => addToCart(quickBoostProduct.id)}
                >
                  + {isArabic ? 'أضف الآن' : 'Add'}
                </button>
              </div>
            )}
          </div>

          )}

          {cartItems.length === 0 ? (
            <div className="tavila-cart-empty">
              <ShoppingCart size={26} />
              <strong>{isArabic ? 'سلتك فاضية' : 'Your cart is empty'}</strong>
              <span>
                {isArabic
                  ? 'أضف أي منتج وهتلاقيه هنا.'
                  : 'Add any product and it shows up here.'}
              </span>
              <button
                type="button"
                className="tavila-primary"
                style={{ minHeight: 42, padding: '0 18px', marginTop: 4 }}
                onClick={() => setShowCart(false)}
              >
                {isArabic ? 'تصفح المنتجات' : 'Browse products'}
              </button>
            </div>
          ) : (
            <>
              {cartItems.map((item) => (
                <div className="tavila-cart-line" key={item.id}>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 7,
                      minWidth: 0
                    }}
                  >
                    <img
                      src={resolveSafeImage(
                        item.image,
                        PRODUCT_IMAGE_PLACEHOLDER
                      )}
                      alt={item.name}
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.src = PRODUCT_IMAGE_PLACEHOLDER;
                      }}
                      style={{
                        width: 38,
                        height: 38,
                        borderRadius: 8,
                        objectFit: 'cover',
                        flexShrink: 0
                      }}
                    />
                    <div>
                      <strong style={{ fontSize: 12 }}>{item.name}</strong>
                      <div style={{ fontSize: 11, color: item.price === null ? '#b45309' : '#666' }}>
                        {item.price === null
                          ? isArabic
                            ? 'سعر اليوم — يتأكد من الفرع'
                            : "Today's price — confirmed by the branch"
                          : offerPriceFor(item) !== null &&
                              offerPriceFor(item) !== item.price
                            ? `${formatMoney(
                                language,
                                offerPriceFor(item) as number
                              )} • كان ${formatMoney(language, item.price)}`
                            : formatMoney(language, item.price)}
                      </div>
                    </div>
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'flex-end',
                      gap: 3,
                      flex: '0 0 auto'
                    }}
                  >
                    <div className="tavila-quantity">
                      <button
                        type="button"
                        onClick={() => changeQuantity(item.id, -1)}
                        aria-label={isArabic ? 'تقليل الكمية' : 'Decrease'}
                        disabled={(cart[item.id] || 0) <= 1}
                      >
                        <Minus size={13} />
                      </button>
                      <span>{formatCount(cart[item.id] || 0, language)}</span>
                      <button
                        type="button"
                        onClick={() => changeQuantity(item.id, 1)}
                        aria-label={isArabic ? 'زيادة الكمية' : 'Increase'}
                      >
                        <Plus size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.id)}
                        aria-label={
                          isArabic ? `حذف ${item.name}` : `Remove ${item.name}`
                        }
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                    {item.price !== null && (
                      <span
                        style={{
                          fontSize: 10.5,
                          fontWeight: 800,
                          color: '#14532d',
                          whiteSpace: 'nowrap'
                        }}
                      >
                        {formatCount(cart[item.id] || 0, language)} ×{' '}
                        {formatMoney(
                          language,
                          (offerPriceFor(item) ?? item.price) as number
                        )}{' '}
                        ={' '}
                        {formatMoney(
                          language,
                          ((offerPriceFor(item) ?? item.price) as number) *
                            (cart[item.id] || 0)
                        )}
                      </span>
                    )}
                  </div>
                </div>
              ))}
              {cartWarning && (
                <p style={{ color: '#b91c1c', fontSize: 11.5, marginTop: 6 }}>
                  {cartWarning}
                </p>
              )}
              <button
                type="button"
                className="tavila-view-all"
                style={{ marginTop: 10 }}
                onClick={() => {
                  setShowCart(false);
                  setPanelFeedback('');
                  setBottomPanel('payment');
                }}
              >
                <CreditCard size={13} /> {translate(language, 'paymentMethods')}
              </button>
            </>
          )}
          </div>

          {cartItems.length > 0 && (
            <div className="tavila-cart-sheet-foot">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'baseline',
                  justifyContent: 'space-between',
                  gap: 8
                }}
              >
                <span style={{ fontSize: 12, color: '#4b5563', fontWeight: 800 }}>
                  {translate(language, 'total')}
                </span>
                <strong
                  style={{
                    fontSize: 17,
                    fontWeight: 900,
                    color: '#14532d',
                    fontVariantNumeric: 'tabular-nums'
                  }}
                >
                  {knownTotal > 0
                    ? formatMoney(language, knownTotal)
                    : isArabic
                      ? 'يتحدد عند التجهيز'
                      : 'Confirmed at packing'}
                </strong>
              </div>
              {pendingPriceCount > 0 && (
                <div style={{ fontSize: 11, color: '#b45309', marginTop: 3 }}>
                  {isArabic
                    ? `يوجد ${pendingPriceCount} صنف بسعر اليوم، ومش محسوب في الإجمالي.`
                    : `${pendingPriceCount} item(s) at today's price, not counted in the total.`}
                </div>
              )}
              <button
                type="button"
                className="tavila-primary"
                style={{
                  width: '100%',
                  minHeight: 44,
                  marginTop: 8,
                  color: '#fff',
                  visibility: 'visible'
                }}
                onClick={goToCheckout}
              >
                {savedDeliveryProfile
                  ? isArabic
                    ? 'اطلب في خطوة واحدة'
                    : 'One-step checkout'
                  : translate(language, 'proceedToCheckout') ||
                    (language === 'ar'
                      ? 'استكمال بيانات الطلب'
                      : 'Continue to Checkout')}
              </button>
              {savedDeliveryProfile && (
                <p
                  style={{
                    fontSize: 11,
                    color: '#4b5563',
                    margin: '6px 2px 0',
                    lineHeight: 1.7
                  }}
                >
                  {isArabic ? 'بياناتك المحفوظة: ' : 'Saved details: '}
                  <strong>
                    {savedDeliveryProfile.name} • {savedDeliveryProfile.phone}
                  </strong>
                  {' — '}
                  {profileAddressLine(savedDeliveryProfile)}
                  <br />
                  {isArabic
                    ? 'هتفتح صفحة الطلب على الملخص مباشرة وتضغط اعتماد.'
                    : 'Checkout opens on the summary; one tap to confirm.'}
                </p>
              )}
            </div>
          )}
        </section>
        </div>
      )}

      {selectedCampaign && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 10045,
            background: '#fffaf5',
            overflowY: 'auto',
            padding: '16px 14px 90px'
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 14
            }}
          >
            <h2
              style={{
                color: '#14532d',
                fontSize: 17,
                margin: 0,
                fontWeight: 900
              }}
            >
              {isArabic ? 'تفاصيل العرض' : 'Offer Details'}
            </h2>

            <button
              type="button"
              className="tavila-view-all"
              onClick={() => setSelectedCampaign(null)}
            >
              {isArabic ? 'رجوع' : 'Back'} <X size={14} />
            </button>
          </div>

          <div
            style={{
              background: '#fff',
              border: '1px solid #fed7aa',
              borderRadius: 16,
              padding: 12,
              boxShadow: '0 3px 12px #14532d0d'
            }}
          >
            <img
              src={resolveSafeImage(
                selectedCampaign.imageUrl,
                LOGO_IMAGE
              )}
              alt={selectedCampaign.title}
              style={{
                width: '100%',
                height: 210,
                objectFit: 'cover',
                borderRadius: 12
              }}
              onError={(event) => {
                event.currentTarget.src = LOGO_IMAGE;
              }}
            />

            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 7,
                marginTop: 12
              }}
            >
              <span className="tavila-campaign-badge">
                <Tag size={11} /> {selectedCampaign.badgeText}
              </span>

              {selectedCampaign.discountLabel && (
                <span className="tavila-campaign-discount">
                  {selectedCampaign.discountLabel}
                </span>
              )}
            </div>

            <h2
              style={{
                color: '#14532d',
                fontSize: 17,
                lineHeight: 1.5,
                margin: '12px 0 7px'
              }}
            >
              {selectedCampaign.title}
            </h2>

            <p
              style={{
                color: '#666',
                fontSize: 13,
                lineHeight: 1.8,
                margin: '0 0 14px'
              }}
            >
              {selectedCampaign.subtitle}
            </p>

            <div
              style={{
                background: '#f0fdf4',
                borderRadius: 10,
                padding: 11,
                marginBottom: 14
              }}
            >
              <strong
                style={{
                  color: '#14532d',
                  fontSize: 12
                }}
              >
                {isArabic ? 'القسم المرتبط بالعرض' : 'Related category'}
              </strong>

              <div
                style={{
                  color: '#555',
                  fontSize: 12,
                  marginTop: 5
                }}
              >
                {getDisplayCategoryName(
                  selectedCampaign.targetCategory
                )}
              </div>
            </div>

            <button
              type="button"
              className="tavila-primary"
              style={{ width: '100%', minHeight: 44 }}
              onClick={browseCampaignProducts}
            >
              {isArabic
                ? 'تصفح المنتجات المرتبطة بالعرض'
                : 'Browse Related Products'}
            </button>
          </div>
        </div>
      )}

      {selectedProduct && (
        <div
          className="tavila-panel-backdrop"
          onClick={closeProductDetails}
          style={{ zIndex: 10040 }}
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
                selectedProduct.image,
                PRODUCT_IMAGE_PLACEHOLDER
              )}
              alt={selectedProduct.name}
              loading="lazy"
              onError={(e) => {
                e.currentTarget.src = PRODUCT_IMAGE_PLACEHOLDER;
              }}
              style={{
                width: '100%',
                maxHeight: 210,
                objectFit: 'contain',
                borderRadius: 10,
                background: '#fafafa'
              }}
            />
            <div style={{ marginTop: 8, fontSize: 12.5 }}>
              {selectedProduct.price === null ? (
                <span
                  style={{
                    display: 'inline-block',
                    padding: '4px 12px',
                    borderRadius: 999,
                    background: '#fde9d7',
                    color: '#b45309',
                    fontSize: 12.5,
                    fontWeight: 800
                  }}
                >
                  {isArabic ? 'حسب سعر اليوم' : 'Price of the day'}
                </span>
              ) : (
                <strong>{formatMoney(language, selectedProduct.price)}</strong>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                const targetId = selectedProduct.id;
                closeProductDetails();
                openProductPage(targetId);
              }}
              style={{
                width: '100%',
                marginTop: 8,
                padding: '9px 12px',
                borderRadius: 10,
                border: '1px solid #ece6da',
                background: '#ffffff',
                color: '#14532d',
                fontSize: 12.5,
                fontWeight: 800,
                cursor: 'pointer'
              }}
            >
              {isArabic ? 'افتح صفحة المنتج' : 'Open product page'}
            </button>
            
            <div
              style={{
                marginTop: 10,
                padding: 10,
                borderRadius: 10,
                background: '#f9fafb',
                color: '#444',
                fontSize: 12,
                lineHeight: 1.9,
                textAlign: 'right'
              }}
            >
              <strong style={{ color: '#14532d' }}>
                {isArabic ? 'وصف المنتج' : 'Product description'}
              </strong>
              <p style={{ margin: '4px 0' }}>
                {selectedProduct.description ||
                  (isArabic ? 'لا يوجد وصف إضافي' : 'No additional description')}
              </p>

              {selectedProduct.brand &&
                selectedProduct.brand !== 'تافيلا' && (
                  <div>
                    <strong>{isArabic ? 'الماركة: ' : 'Brand: '}</strong>
                    {selectedProduct.brand}
                  </div>
                )}

              {selectedProduct.variant &&
                selectedProduct.variant !== selectedProduct.description && (
                  <div>
                    <strong>{isArabic ? 'المواصفات: ' : 'Specifications: '}</strong>
                    {selectedProduct.variant}
                  </div>
                )}

              {selectedProduct.packSize && (
                <div>
                  <strong>{isArabic ? 'الحجم/العبوة: ' : 'Size/Pack: '}</strong>
                  {selectedProduct.packSize}
                </div>
              )}
              <div
                style={{
                  marginTop: 6,
                  padding: '7px 9px',
                  borderRadius: 8,
                  background: '#f0fdf4',
                  border: '1px solid #bbf7d0',
                  color: '#166534',
                  fontWeight: 800
                }}
              >
                <strong>
                  {isArabic ? 'المخزون: ' : 'Stock: '}
                </strong>
                {selectedProduct.merchantOffers &&
                selectedProduct.merchantOffers.length > 0
                  ? selectedProduct.merchantOffers.reduce(
                      (total, offer) =>
                        total + Math.max(0, Number(offer.stockCount) || 0),
                      0
                    )
                  : typeof selectedProduct.stockCount === 'number'
                    ? formatDigits(selectedProduct.stockCount, language)
                    : isArabic
                      ? 'الكمية غير محددة'
                      : 'Quantity not specified'}
              </div>
              <div>
                <strong>{isArabic ? 'القسم: ' : 'Category: '}</strong>
                {selectedProduct.category}
                {' • '}
                {selectedProduct.subcategory}
              </div>
            </div>

            {selectedProduct.merchantOffers &&
              selectedProduct.merchantOffers.length > 0 && (
                <div
                  style={{
                    marginTop: 12,
                    padding: 10,
                    border: '1px solid #e5e7eb',
                    borderRadius: 12,
                    background: '#fff'
                  }}
                >
                  <h3
                    style={{
                      margin: '0 0 9px',
                      color: '#14532d',
                      fontSize: 14,
                      fontWeight: 900
                    }}
                  >
                    {isArabic ? 'عروض الشركاء' : 'Partner offers'}
                  </h3>

                {selectedProduct.merchantOffers.map((offer) => {
                  const statusText =
                    offer.availability === 'available'
                      ? isArabic ? 'متاح' : 'Available'
                      : offer.availability === 'out_of_stock'
                        ? isArabic ? 'نفد المخزون' : 'Out of stock'
                        : offer.availability === 'coming_soon'
                          ? isArabic ? 'قريباً' : 'Coming soon'
                          : isArabic ? 'حسب سعر اليوم' : 'Price of the day';

                  const statusColor =
                    offer.availability === 'available'
                      ? '#15803d'
                      : offer.availability === 'out_of_stock'
                        ? '#dc2626'
                        : '#b45309';

                  return (
                    <div
                      key={offer.id}
                      style={{
                        padding: 10,
                        marginBottom: 8,
                        borderRadius: 9,
                        background: '#f9fafb',
                        border: '1px solid #f0f0f0'
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: 8,
                          flexWrap: 'wrap'
                        }}
                      >
                        <strong style={{ color: '#14532d', fontSize: 12 }}>
                          {isArabic ? 'عرض شريك معتمد' : 'Verified partner offer'}
                        </strong>
                        <strong style={{ color: statusColor, fontSize: 11 }}>
                          {statusText}
                        </strong>
                      </div>

                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          gap: 8,
                          flexWrap: 'wrap',
                          marginTop: 7,
                          fontSize: 12
                        }}
                      >
                        <strong style={{ color: '#ea580c' }}>
                          {offer.price !== null
                            ? formatMoney(language, offer.price)
                            : isArabic
                              ? 'حسب سعر اليوم'
                              : 'Price of the day'}
                        </strong>
                        <span style={{ color: '#555' }}>
                          {isArabic ? 'المخزون: ' : 'Stock: '}
                          {formatDigits(offer.stockCount, language)}
                        </span>
                      </div>
                    </div>
                  );
                })}
                </div>
              )}

            {canAddToCart(selectedProduct) && (
            <div
              style={{
                marginTop: 12,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 10
              }}
            >
              <strong style={{ color: '#14532d', fontSize: 13 }}>
                {isArabic ? 'الكمية' : 'Quantity'}
              </strong>
              <div className="tavila-quantity">
                <button
                  type="button"
                  onClick={() =>
                    setSheetQuantity((value) => Math.max(1, value - 1))
                  }
                  aria-label={isArabic ? 'تقليل الكمية' : 'Decrease quantity'}
                  disabled={sheetQuantity <= 1}
                >
                  <Minus size={13} />
                </button>
                <strong
                  style={{
                    minWidth: 24,
                    textAlign: 'center',
                    color: '#14532d',
                    fontSize: 13
                  }}
                >
                  {sheetQuantity}
                </strong>
                <button
                  type="button"
                  onClick={() =>
                    setSheetQuantity((value) => Math.min(99, value + 1))
                  }
                  aria-label={isArabic ? 'زيادة الكمية' : 'Increase quantity'}
                  disabled={sheetQuantity >= 99}
                >
                  <Plus size={13} />
                </button>
              </div>
            </div>
            )}

            {canAddToCart(selectedProduct) ? (
              <button
                type="button"
                className="tavila-primary"
                style={{ width: '100%', marginTop: 8 }}
                onClick={() => {
                  addToCart(selectedProduct.id, sheetQuantity);
                  closeProductDetails();
                }}
              >
                {translate(language, 'addToCart')}
              </button>
            ) : (
              <div
                style={{
                  width: '100%',
                  marginTop: 8,
                  padding: '10px 12px',
                  borderRadius: 10,
                  background: '#f7f4ee',
                  border: '1px solid #ece6da',
                  color: '#8a7f6b',
                  fontSize: 12,
                  fontWeight: 800,
                  textAlign: 'center'
                }}
              >
                {selectedProduct.price === null
                  ? isArabic
                    ? 'سعر اليوم — يتأكد من الفرع'
                    : 'Price being set. Available to order soon.'
                  : isArabic
                    ? 'غير متوفر حالياً'
                    : 'Currently unavailable'}
              </div>
            )}
          </div>
        </div>
      )}

      {/* الفاتورة ما بتظهرش غير لطلب اتسجل على السيرفر فعلاً: شرط واحد بس،
          ومفيش نسخة تانية من الشرط في أي مكان. */}
      {activeOrderInvoice && activeOrderInvoice.serverStatus === 'saved' && (
        <div
          className="tavila-panel-backdrop"
          onClick={() => {
            setActiveOrderInvoice(null);
            setShowOrderSuccessModal(false);
          }}
          style={{ zIndex: 10050 }}
        >
          <div className="tavila-panel" onClick={(e) => e.stopPropagation()}>
            <div className="tavila-section-head">
              <div>
                <h2>
                  {showOrderSuccessModal
                    ? isArabic
                      ? `تم إرسال طلبك بنجاح! شكراً لثقتك يا ${
                          customerSub.name || 'عميلنا العزيز'
                        }`
                      : `Order Submitted! Thank you, ${
                          customerSub.name || 'Valued Customer'
                        }`
                    : activeOrderInvoice.status === 'failed'
                      ? isArabic
                        ? 'إشعار فشل إتمام الطلب'
                        : 'Order Failure Notification'
                      : isArabic
                        ? 'فاتورة الطلب ومتابعة التنفيذ'
                        : 'Order Invoice & Tracking'}
                </h2>
                <p>
                  {isArabic ? 'رقم الطلب:' : 'Order #'}
                  <strong>{activeOrderInvoice.orderId}</strong> •{' '}
                  {activeOrderInvoice.createdAt}
                </p>
              </div>
              <p style={{ color: '#166534', fontWeight: 800 }}>
                {isArabic ? 'الطلب متسجل على السيرفر ومحفوظ.' : 'Order saved on the server.'}
              </p>
              <button
                type="button"
                className="tavila-view-all"
                onClick={() => {
                  setActiveOrderInvoice(null);
                  setShowOrderSuccessModal(false);
                }}
              >
                {translate(language, 'close')} <X size={13} />
              </button>
            </div>

            {activeOrderInvoice.status === 'failed' ? (
              <div
                className="tavila-order-card"
                style={{ background: '#fef2f2', borderColor: '#fecaca' }}
              >
                <strong style={{ color: '#b91c1c' }}>
                  {isArabic
                    ? 'تعذر إتمام الطلب:'
                    : 'Unable to complete order:'}
                </strong>{' '}
                {activeOrderInvoice.failureReason}
                <div style={{ marginTop: 6 }}>
                  <button
                    type="button"
                    className="tavila-primary"
                    onClick={() => {
                      setActiveOrderInvoice(null);
                      setShowOrderSuccessModal(false);
                      navigateToPath('/checkout');
                    }}
                  >
                    {isArabic ? 'إعادة المحاولة الآن' : 'Retry Now'}
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div
                  className="tavila-order-card"
                  style={{ background: '#fff' }}
                >
                  <div>
                    <strong>
                      {isArabic ? 'العميل:' : 'Customer:'}
                    </strong>{' '}
                    {activeOrderInvoice.customerName}
                  </div>
                  <div>
                    <strong>
                      {isArabic ? 'العنوان:' : 'Address:'}
                    </strong>{' '}
                    {activeOrderInvoice.deliveryAddress}
                  </div>
                  <div>
                    <strong>
                      {isArabic ? 'الموقع الجغرافي:' : 'Geo Location:'}
                    </strong>{' '}
                    {activeOrderInvoice.geoLocationText}
                  </div>
                  <div>
                    <strong>
                      {isArabic ? 'طريقة الدفع:' : 'Payment:'}
                    </strong>{' '}
                    {activeOrderInvoice.paymentMethod}
                  </div>
                  <div style={{ marginTop: 6 }}>
                    <strong>
                      {isArabic ? 'الأصناف:' : 'Items:'}
                    </strong>
                    {activeOrderInvoice.items.map((it, i) => (
                      <div key={i}>
                        • {it.name} × {it.quantity} —{' '}
                        {it.price === null
                          ? isArabic
                            ? 'حسب سعر اليوم'
                            : 'Price of the day'
                          : formatMoney(language, it.price * it.quantity)}
                      </div>
                    ))}
                  </div>
                  <div style={{ marginTop: 6 }}>
                    {isArabic ? 'المجموع الفرعي:' : 'Subtotal:'}{' '}
                    {formatMoney(language, activeOrderInvoice.subtotal)} |{' '}
                    {(activeOrderInvoice.commissionTotal ?? 0) > 0 && (
                      <>
                        {isArabic ? 'العمولة:' : 'Commission:'}{' '}
                        {formatMoney(language, activeOrderInvoice.commissionTotal ?? 0)} |{' '}
                      </>
                    )}
                    {isArabic ? 'التوصيل:' : 'Delivery:'}{' '}
                    {formatMoney(language, activeOrderInvoice.deliveryFee)} |{' '}
                    <strong>
                      {isArabic ? 'الإجمالي:' : 'Total:'}{' '}
                      {formatMoney(language, activeOrderInvoice.total)}
                    </strong>
                  </div>
                </div>

                {canCancelOrderWithin5Mins(activeOrderInvoice) && (
                  <div
                    className="tavila-order-card"
                    style={{ background: '#fff7ed', borderColor: '#fb923c' }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 8,
                        flexWrap: 'wrap'
                      }}
                    >
                      <div>
                        <strong style={{ color: '#9a3412' }}>
                          {isArabic
                            ? 'إلغاء الطلب متاح خلال أول ٥ دقائق من تأكيد الطلب'
                            : 'Order cancellation available within first 5 minutes'}
                        </strong>
                        <div style={{ fontSize: 11, color: '#7c2d12' }}>
                          {isArabic ? 'الوقت المتبقي:' : 'Remaining time:'}{' '}
                          <strong>
                            {formatCountdownMMSS(
                              getRemainingCancelSeconds(activeOrderInvoice)
                            )}
                          </strong>
                        </div>
                      </div>
                      <button
                        type="button"
                        className="tavila-role-chip"
                        style={{
                          background: '#dc2626',
                          color: '#fff',
                          borderColor: '#dc2626'
                        }}
                        onClick={() =>
                          handleCancelOrderWithinWindow(
                            activeOrderInvoice.orderId
                          )
                        }
                      >
                        {isArabic ? 'إلغاء الطلب الآن' : 'Cancel Order Now'}
                      </button>
                    </div>
                  </div>
                )}

                <div
                  className="tavila-order-card"
                  style={{ background: '#fffaf5' }}
                >
                  <strong>
                    {isArabic
                      ? 'تأكيد وتعديل بيانات التسليم والملاحظات'
                      : 'Confirm & Update Delivery Details & Notes'}
                  </strong>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr',
                      gap: 6,
                      marginTop: 6
                    }}
                  >
                    <input
                      type="text"
                      className="tavila-input"
                      value={confirmForm.governorate}
                      onChange={(e) =>
                        setConfirmForm((p) => ({
                          ...p,
                          governorate: e.target.value
                        }))
                      }
                      placeholder={isArabic ? 'المحافظة' : 'Governorate'}
                    />
                    <input
                      type="text"
                      className="tavila-input"
                      value={confirmForm.city}
                      onChange={(e) =>
                        setConfirmForm((p) => ({ ...p, city: e.target.value }))
                      }
                      placeholder={isArabic ? 'المدينة' : 'City'}
                    />
                    <input
                      type="text"
                      className="tavila-input"
                      value={confirmForm.district}
                      onChange={(e) =>
                        setConfirmForm((p) => ({
                          ...p,
                          district: e.target.value
                        }))
                      }
                      placeholder={isArabic ? 'الحي' : 'District'}
                    />
                    <input
                      type="text"
                      className="tavila-input"
                      value={confirmForm.streetOrArea}
                      onChange={(e) =>
                        setConfirmForm((p) => ({
                          ...p,
                          streetOrArea: e.target.value
                        }))
                      }
                      placeholder={isArabic ? 'الشارع أو المنطقة' : 'Street / Area'}
                    />
                  </div>
                  <input
                    type="text"
                    className="tavila-input"
                    style={{ marginTop: 6 }}
                    value={confirmForm.detailedAddress}
                    onChange={(e) =>
                      setConfirmForm((p) => ({
                        ...p,
                        detailedAddress: e.target.value
                      }))
                    }
                    placeholder={
                      isArabic
                        ? 'العنوان التفصيلي (عقار / دور / شقة / علامة مميزة)'
                        : 'Detailed address'
                    }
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
                      type="tel"
                      className="tavila-input"
                      value={confirmForm.phone}
                      onChange={(e) =>
                        setConfirmForm((p) => ({
                          ...p,
                          phone: e.target.value
                        }))
                      }
                      placeholder={isArabic ? 'رقم الهاتف' : 'Phone number'}
                    />
                    <input
                      type="text"
                      className="tavila-input"
                      value={confirmForm.notes}
                      onChange={(e) =>
                        setConfirmForm((p) => ({ ...p, notes: e.target.value }))
                      }
                      placeholder={
                        isArabic ? 'ملاحظات للمندوب أو التاجر' : 'Order notes'
                      }
                    />
                  </div>
                  <button
                    type="button"
                    className="tavila-primary"
                    style={{ width: '100%', marginTop: 8 }}
                    onClick={handleSaveOrderDeliveryDetails}
                  >
                    {isArabic
                      ? 'حفظ بيانات العنوان والهاتف والملاحظات'
                      : 'Save Delivery Details & Notes'}
                  </button>
                  {confirmSavedNotice && (
                    <div
                      style={{
                        marginTop: 6,
                        color: '#15803d',
                        fontWeight: 700
                      }}
                    >
                      {confirmSavedNotice}
                    </div>
                  )}
                </div>

                <div
                  className="tavila-order-card"
                  style={{ background: '#fff' }}
                >
                  <strong>
                    {isArabic ? 'مراحل تنفيذ الطلب:' : 'Order Progress:'}
                  </strong>
                  {activeOrderInvoice.steps.map((st, idx) => (
                    <div key={idx} style={{ marginTop: 4 }}>
                      {st.completed ? '✅' : '⏳'}{' '}
                      <strong>{isArabic ? st.labelAr : st.labelEn}</strong>
                      {st.timestamp ? ` — ${st.timestamp}` : ''}
                    </div>
                  ))}
                </div>
              </>
            )}

            <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
              <button
                type="button"
                className="tavila-primary"
                style={{ flex: 1 }}
                onClick={() => {
                  const lastSec = activeOrderInvoice.lastSectionBeforeOrder;
                  setActiveOrderInvoice(null);
                  setShowOrderSuccessModal(false);
                  if (
                    lastSec &&
                    lastSec !== 'الرئيسية' &&
                    lastSec !== 'Home'
                  ) {
                    openCategory(lastSec);
                  } else {
                    goToHome();
                  }
                }}
              >
                {isArabic
                  ? 'العودة إلى القسم أو الصفحة الرئيسية'
                  : 'Back to Section or Home'}
              </button>
            </div>
          </div>
        </div>
      )}

      {bottomPanel && (
        <div
          className="tavila-panel-backdrop"
          onClick={() => setBottomPanel(null)}
        >
          <div className="tavila-panel" onClick={(e) => e.stopPropagation()}>
            <div className="tavila-section-head">
              <h2>
                
                {bottomPanel === 'account'
                  ? translate(language, 'myAccount')
                  : bottomPanel === 'sections'
                    ? translate(language, 'sections')
                    : bottomPanel === 'payment'
                      ? translate(language, 'paymentMethods')
                    : bottomPanel === 'service'
                      ? isArabic
                        ? 'اطلب فني'
                        : 'Request a technician'
                    : bottomPanel === 'merchant_login'
                        ? isArabic
                          ? 'تسجيل دخول التاجر'
                          : 'Merchant Login'
                        : isArabic
                          ? 'اشتراك الشركاء (تاجر • مندوب • شركة توصيل • كول سنتر)'
                          : 'Partner Subscription'}

                    </h2>
              <button
                type="button"
                className="tavila-view-all"
                onClick={() => setBottomPanel(null)}
              >
                {translate(language, 'close')} <X size={13} />
              </button>
            </div>

            {bottomPanel === 'account' && (
              <>
                {customerConfirmedWelcome && customerSub.isVerified ? (
                  <div className="tavila-welcome-card">
                    <div
                      style={{
                        fontSize: 16,
                        fontWeight: 800,
                        color: '#111111'
                      }}
                    >
                      {isArabic
                        ? customerSub.name.trim()
                          ? `أهلاً ${getFirstNameOnly(customerSub.name)} في TAVILA`
                          : 'أهلاً بك في TAVILA'
                        : customerSub.name.trim()
                          ? `Welcome ${getFirstNameOnly(customerSub.name)} to TAVILA`
                          : 'Welcome to TAVILA'}
                    </div>
                    <div style={{ fontSize: 12.5, color: '#252525' }}>
                      {isArabic
                        ? 'تم تأكيد دخولك بنجاح.'
                        : 'Your entry is confirmed.'}
                    </div>
                    <button
                      type="button"
                      className="tavila-primary"
                      style={{ marginTop: 2 }}
                      onClick={() => {
                        setCustomerConfirmedWelcome(false);
                        setBottomPanel(null);
                        goToHome();
                      }}
                    >
                      {isArabic ? 'يلا نبدأ' : "Let's start"}
                    </button>
                  </div>
                ) : (
                  <form
                    onSubmit={handleCustomerSubscribe}
                    className="tavila-account-sheet"
                    style={{ display: 'grid', gap: 10 }}
                  >
                    <div>
                      <div
                        style={{
                          fontSize: 16,
                          fontWeight: 900,
                          color: '#14532d'
                        }}
                      >
                        {isArabic ? 'حسابك في تافيلا' : 'Your TAVILA account'}
                      </div>
                      <p
                        style={{
                          margin: '4px 0 0',
                          fontSize: 12,
                          lineHeight: 1.7,
                          color: '#777777'
                        }}
                      >
                        {isArabic
                          ? 'اكتب بياناتك مرة واحدة، وطلبك يوصل لعنوانك على طول.'
                          : 'Enter your details once and your order goes straight to your address.'}
                      </p>
                    </div>

                    {[
                      {
                        key: 'name',
                        label: isArabic ? 'الاسم بالكامل' : 'Full name',
                        required: true,
                        type: 'text',
                        placeholder: isArabic ? 'اكتب اسمك بالكامل' : 'Type your full name',
                        value: customerSub.name,
                        onChange: (v: string) =>
                          setCustomerSub((prev) => ({ ...prev, name: v }))
                      },
                      {
                        key: 'phone',
                        label: isArabic ? 'رقم الموبايل' : 'Mobile number',
                        required: true,
                        type: 'tel',
                        placeholder: '01xxxxxxxxx',
                        value: customerSub.phone,
                        onChange: (v: string) =>
                          setCustomerSub((prev) => ({ ...prev, phone: v }))
                      },
                      {
                        key: 'address',
                        label: isArabic ? 'العنوان بالتفصيل' : 'Full address',
                        required: true,
                        type: 'text',
                        placeholder: isArabic
                          ? 'المحافظة، المدينة، الشارع، رقم العمارة'
                          : 'Governorate, city, street, building',
                        value: customerSub.address,
                        onChange: (v: string) =>
                          setCustomerSub((prev) => ({ ...prev, address: v }))
                      },
                      {
                        key: 'email',
                        label: isArabic ? 'البريد الإلكتروني (اختياري)' : 'Email (optional)',
                        required: false,
                        type: 'email',
                        placeholder: 'name@example.com',
                        value: customerSub.email,
                        onChange: (v: string) =>
                          setCustomerSub((prev) => ({ ...prev, email: v }))
                      }
                    ].map((field) => (
                      <label key={field.key} style={{ display: 'grid', gap: 5 }}>
                        <span
                          style={{
                            fontSize: 12,
                            fontWeight: 800,
                            color: '#252525'
                          }}
                        >
                          {field.label}
                          {field.required && (
                            <span style={{ color: '#f97316' }}> *</span>
                          )}
                        </span>
                        <input
                          type={field.type}
                          required={field.required}
                          className="tavila-input"
                          value={field.value}
                          onChange={(e) => field.onChange(e.target.value)}
                          placeholder={field.placeholder}
                        />
                      </label>
                    ))}

                    {panelFeedback && (
                      <div
                        role="alert"
                        style={{
                          fontSize: 12,
                          fontWeight: 700,
                          color: '#b91c1c',
                          background: '#fef2f2',
                          border: '1px solid #fecaca',
                          borderRadius: 10,
                          padding: '8px 10px'
                        }}
                      >
                        {panelFeedback}
                      </div>
                    )}

                    <button
                      type="submit"
                      className="tavila-primary"
                      style={{ whiteSpace: 'nowrap' }}
                    >
                      {isArabic ? 'حفظ البيانات والمتابعة' : 'Save and continue'}
                    </button>

                    <p
                      style={{
                        margin: 0,
                        fontSize: 11.5,
                        lineHeight: 1.7,
                        color: '#777777',
                        textAlign: 'center'
                      }}
                    >
                      {isArabic
                        ? 'بياناتك بتتحفظ على جهازك للطلب بس، ومش بتظهر لحد.'
                        : 'Your details stay on your device for ordering only.'}
                    </p>
                  </form>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setBottomPanel(null);
                    openPartnerSubscription();
                  }}
                  style={{
                    marginTop: 12,
                    width: '100%',
                    padding: '11px 12px',
                    border: '1px solid #f1e5dc',
                    borderRadius: 12,
                    background: '#ffffff',
                    color: '#14532d',
                    fontSize: 12.5,
                    fontWeight: 800,
                    cursor: 'pointer',
                    whiteSpace: 'nowrap'
                  }}
                >
                  {isArabic
                    ? 'عندك نشاط تجاري؟ سجّل كشريك مع تافيلا'
                    : 'Have a business? Join TAVILA as a partner'}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const target = (customerSub.email || '').trim();
                    setStaffCodeEmail(target);
                    setStaffCodeOpen(true);
                  }}
                  style={{
                    marginTop: 8,
                    width: '100%',
                    padding: '10px 12px',
                    border: 0,
                    background: 'transparent',
                    color: '#777',
                    fontSize: 11.5,
                    cursor: 'pointer'
                  }}
                >
                  {isArabic
                    ? 'عندك كود دخول على بريدك؟ اكتبه هنا'
                    : 'Have a sign-in code in your inbox? Enter it'}
                </button>

                {!isStandaloneApp && (
                  <div
                    style={{
                      marginTop: 10,
                      padding: 12,
                      border: '1px solid #f1e5dc',
                      borderRadius: 14,
                      background: '#fffdfb',
                      display: 'grid',
                      gap: 6
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => void handleTavilaInstall()}
                      style={{
                        width: '100%',
                        padding: '11px 12px',
                        border: 0,
                        borderRadius: 10,
                        background: '#14532d',
                        color: '#ffffff',
                        fontSize: 13,
                        fontWeight: 800,
                        cursor: 'pointer'
                      }}
                    >
                      {isArabic ? 'ثبّت التطبيق' : 'Install app'}
                    </button>
                    <p
                      style={{
                        margin: 0,
                        fontSize: 11.5,
                        color: '#777',
                        lineHeight: 1.7,
                        textAlign: 'center'
                      }}
                    >
                      {isArabic
                        ? 'ثبّت تافيلا على شاشتك، تفتحها في ثانية من غير ما تدوّر على الرابط.'
                        : 'Install TAVILA on your home screen and open it in a second.'}
                    </p>
                {installStepsOpen && (
                  <div
                    style={{
                      marginTop: 8,
                      display: 'grid',
                      gap: 8,
                      background: '#ffffff',
                      border: '1px solid #f1e5dc',
                      borderRadius: 12,
                      padding: 10
                    }}
                  >
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      <span
                        style={{
                          width: 26,
                          height: 26,
                          borderRadius: 999,
                          background: '#dcfce7',
                          color: '#14532d',
                          display: 'grid',
                          placeItems: 'center',
                          fontWeight: 800,
                          fontSize: 12
                        }}
                      >
                        1
                      </span>
                      <span style={{ fontSize: 12, fontWeight: 800 }}>
                        {isArabic ? 'اضغط زرار المشاركة تحت في سفاري' : 'Tap the Share button in Safari'}
                      </span>
                      <Share size={18} color="#14532d" style={{ marginInlineStart: 'auto' }} />
                    </div>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      <span
                        style={{
                          width: 26,
                          height: 26,
                          borderRadius: 999,
                          background: '#fff0e5',
                          color: '#ea580c',
                          display: 'grid',
                          placeItems: 'center',
                          fontWeight: 800,
                          fontSize: 12
                        }}
                      >
                        2
                      </span>
                      <span style={{ fontSize: 12, fontWeight: 800 }}>
                        {isArabic ? 'اختار «إضافة إلى الشاشة الرئيسية»' : 'Choose “Add to Home Screen”'}
                      </span>
                      <PlusSquare size={18} color="#ea580c" style={{ marginInlineStart: 'auto' }} />
                    </div>
                    <span style={{ fontSize: 11, color: '#777', lineHeight: 1.7 }}>
                      {isArabic
                        ? 'وبعدها «إضافة» — تافيلا تظهر على شاشتك زي أي تطبيق. على أندرويد أو الكمبيوتر: من قائمة المتصفح اختار «تثبيت».'
                        : 'Then tap Add. On Android or desktop: browser menu, then Install.'}
                    </span>
                  </div>
                )}
                  </div>
                )}
              </>
            )}
            
            {bottomPanel === 'merchant_login' && (
              <React.Suspense fallback={null}>
                <LazyPartnerLoginSheet
                  language={language}
                  identifier={merchantLoginIdentifier}
                  onIdentifierChange={setMerchantLoginIdentifier}
                  password={merchantLoginPassword}
                  onPasswordChange={setMerchantLoginPassword}
                  onSubmit={handleMerchantLogin}
                  onClose={() => setBottomPanel(null)}
                  onJoin={() => {
                    setPanelFeedback('');
                    setBottomPanel('partner');
                  }}
                />
              </React.Suspense>
            )}

            {bottomPanel === 'sections' && (
              <>
                <p
                  style={{
                    margin: '0 0 8px',
                    fontSize: 11.5,
                    fontWeight: 800,
                    color: '#777'
                  }}
                >
                  {isArabic
                    ? `${arabicDigits(filteredCategories.length)} قسم`
                    : `${filteredCategories.length} sections`}
                </p>
                <div className="tavila-sections-sheet-grid">
                  {filteredCategories.map((category) => {
                    const readySubs =
                      sectionReadyCounts.get(
                        normalizeMergedCategory(category.name)
                      )?.size || 0;
                    const hasReady = readySubs > 0;
                    return (
                      <button
                        type="button"
                        className={`tavila-category-tile ${
                          category.name === 'الماركت' ? 'market-center-tile' : ''
                        }${hasReady ? '' : ' section-not-ready'}`}
                        key={category.name}
                        aria-disabled={!hasReady}
                        onClick={() => {
                          if (!hasReady) return;
                          setBottomPanel(null);
                          openCategory(category.name);
                        }}
                      >
                        <img
                          src={getDisplayCategoryPhoto(category.name)}
                          alt={getDisplayCategoryName(category.name)}
                          loading="lazy"
                          onError={handleTileImageError}
                        />
                        <strong>{getDisplayCategoryName(category.name)}</strong>
                        <small>
                          {hasReady
                            ? isArabic
                              ? `${arabicDigits(readySubs)} قسم فرعي`
                              : `${readySubs} subcategories`
                            : isArabic
                              ? 'قريباً'
                              : 'Coming soon'}
                        </small>
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            {bottomPanel === 'payment' && (
              <div style={{ display: 'grid', gap: 6 }}>
                {paymentMethodChoices.map((pm) => (
                  <button
                    type="button"
                    key={pm.id}
                    disabled={!pm.available}
                    className={`tavila-payment-choice ${
                      selectedPaymentMethod === pm.id ? 'selected' : ''
                    }`}
                    style={
                      pm.available
                        ? undefined
                        : { opacity: 0.55, cursor: 'not-allowed' }
                    }
                    onClick={() => {
                      if (pm.available) setSelectedPaymentMethod(pm.id);
                    }}
                  >
                    <span>
                      {isArabic ? pm.ar : pm.en}
                      {pm.available
                        ? ''
                        : isArabic
                          ? ' — لسه مش متاح'
                          : ' — not available yet'}
                    </span>
                    <span>{selectedPaymentMethod === pm.id ? '✓' : ''}</span>
                  </button>
                ))}
                <div
                  style={{
                    fontSize: 11,
                    color: '#777777',
                    lineHeight: 1.8,
                    marginTop: 2
                  }}
                >
                  {isArabic
                    ? 'الدفع عند الاستلام شغال دلوقتي: بتستلم وتدفع كاش للمندوب. الدفع بالبطاقة أو المحفظة لسه مش متاح، وبيتفتح لما يبقى فيه بوابة دفع موصولة.'
                    : 'Cash on delivery is the only method live now. Card and wallet are not available until a payment gateway is connected.'}
                </div>

                {(selectedPaymentMethod === 'visa' ||
                  selectedPaymentMethod === 'mastercard' ||
                  selectedPaymentMethod === 'meeza') && (
                  <>
                    <input
                      type="text"
                      className="tavila-input"
                      value={paymentCardNumber}
                      onChange={(e) => setPaymentCardNumber(e.target.value)}
                      placeholder={
                        isArabic ? 'رقم البطاقة البنكية' : 'Card Number'
                      }
                    />
                    <input
                      type="text"
                      className="tavila-input"
                      value={paymentCardExpiry}
                      onChange={(e) => setPaymentCardExpiry(e.target.value)}
                      placeholder={
                        isArabic ? 'تاريخ الانتهاء MM/YY' : 'Expiry MM/YY'
                      }
                    />
                    <label
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                        fontSize: 11,
                        fontWeight: 700
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={cardEnabledForLater}
                        onChange={(e) =>
                          setCardEnabledForLater(e.target.checked)
                        }
                      />
                      <span>
                        {isArabic
                          ? 'تفعيل البطاقة للطلبات اللاحقة'
                          : 'Enable card for future orders'}
                      </span>
                    </label>
                  </>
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
                        ? 'رقم المحفظة أو حساب InstaPay'
                        : 'Wallet or InstaPay Phone'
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
                  onClick={() => setBottomPanel(null)}
                >
                  {isArabic ? 'حفظ وسيلة الدفع' : 'Save Payment Method'}
                </button>
              </div>
            )}

            {bottomPanel === 'service' && (
              <div style={{ display: 'grid', gap: 10 }}>
                <div style={{ display: 'grid', gap: 6 }}>
                  <strong style={{ fontSize: 13, color: '#14532d' }}>
                    {isArabic ? 'المهمة إيه؟' : 'What do you need?'}
                  </strong>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {HOME_SERVICE_TRADES.map((trade) => {
                      const active = serviceTradeId === trade.id;
                      return (
                        <button
                          key={trade.id}
                          type="button"
                          onClick={() => setServiceTradeId(trade.id)}
                          style={{
                            padding: '8px 12px',
                            borderRadius: 999,
                            border: active ? '1px solid #14532d' : '1px solid #f1e5dc',
                            background: active ? '#dcfce7' : '#fff',
                            color: active ? '#14532d' : '#252525',
                            fontSize: 12,
                            fontWeight: 800,
                            cursor: 'pointer'
                          }}
                        >
                          {tradeLabel(trade.id, language)}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <input
                  className="tavila-input"
                  type="text"
                  value={serviceName}
                  onChange={(e) => setServiceName(e.target.value)}
                  placeholder={isArabic ? 'اسمك' : 'Your name'}
                />
                <input
                  className="tavila-input"
                  type="tel"
                  value={serviceMobile}
                  onChange={(e) => setServiceMobile(e.target.value)}
                  placeholder={isArabic ? 'رقم الموبايل' : 'Mobile number'}
                  dir="ltr"
                />
                <input
                  className="tavila-input"
                  type="text"
                  value={serviceAddress}
                  onChange={(e) => setServiceAddress(e.target.value)}
                  placeholder={
                    isArabic ? 'العنوان: الشارع - رقم العقار - الدور' : 'Address: street, building, floor'
                  }
                />
                <input
                  className="tavila-input"
                  type="text"
                  value={servicePreferred}
                  onChange={(e) => setServicePreferred(e.target.value)}
                  placeholder={isArabic ? 'وقت مناسب (اختياري)' : 'Preferred time (optional)'}
                />
                <input
                  className="tavila-input"
                  type="text"
                  value={serviceNotes}
                  onChange={(e) => setServiceNotes(e.target.value)}
                  placeholder={isArabic ? 'تفاصيل المشكلة (اختياري)' : 'Details (optional)'}
                />

                {serviceFeedback ? (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 8,
                      padding: '10px 12px',
                      borderRadius: 14,
                      fontSize: 12.5,
                      fontWeight: 700,
                      lineHeight: 1.8,
                      background: serviceFeedbackTone === 'success' ? '#ecfdf3' : '#fef2f2',
                      border:
                        serviceFeedbackTone === 'success'
                          ? '1px solid #bbf7d0'
                          : '1px solid #fecaca',
                      color: serviceFeedbackTone === 'success' ? '#128c4a' : '#b91c1c'
                    }}
                  >
                    <span>{serviceFeedback}</span>
                  </div>
                ) : null}

                <button
                  type="button"
                  onClick={(event) => void handleServiceRequestSubmit(event)}
                  className="tavila-primary"
                  disabled={serviceBusy}
                  style={serviceBusy ? { opacity: 0.6 } : undefined}
                >
                  {serviceBusy
                    ? isArabic
                      ? 'بنبعت الطلب…'
                      : 'Sending…'
                    : isArabic
                      ? 'ابعت الطلب'
                      : 'Send request'}
                </button>

                <p style={{ fontSize: 11, color: '#777', lineHeight: 1.8, margin: 0 }}>
                  {isArabic
                    ? 'بنبعت اسمك ورقمك وعنوانك لفريق تافيلا عشان يكلموك على نفس الطلب. مفيش دفع أونلاين هنا؛ السعر بيتفق عليه قبل الشغل.'
                    : 'Your name, number and address go to the TAVILA team so they can call you. No online payment here; the price is agreed before the work.'}
                </p>
              </div>
            )}

            {bottomPanel === 'partner' && (
              <React.Suspense fallback={null}>
                <LazyPartnerSignupSheet
                  language={language}
                  role={partnerRole}
                  onRoleChange={setPartnerRole}
                  name={partnerName}
                  onNameChange={setPartnerName}
                  email={partnerEmail}
                  onEmailChange={setPartnerEmail}
                  password={partnerPassword}
                  onPasswordChange={setPartnerPassword}
                  phone={partnerPhone}
                  onPhoneChange={setPartnerPhone}
                  whatsapp={partnerWhatsapp}
                  onWhatsappChange={setPartnerWhatsapp}
                  storeName={partnerStoreName}
                  onStoreNameChange={setPartnerStoreName}
                  address={partnerAddress}
                  onAddressChange={setPartnerAddress}
                  vehicleType={vehicleType}
                  onVehicleTypeChange={setVehicleType}
                  code={partnerCodeInput}
                  onCodeChange={setPartnerCodeInput}
                  feedback={panelFeedback}
                  feedbackTone={partnerFeedbackTone}
                  serviceTrade={partnerServiceTrade}
                  onServiceTradeChange={setPartnerServiceTrade}
                  demoCode={
                    partnerRole === 'call_center_partner'
                      ? undefined
                      : undefined
                  }
                  idCardImage={idCardImage}
                  onIdCardChange={setIdCardImage}
                  extraDocImage={callCenterExtraDocImage}
                  onExtraDocChange={setCallCenterExtraDocImage}
                  commercialRegisterImage={commercialRegisterImage}
                  onCommercialRegisterChange={setCommercialRegisterImage}
                  driverLicenseImage={driverLicenseImage}
                  onDriverLicenseChange={setDriverLicenseImage}
                  vehicleLicenseImage={vehicleLicenseImage}
                  onVehicleLicenseChange={setVehicleLicenseImage}
                  applicationReference={partnerApplication?.reference}
                  statusLookupInput={statusLookupInput}
                  onStatusLookupInputChange={(value) => {
                    setStatusLookupInput(value);
                    setStatusLookupResult('');
                  }}
                  statusLookupResult={statusLookupResult}
                  onStatusLookup={handleApplicationStatusLookup}
                  onApplyWhatsApp={handleApplyOnWhatsApp}
                  onSubmit={handlePartnerSubmit}
                  onClose={() => setBottomPanel(null)}
                  onOpenLogin={() => {
                    setPanelFeedback(
                      isArabic
                        ? 'مفيش دخول للشركاء من هنا. لو طلبك اتقبل بيوصلك كود ولينك على واتساب.'
                        : 'No partner login here. If your request is accepted, your code and link arrive on WhatsApp.'
                    );
                  }}
                />
              </React.Suspense>
            )}
          </div>
        </div>
      )}

      {!showCart && showSearchIcon && showSearch && (
        <div className="tavila-floating-search-panel">
          <GlobalProductSearch
            products={products}
            onSelectProduct={selectProductFromSearch}
            onBrowseCategory={browseSearchProductCategory}
            onShowSimilar={showSimilarSearchProducts}
            onOpenShop={(id) => navigateToPath(`/shop/${encodeURIComponent(id)}`)}
          />
        </div>
      )}

            {!showCart && showSearchIcon && !currentPath.startsWith('/product/') && (
        <button
          type="button"
          className="tavila-floating-search"
          onClick={() => setShowSearch((open) => !open)}
          aria-label={translate(language, 'search')}
        >
          <Search size={17} />
        </button>
      )}

      <div className="tavila-search-box">
        <h2>{translate(language, 'searchForProduct')}</h2>
        <GlobalProductSearch
          products={products}
          onSelectProduct={selectProductFromSearch}
          onBrowseCategory={browseSearchProductCategory}
          onShowSimilar={showSimilarSearchProducts}
          onOpenShop={(id) => navigateToPath(`/shop/${encodeURIComponent(id)}`)}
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
          <div>{translate(language, 'easyDelivery')}</div>
          <p>{translate(language, 'toYourAddress')}</p>
        </div>
        <div>
          <ShieldCheck size={20} style={{ color: '#16a34a' }} />
          <div>{translate(language, 'shopWithConfidence')}</div>
          <p>{translate(language, 'moreChoices')}</p>
        </div>
        {parsedCustomerServicePhone.isValid && (
          <a
            href={parsedCustomerServicePhone.telHref}
            className="tavila-care-tile"
          >
            <Headset size={20} style={{ color: '#ea580c' }} />
            <div>{translate(language, 'customerService')}</div>
            <p style={{ direction: 'ltr', unicodeBidi: 'plaintext' }}>
              {customerServicePhone}
            </p>
          </a>
        )}
        {parsedWhatsappSupport.isValid && (
          <a
            href={`https://wa.me/${parsedWhatsappSupport.e164.replace('+', '')}?text=${encodeURIComponent(
              translate(language, 'whatsappDefaultGreeting')
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="tavila-whatsapp-tile"
          >
            <PhoneCall size={20} style={{ color: '#16a34a' }} />
            <div>{translate(language, 'whatsappButtonLabel')}</div>
            <p>{whatsappSupportNumber}</p>
          </a>
        )}
      </section>

      {customerConfirmedWelcome &&
        customerSub.isVerified &&
        bottomPanel === null && (
          <div
            dir={isArabic ? 'rtl' : 'ltr'}
            role="dialog"
            aria-label={isArabic ? 'أهلاً بك في تافيلا' : 'Welcome to TAVILA'}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 10040,
              background: 'rgba(255,255,255,0.42)',
              backdropFilter: 'blur(7px)',
              WebkitBackdropFilter: 'blur(7px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 16
            }}
          >
            <div
              style={{
                width: '100%',
                maxWidth: 380,
                background: '#ffffff',
                border: '1.5px solid #f97316',
                borderRadius: 0,
                padding: '22px 18px',
                textAlign: 'center',
                display: 'grid',
                gap: 10,
                boxShadow: '0 18px 44px rgba(20,83,45,0.18)'
              }}
            >
              <div style={{ fontSize: 17, fontWeight: 800, color: '#111111' }}>
                {isArabic
                  ? customerSub.name.trim()
                    ? `أهلاً ${getFirstNameOnly(customerSub.name)} في TAVILA`
                    : 'أهلاً بك في TAVILA'
                  : customerSub.name.trim()
                    ? `Welcome ${getFirstNameOnly(customerSub.name)} to TAVILA`
                    : 'Welcome to TAVILA'}
              </div>
              <div style={{ fontSize: 12.5, color: '#111111' }}>
                {isArabic ? 'تم تأكيد دخولك بنجاح.' : 'Your entry is confirmed.'}
              </div>
              <button
                type="button"
                className="tavila-primary"
                style={{ marginTop: 6 }}
                onClick={() => {
                  setCustomerConfirmedWelcome(false);
                  goToHome();
                }}
              >
                {isArabic ? 'يلا نبدأ' : "Let's start"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setCustomerConfirmedWelcome(false);
                  setStaffCodeEmail((customerSub.email || '').trim());
                  setStaffCodeOpen(true);
                }}
                style={{
                  background: 'transparent',
                  border: 0,
                  color: '#777777',
                  fontSize: 11.5,
                  cursor: 'pointer',
                  padding: 4
                }}
              >
                {isArabic
                  ? 'عندك كود دخول على بريدك؟ اكتبه هنا'
                  : 'Have a sign-in code in your inbox? Enter it'}
              </button>
            </div>
          </div>
        )}

      {staffCodeOpen && (
        <StaffCodeEntry
          email={staffCodeEmail || customerSub.email}
          onClose={() => setStaffCodeOpen(false)}
          onVerified={() => {
            setStaffCodeOpen(false);
            window.location.assign('/enter/admin');
          }}
        />
      )}

      {showInstallCard && (
        <div
          dir={isArabic ? 'rtl' : 'ltr'}
          role="dialog"
          aria-label={isArabic ? 'تثبيت تافيلا' : 'Install TAVILA'}
          style={{
            position: 'fixed',
            bottom: 78,
            left: 12,
            right: 12,
            zIndex: 10030,
            maxWidth: 420,
            margin: '0 auto',
            borderRadius: 16,
            overflow: 'hidden',
            background: '#ffffff',
            border: '1px solid #ececec',
            borderTop: '3px solid #14532d',
            boxShadow: '0 14px 34px rgba(0,0,0,0.14)'
          }}
        >
          <div
            style={{
              position: 'relative',
              background: '#ffffff',
              padding: '14px 16px 10px',
              maxWidth: 640,
              margin: '0 auto',
              color: '#111111'
            }}
          >
            <button
              type="button"
              aria-label={isArabic ? 'إغلاق' : 'Close'}
              onClick={dismissInstallCard}
              style={{
                position: 'absolute',
                top: 10,
                insetInlineEnd: 10,
                width: 28,
                height: 28,
                borderRadius: 999,
                border: '1px solid #e5e5e5',
                background: '#ffffff',
                color: '#777777',
                fontSize: 15,
                lineHeight: 1,
                cursor: 'pointer'
              }}
            >
              ×
            </button>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <img
                src={LOGO_IMAGE}
                alt="TAVILA"
                style={{
                  width: 38,
                  height: 38,
                  objectFit: 'contain',
                  borderRadius: 0,
                  background: 'transparent',
                  padding: 0
                }}
              />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div
                  style={{
                    fontSize: 10.5,
                    fontWeight: 800,
                    color: '#14532d',
                    letterSpacing: 0.6
                  }}
                >
                  {isArabic ? 'تطبيق تافيلا' : 'TAVILA app'}
                </div>
                <strong
                  style={{
                    display: 'block',
                    fontSize: 17,
                    lineHeight: 1.35,
                    marginTop: 2,
                    color: '#111111',
                    whiteSpace: 'normal'
                  }}
                >
                  {isArabic
                    ? 'ثبّت تافيلا على شاشتك'
                    : 'Add TAVILA to your screen'}
                </strong>
              </div>
            </div>
            <p
              style={{
                margin: '8px 0 0',
                fontSize: 12.5,
                lineHeight: 1.7,
                color: '#555555'
              }}
            >
              {isArabic
                ? 'تفتح من غير متصفح، سلتك زي ما هي، والمتجر يفتح أسرع.'
                : 'Opens without a browser, your cart stays put, and the store loads faster.'}
            </p>
          </div>

          <div
            style={{
              padding: '4px 16px 16px',
              background: '#ffffff',
              maxWidth: 640,
              margin: '0 auto'
            }}
          >
            <div
              style={{
                display: 'flex',
                gap: 8,
                marginBottom: 12,
                flexWrap: 'wrap'
              }}
            >
              {(isArabic
                ? ['أيقونة على الشاشة', 'يفتح أسرع', 'بدون تحميل']
                : ['Home icon', 'Opens faster', 'No download']
              ).map((chip) => (
                <span
                  key={chip}
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    color: '#444444',
                    background: '#f6f6f6',
                    border: '1px solid #ececec',
                    borderRadius: 999,
                    padding: '5px 10px',
                    whiteSpace: 'nowrap'
                  }}
                >
                  {chip}
                </span>
              ))}
            </div>

            <button
              type="button"
              onClick={handleTavilaInstall}
              style={{
                width: '100%',
                padding: '13px 16px',
                border: 0,
                borderRadius: 12,
                background: '#c2410c',
                color: '#ffffff',
                fontSize: 14,
                fontWeight: 800,
                cursor: 'pointer',
                whiteSpace: 'nowrap'
              }}
            >
              {isArabic ? 'ثبّت الآن' : 'Install now'}
            </button>

            <button
              type="button"
              onClick={() => setShowInstallHelp((value) => !value)}
              style={{
                marginTop: 8,
                width: '100%',
                padding: '9px 10px',
                border: '1px solid #ececec',
                borderRadius: 12,
                background: '#ffffff',
                color: '#555555',
                fontSize: 12,
                fontWeight: 600,
                cursor: 'pointer',
                whiteSpace: 'nowrap'
              }}
            >
              {isArabic ? 'تثبيت يدوي' : 'Install manually'}
            </button>
            <button
              type="button"
              onClick={dismissInstallCard}
              style={{
                marginTop: 6,
                width: '100%',
                padding: '6px 10px',
                border: 0,
                background: 'transparent',
                color: '#999999',
                fontSize: 11.5,
                fontWeight: 600,
                cursor: 'pointer',
                whiteSpace: 'nowrap'
              }}
            >
              {isArabic ? 'إغلاق' : 'Close'}
            </button>

            {showInstallHelp && (
              <div
                style={{
                  marginTop: 10,
                  padding: 10,
                  borderRadius: 12,
                  background: '#f6f6f6',
                  color: '#444444',
                  fontSize: 12,
                  lineHeight: 1.8
                }}
              >
                {isArabic
                  ? 'Android: من قائمة المتصفح ⋮ اختر «إضافة إلى الشاشة الرئيسية». iPhone: زر المشاركة ثم «إضافة إلى الشاشة الرئيسية». الكمبيوتر: من قائمة المتصفح اختر «تثبيت» أو «إنشاء اختصار».'
                  : 'Android: browser menu, Add to Home screen. iPhone: Share, then Add to Home Screen. Desktop: browser menu, Install or Create shortcut.'}
              </div>
            )}
          </div>
        </div>
      )}
      <footer className="tavila-footer">
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: 6,
            marginBottom: 8
          }}
        >
          {LEGAL_LINKS.map((link) => (
            <button
              key={link.slug}
              type="button"
              onClick={() => navigateToPath(`/${link.slug}`)}
              style={{
                border: '1px solid #f1e5dc',
                background: '#fffaf6',
                borderRadius: 999,
                padding: '5px 11px',
                fontSize: 11,
                fontWeight: 800,
                color: '#7a5b3a',
                cursor: 'pointer'
              }}
            >
              {isArabic ? link.ar : link.en}
            </button>
          ))}
        </div>
        <strong>TAVILA</strong> •{' '}
        {translate(language, 'footerTagline')} •{' '}
        {translate(language, 'allRightsReserved')}
      </footer>

      {renderCartBar()}

      {cartToast && !showCart && (
        <CartToast
          key={cartToast.seq}
          toast={cartToast}
          onDismiss={dismissCartToast}
          onAction={() => {
            dismissCartToast();
            setShowCart(true);
          }}
        />
      )}

      <nav className="tavila-bottom-nav" aria-label="Bottom Navigation">
        <button
          type="button"
          className={`tavila-nav-item ${
            !bottomPanel && !showCart && currentPath === '/' ? 'active' : ''
          }`}
          onClick={goToHome}
        >
          <Home size={18} strokeWidth={2} />
          <span>{translate(language, 'home')}</span>
        </button>

        <button
          type="button"
          className={`tavila-nav-item ${
            bottomPanel === 'sections' ? 'active' : ''
          }`}
          onClick={() => {
            setPanelFeedback('');
            setShowCart(false);
            setBottomPanel('sections');
          }}
        >
          <Layers size={18} strokeWidth={2} />
          <span>{translate(language, 'sections')}</span>
        </button>

        <button
          type="button"
          className={`tavila-nav-item cart-nav ${showCart ? 'active' : ''}`}
          onClick={() => {
            setBottomPanel(null);
            setShowCart((open) => !open);
          }}
        >
          <ShoppingCart size={18} strokeWidth={2} />
          <span>
            {translate(language, 'cart')} ({formatCount(cartCount, language)})
          </span>
        </button>

        <button
          type="button"
          className={`tavila-nav-item ${
            bottomPanel === 'account' ? 'active' : ''
          }`}
          onClick={() => {
            setPanelFeedback('');
            setShowCart(false);
            setBottomPanel('account');
          }}
        >
          <User size={18} strokeWidth={2} />
          <span>{translate(language, 'myAccount')}</span>
        </button>
      </nav>
    </div>
  );
}

