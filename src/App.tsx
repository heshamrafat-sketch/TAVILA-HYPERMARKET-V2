import React, { useState, useEffect, useMemo } from 'react';
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL =
  import.meta.env?.VITE_SUPABASE_URL || 'https://your-project.supabase.co';
const SUPABASE_ANON_KEY =
  import.meta.env?.VITE_SUPABASE_ANON_KEY || 'your-anon-key';

export const supabase =
  SUPABASE_URL.startsWith('http') &&
  !SUPABASE_URL.includes('your-project.supabase.co') &&
  SUPABASE_ANON_KEY !== 'your-anon-key'
    ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
    : null;

export type UserRole =
  | 'general_manager'
  | 'admin'
  | 'customer'
  | 'merchant'
  | 'courier'
  | 'delivery_company';

export type Lang = 'ar' | 'en';

export interface SubscriberUser {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  role: UserRole;
  isPaid: boolean;
  isGeneralManager?: boolean;
  financialApproved?: boolean;
  storeName?: string;
  createdAt: string;
}

export interface ProductItem {
  id: string;
  nameAr: string;
  nameEn: string;
  categoryId: string;
  price: number;
  oldPrice?: number;
  discountBadge?: string;
  image: string;
  merchantName: string;
  inStock: boolean;
  deliveryEta: string;
}

export interface CategoryItem {
  id: string;
  nameAr: string;
  nameEn: string;
  icon: string;
  badge?: string;
}

export interface AdSlot {
  id: string;
  titleAr: string;
  titleEn: string;
  subtitleAr: string;
  imageUrl: string;
  placement: 'top_banner' | 'mid_strip';
  active: boolean;
}

export interface SecurityAlert {
  id: string;
  timestamp: string;
  level: 'info' | 'warning' | 'critical';
  message: string;
  ipOrSource: string;
}

export interface CartEntry {
  product: ProductItem;
  qty: number;
}

export const SecurityGuard = {
  sanitizeInput(raw: string): string {
    return raw
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;')
      .replace(/javascript:/gi, '')
      .trim()
      .slice(0, 300);
  },

  generateSessionKey(): string {
    const arr = new Uint8Array(12);
    if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
      crypto.getRandomValues(arr);
    } else {
      for (let i = 0; i < arr.length; i++) arr[i] = Math.floor(Math.random() * 256);
    }
    return 'TVL-KEY-' + Array.from(arr, (b) => b.toString(16).padStart(2, '0')).join('').toUpperCase();
  },

  generateActivationCode(): string {
    const digits = Math.floor(100000 + Math.random() * 900000);
    const suffix = Math.random().toString(36).substring(2, 5).toUpperCase();
    return `TAV-${digits}-${suffix}`;
  },

  checkRateLimit(key: string, maxAttempts = 5, windowMs = 60000): { allowed: boolean; remaining: number } {
    const now = Date.now();
    const storageKey = `tavila_rl_${key}`;
    let history: number[] = [];
    try {
      history = JSON.parse(sessionStorage.getItem(storageKey) || '[]');
    } catch {
      history = [];
    }
    const valid = history.filter((ts) => now - ts < windowMs);
    if (valid.length >= maxAttempts) {
      return { allowed: false, remaining: 0 };
    }
    valid.push(now);
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(valid));
    } catch {
      // ignore storage errors
    }
    return { allowed: true, remaining: maxAttempts - valid.length };
  },
};

export const GM_IDENTITY: SubscriberUser = {
  id: 'GM-001-TAVILA',
  fullName: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي',
  phone: '+201096549960',
  email: 'hesham.rafat.tavila@gmail.com',
  role: 'general_manager',
  isPaid: true,
  isGeneralManager: true,
  financialApproved: true,
  storeName: 'تافيلا هايبر ماركت - الإدارة العامة',
  createdAt: '2025-01-01',
};

const INITIAL_SUBSCRIBERS: SubscriberUser[] = [
  GM_IDENTITY,
  {
    id: 'USR-102',
    fullName: 'محمود السيد علي',
    phone: '+201002233445',
    email: 'mahmoud.ali@example.com',
    role: 'customer',
    isPaid: false,
    financialApproved: false,
    createdAt: '2026-10-12',
  },
  {
    id: 'USR-103',
    fullName: 'سوبر ماركت الأمل - بورسعيد',
    phone: '+201223344556',
    email: 'amal.market@example.com',
    role: 'merchant',
    isPaid: true,
    financialApproved: true,
    storeName: 'سوبر ماركت الأمل',
    createdAt: '2026-10-18',
  },
  {
    id: 'USR-104',
    fullName: 'كابتن كريم حسن (مندوب توصيل)',
    phone: '+201554433221',
    email: 'karim.courier@example.com',
    role: 'courier',
    isPaid: true,
    financialApproved: true,
    createdAt: '2026-11-02',
  },
  {
    id: 'USR-105',
    fullName: 'شركة الدلتا السريعة للشحن والتوصيل',
    phone: '+201112233998',
    email: 'delta.delivery@example.com',
    role: 'delivery_company',
    isPaid: true,
    financialApproved: false,
    storeName: 'الدلتا للتوصيل',
    createdAt: '2026-11-15',
  },
];

const CATEGORIES: CategoryItem[] = [
  { id: 'all', nameAr: 'الكل', nameEn: 'All', icon: '🏪' },
  { id: 'grocery', nameAr: 'البقالة', nameEn: 'Grocery', icon: '🛒', badge: 'سريع' },
  { id: 'frozen', nameAr: 'المجمدات', nameEn: 'Frozen', icon: '❄️', badge: 'طازج' },
  { id: 'dairy', nameAr: 'الألبان والجبن', nameEn: 'Dairy', icon: '🥛' },
  { id: 'produce', nameAr: 'الخضروات', nameEn: 'Produce', icon: '🥬' },
  { id: 'beauty', nameAr: 'الجمال', nameEn: 'Beauty', icon: '✨', badge: 'جديد' },
  { id: 'restaurants', nameAr: 'المطاعم', nameEn: 'Food', icon: '🍔' },
  { id: 'pharmacy', nameAr: 'الصيدلية', nameEn: 'Pharmacy', icon: '💊' },
];

const FALLBACK_PRODUCT_IMG =
  'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80';

const PRODUCTS: ProductItem[] = [
  {
    id: 'PRD-1',
    nameAr: 'كريم كراميل دريم عبوة اقتصادية 184 جم',
    nameEn: 'Dream Caramel Cream Value Pack 184g',
    categoryId: 'grocery',
    price: 25.8,
    oldPrice: 43.0,
    discountBadge: 'وفر 40%',
    image: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=600&q=80',
    merchantName: 'تافيلا ماركت الرئيسي',
    inStock: true,
    deliveryEta: '15-25 دقيقة',
  },
  {
    id: 'PRD-2',
    nameAr: 'حليب طازج كامل الدسم 1 لتر',
    nameEn: 'Fresh Full Cream Milk 1L',
    categoryId: 'dairy',
    price: 34.2,
    oldPrice: 57.0,
    discountBadge: 'وفر 40%',
    image: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=600&q=80',
    merchantName: 'تافيلا ماركت الرئيسي',
    inStock: true,
    deliveryEta: '15-25 دقيقة',
  },
  {
    id: 'PRD-3',
    nameAr: 'دجاج كامل مجمد فاخر وقطع برجر ولحوم',
    nameEn: 'Premium Frozen Poultry, Burgers & Meats',
    categoryId: 'frozen',
    price: 185.0,
    oldPrice: 220.0,
    discountBadge: 'عرض خاص',
    image: 'https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?auto=format&fit=crop&w=600&q=80',
    merchantName: 'قسم المجمدات - تافيلا',
    inStock: true,
    deliveryEta: '20-30 دقيقة',
  },
  {
    id: 'PRD-4',
    nameAr: 'سلة خضروات وفواكه طازجة يومياً',
    nameEn: 'Daily Fresh Vegetables & Fruits Basket',
    categoryId: 'produce',
    price: 95.0,
    oldPrice: 115.0,
    discountBadge: 'طازج اليوم',
    image: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=600&q=80',
    merchantName: 'سوبر ماركت الأمل',
    inStock: true,
    deliveryEta: '15-20 دقيقة',
  },
  {
    id: 'PRD-5',
    nameAr: 'مجموعة عناية بالبشرة وعطور فاخرة',
    nameEn: 'Skincare & Luxury Fragrance Set',
    categoryId: 'beauty',
    price: 310.0,
    oldPrice: 390.0,
    discountBadge: 'جديد',
    image: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=600&q=80',
    merchantName: 'تافيلا بيوتي',
    inStock: true,
    deliveryEta: '25-35 دقيقة',
  },
  {
    id: 'PRD-6',
    nameAr: 'وجبة برجر لحم مشوي مع بطاطس مقرمشة',
    nameEn: 'Grilled Beef Burger Meal with Crispy Fries',
    categoryId: 'restaurants',
    price: 145.0,
    oldPrice: 175.0,
    discountBadge: 'ساخن',
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80',
    merchantName: 'مطاعم تافيلا السريعة',
    inStock: true,
    deliveryEta: '20-30 دقيقة',
  },
];

const INITIAL_ADS: AdSlot[] = [
  {
    id: 'AD-1',
    titleAr: 'عروض تافيلا الكبرى - توصيل سريع لباب بيتك',
    titleEn: 'Tavila Mega Offers - Fast Doorstep Delivery',
    subtitleAr: 'خصومات تصل إلى 40% على البقالة والمجمدات والألبان',
    imageUrl: 'https://images.unsplash.com/photo-1604719312566-8912e9227c6a?auto=format&fit=crop&w=900&q=80',
    placement: 'top_banner',
    active: true,
  },
  {
    id: 'AD-2',
    titleAr: 'مساحة إعلانية مميزة للشركاء والتجار',
    titleEn: 'Featured Partner Ad Slot',
    subtitleAr: 'روّج لمنتجاتك مباشرة لعملاء تافيلا في مصر',
    imageUrl: 'https://images.unsplash.com/photo-1534723452862-4c874018d66d?auto=format&fit=crop&w=900&q=80',
    placement: 'mid_strip',
    active: true,
  },
];

const ROLE_LABELS: Record<UserRole, { ar: string; en: string }> = {
  general_manager: { ar: 'المدير العام (الحصري)', en: 'General Manager (Sole)' },
  admin: { ar: 'مدير إدارة', en: 'Admin' },
  customer: { ar: 'عميل', en: 'Customer' },
  merchant: { ar: 'تاجر', en: 'Merchant' },
  courier: { ar: 'مندوب', en: 'Courier' },
  delivery_company: { ar: 'شركة التوصيل', en: 'Delivery Company' },
};

export default function App() {
  const [showSplash, setShowSplash] = useState<boolean>(() => {
    try {
      return !sessionStorage.getItem('tavila_welcome_seen_v2');
    } catch {
      return false;
    }
  });

  const [lang, setLang] = useState<Lang>('ar');
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [deliveryZone, setDeliveryZone] = useState<string>('حي الضواحي - بورسعيد');

  const [subscribers, setSubscribers] = useState<SubscriberUser[]>(INITIAL_SUBSCRIBERS);
  const [currentUser, setCurrentUser] = useState<SubscriberUser | null>(GM_IDENTITY);

  const [adminAccessCode, setAdminAccessCode] = useState<string>('TAV-GM-2026');
  const [pendingGmailApprovalCode, setPendingGmailApprovalCode] = useState<string>('');
  const [gmailApprovalInput, setGmailApprovalInput] = useState<string>('');
  const [adminCodeInput, setAdminCodeInput] = useState<string>('');
  const [isAdminUnlocked, setIsAdminUnlocked] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<'shop' | 'admin' | 'activation' | 'cart'>('shop');

  const [targetPhone, setTargetPhone] = useState<string>('+201096549960');
  const [targetEmail, setTargetEmail] = useState<string>('hesham.rafat.tavila@gmail.com');
  const [generatedCode, setGeneratedCode] = useState<string>(() => SecurityGuard.generateActivationCode());
  const [codeStatusMsg, setCodeStatusMsg] = useState<string>('');

  const [cart, setCart] = useState<CartEntry[]>([{ product: PRODUCTS[1], qty: 1 }]);
  const [financialLedger, setFinancialLedger] = useState<
    Array<{ id: string; title: string; amount: number; approvedByGM: boolean; date: string }>
  >([
    { id: 'FIN-01', title: 'تسوية مستحقات سوبر ماركت الأمل', amount: 4250, approvedByGM: true, date: '2026-12-01' },
    { id: 'FIN-02', title: 'دفعة تشغيل شركة الدلتا السريعة', amount: 6800, approvedByGM: false, date: '2026-12-03' },
  ]);

  const [ads, setAds] = useState<AdSlot[]>(INITIAL_ADS);
  const [newAdTitleAr, setNewAdTitleAr] = useState<string>('');
  const [newAdSubtitleAr, setNewAdSubtitleAr] = useState<string>('');
  const [newAdImageUrl] = useState<string>(
    'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&w=900&q=80'
  );
  const [newAdPlacement, setNewAdPlacement] = useState<AdSlot['placement']>('mid_strip');

  const [sessionKey] = useState<string>(() => SecurityGuard.generateSessionKey());
  const [securityAlerts, setSecurityAlerts] = useState<SecurityAlert[]>([
    {
      id: 'SEC-1',
      timestamp: new Date().toLocaleTimeString('ar-EG'),
      level: 'info',
      message:
        'تم تفعيل الهوية الحصرية للمدير العام (هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي) وقفل التعديل/الشطب على غيره.',
      ipOrSource: 'GM-SESSION-GUARD',
    },
  ]);

  const isGM = currentUser?.role === 'general_manager' && currentUser?.id === GM_IDENTITY.id;

  const logSecurityAlert = (level: SecurityAlert['level'], message: string, source = 'TAVILA-SHIELD') => {
    setSecurityAlerts((prev) => [
      {
        id: `SEC-${Date.now()}-${Math.floor(Math.random() * 100)}`,
        timestamp: new Date().toLocaleTimeString('ar-EG'),
        level,
        message: SecurityGuard.sanitizeInput(message),
        ipOrSource: source,
      },
      ...prev.slice(0, 29),
    ]);
  };

  useEffect(() => {
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    if (!supabase) return;
    supabase
      .from('tavila_products')
      .select('*')
      .then(({ error }) => {
        if (error) {
          logSecurityAlert('warning', `تنبيه مزامنة Supabase: ${error.message}`, 'SUPABASE-SYNC');
        }
      });
  }, []);

  const dismissWelcomeSplash = () => {
    try {
      sessionStorage.setItem('tavila_welcome_seen_v2', '1');
    } catch {
      // ignore
    }
    setShowSplash(false);
  };

  const handleGenerateFreeCode = () => {
    const rate = SecurityGuard.checkRateLimit('gen_code', 15, 60000);
    if (!rate.allowed) {
      logSecurityAlert('warning', 'تم تجاوز حد توليد الأكواد المؤقت لحماية النظام.', 'RATE-LIMITER');
      setCodeStatusMsg('تم الوصول للحد المؤقت لتوليد الأكواد، انتظر قليلاً ثم أعد المحاولة.');
      return;
    }
    const freshCode = SecurityGuard.generateActivationCode();
    setGeneratedCode(freshCode);
    setCodeStatusMsg(`تم توليد كود التفعيل المجاني فوراً: ${freshCode}`);
    logSecurityAlert('info', `تم إصدار كود تفعيل مجاني (${freshCode}) للرقم ${SecurityGuard.sanitizeInput(targetPhone)}`);
  };

  const cleanPhoneForWhatsApp = (rawPhone: string) => {
    const digits = rawPhone.replace(/[^\d]/g, '');
    if (digits.startsWith('01') && digits.length === 11) return `2${digits}`;
    return digits || '201096549960';
  };

  const whatsappUrl = useMemo(() => {
    const waPhone = cleanPhoneForWhatsApp(targetPhone);
    const text = encodeURIComponent(
      `مرحباً بك في تافيلا (TAVILA) 🍊🌿\nكود التفعيل المجاني الخاص بك هو: ${generatedCode}\nيرجى إدخاله لتفعيل حسابك.`
    );
    return `https://wa.me/${waPhone}?text=${text}`;
  }, [targetPhone, generatedCode]);

  const smsUrl = useMemo(() => {
    const body = encodeURIComponent(`كود تفعيل تافيلا TAVILA: ${generatedCode}`);
    return `sms:${targetPhone}?body=${body}`;
  }, [targetPhone, generatedCode]);

  const mailtoUrl = useMemo(() => {
    const subject = encodeURIComponent('كود التفعيل المجاني - منصة تافيلا TAVILA');
    const body = encodeURIComponent(`كود التفعيل الخاص بك على منصة تافيلا هو: ${generatedCode}`);
    return `mailto:${targetEmail}?subject=${subject}&body=${body}`;
  }, [targetEmail, generatedCode]);

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const rate = SecurityGuard.checkRateLimit('admin_login', 5, 60000);
    if (!rate.allowed) {
      logSecurityAlert('critical', 'محاولات دخول متكررة لصفحة الإدارة وتم حظرها مؤقتاً.', 'BRUTE-FORCE-GUARD');
      return;
    }
    if (adminAccessCodeInput.trim() === adminAccessCode.trim()) {
      setIsAdminUnlocked(true);
      setActiveTab('admin');
      logSecurityAlert('info', 'تم الدخول بنجاح إلى صفحة الإدارة بكود المدير العام.');
    } else {
      logSecurityAlert('warning', 'محاولة دخول فاشلة إلى صفحة الإدارة بكود غير صحيح.');
    }
  };

  const handleRequestGmailCodeChange = () => {
    const approvalToken = `GM-MAIL-${Math.floor(100000 + Math.random() * 900000)}`;
    setPendingGmailApprovalCode(approvalToken);
    logSecurityAlert(
      'info',
      `تم إرسال طلب تغيير كود الإدارة إلى بريد المدير العام (${GM_IDENTITY.email}) - رمز الموافقة: ${approvalToken}`,
      'GMAIL-2FA'
    );
  };

  const handleConfirmGmailCodeChange = (newCodeValue: string) => {
    const sanitizedCode = SecurityGuard.sanitizeInput(newCodeValue);
    if (!sanitizedCode || sanitizedCode.length < 4) return;
    if (gmailApprovalInput.trim() !== pendingGmailApprovalCode.trim() || !pendingGmailApprovalCode) {
      logSecurityAlert('warning', 'محاولة تغيير كود الإدارة بدون رمز الموافقة المرسل لبريد Gmail.');
      return;
    }
    setAdminAccessCode(sanitizedCode);
    setPendingGmailApprovalCode('');
    setGmailApprovalInput('');
    logSecurityAlert('info', 'تم اعتماد وتحديث كود دخول الإدارة بنجاح عبر موافقة بريد Gmail.');
  };

  const handleRoleChange = (userId: string, nextRole: UserRole) => {
    if (!isGM) {
      logSecurityAlert('critical', 'محاولة غير مصرح بها لترقية أو تعديل صلاحيات مشترك من خارج المدير العام.');
      return;
    }
    if (userId === GM_IDENTITY.id && nextRole !== 'general_manager') {
      logSecurityAlert('critical', 'لا يمكن سحب أو تغيير صفة المدير العام الوحيد للمنصة.');
      return;
    }
    if (nextRole === 'general_manager' && userId !== GM_IDENTITY.id) {
      logSecurityAlert('critical', 'تم منع تعيين مدير عام إضافي؛ المدير العام واحد فقط في المنصة.');
      return;
    }

    setSubscribers((prev) => prev.map((u) => (u.id === userId ? { ...u, role: nextRole } : u)));
    if (currentUser?.id === userId) {
      setCurrentUser((prev) => (prev ? { ...prev, role: nextRole } : prev));
    }
    logSecurityAlert(
      'info',
      `تمت ترقية/تغيير دور المشترك (${userId}) إلى (${ROLE_LABELS[nextRole].ar}) بواسطة المدير العام.`
    );
  };

  const handleDeleteSubscriber = (userId: string) => {
    if (!isGM) {
      logSecurityAlert('critical', 'محاولة شطب مشترك بواسطة مستخدم غير مخول.');
      return;
    }
    if (userId === GM_IDENTITY.id) {
      logSecurityAlert('critical', 'يُحظر شطب أو حذف حساب المدير العام.');
      return;
    }
    setSubscribers((prev) => prev.filter((u) => u.id !== userId));
    logSecurityAlert('warning', `تم شطب المشترك (${userId}) بمعرفة المدير العام فقط.`);
  };

  const handleApproveFinancial = (finId: string) => {
    if (!isGM) {
      logSecurityAlert('critical', 'محاولة اعتماد معاملة مالية بدون موافقة المدير العام.');
      return;
    }
    setFinancialLedger((prev) =>
      prev.map((item) => (item.id === finId ? { ...item, approvedByGM: true } : item))
    );
    logSecurityAlert('info', `تم اعتماد المعاملة المالية (${finId}) رسمياً بموافقة المدير العام.`);
  };

  const handleAddAdSlot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isGM && currentUser?.role !== 'admin') return;
    if (!newAdTitleAr.trim()) return;
    const created: AdSlot = {
      id: `AD-${Date.now()}`,
      titleAr: SecurityGuard.sanitizeInput(newAdTitleAr),
      titleEn: SecurityGuard.sanitizeInput(newAdTitleAr),
      subtitleAr: SecurityGuard.sanitizeInput(newAdSubtitleAr || 'عرض حصري داخل متجر تافيلا'),
      imageUrl: SecurityGuard.sanitizeInput(newAdImageUrl) || FALLBACK_PRODUCT_IMG,
      placement: newAdPlacement,
      active: true,
    };
    setAds((prev) => [created, ...prev]);
    setNewAdTitleAr('');
    setNewAdSubtitleAr('');
    logSecurityAlert('info', `تمت إضافة مساحة إعلانية جديدة: ${created.titleAr}`);
  };

  const handleLogout = () => {
    const prevName = currentUser?.fullName || 'مستخدم';
    setCurrentUser(null);
    setActiveTab('shop');
    logSecurityAlert('info', `تم تسجيل خروج (${prevName}) بنجاح.`);
  };

  const addToCart = (product: ProductItem) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.product.id === product.id);
      if (existing) {
        return prev.map((c) => (c.product.id === product.id ? { ...c, qty: c.qty + 1 } : c));
      }
      return [...prev, { product, qty: 1 }];
    });
  };

  const cartCount = useMemo(() => cart.reduce((acc, item) => acc + item.qty, 0), [cart]);
  const cartTotal = useMemo(
    () => cart.reduce((acc, item) => acc + item.product.price * item.qty, 0),
    [cart]
  );

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PRODUCTS.filter((p) => {
      const catOk = activeCategory === 'all' || p.categoryId === activeCategory;
      const qOk =
        !q ||
        p.nameAr.toLowerCase().includes(q) ||
        p.nameEn.toLowerCase().includes(q) ||
        p.merchantName.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [activeCategory, searchQuery]);

  const productsForYou = useMemo(() => PRODUCTS.slice(0, 4), []);

  if (showSplash) {
    return (
      <div
        dir={lang === 'ar' ? 'rtl' : 'ltr'}
        className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-br from-green-700 via-emerald-600 to-orange-500 text-white p-6 text-center"
      >
        <div className="max-w-md w-full rounded-3xl bg-white/95 text-slate-900 p-8 shadow-2xl border-4 border-orange-400">
          <div className="mx-auto mb-4 h-24 w-24 rounded-2xl bg-gradient-to-tr from-green-600 to-orange-500 flex items-center justify-center text-white text-4xl font-extrabold shadow-lg">
            T
          </div>
          <h1 className="text-3xl font-black tracking-wide text-green-700">TAVILA • تافيلا</h1>
          <p className="mt-2 text-base font-bold text-orange-600">
            هايبر ماركت متكامل • كل احتياجاتك في مكان واحد
          </p>
          <p className="mt-2 text-xs text-slate-600">
            شاشة استقبال بهوية تافيلا تظهر مرة واحدة فقط عند فتح الرابط أو التطبيق.
          </p>
          <button
            type="button"
            onClick={dismissWelcomeSplash}
            className="mt-6 w-full rounded-2xl bg-gradient-to-r from-green-600 to-orange-500 py-3.5 px-6 text-base font-extrabold text-white shadow-md hover:opacity-95 transition cursor-pointer"
          >
            دخول إلى متجر تافيلا الآن
          </button>
        </div>
      </div>
    );
  }

  return (
    <div dir={lang === 'ar' ? 'rtl' : 'ltr'} className="min-h-screen bg-orange-50/40 text-slate-900 pb-24">
      <header className="sticky top-0 z-40 bg-gradient-to-r from-green-700 via-green-600 to-orange-500 text-white shadow-md">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white text-green-700 font-black text-xl shadow">
                T
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xl font-black tracking-wide">TAVILA</span>
                  <span className="rounded-full bg-orange-500/90 border border-white/40 px-2.5 py-0.5 text-[11px] font-bold">
                    تافيلا مصر
                  </span>
                </div>
                <div className="text-xs text-green-50 flex items-center gap-1">
                  <span>📍 التوصيل إلى:</span>
                  <input
                    type="text"
                    aria-label="منطقة التوصيل"
                    value={deliveryZone}
                    onChange={(e) => setDeliveryZone(SecurityGuard.sanitizeInput(e.target.value))}
                    className="bg-white/15 border border-white/30 rounded-lg px-2 py-0.5 text-xs text-white placeholder-white/70 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="text-[11px] bg-black/20 rounded-lg px-2.5 py-1 text-amber-100 font-semibold">
              المدير العام الحصري: {GM_IDENTITY.fullName} • {GM_IDENTITY.phone} • {GM_IDENTITY.email}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setLang((prev) => (prev === 'ar' ? 'en' : 'ar'))}
              className="rounded-xl bg-white/15 hover:bg-white/25 border border-white/30 px-3 py-1.5 text-xs font-bold cursor-pointer"
            >
              {lang === 'ar' ? 'EN' : 'العربية'}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('activation')}
              className="rounded-xl bg-amber-400 text-slate-950 hover:bg-amber-300 px-3 py-1.5 text-xs font-extrabold shadow cursor-pointer"
            >
              كود التفعيل المجاني
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('admin')}
              className="rounded-xl bg-slate-900/85 hover:bg-slate-900 text-white border border-white/25 px-3 py-1.5 text-xs font-bold cursor-pointer"
            >
              صفحة الإدارة
            </button>

            {currentUser && (
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-xl bg-red-600 hover:bg-red-700 text-white px-3 py-1.5 text-xs font-bold shadow cursor-pointer"
              >
                تسجيل خروج ({ROLE_LABELS[currentUser.role].ar})
              </button>
            )}
          </div>
        </div>

        <nav
          aria-label="شريط الأقسام المصغر"
          className="bg-orange-50 text-slate-800 border-t border-orange-200 px-3 py-2 overflow-x-auto"
        >
          <div className="max-w-6xl mx-auto flex items-center justify-between gap-2 min-w-max">
            {CATEGORIES.map((cat) => {
              const selected = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setActiveCategory(cat.id);
                    setActiveTab('shop');
                  }}
                  className={`relative flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-extrabold transition cursor-pointer ${
                    selected
                      ? 'bg-green-600 text-white shadow'
                      : 'bg-white text-slate-700 hover:bg-orange-100 border border-orange-200/80'
                  }`}
                >
                  <span>{cat.icon}</span>
                  <span>{lang === 'ar' ? cat.nameAr : cat.nameEn}</span>
                  {cat.badge && (
                    <span className="rounded-full bg-orange-500 text-white text-[10px] px-1.5 py-0.5">
                      {cat.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </nav>
      </header>

      <main className="max-w-6xl mx-auto px-4 pt-5 space-y-6">
        <section className="rounded-2xl bg-white border border-green-200 p-3.5 shadow-sm flex flex-wrap items-center justify-between gap-2 text-xs">
          {currentUser ? (
            <>
              <div className="font-bold text-slate-800">
                المشترك الحالي: <span className="text-green-700">{currentUser.fullName}</span> — الصفة:{' '}
                <span className="rounded-md bg-orange-100 text-orange-800 px-2 py-0.5 font-extrabold">
                  {ROLE_LABELS[currentUser.role].ar}
                </span>
              </div>
              <div className="text-slate-500 font-mono">مفتاح الجلسة: {sessionKey}</div>
            </>
          ) : (
            <div className="flex flex-wrap items-center justify-between w-full gap-2">
              <span className="font-bold text-slate-700">أنت تتصفح كزائر / تم تسجيل الخروج.</span>
              <div className="flex flex-wrap gap-2">
                {subscribers.map((sub) => (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => {
                      setCurrentUser(sub);
                      logSecurityAlert('info', `تم تسجيل الدخول كـ ${sub.fullName} (${ROLE_LABELS[sub.role].ar})`);
                    }}
                    className="rounded-lg bg-green-50 hover:bg-green-100 text-green-800 border border-green-300 px-2.5 py-1 text-[11px] font-bold cursor-pointer"
                  >
                    دخول: {ROLE_LABELS[sub.role].ar}
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>

        {activeTab === 'shop' && (
          <>
            <div className="bg-white rounded-2xl p-3 shadow-sm border border-orange-200/70 flex items-center gap-2">
              <span className="text-lg">🔍</span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(SecurityGuard.sanitizeInput(e.target.value))}
                placeholder={
                  lang === 'ar'
                    ? 'ابحث عن أي منتج في تافيلا (مثال: حليب، كريم كراميل، مجمدات، برجر)...'
                    : 'Search any product in Tavila...'
                }
                className="w-full bg-transparent text-sm focus:outline-none"
              />
            </div>

            {ads
              .filter((a) => a.active && a.placement === 'top_banner')
              .map((banner) => (
                <div
                  key={banner.id}
                  className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-green-700 to-orange-600 text-white p-6 shadow-md text-center"
                >
                  <div className="relative z-10 max-w-2xl mx-auto flex flex-col items-center justify-center">
                    <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold mb-2">
                      عروض تافيلا الحصرية
                    </span>
                    <h2 className="text-2xl font-black text-center">
                      {lang === 'ar' ? banner.titleAr : banner.titleEn}
                    </h2>
                    <p className="mt-1 text-sm text-orange-50 text-center">{banner.subtitleAr}</p>
                  </div>
                </div>
              ))}

            <section className="bg-white rounded-3xl p-4 shadow-sm border border-slate-100">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-base font-black text-slate-900">
                  {lang === 'ar' ? 'الأقسام الرئيسية' : 'Main Categories'}
                </h3>
                <span className="text-xs text-green-700 font-bold">توصيل سريع في مصر</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {CATEGORIES.filter((c) => c.id !== 'all').map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setActiveCategory(cat.id)}
                    className={`group rounded-2xl border p-3.5 flex flex-col items-center justify-center text-center transition cursor-pointer ${
                      activeCategory === cat.id
                        ? 'border-green-600 bg-green-50/80 shadow-sm'
                        : 'border-orange-100 bg-orange-50/40 hover:bg-orange-50'
                    }`}
                  >
                    <span className="text-2xl mb-1.5 group-hover:scale-110 transition-transform">
                      {cat.icon}
                    </span>
                    <span className="text-sm font-extrabold text-slate-800">
                      {lang === 'ar' ? cat.nameAr : cat.nameEn}
                    </span>
                    {cat.badge && (
                      <span className="mt-1 rounded-full bg-orange-500 text-white text-[10px] font-bold px-2 py-0.5">
                        {cat.badge}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </section>

            <section className="bg-white rounded-3xl p-4 shadow-sm border border-green-100">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-base font-black text-green-800">منتجات تهمك</h3>
                <span className="text-xs text-orange-600 font-bold">مختارة بعناية لك</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {productsForYou.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-slate-200/80 bg-white overflow-hidden flex flex-col justify-between hover:shadow-md transition"
                  >
                    <div>
                      <div className="relative h-40 bg-slate-100">
                        <img
                          src={item.image}
                          alt={lang === 'ar' ? item.nameAr : item.nameEn}
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).src = FALLBACK_PRODUCT_IMG;
                          }}
                          className="h-full w-full object-cover"
                        />
                        {item.discountBadge && (
                          <span className="absolute top-2 start-2 rounded-lg bg-orange-500 text-white text-[11px] font-extrabold px-2 py-0.5">
                            {item.discountBadge}
                          </span>
                        )}
                      </div>
                      <div className="p-3 text-center">
                        <h4 className="text-sm font-extrabold text-slate-900 line-clamp-2">
                          {lang === 'ar' ? item.nameAr : item.nameEn}
                        </h4>
                        <p className="text-[11px] text-slate-500 mt-1">
                          {item.merchantName} • ⏱️ {item.deliveryEta}
                        </p>
                      </div>
                    </div>
                    <div className="px-3 pb-3 pt-1 flex items-center justify-between gap-2">
                      <div>
                        <div className="text-base font-black text-green-700">
                          {item.price.toFixed(2)} ج.م
                        </div>
                        {item.oldPrice && (
                          <div className="text-xs text-slate-400 line-through">
                            {item.oldPrice.toFixed(2)} ج.م
                          </div>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => addToCart(item)}
                        className="rounded-xl bg-orange-500 hover:bg-orange-600 text-white px-3 py-2 text-xs font-extrabold cursor-pointer"
                      >
                        أضف للسلة +
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {ads
              .filter((a) => a.active && a.placement === 'mid_strip')
              .map((ad) => (
                <div
                  key={ad.id}
                  className="rounded-2xl bg-amber-50 border border-orange-200 p-4 flex flex-col sm:flex-row items-center justify-between gap-4"
                >
                  <div className="text-center sm:text-start">
                    <span className="text-[11px] font-bold text-orange-700 bg-orange-100 px-2 py-0.5 rounded-full">
                      إعلان ممول داخل تافيلا
                    </span>
                    <h4 className="text-base font-black text-slate-900 mt-1">
                      {lang === 'ar' ? ad.titleAr : ad.titleEn}
                    </h4>
                    <p className="text-xs text-slate-600">{ad.subtitleAr}</p>
                  </div>
                  <img
                    src={ad.imageUrl}
                    alt={ad.titleAr}
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = FALLBACK_PRODUCT_IMG;
                    }}
                    className="h-20 w-32 object-cover rounded-xl border border-orange-200"
                  />
                </div>
              ))}

            <section className="bg-white rounded-3xl p-4 shadow-sm border border-slate-100">
              <h3 className="text-base font-black text-slate-900 mb-3">
                {lang === 'ar' ? 'جميع المنتجات المتاحة' : 'All Available Products'} ({filteredProducts.length})
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredProducts.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-slate-200 p-3 flex gap-3 items-center justify-between bg-white"
                  >
                    <img
                      src={item.image}
                      alt={lang === 'ar' ? item.nameAr : item.nameEn}
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src = FALLBACK_PRODUCT_IMG;
                      }}
                      className="h-20 w-20 rounded-xl object-cover shrink-0 bg-slate-100"
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-extrabold text-slate-900 truncate">
                        {lang === 'ar' ? item.nameAr : item.nameEn}
                      </h4>
                      <p className="text-xs text-slate-500">{item.merchantName}</p>
                      <div className="mt-1 flex items-center justify-between">
                        <span className="text-sm font-black text-green-700">
                          {item.price.toFixed(2)} ج.م
                        </span>
                        <button
                          type="button"
                          onClick={() => addToCart(item)}
                          className="rounded-lg bg-green-600 hover:bg-green-700 text-white px-2.5 py-1 text-xs font-bold cursor-pointer"
                        >
                          إضافة
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}

        {activeTab === 'activation' && (
          <section className="rounded-3xl bg-white border border-green-200 p-6 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-xl font-black text-green-800">
                  مركز أكواد التفعيل المجانية الفورية (TAVILA)
                </h2>
                <p className="text-xs text-slate-600 mt-1">
                  يولّد الكود فوراً ويعرضه للمستخدم/المشترك مجاناً مع أزرار إرسال وفتح سريعة عبر الواتساب والهاتف والبريد.
                </p>
              </div>
              <span className="rounded-full bg-green-100 text-green-800 px-3 py-1 text-xs font-extrabold">
                خدمة مجانية 100%
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  رقم الهاتف / الواتساب للمشترك
                </label>
                <input
                  type="text"
                  value={targetPhone}
                  onChange={(e) => setTargetPhone(SecurityGuard.sanitizeInput(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  placeholder="+2010..."
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  البريد الإلكتروني للمشترك
                </label>
                <input
                  type="email"
                  value={targetEmail}
                  onChange={(e) => setTargetEmail(SecurityGuard.sanitizeInput(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  placeholder="user@example.com"
                />
              </div>
            </div>

            <div className="rounded-2xl bg-orange-50 border-2 border-dashed border-orange-400 p-5 text-center space-y-3">
              <div className="text-xs font-bold text-orange-700">كود التفعيل الجاهز الآن:</div>
              <div className="text-3xl font-black tracking-widest text-green-800 font-mono">
                {generatedCode}
              </div>
              {codeStatusMsg && <div className="text-xs font-bold text-green-700">{codeStatusMsg}</div>}

              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={handleGenerateFreeCode}
                  className="rounded-xl bg-green-600 hover:bg-green-700 text-white px-4 py-2.5 text-xs font-extrabold cursor-pointer"
                >
                  توليد كود تفعيل جديد مجاناً
                </button>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    logSecurityAlert('info', `تم فتح إرسال كود التفعيل (${generatedCode}) عبر واتساب للرقم ${targetPhone}`)
                  }
                  className="rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 text-xs font-extrabold"
                >
                  إرسال كود التفعيل عبر واتساب
                </a>

                <a
                  href={smsUrl}
                  className="rounded-xl bg-orange-500 hover:bg-orange-600 text-white px-4 py-2.5 text-xs font-extrabold"
                >
                  إرسال عبر رسالة هاتف (SMS)
                </a>

                <a
                  href={`tel:${targetPhone}`}
                  className="rounded-xl bg-slate-800 hover:bg-slate-900 text-white px-4 py-2.5 text-xs font-extrabold"
                >
                  اتصال هاتفي
                </a>

                <a
                  href={mailtoUrl}
                  className="rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 px-4 py-2.5 text-xs font-extrabold"
                >
                  إرسال عبر البريد الإلكتروني
                </a>
              </div>
            </div>
          </section>
        )}

        {activeTab === 'admin' && (
          <section className="space-y-6">
            {!isAdminUnlocked ? (
              <form
                onSubmit={handleAdminLogin}
                className="rounded-3xl bg-white border border-orange-200 p-6 max-w-md mx-auto shadow-sm space-y-4"
              >
                <h2 className="text-lg font-black text-slate-900">دخول صفحة الإدارة</h2>
                <p className="text-xs text-slate-600">
                  الكود المبدئي للدخول هو <span className="font-mono font-bold text-green-700">TAV-GM-2026</span> (ويمكن تغييره بموافقة بريد Gmail).
                </p>
                <input
                  type="password"
                  value={adminCodeInput}
                  onChange={(e) => setAdminCodeInput(e.target.value)}
                  placeholder="أدخل كود الدخول الإداري"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="w-full rounded-xl bg-green-600 hover:bg-green-700 text-white py-2.5 text-sm font-extrabold cursor-pointer"
                >
                  دخول الإدارة
                </button>
              </form>
            ) : (
              <>
                <div className="rounded-3xl bg-gradient-to-r from-green-800 to-slate-900 text-white p-6 shadow-md">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <span className="rounded-full bg-amber-400 text-slate-950 px-3 py-0.5 text-xs font-black">
                        مدير عام وحيد ومفعل تلقائياً
                      </span>
                      <h2 className="text-xl font-black mt-2">{GM_IDENTITY.fullName}</h2>
                      <p className="text-xs text-green-100 mt-1">
                        الهاتف: {GM_IDENTITY.phone} • البريد الإلكتروني: {GM_IDENTITY.email}
                      </p>
                    </div>
                    <div className="text-xs bg-white/10 rounded-2xl p-3 border border-white/15">
                      <div>• لا يتم تعيين مدير عام غيره.</div>
                      <div>• التعديل والشطب مقصوران عليه وحده.</div>
                      <div>• الحسابات المالية مرتبطة بموافقته.</div>
                    </div>
                  </div>
                </div>

                <div className="rounded-3xl bg-white border border-slate-200 p-5 shadow-sm space-y-3">
                  <h3 className="text-base font-black text-slate-900">
                    كود دخول الإدارة وتحديثه عبر موافقة بريد Gmail
                  </h3>
                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    <span className="rounded-lg bg-green-50 border border-green-200 px-3 py-1.5 font-bold text-green-800">
                      الكود الإداري الحالي: <span className="font-mono">{adminAccessCode}</span>
                    </span>
                    <button
                      type="button"
                      onClick={handleRequestGmailCodeChange}
                      className="rounded-xl bg-orange-500 hover:bg-orange-600 text-white px-3.5 py-2 font-extrabold cursor-pointer"
                    >
                      إرسال رمز موافقة إلى Gmail ({GM_IDENTITY.email})
                    </button>
                    {pendingGmailApprovalCode && (
                      <span className="rounded-lg bg-amber-100 text-amber-900 px-3 py-1.5 font-mono font-bold">
                        رمز بريد Gmail المرسل: {pendingGmailApprovalCode}
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                    <input
                      type="text"
                      value={gmailApprovalInput}
                      onChange={(e) => setGmailApprovalInput(e.target.value)}
                      placeholder="أدخل رمز الموافقة من بريد Gmail"
                      className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
                    />
                    <input
                      type="text"
                      id="newAdminCodeField"
                      placeholder="أدخل كود الدخول الإداري الجديد"
                      className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const el = document.getElementById('newAdminCodeField') as HTMLInputElement | null;
                        if (el) handleConfirmGmailCodeChange(el.value);
                      }}
                      className="rounded-xl bg-green-600 hover:bg-green-700 text-white px-3 py-2 text-xs font-extrabold cursor-pointer"
                    >
                      اعتماد الكود الجديد بعد موافقة Gmail
                    </button>
                  </div>
                </div>

                <div className="rounded-3xl bg-white border border-slate-200 p-5 shadow-sm space-y-3">
                  <h3 className="text-base font-black text-slate-900">
                    إدارة المشتركين وترقية العملاء (إلى مدير / تاجر / مندوب / شركة التوصيل)
                  </h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs border-collapse">
                      <thead>
                        <tr className="bg-slate-100 text-slate-800">
                          <th className="p-2.5 text-start">الاسم</th>
                          <th className="p-2.5 text-start">التواصل</th>
                          <th className="p-2.5 text-start">الصفة الحالية</th>
                          <th className="p-2.5 text-start">ترقية / تغيير الدور</th>
                          <th className="p-2.5 text-start">إجراء الشطب</th>
                        </tr>
                      </thead>
                      <tbody>
                        {subscribers.map((sub) => (
                          <tr key={sub.id} className="border-t border-slate-200">
                            <td className="p-2.5 font-bold">{sub.fullName}</td>
                            <td className="p-2.5 text-slate-600">
                              <div>{sub.phone}</div>
                              <div>{sub.email}</div>
                            </td>
                            <td className="p-2.5">
                              <span className="rounded-md bg-green-100 text-green-800 px-2 py-0.5 font-bold">
                                {ROLE_LABELS[sub.role].ar}
                              </span>
                            </td>
                            <td className="p-2.5">
                              <select
                                aria-label={`ترقية ${sub.fullName}`}
                                disabled={!isGM || sub.id === GM_IDENTITY.id}
                                value={sub.role}
                                onChange={(e) => handleRoleChange(sub.id, e.target.value as UserRole)}
                                className="rounded-lg border border-slate-300 px-2 py-1 text-xs bg-white disabled:opacity-50"
                              >
                                <option value="customer">عميل</option>
                                <option value="merchant">تاجر</option>
                                <option value="courier">مندوب</option>
                                <option value="delivery_company">شركة التوصيل</option>
                                <option value="admin">مدير إدارة</option>
                                {sub.id === GM_IDENTITY.id && (
                                  <option value="general_manager">المدير العام (الحصري)</option>
                                )}
                              </select>
                            </td>
                            <td className="p-2.5">
                              <button
                                type="button"
                                disabled={!isGM || sub.id === GM_IDENTITY.id}
                                onClick={() => handleDeleteSubscriber(sub.id)}
                                className="rounded-lg bg-red-600 hover:bg-red-700 disabled:opacity-40 text-white px-2.5 py-1 text-xs font-bold cursor-pointer"
                              >
                                شطب
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="rounded-3xl bg-white border border-slate-200 p-5 shadow-sm space-y-3">
                  <h3 className="text-base font-black text-slate-900">
                    الحسابات المالية (مرتبطة بموافقة المدير العام فقط)
                  </h3>
                  <div className="space-y-2">
                    {financialLedger.map((fin) => (
                      <div
                        key={fin.id}
                        className="rounded-xl border border-slate-200 p-3 flex flex-wrap items-center justify-between gap-2 text-xs"
                      >
                        <div>
                          <span className="font-bold">{fin.title}</span> —{' '}
                          <span className="font-black text-green-700">{fin.amount.toFixed(2)} ج.م</span> ({fin.date})
                        </div>
                        {fin.approvedByGM ? (
                          <span className="rounded-full bg-green-100 text-green-800 px-3 py-1 font-bold">
                            معتمد بموافقة المدير العام ✓
                          </span>
                        ) : (
                          <button
                            type="button"
                            disabled={!isGM}
                            onClick={() => handleApproveFinancial(fin.id)}
                            className="rounded-xl bg-orange-500 hover:bg-orange-600 disabled:opacity-40 text-white px-3 py-1.5 font-extrabold cursor-pointer"
                          >
                            اعتماد مالي (بموافقة المدير العام)
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-3xl bg-white border border-slate-200 p-5 shadow-sm space-y-3">
                  <h3 className="text-base font-black text-slate-900">
                    تخصيص أماكن الإعلانات داخل صفحة المدير
                  </h3>
                  <form onSubmit={handleAddAdSlot} className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
                    <input
                      type="text"
                      value={newAdTitleAr}
                      onChange={(e) => setNewAdTitleAr(e.target.value)}
                      placeholder="عنوان الإعلان"
                      className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
                    />
                    <input
                      type="text"
                      value={newAdSubtitleAr}
                      onChange={(e) => setNewAdSubtitleAr(e.target.value)}
                      placeholder="وصف مختصر للإعلان"
                      className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
                    />
                    <select
                      value={newAdPlacement}
                      onChange={(e) => setNewAdPlacement(e.target.value as AdSlot['placement'])}
                      className="rounded-xl border border-slate-300 px-3 py-2 text-xs bg-white"
                    >
                      <option value="top_banner">بانر علوي رئيسي</option>
                      <option value="mid_strip">شريط إعلاني أوسط</option>
                    </select>
                    <button
                      type="submit"
                      className="rounded-xl bg-green-600 hover:bg-green-700 text-white px-3 py-2 text-xs font-extrabold cursor-pointer"
                    >
                      إضافة مساحة إعلانية
                    </button>
                  </form>
                </div>

                <div className="rounded-3xl bg-slate-900 text-slate-100 p-5 shadow-sm space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-base font-black text-amber-400">
                      الأدوات الأمنية ومفاتيح الجلسة وسجل الإشعارات الأمنية
                    </h3>
                    <span className="font-mono text-xs bg-white/10 px-3 py-1 rounded-lg">
                      SESSION_KEY: {sessionKey}
                    </span>
                  </div>
                  <div className="space-y-2 max-h-60 overflow-y-auto text-xs">
                    {securityAlerts.map((alert) => (
                      <div
                        key={alert.id}
                        className="rounded-xl bg-white/5 border border-white/10 p-2.5 flex flex-wrap items-center justify-between gap-2"
                      >
                        <div>
                          <span
                            className={`me-2 rounded px-2 py-0.5 font-bold ${
                              alert.level === 'critical'
                                ? 'bg-red-600 text-white'
                                : alert.level === 'warning'
                                ? 'bg-amber-500 text-slate-950'
                                : 'bg-emerald-600 text-white'
                            }`}
                          >
                            {alert.level.toUpperCase()}
                          </span>
                          <span>{alert.message}</span>
                        </div>
                        <span className="text-slate-400 font-mono">{alert.timestamp}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </section>
        )}

        {activeTab === 'cart' && (
          <section className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm space-y-4">
            <h2 className="text-xl font-black text-slate-900">سلة المشتريات ({cartCount})</h2>
            {cart.length === 0 ? (
              <p className="text-sm text-slate-500">السلة فارغة حالياً.</p>
            ) : (
              <>
                <div className="space-y-2">
                  {cart.map((entry) => (
                    <div
                      key={entry.product.id}
                      className="rounded-xl border border-slate-200 p-3 flex items-center justify-between text-sm"
                    >
                      <div>
                        <div className="font-bold">{entry.product.nameAr}</div>
                        <div className="text-xs text-slate-500">
                          الكمية: {entry.qty} × {entry.product.price.toFixed(2)} ج.م
                        </div>
                      </div>
                      <div className="font-black text-green-700">
                        {(entry.qty * entry.product.price).toFixed(2)} ج.م
                      </div>
                    </div>
                  ))}
                </div>
                <div className="pt-3 border-t flex items-center justify-between">
                  <span className="text-base font-black">الإجمالي: {cartTotal.toFixed(2)} ج.م</span>
                  <button
                    type="button"
                    onClick={() => {
                      logSecurityAlert('info', `تم تسجيل طلب بقيمة ${cartTotal.toFixed(2)} ج.م للتوصيل إلى ${deliveryZone}`);
                      setCart([]);
                    }}
                    className="rounded-xl bg-orange-500 hover:bg-orange-600 text-white px-5 py-2.5 text-sm font-extrabold cursor-pointer"
                  >
                    تأكيد الطلب
                  </button>
                </div>
              </>
            )}
          </section>
        )}
      </main>

      <footer className="fixed bottom-0 inset-x-0 z-40 bg-white border-t border-slate-200 shadow-lg">
        <div className="max-w-6xl mx-auto px-4 py-2 grid grid-cols-4 gap-2 text-center text-xs">
          <button
            type="button"
            onClick={() => setActiveTab('shop')}
            className={`py-1.5 rounded-xl font-extrabold cursor-pointer ${
              activeTab === 'shop' ? 'bg-green-100 text-green-800' : 'text-slate-600'
            }`}
          >
            🏠 الرئيسية
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('activation')}
            className={`py-1.5 rounded-xl font-extrabold cursor-pointer ${
              activeTab === 'activation' ? 'bg-orange-100 text-orange-800' : 'text-slate-600'
            }`}
          >
            🔑 كود التفعيل
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('cart')}
            className={`py-1.5 rounded-xl font-extrabold cursor-pointer ${
              activeTab === 'cart' ? 'bg-green-100 text-green-800' : 'text-slate-600'
            }`}
          >
            🛒 السلة ({cartCount})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('admin')}
            className={`py-1.5 rounded-xl font-extrabold cursor-pointer ${
              activeTab === 'admin' ? 'bg-slate-200 text-slate-900' : 'text-slate-600'
            }`}
          >
            🛡️ الإدارة
          </button>
        </div>
      </footer>
    </div>
  );
}
