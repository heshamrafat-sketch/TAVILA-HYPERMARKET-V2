// src/operations/StaffAccessCard.tsx
// الموظفون وصلاحياتهم: المدير العام بس بيشوف القائمة ويوقف أو يفعّل.
// الإيقاف مش بيغيّر علامة في الواجهة بس: الدالة في قاعدة البيانات بتحدّث
// staff_profiles.active و app_metadata في نفس المعاملة، فالموظف الموقوف
// بيفقد قراءة الطلبات من أول استعلام.
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  fetchActiveGovernorates,
  listStaff,
  setStaffActive,
  type StaffRow,
} from "../services/serviceRequests";
import { hasConfiguredSupabase } from "../lib/supabase";

const ROLE_LABELS: Record<string, string> = {
  GM: "مدير عام",
  ADMIN: "أدمن التشغيل",
  CALL_CENTER: "كول سنتر",
  MERCHANT: "تاجر / شريك",
  SERVICE: "خدمات",
  COURIER: "مندوب",
  PARTNER: "شريك توزيع",
};

const REASON_TEXT: Record<string, string> = {
  not_allowed: "الحساب اللي داخل مش مدير عام شغال، فمش من حقه يعدّل الصلاحيات.",
  cannot_deactivate_self: "ما ينفعش توقف حسابك انت، عشان البوابة ما تتقفلش على الكل.",
  staff_not_found: "الموظف ده مش موجود في جدول الموظفين.",
  not_configured: "قاعدة البيانات مش مربوطة في النسخة دي.",
};

const reasonText = (reason?: string): string => {
  const key = (reason || "").trim();
  if (REASON_TEXT[key]) return REASON_TEXT[key];
  if (key.includes("not_allowed")) return REASON_TEXT.not_allowed;
  if (key.includes("cannot_deactivate_self")) return REASON_TEXT.cannot_deactivate_self;
  if (key.includes("staff_not_found")) return REASON_TEXT.staff_not_found;
  return key || "حصل خطأ غير معروف.";
};

export default function StaffAccessCard() {
  const [rows, setRows] = useState<StaffRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [note, setNote] = useState("");
  const [busyId, setBusyId] = useState("");
  const [governorateNames, setGovernorateNames] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    setLoading(true);
    const result = await listStaff();
    setRows(result.rows);
    setNote(result.error ? reasonText(result.error) : "");
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
    fetchActiveGovernorates().then((list) => {
      const map: Record<string, string> = {};
      list.forEach((item) => {
        map[item.id] = item.name;
      });
      setGovernorateNames(map);
    });
  }, [load]);

  const governoratesLabel = useMemo(
    () => (row: StaffRow) => {
      if (!row.governorate_ids || row.governorate_ids.length === 0) return "كل المحافظات";
      return row.governorate_ids
        .map((id) => governorateNames[id] || id)
        .join("، ");
    },
    [governorateNames]
  );

  const toggle = async (row: StaffRow) => {
    const next = !row.active;
    if (!next) {
      const ok = window.confirm(
        `إيقاف ${row.email || row.user_id}؟ الطلبات هتقفل عليه من أول استعلام، وصلاحيته هتتشال من حسابه.`
      );
      if (!ok) return;
    }
    setBusyId(row.user_id);
    setNote("");
    const result = await setStaffActive(row.user_id, next);
    setBusyId("");
    if (!result.ok) {
      setNote(reasonText(result.reason));
      return;
    }
    setNote(
      next
        ? `تم تفعيل ${row.email || row.user_id}.`
        : `تم إيقاف ${row.email || row.user_id}، وصلاحيته اتشالت من حسابه في نفس الخطوة.`
    );
    await load();
  };

  return (
    <div className="bg-white border border-tavila-border rounded-2xl p-4 sm:p-5 space-y-3">
      <div>
        <h3 className="font-extrabold text-sm sm:text-base">الموظفون وصلاحياتهم</h3>
        <p className="text-xs text-tavila-muted mt-1">
          إيقاف موظف بيقفل قراءة الطلبات من أول استعلام، وبيشيل صلاحيته من حسابه في نفس
          الخطوة. الدالة في قاعدة البيانات بتتحقق إن اللي بيعمل ده مدير عام شغال.
        </p>
      </div>

      {!hasConfiguredSupabase ? (
        <div className="text-xs font-bold text-tavila-orange-dark">
          قاعدة البيانات مش مربوطة في النسخة دي، فالقائمة مش هتظهر.
        </div>
      ) : loading ? (
        <div className="text-xs text-tavila-muted">بنجيب قائمة الموظفين…</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-xs sm:text-sm text-right border-collapse min-w-[620px]">
            <thead>
              <tr className="bg-tavila-bg text-tavila-muted border-b border-tavila-border">
                <th className="p-3">الحساب</th>
                <th className="p-3">الدور</th>
                <th className="p-3">المحافظات</th>
                <th className="p-3">الحالة</th>
                <th className="p-3">إجراء</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.user_id} className="border-b border-tavila-bg">
                  <td className="p-3 font-bold break-all">{row.email || row.user_id}</td>
                  <td className="p-3">{ROLE_LABELS[row.role] || row.role}</td>
                  <td className="p-3">{governoratesLabel(row)}</td>
                  <td className="p-3">
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-bold whitespace-nowrap ${
                        row.active
                          ? "bg-tavila-green-soft text-tavila-green"
                          : "bg-tavila-orange-light text-tavila-orange-dark"
                      }`}
                    >
                      {row.active ? "شغال" : "موقوف"}
                    </span>
                  </td>
                  <td className="p-3">
                    <button
                      type="button"
                      onClick={() => toggle(row)}
                      disabled={busyId === row.user_id}
                      className="px-3 py-1 rounded-lg border border-tavila-border bg-white hover:bg-tavila-bg text-xs font-bold whitespace-nowrap disabled:opacity-50"
                    >
                      {busyId === row.user_id ? "…" : row.active ? "إيقاف" : "تفعيل"}
                    </button>
                  </td>
                </tr>
              ))}
              {rows.length === 0 ? (
                <tr>
                  <td className="p-3 text-tavila-muted" colSpan={5}>
                    مفيش موظفين مسجلين.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      )}

      {note ? <div className="text-xs font-bold text-tavila-orange-dark">{note}</div> : null}
    </div>
  );
}
