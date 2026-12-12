// صفحة المحل: صورة واسم ونوع ومنطقة وتليفون ورابط خريطة، ومنتجاته لو لها أسعار
// متحققة. المحل اللي لسه من غير منتجات بيقول «المنتجات قادمة» بدل ما نعرض حاجة
// مش حقيقية.
import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { formatMoneyDigits } from '../lib/digits';

type Offer = { name: string; price: number; unit: string | null };

type Shop = {
  id: string;
  name: string;
  category: string | null;
  area: string | null;
  address: string | null;
  phone: string | null;
  website: string | null;
  logo_url: string | null;
  maps_url: string | null;
  products_status: string | null;
  offer_count: number;
  offers: Offer[];
};

const GREEN = '#14532d';
const ORANGE = '#ea580c';
const MUTED = '#777';
const BORDER = '#f1e5dc';

const initials = (name: string): string =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join('');

export default function ShopPage({
  shopId,
  onBack
}: {
  shopId: string;
  onBack: () => void;
}) {
  const [shop, setShop] = useState<Shop | null>(null);
  const [loading, setLoading] = useState(true);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    void supabase
      .rpc('get_public_shop', { p_id: shopId })
      .then(({ data, error }) => {
        if (!alive) return;
        if (error || !data) {
          setMissing(true);
        } else {
          const row = data as Shop;
          setShop({ ...row, offers: (row.offers || []).map((o) => ({ ...o, price: Number(o.price) })) });
        }
        setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [shopId]);

  const card: React.CSSProperties = {
    background: '#fff',
    border: `1px solid ${BORDER}`,
    borderRadius: 16,
    padding: 14,
    display: 'grid',
    gap: 8
  };

  if (loading) {
    return (
      <div style={{ padding: 16, color: MUTED, fontSize: 13 }}>بيتحمّل…</div>
    );
  }

  if (missing || !shop) {
    return (
      <div style={{ padding: 16, display: 'grid', gap: 12 }}>
        <p style={{ fontSize: 14, color: '#252525' }}>المحل ده مش متاح.</p>
        <button
          type="button"
          onClick={onBack}
          style={{
            padding: '11px 14px',
            borderRadius: 12,
            border: `1px solid ${BORDER}`,
            background: '#fff',
            color: GREEN,
            fontWeight: 800,
            fontSize: 13
          }}
        >
          رجوع
        </button>
      </div>
    );
  }

  return (
    <div style={{ display: 'grid', gap: 12, padding: '0 0 28px' }}>
      <button
        type="button"
        onClick={onBack}
        style={{
          justifySelf: 'start',
          padding: '9px 13px',
          borderRadius: 11,
          border: `1px solid ${BORDER}`,
          background: '#fff',
          color: GREEN,
          fontWeight: 800,
          fontSize: 12.5
        }}
      >
        رجوع
      </button>

      <section style={{ ...card, justifyItems: 'center', textAlign: 'center', gap: 6 }}>
        {shop.logo_url ? (
          <img
            src={shop.logo_url}
            alt={shop.name}
            style={{
              width: 96,
              height: 96,
              borderRadius: 22,
              objectFit: 'cover',
              border: `1px solid ${BORDER}`,
              background: '#fff'
            }}
          />
        ) : (
          <div
            aria-hidden
            style={{
              width: 96,
              height: 96,
              borderRadius: 22,
              background: '#dcfce7',
              color: GREEN,
              display: 'grid',
              placeItems: 'center',
              fontSize: 30,
              fontWeight: 900
            }}
          >
            {initials(shop.name)}
          </div>
        )}
        <h1 style={{ margin: 0, fontSize: 18, fontWeight: 900, color: '#252525' }}>{shop.name}</h1>
        <span style={{ fontSize: 12, color: MUTED }}>
          {[shop.category, shop.area].filter(Boolean).join(' · ')}
        </span>
      </section>

      <section style={card}>
        {shop.address ? (
          <div style={{ display: 'grid', gap: 2 }}>
            <span style={{ fontSize: 11, color: MUTED }}>العنوان</span>
            <span style={{ fontSize: 13, color: '#252525', lineHeight: 1.7 }}>{shop.address}</span>
          </div>
        ) : null}
        {shop.phone ? (
          <div style={{ display: 'grid', gap: 4 }}>
            <span style={{ fontSize: 11, color: MUTED }}>التليفون</span>
            <a
              href={`tel:${shop.phone}`}
              dir="ltr"
              style={{
                fontSize: 14,
                fontWeight: 800,
                color: GREEN,
                textDecoration: 'none',
                textAlign: 'right'
              }}
            >
              {shop.phone}
            </a>
          </div>
        ) : (
          <span style={{ fontSize: 12, color: MUTED }}>التليفون لسه مش متحقق.</span>
        )}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {shop.maps_url ? (
            <a
              href={shop.maps_url}
              target="_blank"
              rel="noreferrer"
              style={{
                padding: '10px 13px',
                borderRadius: 11,
                background: GREEN,
                color: '#fff',
                fontSize: 12.5,
                fontWeight: 800,
                textDecoration: 'none'
              }}
            >
              الموقع على الخريطة
            </a>
          ) : null}
          {shop.website ? (
            <a
              href={shop.website}
              target="_blank"
              rel="noreferrer"
              style={{
                padding: '10px 13px',
                borderRadius: 11,
                border: `1px solid ${BORDER}`,
                background: '#fff',
                color: GREEN,
                fontSize: 12.5,
                fontWeight: 800,
                textDecoration: 'none'
              }}
            >
              موقع المحل
            </a>
          ) : null}
        </div>
      </section>

      <section style={card}>
        <strong style={{ fontSize: 13, color: GREEN }}>منتجات المحل</strong>
        {shop.offers.length > 0 ? (
          shop.offers.map((offer) => (
            <div
              key={offer.name}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                gap: 8,
                borderTop: `1px solid ${BORDER}`,
                paddingTop: 7
              }}
            >
              <span style={{ fontSize: 13 }}>
                {offer.name}
                {offer.unit ? ` · ${offer.unit}` : ''}
              </span>
              <strong style={{ fontSize: 13, color: ORANGE }}>
                {formatMoneyDigits(offer.price)} ج.م
              </strong>
            </div>
          ))
        ) : (
          <div style={{ display: 'grid', gap: 4 }}>
            <span style={{ fontSize: 13, fontWeight: 800, color: '#252525' }}>
              المنتجات قادمة
            </span>
            <span style={{ fontSize: 12, color: MUTED, lineHeight: 1.7 }}>
              لسه مفيش أسعار متحققة من المحل ده. أول ما توصل، هتظهر هنا بأسعارها.
            </span>
          </div>
        )}
      </section>
    </div>
  );
}
