import './notifications-mobile-1.css';
// src/App.tsx
// لوحة الإدارة الشاملة لمنصة طافيلا هايبر ماركت مدمجة داخل App.tsx

import React, { useEffect, useMemo, useState } from 'react';
import StaffGate from './StaffGate';
import {
  ShoppingCart,
  User,
  Home,
  CreditCard,
  Search,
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
} from 'lucide-react';

type SectionType =
  | 'overview'
  | 'placements'
  | 'assignments'
  | 'accounts'
  | 'isolation'
  | 'approvals'
  | 'subscriptions'
  | 'orders';

type PlacementStatus = 'active' | 'hidden';
type ZoneType = 'الرئيسية - بانر علوي' | 'الأقسام المختارة' | 'عروض اليوم' | 'المنتجات المميزة' | 'الفوتر والروابط';

interface PlacementItem {
  id: string;
  title: string;
  zone: ZoneType;
  merchant: string;
  price: number;
  status: PlacementStatus;
  orderIndex: number;
  updatedAt: string;
}

interface AssignmentTask {
  id: string;
  title: string;
  assignee: string;
  department: 'التشغيل والجودة' | 'المخازن واللوجستيات' | 'المبيعات والتجار' | 'الدعم والطلبات';
  priority: 'عاجلة' | 'متوسطة' | 'عادية';
  status: 'قيد التنفيذ' | 'مكتملة' | 'متأخرة';
  dueDate: string;
}

interface LedgerEntry {
  id: string;
  reference: string;
  type: 'إيراد اشتراك' | 'عمولة طلب' | 'تسوية تاجر' | 'مصروف تشغيلي';
  party: string;
  amount: number;
  direction: 'in' | 'out';
  date: string;
  status: 'مؤكد' | 'معلق';
}

interface StaffMember {
  id: string;
  name: string;
  role: string;
  zoneScope: string;
  isolated: boolean;
  activeTasks: number;
  lastAction: string;
}

interface MerchantChangeRequest {
  id: string;
  merchant: string;
  fieldLabel: string;
  oldValue: string;
  newValue: string;
  submittedAt: string;
  status: 'بانتظار الموافقة' | 'موافق عليه' | 'مرفوض';
}

interface SubscriptionRecord {
  id: string;
  merchant: string;
  plan: 'الباقة الأساسية' | 'الباقة المتقدمة' | 'باقة الهايبر الكاملة';
  monthlyFee: number;
  renewalDate: string;
  autoRenew: boolean;
  status: 'نشط' | 'ينتهي قريباً' | 'موقوف';
}

interface OrderRecord {
  id: string;
  customer: string;
  merchant: string;
  itemsCount: number;
  total: number;
  stage: 'جديد' | 'قيد التجهيز' | 'خرج للتوصيل' | 'تم التسليم';
  assignedStaff: string;
  createdAt: string;
}

const INITIAL_PLACEMENTS: PlacementItem[] = [
  {
    id: 'PLC-101',
    title: 'مهرجان المنتجات الطازجة والمخبوزات',
    zone: 'الرئيسية - بانر علوي',
    merchant: 'مخبز ومطبخ بورسعيد',
    price: 0,
    status: 'active',
    orderIndex: 1,
    updatedAt: 'منذ 12 دقيقة',
  },
  {
    id: 'PLC-102',
    title: 'عروض الشراب والمشروبات الباردة',
    zone: 'عروض اليوم',
    merchant: 'واحة المشروبات الدولية',
    price: 45,
    status: 'active',
    orderIndex: 2,
    updatedAt: 'منذ 28 دقيقة',
  },
  {
    id: 'PLC-103',
    title: 'بطاطس مجمدة ومقرمشات جاهزة للقلي',
    zone: 'الأقسام المختارة',
    merchant: 'مزارع التونكايا الغذائية',
    price: 85,
    status: 'active',
    orderIndex: 3,
    updatedAt: 'منذ ساعة',
  },
  {
    id: 'PLC-104',
    title: 'تشكيلة ديكور منزلي ومباخر سيراميك',
    zone: 'المنتجات المميزة',
    merchant: 'دورا هوم جاليري',
    price: 320,
    status: 'hidden',
    orderIndex: 4,
    updatedAt: 'منذ ساعتين',
  },
];

const INITIAL_ASSIGNMENTS: AssignmentTask[] = [
  {
    id: 'TSK-201',
    title: 'مراجعة فحص سلامة الغذاء والدفعات الواردة',
    assignee: 'محمود عبد الله',
    department: 'التشغيل والجودة',
    priority: 'عاجلة',
    status: 'قيد التنفيذ',
    dueDate: 'اليوم 11:30 م',
  },
  {
    id: 'TSK-202',
    title: 'مطابقة جرد المخزن الرئيسي وتحديث الأرصدة',
    assignee: 'سارة حسن',
    department: 'المخازن واللوجستيات',
    priority: 'متوسطة',
    status: 'قيد التنفيذ',
    dueDate: 'غداً 02:00 م',
  },
  {
    id: 'TSK-203',
    title: 'اعتماد أسعار التجار الجدد في قسم المشروبات',
    assignee: 'كريم منصور',
    department: 'المبيعات والتجار',
    priority: 'عاجلة',
    status: 'متأخرة',
    dueDate: 'اليوم 08:00 م',
  },
];

const INITIAL_LEDGER: LedgerEntry[] = [
  {
    id: 'ACC-501',
    reference: 'INV-2026-091',
    type: 'إيراد اشتراك',
    party: 'مخبز ومطبخ بورسعيد',
    amount: 2400,
    direction: 'in',
    date: '2026-12-05',
    status: 'مؤكد',
  },
  {
    id: 'ACC-502',
    reference: 'ORD-2026-448',
    type: 'عمولة طلب',
    party: 'واحة المشروبات الدولية',
    amount: 680,
    direction: 'in',
    date: '2026-12-05',
    status: 'مؤكد',
  },
  {
    id: 'ACC-503',
    reference: 'STL-2026-119',
    type: 'تسوية تاجر',
    party: 'مزارع التونكايا الغذائية',
    amount: 5150,
    direction: 'out',
    date: '2026-12-05',
    status: 'معلق',
  },
  {
    id: 'ACC-504',
    reference: 'EXP-2026-034',
    type: 'مصروف تشغيلي',
    party: 'خدمات التوصيل والمنصات',
    amount: 920,
    direction: 'out',
    date: '2026-12-04',
    status: 'مؤكد',
  },
];

const INITIAL_STAFF: StaffMember[] = [
  {
    id: 'STF-01',
    name: 'محمود عبد الله',
    role: 'مشرف جودة وتشغيل',
    zoneScope: 'عروض اليوم + المنتجات المميزة',
    isolated: false,
    activeTasks: 4,
    lastAction: 'تحديث حالة دفعة غذائية',
  },
  {
    id: 'STF-02',
    name: 'سارة حسن',
    role: 'منسقة مخازن وطلبات',
    zoneScope: 'الأقسام المختارة',
    isolated: false,
    activeTasks: 3,
    lastAction: 'ترحيل طلب رقم ORD-449',
  },
  {
    id: 'STF-03',
    name: 'حساب تجريبي خارجي',
    role: 'مراجع بيانات مؤقت',
    zoneScope: 'مقيد مؤقتاً',
    isolated: true,
    activeTasks: 0,
    lastAction: 'تم عزله أمنياً للمراجعة',
  },
];

const INITIAL_APPROVALS: MerchantChangeRequest[] = [
  {
    id: 'APR-701',
    merchant: 'مزارع التونكايا الغذائية',
    fieldLabel: 'سعر عبوة البطاطس 2.5 كجم',
    oldValue: '85 ج.م',
    newValue: '92 ج.م',
    submittedAt: 'منذ 20 دقيقة',
    status: 'بانتظار الموافقة',
  },
  {
    id: 'APR-702',
    merchant: 'دورا هوم جاليري',
    fieldLabel: 'الكمية المتاحة في المخزون',
    oldValue: '18 قطعة',
    newValue: '42 قطعة',
    submittedAt: 'منذ 45 دقيقة',
    status: 'بانتظار الموافقة',
  },
  {
    id: 'APR-703',
    merchant: 'واحة المشروبات الدولية',
    fieldLabel: 'عنوان البانر الترويجي',
    oldValue: 'عروض الشراب والمشروبات الباردة',
    newValue: 'خصومات الشتاء الكبرى على المشروبات',
    submittedAt: 'منذ ساعة',
    status: 'بانتظار الموافقة',
  },
];

const INITIAL_SUBSCRIPTIONS: SubscriptionRecord[] = [
  {
    id: 'SUB-801',
    merchant: 'مخبز ومطبخ بورسعيد',
    plan: 'باقة الهايبر الكاملة',
    monthlyFee: 2400,
    renewalDate: '2027-01-05',
    autoRenew: true,
    status: 'نشط',
  },
  {
    id: 'SUB-802',
    merchant: 'واحة المشروبات الدولية',
    plan: 'الباقة المتقدمة',
    monthlyFee: 1450,
    renewalDate: '2026-12-12',
    autoRenew: true,
    status: 'ينتهي قريباً',
  },
  {
    id: 'SUB-803',
    merchant: 'دورا هوم جاليري',
    plan: 'الباقة الأساسية',
    monthlyFee: 750,
    renewalDate: '2026-12-28',
    autoRenew: false,
    status: 'موقوف',
  },
];

const INITIAL_ORDERS: OrderRecord[] = [
  {
    id: 'ORD-901',
    customer: 'أحمد سمير',
    merchant: 'مخبز ومطبخ بورسعيد',
    itemsCount: 6,
    total: 540,
    stage: 'جديد',
    assignedStaff: 'سارة حسن',
    createdAt: 'منذ 5 دقائق',
  },
  {
    id: 'ORD-902',
    customer: 'منى عادل',
    merchant: 'واحة المشروبات الدولية',
    itemsCount: 12,
    total: 890,
    stage: 'قيد التجهيز',
    assignedStaff: 'محمود عبد الله',
    createdAt: 'منذ 19 دقيقة',
  },
  {
    id: 'ORD-903',
    customer: 'ياسر إبراهيم',
    merchant: 'مزارع التونكايا الغذائية',
    itemsCount: 4,
    total: 368,
    stage: 'خرج للتوصيل',
    assignedStaff: 'سارة حسن',
    createdAt: 'منذ 42 دقيقة',
  },
];

const ZONES: ZoneType[] = [
  'الرئيسية - بانر علوي',
  'الأقسام المختارة',
  'عروض اليوم',
  'المنتجات المميزة',
  'الفوتر والروابط',
];

const ORDER_STAGES: OrderRecord['stage'][] = [
  'جديد',
  'قيد التجهيز',
  'خرج للتوصيل',
  'تم التسليم',
];

export function TavilaAdminDashboard() {
  const [activeSection, setActiveSection] = useState<SectionType>('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [zoneFilter, setZoneFilter] = useState<string>('الكل');
  const [statusFilter, setStatusFilter] = useState<string>('الكل');

  const [placements, setPlacements] = useState<PlacementItem[]>(INITIAL_PLACEMENTS);
  const [previousPlacements, setPreviousPlacements] = useState<PlacementItem[] | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // نموذج إضافة / تعديل عنصر في أي مكان بالموقع
  const [editingItem, setEditingItem] = useState<PlacementItem | null>(null);
  const [newTitle, setNewTitle] = useState('');
  const [newZone, setNewZone] = useState<ZoneType>('عروض اليوم');
  const [newMerchant, setNewMerchant] = useState('');
  const [newPrice, setNewPrice] = useState<string>('0');
  const [newStatus, setNewStatus] = useState<PlacementStatus>('active');

  // الإسناد والمتابعة
  const [assignments, setAssignments] = useState<AssignmentTask[]>(INITIAL_ASSIGNMENTS);
  const [taskTitle, setTaskTitle] = useState('');
  const [taskAssignee, setTaskAssignee] = useState('محمود عبد الله');
  const [taskDept, setTaskDept] = useState<AssignmentTask['department']>('التشغيل والجودة');
  const [taskPriority, setTaskPriority] = useState<AssignmentTask['priority']>('عاجلة');

  // الحسابات والدفتر المالي
  const [ledger, setLedger] = useState<LedgerEntry[]>(INITIAL_LEDGER);
  const [ledgerType, setLedgerType] = useState<LedgerEntry['type']>('إيراد اشتراك');
  const [ledgerParty, setLedgerParty] = useState('');
  const [ledgerAmount, setLedgerAmount] = useState('');
  const [ledgerDirection, setLedgerDirection] = useState<'in' | 'out'>('in');

  // التعيين والعزل
  const [staffList, setStaffList] = useState<StaffMember[]>(INITIAL_STAFF);
  const [newStaffName, setNewStaffName] = useState('');
  const [newStaffRole, setNewStaffRole] = useState('مشرف قسم');
  const [newStaffZone, setNewStaffZone] = useState('عروض اليوم');
  const [auditLogs, setAuditLogs] = useState<string[]>([
    'تم تفعيل لوحة الإدارة الشاملة لمنصة طافيلا هايبر ماركت بنجاح.',
    'تم عزل حساب (حساب تجريبي خارجي) ومنع وصوله لبيانات الطلبات والحسابات.',
  ]);

  // الموافقة على تعديلات التجار
  const [approvals, setApprovals] = useState<MerchantChangeRequest[]>(INITIAL_APPROVALS);

  // الاشتراكات
  const [subscriptions, setSubscriptions] = useState<SubscriptionRecord[]>(INITIAL_SUBSCRIPTIONS);

  // الطلبات
  const [orders, setOrders] = useState<OrderRecord[]>(INITIAL_ORDERS);

  // تنبيه فوري
  const [toast, setToast] = useState<string | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
    setAuditLogs((prev) => [`[${new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}] ${msg}`, ...prev.slice(0, 14)]);
  };

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  const snapshotPlacements = () => {
    setPreviousPlacements(placements.map((p) => ({ ...p })));
  };

  const handleUndoPlacements = () => {
    if (!previousPlacements) return;
    setPlacements(previousPlacements);
    setPreviousPlacements(null);
    setSelectedIds([]);
    notify('تم التراجع عن آخر تعديل في عناصر المواضع بنجاح.');
  };

  const resetPlacementForm = () => {
    setEditingItem(null);
    setNewTitle('');
    setNewZone('عروض اليوم');
    setNewMerchant('');
    setNewPrice('0');
    setNewStatus('active');
  };

  const handleSavePlacement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) {
      notify('يرجى إدخال عنوان العنصر أو القسم أولاً.');
      return;
    }
    snapshotPlacements();
    const numericPrice = Math.max(0, Number(newPrice) || 0);

    if (editingItem) {
      setPlacements((prev) =>
        prev.map((item) =>
          item.id === editingItem.id
            ? {
                ...item,
                title: newTitle.trim(),
                zone: newZone,
                merchant: newMerchant.trim() || 'إدارة طافيلا',
                price: numericPrice,
                status: newStatus,
                updatedAt: 'الآن',
              }
            : item
        )
      );
      notify(`تم تحديث العنصر "${newTitle.trim()}" في (${newZone}).`);
      resetPlacementForm();
    } else {
      const created: PlacementItem = {
        id: `PLC-${Math.floor(105 + Math.random() * 890)}`,
        title: newTitle.trim(),
        zone: newZone,
        merchant: newMerchant.trim() || 'إدارة طافيلا',
        price: numericPrice,
        status: newStatus,
        orderIndex: placements.length + 1,
        updatedAt: 'الآن',
      };
      setPlacements((prev) => [created, ...prev]);
      notify(`تمت إضافة "${created.title}" إلى (${created.zone}).`);
      resetPlacementForm();
    }
  };

  const startEditPlacement = (item: PlacementItem) => {
    setEditingItem(item);
    setNewTitle(item.title);
    setNewZone(item.zone);
    setNewMerchant(item.merchant);
    setNewPrice(String(item.price));
    setNewStatus(item.status);
    setActiveSection('placements');
  };

  const togglePlacementVisibility = (id: string) => {
    snapshotPlacements();
    setPlacements((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextStatus: PlacementStatus = item.status === 'active' ? 'hidden' : 'active';
        notify(
          nextStatus === 'hidden'
            ? `تم إخفاء "${item.title}" من الموقع.`
            : `تم إظهار "${item.title}" على الموقع.`
        );
        return { ...item, status: nextStatus, updatedAt: 'الآن' };
      })
    );
  };

  const transferPlacementZone = (id: string, targetZone: ZoneType) => {
    snapshotPlacements();
    setPlacements((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, zone: targetZone, updatedAt: 'الآن' } : item
      )
    );
    notify(`تم ترحيل العنصر إلى موضع (${targetZone}).`);
  };

  const deletePlacement = (id: string) => {
    snapshotPlacements();
    const target = placements.find((p) => p.id === id);
    setPlacements((prev) => prev.filter((item) => item.id !== id));
    setSelectedIds((prev) => prev.filter((x) => x !== id));
    notify(`تم مسح العنصر "${target?.title || id}" نهائياً.`);
  };

  const applyBulkAction = (action: 'show' | 'hide' | 'delete' | 'move-offers') => {
    if (selectedIds.length === 0) {
      notify('اختر عنصراً واحداً أو أكثر لتطبيق الإجراء الجماعي.');
      return;
    }
    snapshotPlacements();
    if (action === 'show') {
      setPlacements((prev) =>
        prev.map((p) => (selectedIds.includes(p.id) ? { ...p, status: 'active', updatedAt: 'الآن' } : p))
      );
      notify(`تم إظهار ${selectedIds.length} عناصر مختارة.`);
    } else if (action === 'hide') {
      setPlacements((prev) =>
        prev.map((p) => (selectedIds.includes(p.id) ? { ...p, status: 'hidden', updatedAt: 'الآن' } : p))
      );
      notify(`تم إخفاء ${selectedIds.length} عناصر مختارة.`);
    } else if (action === 'move-offers') {
      setPlacements((prev) =>
        prev.map((p) =>
          selectedIds.includes(p.id) ? { ...p, zone: 'عروض اليوم', updatedAt: 'الآن' } : p
        )
      );
      notify(`تم ترحيل ${selectedIds.length} عناصر إلى (عروض اليوم).`);
    } else if (action === 'delete') {
      setPlacements((prev) => prev.filter((p) => !selectedIds.includes(p.id)));
      notify(`تم مسح ${selectedIds.length} عناصر مختارة.`);
    }
    setSelectedIds([]);
  };

  const filteredPlacements = useMemo(() => {
    return placements.filter((item) => {
      const matchesZone = zoneFilter === 'الكل' || item.zone === zoneFilter;
      const matchesStatus =
        statusFilter === 'الكل' ||
        (statusFilter === 'ظاهر' && item.status === 'active') ||
        (statusFilter === 'مخفي' && item.status === 'hidden');
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.merchant.toLowerCase().includes(q) ||
        item.zone.toLowerCase().includes(q);
      return matchesZone && matchesStatus && matchesSearch;
    });
  }, [placements, zoneFilter, statusFilter, searchQuery]);

  // إسناد مهمة جديدة
  const handleAddAssignment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;
    const item: AssignmentTask = {
      id: `TSK-${Math.floor(210 + Math.random() * 780)}`,
      title: taskTitle.trim(),
      assignee: taskAssignee,
      department: taskDept,
      priority: taskPriority,
      status: 'قيد التنفيذ',
      dueDate: 'اليوم 11:59 م',
    };
    setAssignments((prev) => [item, ...prev]);
    setTaskTitle('');
    notify(`تم إسناد المهمة "${item.title}" إلى ${item.assignee}.`);
  };

  const cycleTaskStatus = (id: string) => {
    setAssignments((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        const next: AssignmentTask['status'] =
          t.status === 'قيد التنفيذ' ? 'مكتملة' : t.status === 'مكتملة' ? 'متأخرة' : 'قيد التنفيذ';
        return { ...t, status: next };
      })
    );
    notify('تم تحديث حالة متابعة المهمة.');
  };

  // الحسابات المالية
  const financialSummary = useMemo(() => {
    const totalIn = ledger.filter((x) => x.direction === 'in').reduce((acc, x) => acc + x.amount, 0);
    const totalOut = ledger.filter((x) => x.direction === 'out').reduce((acc, x) => acc + x.amount, 0);
    return {
      totalIn,
      totalOut,
      net: totalIn - totalOut,
    };
  }, [ledger]);

  const handleAddLedger = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(ledgerAmount);
    if (!ledgerParty.trim() || !amt || amt <= 0) return;
    const entry: LedgerEntry = {
      id: `ACC-${Math.floor(510 + Math.random() * 480)}`,
      reference: `REF-${Math.floor(1000 + Math.random() * 8999)}`,
      type: ledgerType,
      party: ledgerParty.trim(),
      amount: amt,
      direction: ledgerDirection,
      date: '2026-12-05',
      status: 'مؤكد',
    };
    setLedger((prev) => [entry, ...prev]);
    setLedgerParty('');
    setLedgerAmount('');
    notify(`تم تسجيل القيد المالي (${amt} ج.م) باسم ${entry.party}.`);
  };

  const exportLedgerCsv = () => {
    const header = 'الرقم المرجعي,النوع,الجهة,المبلغ,الاتجاه,التاريخ,الحالة\n';
    const rows = ledger
      .map(
        (r) =>
          `${r.reference},${r.type},${r.party},${r.amount},${r.direction === 'in' ? 'وارد' : 'صادر'},${r.date},${r.status}`
      )
      .join('\n');
    const blob = new Blob(['\uFEFF' + header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'tavila-accounts-ledger.csv';
    a.click();
    URL.revokeObjectURL(url);
    notify('تم تصدير كشف الحسابات بصيغة CSV.');
  };

  // التعيين والعزل
  const handleAddStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStaffName.trim()) return;
    const member: StaffMember = {
      id: `STF-${Math.floor(10 + Math.random() * 89)}`,
      name: newStaffName.trim(),
      role: newStaffRole,
      zoneScope: newStaffZone,
      isolated: false,
      activeTasks: 0,
      lastAction: 'تم تعيين العضو وتحديد نطاق صلاحياته',
    };
    setStaffList((prev) => [member, ...prev]);
    setNewStaffName('');
    notify(`تم تعيين "${member.name}" كـ (${member.role}) على نطاق ${member.zoneScope}.`);
  };

  const toggleStaffIsolation = (id: string) => {
    setStaffList((prev) =>
      prev.map((s) => {
        if (s.id !== id) return s;
        const nextIso = !s.isolated;
        notify(
          nextIso
            ? `تم عزل "${s.name}" وحجب الصلاحيات الحساسة فوراً.`
            : `تم رفع العزل عن "${s.name}" وإعادة تفعيل الصلاحيات.`
        );
        return {
          ...s,
          isolated: nextIso,
          lastAction: nextIso ? 'تم تفعيل العزل الأمني' : 'تم رفع العزل وتفعيل الحساب',
        };
      })
    );
  };

  // الموافقة على تعديلات التجار
  const decideApproval = (id: string, decision: 'موافق عليه' | 'مرفوض') => {
    setApprovals((prev) =>
      prev.map((req) => (req.id === id ? { ...req, status: decision } : req))
    );
    const target = approvals.find((a) => a.id === id);
    if (decision === 'موافق عليه' && target) {
      if (target.fieldLabel.includes('السعر') || target.fieldLabel.includes('سعر')) {
        const parsed = Number(target.newValue.replace(/[^0-9.]/g, ''));
        if (!Number.isNaN(parsed) && parsed > 0) {
          setPlacements((prev) =>
            prev.map((p) =>
              p.merchant.includes(target.merchant.split(' ')[0])
                ? { ...p, price: parsed, updatedAt: 'الآن' }
                : p
            )
          );
        }
      }
      notify(`تمت الموافقة على تعديل التاجر (${target.merchant}) وتطبيقه فوراً.`);
    } else if (target) {
      notify(`تم رفض طلب تعديل التاجر (${target.merchant}).`);
    }
  };

  // الاشتراكات
  const toggleSubscriptionStatus = (id: string) => {
    setSubscriptions((prev) =>
      prev.map((sub) => {
        if (sub.id !== id) return sub;
        const nextStatus: SubscriptionRecord['status'] =
          sub.status === 'نشط' ? 'موقوف' : 'نشط';
        notify(`تم تحديث اشتراك (${sub.merchant}) إلى: ${nextStatus}.`);
        return { ...sub, status: nextStatus };
      })
    );
  };

  const toggleAutoRenew = (id: string) => {
    setSubscriptions((prev) =>
      prev.map((sub) => (sub.id === id ? { ...sub, autoRenew: !sub.autoRenew } : sub))
    );
    notify('تم تحديث إعداد التجديد التلقائي للاشتراك.');
  };

  // الطلبات
  const advanceOrderStage = (id: string) => {
    setOrders((prev) =>
      prev.map((ord) => {
        if (ord.id !== id) return ord;
        const idx = ORDER_STAGES.indexOf(ord.stage);
        const nextStage = ORDER_STAGES[(idx + 1) % ORDER_STAGES.length];
        notify(`تم ترحيل الطلب ${ord.id} إلى مرحلة (${nextStage}).`);
        return { ...ord, stage: nextStage };
      })
    );
  };

  const reassignOrderStaff = (id: string, staffName: string) => {
    setOrders((prev) =>
      prev.map((ord) => (ord.id === id ? { ...ord, assignedStaff: staffName } : ord))
    );
    notify(`تم إسناد الطلب ${id} إلى (${staffName}).`);
  };

  const navItems: { id: SectionType; label: string; badge?: number; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'نظرة عامة', icon: <LayoutDashboard className="w-4 h-4" /> },
    {
      id: 'placements',
      label: 'المواضع والمحتوى',
      badge: placements.length,
      icon: <Layers className="w-4 h-4" />,
    },
    {
      id: 'assignments',
      label: 'الإسناد والمتابعة',
      badge: assignments.filter((a) => a.status !== 'مكتملة').length,
      icon: <ClipboardCheck className="w-4 h-4" />,
    },
    { id: 'accounts', label: 'الحسابات والدفتر', icon: <DollarSign className="w-4 h-4" /> },
    {
      id: 'isolation',
      label: 'التعيين والعزل',
      badge: staffList.filter((s) => s.isolated).length,
      icon: <ShieldAlert className="w-4 h-4" />,
    },
    {
      id: 'approvals',
      label: 'تعديلات التجار',
      badge: approvals.filter((a) => a.status === 'بانتظار الموافقة').length,
      icon: <UserCheck className="w-4 h-4" />,
    },
    {
      id: 'subscriptions',
      label: 'الاشتراكات',
      badge: subscriptions.length,
      icon: <Repeat className="w-4 h-4" />,
    },
    {
      id: 'orders',
      label: 'الطلبات',
      badge: orders.length,
      icon: <Package className="w-4 h-4" />,
    },
  ];

  const pendingApprovalsCount = approvals.filter((a) => a.status === 'بانتظار الموافقة').length;
  const activePlacementsCount = placements.filter((p) => p.status === 'active').length;
  const isolatedCount = staffList.filter((s) => s.isolated).length;

  return (
    <div dir="rtl" className="min-h-screen bg-slate-100 text-slate-900 font-sans">
      {/* شريط إشعار فوري */}
      {toast && (
        <div className="fixed bottom-5 left-5 z-50 flex items-center gap-2 rounded-xl bg-slate-900 text-white px-4 py-3 text-sm shadow-xl border border-emerald-400/40">
          <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* الهيدر العلوي */}
      <header className="sticky top-0 z-30 bg-slate-900 text-white border-b border-slate-800 shadow-md">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500 text-slate-950 flex items-center justify-center font-black shadow">
              <Store className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-extrabold tracking-tight">
                  لوحة إدارة طافيلا هايبر ماركت — الشاملة
                </h1>
                <span className="text-[11px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded-full">
                  تحكم كامل
                </span>
              </div>
              <p className="text-xs text-slate-400">
                إضافة • تعديل • مسح • ترحيل • إخفاء • إسناد • حسابات • عزل • موافقات • اشتراكات • طلبات
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-1 sm:flex-initial justify-end">
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="بحث سريع في العناصر والتجار..."
                className="w-full bg-slate-800 text-white placeholder:text-slate-400 text-xs sm:text-sm rounded-xl pr-9 pl-3 py-2 border border-slate-700 focus:outline-none focus:border-emerald-400"
              />
            </div>

            {previousPlacements && (
              <button
                type="button"
                onClick={handleUndoPlacements}
                className="flex items-center gap-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs px-3 py-2 rounded-xl transition cursor-pointer"
              >
                <Undo2 className="w-4 h-4" />
                <span>تراجع</span>
              </button>
            )}
          </div>
        </div>

        {/* شريط التنقل بين أقسام الإدارة */}
        <nav className="bg-slate-800/90 border-t border-slate-700/70 overflow-x-auto">
          <div className="max-w-7xl mx-auto px-4 flex items-center gap-1.5 py-2">
            {navItems.map((tab) => {
              const isActive = activeSection === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveSection(tab.id)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition cursor-pointer ${
                    isActive
                      ? 'bg-emerald-500 text-slate-950 shadow'
                      : 'text-slate-300 hover:bg-slate-700/70 hover:text-white'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                  {typeof tab.badge === 'number' && tab.badge > 0 && (
                    <span
                      className={`text-[11px] px-1.5 py-0.5 rounded-full font-extrabold ${
                        isActive ? 'bg-slate-950 text-emerald-400' : 'bg-slate-700 text-emerald-300'
                      }`}
                    >
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </nav>
      </header>

      {/* المحتوى الرئيسي */}
      <main className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        {/* بطاقات المؤشرات السريعة */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 text-xs font-bold mb-1">
              <span>العناصر الظاهرة بالموقع</span>
              <Eye className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="text-2xl font-black text-slate-900">
              {activePlacementsCount}{' '}
              <span className="text-xs font-medium text-slate-400">/ {placements.length} إجمالي</span>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 text-xs font-bold mb-1">
              <span>صافي الحسابات الحالية</span>
              <DollarSign className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="text-2xl font-black text-emerald-700">
              {financialSummary.net.toLocaleString('ar-EG')}{' '}
              <span className="text-xs font-bold text-slate-500">ج.م</span>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 text-xs font-bold mb-1">
              <span>تعديلات التجار المعلقة</span>
              <UserCheck className="w-4 h-4 text-amber-600" />
            </div>
            <div className="text-2xl font-black text-amber-600">{pendingApprovalsCount}</div>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 text-xs font-bold mb-1">
              <span>الحسابات المعزولة أمنياً</span>
              <ShieldAlert className="w-4 h-4 text-rose-600" />
            </div>
            <div className="text-2xl font-black text-rose-600">{isolatedCount}</div>
          </div>
        </section>

        {/* 1. نظرة عامة */}
        {activeSection === 'overview' && (
          <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-extrabold text-slate-900">اختصارات التحكم السريع</h2>
                <button
                  type="button"
                  onClick={() => setActiveSection('placements')}
                  className="text-xs font-bold text-emerald-700 hover:underline cursor-pointer"
                >
                  فتح إدارة المواضع بالكامل ←
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    resetPlacementForm();
                    setActiveSection('placements');
                  }}
                  className="p-4 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-right transition cursor-pointer"
                >
                  <Plus className="w-5 h-5 text-emerald-700 mb-2" />
                  <div className="font-bold text-sm text-slate-900">إضافة عنصر جديد</div>
                  <div className="text-xs text-slate-600 mt-0.5">إدراج في أي موضع بالموقع</div>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveSection('approvals')}
                  className="p-4 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-right transition cursor-pointer"
                >
                  <CheckCircle2 className="w-5 h-5 text-amber-700 mb-2" />
                  <div className="font-bold text-sm text-slate-900">مراجعة تعديلات التجار</div>
                  <div className="text-xs text-slate-600 mt-0.5">{pendingApprovalsCount} طلبات بانتظار القرار</div>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveSection('orders')}
                  className="p-4 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-right transition cursor-pointer"
                >
                  <Package className="w-5 h-5 text-sky-700 mb-2" />
                  <div className="font-bold text-sm text-slate-900">متابعة وترحيل الطلبات</div>
                  <div className="text-xs text-slate-600 mt-0.5">{orders.length} طلبات نشطة</div>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveSection('assignments')}
                  className="p-4 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-right transition cursor-pointer"
                >
                  <ClipboardCheck className="w-5 h-5 text-indigo-700 mb-2" />
                  <div className="font-bold text-sm text-slate-900">الإسناد والمتابعة</div>
                  <div className="text-xs text-slate-600 mt-0.5">توزيع المهام ومراقبة الإنجاز</div>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveSection('isolation')}
                  className="p-4 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-right transition cursor-pointer"
                >
                  <ShieldAlert className="w-5 h-5 text-rose-700 mb-2" />
                  <div className="font-bold text-sm text-slate-900">التعيين والعزل</div>
                  <div className="text-xs text-slate-600 mt-0.5">تحديد الصلاحيات وعزل الحسابات</div>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveSection('subscriptions')}
                  className="p-4 rounded-xl bg-purple-50 hover:bg-purple-100 border border-purple-200 text-right transition cursor-pointer"
                >
                  <Repeat className="w-5 h-5 text-purple-700 mb-2" />
                  <div className="font-bold text-sm text-slate-900">إدارة الاشتراكات</div>
                  <div className="text-xs text-slate-600 mt-0.5">باقات التجار والتجديد</div>
                </button>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-3">
              <div className="flex items-center gap-2 font-extrabold text-slate-900 text-base">
                <Clock className="w-4 h-4 text-emerald-600" />
                <span>سجل الحركات المباشر</span>
              </div>
              <div className="space-y-2 max-h-72 overflow-y-auto text-xs">
                {auditLogs.map((log, idx) => (
                  <div
                    key={idx}
                    className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 text-slate-700 leading-relaxed"
                  >
                    {log}
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* 2. إدارة المواضع والمحتوى (إضافة، تعديل، مسح، ترحيل، إخفاء/إظهار) */}
        {activeSection === 'placements' && (
          <section className="space-y-5">
            <form
              onSubmit={handleSavePlacement}
              className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm grid grid-cols-1 md:grid-cols-6 gap-3 items-end"
            >
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {editingItem ? 'تعديل عنوان العنصر' : 'إضافة عنصر / قسم جديد'}
                </label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="مثال: عروض نهاية الأسبوع على المخبوزات"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">الموضع في الموقع</label>
                <select
                  value={newZone}
                  onChange={(e) => setNewZone(e.target.value as ZoneType)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white focus:outline-none focus:border-emerald-500"
                >
                  {ZONES.map((z) => (
                    <option key={z} value={z}>
                      {z}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">التاجر / الجهة</label>
                <input
                  type="text"
                  value={newMerchant}
                  onChange={(e) => setNewMerchant(e.target.value)}
                  placeholder="اسم التاجر أو القسم"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">السعر (ج.م)</label>
                <input
                  type="number"
                  min={0}
                  value={newPrice}
                  onChange={(e) => setNewPrice(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="submit"
                  className="flex-1 flex items-center justify-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm py-2 px-3 rounded-xl transition cursor-pointer"
                >
                  {editingItem ? <Edit3 className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                  <span>{editingItem ? 'حفظ التعديل' : 'إضافة'}</span>
                </button>
                {editingItem && (
                  <button
                    type="button"
                    onClick={resetPlacementForm}
                    className="bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-xs py-2.5 px-3 rounded-xl cursor-pointer"
                  >
                    إلغاء
                  </button>
                )}
              </div>
            </form>

            {/* فلاتر وإجراءات جماعية */}
            <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <Filter className="w-4 h-4 text-slate-500" />
                <select
                  value={zoneFilter}
                  onChange={(e) => setZoneFilter(e.target.value)}
                  className="rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-bold bg-white"
                >
                  <option value="الكل">كل المواضع</option>
                  {ZONES.map((z) => (
                    <option key={z} value={z}>
                      {z}
                    </option>
                  ))}
                </select>

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-bold bg-white"
                >
                  <option value="الكل">كل الحالات</option>
                  <option value="ظاهر">ظاهر بالموقع</option>
                  <option value="مخفي">مخفي</option>
                </select>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="text-slate-500 font-bold">
                  المحدد: ({selectedIds.length})
                </span>
                <button
                  type="button"
                  onClick={() => applyBulkAction('show')}
                  className="px-2.5 py-1.5 rounded-lg bg-emerald-100 text-emerald-800 font-bold hover:bg-emerald-200 cursor-pointer"
                >
                  إظهار المحدد
                </button>
                <button
                  type="button"
                  onClick={() => applyBulkAction('hide')}
                  className="px-2.5 py-1.5 rounded-lg bg-amber-100 text-amber-800 font-bold hover:bg-amber-200 cursor-pointer"
                >
                  إخفاء المحدد
                </button>
                <button
                  type="button"
                  onClick={() => applyBulkAction('move-offers')}
                  className="px-2.5 py-1.5 rounded-lg bg-sky-100 text-sky-800 font-bold hover:bg-sky-200 cursor-pointer"
                >
                  ترحيل لعروض اليوم
                </button>
                <button
                  type="button"
                  onClick={() => applyBulkAction('delete')}
                  className="px-2.5 py-1.5 rounded-lg bg-rose-100 text-rose-800 font-bold hover:bg-rose-200 cursor-pointer"
                >
                  مسح المحدد
                </button>
              </div>
            </div>

            {/* جدول المواضع */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
              <table className="w-full text-right text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                  <tr>
                    <th className="p-3 w-10">
                      <input
                        type="checkbox"
                        checked={
                          filteredPlacements.length > 0 &&
                          selectedIds.length === filteredPlacements.length
                        }
                        onChange={(e) =>
                          setSelectedIds(
                            e.target.checked ? filteredPlacements.map((p) => p.id) : []
                          )
                        }
                      />
                    </th>
                    <th className="p-3">العنصر</th>
                    <th className="p-3">الموضع الحالي / ترحيل سريع</th>
                    <th className="p-3">التاجر</th>
                    <th className="p-3">السعر</th>
                    <th className="p-3">الحالة</th>
                    <th className="p-3">إجراءات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredPlacements.map((item) => (
                    <tr
                      key={item.id}
                      className={`hover:bg-slate-50/80 ${
                        item.status === 'hidden' ? 'opacity-65 bg-slate-50/40' : ''
                      }`}
                    >
                      <td className="p-3">
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(item.id)}
                          onChange={(e) =>
                            setSelectedIds((prev) =>
                              e.target.checked
                                ? [...prev, item.id]
                                : prev.filter((x) => x !== item.id)
                            )
                          }
                        />
                      </td>
                      <td className="p-3">
                        <div className="font-bold text-slate-900">{item.title}</div>
                        <div className="text-[11px] text-slate-400">
                          {item.id} • آخر تحديث: {item.updatedAt}
                        </div>
                      </td>
                      <td className="p-3">
                        <div className="flex items-center gap-1.5">
                          <ArrowRightLeft className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <select
                            value={item.zone}
                            onChange={(e) =>
                              transferPlacementZone(item.id, e.target.value as ZoneType)
                            }
                            className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-bold text-slate-800"
                          >
                            {ZONES.map((z) => (
                              <option key={z} value={z}>
                                {z}
                              </option>
                            ))}
                          </select>
                        </div>
                      </td>
                      <td className="p-3 text-xs font-semibold text-slate-700">{item.merchant}</td>
                      <td className="p-3 font-bold text-slate-900">
                        {item.price > 0 ? `${item.price} ج.م` : 'مجاني / بانر'}
                      </td>
                      <td className="p-3">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold ${
                            item.status === 'active'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-slate-200 text-slate-700'
                          }`}
                        >
                          {item.status === 'active' ? 'ظاهر' : 'مخفي'}
                        </span>
                      </td>
                      <td className="p-3">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => startEditPlacement(item)}
                            title="تعديل"
                            className="p-1.5 rounded-lg bg-sky-50 text-sky-700 hover:bg-sky-100 cursor-pointer"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => togglePlacementVisibility(item.id)}
                            title={item.status === 'active' ? 'إخفاء' : 'إظهار'}
                            className="p-1.5 rounded-lg bg-amber-50 text-amber-700 hover:bg-amber-100 cursor-pointer"
                          >
                            {item.status === 'active' ? (
                              <EyeOff className="w-4 h-4" />
                            ) : (
                              <Eye className="w-4 h-4" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => deletePlacement(item.id)}
                            title="مسح"
                            className="p-1.5 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 cursor-pointer"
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

        {/* 3. الإسناد والمتابعة */}
        {activeSection === 'assignments' && (
          <section className="space-y-5">
            <form
              onSubmit={handleAddAssignment}
              className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm grid grid-cols-1 md:grid-cols-5 gap-3 items-end"
            >
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">مهمة جديدة للإسناد</label>
                <input
                  type="text"
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  placeholder="مثال: مراجعة مخزون الفروع وترحيل النواقص"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">المسؤول المسند إليه</label>
                <select
                  value={taskAssignee}
                  onChange={(e) => setTaskAssignee(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                >
                  {staffList.map((s) => (
                    <option key={s.id} value={s.name}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">الأولوية</label>
                <select
                  value={taskPriority}
                  onChange={(e) => setTaskPriority(e.target.value as AssignmentTask['priority'])}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                >
                  <option value="عاجلة">عاجلة</option>
                  <option value="متوسطة">متوسطة</option>
                  <option value="عادية">عادية</option>
                </select>
              </div>
              <button
                type="submit"
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm py-2.5 px-4 rounded-xl cursor-pointer"
              >
                إسناد المهمة
              </button>
            </form>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {assignments.map((task) => (
                <div
                  key={task.id}
                  className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-xs font-bold text-slate-400">{task.id}</span>
                      <span
                        className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                          task.status === 'مكتملة'
                            ? 'bg-emerald-100 text-emerald-800'
                            : task.status === 'متأخرة'
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {task.status}
                      </span>
                    </div>
                    <h3 className="font-bold text-slate-900 text-sm">{task.title}</h3>
                    <p className="text-xs text-slate-500 mt-1">
                      المسؤول: <strong className="text-slate-800">{task.assignee}</strong> •{' '}
                      {task.department}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs">
                    <span className="text-slate-500">الموعد: {task.dueDate}</span>
                    <button
                      type="button"
                      onClick={() => cycleTaskStatus(task.id)}
                      className="font-bold text-emerald-700 hover:underline cursor-pointer"
                    >
                      تبديل الحالة ↻
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 4. الحسابات والدفتر المالي */}
        {activeSection === 'accounts' && (
          <section className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white rounded-2xl p-4 border border-slate-200">
                <div className="text-xs text-slate-500 font-bold">إجمالي الواردات</div>
                <div className="text-xl font-black text-emerald-700 mt-1">
                  +{financialSummary.totalIn.toLocaleString('ar-EG')} ج.م
                </div>
              </div>
              <div className="bg-white rounded-2xl p-4 border border-slate-200">
                <div className="text-xs text-slate-500 font-bold">إجمالي المنصرف والتسويات</div>
                <div className="text-xl font-black text-rose-700 mt-1">
                  -{financialSummary.totalOut.toLocaleString('ar-EG')} ج.م
                </div>
              </div>
              <div className="bg-white rounded-2xl p-4 border border-slate-200 flex items-center justify-between">
                <div>
                  <div className="text-xs text-slate-500 font-bold">الرصيد الصافي</div>
                  <div className="text-xl font-black text-slate-900 mt-1">
                    {financialSummary.net.toLocaleString('ar-EG')} ج.م
                  </div>
                </div>
                <button
                  type="button"
                  onClick={exportLedgerCsv}
                  className="flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-3 py-2 rounded-xl cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>تصدير CSV</span>
                </button>
              </div>
            </div>

            <form
              onSubmit={handleAddLedger}
              className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm grid grid-cols-1 md:grid-cols-5 gap-3 items-end"
            >
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">نوع القيد</label>
                <select
                  value={ledgerType}
                  onChange={(e) => setLedgerType(e.target.value as LedgerEntry['type'])}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                >
                  <option value="إيراد اشتراك">إيراد اشتراك</option>
                  <option value="عمولة طلب">عمولة طلب</option>
                  <option value="تسوية تاجر">تسوية تاجر</option>
                  <option value="مصروف تشغيلي">مصروف تشغيلي</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">التاجر / الجهة</label>
                <input
                  type="text"
                  value={ledgerParty}
                  onChange={(e) => setLedgerParty(e.target.value)}
                  placeholder="اسم التاجر أو الحساب"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">المبلغ (ج.م)</label>
                <input
                  type="number"
                  min={1}
                  value={ledgerAmount}
                  onChange={(e) => setLedgerAmount(e.target.value)}
                  placeholder="0"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">الاتجاه</label>
                <select
                  value={ledgerDirection}
                  onChange={(e) => setLedgerDirection(e.target.value as 'in' | 'out')}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                >
                  <option value="in">وارد (+)</option>
                  <option value="out">صادر (-)</option>
                </select>
              </div>
              <button
                type="submit"
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm py-2.5 px-4 rounded-xl cursor-pointer"
              >
                تسجيل قيد مالي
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
                  {ledger.map((row) => (
                    <tr key={row.id}>
                      <td className="p-3 font-mono text-xs">{row.reference}</td>
                      <td className="p-3 font-bold">{row.type}</td>
                      <td className="p-3">{row.party}</td>
                      <td
                        className={`p-3 font-black ${
                          row.direction === 'in' ? 'text-emerald-700' : 'text-rose-700'
                        }`}
                      >
                        {row.direction === 'in' ? '+' : '-'}
                        {row.amount.toLocaleString('ar-EG')} ج.م
                      </td>
                      <td className="p-3 text-xs text-slate-500">{row.date}</td>
                      <td className="p-3">
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-slate-800">
                          {row.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* 5. التعيين والعزل */}
        {activeSection === 'isolation' && (
          <section className="space-y-5">
            <form
              onSubmit={handleAddStaff}
              className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm grid grid-cols-1 md:grid-cols-4 gap-3 items-end"
            >
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">تعيين عضو / مسؤول جديد</label>
                <input
                  type="text"
                  value={newStaffName}
                  onChange={(e) => setNewStaffName(e.target.value)}
                  placeholder="الاسم الثلاثي"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">الدور الوظيفي</label>
                <input
                  type="text"
                  value={newStaffRole}
                  onChange={(e) => setNewStaffRole(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">نطاق العمل المخصص</label>
                <input
                  type="text"
                  value={newStaffZone}
                  onChange={(e) => setNewStaffZone(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <button
                type="submit"
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm py-2.5 px-4 rounded-xl cursor-pointer"
              >
                تعيين وتفعيل الصلاحية
              </button>
            </form>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {staffList.map((member) => (
                <div
                  key={member.id}
                  className={`rounded-2xl p-4 border shadow-sm transition ${
                    member.isolated
                      ? 'bg-rose-50/70 border-rose-300'
                      : 'bg-white border-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="font-extrabold text-slate-900">{member.name}</span>
                    <span
                      className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                        member.isolated
                          ? 'bg-rose-600 text-white'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {member.isolated ? 'معزول أمنياً' : 'نشط ومفعّل'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600">الدور: {member.role}</p>
                  <p className="text-xs text-slate-600 mt-0.5">النطاق: {member.zoneScope}</p>
                  <p className="text-[11px] text-slate-400 mt-2">آخر إجراء: {member.lastAction}</p>

                  <button
                    type="button"
                    onClick={() => toggleStaffIsolation(member.id)}
                    className={`mt-4 w-full py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                      member.isolated
                        ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                        : 'bg-rose-100 hover:bg-rose-200 text-rose-800'
                    }`}
                  >
                    {member.isolated ? 'رفع العزل وإعادة التفعيل' : 'عزل الحساب فوراً'}
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 6. الموافقة على تعديلات التجار */}
        {activeSection === 'approvals' && (
          <section className="space-y-4">
            {approvals.map((req) => (
              <div
                key={req.id}
                className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-slate-900">{req.merchant}</span>
                    <span className="text-xs bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full font-bold">
                      {req.fieldLabel}
                    </span>
                    <span
                      className={`text-xs px-2.5 py-0.5 rounded-full font-bold ${
                        req.status === 'موافق عليه'
                          ? 'bg-emerald-100 text-emerald-800'
                          : req.status === 'مرفوض'
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {req.status}
                    </span>
                  </div>
                  <div className="text-xs sm:text-sm text-slate-700">
                    القيمة الحالية: <strong className="line-through text-rose-600">{req.oldValue}</strong>{' '}
                    ← القيمة المطلوبة:{' '}
                    <strong className="text-emerald-700">{req.newValue}</strong>
                  </div>
                  <div className="text-[11px] text-slate-400">أُرسل {req.submittedAt}</div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => decideApproval(req.id, 'موافق عليه')}
                    className="flex items-center gap-1 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold px-3.5 py-2 rounded-xl cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>موافقة وتطبيق</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => decideApproval(req.id, 'مرفوض')}
                    className="flex items-center gap-1 bg-rose-100 hover:bg-rose-200 text-rose-800 text-xs font-bold px-3.5 py-2 rounded-xl cursor-pointer"
                  >
                    <XCircle className="w-4 h-4" />
                    <span>رفض</span>
                  </button>
                </div>
              </div>
            ))}
          </section>
        )}

        {/* 7. إدارة الاشتراكات */}
        {activeSection === 'subscriptions' && (
          <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {subscriptions.map((sub) => (
              <div
                key={sub.id}
                className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="font-extrabold text-slate-900">{sub.merchant}</span>
                    <span
                      className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                        sub.status === 'نشط'
                          ? 'bg-emerald-100 text-emerald-800'
                          : sub.status === 'ينتهي قريباً'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {sub.status}
                    </span>
                  </div>
                  <div className="text-sm font-bold text-indigo-700">{sub.plan}</div>
                  <div className="text-xs text-slate-600 mt-1">
                    الرسوم الشهرية: <strong>{sub.monthlyFee} ج.م</strong>
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    موعد التجديد: {sub.renewalDate}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => toggleAutoRenew(sub.id)}
                    className={`text-xs font-bold px-3 py-1.5 rounded-xl border cursor-pointer ${
                      sub.autoRenew
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                        : 'bg-slate-50 border-slate-200 text-slate-600'
                    }`}
                  >
                    تجديد تلقائي: {sub.autoRenew ? 'مفعل' : 'متوقف'}
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleSubscriptionStatus(sub.id)}
                    className="text-xs font-bold px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white cursor-pointer"
                  >
                    {sub.status === 'نشط' ? 'إيقاف مؤقت' : 'تفعيل الاشتراك'}
                  </button>
                </div>
              </div>
            ))}
          </section>
        )}

        {/* 8. مركز قيادة الطلبات */}
        {activeSection === 'orders' && (
          <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
            <table className="w-full text-right text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                <tr>
                  <th className="p-3">رقم الطلب</th>
                  <th className="p-3">العميل / التاجر</th>
                  <th className="p-3">الإجمالي</th>
                  <th className="p-3">المسؤول المسند</th>
                  <th className="p-3">المرحلة الحالية</th>
                  <th className="p-3">ترحيل المرحلة</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orders.map((ord) => (
                  <tr key={ord.id}>
                    <td className="p-3 font-mono font-bold text-slate-900">{ord.id}</td>
                    <td className="p-3">
                      <div className="font-bold text-slate-900">{ord.customer}</div>
                      <div className="text-xs text-slate-500">
                        {ord.merchant} • {ord.itemsCount} أصناف
                      </div>
                    </td>
                    <td className="p-3 font-black text-emerald-700">{ord.total} ج.م</td>
                    <td className="p-3">
                      <select
                        value={ord.assignedStaff}
                        onChange={(e) => reassignOrderStaff(ord.id, e.target.value)}
                        className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-bold"
                      >
                        {staffList
                          .filter((s) => !s.isolated)
                          .map((s) => (
                            <option key={s.id} value={s.name}>
                              {s.name}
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
                        onClick={() => advanceOrderStage(ord.id)}
                        className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold px-3 py-1.5 rounded-xl cursor-pointer"
                      >
                        ترحيل للمرحلة التالية ←
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}

        {/* مساحة مرجعية لدمج بوابة الطاقم وعناصر الواجهة الأساسية */}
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
          <div>ملف src/App.tsx متكامل وجاهز للرفع على مستودع TAVILA-HYPERMARKET-V2</div>
        </footer>
      </main>
    </div>
  );
}

export default function App() {
  const [staffUnlocked, setStaffUnlocked] = useState<boolean>(true);

  if (!staffUnlocked) {
    return (
      <div dir="rtl" className="min-h-screen bg-slate-100 p-6">
        <StaffGate onUnlock={() => setStaffUnlocked(true)} />
      </div>
    );
  }

  return (
    <div>
      <div className="bg-slate-950 text-slate-300 text-xs px-4 py-1.5 flex items-center justify-between border-b border-slate-800">
        <span>وضع الإدارة مفعّل داخل src/App.tsx</span>
        <button
          type="button"
          onClick={() => setStaffUnlocked(false)}
          className="text-amber-400 hover:underline font-bold cursor-pointer"
        >
          قفل / فتح بوابة الطاقم (StaffGate)
        </button>
      </div>
      <TavilaAdminDashboard />
    </div>
  );
  }
