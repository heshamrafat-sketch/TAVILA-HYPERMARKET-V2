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
                activeWorkspace
