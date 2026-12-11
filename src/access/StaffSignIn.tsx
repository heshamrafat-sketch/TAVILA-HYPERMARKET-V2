// دخول الطاقم: إيميل وكلمة سر لحساب حقيقي على Supabase. مفيش أكواد في الصفحة.
// الشكل بس هنا؛ الدخول والصلاحيات زي ما هما في staffAuth وRolePortal.
import React, { useState } from "react";
import { ArrowLeft, KeyRound, LogIn, Mail, ShieldCheck } from "lucide-react";
import { signInStaff } from "./staffAuth";
import { sendStaffSignInLink } from "../services/serviceRequests";
import type { DoorDef } from "./roles";

export default function StaffSignIn({
  door,
  onSignedIn,
  onBackToStore,
  onOpenIndex,
  initialError,
}: {
  door: DoorDef;
  onSignedIn: (email: string, password: string) => Promise<void>;
  onBackToStore: () => void;
  onOpenIndex: () => void;
  initialError?: string;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(initialError ?? "");
  const [linkState, setLinkState] = useState<"idle" | "sending" | "sent">("idle");

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!email.trim() || !password) return;
    setBusy(true);
    setError("");
    const result = await signInStaff(email, password);
    if (!result.ok) {
      setBusy(false);
      setError(
        result.reason === "not_configured"
          ? "الدخول بالحساب مش متوصل على النسخة دي."
          : "الإيميل أو كلمة السر مش صح."
      );
      return;
    }
    await onSignedIn(email, password);
    setBusy(false);
  };

  const sendLink = async () => {
    if (!email.trim()) {
      setError("اكتب إيميل الحساب الأول.");
      return;
    }
    setLinkState("sending");
    setError("");
    const target = `${window.location.origin}/enter/${door.slug}`;
    const result = await sendStaffSignInLink(email, target);
    if (!result.ok) {
      setLinkState("idle");
      setError(
        result.reason === "not_configured"
          ? "الدخول بالحساب مش متوصل على النسخة دي."
          : "الرابط ما اتبعتش. اتأكد من الإيميل وجرّب تاني."
      );
      return;
    }
    setLinkState("sent");
  };

  return (
    <div dir="rtl" lang="ar" className="door-shell">
      <div className="door-wrap">
        <div className="door-brandbar">
          <span className="door-brandmark">ت</span>
          <div className="door-brandtext">
            <span className="door-brandname">تافيلا</span>
            <span className="door-brandsub">TAVILA</span>
          </div>
        </div>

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

          <form className="door-body" onSubmit={submit}>
            {error ? (
              <div className="door-error" role="alert">
                {error}
              </div>
            ) : null}

            <label className="door-field">
              <span className="door-label">إيميل الحساب</span>
              <input
                className="door-input"
                type="email"
                dir="ltr"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="username"
                inputMode="email"
                placeholder="name@tavila.com"
                disabled={busy}
              />
            </label>

            <label className="door-field">
              <span className="door-label">كلمة السر</span>
              <input
                className="door-input"
                type="password"
                dir="ltr"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
                placeholder="••••••••"
                disabled={busy}
              />
            </label>

            <button
              type="submit"
              className="door-btn"
              disabled={busy || !email.trim() || !password}
            >
              <LogIn size={17} />
              {busy ? "جارٍ الدخول…" : "دخول"}
            </button>

            <button
              type="button"
              className="door-btn door-btn-ghost"
              onClick={() => void sendLink()}
              disabled={linkState === "sending"}
            >
              <Mail size={15} />
              {linkState === "sent"
                ? "الرابط اتبعت — بص على إيميلك"
                : "ابعتلي رابط دخول على الإيميل"}
            </button>

            <div className="door-note">
              الدخول بحساب الطاقم اللي اتعمل على النظام، والدور والمحافظة بييجوا
              من الحساب نفسه. مفيش أكواد دخول محفوظة في الصفحة، ولو ما عندكش
              كلمة سر استخدم رابط الإيميل.
            </div>
          </form>

          <div className="door-foot">
            <button type="button" className="door-btn door-btn-ghost" onClick={onOpenIndex}>
              <KeyRound size={14} />
              كل أبواب الدخول
            </button>
            <button type="button" className="door-btn door-btn-ghost" onClick={onBackToStore}>
              <ShieldCheck size={14} />
              العودة إلى المتجر
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
