// شاشة العمولات: خمسة أطراف، كل واحد بنسبة ومفتاح تشغيل، ومثال محسوب على
// ١٠٠٠ جنيه يوضح كل طرف بياخد كام والمنصة بتاخد كام. القيم بتتقرا وتتكتب في
// جدول commission_settings — مش في الكود. الافتراضي صفر ومقفول.
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import type { DoorSession } from './session';
import { supabase } from '../lib/supabase';

type Party = 'merchant' | 'customer' | 'courier' | 'service_partner' | 'driver';

type Row = {
  party: Party;
  label_ar: string;
  percent: number;
  enabled: boolean;
};

const ORDER: Party[] = ['merchant', 'customer', 'courier', 'service_partner', 'driver'];

const FALLBACK_LABEL: Record<Party, string> = {
  merchant: 'عمولة على التاجر',
  customer: 'عمولة على العميل',
  courier: 'عمولة على المندوب',
  service_partner: 'عمولة على الشريك الفني',
  driver: 'عمولة على السائق',
};

const HINT: Record<Party, string> = {
  merchant: 'بتتحسم من مبيعه قبل ما يتحول له',
  customer: 'بتتضاف على فاتورته فوق سعر المنتجات',
  courier: 'بتتحسم من حقه في اليوم',
  service_partner: 'بتتحسم من قيمة الخدمة اللي عملها',
  driver: 'بتتحسم من قيمة المشوار',
};

const BASE = 1000;

const money = (n: number) =>
  `${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} جنيه`;

const Example = ({ row }: { row: Row }) => {
  if (!row.enabled || row.percent <= 0) {
    return (
      <span style={{ fontSize: 11.5, color: '#9a3412', fontWeight: 700 }}>بدون عمولة</span>
    );
  }
  const amount = (BASE * row.percent) / 100;
  const rest = BASE - amount;
  if (row.party === 'customer') {
    return (
      <span style={{ fontSize: 11.5, color: '#252525', lineHeight: 1.6 }}>
        على {money(BASE)}: العميل يدفع <strong>{money(BASE + amount)}</strong> — المنصة تاخد{' '}
        <strong style={{ color: '#14532d' }}>{money(amount)}</strong>
      </span>
    );
  }
  return (
    <span style={{ fontSize: 11.5, color: '#252525', lineHeight: 1.6 }}>
      على {money(BASE)}: {row.label_ar.replace('عمولة على ', '')} ياخد{' '}
      <strong>{money(rest)}</strong> — المنصة تاخد{' '}
      <strong style={{ color: '#14532d' }}>{money(amount)}</strong>
    </span>
  );
};

export default function CommissionsPage({
  session,
  onBack,
}: {
  session: DoorSession;
  onBack: () => void;
}) {
  const [rows, setRows] = useState<Row[]>([]);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [dirty, setDirty] = useState(false);

  const load = useCallback(async () => {
    setBusy(true);
    const { data, error } = await supabase.from('commission_settings').select('*');
    if (error) setNote('العمولات ماتقريتش: ' + error.message);
    const found = (data ?? []) as Row[];
    const sorted = ORDER.map((party) => {
      const row = found.find((item) => item.party === party);
      return {
        party,
        label_ar: row?.label_ar || FALLBACK_LABEL[party],
        percent: Number(row?.percent ?? 0),
        enabled: Boolean(row?.enabled ?? false),
      };
    });
    setRows(sorted);
    setDirty(false);
    setBusy(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const update = (party: Party, patch: Partial<Row>) => {
    setRows((current) =>
      current.map((row) => (row.party === party ? { ...row, ...patch } : row))
    );
    setDirty(true);
    setNote('');
  };

  const save = async () => {
    setBusy(true);
    const bad = rows.find((row) => !Number.isFinite(row.percent) || row.percent < 0 || row.percent > 100);
    if (bad) {
      setNote('النسبة لازم تكون بين ٠ و١٠٠.');
      setBusy(false);
      return;
    }
    const payload = rows.map((row) => ({
      party: row.party,
      label_ar: row.label_ar,
      percent: row.enabled ? row.percent : 0,
      enabled: row.enabled,
      updated_at: new Date().toISOString(),
    }));
    const { error } = await supabase
      .from('commission_settings')
      .upsert(payload, { onConflict: 'party' });
    if (error) {
      setNote('الحفظ فشل: ' + error.message);
      setBusy(false);
      return;
    }
    setNote('العمولات اتحفظت.');
    await load();
    setBusy(false);
  };

  const totals = useMemo(() => {
    const active = rows.filter((row) => row.enabled && row.percent > 0);
    const fromParties = active
      .filter((row) => row.party !== 'customer')
      .reduce((sum, row) => sum + (BASE * row.percent) / 100, 0);
    const fromCustomer = active
      .filter((row) => row.party === 'customer')
      .reduce((sum, row) => sum + (BASE * row.percent) / 100, 0);
    return { active: active.length, fromParties, fromCustomer, total: fromParties + fromCustomer };
  }, [rows]);

  const cell: React.CSSProperties = {
    padding: '10px 10px',
    fontSize: 12.5,
    color: '#252525',
    borderBottom: '1px solid #f1e5dc',
    textAlign: 'start',
    verticalAlign: 'middle',
  };
  const head: React.CSSProperties = {
    ...cell,
    fontWeight: 800,
    color: '#14532d',
    background: '#fffaf6',
    whiteSpace: 'nowrap',
  };
  const input: React.CSSProperties = {
    width: 76,
    height: 34,
    borderRadius: 9,
    border: '1px solid #e7d8cc',
    padding: '0 8px',
    fontSize: 13,
    fontFamily: 'inherit',
    textAlign: 'center',
    background: '#fff',
    color: '#252525',
  };

  return (
    <section dir="rtl" style={{ padding: 16, display: 'grid', gap: 14 }}>
      <style>{`
        @media (max-width: 640px) {
          .comm-table th, .comm-table td { padding: 7px 6px !important; font-size: 11.5px !important; }
          .comm-example { display: block; margin-top: 3px; }
        }
      `}</style>
      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 18, color: '#111111' }}>العمولات</h2>
          <p style={{ margin: '4px 0 0', fontSize: 12, color: '#777777' }}>
            خمسة أطراف، كل واحد بنسبته ومفتاح تشغيل
            {typeof session?.role === 'string' ? ` — ${session.role}` : ''}
          </p>
        </div>
        <button type="button" onClick={onBack} className="tavila-view-all">
          رجوع
        </button>
      </header>

      <div style={{ border: '1px solid #f1e5dc', borderRadius: 12, overflow: 'auto', background: '#fff' }}>
        <table className="comm-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th style={{ ...head, width: '30%' }}>الطرف</th>
              <th style={{ ...head, width: '18%' }}>النسبة</th>
              <th style={{ ...head, width: '14%' }}>مفتاح</th>
              <th style={{ ...head, width: '38%' }}>المثال على ١٠٠٠ جنيه</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td style={cell} colSpan={4}>
                  {busy ? 'بيحمّل…' : 'مفيش إعدادات عمولات لسه.'}
                </td>
              </tr>
            )}
            {rows.map((row) => (
              <tr key={row.party}>
                <td style={{ ...cell, fontWeight: 700 }}>
                  {row.label_ar}
                  <span style={{ display: 'block', fontWeight: 400, fontSize: 10.5, color: '#8a8a8a' }}>
                    {HINT[row.party]}
                  </span>
                </td>
                <td style={cell}>
                  <input
                    style={input}
                    value={row.percent === 0 ? '0' : String(row.percent)}
                    inputMode="decimal"
                    aria-label={`نسبة ${row.label_ar}`}
                    onChange={(event) => {
                      const raw = event.target.value.replace(/[^0-9.]/g, '');
                      update(row.party, { percent: raw === '' ? 0 : Number(raw) });
                    }}
                  />
                  <span style={{ fontSize: 11, color: '#777', marginInlineStart: 4 }}>%</span>
                </td>
                <td style={cell}>
                  <button
                    type="button"
                    aria-pressed={row.enabled}
                    onClick={() => update(row.party, { enabled: !row.enabled })}
                    style={{
                      width: 46,
                      height: 26,
                      borderRadius: 999,
                      border: 'none',
                      cursor: 'pointer',
                      background: row.enabled ? '#14532d' : '#e5e7eb',
                      position: 'relative',
                      padding: 0,
                    }}
                  >
                    <span
                      style={{
                        position: 'absolute',
                        top: 3,
                        [row.enabled ? 'left' : 'right']: 3,
                        width: 20,
                        height: 20,
                        borderRadius: '50%',
                        background: '#fff',
                        boxShadow: '0 1px 3px #0003',
                      }}
                    />
                  </button>
                </td>
                <td style={cell}>
                  <Example row={row} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div
        style={{
          display: 'grid',
          gap: 6,
          padding: 12,
          borderRadius: 12,
          background: '#fffaf6',
          border: '1px solid #f1e5dc',
        }}
      >
        <strong style={{ fontSize: 13, color: '#14532d' }}>
          {totals.active === 0
            ? 'مفيش أي عمولة مفعّلة — كل الأطراف بتاخد حقها كامل.'
            : `المنصة تاخد من كل ${money(BASE)}: ${money(totals.total)}`}
        </strong>
        {totals.active > 0 && (
          <span style={{ fontSize: 11.5, color: '#777' }}>
            منها {money(totals.fromParties)} محسوبة على أطراف الشغل، و{money(totals.fromCustomer)} متضافة على فاتورة العميل.
          </span>
        )}
      </div>

      {note && <div style={{ fontSize: 12.5, color: '#14532d' }}>{note}</div>}

      <div style={{ display: 'flex', gap: 8 }}>
        <button
          type="button"
          onClick={() => void save()}
          disabled={busy}
          style={{
            height: 40,
            padding: '0 18px',
            borderRadius: 10,
            border: 'none',
            background: busy ? '#f9a97a' : '#ea580c',
            color: '#fff',
            fontSize: 13,
            fontWeight: 800,
            fontFamily: 'inherit',
            cursor: busy ? 'default' : 'pointer',
          }}
        >
          حفظ التغييرات
        </button>
        {dirty && (
          <button
            type="button"
            onClick={() => void load()}
            style={{
              height: 40,
              padding: '0 16px',
              borderRadius: 10,
              border: '1px solid #d9c9bd',
              background: '#fff',
              color: '#14532d',
              fontSize: 13,
              fontWeight: 700,
              fontFamily: 'inherit',
              cursor: 'pointer',
            }}
          >
            تراجع
          </button>
        )}
      </div>
    </section>
  );
}
