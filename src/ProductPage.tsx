import { useState } from 'react';
import { ArrowRight, Check, Minus, Plus } from 'lucide-react';
import { Language, formatMoney } from './translations';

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

const canBuy = (item: ProductPageItem): boolean =>
  item.availability === 'available' &&
  typeof item.price === 'number' &&
  Number.isFinite(item.price) &&
  item.price > 0;

function PriceText({
  item,
  language,
  size
}: {
  item: ProductPageItem;
  language: Language;
  size: number;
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
        {isAr ? 'جاري تحديد السعر' : 'Price being set'}
      </span>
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
    : pending
      ? isAr
        ? 'جاري تحديد السعر'
        : 'Price being set'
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
        {[item.brand, item.packSize].filter(Boolean).join(' • ')}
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
  onBack,
  onAdd,
  onOpen
}: {
  product: ProductPageItem;
  similar: ProductPageItem[];
  pairings: ProductPageItem[];
  language: Language;
  placeholderImage: string;
  quantityInCart: number;
  onBack: () => void;
  onAdd: (id: string, quantity?: number) => void;
  onOpen: (id: string) => void;
}) {
  const isAr = language === 'ar';
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const buyable = canBuy(product);
  const description =
    (product.description || '').trim() ||
    (product.variant || '').trim() ||
    (isAr ? 'لا يوجد وصف إضافي لهذا المنتج.' : 'No extra description for this product.');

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

  const grid = (items: ProductPageItem[]) => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: 10
      }}
    >
      {items.map((item) => (
        <MiniTile
          key={item.id}
          item={item}
          language={language}
          placeholderImage={placeholderImage}
          onAdd={onAdd}
          onOpen={onOpen}
        />
      ))}
    </div>
  );

  const emptyLine = (text: string) => (
    <p
      style={{
        margin: 0,
        padding: '12px 14px',
        borderRadius: 12,
        background: CREAM,
        border: `1px solid ${BORDER}`,
        color: MUTED,
        fontSize: 12.5
      }}
    >
      {text}
    </p>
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
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          marginBottom: 12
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

        <span
          style={{
            fontSize: 11.5,
            fontWeight: 800,
            color: MUTED
          }}
        >
          {isAr ? 'صفحة المنتج' : 'Product page'}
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
            height: 290,
            objectFit: 'contain'
          }}
        />
      </div>

      <h1
        style={{
          margin: '14px 0 4px',
          color: GREEN,
          fontSize: 21,
          fontWeight: 900,
          lineHeight: 1.4
        }}
      >
        {product.name}
      </h1>

      <div style={{ fontSize: 12.5, color: MUTED }}>
        {[product.brand, product.packSize].filter(Boolean).join(' • ')}
      </div>

      <div
        style={{
          marginTop: 12,
          padding: '12px 14px',
          borderRadius: 14,
          background: '#fff7ed',
          border: '1px solid #fed7aa'
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
            flexWrap: 'wrap'
          }}
        >
          <PriceText item={product} language={language} size={24} />
          <AvailabilityChip item={product} isAr={isAr} />
        </div>
      </div>

      {buyable ? (
        <div style={{ marginTop: 12 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10
            }}
          >
            <strong style={{ color: GREEN, fontSize: 13 }}>
              {isAr ? 'الكمية' : 'Quantity'}
            </strong>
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
                onClick={() => setQuantity((value) => Math.max(1, value - 1))}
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
                onClick={() => setQuantity((value) => Math.min(99, value + 1))}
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
              width: '100%',
              minHeight: 48,
              marginTop: 10,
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

          {quantityInCart > 0 && (
            <p
              style={{
                margin: '8px 0 0',
                fontSize: 11.5,
                color: GREEN_SOFT,
                fontWeight: 700
              }}
            >
              {isAr
                ? `في سلتك الآن: ${quantityInCart}`
                : `Already in your cart: ${quantityInCart}`}
            </p>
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
              ? 'جاري تحديد السعر، هيكون متاح للطلب قريباً'
              : 'Price being set. Available to order soon.'
            : isAr
              ? 'غير متوفر حالياً'
              : 'Currently unavailable'}
        </div>
      )}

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
          <div style={{ marginTop: 6, color: MUTED, fontSize: 11.5 }}>
            {isAr ? 'القسم: ' : 'Section: '}
            {product.subcategory || product.category}
          </div>
        </div>
      </section>

      <section style={{ marginTop: 20 }}>
        {sectionTitle(
          isAr ? 'منتجات متشابهة' : 'Similar products',
          isAr ? 'من نفس القسم وبسعر قريب' : 'Same section, close price'
        )}
        {similar.length > 0
          ? grid(similar)
          : emptyLine(isAr ? 'لا توجد منتجات مشابهة حالياً.' : 'No similar products yet.')}
      </section>

      <section style={{ marginTop: 20 }}>
        {sectionTitle(
          isAr ? 'مقترحات مع المنتج' : 'Suggestions with this product',
          isAr ? 'اختيارات تكمل منتجك' : 'Items that go with it'
        )}
        {pairings.length > 0
          ? grid(pairings)
          : emptyLine(isAr ? 'لا توجد اقتراحات حالياً.' : 'No suggestions yet.')}
      </section>
    </div>
  );
}
