// صفحة منتج بتقرأ من الداتابيز: catalog_products + store_offers (عبر get_public_product).
// كل سعر هنا سعر منشور من المتجر نفسه بتاريخ رصده، والتوفر لكل فرع لوحده.
import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { formatMoneyDigits } from '../lib/digits';

type Offer = {
  branch: string | null;
  price_current: number | null;
  availability: string | null;
  source_url: string | null;
  captured_at: string | null;
  store_name: string | null;
  store_name_ar: string | null;
};

type Payload = {
  product: {
    id: string;
    name: string;
    section: string | null;
    subdivision: string | null;
    brand: string | null;
    size: string | null;
    image_source_url: string | null;
  };
  offers: Offer[];
  min_price: number | null;
  max_price: number | null;
};

const GREEN = '#14532d';
const ORANGE = '#ea580c';
const MUTED = '#777';
const BORDER = '#f1e5dc';

const dateLabel = (iso: string | null) => (iso ? iso.slice(0, 10) : '');

export default function DbProductPage({
  productId,
  onBack
}: {
  productId: string;
  onBack: () => void;
}) {
  const [data, setData] = useState<Payload | null>(null);
  const [loading, setLoading] = useState(true);
  const [branch, setBranch] = useState('');

  useEffect(() => {
    let alive = true;
    void supabase.rpc('get_public_product', { p_id: productId }).then(({ data: payload }) => {
      if (!alive) return;
      const next = (payload as Payload) || null;
      setData(next);
      setBranch(next?.offers?.[0]?.branch || '');
      setLoading(false);
    });
    return () => {
      alive = false;
    };
  }, [productId]);

  if (loading) {
    return <div dir="rtl" style={{ padding: 20, color: MUTED, fontSize: 13 }}>بنحمّل المنتج…</div>;
  }

  if (!data) {
    return (
      <div dir="rtl" style={{ padding: 20 }}>
        <p style={{ fontSize: 13.5, color: GREEN, fontWeight: 800 }}>المنتج ده مش موجود.</p>
        <button type="button" onClick={onBack} style={{ border: 'none', background: 'transparent', color: ORANGE, fontSize: 13, fontWeight: 900, padding: 0 }}>
          رجوع
        </button>
      </div>
    );
  }

  const { product, offers } = data;
  const branches = [...new Set(offers.map((offer) => offer.branch).filter(Boolean))] as string[];
  const current = offers.filter((offer) => offer.branch === branch);
  const shown = current[0] || offers[0] || null;
  const available = shown?.availability === 'available';

  return (
    <div dir="rtl" style={{ padding: '12px 14px 40px', background: '#fffaf6', minHeight: '100vh' }}>
      <button
        type="button"
        onClick={onBack}
        style={{ border: 'none', background: 'transparent', color: ORANGE, fontSize: 12.5, fontWeight: 900, padding: 0, marginBottom: 10 }}
      >
        → رجوع
      </button>

      <div style={{ background: '#fff', border: `1px solid ${BORDER}`, borderRadius: 16, padding: 12 }}>
        {product.image_source_url ? (
          <img
            src={product.image_source_url}
            alt={product.name}
            style={{ width: '100%', height: 220, objectFit: 'contain', borderRadius: 12, background: '#fff' }}
          />
        ) : null}

        <h1 style={{ margin: '10px 0 4px', fontSize: 16, fontWeight: 900, color: GREEN, lineHeight: 1.5 }}>
          {product.name}
        </h1>
        <p style={{ margin: 0, fontSize: 12, color: MUTED, fontWeight: 700 }}>
          {[product.brand, product.size].filter(Boolean).join(' · ')}
        </p>
        {product.section ? <p style={{ margin: '2px 0 0', fontSize: 11.5, color: MUTED }}>{product.section}</p> : null}

        <div style={{ marginTop: 12, display: 'flex', alignItems: 'baseline', gap: 8 }}>
          <span style={{ fontSize: 20, fontWeight: 900, color: GREEN }}>
            {shown?.price_current != null ? `${formatMoneyDigits(shown.price_current)} جنيه` : 'السعر غير منشور'}
          </span>
          <span style={{ fontSize: 11, fontWeight: 800, color: available ? GREEN : ORANGE }}>
            {available ? 'متاح في الفرع' : 'غير متاح حاليًا في الفرع'}
          </span>
        </div>

        {branches.length > 1 ? (
          <div style={{ display: 'flex', gap: 6, marginTop: 10, flexWrap: 'wrap' }}>
            {branches.map((name) => {
              const on = name === branch;
              return (
                <button
                  key={name}
                  type="button"
                  onClick={() => setBranch(name)}
                  style={{
                    padding: '6px 10px',
                    borderRadius: 999,
                    border: `1px solid ${on ? GREEN : BORDER}`,
                    background: on ? '#dcfce7' : '#fff',
                    color: on ? GREEN : '#252525',
                    fontSize: 11.5,
                    fontWeight: 800,
                    cursor: 'pointer'
                  }}
                >
                  {name}
                </button>
              );
            })}
          </div>
        ) : null}

        <p style={{ margin: '12px 0 0', fontSize: 11, color: MUTED, lineHeight: 1.7 }}>
          السعر منشور على متجر {shown?.store_name_ar || shown?.store_name || 'المحل'}، رُصد في {dateLabel(shown?.captured_at)}.
          التوفر بيتغير من فرع لفرع، وده اللي المتجر نفسه بيقوله وقت الرصد.
        </p>
        {shown?.source_url ? (
          <a
            href={shown.source_url}
            target="_blank"
            rel="noreferrer"
            style={{ display: 'inline-block', marginTop: 6, fontSize: 11.5, fontWeight: 900, color: ORANGE }}
          >
            صفحة المنتج على المتجر
          </a>
        ) : null}
      </div>
    </div>
  );
}
