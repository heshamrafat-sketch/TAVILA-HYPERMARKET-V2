import { useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import {
  ArrowRight,
  ShoppingCart,
  Baby,
  Beef,
  Candy,
  Carrot,
  Coffee,
  Croissant,
  CupSoda,
  Fish,
  Milk,
  Pizza,
  ShoppingBasket,
  Snowflake,
  Sparkles,
  SprayCan,
  Store,
  UtensilsCrossed,
  Search,
  X,
  type LucideIcon
} from 'lucide-react';
import {
  SOUQ_GROUPS,
  type SouqProductLike,
  type SouqStall,
  type SouqStallIcon
} from './stalls';
import ShopTile, { itemsLabel } from './ShopTile';


import { StallFacade, StallInterior, pickStallPhoto } from './StallArt';
import './souq.css';

// رندرات الدكاكين الحقيقية: مفتاحها نوع الدكان. اللي مش موجود بيفضل بالرسمة.
import { SHOP_RENDERS } from './shopRenders';

// أيقونة كل دكان: بتتحط كبيرة في البلاطة لحد ما رندره ينزل.
const TRADE_ICONS: Record<SouqStallIcon, LucideIcon> = {
  fish: Fish,
  meat: Beef,
  dairy: Milk,
  sweets: Candy,
  bakery: Croissant,
  drinks: CupSoda,
  produce: Carrot,
  cleaning: SprayCan,
  care: Sparkles,
  coffee: Coffee,
  frozen: Snowflake,
  pizza: Pizza,
  baby: Baby,
  grocery: ShoppingBasket,
  meal: UtensilsCrossed,
  other: Store
};


export type SouqCategoryTile = {
  name: string;
  count: number;
  fromPrice: number | null;
  image?: string | null;
};

type SouqPageProps<T extends SouqProductLike> = {
  stalls: SouqStall<T>[];
  categories?: SouqCategoryTile[];
  onOpenCategory?: (name: string) => void;
  activeStallId: string | null;
  cartCount: number;
  renderProduct: (item: T) => ReactNode;
  onOpenStall: (stallId: string) => void;
  onBack: () => void;
  onOpenCart: () => void;
};

const money = (value: number): string => `${value.toFixed(2)} جنيه`;

/** واجهة دكان مرسومة: مظلة مخططة + لافتة + رمز الحاجة اللي الدكان بيبيعها. */
function StallIcon({ icon }: { icon: SouqStallIcon }) {
  return (
    <svg viewBox="0 0 64 56" role="img" aria-hidden="true" className="souq-icon">
      <rect x="7" y="22" width="50" height="30" rx="5" fill="#fff8f1" stroke="#f1e5dc" />
      <rect x="7" y="14" width="50" height="10" rx="3" fill="#14532d" />
      <path d="M11 14h6v10h-6zM23 14h6v10h-6zM35 14h6v10h-6zM47 14h6v10h-6z" fill="#f97316" />
      <rect x="14" y="30" width="36" height="18" rx="3" fill="#dcfce7" />
      {icon === 'fish' && (
        <path d="M22 39c5-5 12-5 17 0-5 5-12 5-17 0z" fill="#14532d" />
      )}
      {icon === 'fish' && <circle cx="36" cy="38" r="1.2" fill="#fff8f1" />}
      {icon === 'meat' && (
        <>
          <circle cx="32" cy="39" r="7" fill="#ea580c" />
          <circle cx="32" cy="39" r="3" fill="#fff8f1" />
        </>
      )}
      {icon === 'produce' && (
        <>
          <path d="M32 45l-6-9h12z" fill="#ea580c" />
          <path d="M32 33c-4-2-5-6-3-8 3 1 4 5 3 8z" fill="#14532d" />
        </>
      )}
      {icon === 'dairy' && (
        <>
          <rect x="26" y="33" width="12" height="14" rx="2" fill="#fff" stroke="#14532d" strokeWidth="1.6" />
          <rect x="29" y="30" width="6" height="4" rx="1" fill="#14532d" />
        </>
      )}
      {icon === 'grocery' && (
        <>
          <path d="M24 44h16l-2-10H26z" fill="#14532d" />
          <path d="M28 34c0-3 8-3 8 0" stroke="#ea580c" strokeWidth="1.6" fill="none" />
        </>
      )}
      {icon === 'drinks' && (
        <>
          <rect x="27" y="33" width="10" height="13" rx="2" fill="#fff" stroke="#14532d" strokeWidth="1.6" />
          <path d="M30 36h4v7h-4z" fill="#f97316" />
        </>
      )}
      {icon === 'coffee' && (
        <>
          <rect x="25" y="35" width="11" height="10" rx="2" fill="#14532d" />
          <path d="M36 37h3a2 2 0 010 4h-3" stroke="#14532d" strokeWidth="1.6" fill="none" />
        </>
      )}
      {icon === 'frozen' && (
        <>
          <path d="M32 32v14M26 35l12 8M38 35l-12 8" stroke="#14532d" strokeWidth="1.8" />
        </>
      )}
      {icon === 'bakery' && (
        <>
          <rect x="24" y="36" width="16" height="9" rx="4" fill="#ea580c" />
          <path d="M28 38v5M32 38v5M36 38v5" stroke="#fff8f1" strokeWidth="1.4" />
        </>
      )}
      {icon === 'pizza' && (
        <>
          <path d="M32 46l-9-13h18z" fill="#f97316" />
          <circle cx="32" cy="39" r="1.4" fill="#fff8f1" />
          <circle cx="29" cy="42" r="1.2" fill="#fff8f1" />
        </>
      )}
      {icon === 'sweets' && (
        <>
          <path d="M24 44c0-6 16-6 16 0z" fill="#ea580c" />
          <circle cx="32" cy="35" r="3" fill="#14532d" />
        </>
      )}
      {icon === 'cleaning' && (
        <>
          <rect x="30" y="30" width="4" height="8" rx="1" fill="#14532d" />
          <path d="M24 38h16l-2 8H26z" fill="#f97316" />
        </>
      )}
      {icon === 'care' && (
        <>
          <rect x="26" y="34" width="12" height="12" rx="3" fill="#fff" stroke="#14532d" strokeWidth="1.6" />
          <path d="M32 37v6M29 40h6" stroke="#14532d" strokeWidth="1.6" />
        </>
      )}
      {icon === 'baby' && (
        <>
          <rect x="27" y="33" width="10" height="13" rx="3" fill="#fff" stroke="#14532d" strokeWidth="1.6" />
          <rect x="30" y="30" width="4" height="3" rx="1" fill="#ea580c" />
        </>
      )}
      {icon === 'meal' && (
        <>
          <circle cx="32" cy="40" r="7" fill="#fff" stroke="#14532d" strokeWidth="1.6" />
          <circle cx="32" cy="40" r="3" fill="#f97316" />
        </>
      )}
      {icon === 'other' && (
        <>
          <rect x="26" y="35" width="12" height="10" rx="2" fill="#14532d" opacity="0.85" />
          <rect x="29" y="32" width="6" height="3" rx="1" fill="#f97316" />
        </>
      )}
    </svg>
  );
}

export default function SouqPage<T extends SouqProductLike>({
  stalls,
  categories = [],
  onOpenCategory,
  activeStallId,
  cartCount,
  renderProduct,
  onOpenStall,
  onBack,
  onOpenCart
}: SouqPageProps<T>) {
  // السوق والدكاكين هي أول حاجة بتفتح: الرندرات هي أقوى حاجة في الصفحة.
  const [mode, setMode] = useState<'categories' | 'stalls'>('stalls');

  // بحث ثابت في السوق والدكان: بيفلتر اللي في الصفحة، مش بينقلّك لصفحة تانية
  const [query, setQuery] = useState('');
  const searchKey = (value: string): string =>
    (value || '')
      .replace(/[\u064B-\u0652]/g, '')
      .replace(/[أإآ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه')
      .trim()
      .toLowerCase();
  const q = searchKey(query);
  const resultsRef = useRef<HTMLElement | null>(null);
  // أول ما تكتب: النتايج بتتزحلق تحت الخانة الثابتة على طول، فأول كارت يبان كامل
  useEffect(() => {
    if (!q) return;
    const node = resultsRef.current;
    if (!node) return;
    const top = node.getBoundingClientRect().top + window.scrollY - 112;
    window.scrollTo({ top: Math.max(0, top), behavior: 'auto' });
  }, [q]);
  // أي انتقال بين السوق ودكان (أو بين دكانين) بيبدأ من أول الصفحة،
  // عشان أول صف كروت مايتحطش تحت الهيدر والخانة الثابتين
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [activeStallId, mode]);

  const matches = (value: string): boolean => !q || searchKey(value).includes(q);
  const groupRefs = useRef<Record<string, HTMLElement | null>>({});

  const activeStall = useMemo(
    () => (activeStallId ? stalls.find((stall) => stall.id === activeStallId) || null : null),
    [activeStallId, stalls]
  );

  const grouped = useMemo(
    () =>
      SOUQ_GROUPS.map((group) => ({
        ...group,
        stalls: stalls.filter((stall) => stall.group === group.id)
      })).filter((group) => group.stalls.length > 0),
    [stalls]
  );

  // البحث بيفلتر الدكاكين باسمها أو باسم أي منتج جواها
  const searchedGroups = useMemo(() => {
    if (!q) return grouped;
    return grouped
      .map((group) => ({
        ...group,
        stalls: group.stalls.filter(
          (stall) =>
            matches(stall.name) ||
            stall.items.some((item) => matches(String((item as { name?: string }).name || '')))
        )
      }))
      .filter((group) => group.stalls.length > 0);
  }, [grouped, q]);

  return (
    <div className={`souq-page${q ? ' is-searching' : ''}`} dir="rtl">
      <header className="souq-head">
        <button type="button" className="souq-head-back" onClick={onBack}>
          <ArrowRight size={16} />
          {activeStall ? 'السوق' : 'رجوع'}
        </button>
        <div className="souq-head-title">
          <strong>{activeStall ? activeStall.name : 'السوق الكبير'}</strong>
          <span>
            {activeStall
              ? `${itemsLabel(activeStall.items.length)} • ${activeStall.note}`
              : `${stalls.length} دكان • بضاعة بأسعارها`}
          </span>
        </div>
        <button type="button" className="souq-head-cart" onClick={onOpenCart} aria-label="السلة">
          <ShoppingCart size={16} />
          <span>{cartCount}</span>
        </button>
      </header>

      {/* بحث ثابت تحت الهيدر: بيفضل في مكانه وانت نازل، وبيفلتر اللي في الصفحة */}
      <div className="souq-searchbar">
        <Search size={15} strokeWidth={2.2} aria-hidden="true" />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={activeStall ? `ابحث في ${activeStall.name}` : 'ابحث في السوق والدكاكين'}
          aria-label="بحث"
        />
        {query ? (
          <button type="button" className="souq-search-clear" onClick={() => setQuery('')} aria-label="مسح البحث">
            <X size={14} />
          </button>
        ) : null}
      </div>

      {activeStall ? (
        <main className="souq-body" ref={resultsRef}>
          <div className="souq-stall-inside">
            <StallInterior
              icon={activeStall.icon}
              photo={pickStallPhoto(activeStall.items, activeStall.icon)}
            />
            <p className="souq-stall-inside-note">{activeStall.note}</p>
          </div>
          <div className="tavila-product-grid souq-products">
            {activeStall.items
              .filter((item) => matches(String((item as { name?: string }).name || '')))
              .map((item) => (
                <div key={item.id}>{renderProduct(item)}</div>
              ))}
          </div>
        </main>
      ) : (
        <main className="souq-body" ref={resultsRef}>
          {/* صف ثابت تحت الهيدر: السوق والدكاكين الأول، وبعده أقسام Tavila */}
          <div className="souq-switch" role="tablist" aria-label="طريقة العرض">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'stalls'}
              className={`souq-switch-btn${mode === 'stalls' ? ' is-on' : ''}`}
              onClick={() => setMode('stalls')}
            >
              <img
                src={SHOP_RENDERS.produce || SHOP_RENDERS.grocery || '/banners/shops/gate-1200x600.webp'}
                alt=""
                loading="lazy"
              />
              <span className="souq-switch-text">
                <strong>السوق والدكاكين</strong>
                <small>{stalls.length} دكان</small>
              </span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'categories'}
              className={`souq-switch-btn${mode === 'categories' ? ' is-on' : ''}`}
              onClick={() => setMode('categories')}
            >
              <img
                src={categories[0]?.image || SHOP_RENDERS.grocery || '/banners/shops/gate-1200x600.webp'}
                alt=""
                loading="lazy"
              />
              <span className="souq-switch-text">
                <strong>أقسام Tavila</strong>
                <small>{categories.length} قسم</small>
              </span>
            </button>
          </div>

          {mode === 'categories' ? (
            categories.length > 0 ? (
              <section className="souq-group">
                <h2 className="souq-group-title">أقسام المتجر زي ما هي</h2>
                <div className="souq-grid souq-cats">
                  {categories.filter((category) => matches(category.name)).map((category) => (
                    <ShopTile
                      key={category.name}
                      name={category.name}
                      count={category.count}
                      fromPrice={category.fromPrice}
                      image={category.image || null}
                      onClick={() => onOpenCategory?.(category.name)}
                    />
                  ))}
                </div>
                {/* آخر القايمة: زرار الدكاكين عشان اللي قلّب لتحت ما يرجعش لفوق */}
                <button
                  type="button"
                  className="souq-switch-tail"
                  onClick={() => {
                    setMode('stalls');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                >
                  <Store size={17} strokeWidth={2} />
                  <span>السوق والدكاكين</span>
                  <small>{stalls.length} دكان</small>
                </button>
              </section>
            ) : (
              <p className="souq-empty">مفيش أقسام معروضة دلوقتي.</p>
            )
          ) : (
            <>
              <div className="souq-chips" aria-label="انتقال سريع بين مجموعات الدكاكين">
                {searchedGroups.map((group) => (
                  <button
                    type="button"
                    key={group.id}
                    className="souq-chip"
                    onClick={() => {
                      const target = groupRefs.current[group.id];
                      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }}
                  >
                    {group.name}
                  </button>
                ))}
              </div>
              {searchedGroups.map((group) => (
                <section
                  key={group.id}
                  className="souq-group"
                  ref={(node) => {
                    groupRefs.current[group.id] = node;
                  }}
                >
                  <h2 className="souq-group-title">{group.name}</h2>
                  <div className="souq-grid">
                    {group.stalls.map((stall) => (
                      <ShopTile
                        key={stall.id}
                        name={stall.name}
                        count={stall.items.length}
                        fromPrice={stall.fromPrice}
                        image={SHOP_RENDERS[stall.icon]}
                        icon={
                          <span className="shop-tile-placeholder" aria-hidden="true">
                            {(() => {
                              const Icon = TRADE_ICONS[stall.icon] || Store;
                              return <Icon size={56} strokeWidth={1.4} />;
                            })()}
                          </span>
                        }
                        onClick={() => onOpenStall(stall.id)}
                      />
                    ))}
                  </div>
                </section>
              ))}
              {/* آخر قايمة الدكاكين: زرار الأقسام */}
              <button
                type="button"
                className="souq-switch-tail"
                onClick={() => {
                  setMode('categories');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                <ShoppingBasket size={17} strokeWidth={2} />
                <span>أقسام Tavila</span>
                <small>{categories.length} قسم</small>
              </button>
            </>
          )}
        </main>
      )}
    </div>
  );
}
