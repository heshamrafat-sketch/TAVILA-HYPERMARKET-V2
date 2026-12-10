
import { useEffect, useMemo, useState } from 'react';
import { Search, X, FolderOpen, Sparkles } from 'lucide-react';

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
  value?: string;
  onChange?: (value: string) => void;
  onSelect?: (product: SearchableProduct) => void;
  onSelectProduct?: (product: SearchableProduct) => void;
  onBrowseCategory?: (product: SearchableProduct) => void;
  onShowSimilar?: (product: SearchableProduct) => void;
  placeholder?: string;
  compact?: boolean;
};

const normalize = (value?: string | null) =>
  (value || '')
    .toLocaleLowerCase('ar')
    .normalize('NFD')
    .replace(/[\u064B-\u065F\u0670]/g, '')
    .replace(/ـ/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const editDistance = (a: string, b: string) => {
  if (Math.abs(a.length - b.length) > 1) return 2;

  let previous = Array.from(
    { length: b.length + 1 },
    (_, index) => index
  );

  for (let i = 1; i <= a.length; i++) {
    const current = [i];

    for (let j = 1; j <= b.length; j++) {
      current[j] = Math.min(
        current[j - 1] + 1,
        previous[j] + 1,
        previous[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
      );
    }

    previous = current;
  }

  return previous[b.length];
};

export default function GlobalProductSearch({
  products,
  value,
  onChange,
  onSelect,
  onSelectProduct,
  onBrowseCategory,
  onShowSimilar,
  placeholder,
  compact = false
}: GlobalProductSearchProps) {
  const [internalValue, setInternalValue] = useState('');
  const [language, setLanguage] = useState<'ar' | 'en'>(() =>
    document.documentElement.lang === 'en' ? 'en' : 'ar'
  );

  const searchValue = value ?? internalValue;
  const selectProduct = onSelect || onSelectProduct;

  const updateValue = (nextValue: string) => {
    setInternalValue(nextValue);
    onChange?.(nextValue);
  };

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
    const query = normalize(searchValue);
    if (query.length < 2) return [];

    const words = query.split(' ').filter(Boolean);

    return products
      .map(product => {
        const name = normalize(product.name);
        const fields = [
          product.name,
          product.brand,
          product.category,
          product.subcategory,
          product.description,
          product.packSize
        ].map(normalize);

        const searchableText = fields.join(' ');

        const score = words.reduce((total, word) => {
          if (name === word) return total + 12;
          if (name.startsWith(word)) return total + 8;
          if (name.includes(word)) return total + 6;
          if (fields.some(field => field.startsWith(word))) {
            return total + 4;
          }
          if (searchableText.includes(word)) return total + 2;

          if (
            word.length >= 4 &&
            fields.some(field =>
              field.split(' ').some(
                part => editDistance(word, part) <= 1
              )
            )
          ) {
            return total + 1;
          }

          return total;
        }, 0);

        return { product, score };
      })
      .filter(item => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 12)
      .map(item => item.product);
  }, [products, searchValue]);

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
          background: '#ffffff',
          border: '2px solid #14532d',
          borderRadius: 16,
          padding: compact ? '3px 9px' : '5px 14px',
          boxShadow: '0 3px 12px #14532d18',
          boxSizing: 'border-box'
        }}
      >
        <span
          style={{
            width: compact ? 34 : 40,
            height: compact ? 34 : 40,
            minWidth: compact ? 34 : 40,
            borderRadius: '50%',
            background: '#14532d',
            border: '2px solid #f97316',
            display: 'grid',
            placeItems: 'center',
            boxShadow: '0 2px 7px #14532d35'
          }}
        >
          <Search
            size={compact ? 19 : 23}
            color="#ffffff"
            strokeWidth={2.8}
          />
        </span>

        <input
          type="search"
          value={searchValue}
          onChange={event => updateValue(event.target.value)}
          placeholder={
            placeholder ||
            (isArabic
              ? 'ابحث عن أي منتج في تافيلا TAVILA...'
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

        {searchValue && (
          <button
            type="button"
            onClick={() => updateValue('')}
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

      {normalize(searchValue).length >= 2 && (
        <div
          style={{
            position: 'absolute',
            top: 'calc(100% + 6px)',
            right: 0,
            left: 0,
            maxHeight: compact ? 300 : 420,
            overflowY: 'auto',
            background: '#fff',
            border: '1px solid #e5e7eb',
            borderRadius: 14,
            boxShadow: '0 8px 24px #00000020',
            padding: 6,
            zIndex: 10002,
            boxSizing: 'border-box'
          }}
        >
          {results.length > 0 ? (
            results.map(product => (
              <div
                key={product.id}
                style={{
                  padding: 9,
                  marginBottom: 6,
                  border: '1px solid #edf1ed',
                  borderRadius: 12,
                  background: '#ffffff',
                  boxShadow: '0 2px 7px #14532d08'
                }}
              >
                <button
                  type="button"
                  onClick={() => selectProduct?.(product)}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: 3,
                    border: 'none',
                    background: 'transparent',
                    textAlign: isArabic ? 'right' : 'left',
                    cursor: 'pointer',
                    color: '#222',
                    fontSize: compact ? 12 : 14,
                    fontWeight: 600,
                    boxSizing: 'border-box'
                  }}
                >
                  {product.image && (
                    <img
                      src={product.image}
                      alt=""
                      style={{
                        width: 54,
                        height: 54,
                        objectFit: 'contain',
                        borderRadius: 9,
                        background: '#fafafa',
                        border: '1px solid #f1f1f1',
                        flexShrink: 0
                      }}
                      onError={event => {
                        event.currentTarget.style.display = 'none';
                      }}
                    />
                  )}

                  <span style={{ flex: 1, minWidth: 0, direction }}>
                    <strong
                      style={{
                        display: 'block',
                        color: '#14532d',
                        fontSize: compact ? 12 : 14,
                        marginBottom: 4
                      }}
                    >
                      {product.name}
                    </strong>

                    <small
                      style={{
                        display: 'block',
                        color: '#777',
                        fontWeight: 400,
                        fontSize: 11
                      }}
                    >
                      {[product.brand, product.packSize]
                        .filter(Boolean)
                        .join(' • ')}
                    </small>

                    <small
                      style={{
                        display: 'block',
                        color: '#ea580c',
                        marginTop: 4,
                        fontSize: 10
                      }}
                    >
                      {product.category}
                      {product.subcategory
                        ? ` • ${product.subcategory}`
                        : ''}
                    </small>
                  </span>

                  <span
                    style={{
                      color: '#f97316',
                      fontSize: 20,
                      flexShrink: 0
                    }}
                  >
                    {isArabic ? '‹' : '›'}
                  </span>
                </button>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: 7,
                    marginTop: 9,
                    paddingTop: 8,
                    borderTop: '1px solid #f1f3f1'
                  }}
                >
                  <button
                    type="button"
                    onClick={() => onBrowseCategory?.(product)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 5,
                      minHeight: 34,
                      padding: '6px 4px',
                      border: '1px solid #bbf7d0',
                      borderRadius: 9,
                      background: '#f0fdf4',
                      color: '#166534',
                      fontSize: compact ? 10 : 11,
                      fontWeight: 800,
                      cursor: 'pointer'
                    }}
                  >
                    <FolderOpen size={14} />
                    {isArabic ? 'تصفح القسم' : 'Browse category'}
                  </button>

                  <button
                    type="button"
                    onClick={() => onShowSimilar?.(product)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 5,
                      minHeight: 34,
                      padding: '6px 4px',
                      border: '1px solid #fed7aa',
                      borderRadius: 9,
                      background: '#fff7ed',
                      color: '#c2410c',
                      fontSize: compact ? 10 : 11,
                      fontWeight: 800,
                      cursor: 'pointer'
                    }}
                  >
                    <Sparkles size={14} />
                    {isArabic ? 'عناصر مشابهة' : 'Similar items'}
                  </button>
                </div>
              </div>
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
                ? 'لا توجد نتائج مطابقة. جرّب اسمًا آخر.'
                : 'No matching products. Try another name.'}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
