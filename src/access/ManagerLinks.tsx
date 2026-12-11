// روابط الإسناد: لينك دائم لكل شخص + كود متجدد، وإلغاء، وسجل حركة.
import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { supabaseUrl, supabaseAnonKey } from '../lib/supabaseEnv';

type LinkRow = {
  id: string;
  role: string;
  governorate_ids: string[];
  merchant_store_id: string | null;
  display_name: string | null;
  created_at: string;
  revoked_at: string | null;
  url: string;
};

type ActivityRow = {
  role: string | null;
  result: string;
  reason: string | null;
  device: string | null;
  created_at: string;
  is_test?: boolean;
};

const ROLES: { id: string; label: string }[] = [
  { id: 'ADMIN', label: 'إدارة' },
  { id: 'CALL_CENTER', label: 'كول سنتر' },
  { id: 'SERVICE', label: 'خدمة (صنايعي)' },
  { id: 'COURIER', label: 'مندوب' },
  { id: 'MERCHANT', label: 'تاجر (شريك بمتجره)' },
  { id: 'PARTNER', label: 'شريك' },
];

export default function ManagerLinks() {
  const [links, setLinks] = useState<LinkRow[]>([]);
  const [activity, setActivity] = useState<ActivityRow[]>([]);
  const [role, setRole] = useState('ADMIN');
  const [govs, setGovs] = useState<string[]>([]);
  const [governorates, setGovernorates] = useState<
    { id: string; name: string; active?: boolean }[]
  >([]);
  const [govSearch, setGovSearch] = useState('');
  const [stores, setStores] = useState<{ id: string; name: string }[]>([]);
  const [storeId, setStoreId] = useState('');
  const [name, setName] = useState('');
  const [code, setCode] = useState<{ linkId: string; value: string } | null>(null);
  const [state, setState] = useState<'idle' | 'busy' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const token = () =>
    typeof sessionStorage === 'undefined'
      ? ''
      : sessionStorage.getItem('tavila-manager-token') || '';

  const call = async (body: Record<string, unknown>) => {
    const res = await fetch(`${supabaseUrl}/functions/v1/gm-unlock`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${supabaseAnonKey}`,
        apikey: supabaseAnonKey,
      },
      body: JSON.stringify({ ...body, token: token() }),
    });
    return { ok: res.ok, body: await res.json().catch(() => ({})) };
  };

  const load = async () => {
    const { ok, body } = await call({ action: 'list_links' });
    if (ok && body?.ok) {
      setLinks(body.links || []);
      setActivity(body.activity || []);
    }
  };

  useEffect(() => {
    load();
    (async () => {
      const { data: g } = await supabase
        .from('governorates')
        .select('id, name, active, sort_order')
        .order('sort_order', { ascending: true });
      setGovernorates(
        (g as { id: string; name: string; active?: boolean }[]) || []
      );
      const { data: s } = await supabase.from('merchant_stores').select('id, name').limit(200);
      setStores((s as { id: string; name: string }[]) || []);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const create = async () => {
    setState('busy');
    setMessage('');
    const { ok, body } = await call({
      action: 'create_link',
      linkRole: role,
      governorates: govs,
      merchantStoreId: role === 'MERCHANT' ? storeId : null,
      displayName: name,
    });
    if (ok && body?.ok) {
      setState('idle');
      setName('');
      setGovs([]);
      setStoreId('');
      setMessage('اللينك اتعمل. ابعته للشخص، وبعدها اضغط «كود جديد» كل مرة.');
      await load();
      return;
    }
    setState('error');
    setMessage(
      body?.error === 'store_required'
        ? 'اختار المتجر للتاجر.'
        : body?.error === 'unauthorized'
          ? 'الجلسة خلصت. اقفل الصفحة وافتحها بالكود تاني.'
          : 'مش قادر أعمل اللينك دلوقتي.'
    );
  };

  const rotate = async (linkId: string) => {
    const { ok, body } = await call({ action: 'rotate_code', linkId });
    if (ok && body?.ok) {
      setCode({ linkId, value: body.code });
    } else {
      setMessage('مش قادر أطلع كود جديد دلوقتي.');
    }
  };

  const revoke = async (linkId: string) => {
    const { ok } = await call({ action: 'revoke_link', linkId });
    if (ok) await load();
  };

  return (
    <div className="tavila-order-card mgr-panel-card">
      <strong className="mgr-card-title">روابط الإسناد والصلاحيات</strong>

      <div style={{ display: 'grid', gap: 8 }}>
        <label className="mgr-label">
          النوع
          <select
            className="tavila-input"
            value={role}
            onChange={(e) => setRole(e.target.value)}
          >
            {ROLES.map((r) => (
              <option key={r.id} value={r.id}>
                {r.label}
              </option>
            ))}
          </select>
        </label>

        {role === 'MERCHANT' && (
          <label className="mgr-label">
            المتجر
            <select
              className="tavila-input"
              value={storeId}
              onChange={(e) => setStoreId(e.target.value)}
            >
              <option value="">اختار متجر</option>
              {stores.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </label>
        )}

        {['ADMIN', 'CALL_CENTER', 'SERVICE', 'COURIER'].includes(role) && (
          <div>
            <div className="mgr-label">
              المحافظات (أكتر من واحدة مسموح) — متحدد {govs.length}
            </div>
            <input
              type="text"
              className="tavila-input"
              value={govSearch}
              onChange={(e) => setGovSearch(e.target.value)}
              placeholder="ابحث باسم المحافظة…"
              style={{ marginBottom: 6 }}
            />
            {govs.length > 0 && (
              <div
                style={{
                  display: 'flex',
                  gap: 4,
                  flexWrap: 'wrap',
                  marginBottom: 6,
                  fontSize: 11,
                }}
              >
                {govs.map((id) => (
                  <span
                    key={id}
                    style={{
                      background: '#dcfce7',
                      color: '#14532d',
                      borderRadius: 999,
                      padding: '2px 8px',
                      fontWeight: 700,
                    }}
                  >
                    {governorates.find((g) => g.id === id)?.name || id}
                  </span>
                ))}
              </div>
            )}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(min(148px, 100%), 1fr))',
                gap: 6,
                maxHeight: 240,
                overflowY: 'auto',
                border: '1px solid #f1e5dc',
                borderRadius: 10,
                padding: 8,
              }}
            >
              {governorates
                .filter((g) => !govSearch.trim() || g.name.includes(govSearch.trim()))
                .map((g) => (
                  <label
                    key={g.id}
                    style={{
                      display: 'flex',
                      gap: 6,
                      alignItems: 'center',
                      minHeight: 38,
                      padding: '4px 6px',
                      borderRadius: 8,
                      fontSize: 12,
                      lineHeight: 1.35,
                      cursor: 'pointer',
                      background: govs.includes(g.id) ? '#dcfce7' : 'transparent',
                      border: govs.includes(g.id)
                        ? '1px solid #14532d'
                        : '1px solid transparent',
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={govs.includes(g.id)}
                      onChange={(e) =>
                        setGovs((prev) =>
                          e.target.checked
                            ? [...prev, g.id]
                            : prev.filter((x) => x !== g.id)
                        )
                      }
                      style={{ flex: '0 0 auto', width: 18, height: 18, margin: 0 }}
                    />
                    <span style={{ minWidth: 0, overflowWrap: 'anywhere' }}>
                      {g.name}
                      {g.active ? (
                        <span
                          style={{ display: 'block', color: '#14532d', fontSize: 10 }}
                        >
                          توصيل متاح
                        </span>
                      ) : null}
                    </span>
                  </label>
                ))}
            </div>
          </div>
        )}

        <label className="mgr-label">
          اسم الشخص (اختياري)
          <input
            type="text"
            className="tavila-input"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>

        <button
          type="button"
          className="tavila-primary"
          onClick={create}
          disabled={state === 'busy'}
        >
          {state === 'busy' ? 'بيعمل…' : 'إنشاء لينك'}
        </button>
        {message && (
          <p
            style={{
              margin: 0,
              fontSize: 11.5,
              color: state === 'error' ? '#b91c1c' : '#14532d',
              fontWeight: 700,
            }}
          >
            {message}
          </p>
        )}

        <div style={{ marginTop: 6 }}>
          <div className="mgr-label">اللينكات ({links.filter((l) => !l.revoked_at).length} شغال)</div>
          <div style={{ display: 'grid', gap: 6 }}>
            {links.map((link) => (
              <div
                key={link.id}
                style={{
                  border: '1px solid #f1e5dc',
                  borderRadius: 12,
                  padding: 8,
                  fontSize: 11.5,
                  display: 'grid',
                  gap: 4,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 6 }}>
                  <strong>{ROLES.find((r) => r.id === link.role)?.label || link.role}</strong>
                  <span style={{ color: link.revoked_at ? '#b91c1c' : '#14532d' }}>
                    {link.revoked_at ? 'ملغي' : 'شغال'}
                  </span>
                </div>
                <div style={{ color: '#777', wordBreak: 'break-all' }}>{link.url}</div>
                {code?.linkId === link.id && (
                  <div
                    style={{
                      background: '#fff0e5',
                      border: '1px solid #fdba74',
                      borderRadius: 10,
                      padding: 8,
                      textAlign: 'center',
                      fontSize: 20,
                      fontWeight: 800,
                      letterSpacing: 6,
                      color: '#14532d',
                    }}
                  >
                    {code.value}
                  </div>
                )}
                {!link.revoked_at && (
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    <button type="button" className="tavila-view-all" onClick={() => rotate(link.id)}>
                      كود جديد (١٠ دقايق)
                    </button>
                    <button type="button" className="tavila-view-all" onClick={() => revoke(link.id)}>
                      إلغاء الوصول
                    </button>
                  </div>
                )}
              </div>
            ))}
            {links.length === 0 && (
              <p style={{ margin: 0, fontSize: 11.5, color: '#777' }}>مفيش لينكات لسه.</p>
            )}
          </div>
        </div>

        <div style={{ marginTop: 6 }}>
          <div className="mgr-label">سجل الحركة (آخر {activity.length})</div>
          <div style={{ display: 'grid', gap: 4, fontSize: 11 }}>
            {activity.map((a, i) => (
              <div key={i} style={{ color: a.result === 'success' ? '#14532d' : '#b91c1c' }}>
                {new Date(a.created_at).toLocaleString('ar-EG')} — {a.role || 'غير معروف'} —{' '}
                {a.result === 'success' ? 'دخول' : `مرفوض (${a.reason || ''})`}
                {a.is_test ? ' — اختبار (مش حركة حقيقية)' : ''}
                {a.device ? ` — ${a.device}` : ''}
              </div>
            ))}
            {activity.length === 0 && (
              <p style={{ margin: 0, color: '#777' }}>مفيش حركة لسه.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
