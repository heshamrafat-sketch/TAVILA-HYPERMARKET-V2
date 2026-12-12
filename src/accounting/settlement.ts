// حساب التسويات — كل الدوال هنا نقية: تأخذ بيانات وتعيد أرقامًا، بدون أي
// لمس للشاشة أو للتخزين، حتى تُختبر بسهولة وتنتقل إلى Supabase كما هي.

import {
  CASH_OPENING_BASE,
  DEMO_AD_REVENUE,
  DEMO_COMPANY_PAYMENTS,
  CASH_FLOAT_LIMIT,
  DEMO_COUNTED_DIFFERENCE,
  DEMO_DAYS,
  DEMO_TODAY,
  DEMO_EXPENSES,
  DEMO_MERCHANT_PAYMENTS,
  DEMO_ORDERS,
  DELIVERY_COMPANIES,
  MERCHANTS,
  COURIER_NAMES,
} from "./demoData";
import type {
  AccountingInvoice,
  AccountingOrder,
  AccountingScreen,
  AccountingViewer,
  AccountingViewerRole,
  CashBoxDay,
  CashBoxMove,
  CompanyAccount,
  CompanyDayRow,
  CourierDay,
  CourierDayLine,
  MerchantDayRow,
  MerchantPeriod,
  ProfitDay,
  ProfitReport,
} from "./types";

// مسافة غير قابلة للكسر حتى لا ينقسم المبلغ بين رقمه و«ج» في الجداول الضيقة
export const egp = (value: number): string =>
  `${Math.round(Math.abs(value)).toLocaleString("ar-EG")}\u00A0ج`;

// المبالغ السالبة تُكتب بإشارة ناقص واضحة في خانة تُقرأ من الشمال لليمين
export const egpSigned = (value: number): string =>
  `${value < 0 ? "\u2212" : ""}${Math.round(Math.abs(value)).toLocaleString("ar-EG")}\u00A0ج`;

export const count = (value: number): string => Math.round(value).toLocaleString("ar-EG");

export const dayLabel = (date: string): string => {
  const parsed = new Date(`${date}T12:00:00`);
  if (Number.isNaN(parsed.getTime())) return date;
  return parsed.toLocaleDateString("ar-EG", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
};

export const shortDayLabel = (date: string): string => {
  const parsed = new Date(`${date}T12:00:00`);
  if (Number.isNaN(parsed.getTime())) return date;
  return parsed.toLocaleDateString("ar-EG", { day: "numeric", month: "short" });
};

const between = (date: string, from: string, to: string): boolean =>
  date >= from && date <= to;

const sum = (values: number[]): number =>
  values.reduce((total, value) => total + value, 0);

// ---------------------------------------------------------------------------
// ١. تسوية المندوب اليومية
// ---------------------------------------------------------------------------

/**
 * قاعدة المال: أغلب الطلبات كاش عند الاستلام، فالمندوب ماسك كاش البضاعة
 * ورسم الخدمة ويسلّمهما لتافيلا، ويحتفظ برسم التوصيل أجرًا له. الطلب المدفوع
 * أونلاين استثناء: تافيلا ماسكة الفلوس وعليها رسم التوصيل للمندوب.
 */
export const buildCourierDay = (
  courierName: string,
  date: string,
  orders: AccountingOrder[] = DEMO_ORDERS
): CourierDay => {
  const dayOrders = orders.filter(
    (order) => order.courierName === courierName && order.date === date
  );

  const lines: CourierDayLine[] = dayOrders
    .filter((order) => order.state === "delivered")
    .map((order) => {
      const isCash = order.payment === "cash_on_delivery";
      return {
        order,
        cashHanded: isCash ? order.goodsValue + order.serviceFee : 0,
        feeKept: isCash ? order.deliveryFee : 0,
        feeOwed: isCash ? 0 : order.deliveryFee,
      };
    });

  const goodsCash = sum(
    lines
      .filter((line) => line.order.payment === "cash_on_delivery")
      .map((line) => line.order.goodsValue)
  );
  const serviceFees = sum(
    lines
      .filter((line) => line.order.payment === "cash_on_delivery")
      .map((line) => line.order.serviceFee)
  );
  const cashHanded = sum(lines.map((line) => line.cashHanded));
  const feeKept = sum(lines.map((line) => line.feeKept));
  const feeOwed = sum(lines.map((line) => line.feeOwed));
  const earning = feeKept + feeOwed;

  return {
    courierName,
    date,
    lines,
    deliveredCount: lines.length,
    returnedCount: dayOrders.filter((order) => order.state === "returned").length,
    goodsCash,
    serviceFees,
    serviceFeeItems: sum(
      lines
        .filter((line) => line.order.payment === "cash_on_delivery")
        .map((line) => line.order.serviceFeeItems)
    ),
    cashHanded,
    feeKept,
    feeOwed,
    earning,
    net: cashHanded - feeOwed,
  };
};

// ---------------------------------------------------------------------------
// ٢. تسوية التاجر
// ---------------------------------------------------------------------------

export const buildMerchantPeriod = (
  merchantName: string,
  from: string,
  to: string
): MerchantPeriod => {
  const periodOrders = DEMO_ORDERS.filter(
    (order) =>
      order.merchantName === merchantName && between(order.date, from, to)
  );
  const delivered = periodOrders.filter((order) => order.state === "delivered");
  const returned = periodOrders.filter((order) => order.state === "returned");
  const goodsSold = sum(delivered.map((order) => order.goodsValue));
  const paidRows = DEMO_MERCHANT_PAYMENTS.filter(
    (payment) =>
      payment.merchantName === merchantName && between(payment.date, from, to)
  );
  const paid = sum(paidRows.map((payment) => payment.amount));

  const days: MerchantDayRow[] = [];
  for (let cursor = new Date(`${from}T12:00:00`); ; cursor.setDate(cursor.getDate() + 1)) {
    const date = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, "0")}-${String(
      cursor.getDate()
    ).padStart(2, "0")}`;
    const dayOrders = delivered.filter((order) => order.date === date);
    const dayPaid = sum(
      paidRows.filter((payment) => payment.date === date).map((payment) => payment.amount)
    );
    if (dayOrders.length > 0 || dayPaid > 0) {
      days.push({
        date,
        orders: dayOrders.length,
        goods: sum(dayOrders.map((order) => order.goodsValue)),
        commission: sum(dayOrders.map((order) => order.platformCommission)),
        paid: dayPaid,
      });
    }
    if (date >= to) break;
    if (days.length > 60) break;
  }

  return {
    merchantName,
    from,
    to,
    orders: periodOrders.length,
    deliveredCount: delivered.length,
    returnedCount: returned.length,
    goodsSold,
    returnedValue: sum(returned.map((order) => order.goodsValue)),
    // العمولة بتتقرا من الطلب زي ما اتحفظت وقت البيع، والشاشة ما بتحسبش نسبة.
    commission: sum(delivered.map((order) => order.platformCommission)),
    owed: sum(delivered.map((order) => order.merchantNet)),
    paid,
    outstanding: sum(delivered.map((order) => order.merchantNet)) - paid,
    days,
  };
};

// ---------------------------------------------------------------------------
// ٣. الخزنة
// ---------------------------------------------------------------------------

export const buildCashBox = (date: string, opening: number): CashBoxDay => {
  const moves: CashBoxMove[] = [];
  const couriers = COURIER_NAMES.map((courierName) =>
    buildCourierDay(courierName, date)
  );

  let cashFromCouriers = 0;
  let paidToCouriers = 0;

  couriers.forEach((day) => {
    if (day.net > 0) {
      cashFromCouriers += day.net;
      moves.push({
        id: `cb-in-${day.courierName}`,
        label: `توريد المندوب ${day.courierName}`,
        direction: "in",
        amount: day.net,
        note: `كاش بضاعة وخدمة ${egp(day.cashHanded)} − أجره على تافيلا ${egp(day.feeOwed)}`,
      });
    } else if (day.net < 0) {
      paidToCouriers += Math.abs(day.net);
      moves.push({
        id: `cb-out-${day.courierName}`,
        label: `صرف أجر المندوب ${day.courierName}`,
        direction: "out",
        amount: Math.abs(day.net),
        note: "طلبات مدفوعة أونلاين: تافيلا تدفع رسم التوصيل",
      });
    }
  });

  const merchantPayments = DEMO_MERCHANT_PAYMENTS.filter(
    (payment) => payment.date === date
  );
  const paidToMerchants = sum(merchantPayments.map((payment) => payment.amount));
  merchantPayments.forEach((payment) => {
    moves.push({
      id: `cb-m-${payment.id}`,
      label: `دفعة للتاجر ${payment.merchantName}`,
      direction: "out",
      amount: payment.amount,
      note: `${payment.method} — ${payment.reference}`,
    });
  });

  const expenses = DEMO_EXPENSES.filter((expense) => expense.date === date);
  const expenseTotal = sum(expenses.map((expense) => expense.amount));
  expenses.forEach((expense) => {
    moves.push({
      id: `cb-e-${expense.id}`,
      label: expense.title,
      direction: "out",
      amount: expense.amount,
      note: `${expense.category} — دفعها ${expense.paidBy}`,
    });
  });

  // سياسة الخزنة: مبلغ ثابت يفضل في الخزنة، والزائد عليه يتحوّل بنك أو محفظة
  // في نفس اليوم بأقرب ٥٠٠ جنيه.
  const beforeDeposit =
    opening + cashFromCouriers - paidToCouriers - paidToMerchants - expenseTotal;
  const surplus = beforeDeposit - CASH_FLOAT_LIMIT;
  const deposits = surplus > 0 ? Math.floor(surplus / 500) * 500 : 0;
  if (deposits > 0) {
    moves.push({
      id: `cb-dep-${date}`,
      label: "إيداع في البنك / المحفظة",
      direction: "out",
      amount: deposits,
      note: `الزائد عن حد ${egp(CASH_FLOAT_LIMIT)} في الخزنة`,
    });
  }

  const expectedClosing = beforeDeposit - deposits;
  const difference = DEMO_COUNTED_DIFFERENCE[date] ?? 0;
  const countedClosing = expectedClosing + difference;

  return {
    date,
    opening,
    cashFromCouriers,
    paidToCouriers,
    paidToMerchants,
    expenses: expenseTotal,
    deposits,
    expectedClosing,
    countedClosing,
    difference,
    moves,
  };
};

/** سلسلة أيام الخزنة: رصيد إقفال اليوم يصبح رصيد افتتاح الغد */
export const buildCashBoxSeries = (from: string, to: string): CashBoxDay[] => {
  const series: CashBoxDay[] = [];
  let opening = CASH_OPENING_BASE;
  DEMO_DAYS.filter((date) => between(date, from, to)).forEach((date) => {
    const day = buildCashBox(date, opening);
    series.push(day);
    opening = day.countedClosing;
  });
  return series;
};

// ---------------------------------------------------------------------------
// ٤. حساب شركات التوصيل
// ---------------------------------------------------------------------------

export const buildCompanyAccount = (
  companyName: string,
  from: string,
  to: string
): CompanyAccount => {
  const company = DELIVERY_COMPANIES.find((item) => item.name === companyName);
  const feePerTrip = company ? company.feePerTrip : 0;
  const trips = DEMO_ORDERS.filter(
    (order) =>
      order.deliveryCompanyName === companyName &&
      order.state === "delivered" &&
      between(order.date, from, to)
  );
  // تافيلا لا تدفع للشركة إلا عن الرحلات التي قبضتها بنفسها (أونلاين)؛
  // رحلات الكاش المندوب بياخد أجره منها ويسلّم شركته مباشرة.
  const onlineTrips = trips.filter((order) => order.payment === "online_paid");
  const total = onlineTrips.length * feePerTrip;
  const paid = sum(
    DEMO_COMPANY_PAYMENTS.filter(
      (payment) => payment.companyName === companyName && between(payment.date, from, to)
    ).map((payment) => payment.amount)
  );

  const days: CompanyDayRow[] = [];
  DEMO_DAYS.filter((date) => between(date, from, to)).forEach((date) => {
    const dayTrips = trips.filter((order) => order.date === date);
    const dayOnline = onlineTrips.filter((order) => order.date === date);
    if (dayTrips.length === 0) return;
    days.push({
      date,
      trips: dayTrips.length,
      onlineTrips: dayOnline.length,
      amount: dayOnline.length * feePerTrip,
    });
  });

  return {
    companyName,
    feePerTrip,
    from,
    to,
    trips: trips.length,
    onlineTrips: onlineTrips.length,
    total,
    paid,
    outstanding: total - paid,
    days,
  };
};

// ---------------------------------------------------------------------------
// ٥. الأرباح
// ---------------------------------------------------------------------------

const emptyProfitDay = (date: string): ProfitDay => ({
  date,
  orders: 0,
  commission: 0,
  serviceFees: 0,
  adRevenue: 0,
  deliveryFeesCollected: 0,
  courierFeesPaid: 0,
  companyCosts: 0,
  expenses: 0,
  net: 0,
});

export const buildProfit = (from: string, to: string): ProfitReport => {
  const days = DEMO_DAYS.filter((date) => between(date, from, to)).map((date) => {
    const row = emptyProfitDay(date);
    const delivered = DEMO_ORDERS.filter(
      (order) => order.date === date && order.state === "delivered"
    );
    row.orders = delivered.length;
    // إيراد العمولة = مجموع المحفوظ على الطلبات، مش حساب جديد
    row.commission = sum(delivered.map((order) => order.platformCommission));
    row.serviceFees = sum(delivered.map((order) => order.serviceFee));
    row.adRevenue = sum(
      DEMO_AD_REVENUE.filter((item) => item.date === date).map((item) => item.adRevenue)
    );
    row.deliveryFeesCollected = sum(delivered.map((order) => order.deliveryFee));
    // أجر المندوب هو رسم التوصيل نفسه: يمر بالكامل للمندوب ولا يبقى منه شيء.
    row.courierFeesPaid = row.deliveryFeesCollected;
    row.companyCosts = sum(
      delivered
        .filter(
          (order) =>
            order.payment === "online_paid" && order.deliveryCompanyName !== ""
        )
        .map((order) => {
          const company = DELIVERY_COMPANIES.find(
            (item) => item.name === order.deliveryCompanyName
          );
          return company ? company.feePerTrip : 0;
        })
    );
    row.expenses = sum(
      DEMO_EXPENSES.filter((expense) => expense.date === date).map(
        (expense) => expense.amount
      )
    );
    row.net =
      row.commission + row.serviceFees + row.adRevenue - row.companyCosts - row.expenses;
    return row;
  });

  const total = days.reduce<ProfitDay>((acc, day) => {
    acc.orders += day.orders;
    acc.commission += day.commission;
    acc.serviceFees += day.serviceFees;
    acc.adRevenue += day.adRevenue;
    acc.deliveryFeesCollected += day.deliveryFeesCollected;
    acc.courierFeesPaid += day.courierFeesPaid;
    acc.companyCosts += day.companyCosts;
    acc.expenses += day.expenses;
    acc.net += day.net;
    return acc;
  }, emptyProfitDay(`${from} — ${to}`));

  return { days, total };
};

// ---------------------------------------------------------------------------
// ٦. الفواتير
// ---------------------------------------------------------------------------

export const invoiceOutstanding = (invoice: AccountingInvoice): number =>
  Math.max(0, invoice.amount - invoice.paid);

const invoiceStatus = (
  amount: number,
  paid: number
): AccountingInvoice["status"] => {
  if (paid <= 0) return "غير مدفوعة";
  if (paid >= amount) return "مدفوعة";
  return "مدفوعة جزئيًا";
};

/**
 * الفواتير تُبنى من نفس التسويات: مستحقات كل تاجر من تسويته، وأجر كل شركة
 * توصيل من حسابها، وفاتورة مورّد من سجل المصروفات. كده مستحيل شاشة تخالف
 * شاشة في نفس الرقم.
 */
export const buildInvoices = (viewer: AccountingViewer): AccountingInvoice[] => {
  const rows: AccountingInvoice[] = [];

  MERCHANTS.forEach((merchantName, index) => {
    const period = buildMerchantPeriod(merchantName, DEMO_DAYS[0], DEMO_TODAY);
    if (period.owed <= 0) return;
    rows.push({
      id: `INV-M-${index + 1}`,
      number: `TVL-M-${2600 + index}`,
      party: merchantName,
      partyKind: "تاجر",
      title: "مستحقات بضاعة مباعة",
      amount: period.owed,
      paid: period.paid,
      date: DEMO_DAYS[5],
      dueDate: DEMO_TODAY,
      status: invoiceStatus(period.owed, period.paid),
    });
  });

  DELIVERY_COMPANIES.forEach((company, index) => {
    const account = buildCompanyAccount(company.name, DEMO_DAYS[0], DEMO_TODAY);
    if (account.total <= 0) return;
    rows.push({
      id: `INV-D-${index + 1}`,
      number: `TVL-D-${90 + index}`,
      party: company.name,
      partyKind: "شركة توصيل",
      title: "أجر رحلات مدفوعة أونلاين",
      amount: account.total,
      paid: account.paid,
      date: DEMO_DAYS[6],
      dueDate: DEMO_TODAY,
      status: invoiceStatus(account.total, account.paid),
    });
  });

  rows.push({
    id: "INV-X-1",
    number: "TVL-X-118",
    party: "معرض الأمانة للتغليف",
    partyKind: "مصروف",
    title: "أكياس وتغليف — ديسمبر",
    amount: 1250,
    paid: 1250,
    date: DEMO_DAYS[3],
    dueDate: DEMO_DAYS[3],
    status: "مدفوعة",
  });

  if (viewer.role === "MERCHANT" || viewer.role === "COURIER") {
    return rows.filter((invoice) => invoice.party === viewer.name);
  }
  return rows;
};

// ---------------------------------------------------------------------------
// الصلاحيات والاختيارات
// ---------------------------------------------------------------------------

export const screensFor = (role: AccountingViewerRole): AccountingScreen[] => {
  if (role === "GM" || role === "ADMIN") {
    return ["courier-daily", "merchant", "cashbox", "companies", "profit", "invoices"];
  }
  if (role === "MERCHANT") return ["merchant", "invoices"];
  return ["courier-daily"];
};

export const canOpenScreen = (
  role: AccountingViewerRole,
  screen: AccountingScreen
): boolean => screensFor(role).includes(screen);

export const courierOptions = (): string[] => COURIER_NAMES;
export const merchantOptions = (): string[] => MERCHANTS;
export const companyOptions = (): string[] => DELIVERY_COMPANIES.map((item) => item.name);
export const dateOptions = (): string[] => [...DEMO_DAYS].reverse();

export const defaultCourierFor = (viewer: AccountingViewer): string =>
  viewer.role === "COURIER" ? viewer.name : COURIER_NAMES[0];

export const defaultMerchantFor = (viewer: AccountingViewer): string => {
  if (viewer.role === "MERCHANT" && MERCHANTS.includes(viewer.name)) {
    return viewer.name;
  }
  return MERCHANTS[0];
};
