// «دخول المدير بكود على الإيميل» — مفتاح مقفول افتراضيًا.
// الحالة والقرار على السيرفر (gm-unlock). الشاشة بتعرض الحالة وتطلب التغيير بس.
import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

const fieldStyle: React.CSSProperties = {
  display: 'grid',
  gap: 6,
  padding: '12px 14px',
  borderRadius: 14,
  border: '1px solid #f1e5dc',
  background: '#fffaf6'
};

export default function ManagerEmailLogin() {
  const [enabled, setEnabled] = useState<boolean | null>(null);
  const [changedAt, setChangedAt] = useState<string | null>(null);
  const [changedBy, setChangedBy] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [codes, setCodes] = useState<string[]>([]);

  const load = useCallback(async () => {
    try {
      const { data } = await supabase.functions.invoke('gm-unlock', {
        body: { action: 'email_login_status' }
      });
      if (data && data.ok) {
        setEnabled(Boolean(data.enabled));
        setChangedAt(data.changedAt || null);
        setChangedBy(data.changedBy || null);
      } else {
        setEnabled(null);
      }
    } catch {
      setEnabled(null);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const toggle = async () => {
    setNote('');
    setCodes([]);
    let token = '';
    try {
      token = sessionStorage.getItem('tavila-manager-token') || '';
    } catch {
      token = '';
    }
    if (!token) {
      setNote('لازم تكون داخل بكود المدير عشان تغيّر الإعداد ده.');
      return;
    }
    setBusy(true);
    try {
      const { data, error } = await supabase.functions.invoke('gm-unlock', {
        body: {
          action: 'set_email_login',
          token,
          enabled: !enabled,
          actor: 'المدير العام'
        }
      });
      if (error || !data || !data.ok) {
        setNote('التغيير ماحصلش: ' + (data?.error || error?.message || 'خطأ غير معروف'));
        return;
      }
      if (Array.isArray(data.recoveryCodes) && data.recoveryCodes.length > 0) {
        setCodes(data.recoveryCodes);
        setNote('اتفعّل. احفظ أكواد الرجوع دي دلوقتي — مش هتتعرض تاني.');
      } else {
        setNote(data.enabled ? 'اتفعّل.' : 'اتقفل — رجع للكود الثابت.');
      }
      await load();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={fieldStyle}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <strong style={{ fontSize: 13, color: '#14532d' }}>دخول المدير بكود على الإيميل</strong>
        <button
          type="button"
          onClick={() => void toggle()}
          disabled={busy || enabled === null}
          aria-pressed={enabled === true}
          style={{
            width: 48,
            height: 27,
            borderRadius: 999,
            border: 'none',
            background: enabled ? '#14532d' : '#e5e7eb',
            position: 'relative',
            cursor: busy || enabled === null ? 'default' : 'pointer',
            padding: 0
          }}
        >
          <span
            style={{
              position: 'absolute',
              top: 3,
              [enabled ? 'left' : 'right']: 3,
              width: 21,
              height: 21,
              borderRadius: '50%',
              background: '#fff',
              boxShadow: '0 1px 3px #0003'
            }}
          />
        </button>
      </div>
      <span style={{ fontSize: 11.5, color: '#777777', lineHeight: 1.8 }}>
        {enabled === null
          ? 'مش قادر أقرا الحالة دلوقتي.'
          : enabled
            ? 'مفعّل: كل دخول بيبعت كود ٦ أرقام على إيميل المدير، صلاحيته ١٠ دقايق، وبيتستخدم مرة واحدة. الكود الثابت مقفول.'
            : 'مقفول: الدخول بالكود الثابت زي ما هو. لو اتفعّل، كل دخول هيبعت كود ٦ أرقام على إيميله، صلاحيته ١٠ دقايق، ويستخدم مرة واحدة.'}
      </span>
      {changedAt && (
        <span style={{ fontSize: 11, color: '#9a9a9a' }}>
          آخر تغيير: {new Date(changedAt).toLocaleString('ar-EG', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}
          {changedBy ? ` — ${changedBy}` : ''}
        </span>
      )}
      {note && <span style={{ fontSize: 12, color: '#14532d' }}>{note}</span>}
      {codes.length > 0 && (
        <div style={{ display: 'grid', gap: 4, padding: 10, borderRadius: 10, background: '#fff', border: '1px solid #f1e5dc' }}>
          <strong style={{ fontSize: 12, color: '#9a3412' }}>أكواد الرجوع (كل واحد استخدام واحد)</strong>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {codes.map((code) => (
              <code key={code} style={{ fontSize: 12, direction: 'ltr', padding: '3px 8px', borderRadius: 6, background: '#fff0e5' }}>{code}</code>
            ))}
          </div>
          <button
            type="button"
            onClick={() => void navigator.clipboard.writeText(codes.join('\n'))}
            style={{ justifySelf: 'start', height: 30, padding: '0 12px', borderRadius: 8, border: '1px solid #d9c9bd', background: '#fff', color: '#14532d', fontSize: 11.5, fontWeight: 700, fontFamily: 'inherit', cursor: 'pointer' }}
          >
            انسخ الكل
          </button>
        </div>
      )}
    </div>
  );
}
