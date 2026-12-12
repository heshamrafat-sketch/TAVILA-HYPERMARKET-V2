// شريط «محلات بورسعيد» في الرئيسية: لوجو المحل واسمه، والضغط يفتح صفحته.
// المحلات بتيجي من list_public_shops (المعلنة بس)، واللي مالوش لوجو بياخد
// أول حرفين من اسمه في دايرة — مفيش صورة مخترعة.
import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

type Shop = {
  id: string;
  name: string;
  name_ar: string | null;
  category: string | null;
  area: string | null;
  area_key: string | null;
  logo_url: string | null;
  offer_count: number;
};

const GREEN = '#14532d';
const MUTED = '#777';
const BORDER = '#f1e5dc';
const ORANGE_FALLBACK = '#ea580c';

// عدد الأسعار بالعربي الصح: سعر واحد، سعرين، ٣ أسعار، ١١ سعر
const priceCountLabel = (count: number): string => {
  if (!count) return 'الأسعار عند التواصل';
  if (count === 1) return 'سعر واحد';
  if (count === 2) return 'سعرين';
  if (count <= 10) return `${count} أسعار`;
  return `${count} سعر`;
};

const initials = (name: string): string =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join('');

export default function ShopsStrip({
  onOpenShop,
  onOpenAll,
  limit = 9
}: {
  onOpenShop: (id: string) => void;
  onOpenAll?: () => void;
  limit?: number;
}) {
  const [shops, setShops] = useState<Shop[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    void supabase
      .rpc('list_public_shops', { p_limit: limit, p_category: null })
      .then(({ data }) => {
        if (!alive) return;
        setShops((data as Shop[]) || []);
        setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [limit]);

  if (loading || shops.length === 0) return null;

  return (
    <section style={{ margin: '18px 0 8px', maxWidth: '100%', minWidth: 0, paddingInline: 14, boxSizing: 'border-box' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'baseline',
          justifyContent: 'space-between',
          gap: 8,
          marginBottom: 8
        }}
      >
        <h2 style={{ margin: 0, fontSize: 15, fontWeight: 900, color: GREEN }}>
          محلات بورسعيد
        </h2>
        {onOpenAll ? (
          <button
            type="button"
            onClick={onOpenAll}
            style={{
              border: 'none',
              background: 'transparent',
              color: ORANGE_FALLBACK,
              fontSize: 12,
              fontWeight: 900,
              cursor: 'pointer',
              padding: 0
            }}
          >
            عرض المزيد ←
          </button>
        ) : (
          <span style={{ fontSize: 11, color: MUTED }}>دوس على المحل تشوف بياناته</span>
        )}
      </div>
      <div
        style={{
          display: 'flex',
          gap: 10,
          width: '100%',
          minWidth: 0,
          overflowX: 'auto',
          scrollSnapType: 'x mandatory',
          paddingBottom: 6,
          WebkitOverflowScrolling: 'touch'
        }}
      >
        {shops.map((shop) => (
          <button
            key={shop.id}
            type="button"
            onClick={() => onOpenShop(shop.id)}
            style={{
              flex: '0 0 104px',
              display: 'grid',
              gap: 6,
              justifyItems: 'center',
              padding: 8,
              borderRadius: 14,
              border: `1px solid ${BORDER}`,
              background: '#fff',
              cursor: 'pointer'
            }}
          >
            {shop.logo_url ? (
              <span
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: 16,
                  overflow: 'hidden',
                  border: `1px solid ${BORDER}`,
                  background: '#fff',
                  display: 'grid',
                  placeItems: 'center',
                  padding: 5,
                  boxSizing: 'border-box'
                }}
              >
                <img
                  src={shop.logo_url}
                  alt={shop.name_ar || shop.name}
                  loading="lazy"
                  style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }}
                />
              </span>
            ) : (
              <span
                aria-hidden
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: 16,
                  background: '#dcfce7',
                  color: GREEN,
                  display: 'grid',
                  placeItems: 'center',
                  fontSize: 20,
                  fontWeight: 900
                }}
              >
                {initials(shop.name)}
              </span>
            )}
            <span
              style={{
                fontSize: 11,
                fontWeight: 800,
                color: '#252525',
                textAlign: 'center',
                lineHeight: 1.35,
                maxWidth: '100%',
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
                minHeight: 30
              }}
            >
              {shop.name_ar || shop.name}
            </span>
            {shop.area_key || shop.area ? (
              <span style={{ fontSize: 9.5, color: MUTED }}>{shop.area_key || shop.area}</span>
            ) : null}
            <span style={{ fontSize: 9.5, fontWeight: 800, color: '#ea580c' }}>
              {priceCountLabel(shop.offer_count)}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
