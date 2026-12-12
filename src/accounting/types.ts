// وحدة الحسابات والتسويات — الأنواع.
// كل نوع هنا يقابل جدول Supabase واحدًا بنفس الاسم، حتى تنتقل الوحدة من
// البيانات التجريبية إلى قاعدة البيانات بدون تغيير في الشاشات.

export type OrderPayment = "cash_on_delivery" | "online_paid";
export type OrderState = "delivered" | "returned" | "on_the_way";

/** accounting_orders */
export interface AccountingOrder {
  id: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  customerName: string;
  area: string;
  merchantName: string;
  courierName: string;
  deliveryCompanyName: string;
  /** قيمة البضاعة التي يدفعها العميل للتاجر */
  goodsValue: number;
  /** رسم التوصيل الذي يدفعه العميل — وهو أجر المندوب نفسه */
  deliveryFee: number;
  /** رسم خدمة تافيلا المحفوظ على الطلب = ١٠ ج × عدد الأصناف اللي سعرها فوق ١٠٠ ج */
  serviceFee: number;
  /** عدد الأصناف اللي عليها رسوم خدمة — محفوظ على الطلب */
  serviceFeeItems: number;
  /** فئة المنتج وقت الطلب — العمولة بتتحدد بيها */
  category: string;
  /** نسبة العمولة المحفوظة على الطلب وقت إنشائه (كسر من ١) — تُقرأ ولا تُحسب هنا */
  commissionRate: number;
  /** عمولة المنصة المحفوظة على الطلب */
  platformCommission: number;
  /** صافي التاجر المحفوظ على الطلب = قيمة البضاعة − العمولة */
  merchantNet: number;
  payment: OrderPayment;
  state: OrderState;
}

/** courier_day_settlements — تُكتب عند إقفال اليوم */
export interface CourierDayClosure {
  id: string;
  courierName: string;
  date: string;
  deliveredCount: number;
  returnedCount: number;
  cashHanded: number;
  feeKept: number;
  feeOwed: number;
  net: number;
  countedCash: number;
  difference: number;
  closedBy: string;
  closedAt: string;
  note: string;
}

/** merchant_payments */
export interface MerchantPayment {
  id: string;
  merchantName: string;
  date: string;
  amount: number;
  method: "تحويل بنكي" | "انستاباي" | "كاش";
  reference: string;
}

/** delivery_companies */
export interface DeliveryCompanyRecord {
  name: string;
  /** أجر الرحلة الذي تدفعه تافيلا للشركة عن الرحلات المدفوعة أونلاين */
  feePerTrip: number;
  couriers: string[];
}

/** delivery_company_payments */
export interface CompanyPayment {
  id: string;
  companyName: string;
  date: string;
  amount: number;
  reference: string;
}

/** operating_expenses */
export interface OperatingExpense {
  id: string;
  date: string;
  title: string;
  category: string;
  amount: number;
  paidBy: string;
}

/** platform_daily_revenue — إيراد الإعلانات والعروض اليومي */
export interface DailyPlatformRevenue {
  date: string;
  adRevenue: number;
}

/** accounting_invoices */
export interface AccountingInvoice {
  id: string;
  number: string;
  party: string;
  partyKind: "تاجر" | "مندوب" | "شركة توصيل" | "مصروف";
  title: string;
  amount: number;
  paid: number;
  date: string;
  dueDate: string;
  status: "مدفوعة" | "غير مدفوعة" | "مدفوعة جزئيًا";
}

/** نتيجة تسوية يوم مندوب */
export interface CourierDayLine {
  order: AccountingOrder;
  /** كاش البضاعة + رسم الخدمة الذي يحصّله المندوب ويسلّمه لتافيلا */
  cashHanded: number;
  /** رسم التوصيل الذي يحتفظ به من الكاش — هذا أجره */
  feeKept: number;
  /** رسم التوصيل المستحق له على تافيلا لأن العميل دفع أونلاين */
  feeOwed: number;
}

export interface CourierDay {
  courierName: string;
  date: string;
  lines: CourierDayLine[];
  deliveredCount: number;
  returnedCount: number;
  goodsCash: number;
  serviceFees: number;
  /** عدد الأصناف اللي عليها رسوم خدمة في اليوم */
  serviceFeeItems: number;
  cashHanded: number;
  feeKept: number;
  feeOwed: number;
  earning: number;
  /** صافي: موجب = على المندوب، سالب = له على تافيلا */
  net: number;
}

export interface MerchantDayRow {
  date: string;
  orders: number;
  goods: number;
  /** عمولة المنصة على بضاعة اليوم — مجموع المحفوظ على الطلبات */
  commission: number;
  paid: number;
}

export interface MerchantPeriod {
  merchantName: string;
  from: string;
  to: string;
  orders: number;
  deliveredCount: number;
  returnedCount: number;
  goodsSold: number;
  returnedValue: number;
  /** مجموع عمولة المنصة المحفوظة على الطلبات المسلّمة */
  commission: number;
  /** صافي مستحق التاجر = البضاعة − العمولة */
  owed: number;
  paid: number;
  outstanding: number;
  days: MerchantDayRow[];
}

export interface CashBoxMove {
  id: string;
  label: string;
  direction: "in" | "out";
  amount: number;
  note: string;
}

export interface CashBoxDay {
  date: string;
  opening: number;
  cashFromCouriers: number;
  paidToMerchants: number;
  paidToCouriers: number;
  expenses: number;
  deposits: number;
  expectedClosing: number;
  countedClosing: number;
  difference: number;
  moves: CashBoxMove[];
}

export interface CompanyDayRow {
  date: string;
  trips: number;
  onlineTrips: number;
  amount: number;
}

export interface CompanyAccount {
  companyName: string;
  feePerTrip: number;
  from: string;
  to: string;
  trips: number;
  onlineTrips: number;
  total: number;
  paid: number;
  outstanding: number;
  days: CompanyDayRow[];
}

export interface ProfitDay {
  date: string;
  orders: number;
  /** عمولة المنصة المحصّلة — مجموع المحفوظ على الطلبات */
  commission: number;
  serviceFees: number;
  adRevenue: number;
  deliveryFeesCollected: number;
  courierFeesPaid: number;
  companyCosts: number;
  expenses: number;
  net: number;
}

export interface ProfitReport {
  days: ProfitDay[];
  total: ProfitDay;
}

export type AccountingScreen =
  | "courier-daily"
  | "merchant"
  | "cashbox"
  | "companies"
  | "profit"
  | "invoices";

export type AccountingViewerRole = "GM" | "ADMIN" | "MERCHANT" | "COURIER";

export interface AccountingViewer {
  role: AccountingViewerRole;
  name: string;
}

export const SCREEN_TITLES: Record<AccountingScreen, string> = {
  "courier-daily": "تسوية المندوب اليومية",
  merchant: "تسوية التاجر",
  cashbox: "الخزنة",
  companies: "حساب شركات التوصيل",
  profit: "الأرباح",
  invoices: "الفواتير",
};

export const SCREEN_HINTS: Record<AccountingScreen, string> = {
  "courier-daily":
    "كل يوم: الطلبات التي وصّلها، كاش البضاعة الذي في يده، أجره، والصافي عليه أو له.",
  merchant: "ما تبعه تافيلا عن البضاعة المباعة، وما تم دفعه، وما بقي.",
  cashbox: "حركة الكاش اليومية: من الإيد اللي في إيد المناديب إلى الخزنة والبنك.",
  companies: "رحلات شركات التوصيل وأجر الرحلة والمستحق والمدفوع.",
  profit: "إيراد تافيلا وتكلفتها وصافي اليوم والشهر.",
  invoices: "كل فاتورة وطرفها ومبلغها والمتبقي عليها.",
};
