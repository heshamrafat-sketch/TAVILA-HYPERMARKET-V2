// سجل الصفحات وصلاحيات الأدوار. كل صفحة تعرف الأدوار التي يحق لها فتحها،
// وهذا هو مصدر الحقيقة لكل من البوابة ومصفوفة الصلاحيات.
import type { DoorRole } from "./roles";
import type { PanelRole } from "./roles";
import { citySections } from "../city/cityData";
import type { AccountingScreen } from "../accounting/types";
import { DEMO_TODAY } from "../accounting/demoData";
import { buildCourierDay, buildMerchantPeriod, count, egp } from "../accounting/settlement";

export type PageSurface =
  | "storefront"
  | "panel"
  | "portal"
  | "pricing"
  | "commissions"
  | "commission_payments";
export type PanelTab =
  | "operations"
  | "catalog"
  | "sections"
  | "marketing"
  | "finance"
  | "admin"
  | "geo";

export interface PageTable {
  columns: string[];
  rows: string[][];
}

export interface PageDef {
  id: string;
  title: string;
  description: string;
  roles: DoorRole[];
  surface: PageSurface;
  storePath?: string;
  panelTab?: PanelTab;
  state: "ready" | "soon";
  table?: PageTable;
  matrix?: boolean;
  /** شاشة الحسابات التي تفتحها الصفحة بدل الجدول التوضيحي */
  accounting?: AccountingScreen;
}

const ALL_STAFF: DoorRole[] = ["GM", "ADMIN", "MERCHANT", "PARTNER", "COURIER", "SERVICE"];

export const PAGES: PageDef[] = [
  // ===== الإدارة: العمولات والتسعير =====
  {
    id: "admin-commissions",
    title: "العمولات والتسعير",
    description:
      "نسبة عمولة كل فئة، وسعر كل منتج وتفاصيله وصورته، ورسوم التوصيل — للمدير العام والإدارة فقط، وكل تعديل بيتسجل باسم صاحبه.",
    roles: ["GM", "ADMIN"],
    surface: "commissions",
    state: "ready",
  },

  // ===== الطرف: سداد العمولة =====
  {
    id: "partner-commission-payments",
    title: "سداد العمولة",
    description:
      "رصيد عمولتك، ووسائل الدفع المتاحة، ورفع إثبات التحويل أو الإيصال للمراجعة.",
    roles: ["MERCHANT", "COURIER"],
    surface: "commission_payments",
    state: "ready",
  },

  // ===== الإدارة: التسعير =====
  {
    id: "admin-pricing",
    title: "التسعير",
    description:
      "سعر سوق العبور وجملة بورسعيد والقطاعي لكل منتج، مع تكلفة الشراء والنقل والتكلفة الفعلية وسعر البيع والهامش.",
    roles: ["GM", "ADMIN"],
    surface: "pricing",
    state: "ready",
  },

  // ===== العملاء =====
  {
    id: "store-home",
    title: "الرئيسية",
    description: "واجهة المتجر كما هي، بدون أي تغيير.",
    roles: ["CUSTOMER"],
    surface: "storefront",
    storePath: "/",
    state: "ready",
  },
  {
    id: "store-products",
    title: "تصفح المنتجات",
    description: "الأقسام والبحث وعروض الشركاء داخل صفحة المنتج.",
    roles: ["CUSTOMER"],
    surface: "storefront",
    storePath: "/products",
    state: "ready",
  },
  {
    id: "store-checkout",
    title: "إتمام الطلب",
    description: "السلة وبيانات التوصيل وطريقة الدفع.",
    roles: ["CUSTOMER"],
    surface: "storefront",
    storePath: "/checkout",
    state: "ready",
  },
  {
    id: "customer-orders",
    title: "طلباتي",
    description: "طلباتك وحالة كل طلب من التجهيز حتى التسليم.",
    roles: ["CUSTOMER"],
    surface: "portal",
    state: "ready",
    table: {
      columns: ["رقم الطلب", "التاريخ", "الإجمالي", "الحالة"],
      rows: [
        ["TVL-704379", "اليوم ١٠:١٢ ص", "١٦٨٫٩٩ ج", "قيد التجهيز"],
        ["TVL-693210", "أمس ٧:٤٠ م", "٢٤٥٫٥٠ ج", "تم التسليم"],
        ["TVL-681144", "٨ ديسمبر", "٩٢٫٢٥ ج", "تم التسليم"],
      ],
    },
  },
  {
    id: "customer-account",
    title: "حسابي",
    description: "الاسم، رقم الموبايل، والعناوين المحفوظة.",
    roles: ["CUSTOMER"],
    surface: "storefront",
    storePath: "/",
    state: "ready",
  },

  // ===== التجار =====
  {
    id: "merchant-orders",
    title: "طلبات متجري",
    description: "الطلبات الواردة لمتجرك وتحديث حالتها.",
    roles: ["MERCHANT", "ADMIN", "GM"],
    surface: "panel",
    panelTab: "operations",
    state: "ready",
  },
  {
    id: "merchant-catalog",
    title: "منتجاتي والأسعار",
    description: "تعديل سعر المنتج وصورته وتوفره.",
    roles: ["MERCHANT", "ADMIN", "GM"],
    surface: "panel",
    panelTab: "catalog",
    state: "ready",
  },
  {
    id: "merchant-offers",
    title: "عروض متجري",
    description: "العروض التي يراها العميل داخل صفحة المنتج.",
    roles: ["MERCHANT", "PARTNER", "GM"],
    surface: "portal",
    state: "ready",
    table: {
      columns: ["العرض", "المنتج", "السعر", "الحالة"],
      rows: [
        ["خصم ١٠٪", "لبن جهينة ١ لتر", "٥٠٫٩٥ ج", "نشط"],
        ["٢ + ١", "جبنة فيتا دومتي ٥٠٠ جم", "٨٨٫٥٠ ج", "نشط"],
        ["سعر الجملة", "أرز الضحى ٥ كجم", "١٤٩٫٠٠ ج", "موقوف"],
      ],
    },
  },
  {
    id: "merchant-settlement",
    title: "التسويات والمدفوعات",
    description: "البضاعة المباعة والمدفوع والباقي لك، يوم بيوم.",
    roles: ["MERCHANT", "ADMIN", "GM"],
    surface: "portal",
    state: "ready",
    accounting: "merchant",
  },
  {
    id: "merchant-invoices",
    title: "فواتيري والمستحقات",
    description: "كل فاتورة باسم متجرك ومبلغها والمتبقي عليها.",
    roles: ["MERCHANT", "ADMIN", "GM"],
    surface: "portal",
    state: "ready",
    accounting: "invoices",
  },

  // ===== الشركاء =====
  {
    id: "partner-offers",
    title: "عروض الشراكة",
    description: "العروض التي تعرضها على منتجات محددة.",
    roles: ["PARTNER", "MERCHANT", "GM"],
    surface: "portal",
    state: "ready",
    table: {
      columns: ["المنتج", "نوع العرض", "نسبة مستحقك", "الحالة"],
      rows: [
        ["مياه غازية ١٫٥ لتر", "عرض شريك", "٦٪", "نشط"],
        ["شيبسي عائلي", "حملة أسبوعية", "٨٪", "نشط"],
        ["مجمدات مشكلة", "تخفيض موسمي", "٤٪", "منتهي"],
      ],
    },
  },
  {
    id: "partner-commission",
    title: "مستحقات الشريك",
    description: "مستحقاتك من عروض الشراكة، شهر بشهر.",
    roles: ["PARTNER", "GM"],
    surface: "portal",
    state: "ready",
    table: {
      columns: ["الشهر", "قيمة المبيعات", "مستحقك", "الحالة"],
      rows: [
        ["ديسمبر", "٩٨٢٠٠ ج", "٥٨٩٢ ج", "٤١٢٠ ج متبقي"],
        ["نوفمبر", "١٤٥٦٠٠ ج", "٨٧٣٦ ج", "تم التحويل"],
      ],
    },
  },
  {
    id: "partner-orders",
    title: "الطلبات عبر الشراكة",
    description: "الطلبات التي مرّت بعروض الشراكة.",
    roles: ["PARTNER", "GM"],
    surface: "panel",
    panelTab: "operations",
    state: "ready",
  },

  // ===== المناديب =====
  {
    id: "courier-available",
    title: "الطلبات المتاحة",
    description: "طلبات جاهزة للاستلام في منطقتك.",
    roles: ["COURIER", "GM"],
    surface: "portal",
    state: "ready",
    table: {
      columns: ["الطلب", "المنطقة", "المسافة", "قيمة التوصيل"],
      rows: [
        ["ORD-105", "الضواحي", "٢٫٤ كم", "٢٥ ج"],
        ["ORD-106", "العرب", "٣٫١ كم", "٣٠ ج"],
        ["ORD-107", "بورفؤاد", "٤٫٨ كم", "٣٥ ج"],
      ],
    },
  },
  {
    id: "courier-mine",
    title: "توصيلاتي",
    description: "التوصيلات المسندة إليك وحالتها.",
    roles: ["COURIER", "GM"],
    surface: "portal",
    state: "ready",
    table: {
      columns: ["الطلب", "العميل", "الحالة", "الوقت"],
      rows: [
        ["ORD-102", "مينا عادل", "في الطريق", "١٠:٤٠ ص"],
        ["ORD-103", "منى السيد", "تم التسليم", "٩:١٥ ص"],
      ],
    },
  },
  {
    id: "courier-earnings",
    title: "تسوية اليوم",
    description: "توصيلاتك وكاش البضاعة الذي في يدك وأجرك والصافي عليه أو لك.",
    roles: ["COURIER", "ADMIN", "GM"],
    surface: "portal",
    state: "ready",
    accounting: "courier-daily",
  },
  {
    id: "courier-ops",
    title: "شاشة التشغيل",
    description: "لوحة التشغيل المشتركة لمتابعة الطلبات.",
    roles: ["COURIER", "GM"],
    surface: "panel",
    panelTab: "operations",
    state: "ready",
  },

  // ===== الخدمات =====
  {
    id: "service-requests",
    title: "طلبات الخدمات",
    description: "طلبات الخدمة الواردة: سباكة، كهرباء، تنظيف.",
    roles: ["SERVICE", "ADMIN", "GM"],
    surface: "portal",
    state: "ready",
  },
  {
    id: "service-providers",
    title: "مزودو الخدمات",
    description: "المزودون المعتمدون وتخصصاتهم.",
    roles: ["SERVICE", "ADMIN", "GM"],
    surface: "portal",
    state: "ready",
  },
  {
    id: "service-pricing",
    title: "أسعار الخدمات",
    description: "سعر كل خدمة قبل الطلب.",
    roles: ["SERVICE", "ADMIN", "GM"],
    surface: "portal",
    state: "ready",
  },

  // ===== الإدارة =====
  {
    id: "activity",
    title: "آخر الحركة",
    description: "رسايل واتساب وأوردرات وطلبات خدمة في تخطيط واحد، مع تشغيل الإشعارات.",
    roles: ["ADMIN", "GM", "CALL_CENTER"],
    surface: "portal",
    state: "ready",
  },
  {
    id: "whatsapp-settings",
    title: "إعدادات واتساب",
    description: "ربط رقم المتجر على Cloud API: بيانات الاتصال، اختبار الاتصال، والتمبليتس.",
    roles: ["ADMIN", "GM"],
    surface: "portal",
    state: "ready",
  },
  {
    id: "commission-settings",
    title: "العمولات",
    description: "عمولة التاجر والعميل والمندوب والشريك الفني والسائق، ومثال محسوب لكل واحد.",
    roles: ["ADMIN", "GM"],
    surface: "portal",
    state: "ready",
  },
  {
    id: "admin-ops",
    title: "التشغيل والطلبات",
    description: "الطلبات والمرتجعات والتواصل مع العميل.",
    roles: ["ADMIN", "GM"],
    surface: "panel",
    panelTab: "operations",
    state: "ready",
  },
  {
    id: "admin-catalog",
    title: "الواجهة",
    description: "ترتيب عناصر الواجهة والرئيسية. شجرة الأقسام في تبويب «الأقسام».",
    roles: ["ADMIN", "GM"],
    surface: "panel",
    panelTab: "catalog",
    state: "ready",
  },
  {
    id: "admin-marketing",
    title: "الإعلانات والعروض",
    description: "البوسترات والحملات النشطة.",
    roles: ["ADMIN", "GM"],
    surface: "panel",
    panelTab: "marketing",
    state: "ready",
  },
  {
    id: "admin-geo",
    title: "المدن والتوصيل",
    description: "المدن والمناطق ورسومها وشركات التوصيل ومناديبها.",
    roles: ["ADMIN", "GM"],
    surface: "panel",
    panelTab: "geo",
    state: "ready",
  },
  {
    id: "admin-devices",
    title: "الأجهزة والجلسات",
    description: "كل جهاز مسجّل لموظف، وكل جلسة مفتوحة، مع حذف الجهاز وإنهاء الجلسة.",
    roles: ["ADMIN", "GM"],
    surface: "portal",
    state: "ready",
  },
  {
    id: "admin-users",
    title: "المستخدمون والحسابات",
    description: "حسابات الطاقم وحالة تفعيلها.",
    roles: ["ADMIN", "GM"],
    surface: "portal",
    state: "ready",
    table: {
      columns: ["الاسم", "الدور", "الحالة"],
      rows: [
        ["هشام رأفت", "المدير", "نشط"],
        ["أدمن التشغيل", "الإدارة", "نشط"],
        ["سارة حسن", "الكول سنتر", "نشط"],
        ["ماركت بورفؤاد", "تاجر", "نشط"],
      ],
    },
  },

  // ===== المدير =====
  {
    id: "gm-finance",
    title: "الأرباح والحسابات",
    description: "المبيعات وصافي الربح والمرتجعات.",
    roles: ["GM"],
    surface: "panel",
    panelTab: "finance",
    state: "ready",
  },
  {
    id: "gm-partners",
    title: "الشركاء والصلاحيات",
    description: "إدارة التجار والمناديب وسجل الرقابة.",
    roles: ["GM"],
    surface: "panel",
    panelTab: "admin",
    state: "ready",
  },
  {
    id: "gm-matrix",
    title: "مصفوفة الصلاحيات",
    description: "كل صفحة والأدوار التي يحق لها فتحها.",
    roles: ["GM"],
    surface: "portal",
    state: "ready",
    matrix: true,
  },
  {
    id: "gm-audit",
    title: "سجل الرقابة",
    description: "من دخل ومن عدّل ومتى.",
    roles: ["GM"],
    surface: "portal",
    state: "ready",
    table: {
      columns: ["الوقت", "الحساب", "الدور", "الإجراء"],
      rows: [
        ["١٠:٤٨ ص", "هشام رأفت", "المدير", "دخول بوابة المدير"],
        ["١٠:٣٥ ص", "سوق الضواحي", "تاجر", "تعديل سعر منتج"],
        ["٩:٥٧ ص", "أدمن التشغيل", "الإدارة", "إضافة عرض"],
      ],
    },
  },
];

// شجرة الأقسام: مكان واحد لتعديل الأقسام، وبيقرأ منها كل السطحين.
PAGES.push({
  id: "panel-sections",
  title: "شجرة الأقسام",
  description: "إضافة الأقسام وترتيبها ونقلها وضبط أدوارها من مكان واحد.",
  roles: ["ADMIN", "GM"],
  surface: "panel",
  panelTab: "sections",
  state: "ready",
});
// شاشات الحسابات والتسويات: كل شاشة صفحتها المستقلة، والصلاحية من نفس سجل الصفحات.
PAGES.push(
  {
    id: "admin-cashbox",
    title: "الخزنة اليومية",
    description: "الرصيد الافتتاحي ودخل المناديب والمصروفات والإيداع والإقفال والفرق.",
    roles: ["ADMIN", "GM"],
    surface: "portal",
    state: "ready",
    accounting: "cashbox",
  },
  {
    id: "admin-delivery-companies",
    title: "حساب شركات التوصيل",
    description: "رحلات كل شركة وأجر الرحلة والمستحق والمدفوع والباقي.",
    roles: ["ADMIN", "GM"],
    surface: "portal",
    state: "ready",
    accounting: "companies",
  },
  {
    id: "gm-profit",
    title: "الأرباح والتقارير",
    description: "رسوم الخدمة والإعلانات والتكاليف والمصروفات وصافي اليوم والشهر.",
    roles: ["ADMIN", "GM"],
    surface: "portal",
    state: "ready",
    accounting: "profit",
  },
  {
    id: "admin-invoices",
    title: "الفواتير",
    description: "كل فاتورة وطرفها ومبلغها والمتبقي عليها.",
    roles: ["ADMIN", "GM"],
    surface: "portal",
    state: "ready",
    accounting: "invoices",
  }
);

// أقسام المدينة: كل قسم صفحة مستقلة للعميل، وقسم المهن مشترك مع بوابة الخدمات.
PAGES.push({
  id: "city-services",
  title: "خدمات المنزل والمهن",
  description: "سباك، نجار، كهربائي، فني دش، تكييف، نقاش، ألومنيوم، نقل عفش.",
  roles: ["CUSTOMER", "SERVICE"],
  surface: "storefront",
  storePath: "/city/services",
  state: "ready",
});

citySections().forEach((section) => {
  PAGES.push({
    id: `city-${section.slug}`,
    title: section.title,
    description: section.tagline,
    roles: section.roles,
    surface: "storefront",
    storePath: `/city/${section.slug}`,
    state: "ready",
  });
});

export const pagesForRole = (
  role: DoorRole,
  panelRole?: PanelRole
): PageDef[] => {
  const allowed = PAGES.filter((page) => page.roles.includes(role));
  // الكول سنتر بيدخل من باب الأدمن، لكنه بيشوف صفحة التشغيل والطلبات بس.
  if (panelRole === "CALL_CENTER") {
    return allowed.filter((page) => page.panelTab === "operations");
  }
  return allowed;
};

export const canOpenPage = (role: DoorRole, pageId: string): boolean => {
  const page = PAGES.find((item) => item.id === pageId);
  return Boolean(page && page.roles.includes(role));
};

export const roleNames = (roles: DoorRole[]): string => {
  const labels = roles.map((role) => {
    switch (role) {
      case "CUSTOMER":
        return "العملاء";
      case "MERCHANT":
        return "التجار";
      case "PARTNER":
        return "الشركاء";
      case "COURIER":
        return "المناديب";
      case "SERVICE":
        return "الخدمات";
      case "ADMIN":
        return "الإدارة";
      default:
        return "المدير";
    }
  });
  return labels.join(" · ");
};

export interface RoleKpi {
  label: string;
  value: string;
  hint: string;
}

// شرائط الأرقام في بوابة كل دور. أرقام التاجر والمندوب بتتحسب من نفس تسويته
// في وحدة الحسابات، عشان مايبقاش في شاشة بتقول رقم وشاشة بتقول غيره.
export const kpisForRole = (role: DoorRole, accountName?: string): RoleKpi[] => {
  switch (role) {
    case "CUSTOMER":
      return [
        { label: "طلبات جارية", value: "١", hint: "قيد التجهيز الآن" },
        { label: "طلبات مكتملة", value: "٢", hint: "آخر ٣٠ يوم" },
        { label: "نقاط الولاء", value: "١٤٠", hint: "تُستخدم على أي طلب" },
      ];
    case "MERCHANT": {
      const soldToday = accountName
        ? buildMerchantPeriod(accountName, DEMO_TODAY, DEMO_TODAY).goodsSold
        : 0;
      return [
        { label: "طلبات جديدة", value: "٢", hint: "بانتظار التأكيد" },
        { label: "منتجات بسعر معلّق", value: "٤", hint: "تحتاج تسعير" },
        soldToday > 0
          ? {
              label: "مبيعات اليوم",
              value: egp(soldToday),
              hint: "كلها لك، مفيش عمولة",
            }
          : {
              label: "مبيعات اليوم",
              value: "—",
              hint: "لسه مفيش طلبات مسلّمة النهاردة",
            },
      ];
    }
    case "PARTNER":
      return [
        { label: "عروض نشطة", value: "٢", hint: "داخل صفحة المنتج" },
        { label: "مستحقاتك هذا الشهر", value: "٥٨٩٢ ج", hint: "ديسمبر" },
        { label: "مستحق", value: "٤١٢٠ ج", hint: "تحويل يوم ١٥" },
      ];
    case "COURIER": {
      const day = accountName ? buildCourierDay(accountName, DEMO_TODAY) : null;
      return [
        { label: "متاح الآن", value: "٣", hint: "في منطقتك" },
        {
          label: "توصيلات اليوم",
          value: day ? count(day.deliveredCount) : "—",
          hint: day && day.returnedCount > 0
            ? `مرتجع: ${count(day.returnedCount)}`
            : "كلها مسلّمة",
        },
        {
          label: "أجر التوصيل اليوم",
          value: day ? egp(day.earning) : "—",
          hint: "رسم التوصيل كامل لك",
        },
        {
          label: "كاش في يدك",
          value: day ? egp(day.cashHanded) : "—",
          hint: "بضاعة وخدمة، تتسلّم في إقفال اليوم",
        },
      ];
    }
    case "SERVICE":
      return [
        { label: "طلبات جديدة", value: "١", hint: "سباكة — الضواحي" },
        { label: "قيد التنفيذ", value: "١", hint: "كهرباء — المناخ" },
        { label: "مزودون معتمدون", value: "٢", hint: "واحد قيد المراجعة" },
      ];
    case "ADMIN":
      return [
        { label: "طلبات اليوم", value: "١٨", hint: "٢ مرتجع" },
        { label: "أقسام ظاهرة", value: "٦", hint: "على الرئيسية" },
        { label: "حملات نشطة", value: "٢", hint: "بوسترات الرئيسية" },
      ];
    default:
      return [
        { label: "مبيعات اليوم", value: "٢٤٬٨٩٠ ج", hint: "قيمة البضاعة، بدون عمولة" },
        { label: "طلبات اليوم", value: "١٨", hint: "٢ مرتجع" },
        { label: "شركاء نشطون", value: "٤", hint: "تاجر ومناديب" },
        { label: "حسابات معلّقة", value: "١", hint: "بانتظار الاعتماد" },
      ];
  }
};

export const staffRoles = ALL_STAFF;
