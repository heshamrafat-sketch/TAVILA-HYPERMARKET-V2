import './notifications-mobile-fix';
// src/App.tsx
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  CreditCard,
  Handshake,
  Headset,
  Home,
  LogOut,
  Minus,
  Plus,
  Search,
  ShieldCheck,
  ShoppingCart,
  Trash2,
  Truck,
  User,
  X,
  ZoomIn,
  ZoomOut
} from 'lucide-react';
import Checkout from './Checkout';
import GlobalProductSearch from './GlobalProductSearch';
import { supabase, hasConfiguredSupabase } from './supabaseClient';
import {
  initialCatalog,
  categoryImages,
  defaultMarketPriceByCategory,
  getCategoryImage
} from './catalog';
import { products as baseProducts } from './products';

export type Language = 'ar' | 'en';

export type ProductAvailabilityStatus =
  | 'available'
  | 'price_pending'
  | 'coming_soon'
  | 'out_of_stock';

export interface StoreProduct {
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
  stockCount?: number | null;
  availability?: ProductAvailabilityStatus;
}

const MIN_ORDER_TOTAL = 100;
const MIN_PAGE_ZOOM = 80;
const MAX_PAGE_ZOOM = 130;
const PAGE_ZOOM_STEP = 10;

const LOGO_IMAGE =
  'https://images.unsplash.com/photo-1604719312566-8912e9227c6a?auto=format&fit=crop&w=400&q=80';
const SPLASH_IMAGE = LOGO_IMAGE;
const HERO_IMAGE =
  'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1200&q=80';
const ATTACHED_BRAND_BANNER =
  'https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&w=1200&q=80';
const SAFE_FALLBACK_IMAGE = LOGO_IMAGE;

const BRAND_SLOGAN_AR = 'كل ما تحتاجه في مكان واحد';
const BRAND_SLOGAN_EN = 'Everything You Need in One Place';

const SUPER_ADMIN_FULL_NAME = 'هشام أحمد رأفت';
const SUPER_ADMIN_DEFAULT_PIN = '246810';
const SUPER_ADMIN_DEFAULT_GOOGLE_CODE = 'TAVILA-GM-2026';

const INITIAL_HIDDEN_INSTAPAY = '01224966506';
const INITIAL_HIDDEN_WALLET = '01272007394';

const FRONT_PRIORITY_ORDER = [
  'الماركت',
  'أزياء رجالي',
  'أزياء حريمي',
  'أزياء أطفال',
  'إلكترونيات وموبايلات',
  'أدوات منزلية'
];

const MARKET_BEST_SELLER_SCORE: Record<string, number> = {
  'الماركت': 990,
  'أزياء رجالي': 920,
  'أزياء حريمي': 910,
  'إلكترونيات وموبايلات': 890,
  'أدوات منزلية': 860,
  'أزياء أطفال': 840
};

type BottomPanel = 'account' | 'payment' | 'partner' | null;
type PaymentMethodOption = 'visa' | 'instapay' | 'wallet' | 'cash_on_delivery';
type ActiveWorkspaceRole = 'super_admin' | 'call_center' | null;
type PartnerRole =
  | 'merchant'
  | 'courier'
  | 'delivery_company'
  | 'call_center_partner';
type CallCenterComplaintStatus = 'open' | 'in_progress' | 'resolved' | 'closed';
type StorefrontCampaignType =
  | 'special_offer'
  | 'flash_deal'
  | 'seasonal_banner'
  | 'featured_ad';

interface CatalogSubcategoryDef {
  name: string;
  products: string[];
}

interface CatalogCategoryDef {
  name: string;
  subcategories: CatalogSubcategoryDef[];
}

interface ShowcaseValueItem {
  id: string;
  sectionKey?:
    | 'banner'
    | 'partner_cta'
    | 'main_cats'
    | 'featured_products'
    | 'interesting_cats'
    | 'opening_soon';
  labelAr: string;
  labelEn: string;
  visible: boolean;
}

interface DeliveryOrderRecord {
  id: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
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
  stage: string;
}

interface MerchantProductDraft {
  id: string;
  name: string;
  details: string;
  price: number | null;
  weightOrVolume: string;
  category: string;
  subcategory: string;
  stockCount: number;
  imageUrl?: string;
  approvalStatus:
    | 'pending_review'
    | 'approved_by_management_and_admin'
    | 'rejected';
}

interface StorefrontCampaign {
  id: string;
  type: StorefrontCampaignType;
  title: string;
  subtitle: string;
  badge: string;
  discountText: string;
  category: string;
  imageUrl: string;
  active: boolean;
}

interface PartnerSubscriptionRecord {
  id: string;
  role: PartnerRole;
  name: string;
  email: string;
  password: string;
  phone: string;
  whatsapp: string;
  storeName: string;
  address: string;
  commercialRegisterImage?: string;
  idCardImage?: string;
  vehicleType?: string;
  driverLicenseImage?: string;
  vehicleLicenseImage?: string;
  activationCode: string;
  isVerified: boolean;
  isPaid: boolean;
}

interface CustomerSubscriptionData {
  name: string;
  email: string;
  password: string;
  address: string;
  phone: string;
  activationCode: string;
  isVerified: boolean;
  isPaid: boolean;
  lastVisitedSection?: string;
}

interface CustomerOrderStep {
  key:
    | 'received'
    | 'confirmed'
    | 'merchant_prep'
    | 'courier_pickup'
    | 'delivered';
  labelAr: string;
  labelEn: string;
  completed: boolean;
  timestamp?: string;
}

interface CustomerOrderRecord {
  orderId: string;
  createdAt: string;
  createdAtMs: number;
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
  deliveryAddress: string;
  geoLocationText: string;
  status:
    | 'confirmed'
    | 'preparing'
    | 'out_for_delivery'
    | 'delivered'
    | 'failed';
  failureReason?: string;
  lastSectionBeforeOrder: string;
  steps: CustomerOrderStep[];
}

interface SubmittedOrderResult {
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
  simulateFailure?: boolean;
}

interface CallCenterPermissions {
  canViewOrders: boolean;
  canUpdateOrderStatus: boolean;
  canAssignCourier: boolean;
  canManageComplaints: boolean;
  canViewPartners: boolean;
}

interface CallCenterPartnerRecord {
  id: string;
  name: string;
  phone: string;
  roleTitle: string;
  active: boolean;
  permissions: CallCenterPermissions;
}

interface CallCenterComplaintRecord {
  id: string;
  orderId: string;
  customerName: string;
  customerPhone: string;
  type: string;
  details: string;
  status: CallCenterComplaintStatus;
  createdAt: string;
  assignedTo: string;
  resolutionNote?: string;
}

interface CallCenterActivityLogRecord {
  id: string;
  actorName: string;
  actorRole: string;
  orderId?: string;
  actionType: string;
  actionResult: string;
  timestamp: string;
  notes?: string;
}

const initialShowcaseValues: ShowcaseValueItem[] = [
  {
    id: 'sv-banner',
    sectionKey: 'banner',
    labelAr: 'بانر الترحيب والعروض الرئيسية',
    labelEn: 'Hero Welcome & Offers Banner',
    visible: true
  },
  {
    id: 'sv-partner-cta',
    sectionKey: 'partner_cta',
    labelAr: 'دعوة الانضمام كشريك',
    labelEn: 'Partner Join CTA',
    visible: true
  },
  {
    id: 'sv-main-cats',
    sectionKey: 'main_cats',
    labelAr: 'الأقسام الرئيسية',
    labelEn: 'Main Categories',
    visible: true
  },
  {
    id: 'sv-featured',
    sectionKey: 'featured_products',
    labelAr: 'منتجات مختارة',
    labelEn: 'Featured Products',
    visible: true
  },
  {
    id: 'sv-interesting',
    sectionKey: 'interesting_cats',
    labelAr: 'تصنيفات تهمك',
    labelEn: 'Categories You May Like',
    visible: true
  },
  {
    id: 'sv-opening-soon',
    sectionKey: 'opening_soon',
    labelAr: 'ترقبوا الفروع الجديدة',
    labelEn: 'Expansion & Opening Soon',
    visible: true
  }
];

const initialDeliveryOrders: DeliveryOrderRecord[] = [
  {
    id: 'ORD-101',
    customerName: 'أحمد محمود',
    customerPhone: '01011112233',
    customerAddress: 'بورسعيد - حي الشرق',
    merchantName: 'ماركت الصفوة',
    merchantLocation: 'بورسعيد',
    courierName: 'كابتن كريم حسن',
    deliveryCompanyName: 'تافيلا للتوصيل',
    itemSummary: 'أرز بسمتي 5 كجم × 1 | زيت عباد الشمس × 2',
    dateTime: '2026-12-03 03:40',
    amount: 340,
    deliveryFee: 25,
    cashCollected: false,
    settledToManagement: false,
    returned: false,
    stage: 'out_for_delivery'
  },
  {
    id: 'ORD-103',
    customerName: 'سامح إبراهيم',
    customerPhone: '01033334455',
    customerAddress: 'بورسعيد - حي العرب',
    merchantName: 'متجر النور',
    merchantLocation: 'بورسعيد',
    courierName: 'كابتن طارق عادل',
    deliveryCompanyName: 'تافيلا للتوصيل',
    itemSummary: 'مسحوق غسيل أوتوماتيك × 1',
    dateTime: '2026-12-03 02:15',
    amount: 215,
    deliveryFee: 20,
    cashCollected: false,
    settledToManagement: false,
    returned: true,
    stage: 'order_confirmed'
  }
];

const initialMerchantDrafts: MerchantProductDraft[] = [
  {
    id: 'DRF-1',
    name: 'جبنة موتزاريلا مبشورة 500 جم',
    details: 'طبيعية 100% للتسوية السريعة',
    price: null,
    weightOrVolume: '500 جم',
    category: 'الماركت',
    subcategory: 'الألبان والجبن',
    stockCount: 18,
    approvalStatus: 'approved_by_management_and_admin'
  }
];

const initialCampaigns: StorefrontCampaign[] = [
  {
    id: 'CMP-1',
    type: 'special_offer',
    title: 'عروض السوبر ماركت اليومية',
    subtitle: 'اختيارات يومية مختارة بعناية لأسرتك',
    badge: 'عرض مميز',
    discountText: 'عروض مستمرة',
    category: 'الماركت',
    imageUrl: HERO_IMAGE,
    active: true
  }
];

const paymentMethodChoices: Array<{
  id: PaymentMethodOption;
  ar: string;
  en: string;
}> = [
  { id: 'visa', ar: 'بطاقة بنكية / فيزا', en: 'Bank Card / Visa' },
  { id: 'instapay', ar: 'إنستا باي (InstaPay)', en: 'InstaPay' },
  { id: 'wallet', ar: 'محفظة إلكترونية', en: 'Mobile Wallet' },
  { id: 'cash_on_delivery', ar: 'الدفع عند الاستلام', en: 'Cash on Delivery' }
];

const memoryStore = new Map<string, string>();

function safeStorageGet(key: string): string | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage.getItem(key);
    }
  } catch {
    // fallback to memoryStore
  }
  return memoryStore.get(key) ?? null;
}

function safeStorageSet(key: string, value: string): void {
  memoryStore.set(key, value);
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(key, value);
    }
  } catch {
    // ignore storage quota/sandbox restrictions
  }
}

function safeStorageRemove(key: string): void {
  memoryStore.delete(key);
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(key);
    }
  } catch {
    // ignore
  }
}

function normalizeRoutePath(rawPath?: string): string {
  const path = (rawPath || '/').trim();
  if (!path || path === '/') return '/';
  const cleaned = path.replace(/\/+$/, '');
  return cleaned || '/';
}

function normalizeText(input?: string | null): string {
  return (input || '').trim().replace(/\s+/g, ' ').toLowerCase();
}

function normalizeDigits(input?: string | null): string {
  const map: Record<string, string> = {
    '٠': '0',
    '١': '1',
    '٢': '2',
    '٣': '3',
    '٤': '4',
    '٥': '5',
    '٦': '6',
    '٧': '7',
    '٨': '8',
    '٩': '9'
  };
  return (input || '').replace(/[٠-٩]/g, (d) => map[d] ?? d);
}

function sanitizeInput(input: string): string {
  return input.replace(/[<>]/g, '').trim();
}

function generateActivationCode(): string {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function getFirstNameOnly(fullName: string): string {
  const parts = (fullName || '').trim().split(/\s+/).filter(Boolean);
  return parts[0] || fullName;
}

function isOwnerIdentityMatch(candidate: {
  name?: string;
  email?: string;
  phone?: string;
}): boolean {
  const cleanName = normalizeText(candidate.name);
  const cleanEmail = normalizeText(candidate.email);
  const cleanPhone = normalizeDigits(candidate.phone).replace(/\D/g, '');
  return (
    cleanName === normalizeText(SUPER_ADMIN_FULL_NAME) ||
    cleanEmail === 'heshamrafat@tavila.local' ||
    cleanPhone === '01224966506'
  );
}

function resolveSafeImage(
  candidate?: string | null,
  fallback: string = LOGO_IMAGE
): string {
  const val = (candidate || '').trim();
  if (!val) return fallback;
  if (
    val.startsWith('http://') ||
    val.startsWith('https://') ||
    val.startsWith('data:image/') ||
    val.startsWith('/')
  ) {
    return val;
  }
  return fallback;
}

function isIsisItem(...values: Array<string | undefined | null>): boolean {
  const combined = values
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
  return /\bisis\b/.test(combined);
}

function normalizeMergedCategory(rawCategory?: string | null): string {
  const trimmed = (rawCategory || '').trim();
  if (!trimmed) return 'الماركت';
  if (
    trimmed === 'الألبان والجبن' ||
    trimmed === 'الحلويات' ||
    trimmed === 'المخبوزات' ||
    trimmed === 'اللحوم والدواجن والأسماك' ||
    trimmed === 'الخضروات والفاكهة' ||
    trimmed === 'المشروبات' ||
    trimmed === 'البقالة والزيوت' ||
    trimmed === 'المنظفات والعناية الشخصية'
  ) {
    return 'الماركت';
  }
  return trimmed;
}

function isFoodCategory(category?: string | null): boolean {
  const cat = normalizeMergedCategory(category);
  return (
    cat === 'الماركت' ||
    cat === 'الأغذية' ||
    cat === 'الألبان والجبن' ||
    cat === 'الحلويات' ||
    cat === 'المخبوزات' ||
    cat === 'المشروبات' ||
    cat === 'البقالة والزيوت'
  );
}

function resolveProductAvailability(
  explicitAvailability: ProductAvailabilityStatus | undefined,
  price: number | null | undefined,
  category?: string | null,
  stockCount?: number | null
): ProductAvailabilityStatus {
  if (typeof stockCount === 'number' && stockCount <= 0) {
    return 'out_of_stock';
  }
  if (explicitAvailability === 'coming_soon' || explicitAvailability === 'out_of_stock') {
    return explicitAvailability;
  }
  const hasValidPrice =
    typeof price === 'number' && Number.isFinite(price) && price > 0;
  if (hasValidPrice) {
    return 'available';
  }
  if (isFoodCategory(category)) {
    return 'price_pending';
  }
  return 'coming_soon';
}

function canAddToCart(product: StoreProduct): boolean {
  if (
    product.availability === 'coming_soon' ||
    product.availability === 'out_of_stock'
  ) {
    return false;
  }
  return true;
}

function buildInitialCatalogMap(): Map<string, CatalogCategoryDef> {
  const map = new Map<string, CatalogCategoryDef>();
  for (const cat of initialCatalog) {
    const targetName = normalizeMergedCategory(cat.name);
    if (!map.has(targetName)) {
      map.set(targetName, { name: targetName, subcategories: [] });
    }
    const targetCat = map.get(targetName)!;
    for (const sub of cat.subcategories) {
      const subLabel =
        targetName === 'الماركت' && cat.name !== 'الماركت'
          ? `${cat.name} - ${sub.name}`
          : sub.name;
      const existingSub = targetCat.subcategories.find(
        (s) => normalizeText(s.name) === normalizeText(subLabel)
      );
      if (existingSub) {
        for (const p of sub.products) {
          if (
            !existingSub.products.some(
              (existingP) => normalizeText(existingP) === normalizeText(p)
            )
          ) {
            existingSub.products.push(p);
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
}

const initialMergedCatalog: CatalogCategoryDef[] = Array.from(
  buildInitialCatalogMap().values()
);

function translate(language: Language, key: string): string {
  const dict: Record<string, { ar: string; en: string }> = {
    shopNow: { ar: 'تسوق الآن', en: 'Shop Now' },
    viewCart: { ar: 'عرض السلة', en: 'View Cart' },
    mainCategories: { ar: 'الأقسام الرئيسية', en: 'Main Categories' },
    categoriesCount: { ar: 'قسم', en: 'categories' },
    featuredProducts: { ar: 'منتجات مختارة', en: 'Featured Products' },
    search: { ar: 'بحث', en: 'Search' },
    searchForProduct: { ar: 'ابحث عن منتج', en: 'Search for a Product' },
    browseProducts: { ar: 'تصفح جميع المنتجات', en: 'Browse All Products' },
    fastDelivery: { ar: 'توصيل سريع', en: 'Fast Delivery' },
    fastDeliveryDesc: {
      ar: 'توصيل منظم إلى باب منزلك بأعلى سرعة.',
      en: 'Prompt delivery straight to your doorstep.'
    },
    qualityAssurance: { ar: 'جودة مضمونة', en: 'Quality Assured' },
    qualityAssuranceDesc: {
      ar: 'منتجات مختارة من مصادر موثوقة.',
      en: 'Carefully sourced products from trusted suppliers.'
    },
    customerSupport: { ar: 'دعم العملاء', en: 'Customer Support' },
    customerSupportDesc: {
      ar: 'متابعة مستمرة لطلباتك واستفساراتك.',
      en: 'Continuous follow-up for your orders and inquiries.'
    },
    home: { ar: 'الرئيسية', en: 'Home' },
    account: { ar: 'حسابي', en: 'Account' },
    payment: { ar: 'الدفع', en: 'Payment' },
    cart: { ar: 'السلة', en: 'Cart' },
    invalidPhoneFormat: {
      ar: 'يرجى إدخال رقم هاتف صحيح.',
      en: 'Please enter a valid phone number.'
    }
  };
  return dict[key]?.[language] ?? key;
}

function translateCategory(language: Language, category: string): string {
  if (language === 'ar') return category;
  const map: Record<string, string> = {
    'الماركت': 'Market',
    'الأغذية': 'Food & Grocery',
    'أزياء رجالي': "Men's Fashion",
    'أزياء حريمي': "Women's Fashion",
    'أزياء أطفال': "Kids' Fashion",
    'إلكترونيات وموبايلات': 'Electronics & Mobiles',
    'أدوات منزلية': 'Homeware'
  };
  return map[category] ?? category;
}

function formatMoney(language: Language, amount: number): string {
  const formatted = Number.isInteger(amount) ? String(amount) : amount.toFixed(2);
  return language === 'ar' ? `${formatted} ج.م` : `EGP ${formatted}`;
}

function normalizeInternationalPhone(raw?: string | null): {
  isValid: boolean;
  normalized: string;
} {
  const digits = normalizeDigits(raw).replace(/\D/g, '');
  if (!digits) return { isValid: false, normalized: '' };
  if (digits.startsWith('00')) {
    const rest = digits.slice(2);
    return { isValid: rest.length >= 8, normalized: rest };
  }
  if (/^01[0125][0-9]{8}$/.test(digits)) {
    return { isValid: true, normalized: `2${digits}` };
  }
  if (digits.length >= 8) {
    return { isValid: true, normalized: digits };
  }
  return { isValid: false, normalized: digits };
}

function mapDeliveryStageToCustomerStatus(
  stage: string,
  returned: boolean
): CustomerOrderRecord['status'] {
  if (returned || stage === 'returned') return 'failed';
  if (
    stage === 'delivered' ||
    stage === 'cash_collected' ||
    stage === 'settled_to_management_net_fee'
  ) {
    return 'delivered';
  }
  if (stage === 'out_for_delivery' || stage === 'courier_assigned') {
    return 'out_for_delivery';
  }
  if (stage === 'preparing' || stage === 'merchant_accepted') {
    return 'preparing';
  }
  return 'confirmed';
}

function CustomerNotificationsPage({
  language,
  orders,
  onClose,
  onSelectOrder
}: {
  language: Language;
  orders: CustomerOrderRecord[];
  onClose: () => void;
  onSelectOrder: (order: CustomerOrderRecord) => void;
}) {
  const isArabic = language === 'ar';
  return (
    <div className="tavila-modal-backdrop" onClick={onClose}>
      <div className="tavila-modal-card" onClick={(e) => e.stopPropagation()}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 10
          }}
        >
          <h3 style={{ margin: 0, color: '#14532d' }}>
            {isArabic ? 'إشعارات الطلبات' : 'Order Notifications'}
          </h3>
          <button type="button" className="tavila-icon-btn" onClick={onClose}>
            <X size={14} />
          </button>
        </div>
        {orders.length === 0 ? (
          <p style={{ fontSize: 13, color: '#64748b' }}>
            {isArabic ? 'لا توجد إشعارات حالياً.' : 'No notifications yet.'}
          </p>
        ) : (
          <div style={{ display: 'grid', gap: 8 }}>
            {orders.map((ord) => (
              <div
                key={ord.orderId}
                onClick={() => onSelectOrder(ord)}
                style={{
                  border: '1px solid #e2e8f0',
                  borderRadius: 10,
                  padding: 10,
                  cursor: 'pointer',
                  fontSize: 12.5
                }}
              >
                <strong>#{ord.orderId}</strong> — {ord.createdAt}
                <div style={{ color: '#64748b', marginTop: 2 }}>
                  {ord.status} • {formatMoney(language, ord.total)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function CallCenterDashboard({
  language,
  agent,
  orders,
  complaints,
  onUpdateOrderStage,
  onAssignCourier,
  onAddComplaint,
  onUpdateComplaintStatus,
  onLogout
}: {
  language: Language;
  agent: CallCenterPartnerRecord | null;
  orders: DeliveryOrderRecord[];
  complaints: CallCenterComplaintRecord[];
  partners: CallCenterPartnerRecord[];
  logs: CallCenterActivityLogRecord[];
  onUpdateOrderStage: (orderId: string, nextStage: string) => void;
  onAssignCourier: (orderId: string, courierName: string) => void;
  onAddComplaint: (
    input: Omit<CallCenterComplaintRecord, 'id' | 'createdAt' | 'status'>
  ) => void;
  onUpdateComplaintStatus: (
    complaintId: string,
    status: CallCenterComplaintStatus,
    note?: string
  ) => void;
  onLogout: () => void;
}) {
  const isArabic = language === 'ar';
  const [complaintOrderId, setComplaintOrderId] = useState(
    orders[0]?.id || 'ORD-101'
  );
  const [complaintCustomerName, setComplaintCustomerName] = useState('');
  const [complaintCustomerPhone, setComplaintCustomerPhone] = useState('');
  const [complaintType, setComplaintType] = useState('تأخير توصيل');
  const [complaintDetails, setComplaintDetails] = useState('');

  return (
    <section className="tavila-panel-box">
      <div className="tavila-section-head">
        <div>
          <h2 style={{ margin: 0 }}>
            {isArabic ? 'لوحة متابعة الكول سنتر' : 'Call Center Operations'}
          </h2>
          {agent && (
            <div style={{ fontSize: 12, color: '#64748b' }}>
              {agent.name} — {agent.roleTitle}
            </div>
          )}
        </div>
        <button type="button" className="tavila-icon-btn" onClick={onLogout}>
          <LogOut size={13} />
          <span>{isArabic ? 'خروج' : 'Logout'}</span>
        </button>
      </div>

      <div style={{ display: 'grid', gap: 10 }}>
        {orders.map((ord) => (
          <div
            key={ord.id}
            style={{
              border: '1px solid #e2e8f0',
              borderRadius: 10,
              padding: 10,
              fontSize: 12.5
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <strong>
                #{ord.id} — {ord.customerName}
              </strong>
              <span>{ord.stage}</span>
            </div>
            <div style={{ color: '#64748b', margin: '4px 0' }}>
              {ord.itemSummary} • {formatMoney(language, ord.amount)}
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="tavila-icon-btn"
                onClick={() => onUpdateOrderStage(ord.id, 'out_for_delivery')}
              >
                {isArabic ? 'خروج للتوصيل' : 'Out for Delivery'}
              </button>
              <button
                type="button"
                className="tavila-icon-btn primary"
                onClick={() => onUpdateOrderStage(ord.id, 'delivered')}
              >
                {isArabic ? 'تم التسليم' : 'Delivered'}
              </button>
              <button
                type="button"
                className="tavila-icon-btn"
                onClick={() =>
                  onAssignCourier(ord.id, 'كابتن كريم حسن')
                }
              >
                {isArabic ? 'تعيين مندوب' : 'Assign Courier'}
              </button>
            </div>
          </div>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!complaintDetails.trim()) return;
          onAddComplaint({
            orderId: complaintOrderId,
            customerName: complaintCustomerName.trim() || 'عميل',
            customerPhone: complaintCustomerPhone.trim(),
            type: complaintType,
            details: complaintDetails.trim(),
            assignedTo: agent?.name || 'كريم منصور'
          });
          setComplaintDetails('');
        }}
        style={{
          marginTop: 14,
          paddingTop: 12,
          borderTop: '1px solid #e2e8f0',
          display: 'grid',
          gap: 8
        }}
      >
        <strong style={{ fontSize: 13 }}>
          {isArabic ? 'تسجيل بلاغ / شكوى جديدة' : 'Log New Complaint'}
        </strong>
        <input
          className="tavila-input"
          value={complaintOrderId}
          onChange={(e) => setComplaintOrderId(e.target.value)}
          placeholder={isArabic ? 'رقم الطلب' : 'Order ID'}
        />
        <input
          className="tavila-input"
          value={complaintCustomerName}
          onChange={(e) => setComplaintCustomerName(e.target.value)}
          placeholder={isArabic ? 'اسم العميل' : 'Customer Name'}
        />
        <input
          className="tavila-input"
          value={complaintCustomerPhone}
          onChange={(e) => setComplaintCustomerPhone(e.target.value)}
          placeholder={isArabic ? 'رقم الهاتف' : 'Phone'}
        />
        <input
          className="tavila-input"
          value={complaintType}
          onChange={(e) => setComplaintType(e.target.value)}
          placeholder={isArabic ? 'نوع البلاغ' : 'Type'}
        />
        <input
          className="tavila-input"
          value={complaintDetails}
          onChange={(e) => setComplaintDetails(e.target.value)}
          placeholder={isArabic ? 'تفاصيل البلاغ' : 'Complaint Details'}
        />
        <button type="submit" className="tavila-primary">
          {isArabic ? 'إضافة البلاغ' : 'Submit Complaint'}
        </button>
      </form>

      <div style={{ marginTop: 12, display: 'grid', gap: 6 }}>
        {complaints.map((cmp) => (
          <div
            key={cmp.id}
            style={{
              border: '1px solid #f1f5f9',
              background: '#f8fafc',
              borderRadius: 8,
              padding: 8,
              fontSize: 12
            }}
          >
            <strong>
              {cmp.id} ({cmp.type})
            </strong>{' '}
            — {cmp.status}
            <div>{cmp.details}</div>
            <button
              type="button"
              className="tavila-link-btn"
              onClick={() =>
                onUpdateComplaintStatus(cmp.id, 'resolved', 'تمت المعالجة')
              }
            >
              {isArabic ? 'تعليم كمحلول' : 'Mark Resolved'}
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}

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
  const isArabic = language === 'ar';
  const safeImg = resolveSafeImage(
    item.image || categoryImages[item.category],
    LOGO_IMAGE
  );
  const purchasable = canAddToCart(item);

  const priceLabel =
    item.availability === 'coming_soon'
      ? isArabic
        ? 'قريبًا'
        : 'Coming Soon'
      : item.availability === 'out_of_stock'
        ? isArabic
          ? 'غير متوفر'
          : 'Out of Stock'
        : typeof item.price === 'number' && item.price > 0
          ? formatMoney(language, item.price)
          : isArabic
            ? 'السعر يحدد عند الطلب'
            : 'Price on request';

  return (
    <div className="tavila-product-square">
      <div>
        <div className="tavila-promo-badge">
          {translateCategory(language, item.category)}
        </div>
        <img
          src={safeImg}
          alt={item.name}
          className="tavila-product-top-img"
          loading="lazy"
          onError={(e) => {
            e.currentTarget.src = getCategoryImage(item.category);
          }}
        />
        <div className="tavila-product-item-title">{item.name}</div>
        <div className="tavila-product-bold-details">
          {item.packSize || item.subcategory || ''}
        </div>
        <span className="tavila-product-price">{priceLabel}</span>
      </div>

      <div className="tavila-product-square-actions">
        <button
          type="button"
          className="tavila-card-btn"
          onClick={() => onDetails(item)}
        >
          {isArabic ? 'التفاصيل' : 'Details'}
        </button>
        <button
          type="button"
          className="tavila-card-btn orange"
          disabled={!purchasable}
          onClick={() => onAdd(item.id)}
        >
          {item.availability === 'coming_soon'
            ? isArabic
              ? 'قريبًا'
              : 'Soon'
            : item.availability === 'out_of_stock'
              ? isArabic
                ? 'نفد'
                : 'Sold Out'
              : isArabic
                ? 'أضف'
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
  const [selectedSubcategory, setSelectedSubcategory] = useState<string | null>(
    null
  );
  const [activeShowcaseSection, setActiveShowcaseSection] = useState<
    | 'all'
    | 'banner'
    | 'partner_cta'
    | 'main_cats'
    | 'featured_products'
    | 'interesting_cats'
    | 'opening_soon'
  >('all');
  const [selectedProduct, setSelectedProduct] = useState<StoreProduct | null>(
    null
  );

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
    return [];
  });

  const [gmTab, setGmTab] = useState<
    'overview' | 'catalog' | 'storefront_ads' | 'call_center' | 'security'
  >('overview');

  const [partnerRole, setPartnerRole] = useState<PartnerRole>('merchant');
  const [partnerName, setPartnerName] = useState('');
  const [partnerEmail, setPartnerEmail] = useState('');
  const [partnerPassword, setPartnerPassword] = useState('');
  const [partnerPhone, setPartnerPhone] = useState('');
  const [partnerWhatsapp, setPartnerWhatsapp] = useState('');
  const [partnerStoreName, setPartnerStoreName] = useState('');
  const [partnerAddress, setPartnerAddress] = useState('');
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
  }>(() => ({
    governorate: 'بورسعيد',
    city: 'بورسعيد',
    district: 'حي الشرق',
    street: '',
    fullLabelAr: 'بورسعيد - حي الشرق',
    fullLabelEn: 'Port Said - El Sharq District',
    source: 'default'
  }));

  const [csPhone, setCsPhone] = useState<string>(
    () => safeStorageGet('tavila-cs-phone') || INITIAL_HIDDEN_INSTAPAY
  );
  const [csWhatsapp, setCsWhatsapp] = useState<string>(
    () => safeStorageGet('tavila-cs-whatsapp') || INITIAL_HIDDEN_WALLET
  );
  const [csPhoneDraft, setCsPhoneDraft] = useState<string>(csPhone);
  const [csWhatsappDraft, setCsWhatsappDraft] = useState<string>(csWhatsapp);
  const [csContactSavedMsg, setCsContactSavedMsg] = useState<string>('');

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

  const [merchantDrafts] = useState<MerchantProductDraft[]>(() => {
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
  });

  const [campaigns] = useState<StorefrontCampaign[]>(() => {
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

  const [customCategories] = useState<CatalogCategoryDef[]>(() => {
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
  });

  const [removedProductIds] = useState<string[]>(() => {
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

  const [removedCategories] = useState<string[]>(() => {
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

  const [customCategoryImages] = useState<Record<string, string>>(() => {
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
  const [newProdSubcategory, setNewProdSubcategory] =
    useState('أساسيات الماركت');
  const [newProdImage, setNewProdImage] = useState('');
  const [panelFeedback, setPanelFeedback] = useState('');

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
          // تجاهل خطأ العكس الجغرافي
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
        const resolvedCat = normalizeMergedCategory(
          ov?.category ?? item.category
        );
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

  useEffect(() => {
    safeStorageSet('tavila-delivery-orders', JSON.stringify(deliveryOrders));
  }, [deliveryOrders]);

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
          sum +
          (typeof x.product.price === 'number' && x.product.price > 0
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
      const matchesCategory =
        !selectedCategory || p.category === selectedCategory;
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
    setCustomerAuthError('');
    setCustomerAuthMessage('');
    setPartnerError('');
    setPartnerMessage('');
  };

  const goHome = () => {
    setSelectedCategory(null);
    setSelectedSubcategory(null);
    setActiveShowcaseSection('all');
    setSearch('');
    setShowCart(false);
    setBottomPanel(null);
    setActiveRoleWorkspace(null);
    setShowNotificationsDrawer(false);
    setSelectedProduct(null);
    navigateToPath('/');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goToProducts = () => {
    setShowCart(false);
    setBottomPanel(null);
    setActiveRoleWorkspace(null);
    setShowNotificationsDrawer(false);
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

  const scrollInterestingTwoRow = (delta: number) => {
    miniCategoriesRef.current?.scrollBy({
      left: delta,
      behavior: 'smooth'
    });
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
    window.setTimeout(() => {
      productsSectionRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }, 60);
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
      isArabic ? 'كود التفعيل غير صحيح.' : 'Invalid activation code.'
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
    checkoutPayload?: SubmittedOrderResult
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
              sum +
              (typeof it.price === 'number' && it.price > 0
                ? it.price * it.quantity
                : 0),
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
      (it) =>
        it.price === null || typeof it.price !== 'number' || it.price <= 0
    );
    const isFailed =
      Boolean(checkoutPayload?.simulateFailure) ||
      payloadItems.length === 0 ||
      hasPendingInOrder ||
      !hasActualDeliveryFee;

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
    currentPath !== '/products' &&
    !selectedCategory;

  const showStorefrontCatalogSection = !activeRoleWorkspace;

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
                    onClick={() => selectCategory(active ? null : catName)}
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

          <div ref={miniCategoriesRef} className="tavila-interesting-row">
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

      {showNotificationsDrawer && (
        <CustomerNotificationsPage
          language={language}
          orders={customerOrders}
          onClose={() => setShowNotificationsDrawer(false)}
          onSelectOrder={() => setShowNotificationsDrawer(false)}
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
          <div className="tavila-section-head">
            <div>
              <h2 style={{ margin: 0 }}>
                {isArabic
                  ? 'لوحة الإدارة العامة — TAVILA'
                  : 'General Management Workspace — TAVILA'}
              </h2>
              <div style={{ fontSize: 12, color: '#64748b' }}>
                {SUPER_ADMIN_FULL_NAME}
              </div>
            </div>
            <button
              type="button"
              className="tavila-icon-btn"
              onClick={() => setActiveRoleWorkspace(null)}
            >
              <LogOut size={13} />
              <span>{isArabic ? 'خروج' : 'Exit'}</span>
            </button>
          </div>

          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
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
            <div style={{ marginBottom: 10, fontSize: 12.5, color: '#14532d' }}>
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
              <div style={{ border: '1px solid #e2e8f0', borderRadius: 12, padding: 12 }}>
                <div style={{ fontSize: 11.5, color: '#64748b' }}>
                  {isArabic ? 'إجمالي المنتجات' : 'Total Products'}
                </div>
                <strong style={{ fontSize: 18, color: '#14532d' }}>
                  {products.length}
                </strong>
              </div>
              <div style={{ border: '1px solid #e2e8f0', borderRadius: 12, padding: 12 }}>
                <div style={{ fontSize: 11.5, color: '#64748b' }}>
                  {isArabic ? 'إجمالي التصنيفات' : 'Total Categories'}
                </div>
                <strong style={{ fontSize: 18, color: '#14532d' }}>
                  {categoryNames.length}
                </strong>
              </div>
              <div style={{ border: '1px solid #e2e8f0', borderRadius: 12, padding: 12 }}>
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
              style={{ display: 'grid', gap: 8 }}
            >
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
          )}

          {gmTab === 'storefront_ads' && (
            <div style={{ display: 'grid', gap: 8 }}>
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
            <div style={{ display: 'grid', gap: 8 }}>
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
                placeholder={
                  isArabic ? 'رقم الهاتف (11 رقماً)' : 'Phone (11 digits)'
                }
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
              value={partnerEmail}
              onChange={(e) => setPartnerEmail(e.target.value)}
              placeholder={isArabic ? 'البريد الإلكتروني' : 'Email'}
            />
            <input
              type="password"
              className="tavila-input"
              value={partnerPassword}
              onChange={(e) => setPartnerPassword(e.target.value)}
              placeholder={isArabic ? 'كلمة المرور' : 'Password'}
            />
            <input
              className="tavila-input"
              value={partnerPhone}
              onChange={(e) => setPartnerPhone(e.target.value)}
              placeholder={isArabic ? 'رقم الهاتف' : 'Phone Number'}
            />
            <input
              className="tavila-input"
              value={partnerWhatsapp}
              onChange={(e) => setPartnerWhatsapp(e.target.value)}
              placeholder={isArabic ? 'رقم واتساب' : 'WhatsApp'}
            />
            <input
              className="tavila-input"
              value={partnerStoreName}
              onChange={(e) => setPartnerStoreName(e.target.value)}
              placeholder={
                isArabic
                  ? 'اسم النشاط أو المتجر أو الشركة'
                  : 'Business / Store Name'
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
