// أدوار الدخول السبعة في طفيلة. كل دور له باب دخول مستقل بمساره الخاص،
// ولا يظهر في واجهة المتجر ولا يعدّل صفحة الدخول الخاصة بالعملاء.

export type DoorRole =
  | "CUSTOMER"
  | "MERCHANT"
  | "PARTNER"
  | "COURIER"
  | "SERVICE"
  | "ADMIN"
  | "GM";

// دور جوه اللوحة مختلف عن دور البوابة: حساب الكول سنتر بيدخل من باب الأدمن،
// لكن جوه اللوحة بيشوف التشغيل والطلبات بس.
export type PanelRole = "CALL_CENTER";

export interface DoorDef {
  role: DoorRole;
  slug: string;
  label: string;
  title: string;
  subtitle: string;
  monogram: string;
  accent: string;
  accentSoft: string;
  summary: string;
}

export const DOORS: DoorDef[] = [
  {
    role: "CUSTOMER",
    slug: "customers",
    label: "العملاء",
    title: "بوابة العملاء",
    subtitle: "ادخل بحسابك لمتابعة طلباتك وعنوانك وسلة مشترياتك.",
    monogram: "ع",
    accent: "#14532d",
    accentSoft: "#dcfce7",
    summary: "المتجر، السلة، الطلبات، والحساب",
  },
  {
    role: "MERCHANT",
    slug: "merchants",
    label: "التجار",
    title: "بوابة التجار",
    subtitle: "طلبات متجرك وأسعار منتجاتك وعروضك في مكان واحد.",
    monogram: "ت",
    accent: "#ea580c",
    accentSoft: "#fff0e5",
    summary: "طلبات المتجر، المنتجات والأسعار، العروض، التسويات",
  },
  {
    role: "PARTNER",
    slug: "partners",
    label: "الشركاء",
    title: "بوابة الشركاء",
    subtitle: "عروض الشراكة والعمولة والمستحقات.",
    monogram: "ش",
    accent: "#14532d",
    accentSoft: "#dcfce7",
    summary: "عروض الشراكة، العمولة، المستحقات، الطلبات",
  },
  {
    role: "COURIER",
    slug: "couriers",
    label: "المناديب",
    title: "بوابة المناديب",
    subtitle: "الطلبات المتاحة وتوصيلاتك اليوم وأرباحك.",
    monogram: "ن",
    accent: "#f97316",
    accentSoft: "#fff0e5",
    summary: "الطلبات المتاحة، توصيلاتي، الأرباح",
  },
  {
    role: "SERVICE",
    slug: "services",
    label: "الخدمات",
    title: "بوابة الخدمات",
    subtitle: "طلبات الخدمة ومزودو الخدمات وأسعارها.",
    monogram: "خ",
    accent: "#14532d",
    accentSoft: "#dcfce7",
    summary: "طلبات الخدمات، المزودون، الأسعار",
  },
  {
    role: "ADMIN",
    slug: "admin",
    label: "الإدارة",
    title: "بوابة الإدارة",
    subtitle: "تشغيل المتجر والأقسام والمحتوى والمستخدمين.",
    monogram: "إ",
    accent: "#14532d",
    accentSoft: "#dcfce7",
    summary: "التشغيل، الواجهة، الإعلانات، المستخدمون",
  },
  {
    role: "GM",
    slug: "manager",
    label: "المدير",
    title: "بوابة المدير",
    subtitle: "كل الصلاحيات: التشغيل والحسابات والشركاء.",
    monogram: "م",
    accent: "#252525",
    accentSoft: "#fff0e5",
    summary: "كل الصفحات، الأرباح، الصلاحيات، سجل الرقابة",
  },
];

export const doorBySlug = (slug: string): DoorDef | undefined =>
  DOORS.find((door) => door.slug === slug);

export const doorByRole = (role: DoorRole): DoorDef => {
  const found = DOORS.find((door) => door.role === role);
  if (found) return found;
  return DOORS[DOORS.length - 1];
};

export const roleLabel = (role: DoorRole): string => doorByRole(role).label;
