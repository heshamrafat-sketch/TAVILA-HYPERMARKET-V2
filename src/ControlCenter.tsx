import React, { useEffect, useMemo, useState } from "react";

export type UserRole = "GM" | "ADMIN" | "CALL_CENTER" | "MERCHANT" | "COURIER";

type TabKey = "operations" | "catalog" | "marketing" | "finance" | "admin";

interface RoleConfig {
  label: string;
  badgeStyle: string;
  allowedTabs: TabKey[];
  canManageUsersAndRoles: boolean;
  canViewFinance: boolean;
  canEditCatalog: boolean;
}

const ROLE_PERMISSIONS: Record<UserRole, RoleConfig> = {
  GM: {
    label: "المدير العام",
    badgeStyle: "bg-amber-100 text-amber-950 border-amber-300",
    allowedTabs: ["operations", "catalog", "marketing", "finance", "admin"],
    canManageUsersAndRoles: true,
    canViewFinance: true,
    canEditCatalog: true,
  },
  ADMIN: {
    label: "أدمن التشغيل",
    badgeStyle: "bg-emerald-100 text-emerald-950 border-emerald-300",
    allowedTabs: ["operations", "catalog", "marketing", "admin"],
    canManageUsersAndRoles: false,
    canViewFinance: false,
    canEditCatalog: true,
  },
  CALL_CENTER: {
    label: "الكول سنتر وخدمة العملاء",
    badgeStyle: "bg-sky-100 text-sky-950 border-sky-300",
    allowedTabs: ["operations"],
    canManageUsersAndRoles: false,
    canViewFinance: false,
    canEditCatalog: false,
  },
  MERCHANT: {
    label: "التاجر / الشريك",
    badgeStyle: "bg-orange-100 text-orange-950 border-orange-300",
    allowedTabs: ["operations", "catalog"],
    canManageUsersAndRoles: false,
    canViewFinance: false,
    canEditCatalog: true,
  },
  COURIER: {
    label: "المندوب / التوصيل",
    badgeStyle: "bg-stone-200 text-stone-900 border-stone-300",
    allowedTabs: ["operations"],
    canManageUsersAndRoles: false,
    canViewFinance: false,
    canEditCatalog: false,
  },
};

interface HomeSection {
  id: string;
  title: string;
  visible: boolean;
}

interface CategoryItem {
  id: string;
  name: string;
  subCount: number;
}

interface PromoBanner {
  id: string;
  badge: string;
  title: string;
  active: boolean;
}

interface OrderRecord {
  id: string;
  customer: string;
  area: string;
  merchant: string;
  courier: string;
  amount: number;
  status: "جديد" | "قيد التجهيز" | "في الطريق" | "تم التسليم" | "مرتجع";
}

interface PartnerAccount {
  id: string;
  name: string;
  kind: "تاجر" | "مندوب";
  zone: string;
  commissionOrFee: string;
  active: boolean;
}

interface AuditEntry {
  id: string;
  time: string;
  actor: string;
  role: UserRole;
  action: string;
}

const STORAGE_KEY = "tavila_unified_control_center_v1";

const INITIAL_SECTIONS: HomeSection[] = [
  { id: "sec-1", title: "بنر الهوية والشعار الرئيسي", visible: true },
  { id: "sec-2", title: "إعلان انضمام الشركاء", visible: true },
  { id: "sec-3", title: "شبكة الأقسام الرئيسية", visible: true },
  { id: "sec-4", title: "شريط المنتجات المميزة", visible: true },
  { id: "sec-5", title: "تصنيفات تهمك (الأعلى مبيعاً)", visible: true },
  { id: "sec-6", title: "بطاقة ترقبوا الافتتاح", visible: true },
];

const INITIAL_CATEGORIES: CategoryItem[] = [
  { id: "cat-1", name: "الماركت (ألبان وجبن وحلويات)", subCount: 9 },
  { id: "cat-2", name: "الأغذية", subCount: 1 },
  { id: "cat-3", name: "التسالي والمقرمشات والشيبس", subCount: 2 },
  { id: "cat-4", name: "المياه الغازية", subCount: 2 },
  { id: "cat-5", name: "المجمدات", subCount: 5 },
  { id: "cat-6", name: "البقالة والحبوب", subCount: 8 },
];

const INITIAL_PROMOS: PromoBanner[] = [
  { id: "prm-1", badge: "عرض خاص", title: "عرض خاص على سلة الماركت اليومية (وفر حتى 15%)", active: true },
  { id: "prm-2", badge: "أوكازيون", title: "أوكازيون الأزياء والإلكترونيات الموسمية (خصم حتى 30%)", active: true },
];

const INITIAL_ORDERS: OrderRecord[] = [
  { id: "ORD-101", customer: "أحمد محمود", area: "الضواحي", merchant: "سوق الضواحي", courier: "كريم سمير", amount: 640, status: "جديد" },
  { id: "ORD-102", customer: "مينا عادل", area: "بورفؤاد", merchant: "ماركت بورفؤاد", courier: "تامر حسن", amount: 920, status: "في الطريق" },
  { id: "ORD-103", customer: "منى السيد", area: "العرب", merchant: "سوق الضواحي", courier: "كريم سمير", amount: 410, status: "تم التسليم" },
  { id: "ORD-104", customer: "سارة إبراهيم", area: "المناخ", merchant: "ماركت بورفؤاد", courier: "غير معيّن", amount: 310, status: "مرتجع" },
];

const INITIAL_PARTNERS: PartnerAccount[] = [
  { id: "PRT-1", name: "سوق الضواحي", kind: "تاجر", zone: "الضواحي", commissionOrFee: "عمولة 8%", active: true },
  { id: "PRT-2", name: "ماركت بورفؤاد", kind: "تاجر", zone: "بورفؤاد", commissionOrFee: "عمولة 10%", active: true },
  { id: "PRT-3", name: "كريم سمير", kind: "مندوب", zone: "الضواحي / العرب", commissionOrFee: "توصيل 25 ج", active: true },
  { id: "PRT-4", name: "تامر حسن", kind: "مندوب", zone: "بورفؤاد", commissionOrFee: "توصيل 30 ج", active: true },
];

interface ControlCenterProps {
  currentUserName?: string;
  currentRole?: UserRole;
  onExit?: () => void;
}

export default function ControlCenter({
  currentUserName = "هشام رأفت",
  currentRole = "GM",
  onExit,
}: ControlCenterProps) {
  const roleCfg = ROLE_PERMISSIONS[currentRole];

  const [activeTab, setActiveTab] = useState<TabKey>(roleCfg.allowedTabs[0]);
  const [sections, setSections] = useState<HomeSection[]>(INITIAL_SECTIONS);
  const [categories, setCategories] = useState<CategoryItem[]>(INITIAL_CATEGORIES);
  const [promos, setPromos] = useState<PromoBanner[]>(INITIAL_PROMOS);
  const [orders, setOrders] = useState<OrderRecord[]>(INITIAL_ORDERS);
  const [partners, setPartners] = useState<PartnerAccount[]>(INITIAL_PARTNERS);
  const [auditLogs, setAuditLogs] = useState<AuditEntry[]>([
    {
      id: "LOG-1",
      time: "الآن",
      actor: currentUserName,
      role: currentRole,
      action: "تم فتح لوحة الإدارة والمتابعة",
    },
  ]);

  const [newSectionTitle, setNewSectionTitle] = useState("");
  const [newCategoryName, setNewCategoryName] = useState("");
  const [promoBadge, setPromoBadge] = useState("عرض خاص");
  const [promoTitle, setPromoTitle] = useState("");
  const [whatsappNumber, setWhatsappNumber] = useState("+201000000000");
  const [welcomeMsg, setWelcomeMsg] = useState(
    "مرحباً، أتواصل مع خدمة عملاء TAVILA وأحتاج إلى المساعدة."
  );
  const [showLivePreview, setShowLivePreview] = useState(false);
  const [savedNotice, setSavedNotice] = useState("");

  useEffect(() => {
    if (!roleCfg.allowedTabs.includes(activeTab)) {
      setActiveTab(roleCfg.allowedTabs[0]);
    }
  }, [currentRole, roleCfg.allowedTabs, activeTab]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed.sections) setSections(parsed.sections);
      if (parsed.categories) setCategories(parsed.categories);
      if (parsed.promos) setPromos(parsed.promos);
      if (parsed.orders) setOrders(parsed.orders);
      if (parsed.partners) setPartners(parsed.partners);
      if (parsed.whatsappNumber) setWhatsappNumber(parsed.whatsappNumber);
      if (parsed.welcomeMsg) setWelcomeMsg(parsed.welcomeMsg);
    } catch {
      // تجاهل أخطاء التخزين المحلي
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          sections,
          categories,
          promos,
          orders,
          partners,
          whatsappNumber,
          welcomeMsg,
        })
      );
    } catch {
      // تجاهل أخطاء التخزين المحلي
    }
  }, [sections, categories, promos, orders, partners, whatsappNumber, welcomeMsg]);

  const notify = (msg: string) => {
    setSavedNotice(msg);
    window.setTimeout(() => {
      setSavedNotice((prev) => (prev === msg ? "" : prev));
    }, 2600);
  };

  const pushLog = (action: string) => {
    const nowTime = new Date().toLocaleTimeString("ar-EG", {
      hour: "2-digit",
      minute: "2-digit",
    });
    setAuditLogs((prev) => [
      {
        id: `LOG-${Date.now()}`,
        time: nowTime,
        actor: currentUserName,
        role: currentRole,
        action,
      },
      ...prev.slice(0, 29),
    ]);
    notify(action);
  };

  const kpis = useMemo(() => {
    const totalSales = orders
      .filter((o) => o.status === "تم التسليم")
      .reduce((acc, o) => acc + o.amount, 0);
    const returnsCount = orders.filter((o) => o.status === "مرتجع").length;
    const deliveredCount = orders.filter((o) => o.status === "تم التسليم").length;
    const estimatedProfit = Math.round(totalSales * 0.18);
    const attentionOrders = orders.filter(
      (o) => o.status === "مرتجع" || o.courier === "غير معيّن"
    );
    return {
      ordersCount: orders.length,
      deliveredCount,
      returnsCount,
      totalSales,
      estimatedProfit,
      attentionOrders,
    };
  }, [orders]);

  const moveSection = (index: number, dir: -1 | 1) => {
    if (!roleCfg.canEditCatalog) return;
    const target = index + dir;
    if (target < 0 || target >= sections.length) return;
    const copy = [...sections];
    const [item] = copy.splice(index, 1);
    copy.splice(target, 0, item);
    setSections(copy);
    pushLog(`ترحيل عنصر الواجهة: ${item.title}`);
  };

  const toggleSection = (id: string) => {
    if (!roleCfg.canEditCatalog) return;
    setSections((prev) =>
      prev.map((s) => {
        if (s.id !== id) return s;
        const nextVisible = !s.visible;
        pushLog(`${nextVisible ? "إظهار" : "إخفاء"} عنصر الواجهة: ${s.title}`);
        return { ...s, visible: nextVisible };
      })
    );
  };

  const deleteSection = (id: string) => {
    if (!roleCfg.canEditCatalog) return;
    const target = sections.find((s) => s.id === id);
    setSections((prev) => prev.filter((s) => s.id !== id));
    if (target) pushLog(`حذف عنصر الواجهة: ${target.title}`);
  };

  const addSection = () => {
    if (!roleCfg.canEditCatalog || !newSectionTitle.trim()) return;
    const title = newSectionTitle.trim();
    setSections((prev) => [
      ...prev,
      { id: `sec-${Date.now()}`, title, visible: true },
    ]);
    setNewSectionTitle("");
    pushLog(`إضافة عنصر جديد للواجهة: ${title}`);
  };

  const addCategory = () => {
    if (!roleCfg.canEditCatalog || !newCategoryName.trim()) return;
    const name = newCategoryName.trim();
    setCategories((prev) => [
      ...prev,
      { id: `cat-${Date.now()}`, name, subCount: 1 },
    ]);
    setNewCategoryName("");
    pushLog(`إضافة قسم رئيسي: ${name}`);
  };

  const addPromo = () => {
    if (!promoTitle.trim()) return;
    const title = promoTitle.trim();
    setPromos((prev) => [
      { id: `prm-${Date.now()}`, badge: promoBadge, title, active: true },
      ...prev,
    ]);
    setPromoTitle("");
    pushLog(`نشر إعلان/عرض: ${title}`);
  };

  const cycleOrderStatus = (orderId: string) => {
    const flow: OrderRecord["status"][] = [
      "جديد",
      "قيد التجهيز",
      "في الطريق",
      "تم التسليم",
      "مرتجع",
    ];
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== orderId) return o;
        if (currentRole === "COURIER") {
          const nextStatus: OrderRecord["status"] =
            o.status === "في الطريق" ? "تم التسليم" : "في الطريق";
          pushLog(`المندوب حدّث الطلب ${o.id} إلى: ${nextStatus}`);
          return { ...o, status: nextStatus };
        }
        const nextStatus = flow[(flow.indexOf(o.status) + 1) % flow.length];
        pushLog(`تحديث حالة الطلب ${o.id} إلى: ${nextStatus}`);
        return { ...o, status: nextStatus };
      })
    );
  };

  const togglePartnerActive = (partnerId: string) => {
    if (!roleCfg.canManageUsersAndRoles && currentRole !== "ADMIN") return;
    setPartners((prev) =>
      prev.map((p) => {
        if (p.id !== partnerId) return p;
        const nextActive = !p.active;
        pushLog(`${nextActive ? "تفعيل" : "إيقاف"} ${p.kind}: ${p.name}`);
        return { ...p, active: nextActive };
      })
    );
  };

  const statusBadgeClass = (status: OrderRecord["status"]) => {
    switch (status) {
      case "تم التسليم":
        return "bg-emerald-100 text-emerald-900 border border-emerald-200";
      case "في الطريق":
        return "bg-sky-100 text-sky-900 border border-sky-200";
      case "قيد التجهيز":
        return "bg-amber-100 text-amber-950 border border-amber-200";
      case "مرتجع":
        return "bg-red-100 text-red-900 border border-red-200";
      default:
        return "bg-stone-100 text-stone-800 border border-stone-200";
    }
  };

  const tabMeta: Record<TabKey, { label: string; hint: string }> = {
    operations: { label: "التشغيل والطلبات", hint: "الطلبات، المرتجعات، والتواصل" },
    catalog: { label: "الواجهة والأقسام", hint: "ترتيب العناصر والأقسام" },
    marketing: { label: "الإعلانات والعروض", hint: "البوسترات والحملات النشطة" },
    finance: { label: "الأرباح والحسابات", hint: "المبيعات وصافي الربح" },
    admin: { label: "الشركاء والصلاحيات", hint: "التجار، المناديب، وسجل الرقابة" },
  };

  return (
    <div dir="rtl" className="min-h-screen bg-stone-100 text-stone-900 p-3 sm:p-6">
      <div className="max-w-6xl mx-auto space-y-4">
        {/* ترويسة تنفيذية واضحة */}
        <header className="bg-gradient-to-l from-emerald-950 via-emerald-900 to-stone-900 text-white rounded-2xl p-4 sm:p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="bg-amber-400 text-stone-950 text-xs font-extrabold px-3 py-1 rounded-full whitespace-nowrap">
                  TAVILA V2
                </span>
                <span
                  className={`text-xs font-bold px-3 py-1 rounded-full border whitespace-nowrap ${roleCfg.badgeStyle}`}
                >
                  {roleCfg.label}
                </span>
              </div>
              <h1 className="text-lg sm:text-2xl font-extrabold pt-1">
                {currentUserName}
              </h1>
              <p className="text-xs text-emerald-100/85">
                {tabMeta[activeTab].hint}
              </p>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => setShowLivePreview((prev) => !prev)}
                className="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold bg-amber-400 hover:bg-amber-300 text-stone-950 whitespace-nowrap transition"
              >
                {showLivePreview ? "إغلاق المعاينة" : "شاشة معاينة للتعديل"}
              </button>
              {onExit && (
                <button
                  type="button"
                  onClick={onExit}
                  className="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold bg-white/10 hover:bg-white/20 text-white border border-white/20 whitespace-nowrap transition"
                >
                  خروج
                </button>
              )}
            </div>
          </div>
        </header>

        {/* إشعار فوري عند أي حفظ أو تعديل */}
        {savedNotice && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-between">
            <span>✓ {savedNotice}</span>
            <button
              type="button"
              onClick={() => setSavedNotice("")}
              className="text-xs text-emerald-700"
            >
              إغلاق
            </button>
          </div>
        )}

        {/* شاشة المعاينة الحية عند الطلب فقط */}
        {showLivePreview && (
          <section className="bg-white border-2 border-amber-300 rounded-2xl p-4 space-y-3 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-extrabold text-sm sm:text-base text-stone-900">
                معاينة ترتيب عناصر الواجهة الحية (الظاهرة للعملاء)
              </h2>
              <button
                type="button"
                onClick={() => setShowLivePreview(false)}
                className="text-xs font-bold px-2.5 py-1 rounded-lg bg-stone-100 text-stone-700 whitespace-nowrap"
              >
                إخفاء ×
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {sections
                .filter((s) => s.visible)
                .map((s, idx) => (
                  <span
                    key={s.id}
                    className="bg-emerald-50 border border-emerald-200 text-emerald-950 text-xs font-bold px-3 py-1.5 rounded-full whitespace-nowrap"
                  >
                    {idx + 1}. {s.title}
                  </span>
                ))}
            </div>
          </section>
        )}

        {/* مؤشرات الأداء العلوية */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="bg-white border border-stone-200 border-r-4 border-r-emerald-700 rounded-2xl p-4">
            <div className="text-xs font-semibold text-stone-500">إجمالي الطلبات</div>
            <div className="text-2xl font-extrabold mt-1 text-stone-900">{kpis.ordersCount}</div>
          </div>
          <div className="bg-white border border-stone-200 border-r-4 border-r-amber-500 rounded-2xl p-4">
            <div className="text-xs font-semibold text-stone-500">تم التسليم / المرتجع</div>
            <div className="text-2xl font-extrabold mt-1 text-stone-900">
              {kpis.deliveredCount} / {kpis.returnsCount}
            </div>
          </div>
          {roleCfg.canViewFinance && (
            <>
              <div className="bg-white border border-stone-200 border-r-4 border-r-sky-600 rounded-2xl p-4">
                <div className="text-xs font-semibold text-stone-500">المبيعات المحصلة</div>
                <div className="text-2xl font-extrabold mt-1 text-stone-900">
                  {kpis.totalSales} ج
                </div>
              </div>
              <div className="bg-white border border-stone-200 border-r-4 border-r-emerald-600 rounded-2xl p-4">
                <div className="text-xs font-semibold text-stone-500">صافي الربح التقديري</div>
                <div className="text-2xl font-extrabold mt-1 text-emerald-700">
                  {kpis.estimatedProfit} ج
                </div>
              </div>
            </>
          )}
        </section>

        {/* صندوق المتابعة العاجلة للمدير العام والأدمن */}
        {(currentRole === "GM" || currentRole === "ADMIN") && (
          <section className="bg-white border border-stone-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="text-xs font-extrabold text-amber-800">
                نقاط تحتاج متابعة فورية ({kpis.attentionOrders.length})
              </div>
              {kpis.attentionOrders.length > 0 ? (
                <div className="flex flex-wrap gap-2 pt-0.5">
                  {kpis.attentionOrders.map((item) => (
                    <span
                      key={item.id}
                      className="text-xs font-semibold bg-amber-50 border border-amber-200 text-amber-950 px-3 py-1 rounded-full whitespace-nowrap"
                    >
                      {item.id} — {item.customer} ({item.status} / {item.courier})
                    </span>
                  ))}
                </div>
              ) : (
                <div className="text-xs text-stone-500">كل الطلبات والمهام منتظمة حالياً.</div>
              )}
            </div>
          </section>
        )}

        {/* شريط التبويبات */}
        <nav className="bg-white border border-stone-200 rounded-2xl p-2 flex gap-2 overflow-x-auto">
          {roleCfg.allowedTabs.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold whitespace-nowrap transition ${
                activeTab === tab
                  ? "bg-emerald-800 text-white shadow-sm"
                  : "bg-stone-100 text-stone-700 hover:bg-stone-200"
              }`}
            >
              {tabMeta[tab].label}
            </button>
          ))}
        </nav>

        {/* 1. التشغيل والطلبات */}
        {activeTab === "operations" && (
          <section className="space-y-4">
            <div className="bg-white border border-stone-200 rounded-2xl p-4 sm:p-5 space-y-3">
              <h2 className="font-extrabold text-base sm:text-lg">
                متابعة الطلبات والمرتجعات والتوصيل
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-xs sm:text-sm text-right border-collapse min-w-[660px]">
                  <thead>
                    <tr className="bg-stone-50 text-stone-600 border-b border-stone-200">
                      <th className="p-3">الطلب</th>
                      <th className="p-3">العميل والمنطقة</th>
                      <th className="p-3">التاجر</th>
                      <th className="p-3">المندوب</th>
                      <th className="p-3">القيمة</th>
                      <th className="p-3">الحالة</th>
                      <th className="p-3">إجراء</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((o) => (
                      <tr key={o.id} className="border-b border-stone-100 hover:bg-stone-50/70">
                        <td className="p-3 font-extrabold whitespace-nowrap">{o.id}</td>
                        <td className="p-3">
                          <span className="font-semibold">{o.customer}</span> —{" "}
                          <span className="text-stone-500">{o.area}</span>
                        </td>
                        <td className="p-3">{o.merchant}</td>
                        <td className="p-3">{o.courier}</td>
                        <td className="p-3 font-bold whitespace-nowrap">{o.amount} ج</td>
                        <td className="p-3 whitespace-nowrap">
                          <span
                            className={`px-2.5 py-1 rounded-full text-xs font-bold ${statusBadgeClass(
                              o.status
                            )}`}
                          >
                            {o.status}
                          </span>
                        </td>
                        <td className="p-3">
                          <button
                            type="button"
                            onClick={() => cycleOrderStatus(o.id)}
                            className="px-3 py-1.5 rounded-xl border border-stone-300 bg-white hover:bg-stone-100 text-xs font-bold whitespace-nowrap transition"
                          >
                            تحديث الحالة
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {(currentRole === "GM" || currentRole === "ADMIN" || currentRole === "CALL_CENTER") && (
              <div className="bg-white border border-stone-200 rounded-2xl p-4 sm:p-5 space-y-3">
                <h3 className="font-extrabold text-sm sm:text-base">
                  إعدادات التواصل وخدمة العملاء
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-stone-600 mb-1">
                      رقم واتساب TAVILA
                    </label>
                    <input
                      type="text"
                      value={whatsappNumber}
                      onChange={(e) => setWhatsappNumber(e.target.value)}
                      className="w-full border border-stone-300 rounded-xl px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-stone-600 mb-1">
                      رسالة الترحيب التلقائية
                    </label>
                    <input
                      type="text"
                      value={welcomeMsg}
                      onChange={(e) => setWelcomeMsg(e.target.value)}
                      className="w-full border border-stone-300 rounded-xl px-3 py-2 text-sm"
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => pushLog("حفظ إعدادات التواصل وخدمة العملاء")}
                  className="bg-amber-600 hover:bg-amber-700 text-white px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition"
                >
                  حفظ إعدادات التواصل
                </button>
              </div>
            )}
          </section>
        )}

        {/* 2. الواجهة والأقسام */}
        {activeTab === "catalog" && roleCfg.canEditCatalog && (
          <section className="space-y-4">
            <div className="bg-white border border-stone-200 rounded-2xl p-4 sm:p-5 space-y-3">
              <h2 className="font-extrabold text-base sm:text-lg">
                إدارة قيم الواجهة وترتيب الظهور
              </h2>
              <div className="flex gap-2 flex-wrap">
                <input
                  type="text"
                  value={newSectionTitle}
                  onChange={(e) => setNewSectionTitle(e.target.value)}
                  placeholder="أضف عنصراً أو قسماً جديداً للواجهة..."
                  className="flex-1 min-w-[220px] border border-stone-300 rounded-xl px-3 py-2 text-sm"
                />
                <button
                  type="button"
                  onClick={addSection}
                  className="bg-amber-600 hover:bg-amber-700 text-white px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition"
                >
                  + إضافة
                </button>
              </div>

              <div className="space-y-2">
                {sections.map((sec, idx) => (
                  <div
                    key={sec.id}
                    className="border border-stone-200 rounded-xl p-3 flex items-center justify-between gap-2 flex-wrap bg-stone-50"
                  >
                    <div className="font-bold text-xs sm:text-sm">
                      <span className="text-emerald-800 ml-1.5">#{idx + 1}</span>
                      {sec.title}
                    </div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <button
                        type="button"
                        onClick={() => toggleSection(sec.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap ${
                          sec.visible
                            ? "bg-emerald-700 text-white"
                            : "bg-stone-300 text-stone-800"
                        }`}
                      >
                        {sec.visible ? "ظاهر" : "مخفي"}
                      </button>
                      <button
                        type="button"
                        onClick={() => moveSection(idx, -1)}
                        className="px-2.5 py-1.5 rounded-lg border border-stone-300 bg-white hover:bg-stone-100 text-xs font-bold whitespace-nowrap"
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        onClick={() => moveSection(idx, 1)}
                        className="px-2.5 py-1.5 rounded-lg border border-stone-300 bg-white hover:bg-stone-100 text-xs font-bold whitespace-nowrap"
                      >
                        ↓
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteSection(sec.id)}
                        className="px-3 py-1.5 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold whitespace-nowrap"
                      >
                        حذف
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white border border-stone-200 rounded-2xl p-4 sm:p-5 space-y-3">
              <h3 className="font-extrabold text-base">إدارة الأقسام الرئيسية والفرعية</h3>
              <div className="flex gap-2 flex-wrap">
                <input
                  type="text"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  placeholder="اسم القسم الرئيسي الجديد..."
                  className="flex-1 min-w-[220px] border border-stone-300 rounded-xl px-3 py-2 text-sm"
                />
                <button
                  type="button"
                  onClick={addCategory}
                  className="bg-amber-600 hover:bg-amber-700 text-white px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition"
                >
                  إنشاء القسم الرئيسي
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {categories.map((cat, idx) => (
                  <div
                    key={cat.id}
                    className="border border-stone-200 rounded-xl p-3 flex items-center justify-between gap-2 bg-stone-50/60"
                  >
                    <span className="text-xs sm:text-sm font-bold">
                      #{idx + 1} {cat.name}{" "}
                      <span className="text-stone-500 font-normal">({cat.subCount} فرعي)</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setCategories((prev) => prev.filter((c) => c.id !== cat.id));
                        pushLog(`حذف القسم: ${cat.name}`);
                      }}
                      className="px-3 py-1 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold whitespace-nowrap"
                    >
                      حذف
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* 3. الإعلانات والعروض */}
        {activeTab === "marketing" && (
          <section className="bg-white border border-stone-200 rounded-2xl p-4 sm:p-5 space-y-4">
            <h2 className="font-extrabold text-base sm:text-lg">
              استوديو الإعلانات والبوسترات والعروض
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <select
                value={promoBadge}
                onChange={(e) => setPromoBadge(e.target.value)}
                className="border border-stone-300 rounded-xl px-3 py-2 text-sm bg-white"
              >
                <option value="عرض خاص">عرض خاص</option>
                <option value="أوكازيون">أوكازيون</option>
                <option value="شراكة جديدة">شراكة جديدة</option>
              </select>
              <input
                type="text"
                value={promoTitle}
                onChange={(e) => setPromoTitle(e.target.value)}
                placeholder="عنوان الإعلان أو العرض..."
                className="sm:col-span-2 border border-stone-300 rounded-xl px-3 py-2 text-sm"
              />
            </div>
            <button
              type="button"
              onClick={addPromo}
              className="bg-amber-600 hover:bg-amber-700 text-white px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition"
            >
              نشر الإعلان / العرض في الواجهة
            </button>

            <div className="space-y-2">
              {promos.map((p) => (
                <div
                  key={p.id}
                  className="border border-stone-200 rounded-xl p-3 flex items-center justify-between gap-2 flex-wrap bg-stone-50/60"
                >
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="bg-amber-100 text-amber-950 text-xs font-extrabold px-2.5 py-1 rounded-full whitespace-nowrap">
                      {p.badge}
                    </span>
                    <span className="text-xs sm:text-sm font-bold">{p.title}</span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setPromos((prev) =>
                          prev.map((item) =>
                            item.id === p.id ? { ...item, active: !item.active } : item
                          )
                        )
                      }
                      className={`px-3 py-1 rounded-lg text-xs font-bold whitespace-nowrap ${
                        p.active
                          ? "bg-emerald-700 text-white"
                          : "bg-stone-300 text-stone-800"
                      }`}
                    >
                      {p.active ? "نشط" : "متوقف"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setPromos((prev) => prev.filter((item) => item.id !== p.id))}
                      className="px-3 py-1 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold whitespace-nowrap"
                    >
                      حذف
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 4. الأرباح والحسابات (للمدير العام فقط) */}
        {activeTab === "finance" && roleCfg.canViewFinance && (
          <section className="bg-white border border-stone-200 rounded-2xl p-4 sm:p-5 space-y-3">
            <h2 className="font-extrabold text-base sm:text-lg">الأرباح والخسائر وكشف الحساب</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
              <div className="border border-stone-200 rounded-xl p-4 bg-stone-50">
                <div className="text-xs text-stone-500">إجمالي الطلبات المكتملة</div>
                <div className="text-xl font-extrabold mt-1">{kpis.totalSales} ج</div>
              </div>
              <div className="border border-stone-200 rounded-xl p-4 bg-stone-50">
                <div className="text-xs text-stone-500">عدد المرتجعات</div>
                <div className="text-xl font-extrabold mt-1">{kpis.returnsCount} طلب</div>
              </div>
              <div className="border border-emerald-200 rounded-xl p-4 bg-emerald-50">
                <div className="text-xs text-emerald-800">صافي الأرباح التقديرية</div>
                <div className="text-xl font-extrabold mt-1 text-emerald-900">
                  {kpis.estimatedProfit} ج
                </div>
              </div>
            </div>
          </section>
        )}

        {/* 5. الشركاء والصلاحيات وسجل الرقابة */}
        {activeTab === "admin" && (
          <section className="space-y-4">
            <div className="bg-white border border-stone-200 rounded-2xl p-4 sm:p-5 space-y-3">
              <h2 className="font-extrabold text-base sm:text-lg">إدارة التجار والمناديب</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-xs sm:text-sm text-right border-collapse min-w-[580px]">
                  <thead>
                    <tr className="bg-stone-50 text-stone-600 border-b border-stone-200">
                      <th className="p-3">الاسم</th>
                      <th className="p-3">النوع</th>
                      <th className="p-3">المنطقة</th>
                      <th className="p-3">العمولة / التوصيل</th>
                      <th className="p-3">الحالة</th>
                      <th className="p-3">إجراء</th>
                    </tr>
                  </thead>
                  <tbody>
                    {partners.map((p) => (
                      <tr key={p.id} className="border-b border-stone-100">
                        <td className="p-3 font-bold">{p.name}</td>
                        <td className="p-3">{p.kind}</td>
                        <td className="p-3">{p.zone}</td>
                        <td className="p-3">{p.commissionOrFee}</td>
                        <td className="p-3">
                          <span
                            className={`px-2.5 py-1 rounded-full text-xs font-bold whitespace-nowrap ${
                              p.active
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-red-100 text-red-800"
                            }`}
                          >
                            {p.active ? "نشط" : "موقوف"}
                          </span>
                        </td>
                        <td className="p-3">
                          <button
                            type="button"
                            onClick={() => togglePartnerActive(p.id)}
                            className="px-3 py-1 rounded-lg border border-stone-300 bg-white hover:bg-stone-100 text-xs font-bold whitespace-nowrap"
                          >
                            {p.active ? "إيقاف" : "تفعيل"}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="bg-white border border-stone-200 rounded-2xl p-4 sm:p-5 space-y-2">
              <h3 className="font-extrabold text-sm sm:text-base">سجل الرقابة والتعديلات الأخيرة</h3>
              <div className="space-y-1.5 max-h-56 overflow-y-auto">
                {auditLogs.map((log) => (
                  <div
                    key={log.id}
                    className="text-xs border-b border-stone-100 pb-1.5 flex items-center justify-between gap-2"
                  >
                    <span>
                      <strong>{log.actor}</strong> ({ROLE_PERMISSIONS[log.role].label}):{" "}
                      {log.action}
                    </span>
                    <span className="text-stone-400 whitespace-nowrap">{log.time}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
