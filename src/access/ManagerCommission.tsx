// نسبة عمولة المنصة: رقم واحد على السيرفر، والافتراضي صفر.
// العمولة بتتخصم من نصيب التاجر مش من العميل.
import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { supabaseUrl, supabaseAnonKey } from '../lib/supabaseEnv';

const SAMPLE_GOODS = 1000;

export default function ManagerCommission() {
  const [percent, setPercent] = useState<number>(0);
  const [saved, setSaved] = useState<number>(0);
  const [state, setState] = useState<'idle' | 'loading' | 'saving' | 'done' | 'error'>('loading');
  const [message, setMessage] = useState('');

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from('platform_settings')
        .select('commission_percent')
        .eq('key', 'commission')
        .maybeSingle();
      const value = Number(data?.commission_percent ?? 0);
      setPercent(value);
      setSaved(value);
      setState('idle');
    })();
  }, []);

  const save = async () => {
    setState('saving');
    setMessage('');
    try {
      const token = sessionStorage.getItem('tavila-manager-token') || '';
      const res = await fetch(`${supabaseUrl}/functions/v1/gm-unlock`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${supabaseAnonKey}`,
          apikey: supabaseAnonKey,
        },
        body: JSON.stringify({ action: 'set_commission', token, commissionPercent: percent }),
      });
      const body = await res.json().catch(() => ({}));
      if (res.ok && body?.ok) {
        setSaved(percent);
        setState('done');
        setMessage('اتحفظ على السيرفر. بيطبق على الطلبات الجديدة من دلوقتي.');
        return;
      }
      setState('error');
      setMessage(
        body?.error === 'unauthorized'
          ? 'الجلسة خلصت. اقفل الصفحة وافتحها بالكود تاني.'
          : 'مش قادر أحفظ دلوقتي. جرّب تاني.'
      );
    } catch {
      setState('error');
      setMessage('مش قادر أوصل للسيرفر.');
    }
  };

  const cut = Math.round(SAMPLE_GOODS * (percent / 100) * 100) / 100;
  const merchantGets = SAMPLE_GOODS - cut;

  return (
    <div className="tavila-order-card mgr-panel-card">
      <strong className="mgr-card-title">نسبة عمولة المنصة</strong>
      <div style={{ display: 'grid', gap: 8 }}>
        <label className="mgr-label">
          النسبة ٪ (الافتراضي ٠)
          <input
            type="number"
            className="tavila-input"
            min={0}
            max={100}
            step={0.5}
            value={percent}
            onChange={(e) => setPercent(Number(e.target.value))}
          />
        </label>
        <div
          style={{
            background: '#fffaf5',
            border: '1px solid #f1e5dc',
            borderRadius: 12,
            padding: 10,
            fontSize: 11.5,
            lineHeight: 1.8,
            color: '#252525',
          }}
        >
          <div>
            على نسبة <strong>{percent}٪</strong>: التاجر بياخد أقل بمقدار{' '}
            <strong>{cut.toFixed(2)}</strong> جنيه، والعميل بيدفع نفس سعر البضاعة + التوصيل
            (مش بيتحمّل أي جزء من العمولة).
          </div>
          <div style={{ color: '#777', marginTop: 4 }}>
            مثال: طلب بضاعته <strong>{SAMPLE_GOODS.toFixed(2)}</strong> جنيه → التاجر
            بياخد <strong>{merchantGets.toFixed(2)}</strong> جنيه، والمنصة بتاخد{' '}
            <strong>{cut.toFixed(2)}</strong> جنيه، والعميل بيدفع {SAMPLE_GOODS.toFixed(2)}{' '}
            + التوصيل.
          </div>
        </div>
        <button
          type="button"
          className="tavila-primary"
          onClick={save}
          disabled={state === 'saving' || state === 'loading' || percent === saved}
        >
          {state === 'saving' ? 'بيتحفظ…' : 'حفظ النسبة'}
        </button>
        {state === 'done' && (
          <p style={{ margin: 0, color: '#14532d', fontWeight: 800, fontSize: 12 }}>
            {message}
          </p>
        )}
        {state === 'error' && (
          <p style={{ margin: 0, color: '#b91c1c', fontWeight: 700, fontSize: 12 }}>
            {message}
          </p>
        )}
      </div>
    </div>
  );
}
