// «الدومين والـDNS» جوه لوحة المدير: بتشوف الدومين الحالي وحالته،
// السجلات المطلوبة لربط دومين على فيرسل، وتتحقق من دومين جديد بقراءة
// الـDNS الحقيقي عن طريق DNS-over-HTTPS. الشاشة بتشوف وتقول بس —
// مفيش أي ربط تلقائي ومفيش أي توكن فيرسل في المتصفح.
import { useEffect, useMemo, useState } from 'react';
import { supabaseUrl, supabaseAnonKey } from '../lib/supabaseEnv';

const GREEN = '#14532d';
const GREEN_SOFT = '#dcfce7';
const ORANGE = '#ea580c';
const ORANGE_SOFT = '#fff0e5';
const MUTED = '#777';
const BORDER = '#f1e5dc';
const RED = '#b91c1c';

// القيم اللي فيرسل بيطلبها دلوقتي. القديمة (76.76.21.21 و cname.vercel-dns.com)
// لسه شغالة عند فيرسل، فبنقبلها كمان بدل ما نقول للمستخدم إن دومينه غلط.
const VERCEL_A = ['216.198.79.1', '76.76.21.21'];
// فيرسل بيدي كل مشروع هدف CNAME خاص، زي xxxx.vercel-dns-017.com،
// والقديم cname.vercel-dns.com لسه شغال. الاتنين مقبولين.
const isVercelCname = (value: string): boolean =>
  /(^|\.)vercel-dns(-\d+)?\.com$/.test(value.replace(/\.$/, ''));
const CNAME_HINT = 'cname.vercel-dns.com';

type DnsAnswer = { name: string; type: number; TTL?: number; data: string };
type DnsResult = { answers: DnsAnswer[]; source: string; error?: string };

const cleanDomain = (raw: string): string => {
  let value = (raw || '').trim().toLowerCase();
  value = value.replace(/^https?:\/\//, '').replace(/\/.*$/, '').replace(/\.$/, '');
  return value;
};

const queryDns = async (name: string, type: 'A' | 'CNAME' | 'AAAA'): Promise<DnsResult> => {
  const endpoints = [
    {
      label: 'Cloudflare',
      url: `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(name)}&type=${type}`
    },
    {
      label: 'Google',
      url: `https://dns.google/resolve?name=${encodeURIComponent(name)}&type=${type}`
    }
  ];
  for (const endpoint of endpoints) {
    try {
      const res = await fetch(endpoint.url, {
        headers: { accept: 'application/dns-json' },
        cache: 'no-store'
      });
      if (!res.ok) continue;
      const body = await res.json();
      const answers: DnsAnswer[] = Array.isArray(body?.Answer) ? body.Answer : [];
      return { answers, source: endpoint.label };
    } catch {
      // نجرب اللي بعده
    }
  }
  return { answers: [], source: '', error: 'تعذّر الوصول لخدمة DNS' };
};

const typeNumber = (type: 'A' | 'CNAME' | 'AAAA') =>
  type === 'A' ? 1 : type === 'CNAME' ? 5 : 28;

const valuesOf = (result: DnsResult, type: 'A' | 'CNAME' | 'AAAA') =>
  result.answers.filter((a) => a.type === typeNumber(type)).map((a) => String(a.data).replace(/\.$/, ''));

type RecordCheck = {
  label: string;
  expected: string;
  found: string[];
  ok: boolean;
  note?: string;
};

export default function ManagerDomainCheck() {
  const [serverSiteUrl, setServerSiteUrl] = useState('');
  const [probe, setProbe] = useState<'idle' | 'checking' | 'up' | 'down' | 'unknown'>('idle');
  const [probeDetail, setProbeDetail] = useState('');
  const [domainInput, setDomainInput] = useState('');
  const [checking, setChecking] = useState(false);
  const [checks, setChecks] = useState<RecordCheck[] | null>(null);
  const [checkedDomain, setCheckedDomain] = useState('');
  const [dnsSource, setDnsSource] = useState('');
  const [copied, setCopied] = useState('');
  const [error, setError] = useState('');

  const currentOrigin = typeof window !== 'undefined' ? window.location.origin : '';
  const currentDomain = useMemo(() => {
    const value = serverSiteUrl || currentOrigin;
    try {
      return new URL(value).host;
    } catch {
      return value.replace(/^https?:\/\//, '');
    }
  }, [serverSiteUrl, currentOrigin]);

  useEffect(() => {
    let alive = true;
    const load = async () => {
      try {
        const res = await fetch(`${supabaseUrl}/functions/v1/gm-unlock`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            apikey: supabaseAnonKey,
            Authorization: `Bearer ${supabaseAnonKey}`
          },
          body: JSON.stringify({ action: 'site_info' })
        });
        const body = await res.json().catch(() => null);
        if (alive && res.ok && body?.siteUrl) setServerSiteUrl(String(body.siteUrl));
      } catch {
        // الشاشة بتكمل بعنوان الصفحة الحالية
      }
    };
    void load();
    return () => {
      alive = false;
    };
  }, []);

  const siteUrl = serverSiteUrl || currentOrigin;

  const runProbe = async () => {
    if (!siteUrl) return;
    setProbe('checking');
    setProbeDetail('');
    try {
      const sameOrigin = new URL(siteUrl).origin === currentOrigin;
      if (!sameOrigin) {
        setProbe('unknown');
        setProbeDetail('الدومين ده على أصل تاني، والمتصفح مش بيسمح بفحصه من هنا.');
        return;
      }
      const res = await fetch(siteUrl, { method: 'HEAD', cache: 'no-store' });
      setProbe(res.ok ? 'up' : 'down');
      setProbeDetail(`HTTP ${res.status}`);
    } catch {
      setProbe('down');
      setProbeDetail('مفيش رد من السيرفر');
    }
  };

  useEffect(() => {
    if (siteUrl) void runProbe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [siteUrl]);

  const copy = async (value: string, key: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(key);
      window.setTimeout(() => setCopied(''), 1500);
    } catch {
      setCopied('');
    }
  };

  const verify = async () => {
    const domain = cleanDomain(domainInput);
    setError('');
    setChecks(null);
    if (!domain || !domain.includes('.')) {
      setError('اكتب الدومين زي tavila.com من غير https ومن غير أي مسار.');
      return;
    }
    setChecking(true);
    setCheckedDomain(domain);
    try {
      const [rootA, rootCname, wwwCname, wwwA] = await Promise.all([
        queryDns(domain, 'A'),
        queryDns(domain, 'CNAME'),
        queryDns(`www.${domain}`, 'CNAME'),
        queryDns(`www.${domain}`, 'A')
      ]);
      if (rootA.error && wwwCname.error) {
        setError('تعذّر الوصول لخدمة DNS. جرّب تاني بعد شوية.');
        setChecking(false);
        return;
      }
      setDnsSource(rootA.source || wwwCname.source);
      const aValues = valuesOf(rootA, 'A');
      const cnameValues = valuesOf(rootCname, 'CNAME');
      const rootOk = aValues.some((v) => VERCEL_A.includes(v));
      const wwwValues = valuesOf(wwwCname, 'CNAME');
      const wwwOk = wwwValues.some((v) => isVercelCname(v));
      const wwwAValues = valuesOf(wwwA, 'A');
      const next: RecordCheck[] = [
        {
          label: `السجل الجذري (${domain})`,
          expected: `A → ${VERCEL_A[0]}`,
          found: aValues.length ? aValues : cnameValues,
          ok: rootOk,
          note: rootOk
            ? ''
            : cnameValues.length
              ? 'السجل الجذري عندك CNAME مش A. فيرسل بيطلب A على السجل الجذري.'
              : aValues.length
                ? 'العنوان اللي راجع مش عنوان فيرسل.'
                : 'مفيش سجل A للسجل الجذري.'
        },
        {
          label: `الدومين اللي بالـwww (www.${domain})`,
          expected: `CNAME → ${CNAME_HINT}`,
          found: wwwValues.length ? wwwValues : wwwAValues,
          ok: wwwOk,
          note: wwwOk
            ? ''
            : wwwValues.length
              ? 'الـCNAME بيروح لمكان تاني مش فيرسل.'
              : wwwAValues.length
                ? 'عندك A على www مش CNAME. فيرسل بيطلب CNAME على www.'
                : 'مفيش سجل CNAME لـwww.'
        }
      ];
      setChecks(next);
    } finally {
      setChecking(false);
    }
  };

  const allOk = Boolean(checks && checks.length > 0 && checks.every((c) => c.ok));
  const missing = (checks || []).filter((c) => !c.ok).map((c) => c.label);

  const badge = (() => {
    if (probe === 'checking') return { text: 'بيفحص…', bg: ORANGE_SOFT, color: ORANGE };
    if (probe === 'up') return { text: 'بيستجيب', bg: GREEN_SOFT, color: GREEN };
    if (probe === 'down') return { text: 'مش بيستجيب', bg: '#fee2e2', color: RED };
    if (probe === 'unknown') return { text: 'مش قادر أفحص', bg: ORANGE_SOFT, color: ORANGE };
    return { text: 'لسه', bg: ORANGE_SOFT, color: MUTED };
  })();

  const card: React.CSSProperties = {
    background: '#fff',
    border: `1px solid ${BORDER}`,
    borderRadius: 14,
    padding: 12,
    display: 'grid',
    gap: 8
  };
  const title: React.CSSProperties = {
    fontSize: 13,
    fontWeight: 800,
    color: GREEN,
    margin: 0
  };
  const rowStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    border: `1px solid ${BORDER}`,
    borderRadius: 10,
    padding: '8px 10px',
    background: '#fffdfb',
    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
    fontSize: 12,
    direction: 'ltr'
  };
  const copyBtn: React.CSSProperties = {
    border: `1px solid ${BORDER}`,
    background: GREEN_SOFT,
    color: GREEN,
    borderRadius: 8,
    padding: '4px 10px',
    fontSize: 11,
    fontWeight: 800,
    cursor: 'pointer',
    fontFamily: 'inherit'
  };

  return (
    <div style={{ display: 'grid', gap: 10, marginTop: 8 }}>
      <section style={card}>
        <p style={title}>الدومين الحالي</p>
        <div style={{ ...rowStyle, fontFamily: 'inherit', direction: 'rtl' }}>
          <span style={{ fontWeight: 800 }}>{currentDomain || '—'}</span>
          <span
            style={{
              background: badge.bg,
              color: badge.color,
              borderRadius: 999,
              padding: '2px 10px',
              fontSize: 11,
              fontWeight: 800
            }}
          >
            {badge.text}
          </span>
        </div>
        <p style={{ margin: 0, fontSize: 11, color: MUTED }}>
          القيمة دي جاية من PUBLIC_SITE_URL على السيرفر. {probeDetail}
        </p>
      </section>

      <section style={card}>
        <p style={title}>السجلات المطلوبة لربط دومين على فيرسل</p>
        <div style={rowStyle}>
          <span>
            <strong>A</strong> @ → {VERCEL_A[0]}
          </span>
          <button type="button" style={copyBtn} onClick={() => copy(VERCEL_A[0], 'a')}>
            {copied === 'a' ? 'اتنسخ' : 'نسخ'}
          </button>
        </div>
        <div style={rowStyle}>
          <span>
            <strong>CNAME</strong> www → {CNAME_HINT}
          </span>
          <button type="button" style={copyBtn} onClick={() => copy(CNAME_HINT, 'cname')}>
            {copied === 'cname' ? 'اتنسخ' : 'نسخ'}
          </button>
        </div>
        <p style={{ margin: 0, fontSize: 11, color: MUTED, lineHeight: 1.7 }}>
          السجلات دي بتتحط عند مزوّد الدومين اللي اشتريت منه (زي Namecheap أو GoDaddy أو
          Cloudflare)، مش جوه فيرسل. السجل الجذري بياخد A، والـwww بياخد CNAME. لو المزوّد
          بيرفض CNAME على السجل الجذري، خليه A زي ما هو.
        </p>
      </section>

      <section style={card}>
        <p style={title}>تحقق من دومين جديد</p>
        <input
          className="tavila-input"
          value={domainInput}
          onChange={(e) => setDomainInput(e.target.value)}
          placeholder="tavila.com"
          dir="ltr"
          style={{ textAlign: 'left' }}
        />
        <button
          type="button"
          onClick={() => void verify()}
          disabled={checking}
          style={{
            background: GREEN,
            color: '#fff',
            border: 0,
            borderRadius: 10,
            padding: '10px 14px',
            fontWeight: 800,
            fontSize: 13,
            cursor: checking ? 'default' : 'pointer'
          }}
        >
          {checking ? 'بيتحقق…' : 'تحقق'}
        </button>

        {error && (
          <p style={{ margin: 0, fontSize: 12, color: RED, fontWeight: 700 }}>{error}</p>
        )}

        {checks && (
          <div style={{ display: 'grid', gap: 8 }}>
            {checks.map((check) => (
              <div
                key={check.label}
                style={{
                  border: `1px solid ${check.ok ? GREEN_SOFT : '#fee2e2'}`,
                  background: check.ok ? '#f6fdf8' : '#fff7f7',
                  borderRadius: 10,
                  padding: 10,
                  display: 'grid',
                  gap: 4
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                  <strong style={{ fontSize: 12 }}>{check.label}</strong>
                  <span
                    style={{
                      fontSize: 11,
                      fontWeight: 800,
                      color: check.ok ? GREEN : RED
                    }}
                  >
                    {check.ok ? 'مطابق' : 'مش مطابق'}
                  </span>
                </div>
                <span style={{ fontSize: 11, color: MUTED }}>المطلوب: {check.expected}</span>
                <span style={{ fontSize: 11, color: MUTED }}>اللي لقيناه:</span>
                <span
                  style={{
                    fontSize: 11,
                    color: '#252525',
                    direction: 'ltr',
                    textAlign: 'left',
                    wordBreak: 'break-all',
                    display: 'block'
                  }}
                >
                  {check.found.length ? check.found.join(' · ') : 'مفيش'}
                </span>
                {check.note && (
                  <span style={{ fontSize: 11, color: ORANGE, fontWeight: 700 }}>{check.note}</span>
                )}
              </div>
            ))}

            <div
              style={{
                borderRadius: 10,
                padding: 10,
                background: allOk ? GREEN_SOFT : ORANGE_SOFT,
                color: allOk ? GREEN : ORANGE,
                fontWeight: 800,
                fontSize: 12
              }}
            >
              {allOk
                ? `الدومين ${checkedDomain} متحقق — السجلات بتطابق اللي فيرسل بيطلبه.`
                : `الدومين ${checkedDomain} لسه مش متحقق. ناقص: ${missing.join('، ')}`}
            </div>
            {dnsSource && (
              <p style={{ margin: 0, fontSize: 10, color: MUTED }}>
                القراءة من DNS-over-HTTPS ({dnsSource}) — قيم حقيقية وقت الضغط، مش محفوظة.
              </p>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
