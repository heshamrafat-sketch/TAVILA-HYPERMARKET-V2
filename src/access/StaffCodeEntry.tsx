// شاشة كود الطاقم. نفس صياغة الإيميل بالعربي، ومفيش أي كلام عن "لوحة إدارة"
// قبل ما الكود يتحقق.
import React, { useState } from 'react';
import { verifyStaffCode } from './staffCode';

export default function StaffCodeEntry({
  email,
  onClose,
  onVerified
}: {
  email: string;
  onClose: () => void;
  onVerified: () => void;
}) {
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError('');
    const res = await verifyStaffCode(email, code);
    setBusy(false);
    if (!res.ok) {
      setError(
        res.reason === 'invalid'
          ? 'اكتب الستة أرقام اللي في الرسالة.'
          : 'الكود مش صح أو انتهت صلاحيته. اطلب كود جديد وجرب تاني.'
      );
      return;
    }
    onVerified();
  };

  return (
    <div
      dir="rtl"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 10060,
        background: 'rgba(20,83,45,0.28)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16
      }}
    >
      <form
        onSubmit={submit}
        style={{
          width: '100%',
          maxWidth: 380,
          background: '#fffaf6',
          border: '1px solid #f1e5dc',
          borderRadius: 18,
          padding: 18,
          boxShadow: '0 18px 44px rgba(20,83,45,0.22)'
        }}
      >
        <div style={{ fontSize: 16, fontWeight: 800, color: '#14532d' }}>
          كود الدخول إلى تافيلا
        </div>
        <p style={{ fontSize: 12.5, color: '#555', lineHeight: 1.8, margin: '6px 0 14px' }}>
          بعتنا كود من ستة أرقام على بريدك. الكود صالح ١٠ دقايق وبس، وبيتستخدم مرة واحدة.
        </p>
        <input
          className="tavila-input"
          inputMode="numeric"
          autoComplete="one-time-code"
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
          placeholder="• • • • • •"
          style={{
            direction: 'ltr',
            textAlign: 'center',
            fontSize: 24,
            letterSpacing: 8,
            fontWeight: 800
          }}
        />
        {error && (
          <div style={{ fontSize: 12, color: '#b91c1c', marginTop: 8 }}>{error}</div>
        )}
        <button
          type="submit"
          className="tavila-primary"
          disabled={busy || code.length !== 6}
          style={{ width: '100%', marginTop: 12, opacity: busy || code.length !== 6 ? 0.6 : 1 }}
        >
          {busy ? 'بيتحقق…' : 'تأكيد الكود'}
        </button>
        <button
          type="button"
          onClick={onClose}
          style={{
            width: '100%',
            marginTop: 8,
            background: 'transparent',
            border: 0,
            color: '#777',
            fontSize: 12.5,
            cursor: 'pointer'
          }}
        >
          مش دلوقتي
        </button>
      </form>
    </div>
  );
}
