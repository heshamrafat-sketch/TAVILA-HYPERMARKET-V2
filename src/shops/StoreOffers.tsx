// «عروض المتاجر» في صفحة المنتج: نفس المنتج عند أكتر من متجر، الأرخص الأول.
// كل سعر جاي من store_offers_public — أي عرض من غير مصدر أو تاريخ مش بيوصل هنا.
import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { formatMoneyDigits } from '../lib/digits';

type Offer = {
  store_id: string;
  store_name: string;
  store_name_ar: string | null;
  logo_url: string | null;
  area: string | null;
  branch: string | null;
  display_price: number;
  price_offer: number | null;
  price_previous: number | null;
  offer_expires: string | null;
  offer_live: boolean;
  source_url: string;
  captured_at: string;
  freshness: string;
};

const GREEN = '#14532d';
const ORANGE = '#ea580c';
const MUTED = '#777';
const BORDER = '#f1e5dc';

export default function StoreOffers({
  productId,
  onOpenShop
}: {
  productId: string;
  onOpenShop: (storeId: string) => void;
}) {
  const [offers, setOffers] = useState<Offer[]>([]);

  useEffect(() => {
    let alive = true;
    void supabase
      .rpc('product_store_offers', { p_product_id: productId })
      .then(({ data }) => {
        if (!alive) return;
        setOffers(((data as Offer[]) || []).map((o) => ({ ...o, display_price: Number(o.display_price) })));
      });
    return () => {
      alive = false;
    };
  }, [productId]);

  if (offers.length === 0) return null;

  return (
    <section style={{ marginTop: 20 }}>
      <h3 style={{ margin: '0 0 8px', fontSize: 14, fontWeight: 900, color: GREEN }}>
        عروض المتاجر ({formatMoneyDigits(offers.length)})
      </h3>
      <div style={{ display: 'grid', gap: 8 }}>
        {offers.map((offer) => (
          <div
            key={`${offer.store_id}-${offer.source_url}`}
            style={{
              display: 'grid',
              gap: 4,
              padding: 10,
              borderRadius: 14,
              border: `1px solid ${BORDER}`,
              background: '#fff'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
              <button
                type="button"
                onClick={() => onOpenShop(offer.store_id)}
                style={{
                  background: 'none',
                  border: 0,
                  padding: 0,
                  textAlign: 'right',
                  cursor: 'pointer',
                  color: GREEN,
                  fontSize: 12.5,
                  fontWeight: 800
                }}
              >
                {offer.store_name_ar || offer.store_name}
                {offer.branch ? ` — ${offer.branch}` : ''}
              </button>
              <strong style={{ fontSize: 13, color: ORANGE, whiteSpace: 'nowrap' }}>
                {formatMoneyDigits(offer.display_price)} ج.م
              </strong>
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
              {offer.price_offer !== null && offer.price_previous !== null ? (
                <span style={{ fontSize: 11, color: MUTED, textDecoration: 'line-through' }}>
                  {formatMoneyDigits(offer.price_previous)}
                </span>
              ) : null}
              {offer.area ? <span style={{ fontSize: 10.5, color: MUTED }}>{offer.area}</span> : null}
              <span style={{ fontSize: 10.5, color: MUTED }}>
                السعر محدّث بتاريخ {new Date(offer.captured_at).toLocaleDateString('ar-EG')}
              </span>
              {offer.freshness === 'needs_update' ? (
                <span style={{ fontSize: 10, fontWeight: 800, color: '#b45309' }}>محتاج تحديث</span>
              ) : null}
              {offer.offer_live && offer.offer_expires ? (
                <span style={{ fontSize: 10.5, color: GREEN }}>
                  العرض لحد {new Date(offer.offer_expires).toLocaleDateString('ar-EG')}
                </span>
              ) : null}
              <a
                href={offer.source_url}
                target="_blank"
                rel="noreferrer"
                style={{ fontSize: 10.5, color: GREEN, fontWeight: 800 }}
              >
                المصدر
              </a>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
