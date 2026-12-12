
import { useEffect, useMemo, useState } from 'react';
import { Search, X, FolderOpen, Sparkles, Store } from 'lucide-react';
import { supabase } from './lib/supabase';
import { normalizeSearch, searchProducts } from './lib/productSearch';
import { logSearchMiss } from './lib/searchMissLog';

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
  /** فتح صفحة المحل من قايمة المقترحات. */
  onOpenShop?: (shopId: string) => void;
};

/** محل جاي من list_public_shops — بيظهر في المقترحات باسمه ومنطقته. */
type SearchableShop = {
  id: string;
  name: string;
  name_ar: string | null;
  category: string | null;
  area: string | null;
  logo_url: string | null;
  featured_rank?: number | null;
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
  compact = false,
  onOpenShop
}: GlobalProductSearchProps) {
  const [internalValue, setInternalValue] = useState('');
  const [focused, setFocused] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('tavila-recent-searches-v1');
      const parsed: unknown = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed)
        ? parsed.filter((item): item is string => typeof item === 'string').slice(0, 5)
        : [];
    } catch {
      return [];
    }
  });
  // المحلات بتتحمل مرة واحدة عند أول استخدام للبحث، ومش بتعطّل البحث لو فشلت.
  const [shops, setShops] = useState<SearchableShop[]>([]);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const { data } = await supabase.rpc('list_public_shops', {
          p_limit: 400,
          p_category: null
        });
        if (!alive || !Array.isArray(data)) return;
        setShops(data as SearchableShop[]);
      } catch {
        // البحث شغال بالمنتجات حتى لو المحلات ماوصلتش.
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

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
    const query = normalizeSearch(searchValue);
    if (query.length < 2) return [];

    // نفس محرك بحث المتجر: مرادفات عربي/إنجليزي، أخطاء كتابة، وكيبورد عربي.
    return searchProducts(products, searchValue).slice(0, 12);
  }, [products, searchValue]);

  // كلمة عمرها ما جابت نتيجة بتتسجل، عشان قاموس المرادفات يكبر من الاستخدام.
  useEffect(() => {
    const typed = searchValue.trim();
    if (typed.length < 2) return undefined;
    if (results.length > 0) return undefined;
    const timer = window.setTimeout(() => {
      logSearchMiss(typed, 'مربع البحث', 0);
    }, 900);
    return () => window.clearTimeout(timer);
  }, [searchValue, results]);

  // اقتراحات وقت الكتابة: أقسام وأقسام فرعية وماركات مطابقة لحروف البحث.
  const suggestions = useMemo(() => {
    const query = normalizeSearch(searchValue);
    if (query.length < 1) return [] as Array<{ label: string; kind: string }>;

    const seen = new Set<string>();
    const out: Array<{ label: string; kind: string }> = [];
    const push = (label: string, kind: string) => {
      const trimmed = (label || '').trim();
      if (!trimmed || trimmed.length < 2) return;
      const key = normalizeSearch(trimmed);
      if (!key || seen.has(key) || !key.includes(query)) return;
      seen.add(key);
      out.push({ label: trimmed, kind });
    };

    products.forEach(product => {
      push(product.category, isArabic ? 'قسم' : 'Category');
      push(product.subcategory, isArabic ? 'قسم فرعي' : 'Subcategory');
      push(product.brand, isArabic ? 'ماركة' : 'Brand');
    });

    return out.slice(0, 6);
  }, [products, searchValue, isArabic]);

  // المحلات المطابقة: الاسم العربي أو الاسم المسجل، والمثبّت أولًا (featured_rank).
  const matchedShops = useMemo(() => {
    const query = normalizeSearch(searchValue);
    if (query.length < 2) return [] as SearchableShop[];
    return shops
      .filter(shop => {
        const ar = normalizeSearch(shop.name_ar || '');
        const en = normalizeSearch(shop.name || '');
        return ar.includes(query) || en.includes(query);
      })
      .sort((a, b) => (b.featured_rank || 0) - (a.featured_rank || 0))
      .slice(0, 4);
  }, [shops, searchValue]);

  const openShop = (shop: SearchableShop) => {
    rememberSearch(shop.name_ar || shop.name);
    if (onOpenShop) {
      onOpenShop(shop.id);
      return;
    }
    window.location.href = `/shop/${encodeURIComponent(shop.id)}`;
  };

  const rememberSearch = (term: string) => {
    const trimmed = term.trim();
    if (trimmed.length < 2) return;
    setRecentSearches(previous => {
      const next = [
        trimmed,
        ...previous.filter(item => normalizeSearch(item) !== normalizeSearch(trimmed))
      ].slice(0, 5);
      try {
        localStorage.setItem('tavila-recent-searches-v1', JSON.stringify(next));
      } catch {
        // مفيش مشكلة: البحث شغال حتى لو التخزين مقفول.
      }
      return next;
    });
  };

  const applySuggestion = (term: string) => {
    updateValue(term);
    rememberSearch(term);
  };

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
          onFocus={() => setFocused(true)}
          onBlur={() => {
            window.setTimeout(() => setFocused(false), 160);
          }}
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

      {focused &&
        (searchValue.trim().length >= 1 || recentSearches.length > 0) && (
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
          {matchedShops.length > 0 && (
            <div style={{ padding: '2px 2px 8px', borderBottom: '1px solid #f1f3f1', marginBottom: 7 }}>
              <div style={{ fontSize: 11, color: '#777', fontWeight: 800, margin: '2px 4px 6px' }}>
                {isArabic ? 'محلات' : 'Shops'}
              </div>
              {matchedShops.map(shop => (
                <button
                  key={shop.id}
                  type="button"
                  onMouseDown={event => event.preventDefault()}
                  onClick={() => openShop(shop)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 9,
                    width: '100%',
                    padding: '7px 6px',
                    border: 'none',
                    background: 'transparent',
                    borderRadius: 10,
                    cursor: 'pointer',
                    textAlign: 'right'
                  }}
                >
                  {shop.logo_url ? (
                    <img
                      src={shop.logo_url}
                      alt=""
                      style={{ width: 34, height: 34, borderRadius: 9, objectFit: 'cover', border: '1px solid #f1e5dc' }}
                    />
                  ) : (
                    <span
                      style={{
                        width: 34,
                        height: 34,
                        borderRadius: 9,
                        background: '#dcfce7',
                        color: '#14532d',
                        display: 'grid',
                        placeItems: 'center',
                        fontSize: 12,
                        fontWeight: 900
                      }}
                    >
                      {(shop.name_ar || shop.name || '').trim().slice(0, 2)}
                    </span>
                  )}
                  <span style={{ flex: 1, minWidth: 0 }}>
                    <span style={{ display: 'block', fontSize: 13, fontWeight: 800, color: '#14532d', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {shop.name_ar || shop.name}
                    </span>
                    <span style={{ display: 'block', fontSize: 11, color: '#777', fontWeight: 700 }}>
                      {[shop.category, shop.area].filter(Boolean).join(' · ') || (isArabic ? 'محل' : 'Shop')}
                    </span>
                  </span>
                  <Store size={15} color="#ea580c" />
                </button>
              ))}
            </div>
          )}

          {suggestions.length > 0 && (
            <div
              style={{
                display: 'flex',
                gap: 6,
                flexWrap: 'wrap',
                padding: '4px 4px 9px',
                borderBottom: '1px solid #f1f3f1',
                marginBottom: 7
              }}
            >
              {suggestions.map(suggestion => (
                <button
                  key={`${suggestion.kind}-${suggestion.label}`}
                  type="button"
                  onMouseDown={event => event.preventDefault()}
                  onClick={() => applySuggestion(suggestion.label)}
                  style={{
                    padding: '6px 10px',
                    borderRadius: 999,
                    border: '1px solid #dcfce7',
                    background: '#f0fdf4',
                    color: '#166534',
                    fontSize: 11.5,
                    fontWeight: 800,
                    cursor: 'pointer'
                  }}
                >
                  {suggestion.label}
                  <span style={{ color: '#15803d', fontWeight: 600 }}>
                    {' '}
                    {suggestion.kind}
                  </span>
                </button>
              ))}
            </div>
          )}

          {searchValue.trim().length < 2 ? (
            <div style={{ padding: '6px 4px 4px' }}>
              <div
                style={{
                  fontSize: 11,
                  color: '#777',
                  fontWeight: 800,
                  marginBottom: 7
                }}
              >
                {isArabic ? 'آخر بحث' : 'Recent searches'}
              </div>
              {recentSearches.length > 0 ? (
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {recentSearches.map(term => (
                    <button
                      key={term}
                      type="button"
                      onMouseDown={event => event.preventDefault()}
                      onClick={() => applySuggestion(term)}
                      style={{
                        padding: '6px 10px',
                        borderRadius: 999,
                        border: '1px solid #e5e7eb',
                        background: '#ffffff',
                        color: '#374151',
                        fontSize: 11.5,
                        fontWeight: 700,
                        cursor: 'pointer'
                      }}
                    >
                      {term}
                    </button>
                  ))}
                </div>
              ) : (
                <p
                  style={{
                    margin: 0,
                    color: '#777',
                    fontSize: 11.5,
                    lineHeight: 1.8
                  }}
                >
                  {isArabic
                    ? 'اكتب حرفين من اسم المنتج وهتلاقيه فورًا، أو اختار من الاقتراحات.'
                    : 'Type two letters of a product name, or pick a suggestion.'}
                </p>
              )}
            </div>
          ) : results.length > 0 ? (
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
                  onClick={() => {
                    rememberSearch(searchValue);
                    selectProduct?.(product);
                  }}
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
