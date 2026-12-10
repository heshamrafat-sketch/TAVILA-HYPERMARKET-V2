// شاشة «المستخدمون والحسابات»: إنشاء حسابات الطاقم ومتابعتها.
// القاعدة اللي الشاشة بتفرضها: الحساب بيدخل في محافظة صاحبه بس، ومحدش ينشئ
// أدمن محافظة غير المدير العام. دي حدود الواجهة؛ الحماية الحقيقية على السيرفر.
import React, { useMemo, useState } from "react";
import { readGeo } from "../city/geo";
import {
  allAccounts,
  saveCreatedAccount,
  sha256Hex,
  type AccessAccount,
} from "./accounts";
import type { DoorSession } from "./session";
import {
  CREATEABLE_ROLES,
  GM_ONLY_ROLES,
  isGlobalScope,
  rolesCreatorCanMake,
  scopeAllows,
  scopeLabel,
  type CreateableRole,
} from "./scope";

const roleLabelFor = (account: AccessAccount): string => {
  if (account.panelRole === "CALL_CENTER") return "كول سنتر";
  if (account.role === "ADMIN") return "أدمن محافظة";
  const found = CREATEABLE_ROLES.find((item) => item.role === account.role);
  if (found) return found.label;
  if (account.role === "GM") return "المدير العام";
  if (account.role === "CUSTOMER") return "عميل";
  return account.role;
};

const randomCode = (prefix: string): string => {
  const digits = String(Math.floor(1000 + Math.random() * 9000));
  return `${prefix}-${digits}`;
};

const codePrefixFor = (role: CreateableRole): string => {
  switch (role.key) {
    case "MERCHANT":
      return "TVL-MER";
    case "PARTNER":
      return "TVL-PAR";
    case "COURIER":
      return "TVL-COU";
    case "SERVICE":
      return "TVL-SER";
    case "CALL_CENTER":
      return "TVL-CC";
    default:
      return "TVL-ADM";
  }
};

const codePrefixForAccount = (account: AccessAccount): string => {
  if (account.panelRole === "CALL_CENTER") return "TVL-CC";
  // الأدمن (بما فيهم أدمن المحافظة) ليه بادئة الأدمن، والكول سنتر ليه بادئته.
  if (account.role === "ADMIN") return "TVL-ADM";
  const found = CREATEABLE_ROLES.find((item) => item.role === account.role);
  if (found) return codePrefixFor(found);
  return "TVL-ADM";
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
  const allowedRoles = rolesCreatorCanMake(session.role);
  const [refresh, setRefresh] = useState(0);
  const [name, setName] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [roleKey, setRoleKey] = useState(allowedRoles[0]?.key ?? "MERCHANT");
  const [gmGovernorate, setGmGovernorate] = useState(geo.governorates[0]?.id ?? "");
  const [error, setError] = useState("");
  const [created, setCreated] = useState<{ name: string; code: string; role: string } | null>(null);
  const [resetResult, setResetResult] = useState<{ name: string; code: string } | null>(null);

  const rows = useMemo(() => {
    const accounts = allAccounts();
    return accounts
      .filter((account) => account.role !== "CUSTOMER")
      .filter((account) =>
        viewerIsGM ? true : scopeAllows(session.governorateIds, account.governorateIds?.[0])
      )
      .sort((a, b) => a.role.localeCompare(b.role));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refresh, session.governorateIds, viewerIsGM]);

  const chosenRole = allowedRoles.find((item) => item.key === roleKey) ?? allowedRoles[0];

  const create = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    setCreated(null);
    if (!chosenRole) {
      setError("مفيش دور متاح لحسابك.");
      return;
    }
    if (!name.trim()) {
      setError("اكتب اسم الحساب.");
      return;
    }
    // الحساب لازم يكون له محافظة: المدير العام بيختارها، وأدمن المحافظة بتتفرض عليه.
    const scope = viewerIsGM ? (gmGovernorate ? [gmGovernorate] : []) : session.governorateIds;
    if (scope.length === 0) {
      setError("اختار المحافظة الأول. مفيش حساب بدون محافظة.");
      return;
    }
    if (!viewerIsGM && chosenRole.key === "ADMIN") {
      setError("أدمن المحافظة بيتعمل من المدير العام بس.");
      return;
    }
    const id = `acc-${Date.now().toString(36)}`;
    const code = randomCode(codePrefixFor(chosenRole));
    const codeHash = await sha256Hex(`${id}:${code}`);
    const account: AccessAccount = {
      id,
      name: name.trim(),
      role: chosenRole.role,
      jobTitle: jobTitle.trim() || chosenRole.label,
      codeHash,
      panelRole: chosenRole.panelRole,
      governorateIds: scope,
    };
    saveCreatedAccount(account);
    setCreated({ name: account.name, code, role: chosenRole.label });
    setName("");
    setJobTitle("");
    setRefresh((value) => value + 1);
  };

  // إعادة تعيين الكود: الكود القديم بيتلغى، والجديد يظهر مرة واحدة وبصمته بس هي اللي تتخزن.
  const resetCode = async (account: AccessAccount) => {
    setError("");
    setCreated(null);
    const code = randomCode(codePrefixForAccount(account));
    const codeHash = await sha256Hex(`${account.id}:${code}`);
    saveCreatedAccount({ ...account, codeHash });
    setResetResult({ name: account.name, code });
    setRefresh((value) => value + 1);
  };

  return (
    <>
      <div className="back-bar">
        <span className="back-bar-title">المستخدمون والحسابات</span>
        <button type="button" className="back-bar-btn" onClick={onBack}>
          رجوع للبوابة
        </button>
      </div>

      <div className="door-card">
        <div className="door-band">
          <span className="door-chip">TAVILA</span>
          <div className="door-title">المستخدمون والحسابات</div>
          <div className="door-subtitle">
            كل حساب له دور واحد ومحافظة واحدة أو أكتر، ومش بيشوف غير اللي في نطاقه.
          </div>
        </div>

        <div className="door-body">
          <div className="door-note">
            نطاق حسابك: {scopeLabel(session.governorateIds, geo)}
            {isGlobalScope(session.governorateIds) ? " — المدير العام وحده بيشوف كل المحافظات." : ""}
          </div>

          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>الاسم</th>
                  <th>الدور</th>
                  <th>المحافظة</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((account) => (
                  <tr key={account.id}>
                    <td>
                      <div>{account.name}</div>
                      {account.role === "GM" ? null : (
                        <button
                          type="button"
                          className="acct-reset"
                          onClick={() => resetCode(account)}
                        >
                          إعادة تعيين الكود
                        </button>
                      )}
                    </td>
                    <td>{roleLabelFor(account)}</td>
                    <td>
                      {isGlobalScope(account.governorateIds)
                        ? "كل المحافظات"
                        : scopeLabel(account.governorateIds, geo)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="door-note">
            الكود ما ينفعش يظهر تاني بعد ما يتعرض مرة واحدة — محفوظ عندنا كبصمة بس.
            لو اتنسى، «إعادة تعيين الكود» بيولّد واحد جديد ويعرضه مرة واحدة.
          </div>

          {resetResult ? (
            <div className="door-note">
              كود جديد لـ «{resetResult.name}»:{" "}
              <strong dir="ltr">{resetResult.code}</strong> — الكود القديم بقى لاغي. ده آخر
              مرة يظهر فيها.
            </div>
          ) : null}

          <form onSubmit={create} className="space-y-3 pt-2">
            <div className="door-field">
              <span className="door-label">اسم الحساب</span>
              <input
                className="door-input"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="مثال: ماركت الشيخ زايد"
              />
            </div>
            <div className="door-field">
              <span className="door-label">المسمى</span>
              <input
                className="door-input"
                value={jobTitle}
                onChange={(event) => setJobTitle(event.target.value)}
                placeholder="اختياري"
              />
            </div>
            <div className="door-field">
              <span className="door-label">الدور</span>
              <select
                className="door-select"
                value={roleKey}
                onChange={(event) => setRoleKey(event.target.value)}
              >
                {allowedRoles.map((role) => (
                  <option key={role.key} value={role.key}>
                    {role.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="door-field">
              <span className="door-label">المحافظة</span>
              {viewerIsGM ? (
                <select
                  className="door-select"
                  value={gmGovernorate}
                  onChange={(event) => setGmGovernorate(event.target.value)}
                >
                  {geo.governorates.map((governorate) => (
                    <option key={governorate.id} value={governorate.id}>
                      {governorate.name}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  className="door-input"
                  value={scopeLabel(session.governorateIds, geo)}
                  readOnly
                />
              )}
            </div>
            {!viewerIsGM && (
              <div className="door-note">
                بتقدر تنشئ تجار ومندوبين وشركاء ومزوّدي خدمة وكول سنتر في محافظتك بس.
                أدمن المحافظة بيتعمل من المدير العام.
              </div>
            )}
            {error ? <div className="door-error">{error}</div> : null}
            <button type="submit" className="door-btn">
              إنشاء الحساب
            </button>
          </form>

          {created ? (
            <div className="door-note">
              الحساب «{created.name}» ({created.role}) اتعمل. رمز الدخول:{" "}
              <strong dir="ltr">{created.code}</strong> — يظهر مرة واحدة هنا، ومحفوظ عندنا
              كبصمة بس. لحد ما يتحوّل الدخول لـ Supabase Auth، الرمز ده للتجربة على الجهاز.
            </div>
          ) : null}
        </div>
      </div>
    </>
  );
}
