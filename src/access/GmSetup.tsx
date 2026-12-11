// شاشة تعيين كود المدير العام: الكود بيتحول لبصمة على السيرفر (دالة gm-unlock)
// ومش بيتخزن ولا بيتقارن في المتصفح. الشاشة محتاجة جلسة حساب المالك.
import React, { useEffect, useState } from 'react';
import { ChevronLeft } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { supabaseUrl, supabaseAnonKey } from '../lib/supabaseEnv';
import './access.css';

const endpoint = `${supabaseUrl}/functions/v1/gm-unlock`;

type State =
  | { kind: 'checking' }
  | { kind: 'no-session' }
  | { kind: 'ready'; email: string }
  | { kind: 'ready-token' }
  | { kind: 'saving' }
  | { kind: 'saved' }
  | { kind: 'error'; message: string };

const messageFor = (code: string): string => {
  switch (code) {
    case 'pin_too_short':
      return 'الكود لازم ٦ حروف أو أرقام على الأقل.';
    case 'forbidden':
      return 'الحساب اللي داخل مش حساب المالك المعتمد، فمش مسموح له يعيّن الكود.';
    case 'unauthorized':
      return 'الجلسة خلصت. سجّل دخول تاني بحساب المالك.';
    case 'invalid_token':
      return 'اللينك ده اتستخدم قبل كده أو انتهت مدته. محتاج لينك جديد من المسؤول.';
    case 'bad_body':
      return 'البيانات مش مكتملة، جرّب تاني.';
    case 'store_failed':
    case 'read_failed':
      return 'حصلت مشكلة في السيرفر وأنا بحفظ. ما اتحفظش حاجة، جرّب تاني.';
    default:
      return 'مش عارف أحفظ الكود دلوقتي. جرّب تاني بعد شوية.';
  }
};

export default function GmSetup({
  onBack,
}: {
  onBack: () => void;
}) {
  const [state, setState] = useState<State>({ kind: 'checking' });
  const [pin, setPin] = useState('');
  const [googleCode, setGoogleCode] = useState('');
  const setupToken =
    typeof window === 'undefined'
      ? ''
      : new URLSearchParams(window.location.search).get('t') || '';

  useEffect(() => {
    // لينك التعيين الأول (توكن لمرة واحدة): مش محتاج جلسة، وبس بيعيّن الكود.
    if (setupToken) {
      setState({ kind: 'ready-token' });
      return;
    }
    let alive = true;
    (async () => {
      const { data } = await supabase.auth.getSession();
      const session = data?.session;
      if (!alive) return;
      if (!session?.access_token) {
        setState({ kind: 'no-session' });
        return;
      }
      setState({ kind: 'ready', email: session.user?.email || '' });
    })();
    return () => {
      alive = false;
    };
  }, [setupToken]);

  const [resetState, setResetState] = useState<'idle' | 'sending' | 'sent'>(
    'idle'
  );

  const requestReset = async () => {
    setResetState('sending');
    try {
      await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${supabaseAnonKey}`,
          apikey: supabaseAnonKey,
        },
        body: JSON.stringify({ action: 'request_reset' }),
      });
    } catch {
      /* الرد واحد في كل الحالات */
    }
    setResetState('sent');
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (pin.trim().length < 6) {
      setState({ kind: 'error', message: messageFor('pin_too_short') });
      return;
    }
    setState({ kind: 'saving' });
    try {
      let bearer = supabaseAnonKey;
      if (!setupToken) {
        const { data } = await supabase.auth.getSession();
        const sessionToken = data?.session?.access_token;
        if (!sessionToken) {
          setState({ kind: 'no-session' });
          return;
        }
        bearer = sessionToken;
      }
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${bearer}`,
          apikey: supabaseAnonKey,
        },
        body: JSON.stringify(
          setupToken
            ? {
                action: 'set_with_token',
                token: setupToken,
                pin: pin.trim(),
                googleCode: googleCode.trim(),
              }
            : {
                action: 'set',
                pin: pin.trim(),
                googleCode: googleCode.trim(),
              }
        ),
      });
      const body = await res.json().catch(() => ({}));
      if (res.ok && body?.ok) {
        setPin('');
        setGoogleCode('');
        setState({ kind: 'saved' });
        return;
      }
      setState({ kind: 'error', message: messageFor(body?.error || '') });
    } catch {
      setState({ kind: 'error', message: messageFor('') });
    }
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

        <div className="door-hero">
          <span className="door-hero-eyebrow">TAVILA ACCESS</span>
          <h1 className="door-hero-title">كود المدير العام</h1>
          <p className="door-hero-sub">
            الكود بيتحفظ على السيرفر كبصمة، ومش بيتخزن في المتصفح.
          </p>
        </div>

        <div className="door-card">
          <div className="door-band">
            <strong>تعيين الكود</strong>
          </div>
          <div style={{ padding: 16 }}>
            {state.kind === 'checking' && <p>بنتأكد من الجلسة…</p>}

            {state.kind === 'no-session' && (
              <p style={{ margin: 0 }}>
                الشاشة دي محتاجة تكون داخل بحساب المالك الأول.
              </p>
            )}

            {(state.kind === 'ready' ||
              state.kind === 'ready-token' ||
              state.kind === 'saving') && (
              <form onSubmit={submit} style={{ display: 'grid', gap: 10 }}>
                {state.kind === 'ready-token' ? (
                  <p style={{ margin: 0, color: '#777', fontSize: 12 }}>
                    لينك تعيين لمرة واحدة. بعد الحفظ اللينك ده بيبطل.
                  </p>
                ) : (
                  <p style={{ margin: 0, color: '#777', fontSize: 12 }}>
                    الحساب: {state.kind === 'ready' ? state.email : ''}
                  </p>
                )}
                <label style={{ display: 'grid', gap: 4 }}>
                  <span style={{ fontSize: 12, fontWeight: 700 }}>
                    الكود السري
                  </span>
                  <input
                    type="password"
                    className="tavila-input"
                    value={pin}
                    onChange={(e) => setPin(e.target.value)}
                    autoComplete="new-password"
                    minLength={6}
                    required
                  />
                </label>
                <label style={{ display: 'grid', gap: 4 }}>
                  <span style={{ fontSize: 12, fontWeight: 700 }}>
                    كود جوجل (اختياري)
                  </span>
                  <input
                    type="text"
                    className="tavila-input"
                    value={googleCode}
                    onChange={(e) => setGoogleCode(e.target.value)}
                    inputMode="numeric"
                  />
                </label>
                <button
                  type="submit"
                  className="tavila-primary"
                  disabled={state.kind === 'saving'}
                >
                  {state.kind === 'saving' ? 'بيتحفظ…' : 'حفظ الكود'}
                </button>
              </form>
            )}

            {state.kind === 'saved' && (
              <p style={{ margin: 0, color: '#14532d', fontWeight: 800 }}>
                اتسجل على السيرفر. الكود ده هو اللي هيفتح صفحة المدير.
              </p>
            )}

            {state.kind === 'error' && (
              <p style={{ margin: 0, color: '#b91c1c', fontWeight: 700 }}>
                {state.message}
              </p>
            )}

            <div
              style={{
                display: 'flex',
                gap: 8,
                alignItems: 'center',
                marginTop: 12,
                flexWrap: 'wrap',
              }}
            >
              <button
                type="button"
                className="tavila-view-all"
                onClick={onBack}
              >
                <ChevronLeft size={13} /> رجوع
              </button>
              <button
                type="button"
                className="tavila-view-all"
                onClick={requestReset}
                disabled={resetState === 'sending'}
              >
                {resetState === 'sending' ? 'بيبعت…' : 'نسيت الكود؟'}
              </button>
            </div>
            {resetState === 'sent' && (
              <p style={{ margin: '8px 0 0', color: '#777', fontSize: 11.5 }}>
                لو فيه كود متعيّن، بيتبعت لينك تعيين على إيميل المالك المعتمد.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
