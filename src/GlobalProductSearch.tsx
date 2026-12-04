import { useEffect, useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';

export type SearchableProduct = {
  id: string;
  name: string;
  category: string;
  subcategory: string;
  description: string;
  price: number | null;
  image: string | null;
  brand: string;
  packSize: string;
};

type GlobalProductSearchProps = {
  products: SearchableProduct[];
  value: string;
  onChange: (value: string) => void;
  onSelect: (product: SearchableProduct) => void;
  placeholder?: string;
  compact?: boolean;
};

const normalize = (value?: string | null) =>
  (value || '').trim().replace(/\s+/g, ' ').toLocaleLowerCase('ar');

export default function GlobalProductSearch({
  products,
  value,
  onChange,
  onSelect,
  placeholder,
  compact = false
}: GlobalProductSearchProps) {
  const [language, setLanguage] = useState<'ar' | 'en'>(() =>
    document.documentElement.lang === 'en' ? 'en' : 'ar'
  );

  useEffect(() => {
    const observer = new MutationObserver(() => {
      setLanguage(document.documentElement.lang === 'en' ? 'en' : 'ar');
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['lang']
    });

    return () => observer.disconnect();
  }, []);

  const isArabic = language === 'ar';
  const direction = isArabic ? 'rtl' : 'ltr';

  const results = useMemo(() => {
    const query = normalize(value);
    if (query.length < 2) return [];

    const words = query.split(' ').filter(Boolean);

    return products
      .map(product => {
        const name = normalize(product.name);
        const searchableText = normalize([
          product.name,
          product.category,
          product.subcategory,
          product.description,
          product.brand,
          product.packSize
        ].join(' '));

        const score = words.reduce((total, word) => {
          if (name.startsWith(word)) return total + 5;
          if (name.includes(word)) return total + 4;
          if (searchableText.includes(word)) return total + 1;
          return total;
        }, 0);

        return { product, score };
      })
      .filter(item => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 10)
      .map(item => item.product);
  }, [products, value]);

  return (
    <div
      dir={direction}
      style={{
        position: 'relative',
        width: '100%',
        maxWidth: compact ? 'none' : 650,
        flex: compact ? 1 : undefined,
        margin: '0 auto',
        zIndex: 10002
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          background: compact ? '#fff7ed' : '#fff',
          border: compact ? '2px solid #fed7aa' : '1px solid #e5e7eb',
          borderRadius: 14,
          padding: compact ? '2px 8px' : '4px 14px',
          boxShadow: '0 4px 15px #0000000a',
          boxSizing: 'border-box'
        }}
      >
        <Search
          size={compact ? 19 : 21}
          color={compact ? '#c2410c' : '#14532d'}
        />

        <input
          type="search"
          value={value}
          onChange={event => onChange(event.target.value)}
          placeholder={
            placeholder ||
            (isArabic
              ? 'ابحث عن أي منتج في تافيلا...'
              : 'Search for any product at TAVILA...')
          }
          aria-label={isArabic ? 'البحث عن المنتجات' : 'Search products'}
          autoComplete="off"
          style={{
            flex: 1,
            minWidth: 0,
            height: compact ? 40 : 46,
            border: 'none',
            outline: 'none',
            background: 'transparent',
            fontSize: compact ? 12 : 14,
            fontWeight: compact ? 800 : 400,
            color: compact ? '#9a3412' : '#222',
            textAlign: isArabic ? 'right' : 'left'
          }}
        />

        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            aria-label={isArabic ? 'مسح البحث' : 'Clear search'}
            style={{
              border: 'none',
              background: 'transparent',
              color: compact ? '#c2410c' : '#777',
              cursor: 'pointer',
              display: 'grid',
              placeItems: 'center',
              padding: 3
            }}
          >
            <X size={19} />
          </button>
        )}
      </div>

      {normalize(value).length >= 2 && (
        <div
          style={{
            position: 'absolute',
            top: 'calc(100% + 6px)',
            right: 0,
            left: 0,
            maxHeight: compact ? 210 : 300,
            overflowY: 'auto',
            background: '#fff',
            border: '1px solid #e5e7eb',
            borderRadius: 12,
            boxShadow: '0 6px 18px #00000018',
            padding: 4,
            zIndex: 10002,
            boxSizing: 'border-box'
          }}
        >
          {results.length > 0 ? (
            results.map(product => (
              <button
                key={product.id}
                type="button"
                onClick={() => onSelect(product)}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 8,
                  padding: compact ? '8px 10px' : '10px 12px',
                  border: 'none',
                  borderBottom: '1px solid #f3f4f6',
                  borderRadius: 8,
                  background: '#fff',
                  textAlign: isArabic ? 'right' : 'left',
                  cursor: 'pointer',
                  color: '#222',
                  fontSize: compact ? 12 : 14,
                  fontWeight: 600,
                  boxSizing: 'border-box'
                }}
              >
                <span
                  style={{
                    flex: 1,
                    minWidth: 0,
                    textAlign: isArabic ? 'right' : 'left',
                    direction
                  }}
                >
                  {product.name}
                </span>

                <span
                  style={{
                    color: '#f97316',
                    fontSize: 12,
                    flexShrink: 0
                  }}
                >
                  {isArabic ? '‹' : '›'}
                </span>
              </button>
            ))
          ) : (
            <p
              style={{
                margin: 0,
                padding: 12,
                textAlign: 'center',
                color: '#666',
                fontSize: 12
              }}
            >
              {isArabic
                ? 'لا توجد اقتراحات مطابقة'
                : 'No matching suggestions'}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
