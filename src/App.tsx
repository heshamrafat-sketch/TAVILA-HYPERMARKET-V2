import './notifications-mobile-1.css';
// src/App.tsx
// التعديل الشامل المدمج لصفحة الإدارة والمدير العام وتسهيل التعديل والإضافة والمسح والترحيل والإخفاء
// مع ظهور زر عدسة البحث الثابتة المتحركة فقط بعد التمرير (Scroll)
// وتصفير عداد جرس الإشعارات تلقائياً بعد اطلاع العميل على الإشعار
// وتحديث وتنسيق أزرار لوحة الإدارة والمدير العام

import React, { useEffect, useMemo, useState } from 'react';
import StaffGate from './StaffGate';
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

export function AdminControlCenter() {
  const [section, setSection] = useState<AdminSection>('overview');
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

  const sectionTabs: { id: AdminSection; label: string; count?: number; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'نظرة عامة', icon: <LayoutDashboard className="w-4 h-4" /> },
    {
      id: 'placements',
      label: 'المواضع والمحتوى',
      count: placements.length,
      icon: <Layers className="w-4 h-4" />,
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
      icon: <UserCheck className="w-4 h-4" />,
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
      icon: <Package className="w-4 h-4" />,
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
          <div>src/App.tsx — تحديث كامل (App-v5.tsx)</div>
        </footer>
      </main>
    </div>
  );
}

export default function App() {
  const [unlocked, setUnlocked] = useState<boolean>(true);

  if (!unlocked) {
    return (
      <div dir="rtl" className="min-h-screen bg-slate-100 p-6">
        <StaffGate onUnlock={() => setUnlocked(true)} />
      </div>
    );
  }

  return (
    <div>
      <div className="bg-slate-950 text-slate-300 text-xs px-4 py-1.5 flex items-center justify-between border-b border-slate-800">
        <span>صفحة الإدارة والمدير العام مفعّلة بالكامل داخل src/App.tsx</span>
        <button
          type="button"
          onClick={() => setUnlocked(false)}
          className="text-amber-400 hover:underline font-bold cursor-pointer"
        >
          بوابة الطاقم (StaffGate)
        </button>
      </div>
      <AdminControlCenter />
    </div>
  );
  }
