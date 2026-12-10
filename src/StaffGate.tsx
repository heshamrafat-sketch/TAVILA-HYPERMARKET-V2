import React, { useEffect, useState } from "react";
import ControlCenter, { UserRole } from "./ControlCenter";
import "./staff.css";

export interface StaffAccount {
  id: string;
  name: string;
  role: UserRole;
  roleLabel: string;
  passcode: string;
}

const SESSION_STORAGE_KEY = "tavila_staff_session_v1";

// استبدل رموز الدخول (passcode) بقيم سرية خاصة بك قبل النشر الفعلي
export const STAFF_ACCOUNTS: StaffAccount[] = [
  {
    id: "gm-1",
    name: "هشام رأفت",
    role: "GM",
    roleLabel: "المدير العام (كامل الصلاحيات)",
    passcode: "GM-2026",
  },
  {
    id: "adm-1",
    name: "أدمن التشغيل",
    role: "ADMIN",
    roleLabel: "أدمن النظام والتشغيل",
    passcode: "ADM-2026",
  },
  {
    id: "cc-1",
    name: "سارة حسن",
    role: "CALL_CENTER",
    roleLabel: "الكول سنتر وخدمة العملاء",
    passcode: "CC-2026",
  },
  {
    id: "mrc-1",
    name: "سوق الضواحي",
    role: "MERCHANT",
    roleLabel: "التاجر / الشريك",
    passcode: "MRC-2026",
  },
  {
    id: "cur-1",
    name: "كريم سمير",
    role: "COURIER",
    roleLabel: "المندوب / التوصيل",
    passcode: "CUR-2026",
  },
];

interface StaffGateProps {
  onBackToStore?: () => void;
  initialRoleFilter?: UserRole;
}

export default function StaffGate({
  onBackToStore,
  initialRoleFilter,
}: StaffGateProps) {
  const availableAccounts = initialRoleFilter
    ? STAFF_ACCOUNTS.filter((acc) => acc.role === initialRoleFilter)
    : STAFF_ACCOUNTS;

  const [selectedAccountId, setSelectedAccountId] = useState<string>(
    availableAccounts[0]?.id ?? STAFF_ACCOUNTS[0].id
  );
  const [passcode, setPasscode] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [activeSession, setActiveSession] = useState<StaffAccount | null>(null);

  useEffect(() => {
    try {
      const savedId = sessionStorage.getItem(SESSION_STORAGE_KEY);
      if (!savedId) return;
      const found = STAFF_ACCOUNTS.find((a) => a.id === savedId);
      if (found) {
        setActiveSession(found);
      }
    } catch {
      // تجاهل أخطاء التخزين المؤقت
    }
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const account = STAFF_ACCOUNTS.find((a) => a.id === selectedAccountId);
    if (!account) {
      setErrorMsg("الحساب غير معتمد — تم رفض الدخول.");
      return;
    }
    if (passcode.trim() !== account.passcode) {
      setErrorMsg("رمز الدخول غير صحيح. هذه البوابة مخصصة للحسابات المعتمدة فقط.");
      return;
    }
    try {
      sessionStorage.setItem(SESSION_STORAGE_KEY, account.id);
    } catch {
      // تجاهل أخطاء التخزين المؤقت
    }
    setErrorMsg("");
    setPasscode("");
    setActiveSession(account);
  };

  const handleLogout = () => {
    try {
      sessionStorage.removeItem(SESSION_STORAGE_KEY);
    } catch {
      // تجاهل أخطاء التخزين المؤقت
    }
    setActiveSession(null);
  };

  if (activeSession) {
    return (
      <div className="staff-shell min-h-screen bg-tavila-bg text-tavila-text">
        <ControlCenter
          currentUserName={activeSession.name}
          currentRole={activeSession.role}
          onExit={handleLogout}
        />
      </div>
    );
  }

  return (
    <div
      dir="rtl"
      className="staff-shell min-h-screen bg-tavila-bg text-tavila-text flex items-center justify-center p-4"
    >
      <div className="w-full max-w-md bg-white border border-tavila-border rounded-2xl overflow-hidden shadow-tavila">
        <div className="bg-gradient-to-l from-tavila-green via-tavila-green to-tavila-text text-white p-5 space-y-1">
          <span className="inline-block bg-tavila-orange text-tavila-text text-xs font-extrabold px-3 py-1 rounded-full whitespace-nowrap">
            TAVILA STAFF GATE
          </span>
          <h1 className="text-lg sm:text-xl font-extrabold pt-1">
            بوابة دخول الإدارة والشركاء
          </h1>
          <p className="text-xs text-tavila-green-soft/85">
            وصول محمي بصلاحيات الدور؛ العملاء لا يملكون صلاحية الدخول إلى هذه اللوحات.
          </p>
        </div>

        <form onSubmit={handleLogin} className="p-5 space-y-4">
          <div>
            <label className="block text-xs font-bold text-tavila-text mb-1.5">
              اختر الحساب / الدور الوظيفي
            </label>
            <select
              value={selectedAccountId}
              onChange={(e) => {
                setSelectedAccountId(e.target.value);
                setErrorMsg("");
              }}
              className="w-full border border-tavila-border rounded-xl px-3 py-2.5 text-sm bg-white"
            >
              {availableAccounts.map((acc) => (
                <option key={acc.id} value={acc.id}>
                  {acc.name} — {acc.roleLabel}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-tavila-text mb-1.5">
              رمز الدخول السري
            </label>
            <input
              type="password"
              value={passcode}
              onChange={(e) => {
                setPasscode(e.target.value);
                setErrorMsg("");
              }}
              placeholder="أدخل رمز الدخول الخاص بالدور"
              className="w-full border border-tavila-border rounded-xl px-3 py-2.5 text-sm"
              required
            />
          </div>

          {errorMsg && (
            <div className="bg-tavila-orange-light border border-tavila-orange text-tavila-orange-dark text-xs font-bold rounded-xl p-3">
              {errorMsg}
            </div>
          )}

          <button
            type="submit"
            className="w-full bg-tavila-green hover:bg-tavila-green text-white font-extrabold py-2.5 rounded-xl text-sm transition whitespace-nowrap"
          >
            دخول إلى اللوحة المخصصة
          </button>

          {onBackToStore && (
            <button
              type="button"
              onClick={onBackToStore}
              className="w-full border border-tavila-border bg-tavila-bg hover:bg-tavila-bg text-tavila-text font-bold py-2 rounded-xl text-xs transition whitespace-nowrap"
            >
              العودة إلى واجهة المتجر
            </button>
          )}
        </form>
      </div>
    </div>
  );
}
