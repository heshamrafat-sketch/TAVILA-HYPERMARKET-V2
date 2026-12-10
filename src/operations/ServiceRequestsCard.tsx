import React, { useCallback, useEffect, useMemo, useState } from "react";
import { findGovernorate, readGeo } from "../city/geo";
import {
  fetchServiceRequests,
  isDatabaseConfigured,
  readStaffEmail,
  sendStaffSignInLink,
  staffSignOut,
  watchStaffAuth,
  type ServiceRequestRow,
} from "../services/serviceRequests";

type LocalRequest = {
  id: string;
  trade: string;
  name: string;
  phone: string;
  address: string;
  when: string;
  createdAt: string;
};

const readLocalRequests = (): LocalRequest[] => {
  try {
    const raw = localStorage.getItem("tavila_service_requests_v1");
    const list = raw ? (JSON.parse(raw) as unknown[]) : [];
    return list as LocalRequest[];
  } catch {
    return [];
  }
};

const formatWhen = (iso: string): string => {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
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

export default function ServiceRequestsCard() {
  const configured = isDatabaseConfigured();
  const [local, setLocal] = useState<LocalRequest[]>([]);
  const [rows, setRows] = useState<ServiceRequestRow[]>([]);
  const [staffEmail, setStaffEmail] = useState<string | null>(null);
  const [emailInput, setEmailInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const governorateNames = useMemo(() => {
    const geo = readGeo();
    return (id: string) => findGovernorate(geo, id)?.name || id;
  }, []);

  const loadRows = useCallback(async () => {
    const result = await fetchServiceRequests();
    if (result.error) {
      setError(
        result.error === "not_configured"
          ? ""
          : "مش قادر أقرأ الطلبات دلوقتي. اتأكد من الاتصال ومن إنك داخل بحساب موظف."
      );
      setRows([]);
      return;
    }
    setError("");
    setRows(result.rows);
  }, []);

  useEffect(() => {
    setLocal(readLocalRequests());
    if (!configured) return;
    void (async () => {
      const email = await readStaffEmail();
      setStaffEmail(email);
      if (email) await loadRows();
    })();
    const stop = watchStaffAuth((email) => {
      setStaffEmail(email);
      if (email) {
        setMessage("");
        void loadRows();
      } else {
        setRows([]);
      }
    });
    return stop;
  }, [configured, loadRows]);

  const handleSignIn = async () => {
    if (!emailInput.trim()) return;
    setBusy(true);
    setMessage("");
    setError("");
    const result = await sendStaffSignInLink(
      emailInput,
      `${window.location.origin}/staff`
    );
    setBusy(false);
    if (!result.ok) {
      setError(
        result.reason === "not_configured"
          ? ""
          : "مش قادر أبعت اللينك. اتأكد من الإيميل وجرب تاني."
      );
      return;
    }
    setMessage(
      "بعتنا لينك دخول على الإيميل ده. افتحه من نفس المتصفح وهتلاقي الطلبات هنا."
    );
  };

  const handleSignOut = async () => {
    await staffSignOut();
    setStaffEmail(null);
    setRows([]);
  };

  return (
    <div className="bg-white border border-tavila-border rounded-2xl p-4 sm:p-5 space-y-3">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h3 className="font-extrabold text-sm sm:text-base">طلبات الخدمة الواردة</h3>
          <p className="text-xs text-tavila-muted mt-1 leading-relaxed">
            دي الطلبات اللي العملاء بيبعتوها من صفحة «اطلب صنايعي» في المتجر. الطلبات
            بتيجي من أي موبايل، والقراءة للموظفين بس بعد الدخول.
          </p>
        </div>
        {configured && staffEmail ? (
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[11px] text-tavila-muted" dir="ltr">
              {staffEmail}
            </span>
            <button
              type="button"
              onClick={() => void loadRows()}
              className="px-3 py-1.5 rounded-xl border border-tavila-border bg-white hover:bg-tavila-bg text-xs font-bold transition"
            >
              تحديث
            </button>
            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="px-3 py-1.5 rounded-xl border border-tavila-border bg-white hover:bg-tavila-bg text-xs font-bold transition"
            >
              خروج
            </button>
          </div>
        ) : null}
      </div>

      {!configured ? (
        <div className="text-xs text-tavila-muted leading-relaxed">
          قاعدة البيانات مش متوصلة على النسخة دي، فالطلبات اللي تحت محفوظة على الجهاز
          ده بس ومش بتوصل لحد تاني.
        </div>
      ) : null}

      {configured && !staffEmail ? (
        <div className="space-y-2">
          <label className="block text-xs font-bold text-tavila-muted">
            دخول الموظفين
          </label>
          <div className="flex gap-2 flex-wrap">
            <input
              type="email"
              value={emailInput}
              onChange={(event) => setEmailInput(event.target.value)}
              placeholder="إيميل الموظف"
              dir="ltr"
              className="flex-1 min-w-[200px] border border-tavila-border rounded-xl px-3 py-2 text-sm"
            />
            <button
              type="button"
              onClick={() => void handleSignIn()}
              disabled={busy || !emailInput.trim()}
              className="px-3 py-2 rounded-xl bg-tavila-green text-white text-xs font-bold disabled:opacity-50"
            >
              ابعتلي لينك دخول
            </button>
          </div>
          <p className="text-[11px] text-tavila-muted leading-relaxed">
            من غير دخول، الطلبات اللي على الجهاز ده بس هي اللي بتظهر.
          </p>
        </div>
      ) : null}

      {message ? <div className="text-xs text-tavila-green font-bold">{message}</div> : null}
      {error ? <div className="text-xs text-red-600 font-bold">{error}</div> : null}

      {configured && staffEmail ? (
        rows.length === 0 ? (
          <div className="text-xs text-tavila-muted">مفيش طلبات خدمة لسه.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm text-right border-collapse min-w-[720px]">
              <thead>
                <tr className="bg-tavila-bg text-tavila-muted border-b border-tavila-border">
                  <th className="p-2">الطلب</th>
                  <th className="p-2">المهنة</th>
                  <th className="p-2">العميل</th>
                  <th className="p-2">الموبايل</th>
                  <th className="p-2">العنوان</th>
                  <th className="p-2">المحافظة</th>
                  <th className="p-2">الميعاد</th>
                  <th className="p-2">وصل إمتى</th>
                  <th className="p-2">الحالة</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.id} className="border-b border-tavila-bg">
                    <td className="p-2 font-bold whitespace-nowrap">{row.ref}</td>
                    <td className="p-2 whitespace-nowrap">{row.trade}</td>
                    <td className="p-2">{row.customer_name}</td>
                    <td className="p-2 whitespace-nowrap" dir="ltr">
                      {row.mobile}
                    </td>
                    <td className="p-2">{row.address}</td>
                    <td className="p-2 whitespace-nowrap">{governorateNames(row.governorate_id)}</td>
                    <td className="p-2 whitespace-nowrap">{row.preferred_time || "—"}</td>
                    <td className="p-2 whitespace-nowrap">{formatWhen(row.created_at)}</td>
                    <td className="p-2 whitespace-nowrap">{row.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      ) : null}

      {(!configured || !staffEmail) && local.length > 0 ? (
        <div className="space-y-2">
          <div className="text-[11px] font-bold text-tavila-muted">
            طلبات محفوظة على الجهاز ده ({local.length})
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-right border-collapse min-w-[560px]">
              <thead>
                <tr className="bg-tavila-bg text-tavila-muted border-b border-tavila-border">
                  <th className="p-2">الطلب</th>
                  <th className="p-2">المهنة</th>
                  <th className="p-2">العميل</th>
                  <th className="p-2">الموبايل</th>
                  <th className="p-2">العنوان</th>
                  <th className="p-2">الميعاد</th>
                </tr>
              </thead>
              <tbody>
                {local.map((request) => (
                  <tr key={request.id} className="border-b border-tavila-bg">
                    <td className="p-2 font-bold whitespace-nowrap">{request.id}</td>
                    <td className="p-2 whitespace-nowrap">{request.trade}</td>
                    <td className="p-2">{request.name}</td>
                    <td className="p-2 whitespace-nowrap" dir="ltr">
                      {request.phone}
                    </td>
                    <td className="p-2">{request.address}</td>
                    <td className="p-2 whitespace-nowrap">{request.when}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}
    </div>
  );
}
