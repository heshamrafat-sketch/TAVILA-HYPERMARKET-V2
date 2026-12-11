// شاشة «المستخدمون والحسابات»: قائمة الموظفين الحقيقية من السيرفر.
// مفيش حسابات ولا أكواد محفوظة في الصفحة: الحساب على Supabase Auth، والدور
// والمحافظة على staff_profiles، والقائمة والتفعيل بيمرّوا بدوال السيرفر.
import React, { useEffect, useMemo, useState } from "react";
import { readGeo } from "../city/geo";
import type { DoorSession } from "./session";
import { isGlobalScope, scopeLabel } from "./scope";
import { listStaff, setStaffActive, type StaffRow } from "./staffAuth";

const roleNameFor = (role: string): string => {
  switch (role) {
    case "GM":
      return "المدير العام";
    case "ADMIN":
      return "أدمن محافظة";
    case "CALL_CENTER":
      return "كول سنتر";
    case "MERCHANT":
      return "تاجر / شريك";
    case "PARTNER":
      return "شريك توزيع";
    case "COURIER":
      return "مندوب توصيل";
    case "SERVICE":
      return "مزوّد خدمة";
    default:
      return role;
  }
};

export default function AccountsPage({
  session,
  onBack,
}: {
  session: DoorSession;
  onBack: () => void;
}) {
  const geo = useMemo(() => readGeo(), []);
  const viewerIsGM = session.role === "GM";
  const [rows, setRows] = useState<StaffRow[]>([]);
  const [loading, setLoading] = useState(viewerIsGM);
  const [note, setNote] = useState("");
  const [busyId, setBusyId] = useState("");

  const load = async () => {
    setLoading(true);
    const result = await listStaff();
    if (result.reason === "not_allowed") {
      setNote("قائمة الحسابات بتتفتح للمدير العام بس.");
      setRows([]);
    } else if (result.reason) {
      setNote("تعذّر تحميل القائمة من السيرفر. جرّب تاني بعد شوية.");
      setRows([]);
    } else {
      setNote("");
      setRows(result.rows);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (viewerIsGM) void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewerIsGM]);

  const toggle = async (row: StaffRow) => {
    setBusyId(row.userId);
    const result = await setStaffActive(row.userId, !row.active);
    setBusyId("");
    if (!result.ok) {
      setNote(
        result.reason === "cannot_deactivate_self"
          ? "ما ينفعش توقف حسابك إنت."
          : "التغيير ما تمّش على السيرفر. جرّب تاني."
      );
      return;
    }
    await load();
  };

  return (
    <>
      <div className="back-bar">
        <span className="back-bar-title">المستخدمون والحسابات</span>
        <button type="button" className="back-bar-btn whitespace-nowrap shrink-0" onClick={onBack}>
          رجوع للبوابة
        </button>
      </div>

      <div className="door-card">
        <div className="door-band">
          <span className="door-chip">TAVILA</span>
          <div className="door-title">المستخدمون والحسابات</div>
          <div className="door-subtitle">
            كل حساب له دور واحد ونطاق محافظات، والدور والنطاق بيتقروا من الحساب نفسه
            على السيرفر.
          </div>
        </div>

        <div className="door-body">
          <div className="door-note">
            نطاق حسابك: {scopeLabel(session.governorateIds, geo)}
            {isGlobalScope(session.governorateIds)
              ? " — المدير العام وحده بيشوف كل المحافظات."
              : ""}
          </div>

          {viewerIsGM ? (
            loading ? (
              <div className="door-note">جارٍ تحميل الحسابات…</div>
            ) : rows.length === 0 ? (
              <div className="door-note">
                {note || "مفيش حسابات طاقم مسجّلة على السيرفر لحد الآن."}
              </div>
            ) : (
              <div className="table-scroll">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>الحساب</th>
                      <th>الدور</th>
                      <th>النطاق</th>
                      <th>الحالة</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row) => (
                      <tr key={row.userId}>
                        <td dir="ltr" style={{ textAlign: "right" }}>
                          {row.email}
                        </td>
                        <td>{roleNameFor(row.role)}</td>
                        <td>
                          {isGlobalScope(row.governorateIds)
                            ? "كل المحافظات"
                            : scopeLabel(row.governorateIds, geo)}
                        </td>
                        <td>
                          <button
                            type="button"
                            className="acct-reset"
                            disabled={busyId === row.userId}
                            onClick={() => void toggle(row)}
                          >
                            {row.active ? "إيقاف" : "تفعيل"}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          ) : (
            <div className="door-note">
              قائمة الحسابات وإيقافها للمدير العام. حسابك إنت شغّال بدور «
              {roleNameFor(session.panelRole === "CALL_CENTER" ? "CALL_CENTER" : session.role)}
              » في نطاق {scopeLabel(session.governorateIds, geo)}.
            </div>
          )}

          <div className="door-note">
            إنشاء حساب جديد بيتم من لوحة Supabase (Authentication ← Users) وبعده صف في
            staff_profiles بالدور والمحافظات. مفيش كود دخول ولا حساب بيتخزن في الصفحة.
          </div>
        </div>
      </div>
    </>
  );
}
