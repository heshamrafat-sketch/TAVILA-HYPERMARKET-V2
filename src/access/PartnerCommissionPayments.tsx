// صفحة الطرف: يسدد عمولته ويرفع إثبات التحويل.
// مفيش تحصيل من هنا: الرفع بس، والاعتماد من الإدارة. كل الوسائل والروابط
// بتيجي من جدول payment_channels اللي بيتعدل من اللوحة.
import { useCallback, useEffect, useMemo, useState } from 'react';
import { supabase } from '../lib/supabase';
import { formatMoneyDigits } from '../lib/digits';

type Channel = {
  id: string;
  code: string;
  name_ar: string;
  channel_type: string | null;
  account_label: string | null;
  bank_name: string | null;
  payment_link: string | null;
  ussd_code: string | null;
  sort_order: number;
};

type Proof = {
  id: string;
  amount: number;
  channel_name: string | null;
  reference: string | null;
  status: string;
  submitted_at: string;
  receiver_name: string | null;
  reject_reason: string | null;
};

type Account = {
  party_type: string | null;
  party_id: string | null;
  balance: number;
  accrued: number;
  collected: number;
};

const GREEN = '#14532d';
const GREEN_SOFT = '#dcfce7';
const ORANGE = '#ea580c';
const MUTED = '#777';
const BORDER = '#f1e5dc';
const RED = '#b91c1c';

const money = (value: number | null | undefined) =>
  typeof value === 'number' && Number.isFinite(value) ? formatMoneyDigits(value) : '0.00';

// كود المحفظة: {number} بيتحوّل لرقم الوسيلة و{amount} للمبلغ اللي الطرف كتبه.
// علامة # لازم تتحول %23 جوه رابط tel، والنجوم بتفضل زي ما هي.
const ussdHref = (code: string | null, number: string | null, amount: string): string | null => {
  if (!code) return null;
  const amountValue = Number(amount);
  const filled = code
    .replace(/\{number\}/g, number || '')
    .replace(/\{amount\}/g, Number.isFinite(amountValue) && amountValue > 0 ? String(Math.round(amountValue)) : '');
  if (!filled.trim()) return null;
  return `tel:${filled.replace(/#/g, '%23')}`;
};

const isIOS = (): boolean =>
  typeof navigator !== 'undefined' && /iPad|iPhone|iPod/.test(navigator.userAgent);

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED = ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'application/pdf'];

const copyText = async (text: string): Promise<boolean> => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const area = document.createElement('textarea');
      area.value = text;
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      document.body.removeChild(area);
      return true;
    } catch {
      return false;
    }
  }
};

export default function PartnerCommissionPayments() {
  const [account, setAccount] = useState<Account | null>(null);
  const [channels, setChannels] = useState<Channel[]>([]);
  const [proofs, setProofs] = useState<Proof[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    amount: '',
    channelId: '',
    reference: '',
    note: '',
    receiverKind: 'self',
    receiverName: ''
  });
  const [file, setFile] = useState<File | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const { data: session } = await supabase.auth.getSession();
    const uid = session?.session?.user?.id;
    if (!uid) {
      setLoading(false);
      setError('لازم تسجل دخول الأول.');
      return;
    }
    const { data: accountData } = await supabase.rpc('my_commission_account');
    const nextAccount = (accountData as Account) || null;
    setAccount(nextAccount);
    // المبلغ الافتراضي في كود المحفظة = المستحق للمنصة (رصيد العمولات)،
    // والطرف يقدر يعدله لو بيدفع جزء.
    if (nextAccount && Number(nextAccount.balance) > 0) {
      setForm((prev) => (prev.amount ? prev : { ...prev, amount: String(Number(nextAccount.balance)) }));
    }

    const { data: channelData } = await supabase
      .from('payment_channels')
      .select('id,code,name_ar,channel_type,account_label,bank_name,payment_link,ussd_code,sort_order')
      .eq('is_active', true)
      .order('sort_order');
    setChannels((channelData as Channel[]) || []);

    if (nextAccount?.party_type && nextAccount?.party_id) {
      const { data: proofData } = await supabase
        .from('commission_transfer_proofs_view')
        .select('id,amount,channel_name,reference,status,submitted_at,receiver_name,reject_reason')
        .eq('party_type', nextAccount.party_type)
        .eq('party_id', nextAccount.party_id)
        .order('submitted_at', { ascending: false })
        .limit(20);
      setProofs(
        ((proofData as any[]) || []).map((row) => ({ ...row, amount: Number(row.amount || 0) }))
      );
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const selectedChannel = useMemo(
    () => channels.find((channel) => channel.id === form.channelId) || null,
    [channels, form.channelId]
  );

  const isCash = selectedChannel?.channel_type === 'cash';

  const flash = (text: string, isError = false) => {
    if (isError) {
      setError(text);
      setMessage('');
    } else {
      setMessage(text);
      setError('');
    }
    window.setTimeout(() => {
      setMessage('');
      setError('');
    }, 5000);
  };

  const submit = async () => {
    if (!account?.party_type || !account?.party_id) return;
    const amount = Number(form.amount);
    if (!Number.isFinite(amount) || amount <= 0) {
      flash('اكتب مبلغ أكبر من صفر.', true);
      return;
    }
    if (!selectedChannel) {
      flash('اختار وسيلة الدفع.', true);
      return;
    }
    if (isCash && !form.receiverName.trim()) {
      flash('اكتب مين استلم الكاش.', true);
      return;
    }
    if (!file) {
      flash('لازم ترفع صورة الإشعار أو الإيصال.', true);
      return;
    }
    if (file.size > MAX_BYTES) {
      flash('الصورة أكبر من 5 ميجا. صغّرها وجرب تاني.', true);
      return;
    }
    if (!ALLOWED.includes(file.type)) {
      flash('الملف لازم يكون صورة (JPG أو PNG أو WEBP أو HEIC) أو PDF.', true);
      return;
    }

    setBusy(true);
    const { data: session } = await supabase.auth.getSession();
    const uid = session?.session?.user?.id;
    if (!uid) {
      setBusy(false);
      flash('الجلسة انتهت. سجل دخول تاني.', true);
      return;
    }
    const ext = (file.name.split('.').pop() || 'jpg').toLowerCase();
    const path = `${uid}/${crypto.randomUUID()}.${ext}`;
    const upload = await supabase.storage
      .from('commission-proofs')
      .upload(path, file, { contentType: file.type, upsert: false });
    if (upload.error) {
      setBusy(false);
      flash('الرفع فشل: ' + upload.error.message, true);
      return;
    }
    const { error: rpcError } = await supabase.rpc('submit_commission_transfer', {
      p_party_type: account.party_type,
      p_party_id: account.party_id,
      p_amount: amount,
      p_channel_id: selectedChannel.id,
      p_proof_path: path,
      p_reference: form.reference.trim() || null,
      p_note: form.note.trim() || null,
      p_receiver_kind: isCash ? form.receiverKind : null,
      p_receiver_user_id: null,
      p_receiver_name: form.receiverName.trim() || null
    });
    setBusy(false);
    if (rpcError) {
      flash('الطلب ما اتسجلش: ' + rpcError.message, true);
      return;
    }
    flash('الإثبات اترفع وهيتراجع من الإدارة.');
    setForm({ amount: '', channelId: '', reference: '', note: '', receiverKind: 'self', receiverName: '' });
    setFile(null);
    await load();
  };

  const card: React.CSSProperties = {
    background: '#fff',
    border: `1px solid ${BORDER}`,
    borderRadius: 16,
    padding: 12,
    display: 'grid',
    gap: 8
  };
  const input: React.CSSProperties = {
    width: '100%',
    boxSizing: 'border-box',
    padding: '11px 12px',
    borderRadius: 11,
    border: `1px solid ${BORDER}`,
    background: '#fff',
    color: '#252525',
    fontSize: 13,
    fontWeight: 700
  };
  const btn = (bg: string, color: string): React.CSSProperties => ({
    padding: '10px 12px',
    borderRadius: 11,
    border: `1px solid ${bg === '#fff' ? BORDER : bg}`,
    background: bg,
    color,
    fontSize: 12,
    fontWeight: 800,
    cursor: 'pointer'
  });

  return (
    <div style={{ display: 'grid', gap: 12, padding: '0 0 24px' }}>
      <section style={card}>
        <strong style={{ fontSize: 13, color: GREEN }}>عمولتك المستحقة</strong>
        {loading ? (
          <span style={{ fontSize: 12, color: MUTED }}>بيتحمّل…</span>
        ) : !account?.party_type ? (
          <span style={{ fontSize: 12, color: RED }}>
            الحساب ده مش مربوط بتاجر ولا مندوب، فمفيش عمولة تتسجل عليه.
          </span>
        ) : (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
              <span>الرصيد الباقي</span>
              <strong style={{ color: account.balance > 0 ? ORANGE : GREEN }}>
                {money(account.balance)} ج.م
              </strong>
            </div>
            <span style={{ fontSize: 11, color: MUTED }}>
              استحق {money(account.accrued)} · اتحصّل {money(account.collected)}
            </span>
          </>
        )}
      </section>

      <section style={card}>
        <strong style={{ fontSize: 13, color: GREEN }}>وسائل الدفع</strong>
        {!channels.length && <span style={{ fontSize: 12, color: MUTED }}>مفيش وسيلة متاحة دلوقتي.</span>}
        {channels.map((channel) => (
          <div
            key={channel.id}
            style={{ display: 'grid', gap: 5, borderTop: `1px solid ${BORDER}`, paddingTop: 7 }}
          >
            <strong style={{ fontSize: 12 }}>{channel.name_ar}</strong>
            <span style={{ fontSize: 11, color: MUTED, direction: 'ltr', textAlign: 'left' }}>
              {channel.account_label || '—'}
              {channel.bank_name ? ` · ${channel.bank_name}` : ''}
            </span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {channel.payment_link ? (
                <a
                  href={channel.payment_link}
                  target="_blank"
                  rel="noreferrer"
                  style={{ ...btn(GREEN, '#fff'), textDecoration: 'none' }}
                >
                  افتح الدفع
                </a>
              ) : null}
              {channel.account_label ? (
                <button
                  type="button"
                  style={btn('#fff', GREEN)}
                  onClick={async () => {
                    const ok = await copyText(channel.account_label as string);
                    flash(ok ? 'الرقم اتنسخ.' : 'مش قادر أنسخ. اكتبه بإيدك.', !ok);
                  }}
                >
                  انسخ {channel.channel_type === 'cash' ? 'البيانات' : 'الرقم'}
                </button>
              ) : null}
              {channel.ussd_code && Number(account?.balance || 0) > 0 && Number(form.amount) > 0
                ? isIOS()
                  ? (
                    <button
                      type="button"
                      style={btn('#fff', ORANGE)}
                      onClick={async () => {
                        const code = ussdHref(channel.ussd_code, channel.account_label, form.amount);
                        const text = code ? code.replace(/^tel:/, '').replace(/%23/g, '#') : '';
                        const ok = await copyText(text);
                        flash(ok ? 'الكود اتنسخ — الصقه في لوحة الاتصال.' : 'مش قادر أنسخ الكود.', !ok);
                      }}
                    >
                      انسخ كود المحفظة
                    </button>
                  )
                  : (
                    <a
                      href={ussdHref(channel.ussd_code, channel.account_label, form.amount) || '#'}
                      style={{ ...btn('#fff', ORANGE), textDecoration: 'none' }}
                    >
                      ادفع بالمحفظة
                    </a>
                  )
                : null}
            </div>
          </div>
        ))}
      </section>

      <section style={card}>
        <strong style={{ fontSize: 13, color: GREEN }}>ارفع إثبات تحويل</strong>
        <input
          value={form.amount}
          onChange={(event) => setForm((prev) => ({ ...prev, amount: event.target.value }))}
          placeholder="المبلغ"
          inputMode="decimal"
          dir="ltr"
          style={{ ...input, textAlign: 'left' }}
        />
        <select
          value={form.channelId}
          onChange={(event) => setForm((prev) => ({ ...prev, channelId: event.target.value }))}
          style={input}
        >
          <option value="">اختار الوسيلة</option>
          {channels.map((channel) => (
            <option key={channel.id} value={channel.id}>
              {channel.name_ar}
            </option>
          ))}
        </select>
        <input
          value={form.reference}
          onChange={(event) => setForm((prev) => ({ ...prev, reference: event.target.value }))}
          placeholder="رقم العملية أو المرجع"
          style={input}
        />
        {isCash && (
          <>
            <select
              value={form.receiverKind}
              onChange={(event) => setForm((prev) => ({ ...prev, receiverKind: event.target.value }))}
              style={input}
            >
              <option value="self">استلمتها بنفسي</option>
              <option value="courier">استلمها المندوب</option>
              <option value="company">استلمتها شركة التوصيل</option>
              <option value="other">حد تاني</option>
            </select>
            <input
              value={form.receiverName}
              onChange={(event) => setForm((prev) => ({ ...prev, receiverName: event.target.value }))}
              placeholder={form.receiverKind === 'courier' ? 'اسم المندوب اللي استلم' : 'اسم اللي استلم'}
              style={input}
            />
          </>
        )}
        <input
          value={form.note}
          onChange={(event) => setForm((prev) => ({ ...prev, note: event.target.value }))}
          placeholder="ملاحظة (اختياري)"
          style={input}
        />
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,image/heic,application/pdf"
          onChange={(event) => setFile(event.target.files?.[0] || null)}
          style={{ ...input, padding: 8 }}
        />
        <span style={{ fontSize: 10, color: MUTED }}>
          صورة أو PDF لحد 5 ميجا.
        </span>
        <button
          type="button"
          style={btn(busy ? '#b8b8b8' : GREEN, '#fff')}
          disabled={busy}
          onClick={() => void submit()}
        >
          {busy ? 'بيترفع…' : 'ارفع الإثبات'}
        </button>
      </section>

      <section style={card}>
        <strong style={{ fontSize: 13, color: GREEN }}>إثباتاتي</strong>
        {!proofs.length && <span style={{ fontSize: 12, color: MUTED }}>مفيش إثباتات مرفوعة لسه.</span>}
        {proofs.map((proof) => (
          <div
            key={proof.id}
            style={{ display: 'grid', gap: 3, borderTop: `1px solid ${BORDER}`, paddingTop: 7 }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 6 }}>
              <strong style={{ fontSize: 12 }}>{money(proof.amount)} ج.م</strong>
              <span
                style={{
                  fontSize: 10,
                  fontWeight: 800,
                  color: proof.status === 'approved' ? GREEN : proof.status === 'rejected' ? RED : ORANGE
                }}
              >
                {proof.status === 'approved'
                  ? 'متعتمد'
                  : proof.status === 'rejected'
                    ? 'مرفوض'
                    : 'بانتظار المراجعة'}
              </span>
            </div>
            <span style={{ fontSize: 10, color: MUTED }}>
              {proof.channel_name || '—'}
              {proof.reference ? ` · ${proof.reference}` : ''}
              {proof.receiver_name ? ` · استلمها ${proof.receiver_name}` : ''}
              {' · '}
              {new Date(proof.submitted_at).toLocaleString('ar-EG')}
            </span>
            {proof.reject_reason ? (
              <span style={{ fontSize: 10, color: RED }}>سبب الرفض: {proof.reject_reason}</span>
            ) : null}
          </div>
        ))}
      </section>

      {message && (
        <p style={{ margin: 0, fontSize: 12, color: GREEN, background: GREEN_SOFT, padding: 10, borderRadius: 10 }}>
          {message}
        </p>
      )}
      {error && (
        <p style={{ margin: 0, fontSize: 12, color: RED, background: '#fef2f2', padding: 10, borderRadius: 10 }}>
          {error}
        </p>
      )}
    </div>
  );
}
