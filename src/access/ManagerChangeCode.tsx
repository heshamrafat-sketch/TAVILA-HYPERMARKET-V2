// كارت «تغيير الكود»: بيتحقق من الكود الحالي على السيرفر قبل ما يحفظ الجديد،
// وبعد التغيير بيقفل أي جلسة مدير تانية (رقم النسخة بيتغير).
import React, { useState } from 'react';
import { supabaseUrl, supabaseAnonKey } from '../lib/supabaseEnv';

type State =
  | { kind: 'idle' }
  | { kind: 'saving' }
  | { kind: 'done' }
  | { kind: 'error'; message: string };

const messageFor = (error: string, retryAfter?: number): string => {
  switch (error) {
    case 'pin_too_short':
      return 'الكود الجديد لازم ٦ حروف أو أرقام على الأقل.';
    case 'invalid':
      return 'الكود الحالي غلط. لو مش فاكره استخدم لينك التعيين الجديد.';
    case 'locked':
      return `المحاولات كترت. جرّب بعد ${Math.max(
        1,
        Math.ceil((retryAfter || 60) / 60)
      )} دقيقة.`;
    case 'not_configured':
      return 'مفيش كود متعيّن على السيرفر.';
    default:
      return 'مش قادر أحفظ الكود دلوقتي. جرّب تاني.';
  }
};

export default function ManagerChangeCode() {
  const [currentPin, setCurrentPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [state, setState] = useState<State>({ kind: 'idle' });

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (newPin.trim().length < 6) {
      setState({ kind: 'error', message: messageFor('pin_too_short') });
      return;
    }
    if (newPin.trim() !== confirmPin.trim()) {
      setState({
        kind: 'error',
        message: 'الكود الجديد والتأكيد مش زي بعض.',
      });
      return;
    }
    setState({ kind: 'saving' });
    try {
      const res = await fetch(`${supabaseUrl}/functions/v1/gm-unlock`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${supabaseAnonKey}`,
          apikey: supabaseAnonKey,
        },
        body: JSON.stringify({
          action: 'change',
          currentPin: currentPin.trim(),
          newPin: newPin.trim(),
        }),
      });
      const body = await res.json().catch(() => ({}));
      if (res.ok && body?.ok && body?.token) {
        try {
          sessionStorage.setItem('tavila-manager-token', body.token);
        } catch {
          /* التخزين مش متاح */
        }
        setCurrentPin('');
        setNewPin('');
        setConfirmPin('');
        setState({ kind: 'done' });
        return;
      }
      setState({
        kind: 'error',
        message: messageFor(body?.error || '', body?.retryAfter),
      });
    } catch {
      setState({ kind: 'error', message: messageFor('') });
    }
  };

  return (
    <div className="tavila-order-card mgr-panel-card">
      <strong className="mgr-card-title">تغيير كود المدير العام</strong>
      <form onSubmit={submit} style={{ display: 'grid', gap: 8 }}>
        <label className="mgr-label">
          الكود الحالي
          <input
            type="password"
            className="tavila-input"
            value={currentPin}
            onChange={(e) => setCurrentPin(e.target.value)}
            autoComplete="current-password"
            required
          />
        </label>
        <label className="mgr-label">
          الكود الجديد
          <input
            type="password"
            className="tavila-input"
            value={newPin}
            onChange={(e) => setNewPin(e.target.value)}
            autoComplete="new-password"
            minLength={6}
            required
          />
        </label>
        <label className="mgr-label">
          تأكيد الكود الجديد
          <input
            type="password"
            className="tavila-input"
            value={confirmPin}
            onChange={(e) => setConfirmPin(e.target.value)}
            autoComplete="new-password"
            minLength={6}
            required
          />
        </label>
        <button
          type="submit"
          className="tavila-primary"
          disabled={state.kind === 'saving'}
        >
          {state.kind === 'saving' ? 'بيتحفظ…' : 'حفظ الكود الجديد'}
        </button>
      </form>
      {state.kind === 'done' && (
        <p style={{ margin: '8px 0 0', color: '#14532d', fontWeight: 800, fontSize: 12 }}>
          اتغيّر. أي جلسة مدير تانية اتقفلت، والكود القديم مبقاش يفتح.
        </p>
      )}
      {state.kind === 'error' && (
        <p style={{ margin: '8px 0 0', color: '#b91c1c', fontWeight: 700, fontSize: 12 }}>
          {state.message}
        </p>
      )}
    </div>
  );
}
