// صفحة كل محلات بورسعيد: بحث بالاسم، وفلتر بالمنطقة وفلتر بالفئة، بنفس كارت المحل.
// البيانات من list_public_shops (المعلنة بس) — والترتيب نفسه اللي في الرئيسية.
import { useEffect, useMemo, useState } from 'react';
import { supabase } from '../lib/supabase';

type Shop = {
  id: string;
  name: string;
  name_ar: string | null;
  category: string | null;
  category_key: string | null;
  area: string | null;
  area_key: string | null;
  logo_url: string | null;
  phone: string | null;
  offer_count: number;
};

const GREEN = '#14532d';
const ORANGE = '#ea580c';
const MUTED = '#777';
const BORDER = '#f1e5dc';

// عدد الأسعار بالعربي الصح: سعر واحد، سعرين، ٣ أسعار، ١١ سعر
const priceCountLabel = (count: number): string => {
  if (!count) return 'الأسعار عند التواصل';
  if (count === 1) return 'سعر واحد';
  if (count === 2) return 'سعرين';
  if (count <= 10) return `${count} أسعار`;
  return `${count} سعر`;
};

const initials = (name: string) => name.trim().slice(0, 2);

export default function ShopsPage({ onOpenShop }: { onOpenShop: (id: string) => void }) {
  const [shops, setShops] = useState<Shop[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [area, setArea] = useState('');
  const [category, setCategory] = useState('');

  useEffect(() => {
    let alive = true;
    void supabase
      .rpc('list_public_shops', { p_limit: 600, p_category: null })
      .then(({ data }) => {
        if (!alive) return;
        setShops((data as Shop[]) || []);
        setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, []);

  // الفلاتر بتيجي من مفاتيح موحّدة على السيرفر (shop_area_key / shop_category_key)
  // عشان «بورسعيد - حي الشرق» و«sharq» يبقوا اختيار واحد، مش ٣٠ اختيار مكرر.
  const countBy = (pick: (shop: Shop) => string | null) => {
    const tally = new Map<string, number>();
    shops.forEach((shop) => {
      const key = (pick(shop) || '').trim();
      if (!key) return;
      tally.set(key, (tally.get(key) || 0) + 1);
    });
    return [...tally.entries()].sort((a, b) => b[1] - a[1]);
  };
  const areas = useMemo(() => countBy((shop) => shop.area_key), [shops]);
  const categories = useMemo(() => countBy((shop) => shop.category_key), [shops]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return shops.filter((shop) => {
      if (area && (shop.area_key || '').trim() !== area) return false;
      if (category && (shop.category_key || '').trim() !== category) return false;
      if (!q) return true;
      const hay = `${shop.name_ar || ''} ${shop.name || ''} ${shop.area || ''}`.toLowerCase();
      return hay.includes(q);
    });
  }, [shops, query, area, category]);

  return (
    <div dir="rtl" style={{ padding: '14px 14px 40px', background: '#fffaf6', minHeight: '100vh' }}>
      <h1 style={{ margin: '0 0 4px', fontSize: 18, fontWeight: 900, color: GREEN }}>
        كل محلات بورسعيد
      </h1>
      <p style={{ margin: '0 0 12px', fontSize: 12, color: MUTED }}>
        {loading ? 'بنحمّل المحلات…' : `${filtered.length} محل من ${shops.length}`}
      </p>

      <input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="ابحث باسم المحل أو المنطقة"
        aria-label="بحث في المحلات"
        style={{
          width: '100%',
          boxSizing: 'border-box',
          padding: '10px 12px',
          borderRadius: 12,
          border: `1px solid ${BORDER}`,
          fontSize: 13,
          marginBottom: 10
        }}
      />

      <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 8 }}>
        <select
          value={area}
          onChange={(event) => setArea(event.target.value)}
          aria-label="فلتر المنطقة"
          style={{ padding: '8px 10px', borderRadius: 10, border: `1px solid ${BORDER}`, fontSize: 12, background: '#fff' }}
        >
          <option value="">كل المناطق</option>
          {areas.map(([item, count]) => (
            <option key={item} value={item}>{`${item} (${count})`}</option>
          ))}
        </select>
        <select
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          aria-label="فلتر الفئة"
          style={{ padding: '8px 10px', borderRadius: 10, border: `1px solid ${BORDER}`, fontSize: 12, background: '#fff' }}
        >
          <option value="">كل الفئات</option>
          {categories.map(([item, count]) => (
            <option key={item} value={item}>{`${item} (${count})`}</option>
          ))}
        </select>
      </div>

      <div style={{ display: 'grid', gap: 8 }}>
        {filtered.map((shop) => (
          <button
            key={shop.id}
            type="button"
            onClick={() => onOpenShop(shop.id)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              width: '100%',
              padding: '10px 12px',
              background: '#fff',
              border: `1px solid ${BORDER}`,
              borderRadius: 14,
              textAlign: 'right',
              cursor: 'pointer'
            }}
          >
            {shop.logo_url ? (
              <span
                style={{
                  width: 40,
                  height: 40,
                  flex: '0 0 40px',
                  borderRadius: 10,
                  overflow: 'hidden',
                  border: `1px solid ${BORDER}`,
                  background: '#fff',
                  display: 'block'
                }}
              >
                <img
                  src={shop.logo_url}
                  alt=""
                  loading="lazy"
                  style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                />
              </span>
            ) : (
              <span
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 10,
                  background: '#dcfce7',
                  color: GREEN,
                  display: 'grid',
                  placeItems: 'center',
                  fontSize: 13,
                  fontWeight: 900
                }}
              >
                {initials(shop.name_ar || shop.name)}
              </span>
            )}
            <span style={{ flex: 1, minWidth: 0 }}>
              <span style={{ display: 'block', fontSize: 13.5, fontWeight: 800, color: GREEN }}>
                {shop.name_ar || shop.name}
              </span>
              <span style={{ display: 'block', fontSize: 11.5, color: MUTED, fontWeight: 700 }}>
                {[shop.category_key || shop.category, shop.area_key || shop.area].filter(Boolean).join(' · ')}
              </span>
            </span>
            <span style={{ fontSize: 11, fontWeight: 800, color: shop.offer_count > 0 ? ORANGE : MUTED }}>
              {priceCountLabel(shop.offer_count)}
            </span>
          </button>
        ))}
      </div>

      {!loading && filtered.length === 0 && (
        <p style={{ marginTop: 18, fontSize: 12.5, color: MUTED }}>مفيش محل مطابق للفلتر ده.</p>
      )}
    </div>
  );
}
