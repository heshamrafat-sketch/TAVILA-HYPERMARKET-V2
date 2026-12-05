import './notifications-mobile-fix.css';
import React, { useEffect, useState } from 'react';
import StaffGate from './StaffGate';

const TAVILA_FALLBACK_STYLES = `
  [dir="rtl"] { direction: rtl; text-align: right; font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; }
  .tv-shell { min-height: 100vh; background: #f1f5f9; color: #0f172a; }
  .tv-card { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; padding: 16px; box-shadow: 0 1px 3px rgba(15,23,42,0.06); }
  .tv-btn { display: inline-flex; align-items: center; justify-content: center; gap: 6px; padding: 10px 16px; border-radius: 12px; font-weight: 800; font-size: 13px; border: none; cursor: pointer; text-decoration: none; }
  .tv-btn-primary { background: #059669; color: #ffffff; }
  .tv-btn-dark { background: #0f172a; color: #ffffff; }
  .tv-btn-warn { background: #f59e0b; color: #0f172a; }
  .tv-btn-danger { background: #e11d48; color: #ffffff; }
  .tv-input, .tv-select { width: 100%; box-sizing: border-box; padding: 10px 12px; border-radius: 12px; border: 1px solid #cbd5e1; background: #ffffff; color: #0f172a; font-size: 14px; }
`;

const BOOT_CONFIG_KEY = 'tavila_boot_prefs_v1';

export default function App() {
  const [unlocked, setUnlocked] = useState<boolean>(true);
  const [compactTopBar, setCompactTopBar] = useState<boolean>(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(BOOT_CONFIG_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (typeof parsed.unlocked === 'boolean') setUnlocked(parsed.unlocked);
        if (typeof parsed.compactTopBar === 'boolean') setCompactTopBar(parsed.compactTopBar);
      }
    } catch {}
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(BOOT_CONFIG_KEY, JSON.stringify({ unlocked, compactTopBar }));
    } catch {}
  }, [unlocked, compactTopBar]);

  if (!unlocked) {
    return (
      <div dir="rtl" className="min-h-screen bg-slate-100 p-6">
        <StaffGate onUnlock={() => setUnlocked(true)} />
      </div>
    );
  }

  return (
    <div dir="rtl" className="min-h-screen bg-slate-100 tv-shell">
      <style>{TAVILA_FALLBACK_STYLES}</style>
      <div className="bg-slate-950 text-slate-300 text-xs px-4 py-1.5 flex items-center justify-between border-b border-slate-800">
        <span>صفحة الإدارة والمدير العام مفعّلة بالكامل داخل App.tsx</span>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setCompactTopBar((prev) => !prev)}
            className="text-emerald-400 hover:underline font-bold cursor-pointer"
          >
            {compactTopBar ? 'توسيع الشريط' : 'ضغط الشريط'}
          </button>
          <button
            type="button"
            onClick={() => setUnlocked(false)}
            className="text-amber-400 hover:underline font-bold cursor-pointer"
          >
            بوابة الطاقم (StaffGate)
          </button>
        </div>
      </div>
      <div className={compactTopBar ? 'py-1' : ''}>
        <AdminControlCenter />
      </div>
    </div>
  );
}

// src/App.tsx
// التعديل الشامل المدمج لصفحة الإدارة والمدير العام وتسهيل التعديل والإضافة والمسح والترحيل والإخفاء
// مع ظهور زر عدسة البحث الثابتة المتحركة فقط بعد التمرير (Scroll)
// وتصفير عداد جرس الإشعارات تلقائياً بعد اطلاع العميل على الإشعار
// وتحديث وتنسيق أزرار لوحة الإدارة والمدير العام

import {
  ShoppingCart,
  User,
  Home,
  CreditCard,
  Search,
  Bell,
  LayoutDashboard,
  Layers,
  Plus,
  Edit3,
  Trash2,
  ArrowRightLeft,
  Eye,
  EyeOff,
  ClipboardCheck,
  DollarSign,
  ShieldAlert,
  UserCheck,
  CheckCircle2,
  XCircle,
  Repeat,
  Package,
  Download,
  Undo2,
  Sparkles,
  Store,
  Clock,
  Filter,
  Activity,
  SlidersHorizontal,
  ShieldCheck,
  Award,
  X,
  CheckCheck,
} from 'lucide-react';

type AdminSection =
  | 'overview'
  | 'placements'
  | 'assignments'
  | 'accounts'
  | 'isolation'
  | 'approvals'
  | 'subscriptions'
  | 'orders';

type SiteZone =
  | 'الرئيسية - بانر علوي'
  | 'الأقسام المختارة'
  | 'عروض اليوم'
  | 'المنتجات المميزة'
  | 'الفوتر والروابط';

type VisibilityState = 'visible' | 'hidden';

interface ExecutiveProfile {
  executiveName: string;
  adminRoleTitle: string;
  generalManagerTitle: string;
  governanceBadge: string;
  scopeSummary: string;
  authorityPillars: string[];
}

const EXECUTIVE_PROFILE: ExecutiveProfile = {
  executiveName: 'هشام أحمد رأفت',
  adminRoleTitle: 'مدير الأغذية والمشروبات بالجودة العالمية ومراقبة عمليات التصنيع والتكاليف',
  generalManagerTitle: 'المدير العام على الفنيين والعمال والإدارة التنفيذية',
  governanceBadge: 'صفة الإدارة والمدير العام المعتمدة • +31 سنة خبرة',
  scopeSummary:
    'القيادة التنفيذية والإشراف العام على الفنيين والعمال والتشغيل وجودة الأغذية والمشروبات وتصنيع الشربات وسلامة الغذاء (Food Safety) ومراقبة التكاليف واللوجستيات.',
  authorityPillars: [
    'مدير عام على الفنيين والعمال',
    'الجودة العالمية وسلامة الغذاء (Food Safety)',
    'مراقبة عمليات التصنيع وتصنيع الشربات',
    'مراقبة التكاليف والحسابات والتشغيل',
  ],
};

interface CustomerNotification {
  id: string;
  title: string;
  body: string;
  timeLabel: string;
  read: boolean;
}

const DEFAULT_NOTIFICATIONS: CustomerNotification[] = [
  {
    id: 'NTF-01',
    title: 'تأكيد حالة الطلب وتجهيز الشحنة',
    body: 'تمت مراجعة طلبك وتجهيزه في القسم المختص داخل بورسعيد.',
    timeLabel: 'منذ 3 دقائق',
    read: false,
  },
  {
    id: 'NTF-02',
    title: 'عروض خاصة على الأغذية والمشروبات',
    body: 'تتوفر الآن عروض يومية مختارة على منتجات الألبان والشراب والبطاطس.',
    timeLabel: 'منذ 20 دقيقة',
    read: false,
  },
  {
    id: 'NTF-03',
    title: 'تحديث بيانات التوصيل والحساب',
    body: 'يمكنك متابعة تفاصيل طلباتك وإشعاراتك الفورية في أي وقت.',
    timeLabel: 'منذ ساعة',
    read: false,
  },
];

interface SitePlacement {
  id: string;
  title: string;
  zone: SiteZone;
  merchant: string;
  price: number;
  visibility: VisibilityState;
  position: number;
  updatedAt: string;
}

interface AssignmentRecord {
  id: string;
  task: string;
  owner: string;
  unit: 'التشغيل والجودة' | 'المخازن واللوجستيات' | 'المبيعات والتجار' | 'الطلبات والتوصيل';
  urgency: 'عاجل' | 'متوسط' | 'عادي';
  trackingState: 'قيد التنفيذ' | 'مكتمل' | 'متأخر';
  deadline: string;
}

interface AccountEntry {
  id: string;
  refNo: string;
  category: 'إيراد اشتراك' | 'عمولة طلب' | 'تسوية تاجر' | 'مصروف تشغيلي';
  party: string;
  amount: number;
  flow: 'in' | 'out';
  date: string;
  settled: 'مؤكد' | 'معلق';
}

interface StaffAccount {
  id: string;
  fullName: string;
  roleTitle: string;
  assignedScope: string;
  isolated: boolean;
  assignedCount: number;
  lastActivity: string;
}

interface MerchantEditRequest {
  id: string;
  merchantName: string;
  targetField: string;
  beforeValue: string;
  afterValue: string;
  requestedAt: string;
  decision: 'بانتظار الموافقة' | 'موافق عليه' | 'مرفوض';
}

interface SubscriptionItem {
  id: string;
  merchantName: string;
  tier: 'الباقة الأساسية' | 'الباقة المتقدمة' | 'باقة الهايبر الكاملة';
  monthlyPrice: number;
  nextBillingDate: string;
  autoRenew: boolean;
  activeState: 'نشط' | 'ينتهي قريباً' | 'موقوف';
}

interface CustomerOrder {
  id: string;
  customerName: string;
  merchantName: string;
  itemsCount: number;
  totalAmount: number;
  stage: 'جديد' | 'قيد التجهيز' | 'خرج للتوصيل' | 'تم التسليم';
  assignedTo: string;
  createdLabel: string;
}

const ZONES_LIST: SiteZone[] = [
  'الرئيسية - بانر علوي',
  'الأقسام المختارة',
  'عروض اليوم',
  'المنتجات المميزة',
  'الفوتر والروابط',
];

const ORDER_STAGES_LIST: CustomerOrder['stage'][] = [
  'جديد',
  'قيد التجهيز',
  'خرج للتوصيل',
  'تم التسليم',
];

const DEFAULT_PLACEMENTS: SitePlacement[] = [
  {
    id: 'PLC-01',
    title: 'عروض الطازج والمخبوزات اليومية',
    zone: 'الرئيسية - بانر علوي',
    merchant: 'مخبز ومطبخ بورسعيد',
    price: 0,
    visibility: 'visible',
    position: 1,
    updatedAt: 'الآن',
  },
  {
    id: 'PLC-02',
    title: 'تشكيلة الشراب والمشروبات الباردة',
    zone: 'عروض اليوم',
    merchant: 'واحة المشروبات الدولية',
    price: 45,
    visibility: 'visible',
    position: 2,
    updatedAt: 'منذ 15 دقيقة',
  },
  {
    id: 'PLC-03',
    title: 'منتجات البطاطس المجمدة والتعبئة',
    zone: 'الأقسام المختارة',
    merchant: 'مزارع التونكايا الغذائية',
    price: 85,
    visibility: 'visible',
    position: 3,
    updatedAt: 'منذ 40 دقيقة',
  },
  {
    id: 'PLC-04',
    title: 'قطع ديكور منزلي ومباخر سيراميك',
    zone: 'المنتجات المميزة',
    merchant: 'دورا هوم جاليري',
    price: 320,
    visibility: 'hidden',
    position: 4,
    updatedAt: 'منذ ساعة',
  },
];

const DEFAULT_ASSIGNMENTS: AssignmentRecord[] = [
  {
    id: 'ASG-11',
    task: 'مراجعة فحص سلامة الغذاء والدفعات الواردة',
    owner: 'محمود عبد الله',
    unit: 'التشغيل والجودة',
    urgency: 'عاجل',
    trackingState: 'قيد التنفيذ',
    deadline: 'اليوم 11:30 م',
  },
  {
    id: 'ASG-12',
    task: 'مطابقة أرصدة المخزن وترحيل النواقص',
    owner: 'سارة حسن',
    unit: 'المخازن واللوجستيات',
    urgency: 'متوسط',
    trackingState: 'قيد التنفيذ',
    deadline: 'غداً 01:00 م',
  },
  {
    id: 'ASG-13',
    task: 'اعتماد قوائم الأسعار الجديدة للتجار',
    owner: 'كريم منصور',
    unit: 'المبيعات والتجار',
    urgency: 'عاجل',
    trackingState: 'متأخر',
    deadline: 'اليوم 08:00 م',
  },
];

const DEFAULT_ACCOUNTS: AccountEntry[] = [
  {
    id: 'FIN-101',
    refNo: 'INV-2026-301',
    category: 'إيراد اشتراك',
    party: 'مخبز ومطبخ بورسعيد',
    amount: 2400,
    flow: 'in',
    date: '2026-12-05',
    settled: 'مؤكد',
  },
  {
    id: 'FIN-102',
    refNo: 'ORD-2026-712',
    category: 'عمولة طلب',
    party: 'واحة المشروبات الدولية',
    amount: 680,
    flow: 'in',
    date: '2026-12-05',
    settled: 'مؤكد',
  },
  {
    id: 'FIN-103',
    refNo: 'STL-2026-204',
    category: 'تسوية تاجر',
    party: 'مزارع التونكايا الغذائية',
    amount: 5150,
    flow: 'out',
    date: '2026-12-05',
    settled: 'معلق',
  },
  {
    id: 'FIN-104',
    refNo: 'EXP-2026-088',
    category: 'مصروف تشغيلي',
    party: 'خدمات التوصيل والمنصات',
    amount: 920,
    flow: 'out',
    date: '2026-12-04',
    settled: 'مؤكد',
  },
];

const DEFAULT_STAFF: StaffAccount[] = [
  {
    id: 'STF-101',
    fullName: 'محمود عبد الله',
    roleTitle: 'مشرف جودة وتشغيل',
    assignedScope: 'عروض اليوم + المنتجات المميزة',
    isolated: false,
    assignedCount: 4,
    lastActivity: 'تحديث دفعة تشغيلية',
  },
  {
    id: 'STF-102',
    fullName: 'سارة حسن',
    roleTitle: 'منسقة مخازن وطلبات',
    assignedScope: 'الأقسام المختارة',
    isolated: false,
    assignedCount: 3,
    lastActivity: 'ترحيل طلب عميل',
  },
  {
    id: 'STF-103',
    fullName: 'حساب مراجعة خارجي',
    roleTitle: 'مراجع مؤقت',
    assignedScope: 'مقيد مؤقتاً',
    isolated: true,
    assignedCount: 0,
    lastActivity: 'تم عزل الحساب أمنياً',
  },
];

const DEFAULT_APPROVALS: MerchantEditRequest[] = [
  {
    id: 'APR-301',
    merchantName: 'مزارع التونكايا الغذائية',
    targetField: 'سعر عبوة البطاطس 2.5 كجم',
    beforeValue: '85 ج.م',
    afterValue: '92 ج.م',
    requestedAt: 'منذ 18 دقيقة',
    decision: 'بانتظار الموافقة',
  },
  {
    id: 'APR-302',
    merchantName: 'دورا هوم جاليري',
    targetField: 'الكمية المتاحة في المخزن',
    beforeValue: '18 قطعة',
    afterValue: '42 قطعة',
    requestedAt: 'منذ 35 دقيقة',
    decision: 'بانتظار الموافقة',
  },
  {
    id: 'APR-303',
    merchantName: 'واحة المشروبات الدولية',
    targetField: 'عنوان البانر الترويجي',
    beforeValue: 'تشكيلة الشراب والمشروبات الباردة',
    afterValue: 'عروض الشتاء الكبرى على المشروبات',
    requestedAt: 'منذ ساعة',
    decision: 'بانتظار الموافقة',
  },
];

const DEFAULT_SUBSCRIPTIONS: SubscriptionItem[] = [
  {
    id: 'SUB-401',
    merchantName: 'مخبز ومطبخ بورسعيد',
    tier: 'باقة الهايبر الكاملة',
    monthlyPrice: 2400,
    nextBillingDate: '2027-01-05',
    autoRenew: true,
    activeState: 'نشط',
  },
  {
    id: 'SUB-402',
    merchantName: 'واحة المشروبات الدولية',
    tier: 'الباقة المتقدمة',
    monthlyPrice: 1450,
    nextBillingDate: '2026-12-12',
    autoRenew: true,
    activeState: 'ينتهي قريباً',
  },
  {
    id: 'SUB-403',
    merchantName: 'دورا هوم جاليري',
    tier: 'الباقة الأساسية',
    monthlyPrice: 750,
    nextBillingDate: '2026-12-28',
    autoRenew: false,
    activeState: 'موقوف',
  },
];

const DEFAULT_ORDERS: CustomerOrder[] = [
  {
    id: 'ORD-501',
    customerName: 'أحمد سمير',
    merchantName: 'مخبز ومطبخ بورسعيد',
    itemsCount: 6,
    totalAmount: 540,
    stage: 'جديد',
    assignedTo: 'سارة حسن',
    createdLabel: 'منذ 5 دقائق',
  },
  {
    id: 'ORD-502',
    customerName: 'منى عادل',
    merchantName: 'واحة المشروبات الدولية',
    itemsCount: 12,
    totalAmount: 890,
    stage: 'قيد التجهيز',
    assignedTo: 'محمود عبد الله',
    createdLabel: 'منذ 22 دقيقة',
  },
  {
    id: 'ORD-503',
    customerName: 'ياسر إبراهيم',
    merchantName: 'مزارع التونكايا الغذائية',
    itemsCount: 4,
    totalAmount: 368,
    stage: 'خرج للتوصيل',
    assignedTo: 'سارة حسن',
    createdLabel: 'منذ 45 دقيقة',
  },
];


type ExtendedAdminSection =
  | AdminSection
  | 'categories'
  | 'products'
  | 'roles'
  | 'partners'
  | 'monitor';

interface SubCategoryItem {
  id: string;
  name: string;
  productCount: number;
  active: boolean;
}

interface MainCategoryItem {
  id: string;
  name: string;
  code: string;
  owner: string;
  active: boolean;
  subcategories: SubCategoryItem[];
}

interface CatalogProductItem {
  id: string;
  sku: string;
  name: string;
  mainCategory: string;
  subCategory: string;
  partnerPage: string;
  price: number;
  stock: number;
  status: 'متاح' | 'منخفض' | 'مخفي';
}

interface PersonRoleAssignment {
  id: string;
  personName: string;
  department: string;
  role: 'مدير عام' | 'مدير عمليات وجودة' | 'مشرف أقسام ومنتجات' | 'مسؤول شركاء Tavila' | 'فني / عامل تشغيل';
  assignedUnits: string[];
  active: boolean;
}

interface TavilaPartnerPage {
  id: string;
  slug: string;
  partnerName: string;
  specialty: string;
  managerName: string;
  featuredProductsCount: number;
  published: boolean;
  healthScore: number;
}

interface OperationStreamEvent {
  id: string;
  timestamp: string;
  domain: 'المنتجات' | 'الأقسام' | 'الأشخاص والأدوار' | 'شركاء Tavila' | 'الطلبات والتشغيل';
  actionType: 'إضافة' | 'تعديل' | 'حذف' | 'إسناد' | 'ترحيل';
  summary: string;
  actor: string;
  status: 'سليم' | 'تنبيه' | 'حرج';
}

const DEFAULT_CATEGORIES: MainCategoryItem[] = [
  {
    id: 'CAT-01',
    name: 'الأغذية والمشروبات والشراب',
    code: 'FNB-MAIN',
    owner: 'هشام أحمد رأفت',
    active: true,
    subcategories: [
      { id: 'SUB-101', name: 'تصنيع الشربات والعصائر', productCount: 24, active: true },
      { id: 'SUB-102', name: 'البطاطس المجمدة والتعبئة', productCount: 18, active: true },
      { id: 'SUB-103', name: 'المخبوزات والمنتجات الطازجة', productCount: 31, active: true },
    ],
  },
  {
    id: 'CAT-02',
    name: 'الديكور المنزلي والسيراميك',
    code: 'DEC-MAIN',
    owner: 'سارة حسن',
    active: true,
    subcategories: [
      { id: 'SUB-201', name: 'مباخر وفازات سيراميك وخرسانة', productCount: 16, active: true },
      { id: 'SUB-202', name: 'شموع وقواعد أكواب يدوية', productCount: 12, active: true },
    ],
  },
  {
    id: 'CAT-03',
    name: 'اللوجستيات والمخازن والتوريد',
    code: 'LOG-MAIN',
    owner: 'محمود عبد الله',
    active: true,
    subcategories: [
      { id: 'SUB-301', name: 'مستلزمات التعبئة والتغليف', productCount: 19, active: true },
      { id: 'SUB-302', name: 'معدات السلامة والجودة (Food Safety)', productCount: 9, active: true },
    ],
  },
];

const DEFAULT_PRODUCTS: CatalogProductItem[] = [
  {
    id: 'PRD-01',
    sku: 'TVL-SYR-001',
    name: 'مركز شراب الفواكه الطبيعي 5 لتر',
    mainCategory: 'الأغذية والمشروبات والشراب',
    subCategory: 'تصنيع الشربات والعصائر',
    partnerPage: 'صفحة واحة المشروبات الدولية',
    price: 260,
    stock: 85,
    status: 'متاح',
  },
  {
    id: 'PRD-02',
    sku: 'TVL-POT-002',
    name: 'بطاطس نصف مقلية جاهزة للقلي 2.5 كجم',
    mainCategory: 'الأغذية والمشروبات والشراب',
    subCategory: 'البطاطس المجمدة والتعبئة',
    partnerPage: 'صفحة مزارع التونكايا الغذائية',
    price: 92,
    stock: 14,
    status: 'منخفض',
  },
  {
    id: 'PRD-03',
    sku: 'TVL-DEC-003',
    name: 'مبخرة سيراميك مطفية أسود وذهبي',
    mainCategory: 'الديكور المنزلي والسيراميك',
    subCategory: 'مباخر وفازات سيراميك وخرسانة',
    partnerPage: 'صفحة دورا هوم جاليري',
    price: 340,
    stock: 28,
    status: 'متاح',
  },
];

const DEFAULT_ROLES_PEOPLE: PersonRoleAssignment[] = [
  {
    id: 'USR-01',
    personName: 'هشام أحمد رأفت',
    department: 'الإدارة العليا والتشغيل والجودة',
    role: 'مدير عام',
    assignedUnits: ['جميع الأقسام', 'شركاء Tavila', 'مراقبة العمليات', 'الفنيين والعمال'],
    active: true,
  },
  {
    id: 'USR-02',
    personName: 'محمود عبد الله',
    department: 'الجودة وسلامة الغذاء والتشغيل',
    role: 'مدير عمليات وجودة',
    assignedUnits: ['الأغذية والمشروبات والشراب', 'مراقبة العمليات'],
    active: true,
  },
  {
    id: 'USR-03',
    personName: 'سارة حسن',
    department: 'الأقسام والمنتجات والشركاء',
    role: 'مشرف أقسام ومنتجات',
    assignedUnits: ['الديكور المنزلي والسيراميك', 'صفحات شركاء Tavila'],
    active: true,
  },
];

const DEFAULT_PARTNER_PAGES: TavilaPartnerPage[] = [
  {
    id: 'PRT-01',
    slug: '/partners/wahet-al-mashrobat',
    partnerName: 'واحة المشروبات الدولية',
    specialty: 'المشروبات والشراب المركز',
    managerName: 'محمود عبد الله',
    featuredProductsCount: 24,
    published: true,
    healthScore: 98,
  },
  {
    id: 'PRT-02',
    slug: '/partners/altunkaya-foods',
    partnerName: 'مزارع التونكايا الغذائية',
    specialty: 'البطاطس والتعبئة والتصدير',
    managerName: 'هشام أحمد رأفت',
    featuredProductsCount: 18,
    published: true,
    healthScore: 95,
  },
  {
    id: 'PRT-03',
    slug: '/partners/dora-home-gallery',
    partnerName: 'دورا هوم جاليري',
    specialty: 'ديكور منزلي وسيراميك يدوي',
    managerName: 'سارة حسن',
    featuredProductsCount: 16,
    published: true,
    healthScore: 92,
  },
];

const DEFAULT_OPS_EVENTS: OperationStreamEvent[] = [
  {
    id: 'OPS-901',
    timestamp: 'الآن',
    domain: 'شركاء Tavila',
    actionType: 'ترحيل',
    summary: 'ترحيل حملة منتجات الشراب والبطاطس إلى واجهة صفحة واحة المشروبات الدولية.',
    actor: 'هشام أحمد رأفت',
    status: 'سليم',
  },
  {
    id: 'OPS-902',
    timestamp: 'منذ 4 دقائق',
    domain: 'المنتجات',
    actionType: 'تعديل',
    summary: 'تحديث مخزون بطاطس 2.5 كجم إلى 14 عبوة وتفعيل تنبيه حد إعادة الطلب.',
    actor: 'محمود عبد الله',
    status: 'تنبيه',
  },
  {
    id: 'OPS-903',
    timestamp: 'منذ 11 دقيقة',
    domain: 'الأشخاص والأدوار',
    actionType: 'إسناد',
    summary: 'إسناد صلاحية متابعة صفحات شركاء Tavila والأقسام الفرعية إلى سارة حسن.',
    actor: 'هشام أحمد رأفت',
    status: 'سليم',
  },
];

export function AdminControlCenter() {
  const [section, setSection] = useState<ExtendedAdminSection>('overview');

  // الأقسام الرئيسية والفرعية
  const [categories, setCategories] = useState<MainCategoryItem[]>(DEFAULT_CATEGORIES);
  const [newMainCatName, setNewMainCatName] = useState('');
  const [newMainCatOwner, setNewMainCatOwner] = useState('هشام أحمد رأفت');
  const [selectedMainCatId, setSelectedMainCatId] = useState<string>('CAT-01');
  const [newSubCatName, setNewSubCatName] = useState('');
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [editingCatName, setEditingCatName] = useState('');

  // المنتجات
  const [products, setProducts] = useState<CatalogProductItem[]>(DEFAULT_PRODUCTS);
  const [prodName, setProdName] = useState('');
  const [prodSku, setProdSku] = useState('');
  const [prodMainCat, setProdMainCat] = useState('الأغذية والمشروبات والشراب');
  const [prodSubCat, setProdSubCat] = useState('تصنيع الشربات والعصائر');
  const [prodPartner, setProdPartner] = useState('صفحة واحة المشروبات الدولية');
  const [prodPrice, setProdPrice] = useState('120');
  const [prodStock, setProdStock] = useState('25');
  const [editingProdId, setEditingProdId] = useState<string | null>(null);

  // الأشخاص والأدوار
  const [peopleRoles, setPeopleRoles] = useState<PersonRoleAssignment[]>(DEFAULT_ROLES_PEOPLE);
  const [personNameInput, setPersonNameInput] = useState('');
  const [personDeptInput, setPersonDeptInput] = useState('التشغيل والجودة');
  const [personRoleInput, setPersonRoleInput] = useState<PersonRoleAssignment['role']>('مشرف أقسام ومنتجات');
  const [personUnitInput, setPersonUnitInput] = useState('الأقسام الرئيسية والفرعية');

  // صفحات شركاء Tavila
  const [partnerPages, setPartnerPages] = useState<TavilaPartnerPage[]>(DEFAULT_PARTNER_PAGES);
  const [partnerNameInput, setPartnerNameInput] = useState('');
  const [partnerSlugInput, setPartnerSlugInput] = useState('');
  const [partnerSpecInput, setPartnerSpecInput] = useState('');
  const [partnerManagerInput, setPartnerManagerInput] = useState('هشام أحمد رأفت');

  // مراقبة العمليات المباشرة
  const [opsEvents, setOpsEvents] = useState<OperationStreamEvent[]>(DEFAULT_OPS_EVENTS);
  const [opsFilterDomain, setOpsFilterDomain] = useState<string>('الكل');


  // حفظ واسترجاع الحالة تلقائياً عبر localStorage لضمان بقاء التعديلات
  const STORAGE_KEY = 'tavila_admin_control_v7';
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.categories) setCategories(parsed.categories);
        if (parsed.products) setProducts(parsed.products);
        if (parsed.peopleRoles) setPeopleRoles(parsed.peopleRoles);
        if (parsed.partnerPages) setPartnerPages(parsed.partnerPages);
        if (parsed.opsEvents) setOpsEvents(parsed.opsEvents);
        if (parsed.placements) setPlacements(parsed.placements);
        if (parsed.profile) setProfile(parsed.profile);
      }
    } catch {
      // تجاهل أخطاء التخزين المحلي
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          categories,
          products,
          peopleRoles,
          partnerPages,
          opsEvents,
          placements,
          profile,
        })
      );
    } catch {
      // تجاهل أخطاء التخزين المحلي
    }
  }, [hydrated, categories, products, peopleRoles, partnerPages, opsEvents, placements, profile]);

  const resetAllDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setCategories(DEFAULT_CATEGORIES);
    setProducts(DEFAULT_PRODUCTS);
    setPeopleRoles(DEFAULT_ROLES_PEOPLE);
    setPartnerPages(DEFAULT_PARTNER_PAGES);
    setOpsEvents(DEFAULT_OPS_EVENTS);
    setPlacements(DEFAULT_PLACEMENTS);
    setProfile(EXECUTIVE_PROFILE);
    pushNotice('تمت إعادة ضبط بيانات لوحة الإدارة إلى الوضع الافتراضي.');
  };

  const logOperation = (
    domain: OperationStreamEvent['domain'],
    actionType: OperationStreamEvent['actionType'],
    summary: string,
    status: OperationStreamEvent['status'] = 'سليم'
  ) => {
    setOpsEvents((prev) => [
      {
        id: `OPS-${Math.floor(100 + Math.random() * 899)}`,
        timestamp: 'الآن',
        domain,
        actionType,
        summary,
        actor: profile.executiveName,
        status,
      },
      ...prev.slice(0, 29),
    ]);
  };
  const [query, setQuery] = useState('');
  const [selectedZoneFilter, setSelectedZoneFilter] = useState<string>('الكل');
  const [selectedVisibilityFilter, setSelectedVisibilityFilter] = useState<string>('الكل');

  // ظهور زر عدسة البحث الثابتة المتحركة فقط بعد التمرير (Scroll)
  const [hasScrolled, setHasScrolled] = useState<boolean>(false);
  const [floatingSearchOpen, setFloatingSearchOpen] = useState<boolean>(false);

  // جرس الإشعارات وتصفيره بعد اطلاع العميل على الإشعار
  const [notifications, setNotifications] = useState<CustomerNotification[]>(DEFAULT_NOTIFICATIONS);
  const [notificationsOpen, setNotificationsOpen] = useState<boolean>(false);

  // صفة الإدارة والمدير العام القابلة للتخصيص المباشر
  const [profile, setProfile] = useState<ExecutiveProfile>(EXECUTIVE_PROFILE);
  const [editingProfile, setEditingProfile] = useState<boolean>(false);
  const [adminRoleDraft, setAdminRoleDraft] = useState<string>(EXECUTIVE_PROFILE.adminRoleTitle);
  const [gmRoleDraft, setGmRoleDraft] = useState<string>(EXECUTIVE_PROFILE.generalManagerTitle);
  const [scopeDraft, setScopeDraft] = useState<string>(EXECUTIVE_PROFILE.scopeSummary);

  // المواضع والعناصر: إضافة، تعديل، مسح، ترحيل، إخفاء/إظهار، تراجع
  const [placements, setPlacements] = useState<SitePlacement[]>(DEFAULT_PLACEMENTS);
  const [undoSnapshot, setUndoSnapshot] = useState<SitePlacement[] | null>(null);
  const [checkedIds, setCheckedIds] = useState<string[]>([]);

  const [editingPlacement, setEditingPlacement] = useState<SitePlacement | null>(null);
  const [titleInput, setTitleInput] = useState('');
  const [zoneInput, setZoneInput] = useState<SiteZone>('عروض اليوم');
  const [merchantInput, setMerchantInput] = useState('');
  const [priceInput, setPriceInput] = useState('0');
  const [visibilityInput, setVisibilityInput] = useState<VisibilityState>('visible');

  // الإسناد والمتابعة
  const [assignments, setAssignments] = useState<AssignmentRecord[]>(DEFAULT_ASSIGNMENTS);
  const [taskInput, setTaskInput] = useState('');
  const [ownerInput, setOwnerInput] = useState('محمود عبد الله');
  const [unitInput, setUnitInput] = useState<AssignmentRecord['unit']>('التشغيل والجودة');
  const [urgencyInput, setUrgencyInput] = useState<AssignmentRecord['urgency']>('عاجل');

  // الحسابات والدفتر
  const [accounts, setAccounts] = useState<AccountEntry[]>(DEFAULT_ACCOUNTS);
  const [categoryInput, setCategoryInput] = useState<AccountEntry['category']>('إيراد اشتراك');
  const [partyInput, setPartyInput] = useState('');
  const [amountInput, setAmountInput] = useState('');
  const [flowInput, setFlowInput] = useState<'in' | 'out'>('in');

  // التعيين والعزل
  const [staffAccounts, setStaffAccounts] = useState<StaffAccount[]>(DEFAULT_STAFF);
  const [staffNameInput, setStaffNameInput] = useState('');
  const [staffRoleInput, setStaffRoleInput] = useState('مشرف قسم');
  const [staffScopeInput, setStaffScopeInput] = useState('عروض اليوم');
  const [logs, setLogs] = useState<string[]>([
    'تم ضبط زر عدسة البحث الثابتة المتحركة ليظهر فقط بعد التمرير (Scroll).',
    'تم تفعيل تصفير جرس الإشعارات تلقائياً بمجرد اطلاع العميل على الإشعار.',
    'تم تحديث صفة الإدارة والمدير العام وأزرار لوحة الإدارة في App-v4.tsx.',
  ]);

  // الموافقة على تعديلات التجار
  const [approvals, setApprovals] = useState<MerchantEditRequest[]>(DEFAULT_APPROVALS);

  // الاشتراكات
  const [subscriptions, setSubscriptions] = useState<SubscriptionItem[]>(DEFAULT_SUBSCRIPTIONS);

  // الطلبات
  const [orders, setOrders] = useState<CustomerOrder[]>(DEFAULT_ORDERS);

  // إشعار فوري
  const [bannerNotice, setBannerNotice] = useState<string | null>(null);

  const pushNotice = (message: string) => {
    setBannerNotice(message);
    const stamp = new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
    setLogs((prev) => [`[${stamp}] ${message}`, ...prev.slice(0, 19)]);
  };

  useEffect(() => {
    const handleScroll = () => {
      const scrolled = window.scrollY > 120;
      setHasScrolled(scrolled);
      if (!scrolled) {
        setFloatingSearchOpen(false);
      }
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!bannerNotice) return;
    const timer = setTimeout(() => setBannerNotice(null), 3500);
    return () => clearTimeout(timer);
  }, [bannerNotice]);


  // إغلاق نافذة الإشعارات أو عدسة البحث عند الضغط على Escape
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setFloatingSearchOpen(false);
        setNotificationsOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const unreadNotificationsCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  // عند فتح الجرس أو اطلاع العميل على إشعار يتم تصفير العداد تلقائياً
  const handleToggleNotificationsBell = () => {
    setNotificationsOpen((prev) => {
      const nextOpen = !prev;
      if (nextOpen) {
        setNotifications((items) => items.map((n) => ({ ...n, read: true })));
        pushNotice('تم تصفير جرس الإشعارات بعد اطلاع العميل.');
      }
      return nextOpen;
    });
  };


  const handleViewSingleNotification = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
    pushNotice('تم الاطلاع على الإشعار وتصفير تنبيهه.');
  };

  const handleMarkNotificationViewed = (id: string) => {
    setNotifications((prev) =>
      prev.map((item) => (item.id === id ? { ...item, read: true } : item))
    );
  };

  const handleClearAllNotifications = () => {
    setNotifications((prev) => prev.map((item) => ({ ...item, read: true })));
    pushNotice('تم تصفير كافة الإشعارات بنجاح.');
  };

  const handleSaveExecutiveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setProfile((prev) => ({
      ...prev,
      adminRoleTitle: adminRoleDraft.trim() || prev.adminRoleTitle,
      generalManagerTitle: gmRoleDraft.trim() || prev.generalManagerTitle,
      scopeSummary: scopeDraft.trim() || prev.scopeSummary,
    }));
    setEditingProfile(false);
    pushNotice('تم تحديث صفة الإدارة والمدير العام وحفظها.');
  };

  const saveUndoState = () => {
    setUndoSnapshot(placements.map((item) => ({ ...item })));
  };

  const triggerUndo = () => {
    if (!undoSnapshot) return;
    setPlacements(undoSnapshot);
    setUndoSnapshot(null);
    setCheckedIds([]);
    pushNotice('تم التراجع عن آخر تعديل في عناصر الموقع.');
  };

  const clearPlacementForm = () => {
    setEditingPlacement(null);
    setTitleInput('');
    setZoneInput('عروض اليوم');
    setMerchantInput('');
    setPriceInput('0');
    setVisibilityInput('visible');
  };

  const handleSavePlacement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!titleInput.trim()) {
      pushNotice('يرجى إدخال عنوان العنصر أولاً.');
      return;
    }
    saveUndoState();
    const cleanPrice = Math.max(0, Number(priceInput) || 0);

    if (editingPlacement) {
      setPlacements((prev) =>
        prev.map((p) =>
          p.id === editingPlacement.id
            ? {
                ...p,
                title: titleInput.trim(),
                zone: zoneInput,
                merchant: merchantInput.trim() || 'إدارة طافيلا',
                price: cleanPrice,
                visibility: visibilityInput,
                updatedAt: 'الآن',
              }
            : p
        )
      );
      pushNotice(`تم تعديل "${titleInput.trim()}" داخل (${zoneInput}).`);
      clearPlacementForm();
    } else {
      const added: SitePlacement = {
        id: `PLC-${Math.floor(10 + Math.random() * 89)}`,
        title: titleInput.trim(),
        zone: zoneInput,
        merchant: merchantInput.trim() || 'إدارة طافيلا',
        price: cleanPrice,
        visibility: visibilityInput,
        position: placements.length + 1,
        updatedAt: 'الآن',
      };
      setPlacements((prev) => [added, ...prev]);
      pushNotice(`تمت إضافة "${added.title}" في (${added.zone}).`);
      clearPlacementForm();
    }
  };

  const beginEditPlacement = (item: SitePlacement) => {
    setEditingPlacement(item);
    setTitleInput(item.title);
    setZoneInput(item.zone);
    setMerchantInput(item.merchant);
    setPriceInput(String(item.price));
    setVisibilityInput(item.visibility);
    setSection('placements');
  };

  const toggleVisibility = (id: string) => {
    saveUndoState();
    setPlacements((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextVis: VisibilityState = item.visibility === 'visible' ? 'hidden' : 'visible';
        pushNotice(
          nextVis === 'hidden'
            ? `تم إخفاء "${item.title}" من الموقع.`
            : `تم إظهار "${item.title}" على الموقع.`
        );
        return { ...item, visibility: nextVis, updatedAt: 'الآن' };
      })
    );
  };

  const transferZone = (id: string, nextZone: SiteZone) => {
    saveUndoState();
    setPlacements((prev) =>
      prev.map((item) => (item.id === id ? { ...item, zone: nextZone, updatedAt: 'الآن' } : item))
    );
    pushNotice(`تم ترحيل العنصر إلى (${nextZone}).`);
  };

  const removePlacement = (id: string) => {
    saveUndoState();
    const target = placements.find((item) => item.id === id);
    setPlacements((prev) => prev.filter((item) => item.id !== id));
    setCheckedIds((prev) => prev.filter((itemId) => itemId !== id));
    pushNotice(`تم مسح "${target?.title || id}" بنجاح.`);
  };

  const runBatchAction = (mode: 'show' | 'hide' | 'transfer-offers' | 'remove') => {
    if (checkedIds.length === 0) {
      pushNotice('حدد عنصراً واحداً أو أكثر أولاً.');
      return;
    }
    saveUndoState();
    if (mode === 'show') {
      setPlacements((prev) =>
        prev.map((p) =>
          checkedIds.includes(p.id) ? { ...p, visibility: 'visible', updatedAt: 'الآن' } : p
        )
      );
      pushNotice(`تم إظهار ${checkedIds.length} عناصر محددة.`);
    } else if (mode === 'hide') {
      setPlacements((prev) =>
        prev.map((p) =>
          checkedIds.includes(p.id) ? { ...p, visibility: 'hidden', updatedAt: 'الآن' } : p
        )
      );
      pushNotice(`تم إخفاء ${checkedIds.length} عناصر محددة.`);
    } else if (mode === 'transfer-offers') {
      setPlacements((prev) =>
        prev.map((p) =>
          checkedIds.includes(p.id) ? { ...p, zone: 'عروض اليوم', updatedAt: 'الآن' } : p
        )
      );
      pushNotice(`تم ترحيل ${checkedIds.length} عناصر إلى (عروض اليوم).`);
    } else if (mode === 'remove') {
      setPlacements((prev) => prev.filter((p) => !checkedIds.includes(p.id)));
      pushNotice(`تم مسح ${checkedIds.length} عناصر محددة.`);
    }
    setCheckedIds([]);
  };

  const visiblePlacements = useMemo(() => {
    return placements.filter((item) => {
      const zoneOk = selectedZoneFilter === 'الكل' || item.zone === selectedZoneFilter;
      const visOk =
        selectedVisibilityFilter === 'الكل' ||
        (selectedVisibilityFilter === 'ظاهر' && item.visibility === 'visible') ||
        (selectedVisibilityFilter === 'مخفي' && item.visibility === 'hidden');
      const needle = query.trim().toLowerCase();
      const queryOk =
        !needle ||
        item.title.toLowerCase().includes(needle) ||
        item.merchant.toLowerCase().includes(needle) ||
        item.zone.toLowerCase().includes(needle);
      return zoneOk && visOk && queryOk;
    });
  }, [placements, selectedZoneFilter, selectedVisibilityFilter, query]);

  // إسناد ومتابعة المهام
  const createAssignment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskInput.trim()) return;
    const item: AssignmentRecord = {
      id: `ASG-${Math.floor(20 + Math.random() * 79)}`,
      task: taskInput.trim(),
      owner: ownerInput,
      unit: unitInput,
      urgency: urgencyInput,
      trackingState: 'قيد التنفيذ',
      deadline: 'اليوم 11:59 م',
    };
    setAssignments((prev) => [item, ...prev]);
    setTaskInput('');
    pushNotice(`تم إسناد "${item.task}" إلى (${item.owner}).`);
  };

  const advanceTrackingState = (id: string) => {
    setAssignments((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const next: AssignmentRecord['trackingState'] =
          item.trackingState === 'قيد التنفيذ'
            ? 'مكتمل'
            : item.trackingState === 'مكتمل'
            ? 'متأخر'
            : 'قيد التنفيذ';
        return { ...item, trackingState: next };
      })
    );
    pushNotice('تم تحديث حالة المتابعة.');
  };

  // الحسابات المالية
  const totals = useMemo(() => {
    const incoming = accounts
      .filter((a) => a.flow === 'in')
      .reduce((acc, row) => acc + row.amount, 0);
    const outgoing = accounts
      .filter((a) => a.flow === 'out')
      .reduce((acc, row) => acc + row.amount, 0);
    return { incoming, outgoing, balance: incoming - outgoing };
  }, [accounts]);

  const recordAccountEntry = (e: React.FormEvent) => {
    e.preventDefault();
    const val = Number(amountInput);
    if (!partyInput.trim() || !val || val <= 0) return;
    const entry: AccountEntry = {
      id: `FIN-${Math.floor(200 + Math.random() * 799)}`,
      refNo: `REF-${Math.floor(1000 + Math.random() * 8999)}`,
      category: categoryInput,
      party: partyInput.trim(),
      amount: val,
      flow: flowInput,
      date: '2026-12-05',
      settled: 'مؤكد',
    };
    setAccounts((prev) => [entry, ...prev]);
    setPartyInput('');
    setAmountInput('');
    pushNotice(`تم تسجيل قيد مالي بقيمة ${val} ج.م (${entry.party}).`);
  };

  const downloadAccountsCsv = () => {
    const headers = 'المرجع,النوع,الجهة,المبلغ,الاتجاه,التاريخ,الحالة\n';
    const body = accounts
      .map(
        (r) =>
          `${r.refNo},${r.category},${r.party},${r.amount},${r.flow === 'in' ? 'وارد' : 'صادر'},${r.date},${r.settled}`
      )
      .join('\n');
    const blob = new Blob(['\uFEFF' + headers + body], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'tavila-accounts.csv';
    link.click();
    URL.revokeObjectURL(link.href);
    pushNotice('تم تحميل ملف الحسابات CSV.');
  };

  // التعيين والعزل
  const assignStaffMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffNameInput.trim()) return;
    const created: StaffAccount = {
      id: `STF-${Math.floor(110 + Math.random() * 880)}`,
      fullName: staffNameInput.trim(),
      roleTitle: staffRoleInput.trim() || 'مشرف قسم',
      assignedScope: staffScopeInput.trim() || 'عام',
      isolated: false,
      assignedCount: 0,
      lastActivity: 'تم التعيين وتحديد النطاق',
    };
    setStaffAccounts((prev) => [created, ...prev]);
    setStaffNameInput('');
    pushNotice(`تم تعيين "${created.fullName}" كـ (${created.roleTitle}).`);
  };

  const toggleIsolation = (id: string) => {
    setStaffAccounts((prev) =>
      prev.map((member) => {
        if (member.id !== id) return member;
        const nextIsolated = !member.isolated;
        pushNotice(
          nextIsolated
            ? `تم عزل "${member.fullName}" ومنع الوصول للصلاحيات الحساسة.`
            : `تم رفع العزل عن "${member.fullName}" وإعادة تفعيله.`
        );
        return {
          ...member,
          isolated: nextIsolated,
          lastActivity: nextIsolated ? 'تم تفعيل العزل الأمني' : 'تم رفع العزل',
        };
      })
    );
  };

  // الموافقة على تعديلات التجار
  const handleApprovalDecision = (id: string, status: 'موافق عليه' | 'مرفوض') => {
    setApprovals((prev) =>
      prev.map((req) => (req.id === id ? { ...req, decision: status } : req))
    );
    const current = approvals.find((r) => r.id === id);
    if (status === 'موافق عليه' && current) {
      const numericFromValue = Number(current.afterValue.replace(/[^0-9.]/g, ''));
      if (
        (current.targetField.includes('سعر') || current.targetField.includes('السعر')) &&
        !Number.isNaN(numericFromValue) &&
        numericFromValue > 0
      ) {
        setPlacements((prev) =>
          prev.map((p) =>
            p.merchant.includes(current.merchantName.split(' ')[0])
              ? { ...p, price: numericFromValue, updatedAt: 'الآن' }
              : p
          )
        );
      }
      pushNotice(`تمت الموافقة على تعديل (${current.merchantName}) وتطبيقه.`);
    } else if (current) {
      pushNotice(`تم رفض تعديل (${current.merchantName}).`);
    }
  };

  // الاشتراكات
  const toggleSubStatus = (id: string) => {
    setSubscriptions((prev) =>
      prev.map((s) => {
        if (s.id !== id) return s;
        const nextState: SubscriptionItem['activeState'] =
          s.activeState === 'نشط' ? 'موقوف' : 'نشط';
        pushNotice(`تم تغيير اشتراك (${s.merchantName}) إلى: ${nextState}.`);
        return { ...s, activeState: nextState };
      })
    );
  };

  const toggleSubAutoRenew = (id: string) => {
    setSubscriptions((prev) =>
      prev.map((s) => (s.id === id ? { ...s, autoRenew: !s.autoRenew } : s))
    );
    pushNotice('تم تحديث التجديد التلقائي للاشتراك.');
  };

  // الطلبات
  const stepOrderStage = (id: string) => {
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== id) return o;
        const next =
          ORDER_STAGES_LIST[(ORDER_STAGES_LIST.indexOf(o.stage) + 1) % ORDER_STAGES_LIST.length];
        pushNotice(`تم ترحيل الطلب ${o.id} إلى (${next}).`);
        return { ...o, stage: next };
      })
    );
  };

  const assignOrderOwner = (id: string, ownerName: string) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === id ? { ...o, assignedTo: ownerName } : o))
    );
    pushNotice(`تم إسناد الطلب ${id} إلى (${ownerName}).`);
  };

  const sectionTabs: { id: ExtendedAdminSection; label: string; count?: number; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'نظرة عامة', icon: <LayoutDashboard className="w-4 h-4" /> },
    {
      id: 'categories',
      label: 'الأقسام الرئيسية والفرعية',
      count: categories.length,
      icon: <Layers className="w-4 h-4" />,
    },
    {
      id: 'products',
      label: 'المنتجات',
      count: products.length,
      icon: <Package className="w-4 h-4" />,
    },
    {
      id: 'roles',
      label: 'الأشخاص والأدوار',
      count: peopleRoles.length,
      icon: <UserCheck className="w-4 h-4" />,
    },
    {
      id: 'partners',
      label: 'صفحات شركاء Tavila',
      count: partnerPages.length,
      icon: <Store className="w-4 h-4" />,
    },
    {
      id: 'monitor',
      label: 'مراقبة العمليات',
      count: opsEvents.length,
      icon: <Activity className="w-4 h-4" />,
    },
    {
      id: 'placements',
      label: 'المواضع والمحتوى',
      count: placements.length,
      icon: <SlidersHorizontal className="w-4 h-4" />,
    },
    {
      id: 'assignments',
      label: 'الإسناد والمتابعة',
      count: assignments.filter((a) => a.trackingState !== 'مكتمل').length,
      icon: <ClipboardCheck className="w-4 h-4" />,
    },
    { id: 'accounts', label: 'الحسابات', icon: <DollarSign className="w-4 h-4" /> },
    {
      id: 'isolation',
      label: 'التعيين والعزل',
      count: staffAccounts.filter((s) => s.isolated).length,
      icon: <ShieldAlert className="w-4 h-4" />,
    },
    {
      id: 'approvals',
      label: 'تعديلات التجار',
      count: approvals.filter((a) => a.decision === 'بانتظار الموافقة').length,
      icon: <CheckCircle2 className="w-4 h-4" />,
    },
    {
      id: 'subscriptions',
      label: 'الاشتراكات',
      count: subscriptions.length,
      icon: <Repeat className="w-4 h-4" />,
    },
    {
      id: 'orders',
      label: 'الطلبات',
      count: orders.length,
      icon: <CreditCard className="w-4 h-4" />,
    },
  ];

  const pendingApprovals = approvals.filter((a) => a.decision === 'بانتظار الموافقة').length;
  const shownCount = placements.filter((p) => p.visibility === 'visible').length;
  const isolatedStaffCount = staffAccounts.filter((s) => s.isolated).length;

  return (
    <div dir="rtl" className="min-h-screen bg-slate-100 text-slate-900">
      {/* زر عدسة البحث الثابتة المتحركة يظهر فقط بعد التمرير (Scroll) */}
      {hasScrolled && (
        <div className="fixed bottom-20 left-5 z-40 flex flex-col items-start gap-2 transition-all duration-300">
          {floatingSearchOpen && (
            <div className="w-72 sm:w-80 bg-white rounded-2xl shadow-2xl border border-slate-200 p-3 flex items-center gap-2">
              <Search className="w-4 h-4 text-emerald-600 shrink-0" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="ابحث سريعاً في العناصر والمواضع..."
                className="flex-1 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:border-emerald-500"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="text-xs text-slate-400 hover:text-slate-700 font-bold px-1.5 cursor-pointer"
                  title="مسح البحث"
                >
                  مسح
                </button>
              )}
              <button
                type="button"
                onClick={() => setFloatingSearchOpen(false)}
                className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                title="إغلاق"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setFloatingSearchOpen((prev) => !prev)}
            aria-label="عدسة البحث السريع"
            className="group flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-extrabold text-xs px-4 py-3 rounded-full shadow-xl border-2 border-white/80 transition-all duration-200 animate-bounce cursor-pointer"
          >
            <Search className="w-4 h-4 transition-transform duration-200 group-hover:scale-110" />
            <span>عدسة البحث</span>
          </button>
        </div>
      )}

      {bannerNotice && (
        <div className="fixed bottom-5 left-5 z-50 flex items-center gap-2 rounded-xl bg-slate-900 text-white px-4 py-3 text-xs sm:text-sm shadow-xl border border-emerald-400/40">
          <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{bannerNotice}</span>
        </div>
      )}

      {/* رأس صفحة الإدارة وصفة المدير العام وجرس الإشعارات */}
      <header className="sticky top-0 z-30 bg-slate-900 text-white border-b border-slate-800 shadow">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-xl bg-emerald-500 text-slate-950 flex items-center justify-center font-black shrink-0 mt-0.5">
              <Store className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-sm sm:text-lg font-extrabold text-white">
                  {profile.generalManagerTitle} — {profile.executiveName}
                </h1>
                <span className="inline-flex items-center gap-1 text-[11px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2.5 py-0.5 rounded-full font-bold">
                  <Award className="w-3.5 h-3.5" />
                  {profile.governanceBadge}
                </span>
              </div>
              <p className="text-xs text-emerald-200 font-bold">
                صفة الإدارة: {profile.adminRoleTitle}
              </p>
              <p className="text-[11px] text-slate-400">{profile.scopeSummary}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap justify-end">
            {/* جرس الإشعارات: يتصفر تلقائياً بعد اطلاع العميل على الإشعار */}
            <div className="relative">
              <button
                type="button"
                onClick={handleToggleNotificationsBell}
                className="relative flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 font-bold text-xs px-3 py-2 rounded-xl cursor-pointer"
                title="جرس الإشعارات"
              >
                <Bell className="w-4 h-4 text-amber-300" />
                <span>الإشعارات</span>
                {unreadNotificationsCount > 0 && (
                  <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-rose-600 text-white text-[11px] font-black">
                    {unreadNotificationsCount}
                  </span>
                )}
              </button>

              {notificationsOpen && (
                <div className="fixed sm:absolute left-3 sm:left-0 mt-2 w-80 sm:w-96 bg-white text-slate-900 rounded-2xl shadow-2xl border border-slate-200 p-4 z-50 space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <div className="font-extrabold text-sm flex items-center gap-1.5">
                      <Bell className="w-4 h-4 text-emerald-600" />
                      <span>إشعارات العميل</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleClearAllNotifications}
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 hover:underline cursor-pointer"
                      >
                        <CheckCheck className="w-3.5 h-3.5" />
                        <span>تصفير الكل</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setNotificationsOpen(false)}
                        className="p-1 rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {notifications.map((notif) => (
                      <div
                        key={notif.id}
                        onClick={() => handleViewSingleNotification(notif.id)}
                        className={`p-3 rounded-xl border text-xs cursor-pointer transition ${
                          notif.read
                            ? 'bg-slate-50 border-slate-200/80 text-slate-600'
                            : 'bg-emerald-50/70 border-emerald-200 text-slate-900'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 font-bold">
                          <span>{notif.title}</span>
                          <span className="text-[10px] text-slate-400">{notif.timeLabel}</span>
                        </div>
                        <p className="text-[11px] text-slate-600 mt-1">{notif.body}</p>
                        <div className="text-[10px] font-bold mt-1.5 text-emerald-700">
                          {notif.read ? '✓ تم الاطلاع (مُصفّر)' : 'اضغط للاطلاع وتصفير التنبيه'}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={resetAllDemoData}
              className="flex items-center gap-1 bg-slate-800 hover:bg-slate-700 text-amber-300 border border-slate-700 font-bold text-xs px-3 py-2 rounded-xl cursor-pointer"
              title="إعادة ضبط البيانات"
            >
              <Undo2 className="w-3.5 h-3.5" />
              <span>ضبط افتراضي</span>
            </button>
<button
              type="button"
              onClick={() => {
                setAdminRoleDraft(profile.adminRoleTitle);
                setGmRoleDraft(profile.generalManagerTitle);
                setScopeDraft(profile.scopeSummary);
                setEditingProfile((prev) => !prev);
              }}
              className="flex items-center gap-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs px-4 py-2.5 rounded-xl shadow-md ring-1 ring-emerald-300/60 cursor-pointer transition"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>تعديل صفة الإدارة</span>
            </button>

            <div className="relative w-full sm:w-56">
              <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="بحث في العناصر والتجار والمواضع..."
                className="w-full bg-slate-800 text-white placeholder:text-slate-400 text-xs sm:text-sm rounded-xl pr-9 pl-3 py-2 border border-slate-700 focus:outline-none focus:border-emerald-400"
              />
            </div>

            {undoSnapshot && (
              <button
                type="button"
                onClick={triggerUndo}
                className="flex items-center gap-1 bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs px-3 py-2 rounded-xl shadow cursor-pointer"
              >
                <Undo2 className="w-4 h-4" />
                <span>تراجع</span>
              </button>
            )}
          </div>
        </div>

        {/* نموذج تعديل صفة الإدارة والمدير العام مباشرة */}
        {editingProfile && (
          <form
            onSubmit={handleSaveExecutiveProfile}
            className="bg-slate-950 border-t border-slate-800 px-4 py-4"
          >
            <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
              <div>
                <label className="block text-xs font-bold text-emerald-300 mb-1">
                  صفة المدير العام
                </label>
                <input
                  type="text"
                  value={gmRoleDraft}
                  onChange={(e) => setGmRoleDraft(e.target.value)}
                  className="w-full rounded-xl bg-slate-900 border border-slate-700 text-white px-3 py-2 text-xs sm:text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-emerald-300 mb-1">
                  صفة الإدارة والتخصص
                </label>
                <input
                  type="text"
                  value={adminRoleDraft}
                  onChange={(e) => setAdminRoleDraft(e.target.value)}
                  className="w-full rounded-xl bg-slate-900 border border-slate-700 text-white px-3 py-2 text-xs sm:text-sm"
                />
              </div>
              <div className="flex items-center gap-2">
                <div className="flex-1">
                  <label className="block text-xs font-bold text-emerald-300 mb-1">
                    نطاق الصلاحيات والقيادة
                  </label>
                  <input
                    type="text"
                    value={scopeDraft}
                    onChange={(e) => setScopeDraft(e.target.value)}
                    className="w-full rounded-xl bg-slate-900 border border-slate-700 text-white px-3 py-2 text-xs sm:text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs px-4 py-2.5 rounded-xl shadow cursor-pointer mt-5"
                >
                  حفظ الصفة
                </button>
              </div>
            </div>
          </form>
        )}

        {/* أزرار أقسام لوحة الإدارة والمدير العام */}
        <nav className="bg-slate-800 border-t border-slate-700/70 overflow-x-auto">
          <div className="max-w-7xl mx-auto px-4 flex items-center gap-2 py-2.5">
            {sectionTabs.map((tab) => {
              const active = section === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSection(tab.id)}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold whitespace-nowrap transition cursor-pointer ${
                    active
                      ? 'bg-emerald-500 text-slate-950 shadow-md ring-2 ring-emerald-300/60'
                      : 'bg-slate-900/70 text-slate-200 border border-slate-700 hover:bg-slate-700 hover:text-white'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                  {typeof tab.count === 'number' && tab.count > 0 && (
                    <span
                      className={`text-[11px] px-2 py-0.5 rounded-full font-black ${
                        active ? 'bg-slate-950 text-emerald-400' : 'bg-emerald-500/20 text-emerald-300'
                      }`}
                    >
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </nav>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        {/* بطاقة تعريف صفة الإدارة والمدير العام وأزرار التحكم السريعة */}
        <section className="bg-white rounded-2xl p-4 sm:p-5 border border-emerald-200 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-extrabold px-3 py-1 rounded-full bg-emerald-100 text-emerald-900">
                {profile.generalManagerTitle}
              </span>
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-slate-100 text-slate-800">
                {profile.adminRoleTitle}
              </span>
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              {profile.authorityPillars.map((pillar) => (
                <span
                  key={pillar}
                  className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-slate-700"
                >
                  ✓ {pillar}
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setAdminRoleDraft(profile.adminRoleTitle);
                setGmRoleDraft(profile.generalManagerTitle);
                setScopeDraft(profile.scopeSummary);
                setEditingProfile(true);
              }}
              className="text-xs font-extrabold px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm cursor-pointer"
            >
              تخصيص صفة الإدارة والمدير العام
            </button>
            <button
              type="button"
              onClick={() => setSection('placements')}
              className="text-xs font-extrabold px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white shadow-sm cursor-pointer"
            >
              إدارة المواضع والعناصر
            </button>
          </div>
        </section>

        {/* مؤشرات سريعة */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 text-xs font-bold mb-1">
              <span>العناصر الظاهرة</span>
              <Eye className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="text-2xl font-black text-slate-900">
              {shownCount}{' '}
              <span className="text-xs font-normal text-slate-400">/ {placements.length}</span>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 text-xs font-bold mb-1">
              <span>صافي الحسابات</span>
              <DollarSign className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="text-2xl font-black text-emerald-700">
              {totals.balance.toLocaleString('ar-EG')}{' '}
              <span className="text-xs font-bold text-slate-500">ج.م</span>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 text-xs font-bold mb-1">
              <span>تعديلات التجار المعلقة</span>
              <UserCheck className="w-4 h-4 text-amber-600" />
            </div>
            <div className="text-2xl font-black text-amber-600">{pendingApprovals}</div>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 text-xs font-bold mb-1">
              <span>الحسابات المعزولة</span>
              <ShieldAlert className="w-4 h-4 text-rose-600" />
            </div>
            <div className="text-2xl font-black text-rose-600">{isolatedStaffCount}</div>
          </div>
        </section>

        {/* نظرة عامة */}
        {section === 'overview' && (
          <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4 text-emerald-600" />
                  <span>الوصول السريع لكافة أزرار وأدوات الإدارة</span>
                </h2>
                <button
                  type="button"
                  onClick={() => setSection('placements')}
                  className="text-xs font-extrabold px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 cursor-pointer"
                >
                  إدارة المواضع والمحتوى ←
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    clearPlacementForm();
                    setSection('placements');
                  }}
                  className="p-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm text-right cursor-pointer transition"
                >
                  <Plus className="w-5 h-5 text-white mb-2" />
                  <div className="font-extrabold text-sm">إضافة / تعديل / ترحيل</div>
                  <div className="text-xs text-emerald-100 mt-0.5">لكل مكان في الموقع</div>
                </button>

                <button
                  type="button"
                  onClick={() => setSection('assignments')}
                  className="p-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white shadow-sm text-right cursor-pointer transition"
                >
                  <ClipboardCheck className="w-5 h-5 text-white mb-2" />
                  <div className="font-extrabold text-sm">الإسناد والمتابعة</div>
                  <div className="text-xs text-indigo-100 mt-0.5">توزيع المهام ومتابعتها</div>
                </button>

                <button
                  type="button"
                  onClick={() => setSection('accounts')}
                  className="p-4 rounded-xl bg-teal-600 hover:bg-teal-500 text-white shadow-sm text-right cursor-pointer transition"
                >
                  <DollarSign className="w-5 h-5 text-white mb-2" />
                  <div className="font-extrabold text-sm">الحسابات والدفتر</div>
                  <div className="text-xs text-teal-100 mt-0.5">إيرادات، تسويات، CSV</div>
                </button>

                <button
                  type="button"
                  onClick={() => setSection('isolation')}
                  className="p-4 rounded-xl bg-rose-600 hover:bg-rose-500 text-white shadow-sm text-right cursor-pointer transition"
                >
                  <ShieldAlert className="w-5 h-5 text-white mb-2" />
                  <div className="font-extrabold text-sm">التعيين والعزل</div>
                  <div className="text-xs text-rose-100 mt-0.5">صلاحيات وعزل الحسابات</div>
                </button>

                <button
                  type="button"
                  onClick={() => setSection('approvals')}
                  className="p-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-sm text-right cursor-pointer transition"
                >
                  <UserCheck className="w-5 h-5 text-slate-950 mb-2" />
                  <div className="font-extrabold text-sm">موافقة تعديلات التجار</div>
                  <div className="text-xs text-slate-900/80 mt-0.5">{pendingApprovals} طلبات معلقة</div>
                </button>

                <button
                  type="button"
                  onClick={() => setSection('subscriptions')}
                  className="p-4 rounded-xl bg-purple-600 hover:bg-purple-500 text-white shadow-sm text-right cursor-pointer transition"
                >
                  <Repeat className="w-5 h-5 text-white mb-2" />
                  <div className="font-extrabold text-sm">الاشتراكات والطلبات</div>
                  <div className="text-xs text-purple-100 mt-0.5">إدارة الباقات والطلبات</div>
                </button>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-3">
              <div className="flex items-center gap-2 font-extrabold text-slate-900 text-base">
                <Activity className="w-4 h-4 text-emerald-600" />
                <span>سجل المتابعة والحركات</span>
              </div>
              <div className="space-y-2 max-h-72 overflow-y-auto text-xs">
                {logs.map((entry, idx) => (
                  <div
                    key={idx}
                    className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 text-slate-700"
                  >
                    {entry}
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* المواضع والمحتوى */}
        {section === 'placements' && (
          <section className="space-y-5">
            <form
              onSubmit={handleSavePlacement}
              className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm grid grid-cols-1 md:grid-cols-6 gap-3 items-end"
            >
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {editingPlacement ? 'تعديل اسم العنصر' : 'إضافة عنصر جديد في الموقع'}
                </label>
                <input
                  type="text"
                  value={titleInput}
                  onChange={(e) => setTitleInput(e.target.value)}
                  placeholder="مثال: عروض اليوم على الشراب والبطاطس"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">الموضع</label>
                <select
                  value={zoneInput}
                  onChange={(e) => setZoneInput(e.target.value as SiteZone)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                >
                  {ZONES_LIST.map((z) => (
                    <option key={z} value={z}>
                      {z}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">التاجر / القسم</label>
                <input
                  type="text"
                  value={merchantInput}
                  onChange={(e) => setMerchantInput(e.target.value)}
                  placeholder="اسم التاجر أو القسم"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">السعر (ج.م)</label>
                <input
                  type="number"
                  min={0}
                  value={priceInput}
                  onChange={(e) => setPriceInput(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="submit"
                  className="flex-1 flex items-center justify-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-sm py-2.5 px-3 rounded-xl shadow-sm cursor-pointer"
                >
                  {editingPlacement ? <Edit3 className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                  <span>{editingPlacement ? 'حفظ' : 'إضافة'}</span>
                </button>
                {editingPlacement && (
                  <button
                    type="button"
                    onClick={clearPlacementForm}
                    className="bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-xs py-2.5 px-3 rounded-xl cursor-pointer"
                  >
                    إلغاء
                  </button>
                )}
              </div>
            </form>

            <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <Filter className="w-4 h-4 text-slate-500" />
                <select
                  value={selectedZoneFilter}
                  onChange={(e) => setSelectedZoneFilter(e.target.value)}
                  className="rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-bold bg-white"
                >
                  <option value="الكل">كل المواضع</option>
                  {ZONES_LIST.map((z) => (
                    <option key={z} value={z}>
                      {z}
                    </option>
                  ))}
                </select>

                <select
                  value={selectedVisibilityFilter}
                  onChange={(e) => setSelectedVisibilityFilter(e.target.value)}
                  className="rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-bold bg-white"
                >
                  <option value="الكل">كل الحالات</option>
                  <option value="ظاهر">ظاهر</option>
                  <option value="مخفي">مخفي</option>
                </select>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="text-slate-500 font-bold">المحدد: ({checkedIds.length})</span>
                <button
                  type="button"
                  onClick={() => runBatchAction('show')}
                  className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white font-extrabold hover:bg-emerald-500 shadow-sm cursor-pointer"
                >
                  إظهار
                </button>
                <button
                  type="button"
                  onClick={() => runBatchAction('hide')}
                  className="px-3 py-1.5 rounded-xl bg-amber-500 text-slate-950 font-extrabold hover:bg-amber-400 shadow-sm cursor-pointer"
                >
                  إخفاء
                </button>
                <button
                  type="button"
                  onClick={() => runBatchAction('transfer-offers')}
                  className="px-3 py-1.5 rounded-xl bg-sky-600 text-white font-extrabold hover:bg-sky-500 shadow-sm cursor-pointer"
                >
                  ترحيل لعروض اليوم
                </button>
                <button
                  type="button"
                  onClick={() => runBatchAction('remove')}
                  className="px-3 py-1.5 rounded-xl bg-rose-600 text-white font-extrabold hover:bg-rose-500 shadow-sm cursor-pointer"
                >
                  مسح
                </button>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
              <table className="w-full text-right text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                  <tr>
                    <th className="p-3 w-10">
                      <input
                        type="checkbox"
                        checked={
                          visiblePlacements.length > 0 &&
                          checkedIds.length === visiblePlacements.length
                        }
                        onChange={(e) =>
                          setCheckedIds(
                            e.target.checked ? visiblePlacements.map((p) => p.id) : []
                          )
                        }
                      />
                    </th>
                    <th className="p-3">العنصر</th>
                    <th className="p-3">الموضع / ترحيل سريع</th>
                    <th className="p-3">التاجر</th>
                    <th className="p-3">السعر</th>
                    <th className="p-3">الحالة</th>
                    <th className="p-3">إجراءات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {visiblePlacements.map((item) => (
                    <tr
                      key={item.id}
                      className={item.visibility === 'hidden' ? 'opacity-65 bg-slate-50/40' : ''}
                    >
                      <td className="p-3">
                        <input
                          type="checkbox"
                          checked={checkedIds.includes(item.id)}
                          onChange={(e) =>
                            setCheckedIds((prev) =>
                              e.target.checked
                                ? [...prev, item.id]
                                : prev.filter((id) => id !== item.id)
                            )
                          }
                        />
                      </td>
                      <td className="p-3">
                        <div className="font-bold text-slate-900">{item.title}</div>
                        <div className="text-[11px] text-slate-400">
                          {item.id} • {item.updatedAt}
                        </div>
                      </td>
                      <td className="p-3">
                        <div className="flex items-center gap-1.5">
                          <ArrowRightLeft className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <select
                            value={item.zone}
                            onChange={(e) => transferZone(item.id, e.target.value as SiteZone)}
                            className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-bold"
                          >
                            {ZONES_LIST.map((z) => (
                              <option key={z} value={z}>
                                {z}
                              </option>
                            ))}
                          </select>
                        </div>
                      </td>
                      <td className="p-3 text-xs font-semibold text-slate-700">{item.merchant}</td>
                      <td className="p-3 font-bold text-slate-900">
                        {item.price > 0 ? `${item.price} ج.م` : 'بانر / مجاني'}
                      </td>
                      <td className="p-3">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                            item.visibility === 'visible'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-slate-200 text-slate-700'
                          }`}
                        >
                          {item.visibility === 'visible' ? 'ظاهر' : 'مخفي'}
                        </span>
                      </td>
                      <td className="p-3">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => beginEditPlacement(item)}
                            title="تعديل"
                            className="p-2 rounded-xl bg-sky-600 text-white hover:bg-sky-500 cursor-pointer"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleVisibility(item.id)}
                            title={item.visibility === 'visible' ? 'إخفاء' : 'إظهار'}
                            className="p-2 rounded-xl bg-amber-500 text-slate-950 hover:bg-amber-400 cursor-pointer"
                          >
                            {item.visibility === 'visible' ? (
                              <EyeOff className="w-4 h-4" />
                            ) : (
                              <Eye className="w-4 h-4" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => removePlacement(item.id)}
                            title="مسح"
                            className="p-2 rounded-xl bg-rose-600 text-white hover:bg-rose-500 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* الإسناد والمتابعة */}
        {section === 'assignments' && (
          <section className="space-y-5">
            <form
              onSubmit={createAssignment}
              className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm grid grid-cols-1 md:grid-cols-5 gap-3 items-end"
            >
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">إسناد مهمة جديدة</label>
                <input
                  type="text"
                  value={taskInput}
                  onChange={(e) => setTaskInput(e.target.value)}
                  placeholder="مثال: متابعة تسليمات الفروع وترحيل الجرد"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">المسؤول</label>
                <select
                  value={ownerInput}
                  onChange={(e) => setOwnerInput(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                >
                  {staffAccounts.map((s) => (
                    <option key={s.id} value={s.fullName}>
                      {s.fullName}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">الأولوية</label>
                <select
                  value={urgencyInput}
                  onChange={(e) => setUrgencyInput(e.target.value as AssignmentRecord['urgency'])}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                >
                  <option value="عاجل">عاجل</option>
                  <option value="متوسط">متوسط</option>
                  <option value="عادي">عادي</option>
                </select>
              </div>
              <button
                type="submit"
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-sm py-2.5 px-4 rounded-xl shadow-sm cursor-pointer"
              >
                إسناد ومتابعة
              </button>
            </form>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {assignments.map((item) => (
                <div
                  key={item.id}
                  className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-xs font-bold text-slate-400">{item.id}</span>
                      <span
                        className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                          item.trackingState === 'مكتمل'
                            ? 'bg-emerald-100 text-emerald-800'
                            : item.trackingState === 'متأخر'
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {item.trackingState}
                      </span>
                    </div>
                    <h3 className="font-bold text-slate-900 text-sm">{item.task}</h3>
                    <p className="text-xs text-slate-500 mt-1">
                      المسؤول: <strong className="text-slate-800">{item.owner}</strong> • {item.unit}
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs">
                    <span className="text-slate-500 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" /> {item.deadline}
                    </span>
                    <button
                      type="button"
                      onClick={() => advanceTrackingState(item.id)}
                      className="font-extrabold px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 cursor-pointer"
                    >
                      تحديث الحالة ↻
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* الحسابات */}
        {section === 'accounts' && (
          <section className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white rounded-2xl p-4 border border-slate-200">
                <div className="text-xs text-slate-500 font-bold">الواردات</div>
                <div className="text-xl font-black text-emerald-700 mt-1">
                  +{totals.incoming.toLocaleString('ar-EG')} ج.م
                </div>
              </div>
              <div className="bg-white rounded-2xl p-4 border border-slate-200">
                <div className="text-xs text-slate-500 font-bold">المنصرف والتسويات</div>
                <div className="text-xl font-black text-rose-700 mt-1">
                  -{totals.outgoing.toLocaleString('ar-EG')} ج.م
                </div>
              </div>
              <div className="bg-white rounded-2xl p-4 border border-slate-200 flex items-center justify-between">
                <div>
                  <div className="text-xs text-slate-500 font-bold">الرصيد الصافي</div>
                  <div className="text-xl font-black text-slate-900 mt-1">
                    {totals.balance.toLocaleString('ar-EG')} ج.م
                  </div>
                </div>
                <button
                  type="button"
                  onClick={downloadAccountsCsv}
                  className="flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-extrabold px-3.5 py-2.5 rounded-xl shadow-sm cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>تصدير CSV</span>
                </button>
              </div>
            </div>

            <form
              onSubmit={recordAccountEntry}
              className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm grid grid-cols-1 md:grid-cols-5 gap-3 items-end"
            >
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">النوع</label>
                <select
                  value={categoryInput}
                  onChange={(e) => setCategoryInput(e.target.value as AccountEntry['category'])}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                >
                  <option value="إيراد اشتراك">إيراد اشتراك</option>
                  <option value="عمولة طلب">عمولة طلب</option>
                  <option value="تسوية تاجر">تسوية تاجر</option>
                  <option value="مصروف تشغيلي">مصروف تشغيلي</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">الجهة / التاجر</label>
                <input
                  type="text"
                  value={partyInput}
                  onChange={(e) => setPartyInput(e.target.value)}
                  placeholder="اسم التاجر أو الحساب"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">المبلغ (ج.م)</label>
                <input
                  type="number"
                  min={1}
                  value={amountInput}
                  onChange={(e) => setAmountInput(e.target.value)}
                  placeholder="0"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">الاتجاه</label>
                <select
                  value={flowInput}
                  onChange={(e) => setFlowInput(e.target.value as 'in' | 'out')}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                >
                  <option value="in">وارد (+)</option>
                  <option value="out">صادر (-)</option>
                </select>
              </div>
              <button
                type="submit"
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-sm py-2.5 px-4 rounded-xl shadow-sm cursor-pointer"
              >
                تسجيل قيد
              </button>
            </form>

            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
              <table className="w-full text-right text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                  <tr>
                    <th className="p-3">المرجع</th>
                    <th className="p-3">النوع</th>
                    <th className="p-3">الجهة</th>
                    <th className="p-3">المبلغ</th>
                    <th className="p-3">التاريخ</th>
                    <th className="p-3">الحالة</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {accounts.map((row) => (
                    <tr key={row.id}>
                      <td className="p-3 font-mono text-xs">{row.refNo}</td>
                      <td className="p-3 font-bold">{row.category}</td>
                      <td className="p-3">{row.party}</td>
                      <td
                        className={`p-3 font-black ${
                          row.flow === 'in' ? 'text-emerald-700' : 'text-rose-700'
                        }`}
                      >
                        {row.flow === 'in' ? '+' : '-'}
                        {row.amount.toLocaleString('ar-EG')} ج.م
                      </td>
                      <td className="p-3 text-xs text-slate-500">{row.date}</td>
                      <td className="p-3">
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-slate-800">
                          {row.settled}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* التعيين والعزل */}
        {section === 'isolation' && (
          <section className="space-y-5">
            <form
              onSubmit={assignStaffMember}
              className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm grid grid-cols-1 md:grid-cols-4 gap-3 items-end"
            >
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">تعيين مسؤول جديد</label>
                <input
                  type="text"
                  value={staffNameInput}
                  onChange={(e) => setStaffNameInput(e.target.value)}
                  placeholder="الاسم الكامل"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">الدور</label>
                <input
                  type="text"
                  value={staffRoleInput}
                  onChange={(e) => setStaffRoleInput(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">النطاق</label>
                <input
                  type="text"
                  value={staffScopeInput}
                  onChange={(e) => setStaffScopeInput(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <button
                type="submit"
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-sm py-2.5 px-4 rounded-xl shadow-sm cursor-pointer"
              >
                تعيين العضو
              </button>
            </form>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {staffAccounts.map((member) => (
                <div
                  key={member.id}
                  className={`rounded-2xl p-4 border shadow-sm ${
                    member.isolated
                      ? 'bg-rose-50/70 border-rose-300'
                      : 'bg-white border-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="font-extrabold text-slate-900">{member.fullName}</span>
                    <span
                      className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                        member.isolated
                          ? 'bg-rose-600 text-white'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {member.isolated ? 'معزول' : 'نشط'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600">الدور: {member.roleTitle}</p>
                  <p className="text-xs text-slate-600 mt-0.5">النطاق: {member.assignedScope}</p>
                  <p className="text-[11px] text-slate-400 mt-2">{member.lastActivity}</p>
                  <button
                    type="button"
                    onClick={() => toggleIsolation(member.id)}
                    className={`mt-4 w-full py-2.5 rounded-xl text-xs font-extrabold shadow-sm cursor-pointer ${
                      member.isolated
                        ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                        : 'bg-rose-600 hover:bg-rose-500 text-white'
                    }`}
                  >
                    {member.isolated ? 'رفع العزل' : 'عزل الحساب'}
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* الموافقة على تعديلات التجار */}
        {section === 'approvals' && (
          <section className="space-y-4">
            {approvals.map((req) => (
              <div
                key={req.id}
                className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-slate-900">{req.merchantName}</span>
                    <span className="text-xs bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full font-bold">
                      {req.targetField}
                    </span>
                    <span
                      className={`text-xs px-2.5 py-0.5 rounded-full font-bold ${
                        req.decision === 'موافق عليه'
                          ? 'bg-emerald-100 text-emerald-800'
                          : req.decision === 'مرفوض'
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {req.decision}
                    </span>
                  </div>
                  <div className="text-xs sm:text-sm text-slate-700">
                    قبل: <strong className="line-through text-rose-600">{req.beforeValue}</strong> ← بعد:{' '}
                    <strong className="text-emerald-700">{req.afterValue}</strong>
                  </div>
                  <div className="text-[11px] text-slate-400">{req.requestedAt}</div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleApprovalDecision(req.id, 'موافق عليه')}
                    className="flex items-center gap-1 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold px-4 py-2 rounded-xl shadow-sm cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>موافقة</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleApprovalDecision(req.id, 'مرفوض')}
                    className="flex items-center gap-1 bg-rose-600 hover:bg-rose-500 text-white text-xs font-extrabold px-4 py-2 rounded-xl shadow-sm cursor-pointer"
                  >
                    <XCircle className="w-4 h-4" />
                    <span>رفض</span>
                  </button>
                </div>
              </div>
            ))}
          </section>
        )}

        {/* الاشتراكات */}
        {section === 'subscriptions' && (
          <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {subscriptions.map((sub) => (
              <div
                key={sub.id}
                className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="font-extrabold text-slate-900">{sub.merchantName}</span>
                    <span
                      className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                        sub.activeState === 'نشط'
                          ? 'bg-emerald-100 text-emerald-800'
                          : sub.activeState === 'ينتهي قريباً'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {sub.activeState}
                    </span>
                  </div>
                  <div className="text-sm font-bold text-indigo-700">{sub.tier}</div>
                  <div className="text-xs text-slate-600 mt-1">
                    الرسوم الشهرية: <strong>{sub.monthlyPrice} ج.م</strong>
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    التجديد القادم: {sub.nextBillingDate}
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => toggleSubAutoRenew(sub.id)}
                    className={`text-xs font-extrabold px-3 py-2 rounded-xl border cursor-pointer ${
                      sub.autoRenew
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                        : 'bg-slate-50 border-slate-200 text-slate-600'
                    }`}
                  >
                    تجديد تلقائي: {sub.autoRenew ? 'مفعل' : 'متوقف'}
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleSubStatus(sub.id)}
                    className="text-xs font-extrabold px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white shadow-sm cursor-pointer"
                  >
                    {sub.activeState === 'نشط' ? 'إيقاف' : 'تفعيل'}
                  </button>
                </div>
              </div>
            ))}
          </section>
        )}

        {/* الطلبات */}
        {section === 'orders' && (
          <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
            <table className="w-full text-right text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                <tr>
                  <th className="p-3">رقم الطلب</th>
                  <th className="p-3">العميل / التاجر</th>
                  <th className="p-3">الإجمالي</th>
                  <th className="p-3">المسؤول</th>
                  <th className="p-3">المرحلة</th>
                  <th className="p-3">ترحيل</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orders.map((ord) => (
                  <tr key={ord.id}>
                    <td className="p-3 font-mono font-bold text-slate-900">{ord.id}</td>
                    <td className="p-3">
                      <div className="font-bold text-slate-900">{ord.customerName}</div>
                      <div className="text-xs text-slate-500">
                        {ord.merchantName} • {ord.itemsCount} أصناف
                      </div>
                    </td>
                    <td className="p-3 font-black text-emerald-700">{ord.totalAmount} ج.م</td>
                    <td className="p-3">
                      <select
                        value={ord.assignedTo}
                        onChange={(e) => assignOrderOwner(ord.id, e.target.value)}
                        className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-bold"
                      >
                        {staffAccounts
                          .filter((s) => !s.isolated)
                          .map((s) => (
                            <option key={s.id} value={s.fullName}>
                              {s.fullName}
                            </option>
                          ))}
                      </select>
                    </td>
                    <td className="p-3">
                      <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-sky-100 text-sky-800">
                        {ord.stage}
                      </span>
                    </td>
                    <td className="p-3">
                      <button
                        type="button"
                        onClick={() => stepOrderStage(ord.id)}
                        className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold px-3.5 py-2 rounded-xl shadow-sm cursor-pointer"
                      >
                        ترحيل ←
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}


        {/* 1. إدارة الأقسام الرئيسية والفرعية: إضافة، تعديل، حذف، إسناد، ترحيل */}
        {section === 'categories' && (
          <section className="space-y-5">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newMainCatName.trim()) return;
                  const created: MainCategoryItem = {
                    id: `CAT-${Math.floor(10 + Math.random() * 89)}`,
                    name: newMainCatName.trim(),
                    code: `CAT-${Math.floor(100 + Math.random() * 899)}`,
                    owner: newMainCatOwner,
                    active: true,
                    subcategories: [],
                  };
                  setCategories((prev) => [created, ...prev]);
                  setSelectedMainCatId(created.id);
                  setNewMainCatName('');
                  pushNotice(`تمت إضافة القسم الرئيسي "${created.name}".`);
                  logOperation('الأقسام', 'إضافة', `إضافة قسم رئيسي: ${created.name}`);
                }}
                className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-3"
              >
                <h2 className="text-sm font-black text-slate-900">إضافة قسم رئيسي جديد وإسناده</h2>
                <input
                  type="text"
                  value={newMainCatName}
                  onChange={(e) => setNewMainCatName(e.target.value)}
                  placeholder="اسم القسم الرئيسي (مثال: المشروبات والشراب)"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <div className="flex items-center gap-2">
                  <select
                    value={newMainCatOwner}
                    onChange={(e) => setNewMainCatOwner(e.target.value)}
                    className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold bg-white"
                  >
                    {peopleRoles.map((p) => (
                      <option key={p.id} value={p.personName}>
                        مسؤول القسم: {p.personName}
                      </option>
                    ))}
                  </select>
                  <button
                    type="submit"
                    className="bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs px-4 py-2.5 rounded-xl cursor-pointer"
                  >
                    + إضافة قسم رئيسي
                  </button>
                </div>
              </form>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newSubCatName.trim()) return;
                  setCategories((prev) =>
                    prev.map((cat) =>
                      cat.id === selectedMainCatId
                        ? {
                            ...cat,
                            subcategories: [
                              ...cat.subcategories,
                              {
                                id: `SUB-${Math.floor(100 + Math.random() * 899)}`,
                                name: newSubCatName.trim(),
                                productCount: 0,
                                active: true,
                              },
                            ],
                          }
                        : cat
                    )
                  );
                  pushNotice(`تمت إضافة القسم الفرعي "${newSubCatName.trim()}".`);
                  logOperation('الأقسام', 'إضافة', `إضافة قسم فرعي: ${newSubCatName.trim()}`);
                  setNewSubCatName('');
                }}
                className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-3"
              >
                <h2 className="text-sm font-black text-slate-900">إضافة قسم فرعي داخل قسم رئيسي</h2>
                <select
                  value={selectedMainCatId}
                  onChange={(e) => setSelectedMainCatId(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold bg-white"
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name} ({cat.code})
                    </option>
                  ))}
                </select>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={newSubCatName}
                    onChange={(e) => setNewSubCatName(e.target.value)}
                    placeholder="اسم القسم الفرعي (مثال: شراب مركز بدون سكر)"
                    className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                  <button
                    type="submit"
                    className="bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-xs px-4 py-2.5 rounded-xl cursor-pointer"
                  >
                    + إضافة فرعي
                  </button>
                </div>
              </form>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {categories.map((cat) => (
                <div
                  key={cat.id}
                  className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm space-y-3"
                >
                  <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-2.5">
                    {editingCatId === cat.id ? (
                      <div className="flex-1 flex items-center gap-1.5">
                        <input
                          type="text"
                          value={editingCatName}
                          onChange={(e) => setEditingCatName(e.target.value)}
                          className="flex-1 rounded-lg border border-slate-300 px-2 py-1 text-xs font-bold"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (editingCatName.trim()) {
                              setCategories((prev) =>
                                prev.map((c) =>
                                  c.id === cat.id ? { ...c, name: editingCatName.trim() } : c
                                )
                              );
                              pushNotice(`تم تعديل القسم إلى "${editingCatName.trim()}".`);
                              logOperation('الأقسام', 'تعديل', `تعديل اسم القسم إلى: ${editingCatName.trim()}`);
                            }
                            setEditingCatId(null);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-xs font-bold cursor-pointer"
                        >
                          حفظ
                        </button>
                      </div>
                    ) : (
                      <div>
                        <div className="font-black text-slate-900 text-sm">{cat.name}</div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          المسؤول: <strong className="text-slate-700">{cat.owner}</strong>
                        </div>
                      </div>
                    )}

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingCatId(cat.id);
                          setEditingCatName(cat.name);
                        }}
                        className="p-1.5 rounded-lg bg-sky-600 text-white hover:bg-sky-500 cursor-pointer"
                        title="تعديل القسم"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setCategories((prev) => prev.filter((c) => c.id !== cat.id));
                          pushNotice(`تم حذف القسم "${cat.name}".`);
                          logOperation('الأقسام', 'حذف', `حذف القسم الرئيسي: ${cat.name}`, 'تنبيه');
                        }}
                        className="p-1.5 rounded-lg bg-rose-600 text-white hover:bg-rose-500 cursor-pointer"
                        title="حذف القسم"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* إسناد مسؤول القسم الرئيسي */}
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-slate-500 font-bold">إسناد إلى:</span>
                    <select
                      value={cat.owner}
                      onChange={(e) => {
                        setCategories((prev) =>
                          prev.map((c) => (c.id === cat.id ? { ...c, owner: e.target.value } : c))
                        );
                        pushNotice(`تم إسناد (${cat.name}) إلى ${e.target.value}.`);
                        logOperation('الأقسام', 'إسناد', `إسناد ${cat.name} إلى ${e.target.value}`);
                      }}
                      className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-bold"
                    >
                      {peopleRoles.map((p) => (
                        <option key={p.id} value={p.personName}>
                          {p.personName}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* الأقسام الفرعية + ترحيل وحذف */}
                  <div className="space-y-1.5">
                    <div className="text-[11px] font-extrabold text-slate-500">
                      الأقسام الفرعية ({cat.subcategories.length}):
                    </div>
                    {cat.subcategories.map((sub) => (
                      <div
                        key={sub.id}
                        className="flex items-center justify-between gap-1.5 p-2 rounded-xl bg-slate-50 border border-slate-200/80 text-xs"
                      >
                        <span className="font-bold text-slate-800 truncate">{sub.name}</span>
                        <div className="flex items-center gap-1 shrink-0">
                          <select
                            aria-label="ترحيل قسم فرعي"
                            value={cat.id}
                            onChange={(e) => {
                              const targetCatId = e.target.value;
                              if (targetCatId === cat.id) return;
                              const targetCat = categories.find((c) => c.id === targetCatId);
                              setCategories((prev) =>
                                prev.map((c) => {
                                  if (c.id === cat.id) {
                                    return {
                                      ...c,
                                      subcategories: c.subcategories.filter((s) => s.id !== sub.id),
                                    };
                                  }
                                  if (c.id === targetCatId) {
                                    return {
                                      ...c,
                                      subcategories: [...c.subcategories, sub],
                                    };
                                  }
                                  return c;
                                })
                              );
                              pushNotice(`تم ترحيل "${sub.name}" إلى (${targetCat?.name || targetCatId}).`);
                              logOperation(
                                'الأقسام',
                                'ترحيل',
                                `ترحيل الفرعي "${sub.name}" إلى ${targetCat?.name || targetCatId}`
                              );
                            }}
                            className="rounded-lg border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-bold"
                          >
                            {categories.map((c) => (
                              <option key={c.id} value={c.id}>
                                نقل إلى: {c.name}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            onClick={() => {
                              setCategories((prev) =>
                                prev.map((c) =>
                                  c.id === cat.id
                                    ? {
                                        ...c,
                                        subcategories: c.subcategories.filter((s) => s.id !== sub.id),
                                      }
                                    : c
                                )
                              );
                              pushNotice(`تم حذف القسم الفرعي "${sub.name}".`);
                              logOperation('الأقسام', 'حذف', `حذف القسم الفرعي: ${sub.name}`);
                            }}
                            className="p-1 rounded-md bg-rose-100 text-rose-700 hover:bg-rose-200 cursor-pointer"
                            title="حذف الفرعي"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 2. إدارة المنتجات: إضافة، تعديل، حذف، ترحيل بين الأقسام والشركاء */}
        {section === 'products' && (
          <section className="space-y-5">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!prodName.trim()) return;
                const parsedPrice = Math.max(0, Number(prodPrice) || 0);
                const parsedStock = Math.max(0, Number(prodStock) || 0);
                const computedStatus: CatalogProductItem['status'] =
                  parsedStock === 0 ? 'مخفي' : parsedStock < 15 ? 'منخفض' : 'متاح';

                if (editingProdId) {
                  setProducts((prev) =>
                    prev.map((p) =>
                      p.id === editingProdId
                        ? {
                            ...p,
                            name: prodName.trim(),
                            sku: prodSku.trim() || p.sku,
                            mainCategory: prodMainCat,
                            subCategory: prodSubCat,
                            partnerPage: prodPartner,
                            price: parsedPrice,
                            stock: parsedStock,
                            status: computedStatus,
                          }
                        : p
                    )
                  );
                  pushNotice(`تم تعديل المنتج "${prodName.trim()}".`);
                  logOperation('المنتجات', 'تعديل', `تعديل بيانات المنتج: ${prodName.trim()}`);
                  setEditingProdId(null);
                } else {
                  const created: CatalogProductItem = {
                    id: `PRD-${Math.floor(10 + Math.random() * 89)}`,
                    sku: prodSku.trim() || `TVL-${Math.floor(100 + Math.random() * 899)}`,
                    name: prodName.trim(),
                    mainCategory: prodMainCat,
                    subCategory: prodSubCat,
                    partnerPage: prodPartner,
                    price: parsedPrice,
                    stock: parsedStock,
                    status: computedStatus,
                  };
                  setProducts((prev) => [created, ...prev]);
                  pushNotice(`تمت إضافة المنتج "${created.name}".`);
                  logOperation('المنتجات', 'إضافة', `إضافة منتج جديد: ${created.name}`);
                }
                setProdName('');
                setProdSku('');
              }}
              className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm grid grid-cols-1 md:grid-cols-6 gap-3 items-end"
            >
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">اسم المنتج</label>
                <input
                  type="text"
                  value={prodName}
                  onChange={(e) => setProdName(e.target.value)}
                  placeholder="مثال: شراب مركز بنكهة الليمون والنعناع"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">القسم الرئيسي</label>
                <select
                  value={prodMainCat}
                  onChange={(e) => setProdMainCat(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold bg-white"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">صفحة شريك Tavila</label>
                <select
                  value={prodPartner}
                  onChange={(e) => setProdPartner(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold bg-white"
                >
                  {partnerPages.map((pr) => (
                    <option key={pr.id} value={`صفحة ${pr.partnerName}`}>
                      صفحة {pr.partnerName}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">السعر / المخزون</label>
                <div className="flex gap-1.5">
                  <input
                    type="number"
                    min={0}
                    value={prodPrice}
                    onChange={(e) => setProdPrice(e.target.value)}
                    placeholder="السعر"
                    className="w-1/2 rounded-xl border border-slate-300 px-2 py-2 text-xs"
                  />
                  <input
                    type="number"
                    min={0}
                    value={prodStock}
                    onChange={(e) => setProdStock(e.target.value)}
                    placeholder="المخزون"
                    className="w-1/2 rounded-xl border border-slate-300 px-2 py-2 text-xs"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs py-2.5 px-4 rounded-xl cursor-pointer"
              >
                {editingProdId ? 'حفظ التعديل' : '+ إضافة منتج'}
              </button>
            </form>

            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
              <table className="w-full text-right text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                  <tr>
                    <th className="p-3">المنتج</th>
                    <th className="p-3">القسم / ترحيل</th>
                    <th className="p-3">صفحة شريك Tavila</th>
                    <th className="p-3">السعر والمخزون</th>
                    <th className="p-3">الحالة</th>
                    <th className="p-3">إجراءات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {products.map((prod) => (
                    <tr key={prod.id}>
                      <td className="p-3">
                        <div className="font-bold text-slate-900">{prod.name}</div>
                        <div className="text-[11px] text-slate-400 font-mono">{prod.sku}</div>
                      </td>
                      <td className="p-3">
                        <select
                          value={prod.mainCategory}
                          onChange={(e) => {
                            const nextCat = e.target.value;
                            setProducts((prev) =>
                              prev.map((item) =>
                                item.id === prod.id ? { ...item, mainCategory: nextCat } : item
                              )
                            );
                            pushNotice(`تم ترحيل "${prod.name}" إلى (${nextCat}).`);
                            logOperation('المنتجات', 'ترحيل', `ترحيل المنتج ${prod.name} إلى ${nextCat}`);
                          }}
                          className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-bold"
                        >
                          {categories.map((c) => (
                            <option key={c.id} value={c.name}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                        <div className="text-[11px] text-slate-500 mt-0.5">{prod.subCategory}</div>
                      </td>
                      <td className="p-3">
                        <select
                          value={prod.partnerPage}
                          onChange={(e) => {
                            const nextPartner = e.target.value;
                            setProducts((prev) =>
                              prev.map((item) =>
                                item.id === prod.id ? { ...item, partnerPage: nextPartner } : item
                              )
                            );
                            pushNotice(`تم ترحيل "${prod.name}" إلى (${nextPartner}).`);
                            logOperation('شركاء Tavila', 'ترحيل', `ربط ${prod.name} بـ ${nextPartner}`);
                          }}
                          className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-bold"
                        >
                          {partnerPages.map((pr) => (
                            <option key={pr.id} value={`صفحة ${pr.partnerName}`}>
                              صفحة {pr.partnerName}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="p-3">
                        <div className="font-black text-slate-900">{prod.price} ج.م</div>
                        <div className="text-xs text-slate-500">المخزون: {prod.stock}</div>
                      </td>
                      <td className="p-3">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                            prod.status === 'متاح'
                              ? 'bg-emerald-100 text-emerald-800'
                              : prod.status === 'منخفض'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-slate-200 text-slate-700'
                          }`}
                        >
                          {prod.status}
                        </span>
                      </td>
                      <td className="p-3">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingProdId(prod.id);
                              setProdName(prod.name);
                              setProdSku(prod.sku);
                              setProdMainCat(prod.mainCategory);
                              setProdSubCat(prod.subCategory);
                              setProdPartner(prod.partnerPage);
                              setProdPrice(String(prod.price));
                              setProdStock(String(prod.stock));
                            }}
                            className="p-2 rounded-xl bg-sky-600 text-white hover:bg-sky-500 cursor-pointer"
                            title="تعديل"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setProducts((prev) => prev.filter((item) => item.id !== prod.id));
                              pushNotice(`تم حذف المنتج "${prod.name}".`);
                              logOperation('المنتجات', 'حذف', `حذف المنتج: ${prod.name}`, 'تنبيه');
                            }}
                            className="p-2 rounded-xl bg-rose-600 text-white hover:bg-rose-500 cursor-pointer"
                            title="حذف"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* 3. إدارة الأشخاص والأدوار: إضافة، تعديل الدور، إسناد الوحدات، حذف */}
        {section === 'roles' && (
          <section className="space-y-5">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!personNameInput.trim()) return;
                const created: PersonRoleAssignment = {
                  id: `USR-${Math.floor(10 + Math.random() * 89)}`,
                  personName: personNameInput.trim(),
                  department: personDeptInput.trim() || 'التشغيل العام',
                  role: personRoleInput,
                  assignedUnits: [personUnitInput],
                  active: true,
                };
                setPeopleRoles((prev) => [created, ...prev]);
                pushNotice(`تمت إضافة "${created.personName}" بدور (${created.role}).`);
                logOperation('الأشخاص والأدوار', 'إضافة', `إسناد دور ${created.role} إلى ${created.personName}`);
                setPersonNameInput('');
              }}
              className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm grid grid-cols-1 md:grid-cols-5 gap-3 items-end"
            >
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">اسم الشخص</label>
                <input
                  type="text"
                  value={personNameInput}
                  onChange={(e) => setPersonNameInput(e.target.value)}
                  placeholder="الاسم الثلاثي"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">الإدارة / الوحدة</label>
                <input
                  type="text"
                  value={personDeptInput}
                  onChange={(e) => setPersonDeptInput(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">الدور الوظيفي</label>
                <select
                  value={personRoleInput}
                  onChange={(e) =>
                    setPersonRoleInput(e.target.value as PersonRoleAssignment['role'])
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold bg-white"
                >
                  <option value="مدير عام">مدير عام</option>
                  <option value="مدير عمليات وجودة">مدير عمليات وجودة</option>
                  <option value="مشرف أقسام ومنتجات">مشرف أقسام ومنتجات</option>
                  <option value="مسؤول شركاء Tavila">مسؤول شركاء Tavila</option>
                  <option value="فني / عامل تشغيل">فني / عامل تشغيل</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">نطاق الإسناد</label>
                <select
                  value={personUnitInput}
                  onChange={(e) => setPersonUnitInput(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold bg-white"
                >
                  <option value="الأقسام الرئيسية والفرعية">الأقسام الرئيسية والفرعية</option>
                  <option value="المنتجات والمخزون">المنتجات والمخزون</option>
                  <option value="صفحات شركاء Tavila">صفحات شركاء Tavila</option>
                  <option value="مراقبة العمليات">مراقبة العمليات</option>
                </select>
              </div>
              <button
                type="submit"
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs py-2.5 px-4 rounded-xl cursor-pointer"
              >
                + إسناد دور
              </button>
            </form>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {peopleRoles.map((member) => (
                <div
                  key={member.id}
                  className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="font-black text-slate-900">{member.personName}</div>
                      <div className="text-xs text-slate-500">{member.department}</div>
                    </div>
                    <span className="px-2.5 py-1 rounded-full text-xs font-extrabold bg-emerald-100 text-emerald-900">
                      {member.role}
                    </span>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">
                      تعديل الدور / الإسناد
                    </label>
                    <select
                      value={member.role}
                      onChange={(e) => {
                        const nextRole = e.target.value as PersonRoleAssignment['role'];
                        setPeopleRoles((prev) =>
                          prev.map((m) => (m.id === member.id ? { ...m, role: nextRole } : m))
                        );
                        pushNotice(`تم تعديل دور ${member.personName} إلى (${nextRole}).`);
                        logOperation('الأشخاص والأدوار', 'تعديل', `تغيير دور ${member.personName} إلى ${nextRole}`);
                      }}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-bold"
                    >
                      <option value="مدير عام">مدير عام</option>
                      <option value="مدير عمليات وجودة">مدير عمليات وجودة</option>
                      <option value="مشرف أقسام ومنتجات">مشرف أقسام ومنتجات</option>
                      <option value="مسؤول شركاء Tavila">مسؤول شركاء Tavila</option>
                      <option value="فني / عامل تشغيل">فني / عامل تشغيل</option>
                    </select>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {member.assignedUnits.map((unit) => (
                      <span
                        key={unit}
                        className="text-[11px] font-bold px-2 py-0.5 rounded-lg bg-slate-100 text-slate-700"
                      >
                        {unit}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => {
                        setPeopleRoles((prev) =>
                          prev.map((m) =>
                            m.id === member.id
                              ? {
                                  ...m,
                                  assignedUnits: m.assignedUnits.includes('صفحات شركاء Tavila')
                                    ? m.assignedUnits
                                    : [...m.assignedUnits, 'صفحات شركاء Tavila'],
                                }
                              : m
                          )
                        );
                        pushNotice(`تم إسناد صفحات شركاء Tavila إلى ${member.personName}.`);
                        logOperation('الأشخاص والأدوار', 'إسناد', `إسناد صفحات شركاء Tavila إلى ${member.personName}`);
                      }}
                      className="text-xs font-extrabold px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 cursor-pointer"
                    >
                      + إسناد الشركاء
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setPeopleRoles((prev) => prev.filter((m) => m.id !== member.id));
                        pushNotice(`تم حذف "${member.personName}" من قائمة الأدوار.`);
                        logOperation('الأشخاص والأدوار', 'حذف', `حذف ${member.personName} من سجل الأدوار`);
                      }}
                      className="text-xs font-extrabold px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 cursor-pointer"
                    >
                      حذف
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 4. إدارة صفحات شركاء Tavila: إضافة، تعديل، ترحيل، نشر/إخفاء، حذف */}
        {section === 'partners' && (
          <section className="space-y-5">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!partnerNameInput.trim()) return;
                const cleanSlug =
                  partnerSlugInput.trim() ||
                  `/partners/${partnerNameInput.trim().toLowerCase().replace(/\s+/g, '-')}`;
                const created: TavilaPartnerPage = {
                  id: `PRT-${Math.floor(10 + Math.random() * 89)}`,
                  slug: cleanSlug.startsWith('/') ? cleanSlug : `/${cleanSlug}`,
                  partnerName: partnerNameInput.trim(),
                  specialty: partnerSpecInput.trim() || 'شريك تجاري معتمد في Tavila',
                  managerName: partnerManagerInput,
                  featuredProductsCount: 0,
                  published: true,
                  healthScore: 95,
                };
                setPartnerPages((prev) => [created, ...prev]);
                pushNotice(`تم إنشاء صفحة شريك Tavila: "${created.partnerName}".`);
                logOperation('شركاء Tavila', 'إضافة', `إضافة صفحة شريك: ${created.partnerName}`);
                setPartnerNameInput('');
                setPartnerSlugInput('');
                setPartnerSpecInput('');
              }}
              className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm grid grid-cols-1 md:grid-cols-5 gap-3 items-end"
            >
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">اسم الشريك</label>
                <input
                  type="text"
                  value={partnerNameInput}
                  onChange={(e) => setPartnerNameInput(e.target.value)}
                  placeholder="مثال: مصنع الشراب والمرطبات"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">رابط الصفحة (Slug)</label>
                <input
                  type="text"
                  value={partnerSlugInput}
                  onChange={(e) => setPartnerSlugInput(e.target.value)}
                  placeholder="/partners/partner-name"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">التخصص</label>
                <input
                  type="text"
                  value={partnerSpecInput}
                  onChange={(e) => setPartnerSpecInput(e.target.value)}
                  placeholder="مجال نشاط الشريك"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">المدير المسؤول</label>
                <select
                  value={partnerManagerInput}
                  onChange={(e) => setPartnerManagerInput(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold bg-white"
                >
                  {peopleRoles.map((p) => (
                    <option key={p.id} value={p.personName}>
                      {p.personName}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="submit"
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs py-2.5 px-4 rounded-xl cursor-pointer"
              >
                + إضافة صفحة شريك
              </button>
            </form>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {partnerPages.map((pr) => (
                <div
                  key={pr.id}
                  className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-black text-slate-900 text-sm">{pr.partnerName}</div>
                      <div className="text-[11px] text-emerald-700 font-mono mt-0.5">{pr.slug}</div>
                    </div>
                    <span
                      className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                        pr.published
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {pr.published ? 'منشورة' : 'مخفية'}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600">{pr.specialty}</p>
                  <div className="text-xs text-slate-500">
                    المسؤول: <strong className="text-slate-800">{pr.managerName}</strong> • مؤشر الأداء:{' '}
                    <strong className="text-emerald-700">{pr.healthScore}%</strong>
                  </div>

                  <div className="flex items-center gap-1.5 pt-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => {
                        setPartnerPages((prev) =>
                          prev.map((item) =>
                            item.id === pr.id ? { ...item, published: !item.published } : item
                          )
                        );
                        pushNotice(`تم تحديث حالة نشر صفحة ${pr.partnerName}.`);
                        logOperation('شركاء Tavila', 'تعديل', `تبديل حالة نشر صفحة ${pr.partnerName}`);
                      }}
                      className="flex-1 text-xs font-extrabold py-2 px-2.5 rounded-xl bg-slate-900 text-white hover:bg-slate-800 cursor-pointer"
                    >
                      {pr.published ? 'إخفاء الصفحة' : 'نشر الصفحة'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPartnerPages((prev) =>
                          prev.map((item) =>
                            item.id === pr.id
                              ? { ...item, healthScore: Math.min(100, item.healthScore + 2) }
                              : item
                          )
                        );
                        pushNotice(`تم ترحيل وتحديث بيانات صفحة ${pr.partnerName}.`);
                        logOperation('شركاء Tavila', 'ترحيل', `مزامنة وترحيل صفحة الشريك ${pr.partnerName}`);
                      }}
                      className="text-xs font-extrabold py-2 px-2.5 rounded-xl bg-sky-600 text-white hover:bg-sky-500 cursor-pointer"
                    >
                      ترحيل
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPartnerPages((prev) => prev.filter((item) => item.id !== pr.id));
                        pushNotice(`تم حذف صفحة الشريك ${pr.partnerName}.`);
                        logOperation('شركاء Tavila', 'حذف', `حذف صفحة الشريك ${pr.partnerName}`, 'تنبيه');
                      }}
                      className="p-2 rounded-xl bg-rose-600 text-white hover:bg-rose-500 cursor-pointer"
                      title="حذف صفحة الشريك"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 5. مراقبة العمليات المباشرة بشكل واضح وسهل وسريع */}
        {section === 'monitor' && (
          <section className="space-y-5">
            <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-emerald-600" />
                <h2 className="text-sm font-black text-slate-900">
                  راصد مراقبة العمليات الفوري (الأقسام، المنتجات، الأدوار، الشركاء)
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {['الكل', 'الأقسام', 'المنتجات', 'الأشخاص والأدوار', 'شركاء Tavila', 'الطلبات والتشغيل'].map(
                  (dom) => (
                    <button
                      key={dom}
                      type="button"
                      onClick={() => setOpsFilterDomain(dom)}
                      className={`text-xs font-extrabold px-3 py-1.5 rounded-xl cursor-pointer ${
                        opsFilterDomain === dom
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {dom}
                    </button>
                  )
                )}
              </div>
            </div>

            <div className="space-y-2.5">
              {opsEvents
                .filter((ev) => opsFilterDomain === 'الكل' || ev.domain === opsFilterDomain)
                .map((ev) => (
                  <div
                    key={ev.id}
                    className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-black px-2.5 py-0.5 rounded-full bg-slate-900 text-white">
                          {ev.domain}
                        </span>
                        <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900">
                          {ev.actionType}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          {ev.timestamp} • بواسطة: <strong className="text-slate-600">{ev.actor}</strong>
                        </span>
                      </div>
                      <p className="text-sm font-bold text-slate-800">{ev.summary}</p>
                    </div>
                    <span
                      className={`text-xs font-black px-3 py-1 rounded-full self-start sm:self-center ${
                        ev.status === 'سليم'
                          ? 'bg-emerald-100 text-emerald-800'
                          : ev.status === 'تنبيه'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {ev.status}
                    </span>
                  </div>
                ))}
            </div>
          </section>
        )}

        <footer className="bg-white rounded-2xl p-4 border border-slate-200 text-xs text-slate-500 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <Home className="w-3.5 h-3.5" /> الرئيسية
            </span>
            <span className="inline-flex items-center gap-1">
              <ShoppingCart className="w-3.5 h-3.5" /> السلة
            </span>
            <span className="inline-flex items-center gap-1">
              <CreditCard className="w-3.5 h-3.5" /> المدفوعات
            </span>
            <span className="inline-flex items-center gap-1">
              <User className="w-3.5 h-3.5" /> الحساب
            </span>
          </div>
          <div>src/App.tsx — تحديث كامل (App-v8.tsx)</div>
        </footer>
      </main>
    </div>
  );
}
