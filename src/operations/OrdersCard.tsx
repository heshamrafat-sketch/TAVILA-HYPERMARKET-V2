import React, { Fragment, useMemo, useState } from "react";
import {
  ORDER_STATUS_FLOW,
  ORDER_STATUS_LABELS,
  orderTotal,
  paymentLabel,
  shortRef,
  statusLabel,
  type StaffOrderItemRow,
  type StaffOrderRow,
} from "../services/staffOrders";

const TERMINAL = ["delivered", "cancelled", "merchant_rejected"];

const statusLabelOf = (dbStatus: string): string => statusLabel(dbStatus);

const formatWhen = (iso: string | null): string => {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  try {
    return date.toLocaleString("ar-EG", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return date.toISOString();
  }
};

const egp = (value: number): string =>
  `${value.toFixed(2)} ج`;

const statusBadgeClass = (label: string): string => {
  switch (label) {
    case "تم التسليم":
      return "bg-green-100 text-green-800";
    case "مرتجع":
    case "ملغي":
      return "bg-red-100 text-red-700";
    case "في الطريق":
      return "bg-orange-100 text-orange-700";
    case "قيد التجهيز":
      return "bg-amber-100 text-amber-800";
    default:
      return "bg-tavila-bg text-tavila-muted";
  }
};

interface OrdersCardProps {
  rows: StaffOrderRow[];
  itemsByOrder: Record<string, StaffOrderItemRow[]>;
  loading: boolean;
  error: string | null;
  scopeText: string;
  loadedAt: string;
  governorateName: (id: string | null) => string;
  canChangeStatus: boolean;
  onRefresh: () => void;
  onStatusChange: (orderId: string, label: string) => void;
}

export default function OrdersCard({
  rows,
  itemsByOrder,
  loading,
  error,
  scopeText,
  loadedAt,
  governorateName,
  canChangeStatus,
  onRefresh,
  onStatusChange,
}: OrdersCardProps) {
  const [filter, setFilter] = useState("الكل");
  const [openId, setOpenId] = useState<string | null>(null);

  const counts = useMemo(() => {
    const map: Record<string, number> = {};
    rows.forEach((row) => {
      const label = statusLabel(row.status);
      map[label] = (map[label] || 0) + 1;
    });
    return map;
  }, [rows]);

  const chips = useMemo(() => {
    const present = Object.values(ORDER_STATUS_LABELS).filter(
      (label) => (counts[label] || 0) > 0
    );
    return ["الكل", ...present];
  }, [counts]);

  const shown = useMemo(
    () =>
      filter === "الكل"
        ? rows
        : rows.filter((row) => statusLabel(row.status) === filter),
    [rows, filter]
  );

  // الحالة اللي بعدها في المسار الحقيقي على السيرفر، أو null لو الطلب خلص.
  const nextStatusFor = (row: StaffOrderRow): string | null => {
    const current = (row.status || "").trim();
    if (TERMINAL.includes(current)) return null;
    const index = ORDER_STATUS_FLOW.indexOf(current);
    if (index === -1) return ORDER_STATUS_FLOW[0];
    return ORDER_STATUS_FLOW[index + 1] || null;
  };

  return (
    <div className="bg-white border border-tavila-border rounded-2xl p-4 sm:p-5 space-y-3">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h2 className="font-extrabold text-base sm:text-lg">
            الطلبات الحقيقية
          </h2>
          <p className="text-xs text-tavila-muted mt-1 leading-relaxed">
            الطلبات اللي جاية من المتجر ومسجلة في قاعدة البيانات، بأصنافها
            وإجماليها وطريقة دفعها. مفيش صفوف تجريبية هنا: اللي مش محفوظ فعلاً
            مش بيظهر.
          </p>
          <p className="text-[11px] text-tavila-muted mt-1">
            بتشوف: {scopeText}
            {loadedAt ? ` • آخر تحديث: ${formatWhen(loadedAt)}` : ""}
          </p>
        </div>
        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          className="px-3 py-1.5 rounded-xl border border-tavila-border bg-white hover:bg-tavila-bg text-xs font-bold transition disabled:opacity-50"
        >
          {loading ? "بيحمّل…" : "تحديث"}
        </button>
      </div>

      {error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-3 space-y-1">
          <div className="text-xs font-bold text-red-700">
            قاعدة البيانات ما رجّعتش الطلبات، فالجدول فاضي عن قصد.
          </div>
          <div className="text-[11px] text-red-700/80" dir="ltr">
            {error}
          </div>
        </div>
      ) : null}

      {chips.length > 1 ? (
        <div className="flex flex-wrap gap-2">
          {chips.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => setFilter(chip)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                filter === chip
                  ? "bg-tavila-green text-white border-tavila-green"
                  : "bg-white text-tavila-muted border-tavila-border hover:bg-tavila-bg"
              }`}
            >
              {chip} ({chip === "الكل" ? rows.length : counts[chip] || 0})
            </button>
          ))}
        </div>
      ) : null}

      {!loading && rows.length === 0 && !error ? (
        <div className="text-xs text-tavila-muted leading-relaxed">
          مفيش طلبات لسه في نطاق حسابك. أول طلب يتعمل من المتجر هيتسجل هنا
          بلحظته.
        </div>
      ) : null}

      {shown.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full text-xs sm:text-sm text-right border-collapse min-w-[860px]">
            <thead>
              <tr className="bg-tavila-bg text-tavila-muted border-b border-tavila-border">
                <th className="p-3">الطلب</th>
                <th className="p-3">وصل إمتى</th>
                <th className="p-3">العميل</th>
                <th className="p-3">الموبايل</th>
                <th className="p-3">العنوان</th>
                <th className="p-3">الأصناف</th>
                <th className="p-3">الإجمالي</th>
                <th className="p-3">الدفع</th>
                <th className="p-3">الحالة</th>
                <th className="p-3">إجراء</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((row) => {
                const items = itemsByOrder[row.id] || [];
                const expanded = openId === row.id;
                const label = statusLabel(row.status);
                return (
                  <Fragment key={row.id}>
                    <tr className="border-b border-tavila-bg hover:bg-tavila-bg/70">
                      <td className="p-3 font-extrabold whitespace-nowrap" title={row.id}>
                        {shortRef(row.id)}
                      </td>
                      <td className="p-3 whitespace-nowrap text-tavila-muted">
                        {formatWhen(row.created_at)}
                      </td>
                      <td className="p-3 font-semibold">
                        {row.customer_name || "—"}
                      </td>
                      <td className="p-3 whitespace-nowrap" dir="ltr">
                        {row.customer_phone || "—"}
                      </td>
                      <td className="p-3">
                        {row.delivery_address || "—"}
                        <span className="block text-[11px] text-tavila-muted">
                          {governorateName(row.governorate_id)}
                        </span>
                      </td>
                      <td className="p-3 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setOpenId(expanded ? null : row.id)}
                          className="px-2 py-1 rounded-lg border border-tavila-border bg-white hover:bg-tavila-bg text-xs font-bold"
                        >
                          {items.length} صنف {expanded ? "▲" : "▼"}
                        </button>
                      </td>
                      <td className="p-3 font-bold whitespace-nowrap">
                        {egp(orderTotal(row))}
                        <span className="block text-[11px] font-normal text-tavila-muted">
                          بضاعة {egp(Number(row.products_total || 0))} + خدمة{" "}
                          {egp(Number(row.service_fee || 0))} + توصيل{" "}
                          {egp(Number(row.delivery_fee || 0))}
                        </span>
                      </td>
                      <td className="p-3 whitespace-nowrap">
                        {paymentLabel(row.payment_method)}
                      </td>
                      <td className="p-3 whitespace-nowrap">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-bold ${statusBadgeClass(
                            label
                          )}`}
                        >
                          {label}
                        </span>
                      </td>
                      <td className="p-3">
                        {canChangeStatus && nextStatusFor(row) ? (
                          <button
                            type="button"
                            onClick={() =>
                              onStatusChange(row.id, statusLabelOf(nextStatusFor(row) as string))
                            }
                            className="px-3 py-1.5 rounded-xl border border-tavila-border bg-white hover:bg-tavila-bg text-xs font-bold whitespace-nowrap transition"
                          >
                            إلى: {statusLabelOf(nextStatusFor(row) as string)}
                          </button>
                        ) : (
                          <span className="text-[11px] text-tavila-muted">مفيش خطوة بعد كده</span>
                        )}
                      </td>
                    </tr>
                    {expanded ? (
                      <tr className="bg-tavila-bg/50 border-b border-tavila-bg">
                        <td className="p-3" colSpan={10}>
                          {items.length === 0 ? (
                            <div className="text-[11px] text-tavila-muted">
                              مفيش أصناف مسجلة على الطلب ده.
                            </div>
                          ) : (
                            <ul className="space-y-1">
                              {items.map((item, index) => (
                                <li
                                  key={`${row.id}-${index}`}
                                  className="flex items-center justify-between gap-3 text-xs"
                                >
                                  <span className="font-semibold">
                                    {item.product_name || "—"}
                                  </span>
                                  <span className="text-tavila-muted whitespace-nowrap">
                                    {Number(item.quantity || 0)} ×{" "}
                                    {egp(Number(item.unit_price || 0))} ={" "}
                                    <strong className="text-tavila-ink">
                                      {egp(Number(item.line_total || 0))}
                                    </strong>
                                  </span>
                                </li>
                              ))}
                            </ul>
                          )}
                        </td>
                      </tr>
                    ) : null}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  );
}
