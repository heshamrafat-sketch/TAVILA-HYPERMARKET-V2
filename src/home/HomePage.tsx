
import { useEffect, useMemo, useState } from 'react';
import {
  ShoppingCart,
  Search,
  Languages,
  Store,
  MapPin,
  Home,
  CreditCard,
  User,
  Plus,
  X,
  Package,
} from 'lucide-react';

import './home.css';

import {
  fallbackCategories,
  type HomeLanguage,
  type HomeProduct,
  type HomeStore,
} from './homeData';

import {
  getHomeText,
} from './homeTranslations';

import {
  getHomeData,
} from './homeServices';

type NavigationTarget = 'home' | 'payment' | 'cart' | 'account';

interface HomePageProps {
  language?: HomeLanguage;
  cartCount?: number;
  onLanguageChange?: (language: HomeLanguage) => void;
  onNavigate?: (target: NavigationTarget) => void;
  onAddToCart?: (product: HomeProduct) => void;
  onStoreClick?: (store: HomeStore) => void;
}

const categoryIcons: Record<string, string> = {
  meat: '🥩',
  dairy: '🥛',
  vegetables: '🥬',
  fruits: '🍎',
  drinks: '🥤',
  frozen: '🧊',
  cleaning: '🧴',
};

export default function HomePage({
  language = 'ar',
  cartCount = 0,
  onLanguageChange,
  onNavigate,
  onAddToCart,
  onStoreClick,
}: HomePageProps) {
  const isArabic = language === 'ar';
  const direction = isArabic ? 'rtl' : 'ltr';

  const [stores, setStores] = useState<HomeStore[]>([]);
  const [products, setProducts] = useState<HomeProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');

  const categories = fallbackCategories;

  useEffect(() => {
    let mounted = true;

    async function loadHome() {
      setLoading(true);

      try {
        const result = await getHomeData();

        if (mounted) {
          setStores(result.stores);
          setProducts(result.products);
        }
      } catch (error) {
        console.error('TAVILA home loading error:', error);
      } finally {
        if (mounted) setLoading(false);
      }
    }

    loadHome();

    return () => {
      mounted = false;
    };
  }, []);

  const visibleProducts = useMemo(() => {
    const normalizedSearch = searchText.trim().toLowerCase();

    return products.filter((product) => {
      const matchesCategory =
        !selectedCategory ||
        product.category_id === selectedCategory;

      const matchesSearch =
        !normalizedSearch ||
        product.name_ar.toLowerCase().includes(normalizedSearch) ||
        product.name_en.toLowerCase().includes(normalizedSearch);

      return matchesCategory && matchesSearch;
    });
  }, [products, selectedCategory, searchText]);

  const text = (key: Parameters<typeof getHomeText>[1]) =>
    getHomeText(language, key);

  const toggleLanguage = () => {
    onLanguageChange?.(isArabic ? 'en' : 'ar');
  };

  return (
    <main className="tavila-home" dir={direction}>
      <header className="tv-home-header">
        <button
          type="button"
          className="tv-search-circle"
          aria-label={text('search')}
          onClick={() => setSearchOpen((current) => !current)}
        >
          {searchOpen ? <X size={23} /> : <Search size={23} />}
        </button>

        <div className="tv-brand">
          <span className="tv-brand-cart">
            <ShoppingCart size={43} strokeWidth={2.5} />
          </span>

          <div className="tv-brand-words">
            <strong>TAVILA</strong>
            <small>HYPERMARKET</small>
          </div>
        </div>

        <button
          type="button"
          className="tv-language-toggle"
          onClick={toggleLanguage}
        >
          <Languages size={17} />
          {text('language')}
        </button>
      </header>

      {searchOpen && (
        <div className="tv-search-panel">
          <input
            type="search"
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
            placeholder={text('search')}
            autoFocus
          />
          <button
            type="button"
            onClick={() => {
              setSearchText('');
              setSearchOpen(false);
            }}
            aria-label="Close search"
          >
            <X size={18} />
          </button>
        </div>
      )}

      <section className="tv-hero">
        <div className="tv-hero-copy">
          <h1>{text('welcome')}</h1>
          <p>{text('tagline')}</p>

          <button
            type="button"
            onClick={() => {
              setSelectedCategory('');
              document
                .getElementById('tv-categories')
                ?.scrollIntoView({ behavior: 'smooth' });
            }}
          >
            {text('startShopping')}
            <Package size={17} />
          </button>
        </div>

        <div className="tv-hero-visual" aria-hidden="true">
          <span className="tv-hero-basket">🛒</span>
          <span className="tv-hero-food">🥬 🍎 🥛</span>
        </div>
      </section>

      <section className="tv-home-section">
        <div className="tv-section-heading">
          <h2>
            <span className="tv-section-icon">
              <MapPin size={22} />
            </span>
            {text('nearbyStores')}
          </h2>
        </div>

        {loading && (
          <p className="tv-home-loading">
            {isArabic ? 'جارٍ تحميل المتاجر...' : 'Loading stores...'}
          </p>
        )}

        {!loading && stores.length === 0 && (
          <p className="tv-home-loading">
            {text('emptyStores')}
          </p>
        )}

        <div className="tv-store-row">
          {stores.map((store) => (
            <button
              type="button"
              className="tv-store-card"
              key={store.id}
              onClick={() => onStoreClick?.(store)}
            >
              {store.image_url ? (
                <img
                  src={store.image_url}
                  alt={isArabic ? store.name_ar : store.name_en}
                  loading="lazy"
                />
              ) : (
                <span className="tv-store-illustration">
                  <Store size={43} />
                </span>
              )}

              <strong>
                {isArabic ? store.name_ar : store.name_en}
              </strong>
              <span className="tv-store-distance">
                <MapPin size={13} />
                {isArabic ? 'متجر قريب' : 'Nearby store'}
              </span>
            </button>
          ))}
        </div>
      </section>

      <section
        className="tv-home-section"
        id="tv-categories"
      >
        <div className="tv-section-heading">
          <h2>
            <span className="tv-section-icon">
              <Package size={22} />
            </span>
            {text('categories')}
          </h2>

          <button
            type="button"
            onClick={() => setSelectedCategory('')}
          >
            {text('allCategories')}
          </button>
        </div>

        <div className="tv-category-row">
          {categories.map((category) => {
            const categoryName = isArabic
              ? category.name_ar
              : category.name_en;

            const selected = selectedCategory === category.id;

            return (
              <button
                type="button"
                className="tv-category-card"
                key={category.id}
                onClick={() =>
                  setSelectedCategory(
                    selected ? '' : category.id
                  )
                }
                style={
                  selected
                    ? { borderColor: '#ff7a00', background: '#fff4e8' }
                    : undefined
                }
              >
                {category.image_url ? (
                  <img
                    src={category.image_url}
                    alt={categoryName}
                    loading="lazy"
                  />
                ) : (
                  <span className="tv-category-emoji">
                    {categoryIcons[category.id] || '🛍️'}
                  </span>
                )}

                <strong>{categoryName}</strong>
              </button>
            );
          })}
        </div>
      </section>

      <section className="tv-home-section">
        <div className="tv-section-heading">
          <h2>
            <span className="tv-section-icon">
              <ShoppingCart size={22} />
            </span>
            {text('featuredProducts')}
          </h2>
        </div>

        {loading && (
          <p className="tv-home-loading">
            {isArabic ? 'جارٍ تحميل المنتجات...' : 'Loading products...'}
          </p>
        )}

        {!loading && visibleProducts.length === 0 && (
          <p className="tv-home-loading">
            {text('emptyProducts')}
          </p>
        )}

        <div className="tv-product-row">
          {visibleProducts.map((product) => (
            <article
              className="tv-product-card"
              key={product.id}
            >
              <div className="tv-product-image">
                {product.image_url ? (
                  <img
                    src={product.image_url}
                    alt={isArabic ? product.name_ar : product.name_en}
                    loading="lazy"
                  />
                ) : (
                  <span>🛍️</span>
                )}
              </div>

              <strong className="tv-product-name">
                {isArabic ? product.name_ar : product.name_en}
              </strong>

              <div className="tv-product-price">
                {product.price === null
                  ? text('pricePending')
                  : `${product.price} ${text('currency')}`}
              </div>

              {product.availability === 'available' &&
                product.price !== null && (
                  <button
                    type="button"
                    className="tv-add-cart"
                    onClick={() => onAddToCart?.(product)}
                    disabled={!onAddToCart}
                  >
                    <Plus size={18} />
                    {text('cart')}
                  </button>
                )}

              {product.availability === 'price_pending' && (
                <span className="tv-home-loading">
                  {text('pricePending')}
                </span>
              )}
            </article>
          ))}
        </div>
      </section>

      <nav className="tv-bottom-nav" aria-label="Main navigation">
        <button
          type="button"
          className="tv-nav-item is-active"
          onClick={() => onNavigate?.('home')}
        >
          <Home size={23} />
          <span>{text('home')}</span>
        </button>

        <button
          type="button"
          className="tv-nav-item"
          onClick={() => onNavigate?.('payment')}
        >
          <CreditCard size={23} />
          <span>{text('paymentMethods')}</span>
        </button>

        <button
          type="button"
          className="tv-nav-item"
          onClick={() => onNavigate?.('cart')}
        >
          <span className="tv-nav-icon">
            <ShoppingCart size={24} />
            {cartCount > 0 && (
              <span className="tv-cart-badge">
                {cartCount > 99 ? '99+' : cartCount}
              </span>
            )}
          </span>
          <span>{text('cart')}</span>
        </button>

        <button
          type="button"
          className="tv-nav-item"
          onClick={() => onNavigate?.('account')}
        >
          <User size={23} />
          <span>{text('account')}</span>
        </button>
      </nav>
    </main>
  );
}
