// صفحة الشخص اللي جاله لينك إسناد: بيدخل الكود اللي اتبعتله، والسيرفر بيحدد
// دوره ونطاقه ويسجل الحركة.
import React, { useState } from 'react';
import { supabaseUrl, supabaseAnonKey } from '../lib/supabaseEnv';
import './access.css';

export default function LinkRedeem({ token }: { token: string }) {
  const [code, setCode] = useState('');
  const [state, setState] = useState<'idle' | 'checking' | 'done' | 'error'>('idle');
  const [result, setResult] = useState<{ role: string; sessionExpiresAt: string } | null>(null);
  const [message, setMessage] = useState('');

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setState('checking');
    setMessage('');
    try {
      const res = await fetch(`${supabaseUrl}/functions/v1/gm-unlock`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${supabaseAnonKey}`,
          apikey: supabaseAnonKey,
        },
        body: JSON.stringify({
          action: 'redeem_code',
          linkToken: token,
          code: code.trim(),
          device: navigator.userAgent.slice(0, 120),
        }),
      });
      const body = await res.json().catch(() => ({}));
      if (res.ok && body?.ok) {
        setResult({ role: body.role, sessionExpiresAt: body.sessionExpiresAt });
        setState('done');
        return;
      }
      setState('error');
      setMessage(
        body?.error === 'code_expired'
          ? 'الكود انتهت مدته. اطلب كود جديد.'
          : body?.error === 'revoked_link'
            ? 'الوصول ده اتلغى.'
            : 'الكود غلط. اتأكد منه وجرب تاني.'
      );
    } catch {
      setState('error');
      setMessage('مش قادر أوصل للسيرفر.');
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
          <h1 className="door-hero-title">دخول بالكود</h1>
          <p className="door-hero-sub">اكتب الكود اللي وصلك. بيستخدم مرة واحدة وبيقفل بعد ١٠ دقايق.</p>
        </div>
        <div className="door-card">
          <div className="door-band">
            <strong>الكود</strong>
          </div>
          <div style={{ padding: 16 }}>
            {state === 'done' && result ? (
              <div style={{ display: 'grid', gap: 6 }}>
                <p style={{ margin: 0, color: '#14532d', fontWeight: 800 }}>
                  اتفتح. دورك: {result.role}
                </p>
                <p style={{ margin: 0, fontSize: 12, color: '#777' }}>
                  الجلسة سارية لحد {new Date(result.sessionExpiresAt).toLocaleString('ar-EG')}
                </p>
              </div>
            ) : (
              <form onSubmit={submit} style={{ display: 'grid', gap: 10 }}>
                <input
                  type="text"
                  inputMode="numeric"
                  className="tavila-input"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="الكود"
                  maxLength={6}
                  required
                />
                <button type="submit" className="tavila-primary" disabled={state === 'checking'}>
                  {state === 'checking' ? 'بيتحقق…' : 'دخول'}
                </button>
                {state === 'error' && (
                  <p style={{ margin: 0, color: '#b91c1c', fontWeight: 700, fontSize: 12 }}>
                    {message}
                  </p>
                )}
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
