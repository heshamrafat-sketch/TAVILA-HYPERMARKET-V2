import React, { useEffect, useMemo, useState } from "react";
import type { DoorDef } from "./roles";
import {
  accountsForRole,
  verifyAccessCode,
  type AccessAccount,
} from "./accounts";
import {
  MAX_ATTEMPTS,
  readAttempts,
  registerFailure,
  resetAttempts,
} from "./session";

interface DoorScreenProps {
  door: DoorDef;
  onSignedIn: (account: AccessAccount) => void;
  onBackToStore: () => void;
  onOpenIndex: () => void;
}

export default function DoorScreen({
  door,
  onSignedIn,
  onBackToStore,
  onOpenIndex,
}: DoorScreenProps) {
  const accounts = useMemo(() => accountsForRole(door.role), [door.role]);
  const [accountId, setAccountId] = useState<string>(accounts[0]?.id ?? "");
  const [code, setCode] = useState("");
  const [showCode, setShowCode] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [lockedUntil, setLockedUntil] = useState(0);
  const [clock, setClock] = useState(Date.now());

  const account =
    accounts.find((item) => item.id === accountId) ?? accounts[0] ?? null;

  useEffect(() => {
    const timer = window.setInterval(() => setClock(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    setCode("");
    setError("");
    if (account) setLockedUntil(readAttempts(account.id).lockedUntil);
  }, [accountId, account]);

  const locked = lockedUntil > clock;
  const secondsLeft = locked ? Math.ceil((lockedUntil - clock) / 1000) : 0;

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!account || busy || locked) return;
    setBusy(true);
    setError("");
    try {
      const ok = await verifyAccessCode(account, code);
      if (ok) {
        resetAttempts(account.id);
        setCode("");
        onSignedIn(account);
        return;
      }
      const state = registerFailure(account.id);
      if (state.lockedUntil) {
        setLockedUntil(state.lockedUntil);
        setError(
          `تم قفل البوابة دقيقة واحدة بعد ${MAX_ATTEMPTS} محاولات خاطئة. حاول بعد قليل.`
        );
      } else {
        setError(
          `رمز الدخول غير صحيح. المحاولات المتبقية: ${Math.max(
            0,
            MAX_ATTEMPTS - state.count
          )} من ${MAX_ATTEMPTS}.`
        );
      }
      setCode("");
    } catch {
      setError("تعذر التحقق من رمز الدخول على هذا المتصفح. حاول مرة أخرى.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div dir="rtl" lang="ar" className="door-shell">
      <div className="door-wrap">
        <div className="door-card">
          <div className="door-band">
            <span className="door-chip">TAVILA</span>
            <div className="door-band-head">
              <span className="door-monogram">{door.monogram}</span>
              <div>
                <div className="door-title">{door.title}</div>
                <div className="door-subtitle">{door.subtitle}</div>
              </div>
            </div>
          </div>

          <form className="door-body" onSubmit={handleSubmit}>
            {accounts.length === 0 && (
              <div className="door-error">
                لا يوجد حساب مفعّل لهذا الدور بعد. تواصل مع الإدارة لإنشاء الحساب.
              </div>
            )}

            {account && accounts.length === 1 && (
              <div className="door-field">
                <span className="door-label">الحساب</span>
                <div className="door-account-chip">
                  <span
                    className="door-tile-mono"
                    style={{
                      background: door.accentSoft,
                      color: door.accent,
                      width: 32,
                      height: 32,
                      borderRadius: 10,
                      fontSize: 14,
                    }}
                  >
                    {door.monogram}
                  </span>
                  <div>
                    <div className="door-account-name">{account.name}</div>
                    <div className="door-account-job">{account.jobTitle}</div>
                  </div>
                </div>
              </div>
            )}

            {accounts.length > 1 && (
              <div className="door-field">
                <label className="door-label" htmlFor={`account-${door.slug}`}>
                  الحساب
                </label>
                <select
                  id={`account-${door.slug}`}
                  className="door-select"
                  value={accountId}
                  onChange={(event) => setAccountId(event.target.value)}
                >
                  {accounts.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name} — {item.jobTitle}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="door-field">
              <label className="door-label" htmlFor={`code-${door.slug}`}>
                كود الدخول
              </label>
              <input
                id={`code-${door.slug}`}
                className="door-input"
                type={showCode ? "text" : "password"}
                value={code}
                onChange={(event) => {
                  setCode(event.target.value);
                  setError("");
                }}
                placeholder="TVL-XXX-0000"
                autoComplete="off"
                inputMode="text"
                spellCheck={false}
                disabled={locked}
                required
              />
              <button
                type="button"
                className="door-btn door-btn-ghost"
                onClick={() => setShowCode((prev) => !prev)}
              >
                {showCode ? "إخفاء الكود" : "إظهار الكود"}
              </button>
            </div>

            {locked && (
              <div className="door-error">
                البوابة مقفلة مؤقتاً. المحاولة متاحة بعد {secondsLeft} ثانية.
              </div>
            )}

            {!locked && error && <div className="door-error">{error}</div>}

            <button
              type="submit"
              className="door-btn"
              disabled={busy || locked || !account || !code.trim()}
            >
              {busy ? "جارٍ التحقق…" : "دخول"}
            </button>

            <div className="door-note">
              كل دور له بوابته وحسابه. الدخول محمي بكود خاص بالحساب، ويُقفل
              تلقائياً بعد {MAX_ATTEMPTS} محاولات خاطئة.
            </div>
          </form>
        </div>

        <div className="door-foot">
          <button type="button" className="door-btn door-btn-ghost" onClick={onOpenIndex}>
            كل أبواب الدخول
          </button>
          <button type="button" className="door-btn door-btn-ghost" onClick={onBackToStore}>
            العودة إلى المتجر
          </button>
        </div>
      </div>
    </div>
  );
}
