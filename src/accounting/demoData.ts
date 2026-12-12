// ==========================================================================
// بيانات تجريبية — TAVILA ACCOUNTING DEMO DATA
// هذه البيانات ليست بيانات حقيقية. مكتوبة هنا حتى تعمل الشاشات بالكامل قبل
// ربط Supabase، وكل كتلة تقابل جدولًا واحدًا في Supabase بنفس الاسم.
// عند الربط: تُستبدل هذه الملفات بنداء واحد لكل جدول، ولا تتغير الشاشات.
// ==========================================================================

import type {
  AccountingOrder,
  CompanyPayment,
  DailyPlatformRevenue,
  DeliveryCompanyRecord,
  MerchantPayment,
  OperatingExpense,
} from "./types";

export const DEMO_BANNER = "بيانات تجريبية — ليست أرقامًا حقيقية";

const pad = (value: number): string => String(value).padStart(2, "0");

const isoDay = (date: Date): string =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

/** آخر ٨ أيام تنتهي باليوم — حتى تظهر تسوية اليوم دائمًا */
export const DEMO_DAYS: string[] = (() => {
  const days: string[] = [];
  const today = new Date();
  for (let back = 7; back >= 0; back -= 1) {
    const day = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    day.setDate(day.getDate() - back);
    days.push(isoDay(day));
  }
  return days;
})();

export const DEMO_TODAY = DEMO_DAYS[DEMO_DAYS.length - 1];
export const DEMO_FROM = DEMO_DAYS[0];

export const MERCHANTS = [
  "تافيلا ماركت الرئيسي",
  "سوق الضواحي",
  "ماركت بورفؤاد",
  "ماركت النور",
];

export const DELIVERY_COMPANIES: DeliveryCompanyRecord[] = [
  {
    name: "شركة السريع للتوصيل",
    feePerTrip: 25,
    couriers: ["كريم سمير", "يوسف عادل"],
  },
  {
    name: "شركة الدلتا اللوجستية",
    feePerTrip: 20,
    couriers: ["تامر حسن"],
  },
];

export const COURIER_NAMES = ["كريم سمير", "تامر حسن", "يوسف عادل"];

const companyOfCourier = (courierName: string): string => {
  const found = DELIVERY_COMPANIES.find((company) =>
    company.couriers.includes(courierName)
  );
  return found ? found.name : "";
};

const AREAS: { area: string; fee: number }[] = [
  { area: "الضواحي", fee: 25 },
  { area: "العرب", fee: 30 },
  { area: "المناخ", fee: 30 },
  { area: "الشرق", fee: 35 },
  { area: "الزهور", fee: 35 },
  { area: "بورفؤاد", fee: 40 },
];

const BASKETS = [95, 120, 145, 168, 210, 235, 260, 310, 340, 380, 420, 465, 520, 610, 680];

// فئات المنتجات ونسبها كما هي معتمدة. الفئة والنسبة والقيمة بتتحفظ على الطلب
// وقت إنشائه (نفس أعمدة orders: category / commission_rate / platform_commission /
// merchant_net)، وشاشات التسويات بتقراها ولا بتحسبها. في قاعدة البيانات المصدر
// الوحيد للنسب هو الجدول المركزي، ومكانها هنا بيانات تجريبية فقط.
// كل النسب صفر دلوقتي: مفيش عمولة على التاجر لحد ما تتشغّل الفئات من الجدول
// المركزي. الحقل نفسه محفوظ على الطلب، فأول ما النسبة تتحرك الشاشات بتعرض
// العمولة لوحدها من غير أي تعديل في الكود.
const CATEGORY_RATES: { category: string; rate: number }[] = [
  { category: "أغذية وبقالة", rate: 0 },
  { category: "أجهزة وإلكترونيات", rate: 0 },
  { category: "ملابس وأحذية", rate: 0 },
  { category: "إكسسوارات وهدايا", rate: 0 },
  { category: "منزل ومطبخ", rate: 0 },
  { category: "عناية شخصية", rate: 0 },
  { category: "منتجات أطفال", rate: 0 },
  { category: "مستلزمات حيوانات", rate: 0 },
  { category: "مكتبات وألعاب", rate: 0 },
  { category: "زهور ومنتجات أخرى", rate: 0 },
];

// تفصيل الطلب: بنقسّم البسكوت على أصناف بأسعار، ورسوم الخدمة بتتحسب
// ١٠ ج على كل صنف سعره فوق ١٠٠ ج (١٠٠ بالظبط مفيش عليها رسوم)، وتتحفظ على الطلب.
const splitBasket = (total: number, itemCount: number): number[] => {
  const weights = Array.from({ length: itemCount }, (_, index) => 1 + ((index * 3) % 4) * 0.5);
  const sumWeights = weights.reduce((sum, weight) => sum + weight, 0);
  // آخر صنف بياخد الباقي بالظبط، فمجموع الأصناف بيساوي قيمة الطلب دايمًا
  const prices = weights.slice(0, itemCount - 1).map((weight) =>
    Math.max(5, Math.round((total * weight) / sumWeights / 5) * 5)
  );
  prices.push(Math.max(1, total - prices.reduce((sum, price) => sum + price, 0)));
  return prices;
};

const SERVICE_FEE_PER_ITEM = 10;
const SERVICE_FEE_ITEM_THRESHOLD = 100;

const storedCommission = (
  goodsValue: number,
  rate: number
): { commission: number; merchantNet: number } => {
  const commission = Math.round(goodsValue * rate * 100) / 100;
  return { commission, merchantNet: Math.round((goodsValue - commission) * 100) / 100 };
};

const CUSTOMERS = [
  "أحمد محمود",
  "منى السيد",
  "سامح إبراهيم",
  "مينا عادل",
  "سارة حسن",
  "محمد فتحي",
  "هدى مصطفى",
  "عمرو سليم",
  "نادية عبد الله",
  "إسلام رضا",
  "دعاء فؤاد",
  "طارق شعبان",
  "ريهام جابر",
  "وليد صبري",
  "أمل رمضان",
  "حسام الدين",
  "شيماء علي",
  "ياسر عبد الرحمن",
];

const BASKET_NOTES: Record<number, string> = {
  95: "خضار وفاكهة (٣ أصناف)",
  120: "ألبان وجبن (٤ أصناف)",
  145: "مخبوزات ومعجنات (٣ أصناف)",
  168: "منظفات منزلية (٢ صنف)",
  210: "لحوم ودواجن (٢ صنف)",
  235: "بقالة وحبوب (٥ أصناف)",
  260: "مجمدات (٤ أصناف)",
  310: "تسالي ومقرمشات (٦ أصناف)",
  340: "مياه غازية وعصائر (٤ أصناف)",
  380: "ماركت أسبوعي (٨ أصناف)",
  420: "أزياء وإلكترونيات صغيرة (٢ صنف)",
  465: "ماركت شهري (١٠ أصناف)",
  520: "دواجن ولحوم (٤ أصناف)",
  610: "ماركت شهري + منظفات (١٢ صنف)",
  680: "طلبية مطعم ومناسبات (٦ أصناف)",
};

/** مولّد أرقام ثابت النتيجة: نفس اليوم يعطي نفس الطلبات كل مرة */
const mulberry32 = (seed: number) => {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const pick = <T,>(random: () => number, list: T[]): T =>
  list[Math.floor(random() * list.length) % list.length];

const buildOrders = (): AccountingOrder[] => {
  const random = mulberry32(20261210);
  const orders: AccountingOrder[] = [];
  let sequence = 501;

  DEMO_DAYS.forEach((date, dayIndex) => {
    const isToday = dayIndex === DEMO_DAYS.length - 1;
    const perDay = 11 + Math.floor(random() * 6);
    const slots: string[] = [];

    for (let i = 0; i < perDay; i += 1) {
      const hour = 9 + Math.floor((i * 12) / perDay);
      const minute = Math.floor(random() * 60);
      slots.push(`${pad(hour)}:${pad(minute)}`);
    }
    slots.sort();

    slots.forEach((time, index) => {
      const courierName = pick(random, COURIER_NAMES);
      const basket = pick(random, BASKETS);
      const zone = pick(random, AREAS);
      const roll = random();
      const payment: AccountingOrder["payment"] =
        roll < 0.84 ? "cash_on_delivery" : "online_paid";

      let state: AccountingOrder["state"] = "delivered";
      const stateRoll = random();
      if (stateRoll > 0.94) state = "returned";
      if (isToday && index > perDay - 3 && stateRoll < 0.5) state = "on_the_way";

      const pricing = pick(random, CATEGORY_RATES);
      const stored = storedCommission(basket, pricing.rate);
      const itemCount = Math.max(1, Math.min(6, Math.round(basket / 120)));
      const prices = splitBasket(basket, itemCount);
      const serviceFeeItems = prices.filter(
        (price) => price > SERVICE_FEE_ITEM_THRESHOLD
      ).length;
      const serviceFee = serviceFeeItems * SERVICE_FEE_PER_ITEM;

      orders.push({
        id: `ORD-${sequence}`,
        date,
        time,
        customerName: pick(random, CUSTOMERS),
        area: zone.area,
        merchantName: pick(random, MERCHANTS),
        courierName,
        deliveryCompanyName: companyOfCourier(courierName),
        goodsValue: basket,
        deliveryFee: zone.fee,
        serviceFee,
        serviceFeeItems,
        category: pricing.category,
        commissionRate: pricing.rate,
        platformCommission: stored.commission,
        merchantNet: stored.merchantNet,
        payment,
        state,
      });
      sequence += 1;
    });
  });

  return orders;
};

/** accounting_orders */
export const DEMO_ORDERS: AccountingOrder[] = buildOrders();

export const orderSummary = (order: AccountingOrder): string =>
  BASKET_NOTES[order.goodsValue] ?? "طلبية ماركت";

/** merchant_payments */
export const DEMO_MERCHANT_PAYMENTS: MerchantPayment[] = [
  { id: "MPY-01", merchantName: "تافيلا ماركت الرئيسي", date: DEMO_DAYS[2], amount: 1800, method: "تحويل بنكي", reference: "TRF-88214" },
  { id: "MPY-02", merchantName: "سوق الضواحي", date: DEMO_DAYS[3], amount: 1400, method: "انستاباي", reference: "IPS-44017" },
  { id: "MPY-03", merchantName: "ماركت بورفؤاد", date: DEMO_DAYS[4], amount: 1200, method: "كاش", reference: "CSH-1180" },
  { id: "MPY-04", merchantName: "تافيلا ماركت الرئيسي", date: DEMO_DAYS[5], amount: 2200, method: "تحويل بنكي", reference: "TRF-88390" },
  { id: "MPY-05", merchantName: "ماركت النور", date: DEMO_DAYS[5], amount: 600, method: "انستاباي", reference: "IPS-44188" },
  { id: "MPY-06", merchantName: "سوق الضواحي", date: DEMO_DAYS[6], amount: 900, method: "انستاباي", reference: "IPS-44302" },
  { id: "MPY-07", merchantName: "ماركت بورفؤاد", date: DEMO_DAYS[7], amount: 850, method: "تحويل بنكي", reference: "TRF-88511" },
  { id: "MPY-08", merchantName: "تافيلا ماركت الرئيسي", date: DEMO_DAYS[7], amount: 1100, method: "تحويل بنكي", reference: "TRF-88523" },
];

/** delivery_company_payments */
export const DEMO_COMPANY_PAYMENTS: CompanyPayment[] = [
  { id: "CPY-01", companyName: "شركة السريع للتوصيل", date: DEMO_DAYS[4], amount: 120, reference: "TRF-77120" },
  { id: "CPY-02", companyName: "شركة الدلتا اللوجستية", date: DEMO_DAYS[5], amount: 40, reference: "TRF-77188" },
  { id: "CPY-03", companyName: "شركة السريع للتوصيل", date: DEMO_DAYS[7], amount: 80, reference: "TRF-77240" },
];

/** operating_expenses */
export const DEMO_EXPENSES: OperatingExpense[] = (() => {
  const random = mulberry32(77120);
  const templates = [
    { title: "أكياس وتغليف", category: "تغليف", amount: 45 },
    { title: "شحن رصيد خطوط المناديب", category: "تشغيل", amount: 60 },
    { title: "صيانة دراجة توصيل", category: "صيانة", amount: 95 },
    { title: "إعلان ممول على فيسبوك", category: "تسويق", amount: 120 },
    { title: "مياه ومشروبات للمخزن", category: "تشغيل", amount: 35 },
  ];
  const rows: OperatingExpense[] = [];
  let sequence = 1;

  DEMO_DAYS.forEach((date, index) => {
    const count = 1 + (index % 2);
    for (let i = 0; i < count; i += 1) {
      const template = templates[(index + i) % templates.length];
      rows.push({
        id: `EXP-${pad(sequence)}`,
        date,
        title: template.title,
        category: template.category,
        amount: template.amount + Math.round(random() * 20),
        paidBy: i % 2 === 0 ? "الخزنة" : "المدير العام",
      });
      sequence += 1;
    }
  });
  return rows;
})();

/** platform_daily_revenue */
export const DEMO_AD_REVENUE: DailyPlatformRevenue[] = DEMO_DAYS.map(
  (date, index) => ({ date, adRevenue: 90 + ((index * 37) % 80) })
);

/** سياسة الخزنة: اللي فوق الحد ده بيتحوّل بنك أو محفظة في نفس اليوم */
export const CASH_FLOAT_LIMIT = 3000;

/** الفرق بين الرصيد المتوقع والجرد الفعلي، لكل يوم */
export const DEMO_COUNTED_DIFFERENCE: Record<string, number> = DEMO_DAYS.reduce(
  (acc, date, index) => {
    acc[date] = [0, -35, 0, 10, 0, -20, 0, -35][index % 8];
    return acc;
  },
  {} as Record<string, number>
);

export const CASH_OPENING_BASE = 3000;

// الفواتير مش مكتوبة بالإيد هنا: بتتحسب من نفس التسويات في settlement.ts
// (مستحقات كل تاجر وشركة توصيل) عشان مايحصلش تعارض بين شاشة وشاشة.

