import { useState } from 'react';
import { ArrowRight, Check, Minus, Plus, ShoppingCart, Store } from 'lucide-react';
import { Language, formatMoney } from './translations';
import { STORE_WHATSAPP_E164, STORE_WHATSAPP_DISPLAY } from './lib/storeContact';


/** لينك المنتج المباشر: /p/<id> — الـid ثابت ومش بيتغير مع تغيير الاسم. */
const productShareLink = (id: string): string =>
  `${typeof window !== 'undefined' ? window.location.origin : ''}/p/${encodeURIComponent(id)}`;

/** على الموبايل شير النظام، وعلى الديسكتوب نسخ اللينك. */
const shareProductLink = async (
  id: string,
  name: string
): Promise<'copied' | 'shared' | 'failed'> => {
  const url = productShareLink(id);
  const nav = typeof navigator !== 'undefined' ? navigator : undefined;
  if (nav && typeof nav.share === 'function') {
    try {
      await nav.share({ title: name, text: name, url });
      return 'shared';
    } catch {
      // المستخدم قفل الشير — بنكمل على النسخ
    }
  }
  try {
    if (nav && nav.clipboard && nav.clipboard.writeText) {
      await nav.clipboard.writeText(url);
      return 'copied';
    }
  } catch {
    // fallback تحت
  }
  return 'failed';
};

import StoreOffers from './shops/StoreOffers';

export type ProductPageItem = {
  id: string;
  name: string;
  description: string;
  price: number | null;
  category: string;
  subcategory: string;
  image: string | null;
  brand: string;
  variant: string;
  packSize: string;
  availability: 'available' | 'out_of_stock' | 'coming_soon' | 'price_pending';
};

const GREEN = '#14532d';
const GREEN_SOFT = '#166534';
const ORANGE = '#ea580c';
const CREAM = '#f7f4ee';
const BORDER = '#ece6da';
const MUTED = '#78716c';

// «حسب سعر اليوم» بيتباع من غير رقم — السعر بيتأكد وقت التجهيز.
const canBuy = (item: ProductPageItem): boolean => {
  if (item.availability === 'price_pending') return true;
  return (
    item.availability === 'available' &&
    typeof item.price === 'number' &&
    Number.isFinite(item.price) &&
    item.price > 0
  );
};

function PriceText({
  item,
  language,
  size,
  deal = null
}: {
  item: ProductPageItem;
  language: Language;
  size: number;
  deal?: { label: string; finalPrice: number } | null;
}) {
  const isAr = language === 'ar';

  if (item.price === null) {
    return (
      <span
        style={{
          display: 'inline-block',
          padding: '4px 12px',
          borderRadius: 999,
          background: '#fde9d7',
          color: '#b45309',
          fontSize: Math.max(11.5, size - 10),
          fontWeight: 800
        }}
      >
        {isAr ? 'حسب سعر اليوم' : 'Price of the day'}
      </span>
    );
  }

  if (deal) {
    return (
      <div>
        <strong style={{ color: '#c2410c', fontSize: size, fontWeight: 900 }}>
          {formatMoney(language, deal.finalPrice)}
        </strong>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            flexWrap: 'wrap',
            marginTop: 2
          }}
        >
          <span
            style={{
              fontSize: Math.max(11, size - 15),
              color: '#9ca3af',
              textDecoration: 'line-through'
            }}
          >
            {formatMoney(language, item.price)}
          </span>
          <span
            style={{
              fontSize: 10,
              fontWeight: 900,
              color: '#c2410c',
              background: '#fff0e5',
              border: '1px solid #fdba74',
              borderRadius: 999,
              padding: '2px 7px'
            }}
          >
            {deal.label}
          </span>
        </div>
      </div>
    );
  }

  return (
    <strong style={{ color: GREEN, fontSize: size, fontWeight: 900 }}>
      {formatMoney(language, item.price)}
    </strong>
  );
}

function AvailabilityChip({
  item,
  isAr
}: {
  item: ProductPageItem;
  isAr: boolean;
}) {
  const outOfStock = item.availability === 'out_of_stock';
  const pending = item.price === null || item.availability === 'price_pending';
  const label = outOfStock
    ? isAr
      ? 'غير متوفر حالياً'
      : 'Out of stock'
    : isAr
      ? 'متوفر'
      : 'Available';
  const bg = outOfStock ? '#fef2f2' : pending ? '#fff7ed' : '#f0fdf4';
  const color = outOfStock ? '#b91c1c' : pending ? '#b45309' : GREEN_SOFT;

  return (
    <span
      style={{
        display: 'inline-block',
        padding: '5px 12px',
        borderRadius: 999,
        background: bg,
        color,
        fontSize: 12,
        fontWeight: 800
      }}
    >
      {label}
    </span>
  );
}

function MiniTile({
  item,
  language,
  placeholderImage,
  onAdd,
  onOpen
}: {
  item: ProductPageItem;
  language: Language;
  placeholderImage: string;
  onAdd: (id: string, quantity?: number) => void;
  onOpen: (id: string) => void;
  promo?: {
    title: string;
    subtitle?: string | null;
    imageUrl: string;
    ctaLabel: string;
    onOpen: () => void;
  } | null;
  variety?: { id: string; name: string; image: string; price: number; stallName: string }[];
  stallName?: string | null;
  onOpenStall?: () => void;
}) {
  const isAr = language === 'ar';
  const [added, setAdded] = useState(false);
  const buyable = canBuy(item);

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 6,
        padding: 8,
        borderRadius: 14,
        background: '#ffffff',
        border: `1px solid ${BORDER}`
      }}
    >
      <button
        type="button"
        onClick={() => onOpen(item.id)}
        aria-label={isAr ? `صفحة ${item.name}` : `Open ${item.name}`}
        style={{
          padding: 0,
          border: 'none',
          background: CREAM,
          borderRadius: 10,
          overflow: 'hidden',
          cursor: 'pointer'
        }}
      >
        <img
          src={item.image || placeholderImage}
          alt={item.name}
          loading="lazy"
          onError={(event) => {
            event.currentTarget.src = placeholderImage;
          }}
          style={{
            display: 'block',
            width: '100%',
            aspectRatio: '1 / 1',
            objectFit: 'cover'
          }}
        />
      </button>

      <button
        type="button"
        onClick={() => onOpen(item.id)}
        style={{
          padding: 0,
          border: 'none',
          background: 'transparent',
          textAlign: 'start',
          cursor: 'pointer',
          color: GREEN,
          fontSize: 12,
          fontWeight: 800,
          lineHeight: 1.5,
          minHeight: 36
        }}
      >
        {item.name}
      </button>

      <div style={{ fontSize: 10.5, color: MUTED, minHeight: 14 }}>
        {[
          item.brand,
          // المقاس من غير رقم («لتر» لوحدها) ما بيتطبعش خالص
          item.packSize && /\d/.test(item.packSize) ? item.packSize : ''
        ]
          .filter(Boolean)
          .join(' • ')}
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 6
        }}
      >
        <PriceText item={item} language={language} size={13} />
        {buyable && (
          <button
            type="button"
            aria-label={isAr ? 'أضف للسلة' : 'Add to cart'}
            onClick={() => {
              onAdd(item.id, 1);
              setAdded(true);
              window.setTimeout(() => setAdded(false), 1200);
            }}
            style={{
              width: 32,
              height: 32,
              borderRadius: '50%',
              border: 'none',
              background: added ? '#15803d' : ORANGE,
              color: '#ffffff',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              flexShrink: 0
            }}
          >
            {added ? <Check size={16} /> : <Plus size={16} />}
          </button>
        )}
      </div>
    </div>
  );
}

export default function ProductPage({
  product,
  similar,
  pairings,
  language,
  placeholderImage,
  quantityInCart,
  deal = null,
  cartCount,
  onOpenCart,
  onChangeQuantity,
  onBack,
  onAdd,
  onOpen,
  promo = null,
  variety = [],
  stallName = null,
  onOpenStall
}: {
  product: ProductPageItem;
  similar: ProductPageItem[];
  pairings: ProductPageItem[];
  language: Language;
  placeholderImage: string;
  quantityInCart: number;
  deal?: { label: string; finalPrice: number } | null;
  cartCount: number;
  onOpenCart: () => void;
  onChangeQuantity: (id: string, amount: number) => void;
  onBack: () => void;
  onAdd: (id: string, quantity?: number) => void;
  onOpen: (id: string) => void;
}) {
  const isAr = language === 'ar';
  const [quantity, setQuantity] = useState(1);
  const [shareNote, setShareNote] = useState('');
  const [added, setAdded] = useState(false);
  const buyable = canBuy(product);
  // الوصف: لو النص هو نفسه اسم القسم أو التقسيم، ده مش وصف — الخانة بتتشال.
  const rawDescription = (product.description || '').trim();
  const description =
    rawDescription &&
    rawDescription !== (product.category || '').trim() &&
    rawDescription !== (product.subcategory || '').trim()
      ? rawDescription
      : '';

  const sectionTitle = (title: string, hint?: string) => (
    <div style={{ margin: '0 0 10px' }}>
      <h2
        style={{
          margin: 0,
          color: GREEN,
          fontSize: 16,
          fontWeight: 900
        }}
      >
        {title}
      </h2>
      {hint && (
        <p style={{ margin: '3px 0 0', color: MUTED, fontSize: 11.5 }}>
          {hint}
        </p>
      )}
    </div>
  );

  // صف واحد بيتزحلق بالعرض: الكارت اللي بعده يبان من الطرف، مش شبكة بتاكل الشاشة.
  const grid = (items: ProductPageItem[]) => (
    <div
      style={{
        display: 'flex',
        gap: 10,
        overflowX: 'auto',
        overflowY: 'hidden',
        scrollSnapType: 'x mandatory',
        WebkitOverflowScrolling: 'touch',
        paddingBottom: 6,
        scrollbarWidth: 'thin'
      }}
    >
      {items.map((item) => (
        <div
          key={item.id}
          style={{
            flex: '0 0 calc((100% - 10px) / 2)',
            maxWidth: 'calc((100% - 10px) / 2)',
            scrollSnapAlign: 'start'
          }}
        >
          <MiniTile
            item={item}
            language={language}
            placeholderImage={placeholderImage}
            onAdd={onAdd}
            onOpen={onOpen}
          />
        </div>
      ))}
    </div>
  );

  // إعلان من طبقة التسويق بيتحط مكان القسم الفاضي، ولو مفيش إعلان شغال
  // القسم بيتقفل خالص بدل إطار فاضي.
  const promoCard = (ad: {
    title: string;
    subtitle?: string | null;
    imageUrl: string;
    ctaLabel: string;
    onOpen: () => void;
  }) => (
    <button
      type="button"
      onClick={ad.onOpen}
      style={{
        display: 'grid',
        gap: 6,
        width: '100%',
        padding: 10,
        border: `1px solid ${BORDER}`,
        borderRadius: 14,
        background: '#ffffff',
        textAlign: 'start',
        cursor: 'pointer'
      }}
    >
      <img
        src={ad.imageUrl}
        alt=""
        loading="lazy"
        style={{
          width: '100%',
          height: 128,
          objectFit: 'cover',
          borderRadius: 10,
          display: 'block'
        }}
      />
      <strong style={{ color: GREEN, fontSize: 13.5, fontWeight: 900 }}>
        {ad.title}
      </strong>
      {ad.subtitle ? (
        <span style={{ color: MUTED, fontSize: 11.5 }}>{ad.subtitle}</span>
      ) : null}
      <span
        style={{
          justifySelf: 'start',
          marginTop: 2,
          padding: '5px 12px',
          borderRadius: 999,
          background: ORANGE,
          color: '#fff',
          fontSize: 11.5,
          fontWeight: 800
        }}
      >
        {ad.ctaLabel}
      </span>
    </button>
  );

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      style={{
        padding: '12px 14px 90px',
        background: '#fffdf9',
        minHeight: '100vh'
      }}
    >
      <div
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 6,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          margin: '0 -14px 12px',
          padding: '8px 14px',
          background: '#fffdf9',
          borderBottom: `1px solid ${BORDER}`
        }}
      >
        <button
          type="button"
          onClick={onBack}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '8px 12px',
            borderRadius: 999,
            border: `1px solid ${BORDER}`,
            background: '#ffffff',
            color: GREEN,
            fontSize: 12.5,
            fontWeight: 800,
            cursor: 'pointer'
          }}
        >
          <ArrowRight size={15} />
          {isAr ? 'رجوع' : 'Back'}
        </button>

        <span style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>
        <button
          type="button"
          onClick={async () => {
            const result = await shareProductLink(product.id, product.name);
            setShareNote(result === 'copied' ? 'اتنسخ' : result === 'shared' ? 'اتشير' : '');
            window.setTimeout(() => setShareNote(''), 1800);
          }}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '8px 12px',
            borderRadius: 999,
            border: `1px solid ${BORDER}`,
            background: '#ffffff',
            color: GREEN,
            fontSize: 12.5,
            fontWeight: 800,
            cursor: 'pointer'
          }}
        >
          {shareNote || (isAr ? 'شارك' : 'Share')}
        </button>
        <a
          href={`https://wa.me/${STORE_WHATSAPP_E164.replace('+', '')}?text=${encodeURIComponent(
            `استفسار عن ${product.name}${product.size ? ` (${product.size})` : ''} من تافيلا`
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          title={STORE_WHATSAPP_DISPLAY}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '8px 12px',
            borderRadius: 999,
            border: '1px solid #bbf7d0',
            background: '#dcfce7',
            color: GREEN,
            fontSize: 12.5,
            fontWeight: 800,
            textDecoration: 'none'
          }}
        >
          {isAr ? 'واتساب' : 'WhatsApp'}
        </a>
        <button
          type="button"
          onClick={onOpenCart}
          aria-label={
            isAr ? `السلة، ${cartCount} صنف` : `Cart, ${cartCount} items`
          }
          style={{
            position: 'relative',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '8px 12px',
            borderRadius: 999,
            border: `1px solid ${cartCount > 0 ? '#fdba74' : BORDER}`,
            background: cartCount > 0 ? '#fff0e5' : '#ffffff',
            color: cartCount > 0 ? ORANGE : GREEN,
            fontSize: 12.5,
            fontWeight: 900,
            cursor: 'pointer'
          }}
        >
          <ShoppingCart size={15} />
          {isAr ? 'السلة' : 'Cart'}
          <span
            style={{
              minWidth: 18,
              height: 18,
              padding: '0 5px',
              borderRadius: 99,
              background: cartCount > 0 ? ORANGE : '#e7e5e4',
              color: cartCount > 0 ? '#ffffff' : '#57534e',
              fontSize: 11,
              fontWeight: 900,
              display: 'inline-grid',
              placeItems: 'center'
            }}
          >
            {cartCount}
          </span>
        </button>
        </span>
      </div>

      <div
        style={{
          borderRadius: 18,
          border: `1px solid ${BORDER}`,
          background: CREAM,
          overflow: 'hidden'
        }}
      >
        <img
          src={product.image || placeholderImage}
          alt={product.name}
          onError={(event) => {
            event.currentTarget.src = placeholderImage;
          }}
          style={{
            display: 'block',
            width: '100%',
            height: 'auto',
            maxHeight: 360,
            objectFit: 'contain'
          }}
        />
      </div>

      <h1
        style={{
          margin: '14px 0 4px',
          color: GREEN,
          fontSize: 20,
          fontWeight: 900,
          lineHeight: 1.45
        }}
      >
        {product.name}
      </h1>

      <div style={{ fontSize: 12, color: MUTED, lineHeight: 1.7 }}>
        {[product.brand, product.packSize].filter(Boolean).join(' • ')}
      </div>

      {stallName ? (
        <button
          type="button"
          onClick={onOpenStall}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            marginTop: 8,
            padding: '5px 11px',
            borderRadius: 999,
            border: `1px solid #fdba74`,
            background: '#fff7ed',
            color: '#9a3412',
            fontSize: 11.5,
            fontWeight: 800,
            cursor: 'pointer'
          }}
        >
          <Store size={13} />
          {(() => {
            const clean = stallName.replace(/^دكان\s*/,'').trim();
            return isAr
              ? clean.startsWith('دكان')
                ? clean
                : `دكان: ${clean}`
              : `Stall: ${stallName}`;
          })()}
        </button>
      ) : null}

      <div
        style={{
          marginTop: 12,
          paddingTop: 12,
          borderTop: `1px solid ${BORDER}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          flexWrap: 'wrap'
        }}
      >
        <PriceText
          item={product}
          language={language}
          size={28}
          deal={deal}
        />
        <AvailabilityChip item={product} isAr={isAr} />
      </div>

      {buyable ? (
        <div
          style={{
            marginTop: 12,
            display: 'flex',
            flexDirection: 'column',
            gap: 8
          }}
        >
          {quantityInCart > 0 ? (
            <div className="tavila-pp-stepper">
              <button
                type="button"
                aria-label={
                  isAr ? 'تقليل الكمية في السلة' : 'Decrease quantity in cart'
                }
                disabled={quantityInCart <= 1}
                onClick={() => onChangeQuantity(product.id, -1)}
              >
                <Minus size={17} />
              </button>
              <div className="tavila-pp-stepper-count">
                <strong>{quantityInCart}</strong>
                <span>{isAr ? 'في سلتك' : 'in your cart'}</span>
              </div>
              <button
                type="button"
                aria-label={isAr ? 'أضف واحد كمان' : 'Add one more'}
                onClick={() => onChangeQuantity(product.id, 1)}
              >
                <Plus size={17} />
              </button>
            </div>
          ) : (
            <>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  flexWrap: 'wrap'
                }}
              >
                <span
                  style={{ fontSize: 12, color: MUTED, fontWeight: 800 }}
                >
                  {isAr ? 'الكمية' : 'Quantity'}
                </span>
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: '4px 6px',
                    borderRadius: 999,
                    border: `1px solid ${BORDER}`,
                    background: '#ffffff'
                  }}
                >
                  <button
                    type="button"
                    aria-label={isAr ? 'تقليل الكمية' : 'Decrease quantity'}
                    disabled={quantity <= 1}
                    onClick={() =>
                      setQuantity((value) => Math.max(1, value - 1))
                    }
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: '50%',
                      border: `1px solid ${BORDER}`,
                      background: CREAM,
                      color: GREEN,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: quantity <= 1 ? 'default' : 'pointer',
                      opacity: quantity <= 1 ? 0.45 : 1
                    }}
                  >
                    <Minus size={15} />
                  </button>
                  <strong
                    style={{
                      minWidth: 24,
                      textAlign: 'center',
                      color: GREEN,
                      fontSize: 15
                    }}
                  >
                    {quantity}
                  </strong>
                  <button
                    type="button"
                    aria-label={isAr ? 'زيادة الكمية' : 'Increase quantity'}
                    disabled={quantity >= 99}
                    onClick={() =>
                      setQuantity((value) => Math.min(99, value + 1))
                    }
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: '50%',
                      border: `1px solid ${BORDER}`,
                      background: CREAM,
                      color: GREEN,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: quantity >= 99 ? 'default' : 'pointer',
                      opacity: quantity >= 99 ? 0.45 : 1
                    }}
                  >
                    <Plus size={15} />
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  onAdd(product.id, quantity);
                  setAdded(true);
                  window.setTimeout(() => setAdded(false), 1500);
                }}
                style={{
                  minHeight: 52,
                  border: 'none',
                  borderRadius: 12,
                  background: added ? '#15803d' : ORANGE,
                  color: '#ffffff',
                  fontSize: 14.5,
                  fontWeight: 900,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                  transition: 'background .2s ease'
                }}
              >
                {added ? <Check size={18} /> : <Plus size={18} />}
                {added
                  ? isAr
                    ? 'تمت الإضافة للسلة'
                    : 'Added to cart'
                  : isAr
                    ? 'أضف للسلة'
                    : 'Add to cart'}
              </button>
            </>
          )}
        </div>
      ) : (
        <div
          style={{
            marginTop: 12,
            padding: '12px 14px',
            borderRadius: 12,
            background: CREAM,
            border: `1px solid ${BORDER}`,
            color: '#8a7f6b',
            fontSize: 12.5,
            fontWeight: 800,
            textAlign: 'center'
          }}
        >
          {product.price === null
            ? isAr
              ? 'سعر اليوم — يتأكد من الفرع'
              : 'Price being set. Available to order soon.'
            : isAr
              ? 'غير متوفر حالياً'
              : 'Currently unavailable'}
        </div>
      )}

      <StoreOffers
        productId={product.id}
        onOpenShop={(storeId) => {
          window.location.href = `/shop/${encodeURIComponent(storeId)}`;
        }}
      />

      {description ? (
      <section style={{ marginTop: 18 }}>
        {sectionTitle(isAr ? 'وصف المنتج' : 'Product description')}
        <div
          style={{
            padding: '12px 14px',
            borderRadius: 14,
            background: '#ffffff',
            border: `1px solid ${BORDER}`,
            color: '#44403c',
            fontSize: 12.5,
            lineHeight: 1.9
          }}
        >
          {description}
        </div>
      </section>
      ) : null}

      {similar.length > 0 || promo ? (
        <section style={{ marginTop: 20 }}>
          {sectionTitle(
            isAr ? 'منتجات متشابهة' : 'Similar products',
            isAr ? 'من نفس القسم وبسعر قريب' : 'Same section, close price'
          )}
          {similar.length > 0 ? grid(similar) : promo ? promoCard(promo) : null}
        </section>
      ) : null}

      {variety.length >= 2 ? (
        <section style={{ marginTop: 20 }}>
          {sectionTitle(
            'منوعات من السوق الكبير',
            isAr ? 'صنف من كل دكان' : 'One from each stall'
          )}
          <div
            style={{
              display: 'flex',
              gap: 10,
              overflowX: 'auto',
              overflowY: 'hidden',
              scrollSnapType: 'x mandatory',
              WebkitOverflowScrolling: 'touch',
              paddingBottom: 6
            }}
          >
            {variety.map((entry) => (
              <button
                type="button"
                key={entry.id}
                onClick={() => onOpen(entry.id)}
                style={{
                  flex: '0 0 calc((100% - 20px) / 3)',
                  maxWidth: 'calc((100% - 20px) / 3)',
                  scrollSnapAlign: 'start',
                  display: 'grid',
                  gap: 4,
                  padding: 8,
                  border: `1px solid ${BORDER}`,
                  borderRadius: 12,
                  background: '#fff',
                  textAlign: 'start',
                  cursor: 'pointer'
                }}
              >
                <img
                  src={entry.image}
                  alt={entry.name}
                  loading="lazy"
                  style={{
                    width: '100%',
                    aspectRatio: '1 / 1',
                    objectFit: 'contain',
                    borderRadius: 8,
                    background: '#fffaf6',
                    display: 'block'
                  }}
                />
                <strong style={{ fontSize: 11.5, fontWeight: 800, color: GREEN, lineHeight: 1.35 }}>
                  {entry.name}
                </strong>
                <span style={{ fontSize: 10, color: MUTED }}>{entry.stallName}</span>
                <strong style={{ fontSize: 12, fontWeight: 900, color: ORANGE }}>
                  {formatMoney(language, entry.price)}
                </strong>
              </button>
            ))}
          </div>
        </section>
      ) : null}

      {pairings.length > 0 ? (
        <section style={{ marginTop: 20 }}>
          {sectionTitle(
            isAr ? 'مقترحات مع المنتج' : 'Suggestions with this product',
            isAr ? 'اختيارات تكمل منتجك' : 'Items that go with it'
          )}
          {grid(pairings)}
        </section>
      ) : null}
    </div>
  );
}
