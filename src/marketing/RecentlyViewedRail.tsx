import { Plus } from 'lucide-react';
import { formatMoney } from '../translations';
import './marketing.css';

type MarketingLanguage = 'ar' | 'en';

export type RecentlyViewedItem = {
  id: string;
  name: string;
  price: number | null;
  image: string | null;
};

interface RecentlyViewedRailProps {
  language?: MarketingLanguage;
  items: RecentlyViewedItem[];
  onOpen: (id: string) => void;
  onAdd: (id: string) => void;
}

/**
 * «شوفته قبل كده»: منتجات فتحها الزائر فعلاً في نفس المتصفح.
 * مش توصية محسوبة ومش ادعاء — سجل تصفح محفوظ عنده.
 */
export default function RecentlyViewedRail({
  language = 'ar',
  items,
  onOpen,
  onAdd
}: RecentlyViewedRailProps) {
  const isArabic = language === 'ar';
  if (items.length < 2) return null;

  return (
    <section
      className="mk-section mk-recent"
      aria-label={isArabic ? 'منتجات شوفتها قبل كده' : 'Recently viewed'}
    >
      <div className="mk-head">
        <h2>{isArabic ? 'شوفته قبل كده' : 'Recently viewed'}</h2>
        <span>{isArabic ? 'كمّل من حيث ما وقفت' : 'Pick up where you left off'}</span>
      </div>

      <ul className="mk-recent-rail">
        {items.map((item) => (
          <li key={item.id} className="mk-recent-card">
            <button
              type="button"
              className="mk-recent-open"
              onClick={() => onOpen(item.id)}
              aria-label={item.name}
            >
              <span className="mk-recent-image">
                {item.image ? (
                  <img src={item.image} alt={item.name} loading="lazy" />
                ) : (
                  <span aria-hidden="true">🛍️</span>
                )}
              </span>
              <strong>{item.name}</strong>
              <span className="mk-recent-price">{formatMoney(language, item.price)}</span>
            </button>
            <button
              type="button"
              className="mk-recent-add"
              onClick={() => onAdd(item.id)}
              aria-label={isArabic ? `أضف ${item.name} للسلة` : `Add ${item.name} to cart`}
            >
              <Plus size={13} />
              {isArabic ? 'أضف' : 'Add'}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
