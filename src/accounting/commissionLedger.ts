// سجل قيود العمولة — يقرا من نفس جدول القاعدة public.commission_ledger
// ومن الـview public.party_commission_summary. الشاشات بتعرض وبتفلتر بس:
// مفيش حساب رصيد هنا، الرصيد بييجي من balance_after في القيد أو من balance
// في الـview. الوحدة دي مش بتنشئ جداول ومش بتكرر منطق الرصيد.

export type CommissionPartyType = "merchant" | "courier" | "company" | "provider";
export type CommissionEntryType = "charge" | "reversal" | "collection";
export type CommissionPaymentMethod =
  | "cash"
  | "bank_transfer"
  | "settlement_deduction"
  | "other";

/** commission_ledger — صف واحد لكل حركة عمولة على طرف */
export interface CommissionLedgerEntry {
  /** party_type */
  partyType: CommissionPartyType;
  /** party_id — في القاعدة uuid، وفي العرض التجريبي اسم الطرف */
  partyId: string;
  /** order_id — فاضي في التحصيل */
  orderId: string | null;
  /** order_item_id — البند اللي كوّن الاستحقاق */
  orderItemId: string | null;
  /** charge موجب، reversal و collection سالبين */
  entryType: CommissionEntryType;
  amount: number;
  /** رصيد الطرف بعد الحركة — محفوظ، بيتعرض زي ما هو */
  balanceAfter: number;
  /** في العكس بيرجع للقيد الأصلي */
  reversesEntryId: string | null;
  /** للتحصيل بس */
  paymentMethod: CommissionPaymentMethod | null;
  collectedBy: string | null;
  note: string;
  createdAt: string;
}

/** party_commission_summary — ملخص لكل طرف */
export interface PartyCommissionSummaryRow {
  partyType: CommissionPartyType;
  partyId: string;
  /** مجموع الاستحقاقات */
  accrued: number;
  /** مجموع العكوس (سالب) */
  reversed: number;
  /** مجموع التحصيلات (سالب) */
  collected: number;
  /** balance = accrued + reversed − collected، محسوب في الـview */
  balance: number;
  lastMovementAt: string | null;
}

// النسب كلها صفر دلوقتي، فمفيش قيود ولا أرصدة. الهيكل موجود والفلاتر شغالة،
// وأول ما تتشغّل الفئات بتيجي الصفوف من الجدول زي ما هي بدون أي تغيير في الشاشة.
export const DEMO_COMMISSION_LEDGER: CommissionLedgerEntry[] = [];
export const DEMO_PARTY_COMMISSION_SUMMARY: PartyCommissionSummaryRow[] = [];

export const entryTypeLabels: Record<CommissionEntryType, string> = {
  charge: "استحقاق",
  reversal: "عكس",
  collection: "تحصيل",
};

export const partyTypeLabels: Record<CommissionPartyType, string> = {
  merchant: "تاجر",
  courier: "مندوب فردي",
  company: "شركة توصيل",
  provider: "شريك فني",
};

export const paymentMethodLabels: Record<CommissionPaymentMethod, string> = {
  cash: "كاش",
  bank_transfer: "تحويل بنكي",
  settlement_deduction: "خصم من التسوية",
  other: "أخرى",
};

export interface LedgerFilter {
  partyType?: CommissionPartyType;
  partyId?: string;
  entryType?: CommissionEntryType | "all";
  from?: string;
  to?: string;
}

const withinPeriod = (createdAt: string, from?: string, to?: string): boolean => {
  const day = createdAt.slice(0, 10);
  if (from && day < from) return false;
  if (to && day > to) return false;
  return true;
};

/** فلترة القيود فقط — بدون أي حساب أرصدة */
export const selectLedger = (
  entries: CommissionLedgerEntry[],
  filter: LedgerFilter
): CommissionLedgerEntry[] =>
  entries
    .filter((entry) => {
      if (filter.partyType && entry.partyType !== filter.partyType) return false;
      if (filter.partyId && entry.partyId !== filter.partyId) return false;
      if (filter.entryType && filter.entryType !== "all" && entry.entryType !== filter.entryType) {
        return false;
      }
      return withinPeriod(entry.createdAt, filter.from, filter.to);
    })
    .slice()
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : a.createdAt > b.createdAt ? -1 : 0));

/** الملخص لطرف واحد — يُقرأ من الـview ولا يُحسب */
export const summaryFor = (
  rows: PartyCommissionSummaryRow[],
  partyType: CommissionPartyType,
  partyId: string
): PartyCommissionSummaryRow | null =>
  rows.find((row) => row.partyType === partyType && row.partyId === partyId) ?? null;

/** ملخص كل الأطراف من نوع معيّن — للفلتر بالنوع */
export const summariesByType = (
  rows: PartyCommissionSummaryRow[],
  partyType: CommissionPartyType | "all"
): PartyCommissionSummaryRow[] =>
  rows.filter((row) => partyType === "all" || row.partyType === partyType);

/** تصدير CSV من نفس صفوف الـview */
export const summaryToCsv = (rows: PartyCommissionSummaryRow[]): string => {
  const header = [
    "party_type",
    "party_id",
    "accrued",
    "reversed",
    "collected",
    "balance",
    "last_movement_at",
  ].join(",");
  const body = rows.map((row) =>
    [
      row.partyType,
      row.partyId,
      row.accrued.toFixed(2),
      row.reversed.toFixed(2),
      row.collected.toFixed(2),
      row.balance.toFixed(2),
      row.lastMovementAt ?? "",
    ].join(",")
  );
  return [header, ...body].join("\n");
};
