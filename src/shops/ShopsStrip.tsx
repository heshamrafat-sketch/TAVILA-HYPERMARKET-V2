// شريط «محلات بورسعيد» في الرئيسية: صفّين، كل صف بيتزحلق أفقيًا، والكارت بيفتح صفحة المحل.
// صورة المحل: لوجو حقيقي لو موجود، وبعده صورة المحل، وبعده بانر، وبعدهم أول حرفين —
// ومفيش صورة مخترعة ولا مربع فاضي.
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
  shop_image_url?: string | null;
  image_kind?: string | null;
  offer_count: number;
};

const GREEN = '#14532d';
const MUTED = '#777';
const BORDER = '#f1e5dc';
const ORANGE = '#ea580c';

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

  const rows = [shops.slice(0, 5), shops.slice(5, 9)].filter((row) => row.length > 0);

  const imageOf = (shop: Shop) => shop.logo_url || shop.shop_image_url || null;

  return (
    <section style={{ margin: '18px 0 8px', maxWidth: '100%', minWidth: 0 }}>
      <h2 style={{ margin: '0 0 8px', fontSize: 15, fontWeight: 900, color: GREEN }}>
        محلات بورسعيد
      </h2>

      {rows.map((row, rowIndex) => (
        <div
          key={`shops-row-${rowIndex}`}
          style={{
            display: 'flex',
            gap: 10,
            width: '100%',
            minWidth: 0,
            overflowX: 'auto',
            paddingBottom: 6,
            scrollSnapType: 'x mandatory',
            WebkitOverflowScrolling: 'touch'
          }}
        >
          {row.map((shop) => (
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
                cursor: 'pointer',
                scrollSnapAlign: 'start'
              }}
            >
              {imageOf(shop) ? (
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
                    src={imageOf(shop) as string}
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
                  {initials(shop.name_ar || shop.name)}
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
              <span style={{ fontSize: 9.5, fontWeight: 800, color: ORANGE }}>
                {priceCountLabel(shop.offer_count)}
              </span>
            </button>
          ))}
        </div>
      ))}

      {onOpenAll ? (
        <div style={{ display: 'flex', justifyContent: 'center', marginTop: 6 }}>
          <button
            type="button"
            onClick={onOpenAll}
            style={{
              border: 'none',
              background: 'transparent',
              color: ORANGE,
              fontSize: 12.5,
              fontWeight: 900,
              cursor: 'pointer',
              padding: '4px 8px'
            }}
          >
            عرض المزيد ←
          </button>
        </div>
      ) : null}
    </section>
  );
}
