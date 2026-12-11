// الأجهزة والجلسات: كل جهاز مسجّل لمين وامتى اتسجل وآخر استخدام، وكل جلسة
// بدأت امتى وتنتهي امتى. الحذف بيقفل جلسات الجهاز فورًا على السيرفر.
// القراءة والكتابة كلها بدوال security definer مقيّدة بالمحافظات.
import React, { useCallback, useEffect, useState } from 'react';
import type { DoorSession } from './session';
import { supabase } from '../lib/supabase';

interface DeviceRow {
  device_id: string;
  owner_email: string;
  label: string;
  registered_at: string;
  last_used_at: string | null;
  revoked: boolean;
}
interface SessionRow {
  session_id: string;
  owner_email: string;
  device_label: string;
  started_at: string;
  expires_at: string;
  ended_at: string | null;
}

const fmt = (iso: string | null) => {
  if (!iso) return '—';
  const d = new Date(iso);
  return d.toLocaleString('ar-EG', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
};

export default function DevicesPage({
  session,
  onBack
}: {
  session: DoorSession;
  onBack: () => void;
}) {
  const [devices, setDevices] = useState<DeviceRow[]>([]);
  const [sessions, setSessions] = useState<SessionRow[]>([]);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setBusy(true);
    const [{ data: d }, { data: s }] = await Promise.all([
      supabase.rpc('staff_devices_overview'),
      supabase.rpc('staff_sessions_overview')
    ]);
    setDevices((d ?? []) as DeviceRow[]);
    setSessions((s ?? []) as SessionRow[]);
    setBusy(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const deleteDevice = async (id: string) => {
    setNote('');
    const { error } = await supabase.rpc('staff_delete_device', { p_device_id: id });
    if (error) {
      setNote('الجهاز ماتحذفش: ' + error.message);
      return;
    }
    setNote('الجهاز اتقفل وجلساته اتقفلت معاه.');
    await load();
  };

  const endSession = async (id: string) => {
    setNote('');
    const { error } = await supabase.rpc('staff_end_session', { p_session_id: id });
    if (error) {
      setNote('الجلسة ماتقفلتش: ' + error.message);
      return;
    }
    setNote('الجلسة اتقفلت.');
    await load();
  };

  const cell: React.CSSProperties = { padding: '8px 10px', fontSize: 12.5, color: '#252525', borderBottom: '1px solid #f1e5dc', textAlign: 'start' };
  const head: React.CSSProperties = { ...cell, fontWeight: 800, color: '#14532d', background: '#fffaf6' };

  return (
    <section dir="rtl" style={{ padding: 16, display: 'grid', gap: 14 }}>
      <style>{`
        @media (max-width: 640px) {
          .dev-table th, .dev-table td { padding: 6px 7px !important; font-size: 11.5px !important; }
          .dev-table th:nth-child(4), .dev-table td:nth-child(4) { display: none; }
        }
      `}</style>
      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 18, color: '#111111' }}>الأجهزة والجلسات</h2>
          <p style={{ margin: '4px 0 0', fontSize: 12, color: '#777777' }}>
            الأجهزة المسجّلة والجلسات المفتوحة{typeof session?.role === 'string' ? ` — ${session.role}` : ''}
          </p>
        </div>
        <button type="button" onClick={onBack} className="tavila-view-all">رجوع</button>
      </header>

      {note && <div style={{ fontSize: 12.5, color: '#14532d' }}>{note}</div>}

      <div style={{ border: '1px solid #f1e5dc', borderRadius: 12, overflow: 'auto' }}>
        <table className="dev-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th style={head}>الجهاز</th>
              <th style={head}>صاحبه</th>
              <th style={head}>اتسجل</th>
              <th style={head}>آخر استخدام</th>
              <th style={head}>الحالة</th>
              <th style={head}>إجراء</th>
            </tr>
          </thead>
          <tbody>
            {devices.length === 0 && (
              <tr><td style={cell} colSpan={6}>{busy ? 'بيحمّل…' : 'مفيش أجهزة مسجّلة لسه.'}</td></tr>
            )}
            {devices.map((d) => (
              <tr key={d.device_id}>
                <td style={cell}>{d.label || 'جهاز بدون اسم'}</td>
                <td style={cell}>{d.owner_email}</td>
                <td style={cell}>{fmt(d.registered_at)}</td>
                <td style={cell}>{fmt(d.last_used_at)}</td>
                <td style={cell}>{d.revoked ? 'متقفل' : 'شغّال'}</td>
                <td style={cell}>
                  {!d.revoked && (
                    <button type="button" onClick={() => void deleteDevice(d.device_id)}
                      style={{ border: '1px solid #e5e5e5', background: '#fff', borderRadius: 8, padding: '4px 10px', fontSize: 12, cursor: 'pointer' }}>
                      حذف الجهاز
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div style={{ border: '1px solid #f1e5dc', borderRadius: 12, overflow: 'auto' }}>
        <table className="dev-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th style={head}>الجلسة</th>
              <th style={head}>الجهاز</th>
              <th style={head}>بدأت</th>
              <th style={head}>تنتهي</th>
              <th style={head}>الحالة</th>
              <th style={head}>إجراء</th>
            </tr>
          </thead>
          <tbody>
            {sessions.length === 0 && (
              <tr><td style={cell} colSpan={6}>{busy ? 'بيحمّل…' : 'مفيش جلسات مفتوحة.'}</td></tr>
            )}
            {sessions.map((s) => (
              <tr key={s.session_id}>
                <td style={cell}>{s.owner_email}</td>
                <td style={cell}>{s.device_label || '—'}</td>
                <td style={cell}>{fmt(s.started_at)}</td>
                <td style={cell}>{fmt(s.expires_at)}</td>
                <td style={cell}>{s.ended_at ? 'مقفولة' : 'مفتوحة'}</td>
                <td style={cell}>
                  {!s.ended_at && (
                    <button type="button" onClick={() => void endSession(s.session_id)}
                      style={{ border: '1px solid #e5e5e5', background: '#fff', borderRadius: 8, padding: '4px 10px', fontSize: 12, cursor: 'pointer' }}>
                      إنهاء الجلسة
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
