import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  KeyRound,
  LogIn,
  LogOut,
  ShieldAlert
} from 'lucide-react';
import {
  LOGIN_TOKEN_MESSAGES,
  PARTNER_KIND_LABELS,
  SUBSCRIPTION_HEALTH_LABELS,
  SUBSCRIPTION_PLAN_LABELS,
  checkLoginToken,
  clearPartnerSession,
  formatDateShort,
  loginPartner,
  readApplications,
  readPartnerSession,
  savePartnerSession,
  setPartnerPassword,
  subscriptionHealth
} from './lib/partnerProgram';
import type {
  PartnerAccountRecord,
  PartnerApplicationRecord
} from './lib/partnerProgram';
import './design/partnerUi.css';

type LoginState =
  | { phase: 'checking' }
  | { phase: 'invalid'; message: string }
  | { phase: 'form'; account: PartnerAccountRecord }
  | { phase: 'saving'; account: PartnerAccountRecord }
  | { phase: 'done'; account: PartnerAccountRecord };

type EntryState =
  | { phase: 'login' }
  | { phase: 'home'; account: PartnerAccountRecord };

export default function PartnerLogin() {
  const token = useMemo(() => {
    try {
      return new URLSearchParams(window.location.search).get('t') || '';
    } catch {
      return '';
    }
  }, []);

  const [state, setState] = useState<LoginState>({ phase: 'checking' });
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');

  // دخول الشريك بكلمة المرور (من غير رابط)
  const [entry, setEntry] = useState<EntryState>({ phase: 'login' });
  const [username, setUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  useEffect(() => {
    if (!token) {
      const session = readPartnerSession();
      if (session) setEntry({ phase: 'home', account: session });
      return;
    }
    const check = checkLoginToken(token);
    if (check.ok) {
      setState({ phase: 'form', account: check.account });
      return;
    }
    setState({ phase: 'invalid', message: LOGIN_TOKEN_MESSAGES[check.reason] });
  }, [token]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (state.phase !== 'form') return;

    setError('');
    if (password.trim().length < 8) {
      setError('كلمة المرور لازم ٨ حروف أو أرقام على الأقل.');
      return;
    }
    if (password !== confirmPassword) {
      setError('كلمتين المرور مش متطابقتين.');
      return;
    }

    setState({ phase: 'saving', account: state.account });
    const result = await setPartnerPassword(token, password);
    if (!result.ok || !result.account) {
      setState({
        phase: 'invalid',
        message: LOGIN_TOKEN_MESSAGES.used
      });
      return;
    }
    setPassword('');
    setConfirmPassword('');
    setState({ phase: 'done', account: result.account });
  };

  const handleLogin = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    const result = await loginPartner(username, loginPassword);
    setLoggingIn(false);
    if (!result.ok || !result.account) {
      setLoginError(result.message || 'مش قادرين ندخلك دلوقتي.');
      return;
    }
    savePartnerSession(result.account.id);
    setLoginPassword('');
    setEntry({ phase: 'home', account: result.account });
  };

  const application: PartnerApplicationRecord | null =
    entry.phase === 'home'
      ? readApplications().find(
          (item) => item.id === entry.account.applicationId
        ) || null
      : null;
  const health = application
    ? subscriptionHealth(application.subscription, 7)
    : null;

  const title = token
    ? 'دخول الشريك وتعيين كلمة المرور'
    : entry.phase === 'home'
      ? 'حساب الشريك'
      : 'دخول الشريك';

  const subtitle = token
    ? 'حدّد كلمة المرور مرة واحدة، والرابط بيتقفل بعد الحفظ.'
    : entry.phase === 'home'
      ? 'بياناتك واشتراكك وكود التفعيل في مكان واحد.'
      : 'ادخل باسم المستخدم وكلمة المرور اللي حددتهم بعد الموافقة.';

  return (
    <main dir="rtl" lang="ar" className="tv-page">
      <div className="tv-auth">
        <header className="tv-auth-head">
          <span className="tv-mark">ت</span>
          <span className="tv-eyebrow">TAVILA PARTNER</span>
          <h1 className="tv-auth-title">{title}</h1>
          <p className="tv-auth-sub">{subtitle}</p>
        </header>

        {/* ------- من غير رابط: تسجيل دخول باسم المستخدم وكلمة المرور ------- */}
        {!token && entry.phase === 'login' && (
          <section className="tv-card">
            <form onSubmit={handleLogin} className="tv-fields">
              {loginError && (
                <div className="tv-alert" role="alert">
                  <ShieldAlert size={17} style={{ flex: '0 0 auto', marginTop: 2 }} />
                  <span>{loginError}</span>
                </div>
              )}

              <label className="tv-field">
                <span className="tv-label">اسم المستخدم</span>
                <input
                  className="tv-input tv-input--ltr"
                  type="text"
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  placeholder="p00000012"
                  dir="ltr"
                  autoComplete="username"
                  disabled={loggingIn}
                />
              </label>

              <label className="tv-field">
                <span className="tv-label">كلمة المرور</span>
                <input
                  className="tv-input"
                  type="password"
                  value={loginPassword}
                  onChange={(event) => setLoginPassword(event.target.value)}
                  placeholder="كلمة المرور اللي حددتها"
                  autoComplete="current-password"
                  disabled={loggingIn}
                />
              </label>

              <button type="submit" className="tv-cta" disabled={loggingIn}>
                <LogIn size={17} />
                {loggingIn ? 'بندخل...' : 'دخول'}
              </button>
            </form>

            <p className="tv-footnote">
              أول مرة؟ استخدم رابط الدخول اللي وصلك على واتساب بعد الموافقة على
              طلبك. الرابط بيحدد كلمة المرور وبيتقفل بعد أول استخدام.
            </p>
          </section>
        )}

        {/* ------- لوحة الشريك بعد الدخول ------- */}
        {!token && entry.phase === 'home' && (
          <>
            <section className="tv-card">
              <div className="tv-account-row">
                <span className="tv-avatar">
                  {(entry.account.storeName || entry.account.name || 'ش')
                    .trim()
                    .charAt(0)}
                </span>
                <div style={{ minWidth: 0 }}>
                  <div className="tv-chip">{PARTNER_KIND_LABELS[entry.account.kind]}</div>
                  <div className="tv-account-name" style={{ marginTop: 4 }}>
                    {entry.account.storeName || entry.account.name}
                  </div>
                  <div className="tv-account-meta">{entry.account.username}</div>
                </div>
              </div>

              <div className="tv-kv">
                <span className="tv-kv-label">الرقم المرجعي</span>
                <span className="tv-kv-value" dir="ltr">
                  {entry.account.reference}
                </span>
              </div>
            </section>

            <section className="tv-card">
              <span className="tv-card-title">الاشتراك والتجديد</span>
              {application?.subscription ? (
                <>
                  <div className="tv-kv">
                    <span className="tv-kv-label">الخطة</span>
                    <span className="tv-kv-value">
                      {SUBSCRIPTION_PLAN_LABELS[application.subscription.plan]} — يتجدد{' '}
                      {formatDateShort(application.subscription.renewsAt)}
                    </span>
                  </div>
                  <span
                    className={
                      health === 'expired'
                        ? 'tv-chip tv-chip--bad'
                        : health === 'due_soon'
                          ? 'tv-chip tv-chip--warn'
                          : 'tv-chip'
                    }
                  >
                    {health ? SUBSCRIPTION_HEALTH_LABELS[health] : '-'}
                  </span>
                </>
              ) : (
                <span className="tv-hint">مفيش اشتراك متسجل على الحساب ده لسه.</span>
              )}
            </section>

            <section className="tv-card">
              <span className="tv-card-title">كود التفعيل بتاعك</span>
              <div className="tv-code-box">{application?.activationCode || '-'}</div>
              <span className="tv-hint">
                الكود بيتستخدم مرة واحدة في نموذج تسجيل الشريك على الموقع.
              </span>
            </section>

            <button
              type="button"
              className="tv-btn"
              onClick={() => {
                clearPartnerSession();
                setUsername('');
                setEntry({ phase: 'login' });
              }}
            >
              <LogOut size={15} />
              خروج
            </button>
          </>
        )}

        {/* ------- من رابط الدخول ------- */}
        {token && state.phase === 'checking' && (
          <section className="tv-card">
            <span className="tv-hint">بنتأكد من الرابط...</span>
          </section>
        )}

        {token && state.phase === 'invalid' && (
          <section className="tv-card">
            <div className="tv-alert" role="alert">
              <ShieldAlert size={17} style={{ flex: '0 0 auto', marginTop: 2 }} />
              <span>الرابط مش صالح</span>
            </div>
            <p className="tv-hint" style={{ fontSize: 13 }}>
              {state.message}
            </p>
            <button
              type="button"
              className="tv-btn"
              onClick={() => {
                window.location.href = '/partner/login';
              }}
            >
              <ArrowRight size={15} />
              دخول باسم المستخدم
            </button>
          </section>
        )}

        {token && (state.phase === 'form' || state.phase === 'saving') && (
          <section className="tv-card">
            <div className="tv-account-row">
              <span className="tv-avatar">
                {(state.account.storeName || state.account.name || 'ش')
                  .trim()
                  .charAt(0)}
              </span>
              <div style={{ minWidth: 0 }}>
                <div className="tv-chip">
                  {PARTNER_KIND_LABELS[state.account.kind]}
                </div>
                <div className="tv-account-name" style={{ marginTop: 4 }}>
                  {state.account.storeName || state.account.name}
                </div>
                <div className="tv-account-meta">{state.account.username}</div>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="tv-fields">
              <label className="tv-field">
                <span className="tv-label">كلمة المرور الجديدة</span>
                <input
                  className="tv-input"
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="٨ حروف أو أرقام على الأقل"
                  autoComplete="new-password"
                  disabled={state.phase === 'saving'}
                />
              </label>

              <label className="tv-field">
                <span className="tv-label">تأكيد كلمة المرور</span>
                <input
                  className="tv-input"
                  type="password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  placeholder="اكتبها تاني"
                  autoComplete="new-password"
                  disabled={state.phase === 'saving'}
                />
              </label>

              {error && (
                <div className="tv-alert" role="alert">
                  <ShieldAlert size={17} style={{ flex: '0 0 auto', marginTop: 2 }} />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                className="tv-cta"
                disabled={state.phase === 'saving'}
              >
                <KeyRound size={17} />
                {state.phase === 'saving'
                  ? 'بنجهز الحساب...'
                  : 'تعيين كلمة المرور وتفعيل الحساب'}
              </button>
            </form>

            <p className="tv-footnote">
              الرابط ده بيتقفل بعد ما تحفظ كلمة المرور، ومحدش من تافيلا بيشوفها.
            </p>
          </section>
        )}

        {token && state.phase === 'done' && (
          <section className="tv-card">
            <div className="tv-note tv-note--ok" role="status">
              <CheckCircle2 size={17} style={{ verticalAlign: 'middle' }} /> الحساب
              اتفعّل
            </div>
            <p className="tv-hint" style={{ fontSize: 13 }}>
              كلمة المرور اتحفظت باسم المستخدم{' '}
              <strong dir="ltr">{state.account.username}</strong>. الرابط ده خلص
              خلاص ومش هيفتح تاني.
            </p>
            <button
              type="button"
              className="tv-cta"
              onClick={() => {
                savePartnerSession(state.account.id);
                window.location.href = '/partner/login';
              }}
            >
              <LogIn size={17} />
              الدخول لحساب الشريك
            </button>
          </section>
        )}
      </div>
    </main>
  );
}
