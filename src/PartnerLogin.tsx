import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, KeyRound, ShieldAlert, ArrowRight, LogOut } from 'lucide-react';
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

type LoginState =
  | { phase: 'checking' }
  | { phase: 'invalid'; message: string }
  | { phase: 'form'; account: PartnerAccountRecord }
  | { phase: 'saving'; account: PartnerAccountRecord }
  | { phase: 'done'; account: PartnerAccountRecord };

type EntryState =
  | { phase: 'login' }
  | { phase: 'home'; account: PartnerAccountRecord };

const fieldStyle: React.CSSProperties = {
  width: '100%',
  boxSizing: 'border-box',
  padding: '13px 14px',
  border: '1px solid #e5e7eb',
  borderRadius: 12,
  background: '#fff',
  color: '#252525',
  fontSize: 15,
  lineHeight: 1.5,
  outlineColor: '#14532d'
};

const cardStyle: React.CSSProperties = {
  background: '#fff',
  border: '1px solid #edf0eb',
  borderRadius: 18,
  padding: '18px 16px',
  boxShadow: '0 5px 18px rgba(20, 83, 45, 0.045)'
};

const errorBoxStyle: React.CSSProperties = {
  margin: 0,
  color: '#b91c1c',
  background: '#fef2f2',
  border: '1px solid #fecaca',
  borderRadius: 10,
  padding: '9px 11px',
  fontSize: 12.5,
  lineHeight: 1.8
};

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

  return (
    <main
      dir="rtl"
      style={{
        width: '100%',
        maxWidth: 560,
        boxSizing: 'border-box',
        margin: '0 auto',
        padding: '22px 16px 40px',
        color: '#252525',
        background: '#fffaf6',
        minHeight: '100vh'
      }}
    >
      <div style={{ marginBottom: 18 }}>
        <div style={{ color: '#c2410c', fontSize: 12, fontWeight: 800 }}>
          TAVILA HYPERMARKET
        </div>
        <h1
          style={{
            color: '#14532d',
            fontSize: 'clamp(21px, 6vw, 28px)',
            margin: '6px 0 0',
            fontWeight: 900,
            lineHeight: 1.35
          }}
        >
          {token
            ? 'دخول الشريك وتعيين كلمة المرور'
            : entry.phase === 'home'
              ? 'حساب الشريك'
              : 'دخول الشريك'}
        </h1>
      </div>

      {/* ------- من غير رابط: تسجيل دخول باسم المستخدم وكلمة المرور ------- */}
      {!token && entry.phase === 'login' && (
        <section style={cardStyle}>
          <form onSubmit={handleLogin} style={{ display: 'grid', gap: 10 }}>
            <label style={{ fontSize: 13, fontWeight: 800, color: '#374151' }}>
              اسم المستخدم
              <input
                type="text"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                placeholder="زي p00000012"
                dir="ltr"
                autoComplete="username"
                disabled={loggingIn}
                style={{ ...fieldStyle, marginTop: 7 }}
              />
            </label>

            <label style={{ fontSize: 13, fontWeight: 800, color: '#374151' }}>
              كلمة المرور
              <input
                type="password"
                value={loginPassword}
                onChange={(event) => setLoginPassword(event.target.value)}
                placeholder="كلمة المرور اللي حددتها"
                autoComplete="current-password"
                disabled={loggingIn}
                style={{ ...fieldStyle, marginTop: 7 }}
              />
            </label>

            {loginError && (
              <p role="alert" style={errorBoxStyle}>
                {loginError}
              </p>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              style={{
                marginTop: 4,
                minHeight: 50,
                borderRadius: 13,
                border: 0,
                background: loggingIn
                  ? '#b8b8b8'
                  : 'linear-gradient(135deg, #f97316, #ea580c)',
                color: '#fff',
                fontSize: 15,
                fontWeight: 900
              }}
            >
              {loggingIn ? 'بندخل...' : 'دخول'}
            </button>
          </form>

          <p
            style={{
              margin: '12px 0 0',
              color: '#777',
              fontSize: 11.5,
              lineHeight: 1.9
            }}
          >
            أول مرة؟ استخدم رابط الدخول اللي وصلك على واتساب بعد الموافقة على
            طلبك. الرابط بيحدد كلمة المرور وبيتقفل بعد أول استخدام.
          </p>
        </section>
      )}

      {/* ------- لوحة الشريك بعد الدخول ------- */}
      {!token && entry.phase === 'home' && (
        <section style={{ display: 'grid', gap: 12 }}>
          <div style={{ ...cardStyle, display: 'grid', gap: 6 }}>
            <div style={{ fontSize: 12, color: '#166534', fontWeight: 800 }}>
              {PARTNER_KIND_LABELS[entry.account.kind]}
            </div>
            <div style={{ fontSize: 17, fontWeight: 900 }}>
              {entry.account.storeName || entry.account.name}
            </div>
            <div style={{ fontSize: 12.5, color: '#4b5563' }} dir="ltr">
              {entry.account.username}
            </div>
            <div style={{ fontSize: 12.5, color: '#4b5563' }}>
              الرقم المرجعي: <strong dir="ltr">{entry.account.reference}</strong>
            </div>
          </div>

          <div style={{ ...cardStyle, display: 'grid', gap: 6 }}>
            <div style={{ fontSize: 13.5, fontWeight: 900 }}>
              الاشتراك والتجديد
            </div>
            {application?.subscription ? (
              <>
                <div style={{ fontSize: 12.5, color: '#4b5563' }}>
                  الاشتراك {SUBSCRIPTION_PLAN_LABELS[application.subscription.plan]} — يتجدد{' '}
                  {formatDateShort(application.subscription.renewsAt)}
                </div>
                <div
                  style={{
                    justifySelf: 'start',
                    fontSize: 12,
                    fontWeight: 800,
                    color:
                      health === 'expired'
                        ? '#b91c1c'
                        : health === 'due_soon'
                          ? '#c2410c'
                          : '#166534',
                    background:
                      health === 'expired'
                        ? '#fef2f2'
                        : health === 'due_soon'
                          ? '#fff0e5'
                          : '#f0fdf4',
                    border: '1px solid #f1e5dc',
                    borderRadius: 999,
                    padding: '4px 10px'
                  }}
                >
                  {health ? SUBSCRIPTION_HEALTH_LABELS[health] : '-'}
                </div>
              </>
            ) : (
              <div style={{ fontSize: 12.5, color: '#777' }}>
                مفيش اشتراك متسجل على الحساب ده لسه.
              </div>
            )}
          </div>

          <div style={{ ...cardStyle, display: 'grid', gap: 6 }}>
            <div style={{ fontSize: 13.5, fontWeight: 900 }}>
              كود التفعيل بتاعك
            </div>
            <div
              dir="ltr"
              style={{
                fontSize: 16,
                fontWeight: 900,
                letterSpacing: 1,
                color: '#14532d'
              }}
            >
              {application?.activationCode || '-'}
            </div>
            <div style={{ fontSize: 12, color: '#777', lineHeight: 1.8 }}>
              الكود بيتستخدم مرة واحدة في نموذج تسجيل الشريك على الموقع.
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              clearPartnerSession();
              setUsername('');
              setEntry({ phase: 'login' });
            }}
            style={{
              justifySelf: 'start',
              padding: '11px 16px',
              borderRadius: 11,
              border: '1px solid #14532d',
              background: '#fff',
              color: '#14532d',
              fontWeight: 800,
              fontSize: 13.5
            }}
          >
            <LogOut size={15} style={{ verticalAlign: 'middle' }} /> خروج
          </button>
        </section>
      )}

      {/* ------- من رابط الدخول ------- */}
      {token && state.phase === 'checking' && (
        <p style={{ color: '#777', fontSize: 13 }}>بنتأكد من الرابط...</p>
      )}

      {token && state.phase === 'invalid' && (
        <section
          style={{
            background: '#fff',
            border: '1px solid #fca5a5',
            borderRadius: 16,
            padding: '18px 16px',
            display: 'grid',
            gap: 10
          }}
        >
          <strong
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              color: '#b91c1c',
              fontSize: 15
            }}
          >
            <ShieldAlert size={19} /> الرابط مش صالح
          </strong>
          <p style={{ margin: 0, color: '#4b5563', fontSize: 13.5, lineHeight: 1.9 }}>
            {state.message}
          </p>
          <button
            type="button"
            onClick={() => {
              window.location.href = '/partner/login';
            }}
            style={{
              justifySelf: 'start',
              marginTop: 4,
              padding: '11px 16px',
              borderRadius: 11,
              border: '1px solid #14532d',
              background: '#fff',
              color: '#14532d',
              fontWeight: 800,
              fontSize: 13.5
            }}
          >
            <ArrowRight size={15} style={{ verticalAlign: 'middle' }} /> دخول باسم
            المستخدم
          </button>
        </section>
      )}

      {token && (state.phase === 'form' || state.phase === 'saving') && (
        <section style={cardStyle}>
          <div
            style={{
              background: '#f0fdf4',
              border: '1px solid #bbf7d0',
              borderRadius: 12,
              padding: '11px 12px',
              marginBottom: 14
            }}
          >
            <div style={{ fontSize: 12, color: '#166534', fontWeight: 800 }}>
              {PARTNER_KIND_LABELS[state.account.kind]}
            </div>
            <div style={{ fontSize: 14.5, fontWeight: 900, marginTop: 2 }}>
              {state.account.storeName || state.account.name}
            </div>
            <div style={{ fontSize: 12, color: '#4b5563', marginTop: 3 }} dir="ltr">
              {state.account.username}
            </div>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 10 }}>
            <label style={{ fontSize: 13, fontWeight: 800, color: '#374151' }}>
              كلمة المرور الجديدة
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="٨ حروف أو أرقام على الأقل"
                autoComplete="new-password"
                disabled={state.phase === 'saving'}
                style={{ ...fieldStyle, marginTop: 7 }}
              />
            </label>

            <label style={{ fontSize: 13, fontWeight: 800, color: '#374151' }}>
              تأكيد كلمة المرور
              <input
                type="password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder="اكتبها تاني"
                autoComplete="new-password"
                disabled={state.phase === 'saving'}
                style={{ ...fieldStyle, marginTop: 7 }}
              />
            </label>

            {error && (
              <p role="alert" style={errorBoxStyle}>
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={state.phase === 'saving'}
              style={{
                marginTop: 4,
                minHeight: 50,
                borderRadius: 13,
                border: 0,
                background:
                  state.phase === 'saving'
                    ? '#b8b8b8'
                    : 'linear-gradient(135deg, #f97316, #ea580c)',
                color: '#fff',
                fontSize: 15,
                fontWeight: 900,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8
              }}
            >
              <KeyRound size={17} />
              {state.phase === 'saving'
                ? 'بنجهز الحساب...'
                : 'تعيين كلمة المرور وتفعيل الحساب'}
            </button>

            <p
              style={{
                margin: '2px 0 0',
                color: '#777',
                fontSize: 11.5,
                lineHeight: 1.9
              }}
            >
              الرابط ده بيتقفل بعد ما تحفظ كلمة المرور، ومحدش من تافيلا بيشوفها.
            </p>
          </form>
        </section>
      )}

      {token && state.phase === 'done' && (
        <section
          style={{
            background: '#fff',
            border: '1px solid #bbf7d0',
            borderRadius: 18,
            padding: '18px 16px',
            display: 'grid',
            gap: 10
          }}
        >
          <strong
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              color: '#166534',
              fontSize: 16
            }}
          >
            <CheckCircle2 size={20} /> الحساب اتفعّل
          </strong>
          <p style={{ margin: 0, color: '#4b5563', fontSize: 13.5, lineHeight: 1.9 }}>
            كلمة المرور اتحفظت باسم المستخدم{' '}
            <strong dir="ltr">{state.account.username}</strong>. الرابط ده خلص
            خلاص ومش هيفتح تاني.
          </p>
          <button
            type="button"
            onClick={() => {
              savePartnerSession(state.account.id);
              window.location.href = '/partner/login';
            }}
            style={{
              justifySelf: 'start',
              marginTop: 4,
              padding: '12px 16px',
              borderRadius: 11,
              border: 'none',
              background: '#14532d',
              color: '#fff',
              fontWeight: 800,
              fontSize: 13.5
            }}
          >
            الدخول لحساب الشريك
          </button>
        </section>
      )}
    </main>
  );
}
