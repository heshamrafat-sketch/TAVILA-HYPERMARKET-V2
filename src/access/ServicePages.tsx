// صفحات الخدمات في بوابة الموظفين: الطلبات، المزودون، الأسعار.
// كلها بتقرأ وتكتب في الداتابيز مباشرة — مفيش صفوف مكتوبة في الكود.
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import type { DoorSession } from './session';
import { supabase } from '../lib/supabase';
import { HOME_SERVICE_TRADES, tradeLabel } from '../lib/homeServiceTrades';

type RequestRow = {
  id: string;
  ref: string;
  trade: string;
  customer_name: string;
  mobile: string;
  address: string;
  governorate_id: string | null;
  preferred_time: string | null;
  notes: string | null;
  status: string;
  created_at: string;
};

type ProviderRow = {
  id: string;
  name: string;
  trade: string;
  phone: string | null;
  governorate_id: string | null;
  area: string | null;
  rating: number | null;
  notes: string | null;
  active: boolean;
  created_at: string;
};

type OfferRow = {
  id: string;
  trade: string;
  title: string;
  price_from: number;
  price_unit: string;
  duration_minutes: number | null;
  provider_id: string | null;
  active: boolean;
  created_at: string;
};

const STATUS_LABEL: Record<string, string> = {
  new: 'جديد',
  in_progress: 'قيد التنفيذ',
  done: 'تم',
  cancelled: 'ملغي',
};

const fmtDate = (iso: string) => {
  const d = new Date(iso);
  return d.toLocaleString('ar-EG', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
};

// الأرقام لاتينية بفاصلة عشرية زي باقي الموقع.
const money = (n: number) =>
  `${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} جنيه`;

const cell: React.CSSProperties = {
  padding: '8px 10px',
  fontSize: 12.5,
  color: '#252525',
  borderBottom: '1px solid #f1e5dc',
  textAlign: 'start',
  verticalAlign: 'top',
};
const head: React.CSSProperties = {
  ...cell,
  fontWeight: 800,
  color: '#14532d',
  background: '#fffaf6',
  whiteSpace: 'nowrap',
};
const box: React.CSSProperties = {
  border: '1px solid #f1e5dc',
  borderRadius: 12,
  overflow: 'auto',
  background: '#fff',
};
const field: React.CSSProperties = {
  height: 38,
  borderRadius: 10,
  border: '1px solid #e7d8cc',
  padding: '0 10px',
  fontSize: 13,
  fontFamily: 'inherit',
  background: '#fff',
  color: '#252525',
  minWidth: 0,
};
const label: React.CSSProperties = { display: 'grid', gap: 4, fontSize: 11.5, color: '#777777' };
const primaryBtn: React.CSSProperties = {
  height: 38,
  padding: '0 16px',
  borderRadius: 10,
  border: 'none',
  background: '#ea580c',
  color: '#fff',
  fontSize: 13,
  fontWeight: 800,
  fontFamily: 'inherit',
  cursor: 'pointer',
};
const ghostBtn: React.CSSProperties = {
  ...primaryBtn,
  background: '#fff',
  color: '#14532d',
  border: '1px solid #d9c9bd',
  fontWeight: 700,
};
const emptyNote: React.CSSProperties = {
  padding: '18px 14px',
  fontSize: 12.5,
  color: '#777777',
  textAlign: 'center',
  lineHeight: 1.7,
};

const PageShell = ({
  title,
  subtitle,
  onBack,
  children,
}: {
  title: string;
  subtitle: string;
  onBack: () => void;
  children: React.ReactNode;
}) => (
  <section dir="rtl" style={{ padding: 16, display: 'grid', gap: 14 }}>
    <style>{`
      @media (max-width: 640px) {
        .svc-table th, .svc-table td { padding: 6px 7px !important; font-size: 11.5px !important; }
        .svc-form { grid-template-columns: 1fr 1fr !important; }
        /* على الموبايل بنخفي الأعمدة الأقل أهمية بدل ما الجدول يتقطع */
        .svc-requests-table th:nth-child(5), .svc-requests-table td:nth-child(5),
        .svc-requests-table th:nth-child(6), .svc-requests-table td:nth-child(6) { display: none; }
        .svc-providers-table th:nth-child(3), .svc-providers-table td:nth-child(3),
        .svc-providers-table th:nth-child(4), .svc-providers-table td:nth-child(4) { display: none; }
        .svc-offers-table th:nth-child(4), .svc-offers-table td:nth-child(4),
        .svc-offers-table th:nth-child(5), .svc-offers-table td:nth-child(5),
        .svc-offers-table th:nth-child(6), .svc-offers-table td:nth-child(6) { display: none; }
      }
    `}</style>
    <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
      <div>
        <h2 style={{ margin: 0, fontSize: 18, color: '#111111' }}>{title}</h2>
        <p style={{ margin: '4px 0 0', fontSize: 12, color: '#777777' }}>{subtitle}</p>
      </div>
      <button type="button" onClick={onBack} className="tavila-view-all">
        رجوع
      </button>
    </header>
    {children}
  </section>
);

const TradeSelect = ({
  value,
  onChange,
}: {
  value: string;
  onChange: (next: string) => void;
}) => (
  <select style={field} value={value} onChange={(event) => onChange(event.target.value)}>
    <option value="">اختار المهنة</option>
    {HOME_SERVICE_TRADES.map((trade) => (
      <option key={trade.id} value={trade.id}>
        {trade.nameAr}
      </option>
    ))}
  </select>
);

// ===== طلبات الخدمات =====
export function ServiceRequestsPage({
  session,
  onBack,
}: {
  session: DoorSession;
  onBack: () => void;
}) {
  const [rows, setRows] = useState<RequestRow[]>([]);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setBusy(true);
    const { data, error } = await supabase
      .from('service_requests')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(200);
    if (error) setNote('الطلبات ماتقريتش: ' + error.message);
    setRows((data ?? []) as RequestRow[]);
    setBusy(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const setStatus = async (id: string, status: string) => {
    setNote('');
    const { error } = await supabase.from('service_requests').update({ status }).eq('id', id);
    if (error) {
      setNote('الحالة ماتغيرتش: ' + error.message);
      return;
    }
    await load();
  };

  return (
    <PageShell
      title="طلبات الخدمات"
      subtitle={`الطلبات الحقيقية الواردة من فورم «اطلب فني»${session?.role ? ` — ${session.role}` : ''}`}
      onBack={onBack}
    >
      {note && <div style={{ fontSize: 12.5, color: '#b91c1c' }}>{note}</div>}
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
        <strong style={{ fontSize: 13, color: '#14532d' }}>
          {rows.length ? `${rows.length} طلب` : 'مفيش طلبات'}
        </strong>
        <button type="button" style={ghostBtn} onClick={() => void load()}>
          تحديث
        </button>
      </div>
      <div style={box}>
        <table className="svc-table svc-requests-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th style={head}>الطلب</th>
              <th style={head}>الخدمة</th>
              <th style={head}>العميل</th>
              <th style={head}>الموبايل</th>
              <th style={head}>العنوان</th>
              <th style={head}>الوقت المفضل</th>
              <th style={head}>وصل</th>
              <th style={head}>الحالة</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td style={cell} colSpan={8}>
                  <div style={emptyNote}>
                    {busy
                      ? 'بيحمّل…'
                      : 'مفيش طلبات خدمة لسه. أول ما عميل يبعت طلب من «اطلب فني» هيظهر هنا فورًا.'}
                  </div>
                </td>
              </tr>
            )}
            {rows.map((row) => (
              <tr key={row.id}>
                <td style={{ ...cell, fontWeight: 700 }}>{row.ref}</td>
                <td style={cell}>{tradeLabel(row.trade, 'ar')}</td>
                <td style={cell}>{row.customer_name}</td>
                <td style={cell} dir="ltr">
                  {row.mobile}
                </td>
                <td style={{ ...cell, maxWidth: 190 }}>{row.address}</td>
                <td style={cell}>{row.preferred_time || '—'}</td>
                <td style={{ ...cell, whiteSpace: 'nowrap' }}>{fmtDate(row.created_at)}</td>
                <td style={cell}>
                  <select
                    style={{ ...field, height: 32, fontSize: 12 }}
                    value={row.status || 'new'}
                    onChange={(event) => void setStatus(row.id, event.target.value)}
                  >
                    {Object.entries(STATUS_LABEL).map(([value, text]) => (
                      <option key={value} value={value}>
                        {text}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </PageShell>
  );
}

// ===== مزودو الخدمات =====
export function ServiceProvidersPage({
  session,
  onBack,
}: {
  session: DoorSession;
  onBack: () => void;
}) {
  const [rows, setRows] = useState<ProviderRow[]>([]);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({ name: '', trade: '', phone: '', area: '', notes: '' });

  const load = useCallback(async () => {
    setBusy(true);
    const { data, error } = await supabase
      .from('service_providers')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(300);
    if (error) setNote('المزودون ماتقروش: ' + error.message);
    setRows((data ?? []) as ProviderRow[]);
    setBusy(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const add = async () => {
    setNote('');
    if (form.name.trim().length < 2) {
      setNote('اكتب اسم المزود.');
      return;
    }
    if (!form.trade) {
      setNote('اختار المهنة.');
      return;
    }
    const { error } = await supabase.from('service_providers').insert({
      name: form.name.trim(),
      trade: form.trade,
      phone: form.phone.trim() || null,
      area: form.area.trim() || null,
      notes: form.notes.trim() || null,
    });
    if (error) {
      setNote('المزود ماتحفظش: ' + error.message);
      return;
    }
    setForm({ name: '', trade: '', phone: '', area: '', notes: '' });
    setNote('المزود اتضاف.');
    await load();
  };

  const toggle = async (row: ProviderRow) => {
    setNote('');
    const { error } = await supabase
      .from('service_providers')
      .update({ active: !row.active, updated_at: new Date().toISOString() })
      .eq('id', row.id);
    if (error) {
      setNote('التغيير ماتحفظش: ' + error.message);
      return;
    }
    await load();
  };

  const remove = async (row: ProviderRow) => {
    setNote('');
    const { error } = await supabase.from('service_providers').delete().eq('id', row.id);
    if (error) {
      setNote('المزود ماتحذفش: ' + error.message);
      return;
    }
    setNote('المزود اتحذف.');
    await load();
  };

  return (
    <PageShell
      title="مزودو الخدمات"
      subtitle={`المزودون المسجّلون وتخصصاتهم${session?.role ? ` — ${session.role}` : ''}`}
      onBack={onBack}
    >
      <div style={{ display: 'grid', gap: 8, border: '1px solid #f1e5dc', borderRadius: 12, padding: 12, background: '#fffaf6' }}>
        <strong style={{ fontSize: 13, color: '#14532d' }}>إضافة مزود</strong>
        <div className="svc-form" style={{ display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0,1fr))', gap: 8 }}>
          <label style={label}>
            الاسم
            <input
              style={field}
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
              placeholder="اسم المزود أو الورشة"
            />
          </label>
          <label style={label}>
            المهنة
            <TradeSelect value={form.trade} onChange={(trade) => setForm({ ...form, trade })} />
          </label>
          <label style={label}>
            الموبايل
            <input
              style={field}
              value={form.phone}
              onChange={(event) => setForm({ ...form, phone: event.target.value })}
              placeholder="01xxxxxxxxx"
              inputMode="tel"
            />
          </label>
          <label style={label}>
            المنطقة
            <input
              style={field}
              value={form.area}
              onChange={(event) => setForm({ ...form, area: event.target.value })}
              placeholder="مثال: الضواحي"
            />
          </label>
          <label style={label}>
            ملاحظات
            <input
              style={field}
              value={form.notes}
              onChange={(event) => setForm({ ...form, notes: event.target.value })}
              placeholder="اختياري"
            />
          </label>
        </div>
        <div>
          <button type="button" style={primaryBtn} onClick={() => void add()}>
            إضافة المزود
          </button>
        </div>
      </div>

      {note && <div style={{ fontSize: 12.5, color: '#14532d' }}>{note}</div>}

      <div style={box}>
        <table className="svc-table svc-providers-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th style={head}>المزود</th>
              <th style={head}>التخصص</th>
              <th style={head}>المنطقة</th>
              <th style={head}>الموبايل</th>
              <th style={head}>الحالة</th>
              <th style={head}>إجراء</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td style={cell} colSpan={6}>
                  <div style={emptyNote}>
                    {busy ? 'بيحمّل…' : 'مفيش مزودين مسجّلين لسه. أضف أول مزود من الفورم فوق.'}
                  </div>
                </td>
              </tr>
            )}
            {rows.map((row) => (
              <tr key={row.id}>
                <td style={{ ...cell, fontWeight: 700 }}>{row.name}</td>
                <td style={cell}>{tradeLabel(row.trade, 'ar')}</td>
                <td style={cell}>{row.area || '—'}</td>
                <td style={cell} dir="ltr">
                  {row.phone || '—'}
                </td>
                <td style={cell}>
                  <span
                    style={{
                      display: 'inline-block',
                      padding: '2px 8px',
                      borderRadius: 999,
                      fontSize: 11.5,
                      fontWeight: 700,
                      background: row.active ? '#dcfce7' : '#f4f4f5',
                      color: row.active ? '#14532d' : '#6b7280',
                    }}
                  >
                    {row.active ? 'مفعّل' : 'موقوف'}
                  </span>
                </td>
                <td style={{ ...cell, whiteSpace: 'nowrap' }}>
                  <button
                    type="button"
                    style={{ ...ghostBtn, height: 30, padding: '0 10px', fontSize: 11.5 }}
                    onClick={() => void toggle(row)}
                  >
                    {row.active ? 'إيقاف' : 'تفعيل'}
                  </button>
                  <button
                    type="button"
                    style={{ ...ghostBtn, height: 30, padding: '0 10px', fontSize: 11.5, marginInlineStart: 6 }}
                    onClick={() => void remove(row)}
                  >
                    حذف
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </PageShell>
  );
}

// ===== أسعار الخدمات =====
export function ServiceOffersPage({
  session,
  onBack,
}: {
  session: DoorSession;
  onBack: () => void;
}) {
  const [rows, setRows] = useState<OfferRow[]>([]);
  const [providers, setProviders] = useState<ProviderRow[]>([]);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    trade: '',
    title: '',
    price: '',
    unit: 'زيارة',
    duration: '',
    providerId: '',
  });

  const load = useCallback(async () => {
    setBusy(true);
    const [{ data: offers, error: offersError }, { data: provs }] = await Promise.all([
      supabase.from('service_offers').select('*').order('created_at', { ascending: false }).limit(300),
      supabase.from('service_providers').select('*').eq('active', true).limit(300),
    ]);
    if (offersError) setNote('الأسعار ماتقريتش: ' + offersError.message);
    setRows((offers ?? []) as OfferRow[]);
    setProviders((provs ?? []) as ProviderRow[]);
    setBusy(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const providerName = useMemo(() => {
    const map = new Map(providers.map((row) => [row.id, row.name]));
    return (id: string | null) => (id ? map.get(id) || '—' : 'أي مزود');
  }, [providers]);

  const add = async () => {
    setNote('');
    if (!form.trade) {
      setNote('اختار المهنة.');
      return;
    }
    if (form.title.trim().length < 2) {
      setNote('اكتب اسم الخدمة (مثال: تركيب خلاط).');
      return;
    }
    const price = Number(form.price);
    if (!Number.isFinite(price) || price <= 0) {
      setNote('السعر لازم يكون أكبر من صفر.');
      return;
    }
    const duration = form.duration.trim() ? Number(form.duration) : null;
    if (duration !== null && (!Number.isFinite(duration) || duration <= 0)) {
      setNote('المدة بالدقايق لازم تكون رقم أكبر من صفر.');
      return;
    }
    const { error } = await supabase.from('service_offers').insert({
      trade: form.trade,
      title: form.title.trim(),
      price_from: price,
      price_unit: form.unit.trim() || 'زيارة',
      duration_minutes: duration,
      provider_id: form.providerId || null,
    });
    if (error) {
      setNote('السعر ماتحفظش: ' + error.message);
      return;
    }
    setForm({ trade: '', title: '', price: '', unit: 'زيارة', duration: '', providerId: '' });
    setNote('السعر اتضاف.');
    await load();
  };

  const toggle = async (row: OfferRow) => {
    const { error } = await supabase
      .from('service_offers')
      .update({ active: !row.active, updated_at: new Date().toISOString() })
      .eq('id', row.id);
    if (error) {
      setNote('التغيير ماتحفظش: ' + error.message);
      return;
    }
    await load();
  };

  const remove = async (row: OfferRow) => {
    const { error } = await supabase.from('service_offers').delete().eq('id', row.id);
    if (error) {
      setNote('السعر ماتحذفش: ' + error.message);
      return;
    }
    setNote('السعر اتحذف.');
    await load();
  };

  return (
    <PageShell
      title="أسعار الخدمات"
      subtitle={`«من كام» لكل خدمة، والمدة المتوقعة${session?.role ? ` — ${session.role}` : ''}`}
      onBack={onBack}
    >
      <div style={{ display: 'grid', gap: 8, border: '1px solid #f1e5dc', borderRadius: 12, padding: 12, background: '#fffaf6' }}>
        <strong style={{ fontSize: 13, color: '#14532d' }}>إضافة سعر</strong>
        <div className="svc-form" style={{ display: 'grid', gridTemplateColumns: 'repeat(6, minmax(0,1fr))', gap: 8 }}>
          <label style={label}>
            المهنة
            <TradeSelect value={form.trade} onChange={(trade) => setForm({ ...form, trade })} />
          </label>
          <label style={label}>
            الخدمة
            <input
              style={field}
              value={form.title}
              onChange={(event) => setForm({ ...form, title: event.target.value })}
              placeholder="مثال: تركيب خلاط"
            />
          </label>
          <label style={label}>
            يبدأ من (جنيه)
            <input
              style={field}
              value={form.price}
              onChange={(event) => setForm({ ...form, price: event.target.value })}
              placeholder="150"
              inputMode="decimal"
            />
          </label>
          <label style={label}>
            الوحدة
            <input
              style={field}
              value={form.unit}
              onChange={(event) => setForm({ ...form, unit: event.target.value })}
              placeholder="زيارة / ساعة / قطعة"
            />
          </label>
          <label style={label}>
            المدة (دقيقة)
            <input
              style={field}
              value={form.duration}
              onChange={(event) => setForm({ ...form, duration: event.target.value })}
              placeholder="45"
              inputMode="numeric"
            />
          </label>
          <label style={label}>
            المزود
            <select
              style={field}
              value={form.providerId}
              onChange={(event) => setForm({ ...form, providerId: event.target.value })}
            >
              <option value="">أي مزود</option>
              {providers.map((row) => (
                <option key={row.id} value={row.id}>
                  {row.name}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div>
          <button type="button" style={primaryBtn} onClick={() => void add()}>
            إضافة السعر
          </button>
        </div>
      </div>

      {note && <div style={{ fontSize: 12.5, color: '#14532d' }}>{note}</div>}

      <div style={box}>
        <table className="svc-table svc-offers-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th style={head}>الخدمة</th>
              <th style={head}>المهنة</th>
              <th style={head}>يبدأ من</th>
              <th style={head}>الوحدة</th>
              <th style={head}>المدة</th>
              <th style={head}>المزود</th>
              <th style={head}>الحالة</th>
              <th style={head}>إجراء</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td style={cell} colSpan={8}>
                  <div style={emptyNote}>
                    {busy ? 'بيحمّل…' : 'مفيش أسعار خدمات مسجّلة لسه. أضف أول سعر من الفورم فوق.'}
                  </div>
                </td>
              </tr>
            )}
            {rows.map((row) => (
              <tr key={row.id}>
                <td style={{ ...cell, fontWeight: 700 }}>{row.title}</td>
                <td style={cell}>{tradeLabel(row.trade, 'ar')}</td>
                <td style={{ ...cell, whiteSpace: 'nowrap' }}>{money(Number(row.price_from))}</td>
                <td style={cell}>{row.price_unit}</td>
                <td style={cell}>{row.duration_minutes ? `${row.duration_minutes} دقيقة` : '—'}</td>
                <td style={cell}>{providerName(row.provider_id)}</td>
                <td style={cell}>
                  <span
                    style={{
                      display: 'inline-block',
                      padding: '2px 8px',
                      borderRadius: 999,
                      fontSize: 11.5,
                      fontWeight: 700,
                      background: row.active ? '#dcfce7' : '#f4f4f5',
                      color: row.active ? '#14532d' : '#6b7280',
                    }}
                  >
                    {row.active ? 'مفعّل' : 'موقوف'}
                  </span>
                </td>
                <td style={{ ...cell, whiteSpace: 'nowrap' }}>
                  <button
                    type="button"
                    style={{ ...ghostBtn, height: 30, padding: '0 10px', fontSize: 11.5 }}
                    onClick={() => void toggle(row)}
                  >
                    {row.active ? 'إيقاف' : 'تفعيل'}
                  </button>
                  <button
                    type="button"
                    style={{ ...ghostBtn, height: 30, padding: '0 10px', fontSize: 11.5, marginInlineStart: 6 }}
                    onClick={() => void remove(row)}
                  >
                    حذف
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </PageShell>
  );
}
