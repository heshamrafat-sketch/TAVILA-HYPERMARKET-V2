import React, { useState, useEffect, useMemo, useRef } from 'react';

// ============================================================================
// 0. الثوابت والهوية الحصرية للمدير العام وقنوات الاستلام المخفية
// ============================================================================

const EXCLUSIVE_GM_PROFILE = {
  id: 'GM-TAVILA-001',
  fullName: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي',
  role: 'general_manager' as const,
  isSoleGeneralManager: true,
  isActive: true,
  approvalEmail: 'gm-approval@tavila-hypermarket.local',
};

const INITIAL_GM_ADMIN_CODE = 'TAVILA-GM-2026';

const INITIAL_HIDDEN_PAYMENT_CHANNELS = {
  instaPayNumber: '01224966506',
  walletNumber: '01096549960',
  updatedAt: new Date().toISOString(),
  updatedBy: EXCLUSIVE_GM_PROFILE.fullName,
};

const WELCOME_BANNER_IMAGE = '1000252655.png';
const CLEAN_LAYOUT_REFERENCE_IMAGE = '1000252690.jpg';
const FALLBACK_PRODUCT_IMAGE =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">
      <rect width="400" height="400" fill="#f8fafc"/>
      <rect x="24" y="24" width="352" height="352" rx="24" fill="#ffffff" stroke="#e2e8f0" stroke-width="2"/>
      <text x="200" y="185" font-family="Tahoma, Arial, sans-serif" font-size="28" font-weight="bold" fill="#0f172a" text-anchor="middle">TAVILA • تافيلا</text>
      <text x="200" y="225" font-family="Tahoma, Arial, sans-serif" font-size="16" fill="#64748b" text-anchor="middle">صورة منتج آمنة — هايبر ماركت تافيلا</text>
    </svg>`
  );

// ============================================================================
// 1. تعريف الأنواع (TypeScript Interfaces)
// ============================================================================

type UserRole =
  | 'visitor'
  | 'customer'
  | 'merchant'
  | 'courier'
  | 'delivery_company'
  | 'admin'
  | 'general_manager';

type UpgradableRole = 'merchant' | 'courier' | 'delivery_company' | 'admin';

type ReadinessStatus = 'available' | 'busy' | 'paused';

type CollectionStatus =
  | 'pending_collection'
  | 'cash_collected'
  | 'instapay_collected'
  | 'wallet_collected'
  | 'pending_settlement'
  | 'refunded_or_cancelled';

type OrderTrackingStage =
  | 'order_placed'
  | 'merchant_preparing'
  | 'courier_approved'
  | 'courier_picked_up'
  | 'out_for_delivery'
  | 'delivered'
  | 'cash_collected_and_settled';

type LedgerEntryStatus = 'pending_gm_approval' | 'gm_approved' | 'settled';

type LedgerAccountType =
  | 'customers'
  | 'merchants'
  | 'couriers_delivery_companies'
  | 'delivery_fees_and_commissions'
  | 'custody_and_settlements'
  | 'returns_and_waste';

interface ProductVariant {
  id: string;
  label: string;
  priceDelta: number;
}

interface ProductItem {
  id: string;
  name: string;
  categoryId: string;
  basePrice: number;
  image: string;
  stockStatus: 'in_stock' | 'low_stock' | 'out_of_stock';
  merchantCode: string; // معرف داخلي غير ظاهر للعميل أو الأطراف الأخرى
  variants: ProductVariant[];
  boughtTogetherIds: string[];
  similarIds: string[];
  demandCount: number;
  isFeaturedForYou: boolean;
}

interface CategoryItem {
  id: string;
  name: string;
  icon: string;
  isMiniTopBar?: boolean;
}

interface TrackingTimelineEvent {
  stage: OrderTrackingStage;
  label: string;
  timestamp: string;
  actorRole: UserRole;
  note?: string;
}

interface OrderRecord {
  id: string;
  customerCode: string; // معزول ولا يُعرض اسمه للآخرين
  merchantCode: string; // معزول ولا يُعرض اسمه للآخرين
  courierCode: string; // معزول ولا يُعرض اسمه للآخرين
  deliveryCompanyCode?: string;
  items: Array<{
    productId: string;
    productName: string;
    variantLabel: string;
    quantity: number;
    unitPrice: number;
  }>;
  goodsSubtotal: number;
  deliveryFee: number;
  commissionAmount: number;
  deductions: number;
  additions: number;
  discountAmount: number;
  wasteOrReturnCost: number;
  wasteBearer: 'merchant' | 'courier' | 'tavila' | 'customer' | 'undecided';
  paymentMethod: 'cash' | 'instapay' | 'wallet';
  collectionStatus: CollectionStatus;
  currentStage: OrderTrackingStage;
  timeline: TrackingTimelineEvent[];
  courierCashCollected: boolean;
  handedToTavilaAmount: number;
  merchantSettledAmount: number;
  gmFinancialApproved: boolean;
  createdAt: string;
}

interface SubscriberAccount {
  id: string;
  displayName: string; // يُحجب عن المشتركين الآخرين تماماً
  publicAlias: string; // رمز تعريفي محايد دون كشف الهوية
  role: UserRole;
  phone: string;
  whatsapp: string;
  email: string;
  isActive: boolean;
  readiness: ReadinessStatus;
  notificationsEnabledOnApprovedPhone: boolean;
  upgradeStatus: 'none' | 'upgraded' | 'rejected' | 'suspended';
  upgradeReasonOrNote?: string;
  createdAt: string;
}

interface ActivationCodeRecord {
  id: string;
  code: string;
  targetRole: UserRole;
  recipientContact: string;
  channel: 'phone' | 'whatsapp' | 'gmail';
  isFree: true;
  createdAt: string;
  status: 'active' | 'used';
}

interface JournalEntry {
  id: string;
  dateTime: string;
  orderId?: string;
  accountType: LedgerAccountType;
  movementType:
    | 'sale'
    | 'delivery_fee'
    | 'commission'
    | 'collection'
    | 'handover_to_tavila'
    | 'merchant_settlement'
    | 'deduction'
    | 'addition'
    | 'return_or_waste'
    | 'custody';
  paymentChannel: 'cash' | 'instapay' | 'wallet' | 'internal_ledger';
  debit: number;
  credit: number;
  status: LedgerEntryStatus;
  description: string;
}

interface AuditAndSecurityLog {
  id: string;
  timestamp: string;
  category: 'security' | 'audit' | 'financial' | 'upgrade' | 'tracking';
  severity: 'info' | 'warning' | 'critical';
  message: string;
}

interface PromoBanner {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  active: boolean;
  flashSaleDiscountPercent: number;
}

// ============================================================================
// 2. أدوات الأمان والتعقيم ومنع التكرار (XSS & Rate Limiting)
// ============================================================================

function sanitizeTextInput(raw: string, maxLength = 180): string {
  return raw
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<[^>]*>?/gm, '')
    .replace(/javascript:/gi, '')
    .replace(/on\w+\s*=/gi, '')
    .trim()
    .slice(0, maxLength);
}

function sanitizePhoneOrWhatsapp(raw: string): string {
  return raw.replace(/[^0-9+]/g, '').slice(0, 16);
}

function generateFreeActivationCode(prefix = 'TAV'): string {
  const randomPart = Math.floor(100000 + Math.random() * 900000);
  return `${prefix}-${randomPart}`;
}

function formatCurrencyEGP(amount: number): string {
  return `${Number(amount || 0).toFixed(2)} ج.م`;
}

const TRACKING_STAGE_ORDER: Array<{
  stage: OrderTrackingStage;
  title: string;
}> = [
  { stage: 'order_placed', title: 'تم تأكيد الطلب' },
  { stage: 'merchant_preparing', title: 'تجهيز التاجر' },
  { stage: 'courier_approved', title: 'الموافقة على الأوردر' },
  { stage: 'courier_picked_up', title: 'استلام الأوردر' },
  { stage: 'out_for_delivery', title: 'جاري التوصيل' },
  { stage: 'delivered', title: 'تم التسليم' },
  { stage: 'cash_collected_and_settled', title: 'استلام النقود والتسوية' },
];

// ============================================================================
// 3. البيانات المبدئية للأقسام والمنتجات والطلبات والحسابات
// ============================================================================

const INITIAL_CATEGORIES: CategoryItem[] = [
  { id: 'cat-mini-groceries', name: 'سوبر ماركت', icon: '🛒', isMiniTopBar: true },
  { id: 'cat-mini-fresh', name: 'طازج ومبرد', icon: '🥩', isMiniTopBar: true },
  { id: 'cat-mini-offers', name: 'عروض سريعة', icon: '⚡', isMiniTopBar: true },
  { id: 'cat-mini-home', name: 'المنزل والحديث', icon: '🏡', isMiniTopBar: true },
  { id: 'cat-mini-beverages', name: 'مشروبات وشراب', icon: '🥤', isMiniTopBar: true },
  { id: 'cat-mini-personal', name: 'عناية شخصية', icon: '✨', isMiniTopBar: true },
];

const INITIAL_PRODUCTS: ProductItem[] = [
  {
    id: 'PRD-101',
    name: 'باقة السوبر ماركت العائلية — زيت وسكر وأرز ومكرونة',
    categoryId: 'cat-mini-groceries',
    basePrice: 340,
    image: '',
    stockStatus: 'in_stock',
    merchantCode: 'MRC-01',
    variants: [
      { id: 'v1', label: 'العبوة الأساسية', priceDelta: 0 },
      { id: 'v2', label: 'العبوة المضاعفة', priceDelta: 290 },
    ],
    boughtTogetherIds: ['PRD-102', 'PRD-104'],
    similarIds: ['PRD-103'],
    demandCount: 48,
    isFeaturedForYou: true,
  },
  {
    id: 'PRD-102',
    name: 'لحوم ومجمدات طازجة مختارة بعناية',
    categoryId: 'cat-mini-fresh',
    basePrice: 460,
    image: '',
    stockStatus: 'in_stock',
    merchantCode: 'MRC-01',
    variants: [
      { id: 'v3', label: '1 كجم', priceDelta: 0 },
      { id: 'v4', label: '2 كجم', priceDelta: 420 },
    ],
    boughtTogetherIds: ['PRD-101', 'PRD-103'],
    similarIds: ['PRD-104'],
    demandCount: 62,
    isFeaturedForYou: true,
  },
  {
    id: 'PRD-103',
    name: 'عصائر ومشروبات منعشة للمنزل والضيافة',
    categoryId: 'cat-mini-beverages',
    basePrice: 125,
    image: '',
    stockStatus: 'low_stock',
    merchantCode: 'MRC-02',
    variants: [
      { id: 'v5', label: '6 عبوات', priceDelta: 0 },
      { id: 'v6', label: '12 عبوة (كرتونة)', priceDelta: 110 },
    ],
    boughtTogetherIds: ['PRD-101'],
    similarIds: ['PRD-102'],
    demandCount: 35,
    isFeaturedForYou: true,
  },
  {
    id: 'PRD-104',
    name: 'مستلزمات العناية المنزلية والنظافة اليومية',
    categoryId: 'cat-mini-home',
    basePrice: 210,
    image: '',
    stockStatus: 'in_stock',
    merchantCode: 'MRC-02',
    variants: [
      { id: 'v7', label: 'طقم قياسي', priceDelta: 0 },
      { id: 'v8', label: 'طقم اقتصادي كبير', priceDelta: 155 },
    ],
    boughtTogetherIds: ['PRD-101', 'PRD-102'],
    similarIds: ['PRD-103'],
    demandCount: 14,
    isFeaturedForYou: true,
  },
];

const INITIAL_SUBSCRIBERS: SubscriberAccount[] = [
  {
    id: EXCLUSIVE_GM_PROFILE.id,
    displayName: EXCLUSIVE_GM_PROFILE.fullName,
    publicAlias: 'المدير العام — TAVILA',
    role: 'general_manager',
    phone: '01224966506',
    whatsapp: '01224966506',
    email: EXCLUSIVE_GM_PROFILE.approvalEmail,
    isActive: true,
    readiness: 'available',
    notificationsEnabledOnApprovedPhone: true,
    upgradeStatus: 'upgraded',
    upgradeReasonOrNote: 'المدير العام الحصري والمفعل تلقائياً',
    createdAt: '2026-01-01T08:00:00.000Z',
  },
  {
    id: 'SUB-CUST-01',
    displayName: 'مشترك عميل أول',
    publicAlias: 'عميل #101',
    role: 'customer',
    phone: '01000000101',
    whatsapp: '01000000101',
    email: 'customer101@example.com',
    isActive: true,
    readiness: 'available',
    notificationsEnabledOnApprovedPhone: true,
    upgradeStatus: 'none',
    createdAt: '2026-02-10T10:00:00.000Z',
  },
  {
    id: 'SUB-MRC-01',
    displayName: 'متجر شريك أول',
    publicAlias: 'تاجر #201',
    role: 'merchant',
    phone: '01000000201',
    whatsapp: '01000000201',
    email: 'merchant201@example.com',
    isActive: true,
    readiness: 'available',
    notificationsEnabledOnApprovedPhone: true,
    upgradeStatus: 'upgraded',
    upgradeReasonOrNote: 'معتمد للتشغيل والتوريد',
    createdAt: '2026-02-12T11:30:00.000Z',
  },
  {
    id: 'SUB-COUR-01',
    displayName: 'كابتن توصيل أول',
    publicAlias: 'مندوب #301',
    role: 'courier',
    phone: '01000000301',
    whatsapp: '01000000301',
    email: 'courier301@example.com',
    isActive: true,
    readiness: 'available',
    notificationsEnabledOnApprovedPhone: true,
    upgradeStatus: 'upgraded',
    upgradeReasonOrNote: 'معتمد للتوصيل وتحصيل العهد',
    createdAt: '2026-02-15T09:15:00.000Z',
  },
  {
    id: 'SUB-DC-01',
    displayName: 'شركة توصيل شريكة أولى',
    publicAlias: 'شركة توصيل #401',
    role: 'delivery_company',
    phone: '01000000401',
    whatsapp: '01000000401',
    email: 'delivery401@example.com',
    isActive: true,
    readiness: 'available',
    notificationsEnabledOnApprovedPhone: true,
    upgradeStatus: 'upgraded',
    upgradeReasonOrNote: 'معتمدة لأسطول التوصيل',
    createdAt: '2026-02-18T14:00:00.000Z',
  },
];

const INITIAL_ORDERS: OrderRecord[] = [
  {
    id: 'ORD-TAV-5001',
    customerCode: 'SUB-CUST-01',
    merchantCode: 'SUB-MRC-01',
    courierCode: 'SUB-COUR-01',
    deliveryCompanyCode: 'SUB-DC-01',
    items: [
      {
        productId: 'PRD-101',
        productName: 'باقة السوبر ماركت العائلية — زيت وسكر وأرز ومكرونة',
        variantLabel: 'العبوة الأساسية',
        quantity: 1,
        unitPrice: 340,
      },
    ],
    goodsSubtotal: 340,
    deliveryFee: 35,
    commissionAmount: 34,
    deductions: 0,
    additions: 0,
    discountAmount: 0,
    wasteOrReturnCost: 0,
    wasteBearer: 'undecided',
    paymentMethod: 'cash',
    collectionStatus: 'pending_collection',
    currentStage: 'merchant_preparing',
    timeline: [
      {
        stage: 'order_placed',
        label: 'تم تأكيد الطلب',
        timestamp: '2026-12-03T08:00:00.000Z',
        actorRole: 'customer',
      },
      {
        stage: 'merchant_preparing',
        label: 'تجهيز التاجر',
        timestamp: '2026-12-03T08:10:00.000Z',
        actorRole: 'merchant',
      },
    ],
    courierCashCollected: false,
    handedToTavilaAmount: 0,
    merchantSettledAmount: 0,
    gmFinancialApproved: false,
    createdAt: '2026-12-03T08:00:00.000Z',
  },
];

const INITIAL_JOURNAL: JournalEntry[] = [
  {
    id: 'JRN-001',
    dateTime: '2026-12-03T08:00:00.000Z',
    orderId: 'ORD-TAV-5001',
    accountType: 'customers',
    movementType: 'sale',
    paymentChannel: 'cash',
    debit: 375,
    credit: 0,
    status: 'pending_gm_approval',
    description: 'قيمة طلب #ORD-TAV-5001 (بضاعة + رسوم توصيل) بانتظار التحصيل والاعتماد',
  },
  {
    id: 'JRN-002',
    dateTime: '2026-12-03T08:01:00.000Z',
    orderId: 'ORD-TAV-5001',
    accountType: 'merchants',
    movementType: 'merchant_settlement',
    paymentChannel: 'internal_ledger',
    debit: 0,
    credit: 306,
    status: 'pending_gm_approval',
    description: 'مستحق مبدئي للتاجر بعد خصم العمولة المقررة لطلب #ORD-TAV-5001',
  },
];

// ============================================================================
// 4. المكون الرئيسي المتكامل لمنصة TAVILA (src/App.tsx)
// ============================================================================

export function App() {
  // 1. شاشة الاستقبال مرة واحدة فقط في الجلسة عبر sessionStorage
  const [showWelcomeSplash, setShowWelcomeSplash] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem('tavila_welcome_shown') !== 'true';
    } catch {
      return true;
    }
  });

  const handleDismissWelcome = () => {
    setShowWelcomeSplash(false);
    try {
      sessionStorage.setItem('tavila_welcome_shown', 'true');
    } catch {
      // تجاهل خطأ التخزين المحلي إن وجد
    }
  };

  // 2. حالة الدور الحالي والجلسة وعزل الهوية
  const [currentRole, setCurrentRole] = useState<UserRole>('visitor');
  const [activeSubscriberId, setActiveSubscriberId] = useState<string>('SUB-CUST-01');
  const [activeWorkspaceTab, setActiveWorkspaceTab] = useState<string>('shop');

  // 3. بوابة دخول الإدارة وكود الدخول القابل للتغيير عبر تأكيد Gmail
  const [gmAdminCode, setGmAdminCode] = useState<string>(INITIAL_GM_ADMIN_CODE);
  const [adminCodeInput, setAdminCodeInput] = useState<string>('');
  const [adminGateMessage, setAdminGateMessage] = useState<string>('');
  const [newGmCodeInput, setNewGmCodeInput] = useState<string>('');
  const [gmailApprovalConfirmed, setGmailApprovalConfirmed] = useState<boolean>(false);

  // 4. قنوات استلام الأموال المخفية والقابلة للتغيير من خلال المدير العام فقط
  const [hiddenChannels, setHiddenChannels] = useState(INITIAL_HIDDEN_PAYMENT_CHANNELS);
  const [newInstaPayInput, setNewInstaPayInput] = useState<string>(INITIAL_HIDDEN_PAYMENT_CHANNELS.instaPayNumber);
  const [newWalletInput, setNewWalletInput] = useState<string>(INITIAL_HIDDEN_PAYMENT_CHANNELS.walletNumber);
  const [revealHiddenChannelsToGM, setRevealHiddenChannelsToGM] = useState<boolean>(false);

  // 5. حماية من الإرسال المتكرر وتقييد محاولات الدخول (Rate Limiting)
  const [failedAttemptsCount, setFailedAttemptsCount] = useState<number>(0);
  const [lockedUntilTimestamp, setLockedUntilTimestamp] = useState<number>(0);
  const lastSubmitRef = useRef<number>(0);

  // 6. البيانات الأساسية للمنتجات والطلبات والمشتركين والأكواد والحسابات
  const [categories] = useState<CategoryItem[]>(INITIAL_CATEGORIES);
  const [products, setProducts] = useState<ProductItem[]>(INITIAL_PRODUCTS);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [stockFilter, setStockFilter] = useState<'all' | 'in_stock' | 'low_stock'>('all');

  const [selectedProductVariants, setSelectedProductVariants] = useState<Record<string, string>>({
    'PRD-101': 'v1',
    'PRD-102': 'v3',
    'PRD-103': 'v5',
    'PRD-104': 'v7',
  });

  const [cart, setCart] = useState<
    Array<{
      productId: string;
      variantId: string;
      quantity: number;
    }>
  >([{ productId: 'PRD-101', variantId: 'v1', quantity: 1 }]);

  const [selectedCheckoutPayment, setSelectedCheckoutPayment] = useState<'cash' | 'instapay' | 'wallet'>('cash');
  const [orders, setOrders] = useState<OrderRecord[]>(INITIAL_ORDERS);
  const [subscribers, setSubscribers] = useState<SubscriberAccount[]>(INITIAL_SUBSCRIBERS);

  const [activationCodes, setActivationCodes] = useState<ActivationCodeRecord[]>([
    {
      id: 'CODE-INIT-1',
      code: 'TAV-884120',
      targetRole: 'customer',
      recipientContact: '01000000101',
      channel: 'whatsapp',
      isFree: true,
      createdAt: '2026-12-03T07:30:00.000Z',
      status: 'active',
    },
  ]);

  const [codeRecipientInput, setCodeRecipientInput] = useState<string>('01000000101');
  const [codeSendChannel, setCodeSendChannel] = useState<'phone' | 'whatsapp' | 'gmail'>('whatsapp');
  const [generatedFreeCodePreview, setGeneratedFreeCodePreview] = useState<string>('TAV-884120');

  // أداة الترقية وتحديث الواتساب في صفحة المدير العام
  const [upgradeTargetSubId, setUpgradeTargetSubId] = useState<string>('SUB-CUST-01');
  const [upgradeRoleInput, setUpgradeRoleInput] = useState<UpgradableRole>('merchant');
  const [upgradeWhatsappInput, setUpgradeWhatsappInput] = useState<string>('01000000999');
  const [upgradeNoteInput, setUpgradeNoteInput] = useState<string>('');

  // المحاسبة والخصم والإضافة والعهد والمرتجعات والإعلانات والسجلات
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>(INITIAL_JOURNAL);
  const [accountingTab, setAccountingTab] = useState<'journal' | 'ledger' | 'period' | 'indicators'>('indicators');
  const [periodFilter, setPeriodFilter] = useState<'all' | 'today'>('all');

  // تعديل مالي (خصم / إضافة / مرتجع / تحديد متحمل الهدر) بموافقة المدير العام
  const [selectedOrderForFinanceId, setSelectedOrderForFinanceId] = useState<string>('ORD-TAV-5001');
  const [financeAdjustmentAmount, setFinanceAdjustmentAmount] = useState<string>('0');
  const [financeAdjustmentMode, setFinanceAdjustmentMode] = useState<'deduction' | 'addition' | 'waste_or_return'>('deduction');
  const [financeWasteBearer, setFinanceWasteBearer] = useState<'merchant' | 'courier' | 'tavila' | 'customer'>('tavila');

  const [banners, setBanners] = useState<PromoBanner[]>([
    {
      id: 'BNR-1',
      title: 'هايبر ماركت TAVILA — تافيلا',
      subtitle: 'تسوق سريع ومنظم بتجربة عصرية تحفظ خصوصية كل طرف وتؤمن كل عملية',
      badge: 'توصيل سريع ومضمون',
      active: true,
      flashSaleDiscountPercent: 10,
    },
  ]);
  const [newBannerTitle, setNewBannerTitle] = useState<string>('');
  const [newBannerSubtitle, setNewBannerSubtitle] = useState<string>('');

  const [logs, setLogs] = useState<AuditAndSecurityLog[]>([
    {
      id: 'LOG-001',
      timestamp: new Date().toISOString(),
      category: 'audit',
      severity: 'info',
      message: `تم تهيئة المنصة وحصر صفة المدير العام في: ${EXCLUSIVE_GM_PROFILE.fullName}`,
    },
  ]);

  const appendLog = (
    category: AuditAndSecurityLog['category'],
    severity: AuditAndSecurityLog['severity'],
    message: string
  ) => {
    const cleanMsg = sanitizeTextInput(message, 260);
    setLogs((prev) => [
      {
        id: `LOG-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        timestamp: new Date().toISOString(),
        category,
        severity,
        message: cleanMsg,
      },
      ...prev,
    ]);
  };

  const guardRapidSubmit = (): boolean => {
    const now = Date.now();
    if (now - lastSubmitRef.current < 450) {
      appendLog('security', 'warning', 'تم إيقاف ضغط متكرر سريع جداً لحماية العمليات والطلبات.');
      return false;
    }
    lastSubmitRef.current = now;
    return true;
  };

  // ============================================================================
  // 5. دوال تسجيل الدخول والخروج وعزل الهوية
  // ============================================================================

  const handleLogout = () => {
    setCurrentRole('visitor');
    setActiveWorkspaceTab('shop');
    setRevealHiddenChannelsToGM(false);
    appendLog('security', 'info', 'تم تسجيل الخروج وتنظيف جلسة الدور الحالي.');
  };

  const handleAdminGateLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guardRapidSubmit()) return;

    const now = Date.now();
    if (lockedUntilTimestamp > now) {
      const remainingSec = Math.ceil((lockedUntilTimestamp - now) / 1000);
      setAdminGateMessage(`تم الحظر المؤقت لدواعي الأمان. حاول بعد ${remainingSec} ثانية.`);
      return;
    }

    const cleanCode = sanitizeTextInput(adminCodeInput, 60);
    if (cleanCode === gmAdminCode) {
      setFailedAttemptsCount(0);
      setAdminGateMessage('');
      setAdminCodeInput('');
      setCurrentRole('general_manager');
      setActiveSubscriberId(EXCLUSIVE_GM_PROFILE.id);
      setActiveWorkspaceTab('gm_console');
      appendLog('security', 'info', 'تم الدخول الناجح إلى بوابة المدير العام.');
    } else {
      const nextAttempts = failedAttemptsCount + 1;
      setFailedAttemptsCount(nextAttempts);
      if (nextAttempts >= 4) {
        const lockUntil = Date.now() + 30000;
        setLockedUntilTimestamp(lockUntil);
        setAdminGateMessage('محاولات دخول غير صحيحة متكررة؛ تم تفعيل حظر مؤقت لمدة 30 ثانية.');
        appendLog('security', 'critical', 'تنبيه أمني: تجاوز حد محاولات كود الإدارة وتفعيل حظر مؤقت.');
      } else {
        setAdminGateMessage(`كود الدخول غير صحيح (المحاولة ${nextAttempts} من 4).`);
        appendLog('security', 'warning', 'محاولة دخول غير ناجحة على بوابة الإدارة.');
      }
    }
  };

  const handleUpdateGmAdminCodeWithGmailApproval = () => {
    if (currentRole !== 'general_manager') return;
    if (!gmailApprovalConfirmed) {
      setAdminGateMessage('يرجى تأكيد الموافقة من بريد Gmail قبل تغيير كود دخول الإدارة.');
      return;
    }
    const cleanNewCode = sanitizeTextInput(newGmCodeInput, 60);
    if (cleanNewCode.length < 6) {
      setAdminGateMessage('يرجى إدخال كود جديد لا يقل عن 6 أحرف/أرقام.');
      return;
    }
    setGmAdminCode(cleanNewCode);
    setNewGmCodeInput('');
    setGmailApprovalConfirmed(false);
    setAdminGateMessage('تم تحديث كود دخول الإدارة بنجاح بعد تأكيد الموافقة عبر Gmail.');
    appendLog('security', 'warning', 'تم تغيير كود دخول الإدارة بعد تأكيد الموافقة عبر بريد Gmail.');
  };

  const handleUpdateHiddenPaymentChannels = () => {
    if (currentRole !== 'general_manager') return;
    const cleanInsta = sanitizePhoneOrWhatsapp(newInstaPayInput);
    const cleanWallet = sanitizePhoneOrWhatsapp(newWalletInput);
    if (cleanInsta.length < 8 || cleanWallet.length < 8) {
      appendLog('security', 'warning', 'محاولة تحديث قناة استلام برقم غير مكتمل.');
      return;
    }
    setHiddenChannels({
      instaPayNumber: cleanInsta,
      walletNumber: cleanWallet,
      updatedAt: new Date().toISOString(),
      updatedBy: EXCLUSIVE_GM_PROFILE.fullName,
    });
    appendLog('financial', 'warning', 'قام المدير العام بتحديث أرقام قنوات الاستلام المخفية (إنستا / المحفظة).');
  };

  // ============================================================================
  // 6. نظام الأكواد المجانية والترقيات والجاهزية والإشعارات
  // ============================================================================

  const handleGenerateFreeActivationCode = () => {
    if (!guardRapidSubmit()) return;
    const freshCode = generateFreeActivationCode('TAV');
    setGeneratedFreeCodePreview(freshCode);
    const cleanContact = sanitizeTextInput(codeRecipientInput, 100) || '01000000101';
    const record: ActivationCodeRecord = {
      id: `CODE-${Date.now()}`,
      code: freshCode,
      targetRole: currentRole === 'visitor' ? 'customer' : currentRole,
      recipientContact: cleanContact,
      channel: codeSendChannel,
      isFree: true,
      createdAt: new Date().toISOString(),
      status: 'active',
    };
    setActivationCodes((prev) => [record, ...prev]);
    appendLog('audit', 'info', `تم توليد كود تفعيل مجاني فوري (${freshCode}) عبر ${codeSendChannel}.`);
  };

  const handleUpgradeSubscriber = (e: React.FormEvent) => {
    e.preventDefault();
    if (currentRole !== 'general_manager') return;
    if (!guardRapidSubmit()) return;

    // حصرية المدير العام: لا يتم ترقية أي حساب إلى general_manager مطلقاً
    const cleanWhatsapp = sanitizePhoneOrWhatsapp(upgradeWhatsappInput);
    const cleanNote = sanitizeTextInput(upgradeNoteInput, 160);

    setSubscribers((prev) =>
      prev.map((sub) => {
        if (sub.id !== upgradeTargetSubId) return sub;
        if (sub.id === EXCLUSIVE_GM_PROFILE.id) return sub;
        return {
          ...sub,
          role: upgradeRoleInput,
          whatsapp: cleanWhatsapp || sub.whatsapp,
          phone: cleanWhatsapp || sub.phone,
          isActive: true,
          upgradeStatus: 'upgraded',
          upgradeReasonOrNote: cleanNote || `تمت الترقية إلى دور ${upgradeRoleInput} باعتماد المدير العام`,
        };
      })
    );
    setUpgradeNoteInput('');
    appendLog(
      'upgrade',
      'info',
      `تمت ترقية المشترك (${upgradeTargetSubId}) إلى ${upgradeRoleInput} وتحديث رقم الواتساب.`
    );
  };

  const handleToggleReadiness = (subId: string, readiness: ReadinessStatus) => {
    setSubscribers((prev) =>
      prev.map((s) => (s.id === subId ? { ...s, readiness } : s))
    );
    appendLog('audit', 'info', `تم تحديث حالة الجاهزية (${readiness}) للحساب ${subId}.`);
  };

  const handleTogglePhoneNotifications = (subId: string) => {
    setSubscribers((prev) =>
      prev.map((s) =>
        s.id === subId
          ? { ...s, notificationsEnabledOnApprovedPhone: !s.notificationsEnabledOnApprovedPhone }
          : s
      )
    );
    appendLog('audit', 'info', `تم تحديث حالة إشعارات الطلبات على الرقم المعتمد للحساب ${subId}.`);
  };

  // ============================================================================
  // 7. التسوق والتتبع بأسلوب أمازون وتسليم وتسلم الأموال والمحاسبة
  // ============================================================================

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchCat = selectedCategoryId === 'all' || p.categoryId === selectedCategoryId;
      const matchSearch =
        !searchQuery.trim() || p.name.toLowerCase().includes(searchQuery.trim().toLowerCase());
      const matchStock = stockFilter === 'all' || p.stockStatus === stockFilter;
      return matchCat && matchSearch && matchStock;
    });
  }, [products, selectedCategoryId, searchQuery, stockFilter]);

  const featuredProducts = useMemo(
    () => products.filter((p) => p.isFeaturedForYou),
    [products]
  );

  const cartSubtotal = useMemo(() => {
    return cart.reduce((sum, item) => {
      const prod = products.find((p) => p.id === item.productId);
      if (!prod) return sum;
      const variant = prod.variants.find((v) => v.id === item.variantId) || prod.variants[0];
      const unitPrice = Math.max(0, prod.basePrice + (variant?.priceDelta || 0));
      return sum + unitPrice * item.quantity;
    }, 0);
  }, [cart, products]);

  const freeDeliveryThreshold = 500;
  const remainingForFreeDelivery = Math.max(0, freeDeliveryThreshold - cartSubtotal);
  const deliveryFeeCalculated = cartSubtotal === 0 ? 0 : cartSubtotal >= freeDeliveryThreshold ? 0 : 35;

  const handleAddToCart = (productId: string) => {
    if (!guardRapidSubmit()) return;
    const prod = products.find((p) => p.id === productId);
    if (!prod || prod.stockStatus === 'out_of_stock') return;

    const chosenVariantId = selectedProductVariants[productId] || prod.variants[0]?.id || 'default';
    setCart((prev) => {
      const existing = prev.find(
        (c) => c.productId === productId && c.variantId === chosenVariantId
      );
      if (existing) {
        return prev.map((c) =>
          c.productId === productId && c.variantId === chosenVariantId
            ? { ...c, quantity: c.quantity + 1 }
            : c
        );
      }
      return [...prev, { productId, variantId: chosenVariantId, quantity: 1 }];
    });

    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, demandCount: p.demandCount + 1 } : p))
    );
  };

  const handlePlaceOrder = () => {
    if (!guardRapidSubmit()) return;
    if (cart.length === 0 || cartSubtotal <= 0) return;

    const orderItems = cart
      .map((c) => {
        const prod = products.find((p) => p.id === c.productId);
        if (!prod) return null;
        const variant = prod.variants.find((v) => v.id === c.variantId) || prod.variants[0];
        const unitPrice = Math.max(0, prod.basePrice + (variant?.priceDelta || 0));
        return {
          productId: prod.id,
          productName: prod.name,
          variantLabel: variant?.label || 'قياسي',
          quantity: c.quantity,
          unitPrice,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    if (orderItems.length === 0) return;

    const newOrderId = `ORD-TAV-${Math.floor(5002 + Math.random() * 4900)}`;
    const commission = Number((cartSubtotal * 0.1).toFixed(2));
    const nowIso = new Date().toISOString();

    const initialStatus: CollectionStatus =
      selectedCheckoutPayment === 'instapay'
        ? 'instapay_collected'
        : selectedCheckoutPayment === 'wallet'
        ? 'wallet_collected'
        : 'pending_collection';

    const createdOrder: OrderRecord = {
      id: newOrderId,
      customerCode: activeSubscriberId || 'SUB-CUST-01',
      merchantCode: 'SUB-MRC-01',
      courierCode: 'SUB-COUR-01',
      deliveryCompanyCode: 'SUB-DC-01',
      items: orderItems,
      goodsSubtotal: cartSubtotal,
      deliveryFee: deliveryFeeCalculated,
      commissionAmount: commission,
      deductions: 0,
      additions: 0,
      discountAmount: 0,
      wasteOrReturnCost: 0,
      wasteBearer: 'undecided',
      paymentMethod: selectedCheckoutPayment,
      collectionStatus: initialStatus,
      currentStage: 'order_placed',
      timeline: [
        {
          stage: 'order_placed',
          label: 'تم تأكيد الطلب',
          timestamp: nowIso,
          actorRole: currentRole === 'visitor' ? 'customer' : currentRole,
        },
      ],
      courierCashCollected: selectedCheckoutPayment !== 'cash',
      handedToTavilaAmount: 0,
      merchantSettledAmount: 0,
      gmFinancialApproved: false,
      createdAt: nowIso,
    };

    setOrders((prev) => [createdOrder, ...prev]);
    setCart([]);

    // تسجيل قيد يومية مبدئي معلق بانتظار اعتماد المدير العام
    setJournalEntries((prev) => [
      {
        id: `JRN-${Date.now()}-1`,
        dateTime: nowIso,
        orderId: newOrderId,
        accountType: 'customers',
        movementType: 'sale',
        paymentChannel: selectedCheckoutPayment,
        debit: cartSubtotal + deliveryFeeCalculated,
        credit: 0,
        status: 'pending_gm_approval',
        description: `طلب جديد ${newOrderId} (بضاعة ${formatCurrencyEGP(cartSubtotal)} + توصيل ${formatCurrencyEGP(deliveryFeeCalculated)})`,
      },
      {
        id: `JRN-${Date.now()}-2`,
        dateTime: nowIso,
        orderId: newOrderId,
        accountType: 'merchants',
        movementType: 'merchant_settlement',
        paymentChannel: 'internal_ledger',
        debit: 0,
        credit: Math.max(0, cartSubtotal - commission),
        status: 'pending_gm_approval',
        description: `مستحق التاجر المبدئي للطلب ${newOrderId} بعد عمولة ${formatCurrencyEGP(commission)}`,
      },
      ...prev,
    ]);

    appendLog('tracking', 'info', `تم إنشاء طلب جديد برقم ${newOrderId} والبدء في التتبع المرحلي.`);
  };

  const handleReorderSingleClick = (order: OrderRecord) => {
    if (!guardRapidSubmit()) return;
    const mappedCart = order.items.map((it) => {
      const prod = products.find((p) => p.id === it.productId);
      const matchingVariant = prod?.variants.find((v) => v.label === it.variantLabel) || prod?.variants[0];
      return {
        productId: it.productId,
        variantId: matchingVariant?.id || 'v1',
        quantity: it.quantity,
      };
    });
    setCart(mappedCart);
    setActiveWorkspaceTab('shop');
    appendLog('tracking', 'info', `تمت إعادة تحميل عناصر الطلب ${order.id} بضغطة واحدة.`);
  };

  // أزرار المندوب المرحلية: الموافقة على الأوردر، استلام الأوردر، جاري التوصيل، تم التسليم، استلام النقود
  const handleCourierStageAction = (orderId: string, nextStage: OrderTrackingStage, buttonLabel: string) => {
    if (!guardRapidSubmit()) return;
    const nowIso = new Date().toISOString();

    setOrders((prev) =>
      prev.map((ord) => {
        if (ord.id !== orderId) return ord;
        const cashCollectedNow =
          nextStage === 'cash_collected_and_settled' ? true : ord.courierCashCollected;
        const updatedCollectionStatus: CollectionStatus =
          nextStage === 'cash_collected_and_settled'
            ? ord.paymentMethod === 'instapay'
              ? 'instapay_collected'
              : ord.paymentMethod === 'wallet'
              ? 'wallet_collected'
              : 'cash_collected'
            : ord.collectionStatus;

        return {
          ...ord,
          currentStage: nextStage,
          courierCashCollected: cashCollectedNow,
          collectionStatus: updatedCollectionStatus,
          timeline: [
            ...ord.timeline,
            {
              stage: nextStage,
              label: buttonLabel,
              timestamp: nowIso,
              actorRole: 'courier',
            },
          ],
        };
      })
    );

    if (nextStage === 'cash_collected_and_settled') {
      const targetOrder = orders.find((o) => o.id === orderId);
      if (targetOrder) {
        const totalCash = targetOrder.goodsSubtotal + targetOrder.deliveryFee + targetOrder.additions - targetOrder.deductions;
        setJournalEntries((prev) => [
          {
            id: `JRN-${Date.now()}-CASH`,
            dateTime: nowIso,
            orderId,
            accountType: 'custody_and_settlements',
            movementType: 'collection',
            paymentChannel: targetOrder.paymentMethod,
            debit: Math.max(0, totalCash),
            credit: 0,
            status: 'pending_gm_approval',
            description: `تأكيد استلام النقود للطلب ${orderId} بواسطة المندوب (بانتظار التوريد واعتماد المدير العام)`,
          },
          ...prev,
        ]);
      }
    }

    appendLog('tracking', 'info', `الطلب ${orderId}: تم تنفيذ إجراء (${buttonLabel}).`);
  };

  // تسجيل تسليم/توريد الأموال لـ TAVILA من المندوب أو تسوية التاجر
  const handleRecordHandoverOrSettlement = (
    orderId: string,
    mode: 'courier_handover_to_tavila' | 'merchant_settlement_request',
    amount: number
  ) => {
    if (!guardRapidSubmit()) return;
    const safeAmount = Math.max(0, Number(amount || 0));
    if (safeAmount <= 0) return;
    const nowIso = new Date().toISOString();

    setOrders((prev) =>
      prev.map((ord) => {
        if (ord.id !== orderId) return ord;
        if (mode === 'courier_handover_to_tavila') {
          return {
            ...ord,
            handedToTavilaAmount: Number((ord.handedToTavilaAmount + safeAmount).toFixed(2)),
            collectionStatus: 'pending_settlement',
          };
        }
        return {
          ...ord,
          merchantSettledAmount: Number((ord.merchantSettledAmount + safeAmount).toFixed(2)),
          collectionStatus: 'pending_settlement',
        };
      })
    );

    setJournalEntries((prev) => [
      {
        id: `JRN-${Date.now()}-TR`,
        dateTime: nowIso,
        orderId,
        accountType:
          mode === 'courier_handover_to_tavila' ? 'custody_and_settlements' : 'merchants',
        movementType:
          mode === 'courier_handover_to_tavila' ? 'handover_to_tavila' : 'merchant_settlement',
        paymentChannel: 'internal_ledger',
        debit: mode === 'courier_handover_to_tavila' ? 0 : safeAmount,
        credit: mode === 'courier_handover_to_tavila' ? safeAmount : 0,
        status: 'pending_gm_approval',
        description:
          mode === 'courier_handover_to_tavila'
            ? `توريد/تسليم مبلغ ${formatCurrencyEGP(safeAmount)} إلى TAVILA للطلب ${orderId} (معلق بالاعتماد)`
            : `تسوية مستحقات التاجر بمبلغ ${formatCurrencyEGP(safeAmount)} للطلب ${orderId} (معلقة بالاعتماد)`,
      },
      ...prev,
    ]);

    appendLog(
      'financial',
      'info',
      `تم تسجيل حركة تسليم/تسوية بقيمة ${formatCurrencyEGP(safeAmount)} للطلب ${orderId} بانتظار اعتماد المدير العام.`
    );
  };

  // تطبيق الخصم أو الإضافة أو المرتجع وتحديد متحمل الهدر (بموافقة المدير العام)
  const handleApplyFinanceAdjustment = (e: React.FormEvent) => {
    e.preventDefault();
    if (currentRole !== 'general_manager') return;
    if (!guardRapidSubmit()) return;

    const amount = Math.max(0, Number(financeAdjustmentAmount || 0));
    if (amount <= 0) return;
    const nowIso = new Date().toISOString();

    setOrders((prev) =>
      prev.map((ord) => {
        if (ord.id !== selectedOrderForFinanceId) return ord;
        if (financeAdjustmentMode === 'deduction') {
          return { ...ord, deductions: Number((ord.deductions + amount).toFixed(2)) };
        }
        if (financeAdjustmentMode === 'addition') {
          return { ...ord, additions: Number((ord.additions + amount).toFixed(2)) };
        }
        return {
          ...ord,
          wasteOrReturnCost: Number((ord.wasteOrReturnCost + amount).toFixed(2)),
          wasteBearer: financeWasteBearer,
        };
      })
    );

    setJournalEntries((prev) => [
      {
        id: `JRN-${Date.now()}-ADJ`,
        dateTime: nowIso,
        orderId: selectedOrderForFinanceId,
        accountType:
          financeAdjustmentMode === 'waste_or_return'
            ? 'returns_and_waste'
            : 'custody_and_settlements',
        movementType:
          financeAdjustmentMode === 'deduction'
            ? 'deduction'
            : financeAdjustmentMode === 'addition'
            ? 'addition'
            : 'return_or_waste',
        paymentChannel: 'internal_ledger',
        debit: financeAdjustmentMode === 'addition' ? amount : 0,
        credit: financeAdjustmentMode !== 'addition' ? amount : 0,
        status: 'gm_approved',
        description: `تعديل مالي (${financeAdjustmentMode}) بقيمة ${formatCurrencyEGP(amount)} على الطلب ${selectedOrderForFinanceId} — متحمل الهدر/المرتجع: ${financeWasteBearer}`,
      },
      ...prev,
    ]);

    setFinanceAdjustmentAmount('0');
    appendLog(
      'financial',
      'warning',
      `اعتمد المدير العام تعديلاً مالياً (${financeAdjustmentMode}) بقيمة ${formatCurrencyEGP(amount)} للطلب ${selectedOrderForFinanceId}.`
    );
  };

  // اعتماد المدير العام النهائي لترحيل طلب أو قيد محاسبي
  const handleGmApproveOrderAndJournal = (orderId: string) => {
    if (currentRole !== 'general_manager') return;
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              gmFinancialApproved: true,
              collectionStatus:
                o.collectionStatus === 'pending_settlement' ? 'cash_collected' : o.collectionStatus,
            }
          : o
      )
    );
    setJournalEntries((prev) =>
      prev.map((j) => (j.orderId === orderId ? { ...j, status: 'gm_approved' } : j))
    );
    appendLog('financial', 'info', `اعتمد المدير العام الترحيل المالي النهائي للطلب ${orderId}.`);
  };

  const handleGmApproveSingleJournalEntry = (entryId: string) => {
    if (currentRole !== 'general_manager') return;
    setJournalEntries((prev) =>
      prev.map((j) => (j.id === entryId ? { ...j, status: 'gm_approved' } : j))
    );
    appendLog('financial', 'info', `اعتمد المدير العام القيد المحاسبي ${entryId}.`);
  };

  const handleAddPromoBanner = (e: React.FormEvent) => {
    e.preventDefault();
    if (currentRole !== 'general_manager') return;
    const cleanTitle = sanitizeTextInput(newBannerTitle, 100);
    const cleanSub = sanitizeTextInput(newBannerSubtitle, 180);
    if (!cleanTitle) return;
    setBanners((prev) => [
      {
        id: `BNR-${Date.now()}`,
        title: cleanTitle,
        subtitle: cleanSub || 'عرض مميز من TAVILA — تافيلا',
        badge: 'إعلان معتمد',
        active: true,
        flashSaleDiscountPercent: 5,
      },
      ...prev,
    ]);
    setNewBannerTitle('');
    setNewBannerSubtitle('');
    appendLog('audit', 'info', `أضاف المدير العام إعلاناً/بانراً جديداً: ${cleanTitle}`);
  };

  // ============================================================================
  // 8. المؤشرات المالية والتشغيلية ودفتر الأستاذ وحساب الفترة
  // ============================================================================

  const financialSummary = useMemo(() => {
    const ordersTotal = orders.reduce(
      (acc, o) => acc + o.goodsSubtotal + o.deliveryFee + o.additions - o.deductions,
      0
    );
    const collectedTotal = orders
      .filter((o) =>
        ['cash_collected', 'instapay_collected', 'wallet_collected', 'pending_settlement'].includes(
          o.collectionStatus
        )
      )
      .reduce((acc, o) => acc + o.goodsSubtotal + o.deliveryFee + o.additions - o.deductions, 0);

    const pendingSettlementTotal = orders
      .filter((o) => !o.gmFinancialApproved)
      .reduce((acc, o) => acc + o.goodsSubtotal + o.deliveryFee + o.additions - o.deductions, 0);

    const deliveryFeesTotal = orders.reduce((acc, o) => acc + o.deliveryFee, 0);
    const wasteAndReturnsTotal = orders.reduce((acc, o) => acc + o.wasteOrReturnCost, 0);
    const approvedNetIncome = orders
      .filter((o) => o.gmFinancialApproved)
      .reduce(
        (acc, o) =>
          acc + o.commissionAmount + o.deliveryFee + o.additions - o.deductions - o.wasteOrReturnCost,
        0
      );

    return {
      ordersTotal,
      collectedTotal,
      pendingSettlementTotal,
      deliveryFeesTotal,
      wasteAndReturnsTotal,
      approvedNetIncome,
    };
  }, [orders]);

  const ledgerByAccount = useMemo(() => {
    const map: Record<
      LedgerAccountType,
      { label: string; debit: number; credit: number; balance: number }
    > = {
      customers: { label: 'حساب العملاء', debit: 0, credit: 0, balance: 0 },
      merchants: { label: 'حساب التجار', debit: 0, credit: 0, balance: 0 },
      couriers_delivery_companies: {
        label: 'حساب المناديب وشركات التوصيل',
        debit: 0,
        credit: 0,
        balance: 0,
      },
      delivery_fees_and_commissions: {
        label: 'رسوم التوصيل والعمولات',
        debit: 0,
        credit: 0,
        balance: 0,
      },
      custody_and_settlements: {
        label: 'العهد والتسويات والتحصيل',
        debit: 0,
        credit: 0,
        balance: 0,
      },
      returns_and_waste: {
        label: 'المرتجعات والهدر والتالف',
        debit: 0,
        credit: 0,
        balance: 0,
      },
    };

    journalEntries.forEach((entry) => {
      if (periodFilter === 'today' && !entry.dateTime.startsWith(new Date().toISOString().slice(0, 10))) {
        return;
      }
      const target = map[entry.accountType];
      if (!target) return;
      target.debit += entry.debit;
      target.credit += entry.credit;
      target.balance = target.debit - target.credit;
    });

    return Object.entries(map).map(([key, val]) => ({
      key: key as LedgerAccountType,
      ...val,
    }));
  }, [journalEntries, periodFilter]);

  const activeSubscriber = useMemo(
    () => subscribers.find((s) => s.id === activeSubscriberId) || subscribers[1],
    [subscribers, activeSubscriberId]
  );

  // ============================================================================
  // 9. شاشة الاستقبال (مرة واحدة في الجلسة)
  // ============================================================================

  if (showWelcomeSplash) {
    return (
      <div
        dir="rtl"
        className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-6 text-center"
      >
        <div className="max-w-md w-full bg-slate-900 border border-amber-400/40 rounded-3xl p-6 shadow-2xl space-y-5">
          <div className="text-xs font-bold tracking-widest text-amber-300">
            TAVILA • تافيلا HYPERMARKET
          </div>
          <div className="w-full h-56 rounded-2xl overflow-hidden bg-slate-800 border border-slate-700 flex items-center justify-center">
            <img
              src={WELCOME_BANNER_IMAGE}
              alt="شاشة استقبال TAVILA — تافيلا"
              loading="lazy"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = FALLBACK_PRODUCT_IMAGE;
              }}
              className="w-full h-full object-cover"
            />
          </div>
          <h1 className="text-2xl font-extrabold text-white">أهلاً بك في منصة TAVILA (تافيلا)</h1>
          <p className="text-sm text-slate-300 leading-relaxed">
            منصة تسوق متكاملة بتجربة عصرية مستوحاة من طلبات وأمازون مع عزل كامل للبيانات وحوكمة مالية وإدارية منضبطة.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="button"
              onClick={handleDismissWelcome}
              className="flex-1 py-3 px-5 rounded-xl bg-amber-400 text-slate-950 font-extrabold hover:bg-amber-300 transition"
            >
              الدخول المباشر إلى TAVILA
            </button>
            <button
              type="button"
              onClick={handleDismissWelcome}
              className="py-3 px-4 rounded-xl bg-slate-800 text-slate-200 font-semibold border border-slate-700 hover:bg-slate-700 transition"
            >
              إغلاق
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ============================================================================
  // 10. الواجهة الرئيسية وصفحات الأدوار والمحاسبة والتتبع
  // ============================================================================

  return (
    <div dir="rtl" className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      {/* الشريط العلوي: هوية TAVILA + شريط الأقسام المصغرة أسفل الشعار مباشرة */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-col items-start">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-xl bg-slate-950 text-amber-300 font-black text-xl tracking-wide">
                TAVILA
              </span>
              <span className="font-extrabold text-lg text-slate-900">تافيلا</span>
            </div>
            <span className="text-[11px] text-slate-500 mt-0.5">
              هايبر ماركت وتجارة إلكترونية متكاملة
            </span>
          </div>

          {/* التنقل بين الصفحات المخصصة حسب الدور */}
          <nav className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm">
            <button
              type="button"
              onClick={() => setActiveWorkspaceTab('shop')}
              className={`px-3 py-1.5 rounded-lg font-bold transition ${
                activeWorkspaceTab === 'shop'
                  ? 'bg-slate-950 text-amber-300'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              المتجر والتتبع
            </button>

            <button
              type="button"
              onClick={() => {
                setCurrentRole('customer');
                setActiveWorkspaceTab('customer_page');
              }}
              className={`px-3 py-1.5 rounded-lg font-bold transition ${
                activeWorkspaceTab === 'customer_page'
                  ? 'bg-slate-950 text-amber-300'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              صفحة العميل
            </button>

            <button
              type="button"
              onClick={() => {
                setCurrentRole('merchant');
                setActiveSubscriberId('SUB-MRC-01');
                setActiveWorkspaceTab('merchant_page');
              }}
              className={`px-3 py-1.5 rounded-lg font-bold transition ${
                activeWorkspaceTab === 'merchant_page'
                  ? 'bg-slate-950 text-amber-300'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              صفحة التاجر
            </button>

            <button
              type="button"
              onClick={() => {
                setCurrentRole('courier');
                setActiveSubscriberId('SUB-COUR-01');
                setActiveWorkspaceTab('courier_page');
              }}
              className={`px-3 py-1.5 rounded-lg font-bold transition ${
                activeWorkspaceTab === 'courier_page'
                  ? 'bg-slate-950 text-amber-300'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              صفحة المندوب
            </button>

            <button
              type="button"
              onClick={() => {
                setCurrentRole('delivery_company');
                setActiveSubscriberId('SUB-DC-01');
                setActiveWorkspaceTab('delivery_company_page');
              }}
              className={`px-3 py-1.5 rounded-lg font-bold transition ${
                activeWorkspaceTab === 'delivery_company_page'
                  ? 'bg-slate-950 text-amber-300'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              شركة التوصيل
            </button>

            <button
              type="button"
              onClick={() => {
                setCurrentRole('admin');
                setActiveWorkspaceTab('admin_page');
              }}
              className={`px-3 py-1.5 rounded-lg font-bold transition ${
                activeWorkspaceTab === 'admin_page'
                  ? 'bg-slate-950 text-amber-300'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              صفحة الإدارة
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveWorkspaceTab(
                  currentRole === 'general_manager' ? 'gm_console' : 'gm_gate'
                );
              }}
              className={`px-3 py-1.5 rounded-lg font-bold transition ${
                activeWorkspaceTab === 'gm_console' || activeWorkspaceTab === 'gm_gate'
                  ? 'bg-amber-400 text-slate-950'
                  : 'bg-amber-100 text-amber-950 hover:bg-amber-200'
              }`}
            >
              المدير العام
            </button>

            {currentRole !== 'visitor' && (
              <button
                type="button"
                onClick={handleLogout}
                className="px-3 py-1.5 rounded-lg font-bold bg-rose-600 text-white hover:bg-rose-700 transition"
              >
                تسجيل خروج
              </button>
            )}
          </nav>
        </div>

        {/* شريط الأقسام المصغرة أسفل TAVILA مباشرة */}
        <div className="bg-slate-50 border-t border-slate-100">
          <div className="max-w-7xl mx-auto px-4 py-2 flex items-center gap-2 overflow-x-auto">
            <button
              type="button"
              onClick={() => {
                setSelectedCategoryId('all');
                setActiveWorkspaceTab('shop');
              }}
              className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-bold border transition ${
                selectedCategoryId === 'all'
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              ✦ جميع الأقسام
            </button>
            {categories
              .filter((c) => c.isMiniTopBar)
              .map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setSelectedCategoryId(cat.id);
                    setActiveWorkspaceTab('shop');
                  }}
                  className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-bold border transition flex items-center gap-1.5 ${
                    selectedCategoryId === cat.id
                      ? 'bg-amber-400 text-slate-950 border-amber-500'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <span>{cat.icon}</span>
                  <span>{cat.name}</span>
                </button>
              ))}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6 space-y-8">
        {/* ================================================================== */}
        {/* تبويب المتجر والتتبع (الواجهة الهندسية + منتجات تهمك + التتبع) */}
        {/* ================================================================== */}
        {activeWorkspaceTab === 'shop' && (
          <div className="space-y-8">
            {/* بانرات وعروض TAVILA */}
            {banners
              .filter((b) => b.active)
              .map((banner) => (
                <section
                  key={banner.id}
                  className="rounded-2xl bg-gradient-to-l from-slate-950 via-slate-900 to-slate-800 text-white p-6 text-center shadow-md border border-amber-400/20"
                >
                  <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-amber-400 text-slate-950 mb-2">
                    {banner.badge}
                  </span>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-center">{banner.title}</h2>
                  <p className="text-sm text-slate-300 mt-1 text-center max-w-2xl mx-auto">
                    {banner.subtitle}
                  </p>
                </section>
              ))}

            {/* قسم «منتجات تهمك» المعرب بالكامل */}
            <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <h2 className="text-lg font-extrabold text-slate-900 text-center w-full sm:w-auto">
                  منتجات تهمك
                </h2>
                <span className="text-xs text-slate-500 mx-auto sm:mx-0">
                  اختيارات مقترحة بعناية من هايبر ماركت TAVILA
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {featuredProducts.map((prod) => {
                  const chosenVarId = selectedProductVariants[prod.id] || prod.variants[0]?.id;
                  const chosenVar =
                    prod.variants.find((v) => v.id === chosenVarId) || prod.variants[0];
                  const activePrice = prod.basePrice + (chosenVar?.priceDelta || 0);

                  return (
                    <div
                      key={prod.id}
                      className="border border-slate-200 rounded-xl p-3.5 flex flex-col justify-between bg-slate-50/50 hover:shadow-md transition"
                    >
                      <div className="space-y-2.5">
                        <div className="h-36 w-full rounded-lg bg-white border border-slate-200 overflow-hidden flex items-center justify-center">
                          <img
                            src={prod.image || FALLBACK_PRODUCT_IMAGE}
                            alt={prod.name}
                            loading="lazy"
                            onError={(e) => {
                              (e.currentTarget as HTMLImageElement).src = FALLBACK_PRODUCT_IMAGE;
                            }}
                            className="w-full h-full object-cover"
                          />
                        </div>

                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                              prod.stockStatus === 'in_stock'
                                ? 'bg-emerald-100 text-emerald-800'
                                : prod.stockStatus === 'low_stock'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-rose-100 text-rose-800'
                            }`}
                          >
                            {prod.stockStatus === 'in_stock'
                              ? 'متوفر الآن'
                              : prod.stockStatus === 'low_stock'
                              ? 'كمية محدودة'
                              : 'غير متوفر حالياً'}
                          </span>
                          <span className="text-sm font-black text-slate-900">
                            {formatCurrencyEGP(activePrice)}
                          </span>
                        </div>

                        <h3 className="text-sm font-bold text-slate-900 text-center leading-snug">
                          {prod.name}
                        </h3>

                        {/* اختيارات سريعة للمقاسات/الأحجام/العبوات مع تحديث السعر الفوري */}
                        <div className="flex flex-wrap justify-center gap-1.5 pt-1">
                          {prod.variants.map((v) => (
                            <button
                              key={v.id}
                              type="button"
                              onClick={() =>
                                setSelectedProductVariants((prev) => ({
                                  ...prev,
                                  [prod.id]: v.id,
                                }))
                              }
                              className={`px-2 py-1 rounded-md text-[11px] font-bold border transition ${
                                chosenVar?.id === v.id
                                  ? 'bg-slate-900 text-amber-300 border-slate-900'
                                  : 'bg-white text-slate-700 border-slate-200'
                              }`}
                            >
                              {v.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={prod.stockStatus === 'out_of_stock'}
                        onClick={() => handleAddToCart(prod.id)}
                        className="mt-3 w-full py-2 rounded-lg bg-amber-400 text-slate-950 font-extrabold text-xs hover:bg-amber-300 disabled:opacity-40 transition"
                      >
                        إضافة إلى سلة TAVILA
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* شبكة الأقسام جنباً إلى جنب + الفلاتر والبحث السريع */}
            <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
              <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-base font-extrabold text-slate-900 text-center">
                    كتالوج الأقسام والمنتجات
                  </h2>
                  <div className="flex flex-wrap gap-2 w-full sm:w-auto">
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(sanitizeTextInput(e.target.value, 80))}
                      placeholder="بحث فوري عن منتج..."
                      className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs flex-1 sm:w-48"
                    />
                    <select
                      value={stockFilter}
                      onChange={(e) =>
                        setStockFilter(e.target.value as 'all' | 'in_stock' | 'low_stock')
                      }
                      className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                    >
                      <option value="all">كل حالات التوفر</option>
                      <option value="in_stock">متوفر الآن</option>
                      <option value="low_stock">كمية محدودة</option>
                    </select>
                  </div>
                </div>

                {/* عرض الأقسام جنباً إلى جنب */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setSelectedCategoryId(cat.id)}
                      className={`p-3 rounded-xl border text-center font-bold text-xs flex items-center justify-center gap-2 transition ${
                        selectedCategoryId === cat.id
                          ? 'bg-slate-950 text-amber-300 border-slate-950'
                          : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      <span>{cat.icon}</span>
                      <span>{cat.name}</span>
                    </button>
                  ))}
                </div>

                {/* قائمة المنتجات المفلترة + «منتجات مشابهة» و«تم شراؤها معاً» */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  {filteredProducts.map((prod) => {
                    const boughtTogetherNames = prod.boughtTogetherIds
                      .map((id) => products.find((x) => x.id === id)?.name)
                      .filter(Boolean)
                      .slice(0, 2);

                    return (
                      <div
                        key={prod.id}
                        className="border border-slate-200 rounded-xl p-3.5 bg-white space-y-2.5"
                      >
                        <div className="h-32 w-full rounded-lg bg-slate-50 border border-slate-100 overflow-hidden">
                          <img
                            src={prod.image || FALLBACK_PRODUCT_IMAGE}
                            alt={prod.name}
                            loading="lazy"
                            onError={(e) => {
                              (e.currentTarget as HTMLImageElement).src = FALLBACK_PRODUCT_IMAGE;
                            }}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <h4 className="font-bold text-sm text-slate-900 text-center">{prod.name}</h4>
                        <div className="text-center font-black text-slate-900 text-sm">
                          {formatCurrencyEGP(prod.basePrice)}
                        </div>
                        {boughtTogetherNames.length > 0 && (
                          <div className="text-[11px] text-slate-500 bg-slate-50 rounded-lg p-2 text-center">
                            <span className="font-bold text-slate-700">تم شراؤها معاً: </span>
                            {boughtTogetherNames.join(' • ')}
                          </div>
                        )}
                        <button
                          type="button"
                          onClick={() => handleAddToCart(prod.id)}
                          className="w-full py-2 rounded-lg bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition"
                        >
                          أضف إلى السلة
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* صفحة عملية الشراء + شريط إكمال حد الطلب/التوصيل + التتبع بأسلوب أمازون */}
              <div className="space-y-6">
                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
                  <h3 className="text-base font-extrabold text-slate-900 text-center">
                    صفحة عملية الشراء والسلة
                  </h3>

                  {/* شريط إكمال الحد الأدنى للتوصيل المجاني */}
                  <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-center space-y-1.5">
                    <p className="text-xs font-bold text-amber-950">
                      {remainingForFreeDelivery === 0
                        ? 'مبروك! حصلت على ميزة التوصيل المجاني'
                        : `أضف منتجات بقيمة ${formatCurrencyEGP(remainingForFreeDelivery)} للحصول على التوصيل المجاني`}
                    </p>
                    <div className="w-full h-2 bg-amber-200/70 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-amber-500 transition-all"
                        style={{
                          width: `${Math.min(100, (cartSubtotal / freeDeliveryThreshold) * 100)}%`,
                        }}
                      />
                    </div>
                  </div>

                  {cart.length === 0 ? (
                    <p className="text-xs text-slate-500 text-center py-4">السلة فارغة حالياً.</p>
                  ) : (
                    <div className="space-y-2 text-xs">
                      {cart.map((c, idx) => {
                        const prod = products.find((p) => p.id === c.productId);
                        const v = prod?.variants.find((vr) => vr.id === c.variantId) || prod?.variants[0];
                        const price = (prod?.basePrice || 0) + (v?.priceDelta || 0);
                        return (
                          <div
                            key={`${c.productId}-${c.variantId}-${idx}`}
                            className="flex items-center justify-between bg-slate-50 p-2.5 rounded-lg border border-slate-200"
                          >
                            <div>
                              <div className="font-bold text-slate-800">{prod?.name}</div>
                              <div className="text-[11px] text-slate-500">
                                {v?.label} × {c.quantity}
                              </div>
                            </div>
                            <span className="font-extrabold text-slate-900">
                              {formatCurrencyEGP(price * c.quantity)}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* اختيار وسيلة السداد (مع إخفاء أرقام إنستا والمحفظة عن غير المصرح لهم) */}
                  <div className="space-y-1.5 text-xs">
                    <label className="block font-bold text-slate-700">طريقة السداد / التحصيل:</label>
                    <select
                      value={selectedCheckoutPayment}
                      onChange={(e) =>
                        setSelectedCheckoutPayment(e.target.value as 'cash' | 'instapay' | 'wallet')
                      }
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white font-semibold"
                    >
                      <option value="cash">نقداً عند التسليم</option>
                      <option value="instapay">إنستا باي (InstaPay — قناة معتمدة مخفية)</option>
                      <option value="wallet">محفظة إلكترونية (قناة معتمدة مخفية)</option>
                    </select>
                  </div>

                  <div className="border-t border-slate-200 pt-3 space-y-1.5 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-600">قيمة المنتجات:</span>
                      <span className="font-bold">{formatCurrencyEGP(cartSubtotal)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">رسوم التوصيل:</span>
                      <span className="font-bold">{formatCurrencyEGP(deliveryFeeCalculated)}</span>
                    </div>
                    <div className="flex justify-between text-sm font-black text-slate-900 pt-1">
                      <span>الإجمالي النهائي:</span>
                      <span>{formatCurrencyEGP(cartSubtotal + deliveryFeeCalculated)}</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={cart.length === 0}
                    onClick={handlePlaceOrder}
                    className="w-full py-2.5 rounded-xl bg-slate-950 text-amber-300 font-extrabold text-xs hover:bg-slate-800 disabled:opacity-40 transition"
                  >
                    تأكيد إرسال الطلب والبدء في التتبع
                  </button>
                </div>

                {/* شريط تتبع الطلب والمنتج للعميل بأسلوب أمازون */}
                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
                  <h3 className="text-base font-extrabold text-slate-900 text-center">
                    تتبع الطلب والمنتج (أسلوب أمازون)
                  </h3>
                  {orders.slice(0, 2).map((ord) => {
                    const currentIdx = TRACKING_STAGE_ORDER.findIndex(
                      (s) => s.stage === ord.currentStage
                    );
                    return (
                      <div
                        key={ord.id}
                        className="border border-slate-200 rounded-xl p-3.5 bg-slate-50 space-y-3"
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-black text-slate-900">طلب #{ord.id}</span>
                          <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 font-bold">
                            {TRACKING_STAGE_ORDER[currentIdx]?.title || ord.currentStage}
                          </span>
                        </div>
                        <div className="space-y-1.5">
                          {TRACKING_STAGE_ORDER.map((st, i) => {
                            const done = i <= currentIdx;
                            return (
                              <div
                                key={st.stage}
                                className={`flex items-center gap-2 text-xs ${
                                  done ? 'text-emerald-800 font-bold' : 'text-slate-400'
                                }`}
                              >
                                <span
                                  className={`w-2.5 h-2.5 rounded-full ${
                                    done ? 'bg-emerald-600' : 'bg-slate-300'
                                  }`}
                                />
                                <span>{st.title}</span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          </div>
        )}

        {/* ================================================================== */}
        {/* صفحة العميل المخصصة */}
        {/* ================================================================== */}
        {activeWorkspaceTab === 'customer_page' && (
          <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">صفحة العميل الخاصة</h2>
                <p className="text-xs text-slate-500">
                  متابعة طلباتك، حالة التوصيل، أكواد التفعيل المجانية، وإعادة الطلب بضغطة واحدة (مع عزل هويات الأطراف).
                </p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-bold"
              >
                تسجيل خروج
              </button>
            </div>

            {/* أكواد التفعيل المجانية + زر إرسال كود التفعيل */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
              <h3 className="text-sm font-extrabold text-slate-900">
                أكواد التفعيل المجانية الفورية وإرسال الكود
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <input
                  type="text"
                  value={codeRecipientInput}
                  onChange={(e) => setCodeRecipientInput(sanitizeTextInput(e.target.value, 90))}
                  placeholder="رقم الهاتف / الواتساب أو Gmail"
                  className="px-3 py-2 rounded-lg border border-slate-300 bg-white"
                />
                <select
                  value={codeSendChannel}
                  onChange={(e) =>
                    setCodeSendChannel(e.target.value as 'phone' | 'whatsapp' | 'gmail')
                  }
                  className="px-3 py-2 rounded-lg border border-slate-300 bg-white font-bold"
                >
                  <option value="whatsapp">إرسال عبر الواتساب</option>
                  <option value="phone">إرسال عبر الهاتف</option>
                  <option value="gmail">إرسال عبر Gmail</option>
                </select>
                <button
                  type="button"
                  onClick={handleGenerateFreeActivationCode}
                  className="py-2 px-4 rounded-lg bg-amber-400 text-slate-950 font-extrabold hover:bg-amber-300 transition"
                >
                  إرسال كود التفعيل (مجاني فوري)
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 bg-white border border-slate-200 rounded-lg p-3 text-xs">
                <div>
                  <span className="text-slate-500">الكود المجاني الجاهز: </span>
                  <span className="font-black text-emerald-700 text-sm">
                    {generatedFreeCodePreview}
                  </span>
                </div>
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(
                    `كود التفعيل المجاني لمنصة TAVILA: ${generatedFreeCodePreview}`
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-bold hover:bg-emerald-700"
                >
                  فتح سريع عبر الواتساب
                </a>
              </div>
            </div>

            {/* طلبات العميل وإعادة الطلب بضغطة واحدة */}
            <div className="space-y-3">
              <h3 className="text-sm font-extrabold text-slate-900">طلباتي وحالة التوصيل</h3>
              {orders.map((ord) => (
                <div
                  key={ord.id}
                  className="border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3 text-xs"
                >
                  <div className="space-y-1">
                    <div className="font-black text-sm text-slate-900">طلب #{ord.id}</div>
                    <div className="text-slate-600">
                      الإجمالي: {formatCurrencyEGP(ord.goodsSubtotal + ord.deliveryFee)} • حالة التوصيل:{' '}
                      <span className="font-bold text-slate-900">
                        {TRACKING_STAGE_ORDER.find((s) => s.stage === ord.currentStage)?.title}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleReorderSingleClick(ord)}
                    className="px-4 py-2 rounded-lg bg-slate-950 text-amber-300 font-extrabold hover:bg-slate-800"
                  >
                    إعادة الطلب بضغطة واحدة
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ================================================================== */}
        {/* صفحة التاجر المخصصة + الصفحة النشطة للإشعارات + تسليم وتسلم الأموال */}
        {/* ================================================================== */}
        {activeWorkspaceTab === 'merchant_page' && (
          <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">
                  صفحة التاجر النشطة (بياناتي وحساباتي فقط)
                </h2>
                <p className="text-xs text-slate-500">
                  رقم الواتساب المعتمد: {activeSubscriber?.whatsapp || '01000000201'} • دون إظهار أسماء العملاء أو الأطراف الأخرى.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={activeSubscriber?.readiness || 'available'}
                  onChange={(e) =>
                    handleToggleReadiness('SUB-MRC-01', e.target.value as ReadinessStatus)
                  }
                  className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-bold bg-white"
                >
                  <option value="available">الحالة: متاح</option>
                  <option value="busy">الحالة: مشغول</option>
                  <option value="paused">الحالة: متوقف مؤقتاً</option>
                </select>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-bold"
                >
                  تسجيل خروج
                </button>
              </div>
            </div>

            {/* الصفحة النشطة لتفعيل استلام إشعارات الطلبات على الأرقام المعتمدة */}
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1">
                <h3 className="text-sm font-extrabold text-emerald-950">
                  تفعيل استلام إشعارات الطلبات على الأرقام المعتمدة
                </h3>
                <p className="text-xs text-emerald-800">
                  الرقم المعتمد للتاجر: {activeSubscriber?.phone} / واتساب {activeSubscriber?.whatsapp}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleTogglePhoneNotifications('SUB-MRC-01')}
                className={`px-4 py-2 rounded-lg text-xs font-extrabold transition ${
                  activeSubscriber?.notificationsEnabledOnApprovedPhone
                    ? 'bg-emerald-700 text-white'
                    : 'bg-slate-300 text-slate-800'
                }`}
              >
                {activeSubscriber?.notificationsEnabledOnApprovedPhone
                  ? 'إشعارات الطلبات: مفعّلة ✓'
                  : 'إشعارات الطلبات: متوقفة (اضغط للتفعيل)'}
              </button>
            </div>

            {/* متابعة التتبع والتسوية وتسليم وتسلم الأموال لـ TAVILA */}
            <div className="space-y-3">
              <h3 className="text-sm font-extrabold text-slate-900">
                طلبات التتبع وآلية تسليم وتسلم الأموال مع TAVILA
              </h3>
              {orders.map((ord) => {
                const netMerchant = Math.max(
                  0,
                  ord.goodsSubtotal - ord.commissionAmount - ord.deductions + ord.additions - ord.wasteOrReturnCost
                );
                return (
                  <div
                    key={ord.id}
                    className="border border-slate-200 rounded-xl p-4 space-y-3 text-xs bg-slate-50/50"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-black text-sm text-slate-900">طلب #{ord.id}</span>
                      <span className="font-bold text-slate-700">
                        المرحلة الحالية:{' '}
                        {TRACKING_STAGE_ORDER.find((s) => s.stage === ord.currentStage)?.title}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 bg-white p-3 rounded-lg border border-slate-200">
                      <div>قيمة البضاعة: {formatCurrencyEGP(ord.goodsSubtotal)}</div>
                      <div>العمولة والخصومات: {formatCurrencyEGP(ord.commissionAmount + ord.deductions)}</div>
                      <div className="font-black text-emerald-800">
                        صافي مستحق التاجر: {formatCurrencyEGP(netMerchant)}
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-slate-600">
                        المسوّى للتاجر: {formatCurrencyEGP(ord.merchantSettledAmount)} •{' '}
                        {ord.gmFinancialApproved
                          ? 'معتمد من المدير العام'
                          : 'معلق بانتظار اعتماد المدير العام'}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          handleRecordHandoverOrSettlement(
                            ord.id,
                            'merchant_settlement_request',
                            netMerchant
                          )
                        }
                        className="px-3 py-1.5 rounded-lg bg-slate-950 text-amber-300 font-bold"
                      >
                        تسجيل طلب تسوية مع TAVILA
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* ================================================================== */}
        {/* صفحة المندوب / الكابتن + الصفحة النشطة + أزرار المراحل + تسليم الأموال */}
        {/* ================================================================== */}
        {activeWorkspaceTab === 'courier_page' && (
          <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">
                  صفحة المندوب / الكابتن النشطة
                </h2>
                <p className="text-xs text-slate-500">
                  رقم الواتساب المعتمد: {subscribers.find((s) => s.id === 'SUB-COUR-01')?.whatsapp} • متابعة مهامك وتسليم الأموال لـ TAVILA.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={subscribers.find((s) => s.id === 'SUB-COUR-01')?.readiness || 'available'}
                  onChange={(e) =>
                    handleToggleReadiness('SUB-COUR-01', e.target.value as ReadinessStatus)
                  }
                  className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-bold bg-white"
                >
                  <option value="available">الحالة: متاح</option>
                  <option value="busy">الحالة: مشغول</option>
                  <option value="paused">الحالة: متوقف مؤقتاً</option>
                </select>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-bold"
                >
                  تسجيل خروج
                </button>
              </div>
            </div>

            {/* الصفحة النشطة لتفعيل إشعارات الطلبات على الأرقام المعتمدة */}
            <div className="bg-sky-50 border border-sky-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1">
                <h3 className="text-sm font-extrabold text-sky-950">
                  إشعارات الطلبات على الأرقام المعتمدة للمندوب
                </h3>
                <p className="text-xs text-sky-800">
                  استقبال تنبيهات المهام الجديدة وتحديثات الحالة على الرقم المعتمد.
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleTogglePhoneNotifications('SUB-COUR-01')}
                className={`px-4 py-2 rounded-lg text-xs font-extrabold ${
                  subscribers.find((s) => s.id === 'SUB-COUR-01')
                    ?.notificationsEnabledOnApprovedPhone
                    ? 'bg-sky-700 text-white'
                    : 'bg-slate-300 text-slate-800'
                }`}
              >
                {subscribers.find((s) => s.id === 'SUB-COUR-01')
                  ?.notificationsEnabledOnApprovedPhone
                  ? 'إشعارات الطلبات: مفعّلة ✓'
                  : 'إشعارات الطلبات: متوقفة'}
              </button>
            </div>

            {/* أزرار المندوب المطلوبة + تسليم وتسلم الأموال لـ TAVILA */}
            <div className="space-y-4">
              {orders.map((ord) => {
                const totalToCollect =
                  ord.goodsSubtotal + ord.deliveryFee + ord.additions - ord.deductions;
                return (
                  <div
                    key={ord.id}
                    className="border border-slate-200 rounded-xl p-4 space-y-3 bg-slate-50 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-black text-sm text-slate-900">مهمة طلب #{ord.id}</span>
                      <span className="px-2.5 py-1 rounded-full bg-slate-900 text-amber-300 font-bold">
                        الحالة: {TRACKING_STAGE_ORDER.find((s) => s.stage === ord.currentStage)?.title}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 bg-white p-3 rounded-lg border border-slate-200">
                      <div>المطلوب تحصيله: {formatCurrencyEGP(totalToCollect)}</div>
                      <div>حالة النقود: {ord.courierCashCollected ? 'تم استلام النقود' : 'بانتظار التحصيل'}</div>
                      <div>المسلّم لـ TAVILA: {formatCurrencyEGP(ord.handedToTavilaAmount)}</div>
                    </div>

                    {/* أزرار المندوب الخمسة المطلوبة */}
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          handleCourierStageAction(ord.id, 'courier_approved', 'الموافقة على الأوردر')
                        }
                        className="px-3 py-2 rounded-lg bg-indigo-600 text-white font-bold hover:bg-indigo-700"
                      >
                        الموافقة على الأوردر
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleCourierStageAction(ord.id, 'courier_picked_up', 'استلام الأوردر')
                        }
                        className="px-3 py-2 rounded-lg bg-blue-600 text-white font-bold hover:bg-blue-700"
                      >
                        استلام الأوردر
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleCourierStageAction(ord.id, 'out_for_delivery', 'جاري التوصيل')
                        }
                        className="px-3 py-2 rounded-lg bg-amber-500 text-slate-950 font-extrabold hover:bg-amber-400"
                      >
                        جاري التوصيل
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleCourierStageAction(ord.id, 'delivered', 'تم التسليم')
                        }
                        className="px-3 py-2 rounded-lg bg-emerald-600 text-white font-bold hover:bg-emerald-700"
                      >
                        تم التسليم
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleCourierStageAction(
                            ord.id,
                            'cash_collected_and_settled',
                            'استلام النقود'
                          )
                        }
                        className="px-3 py-2 rounded-lg bg-slate-950 text-amber-300 font-extrabold hover:bg-slate-800"
                      >
                        استلام النقود
                      </button>
                    </div>

                    <div className="pt-1 flex justify-end">
                      <button
                        type="button"
                        onClick={() =>
                          handleRecordHandoverOrSettlement(
                            ord.id,
                            'courier_handover_to_tavila',
                            totalToCollect
                          )
                        }
                        className="px-4 py-2 rounded-lg bg-emerald-800 text-white font-bold hover:bg-emerald-900"
                      >
                        تسليم / توريد المبلغ المحصّل إلى TAVILA ({formatCurrencyEGP(totalToCollect)})
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* ================================================================== */}
        {/* صفحة شركة التوصيل المخصصة */}
        {/* ================================================================== */}
        {activeWorkspaceTab === 'delivery_company_page' && (
          <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">صفحة شركة التوصيل</h2>
                <p className="text-xs text-slate-500">
                  متابعة مهام الأسطول وحالة التسليم الخاصة بالشركة فقط مع رقم الواتساب المعتمد.
                </p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-bold"
              >
                تسجيل خروج
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              {orders.map((ord) => (
                <div
                  key={ord.id}
                  className="border border-slate-200 rounded-xl p-4 bg-slate-50 space-y-1.5"
                >
                  <div className="font-black text-sm text-slate-900">مهمة #{ord.id}</div>
                  <div>
                    حالة التسليم:{' '}
                    <span className="font-bold">
                      {TRACKING_STAGE_ORDER.find((s) => s.stage === ord.currentStage)?.title}
                    </span>
                  </div>
                  <div>حالة التحصيل: {ord.collectionStatus}</div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ================================================================== */}
        {/* صفحة الإدارة (متابعة تشغيلية منضبطة دون تعديل مالي مباشر غير معتمد) */}
        {/* ================================================================== */}
        {activeWorkspaceTab === 'admin_page' && (
          <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">صفحة الإدارة التشغيلية</h2>
                <p className="text-xs text-slate-500">
                  متابعة العمليات والطلبات والجاهزية والتسليم حتى استلام النقود، مع بقاء الاعتماد المالي النهائي بيد المدير العام وحده.
                </p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-bold"
              >
                تسجيل خروج
              </button>
            </div>

            <div className="space-y-3 text-xs">
              {orders.map((ord) => {
                const gross = ord.goodsSubtotal + ord.deliveryFee;
                const netAfterAdj = gross + ord.additions - ord.deductions;
                return (
                  <div
                    key={ord.id}
                    className="border border-slate-200 rounded-xl p-4 bg-slate-50 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="font-black text-sm text-slate-900">طلب #{ord.id}</div>
                      <div>
                        المرحلة:{' '}
                        <span className="font-bold">
                          {TRACKING_STAGE_ORDER.find((s) => s.stage === ord.currentStage)?.title}
                        </span>{' '}
                        • استلام النقود: {ord.courierCashCollected ? 'نعم' : 'لا'}
                      </div>
                      <div>
                        الحساب: {formatCurrencyEGP(gross)} | خصم: {formatCurrencyEGP(ord.deductions)} | إضافة:{' '}
                        {formatCurrencyEGP(ord.additions)} | الصافي: {formatCurrencyEGP(netAfterAdj)}
                      </div>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full font-bold ${
                        ord.gmFinancialApproved
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-900'
                      }`}
                    >
                      {ord.gmFinancialApproved ? 'معتمد من المدير العام' : 'بانتظار اعتماد المدير العام'}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* ================================================================== */}
        {/* بوابة دخول المدير العام بكود مبدئي قابل للتغيير عبر Gmail */}
        {/* ================================================================== */}
        {activeWorkspaceTab === 'gm_gate' && currentRole !== 'general_manager' && (
          <section className="max-w-lg mx-auto bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <h2 className="text-xl font-extrabold text-slate-900 text-center">
              بوابة دخول المدير العام
            </h2>
            <p className="text-xs text-slate-500 text-center">
              الصفة الإدارية العليا مخصصة وحصرية للمدير العام فقط مع تسجيل محاولات الدخول.
            </p>
            <form onSubmit={handleAdminGateLogin} className="space-y-3 text-xs">
              <input
                type="password"
                value={adminCodeInput}
                onChange={(e) => setAdminCodeInput(e.target.value)}
                placeholder="أدخل كود دخول الإدارة"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300"
              />
              {adminGateMessage && (
                <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 font-bold">
                  {adminGateMessage}
                </div>
              )}
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-slate-950 text-amber-300 font-extrabold hover:bg-slate-800"
              >
                دخول لوحة المدير العام
              </button>
            </form>
          </section>
        )}

        {/* ================================================================== */}
        {/* لوحة المدير العام الشاملة (الحصرية) */}
        {/* ================================================================== */}
        {activeWorkspaceTab === 'gm_console' && currentRole === 'general_manager' && (
          <section className="space-y-8">
            {/* بطاقة حصرية المدير العام */}
            <div className="bg-slate-950 text-white rounded-2xl p-6 border border-amber-400/40 flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                <span className="text-xs font-bold text-amber-300">
                  المدير العام الوحيد والحصري (لا يتم تعيين مدير عام آخر)
                </span>
                <h2 className="text-xl font-black">{EXCLUSIVE_GM_PROFILE.fullName}</h2>
                <p className="text-xs text-slate-300">
                  كافة التعديلات والحذف والترقيات والاعتمادات المالية وتغيير القنوات المخفية محصورة في صلاحياتك.
                </p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold"
              >
                تسجيل خروج
              </button>
            </div>

            {/* 1. قنوات استلام الأموال المخفية (إنستا + المحفظة) وتغييرها عبر المدير العام فقط */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-extrabold text-slate-900">
                    قنوات استلام الأموال المخفية (إنستا باي والمحفظة الإلكترونية)
                  </h3>
                  <p className="text-xs text-slate-500">
                    الأرقام محجوبة عن الزوار والمشتركين وقابلة للتغيير من خلالك وحدك.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setRevealHiddenChannelsToGM((prev) => !prev)}
                  className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-800 text-xs font-bold border border-slate-300"
                >
                  {revealHiddenChannelsToGM ? 'إخفاء الأرقام المعروضة' : 'إظهار الأرقام للمدير العام'}
                </button>
              </div>

              {revealHiddenChannelsToGM && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-amber-50 border border-amber-200 p-3.5 rounded-xl">
                  <div>
                    <span className="text-slate-600">رقم إنستا (InstaPay) الحالي: </span>
                    <span className="font-black text-slate-950">{hiddenChannels.instaPayNumber}</span>
                  </div>
                  <div>
                    <span className="text-slate-600">رقم المحفظة الإلكتروني الحالي: </span>
                    <span className="font-black text-slate-950">{hiddenChannels.walletNumber}</span>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <input
                  type="text"
                  value={newInstaPayInput}
                  onChange={(e) => setNewInstaPayInput(sanitizePhoneOrWhatsapp(e.target.value))}
                  placeholder="تحديث رقم إنستا (InstaPay)"
                  className="px-3 py-2 rounded-lg border border-slate-300"
                />
                <input
                  type="text"
                  value={newWalletInput}
                  onChange={(e) => setNewWalletInput(sanitizePhoneOrWhatsapp(e.target.value))}
                  placeholder="تحديث رقم المحفظة"
                  className="px-3 py-2 rounded-lg border border-slate-300"
                />
                <button
                  type="button"
                  onClick={handleUpdateHiddenPaymentChannels}
                  className="py-2 px-4 rounded-lg bg-slate-950 text-amber-300 font-extrabold"
                >
                  حفظ وتحديث قنوات الاستلام
                </button>
              </div>
            </div>

            {/* 2. أداة ترقية المشتركين وتحديث رقم الواتساب + تغيير كود الإدارة عبر Gmail */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <form
                onSubmit={handleUpgradeSubscriber}
                className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-3 text-xs"
              >
                <h3 className="text-base font-extrabold text-slate-900">
                  ترقية المشتركين وتحديث رقم الواتساب
                </h3>
                <select
                  value={upgradeTargetSubId}
                  onChange={(e) => setUpgradeTargetSubId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white font-bold"
                >
                  {subscribers
                    .filter((s) => s.id !== EXCLUSIVE_GM_PROFILE.id)
                    .map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.publicAlias} (الدور الحالي: {s.role})
                      </option>
                    ))}
                </select>
                <select
                  value={upgradeRoleInput}
                  onChange={(e) => setUpgradeRoleInput(e.target.value as UpgradableRole)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white font-bold"
                >
                  <option value="merchant">ترقية إلى: تاجر</option>
                  <option value="courier">ترقية إلى: مندوب / كابتن</option>
                  <option value="delivery_company">ترقية إلى: شركة توصيل</option>
                  <option value="admin">ترقية إلى: إدارة تشغيلية</option>
                </select>
                <input
                  type="text"
                  value={upgradeWhatsappInput}
                  onChange={(e) => setUpgradeWhatsappInput(sanitizePhoneOrWhatsapp(e.target.value))}
                  placeholder="رقم الواتساب المعتمد"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
                <input
                  type="text"
                  value={upgradeNoteInput}
                  onChange={(e) => setUpgradeNoteInput(sanitizeTextInput(e.target.value, 140))}
                  placeholder="ملاحظة أو سبب الترقية / الحالة"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-lg bg-amber-400 text-slate-950 font-extrabold"
                >
                  تطبيق الترقية وتحديث الواتساب
                </button>
              </form>

              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-3 text-xs">
                <h3 className="text-base font-extrabold text-slate-900">
                  تغيير كود دخول الإدارة (يتطلب تأكيد Gmail)
                </h3>
                <p className="text-slate-500">
                  بريد التأكيد المعتمد: {EXCLUSIVE_GM_PROFILE.approvalEmail}
                </p>
                <input
                  type="password"
                  value={newGmCodeInput}
                  onChange={(e) => setNewGmCodeInput(e.target.value)}
                  placeholder="أدخل الكود الجديد للإدارة"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
                <label className="flex items-center gap-2 font-bold text-slate-800">
                  <input
                    type="checkbox"
                    checked={gmailApprovalConfirmed}
                    onChange={(e) => setGmailApprovalConfirmed(e.target.checked)}
                  />
                  <span>أؤكد موافقة بريد Gmail على تغيير كود دخول الإدارة</span>
                </label>
                {adminGateMessage && (
                  <div className="p-2.5 rounded-lg bg-slate-100 text-slate-900 font-bold">
                    {adminGateMessage}
                  </div>
                )}
                <button
                  type="button"
                  onClick={handleUpdateGmAdminCodeWithGmailApproval}
                  className="w-full py-2.5 rounded-lg bg-slate-950 text-amber-300 font-extrabold"
                >
                  حفظ الكود الجديد بعد تأكيد Gmail
                </button>
              </div>
            </div>

            {/* 3. التتبع الكامل حتى استلام النقود + الحساب والخصم والإضافة + اعتماد المدير العام */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
              <h3 className="text-base font-extrabold text-slate-900">
                متابعة الطلبات والحساب والخصم والإضافة واعتماد المدير العام
              </h3>

              <form
                onSubmit={handleApplyFinanceAdjustment}
                className="grid grid-cols-1 sm:grid-cols-5 gap-2.5 bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs"
              >
                <select
                  value={selectedOrderForFinanceId}
                  onChange={(e) => setSelectedOrderForFinanceId(e.target.value)}
                  className="px-3 py-2 rounded-lg border border-slate-300 bg-white font-bold"
                >
                  {orders.map((o) => (
                    <option key={o.id} value={o.id}>
                      طلب #{o.id}
                    </option>
                  ))}
                </select>
                <select
                  value={financeAdjustmentMode}
                  onChange={(e) =>
                    setFinanceAdjustmentMode(
                      e.target.value as 'deduction' | 'addition' | 'waste_or_return'
                    )
                  }
                  className="px-3 py-2 rounded-lg border border-slate-300 bg-white font-bold"
                >
                  <option value="deduction">خصم</option>
                  <option value="addition">إضافة</option>
                  <option value="waste_or_return">مرتجع / هدر / تالف</option>
                </select>
                <input
                  type="number"
                  min="0"
                  step="0.5"
                  value={financeAdjustmentAmount}
                  onChange={(e) => setFinanceAdjustmentAmount(e.target.value)}
                  placeholder="القيمة بالجنيه"
                  className="px-3 py-2 rounded-lg border border-slate-300 bg-white"
                />
                <select
                  value={financeWasteBearer}
                  onChange={(e) =>
                    setFinanceWasteBearer(
                      e.target.value as 'merchant' | 'courier' | 'tavila' | 'customer'
                    )
                  }
                  className="px-3 py-2 rounded-lg border border-slate-300 bg-white"
                >
                  <option value="tavila">يتحملها: TAVILA</option>
                  <option value="merchant">يتحملها: التاجر</option>
                  <option value="courier">يتحملها: المندوب</option>
                  <option value="customer">يتحملها: العميل</option>
                </select>
                <button
                  type="submit"
                  className="py-2 px-3 rounded-lg bg-slate-950 text-amber-300 font-extrabold"
                >
                  تنفيذ التعديل المالي
                </button>
              </form>

              <div className="space-y-3 text-xs">
                {orders.map((ord) => {
                  const totalAfterAdj =
                    ord.goodsSubtotal + ord.deliveryFee + ord.additions - ord.deductions;
                  return (
                    <div
                      key={ord.id}
                      className="border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="font-black text-sm text-slate-900">
                          طلب #{ord.id} — المرحلة:{' '}
                          {TRACKING_STAGE_ORDER.find((s) => s.stage === ord.currentStage)?.title}
                        </div>
                        <div>
                          الإجمالي بعد الخصم والإضافة: {formatCurrencyEGP(totalAfterAdj)} • النقود:{' '}
                          {ord.courierCashCollected ? 'تم استلامها' : 'لم تُستلم بعد'} • مسلّم لـ TAVILA:{' '}
                          {formatCurrencyEGP(ord.handedToTavilaAmount)} • مسوّى للتاجر:{' '}
                          {formatCurrencyEGP(ord.merchantSettledAmount)}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleGmApproveOrderAndJournal(ord.id)}
                        className={`px-4 py-2 rounded-lg font-extrabold ${
                          ord.gmFinancialApproved
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-emerald-600 text-white hover:bg-emerald-700'
                        }`}
                      >
                        {ord.gmFinancialApproved
                          ? 'معتمد نهائياً ✓'
                          : 'اعتماد المدير العام للترحيل'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 4. المؤشرات (المالي، الأعضاء، المتاجر، التوصيل، الأصناف) + الدورة المحاسبية */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-base font-extrabold text-slate-900">
                  المؤشرات الرقابية والدورة المحاسبية (اليومية • دفتر الأستاذ • حساب الفترة)
                </h3>
                <div className="flex flex-wrap gap-1.5 text-xs">
                  <button
                    type="button"
                    onClick={() => setAccountingTab('indicators')}
                    className={`px-3 py-1.5 rounded-lg font-bold ${
                      accountingTab === 'indicators'
                        ? 'bg-slate-950 text-amber-300'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    المؤشرات
                  </button>
                  <button
                    type="button"
                    onClick={() => setAccountingTab('journal')}
                    className={`px-3 py-1.5 rounded-lg font-bold ${
                      accountingTab === 'journal'
                        ? 'bg-slate-950 text-amber-300'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    حساب اليومية
                  </button>
                  <button
                    type="button"
                    onClick={() => setAccountingTab('ledger')}
                    className={`px-3 py-1.5 rounded-lg font-bold ${
                      accountingTab === 'ledger'
                        ? 'bg-slate-950 text-amber-300'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    دفتر الأستاذ
                  </button>
                  <button
                    type="button"
                    onClick={() => setAccountingTab('period')}
                    className={`px-3 py-1.5 rounded-lg font-bold ${
                      accountingTab === 'period'
                        ? 'bg-slate-950 text-amber-300'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    حساب الفترة
                  </button>
                </div>
              </div>

              {accountingTab === 'indicators' && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="text-slate-500">المؤشر المالي — إجمالي الطلبات</div>
                    <div className="text-base font-black text-slate-900 mt-1">
                      {formatCurrencyEGP(financialSummary.ordersTotal)}
                    </div>
                  </div>
                  <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200">
                    <div className="text-emerald-800">صافي الدخل المعتمد</div>
                    <div className="text-base font-black text-emerald-950 mt-1">
                      {formatCurrencyEGP(financialSummary.approvedNetIncome)}
                    </div>
                  </div>
                  <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200">
                    <div className="text-amber-900">مؤشر الأعضاء والمتاجر</div>
                    <div className="text-base font-black text-amber-950 mt-1">
                      {subscribers.length} عضو •{' '}
                      {subscribers.filter((s) => s.role === 'merchant').length} متجر
                    </div>
                  </div>
                  <div className="p-3.5 rounded-xl bg-sky-50 border border-sky-200">
                    <div className="text-sky-900">مؤشر التوصيل والأصناف</div>
                    <div className="text-base font-black text-sky-950 mt-1">
                      {orders.length} طلب • {products.length} صنف
                    </div>
                  </div>
                </div>
              )}

              {accountingTab === 'journal' && (
                <div className="overflow-x-auto text-xs">
                  <table className="w-full text-right border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50">
                        <th className="p-2.5">البيان</th>
                        <th className="p-2.5">مدين</th>
                        <th className="p-2.5">دائن</th>
                        <th className="p-2.5">الحالة</th>
                        <th className="p-2.5">الاعتماد</th>
                      </tr>
                    </thead>
                    <tbody>
                      {journalEntries.map((j) => (
                        <tr key={j.id} className="border-b border-slate-100">
                          <td className="p-2.5 font-semibold">{j.description}</td>
                          <td className="p-2.5">{formatCurrencyEGP(j.debit)}</td>
                          <td className="p-2.5">{formatCurrencyEGP(j.credit)}</td>
                          <td className="p-2.5">
                            {j.status === 'gm_approved' ? 'معتمد' : 'معلق بالاعتماد'}
                          </td>
                          <td className="p-2.5">
                            {j.status !== 'gm_approved' ? (
                              <button
                                type="button"
                                onClick={() => handleGmApproveSingleJournalEntry(j.id)}
                                className="px-2.5 py-1 rounded bg-emerald-600 text-white font-bold"
                              >
                                اعتماد
                              </button>
                            ) : (
                              <span className="text-emerald-700 font-bold">✓</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {accountingTab === 'ledger' && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                  {ledgerByAccount.map((acc) => (
                    <div
                      key={acc.key}
                      className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 space-y-1"
                    >
                      <div className="font-black text-slate-900">{acc.label}</div>
                      <div>إجمالي المدين: {formatCurrencyEGP(acc.debit)}</div>
                      <div>إجمالي الدائن: {formatCurrencyEGP(acc.credit)}</div>
                      <div className="font-bold text-slate-950">
                        الرصيد: {formatCurrencyEGP(acc.balance)}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {accountingTab === 'period' && (
                <div className="space-y-3 text-xs">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setPeriodFilter('all')}
                      className={`px-3 py-1 rounded-lg font-bold ${
                        periodFilter === 'all' ? 'bg-slate-900 text-white' : 'bg-slate-100'
                      }`}
                    >
                      الفترة الكاملة
                    </button>
                    <button
                      type="button"
                      onClick={() => setPeriodFilter('today')}
                      className={`px-3 py-1 rounded-lg font-bold ${
                        periodFilter === 'today' ? 'bg-slate-900 text-white' : 'bg-slate-100'
                      }`}
                    >
                      حركة اليوم
                    </button>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      إجمالي رسوم التوصيل: {formatCurrencyEGP(financialSummary.deliveryFeesTotal)}
                    </div>
                    <div>
                      المرتجعات والهدر: {formatCurrencyEGP(financialSummary.wasteAndReturnsTotal)}
                    </div>
                    <div className="font-black text-emerald-800">
                      صافي الدخل المعتمد: {formatCurrencyEGP(financialSummary.approvedNetIncome)}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* 5. إدارة الإعلانات والبنرات + سجل النشاط والتنبيهات الأمنية */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
              <form
                onSubmit={handleAddPromoBanner}
                className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-3"
              >
                <h3 className="text-base font-extrabold text-slate-900">
                  إدارة الإعلانات والبنرات والعروض
                </h3>
                <input
                  type="text"
                  value={newBannerTitle}
                  onChange={(e) => setNewBannerTitle(e.target.value)}
                  placeholder="عنوان الإعلان أو العرض"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
                <input
                  type="text"
                  value={newBannerSubtitle}
                  onChange={(e) => setNewBannerSubtitle(e.target.value)}
                  placeholder="تفاصيل مختصرة للعرض"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
                <button
                  type="submit"
                  className="w-full py-2 rounded-lg bg-slate-950 text-amber-300 font-extrabold"
                >
                  نشر الإعلان
                </button>
              </form>

              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-2.5">
                <h3 className="text-base font-extrabold text-slate-900">
                  التنبيهات الأمنية وسجل النشاط والمراجعة
                </h3>
                <div className="max-h-56 overflow-y-auto space-y-2">
                  {logs.map((lg) => (
                    <div
                      key={lg.id}
                      className={`p-2.5 rounded-lg border ${
                        lg.severity === 'critical'
                          ? 'bg-rose-50 border-rose-200 text-rose-900'
                          : lg.severity === 'warning'
                          ? 'bg-amber-50 border-amber-200 text-amber-950'
                          : 'bg-slate-50 border-slate-200 text-slate-800'
                      }`}
                    >
                      <div className="font-bold">{lg.message}</div>
                      <div className="text-[10px] opacity-70 mt-0.5">{lg.timestamp}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export default App;
