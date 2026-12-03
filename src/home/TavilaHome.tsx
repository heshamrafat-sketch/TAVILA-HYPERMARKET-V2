import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import {
  fetchCategoriesFromSupabase,
  fetchNearbyStoresWithMapsAndSupabase,
  fetchProductsWithLiveTradingPrices,
  type CategoryItem,
  type NearbyStoreItem,
  type ProductItem,
} from '../services/tavilaService';
import { TAVILA_DICTIONARY, type TavilaLang } from '../i18n/tavilaI18n';

interface TavilaHomeProps {
  onNavigate?: (route: 'home' | 'payment' | 'cart' | 'account' | 'shop') => void;
}

export const TavilaHome: React.FC<TavilaHomeProps> = ({ onNavigate }) => {
  const [lang, setLang] = useState<TavilaLang>(() => {
    const saved = localStorage.getItem('tavila_lang');
    return saved === 'en' ? 'en' : 'ar';
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'home' | 'payment' | 'cart' | 'account'>('home');
  const [stores, setStores] = useState<NearbyStoreItem[]>([]);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [cartCount, setCartCount] = useState<number>(() => {
    try {
      const raw = localStorage.getItem('tavila_cart_count');
      const parsed = Number(raw ?? '3');
      return Number.isFinite(parsed) && parsed >= 0 ? parsed : 3;
    } catch {
      return 3;
    }
  });
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [isLoadingStores, setIsLoadingStores] = useState(false);

  const t = TAVILA_DICTIONARY[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    localStorage.setItem('tavila_lang', lang);
  }, [lang]);

  useEffect(() => {
    localStorage.setItem('tavila_cart_count', String(cartCount));
  }, [cartCount]);

  useEffect(() => {
    let mounted = true;

    async function loadInitialData() {
      setIsLoadingStores(true);
      const [storesList, categoriesList, productsList, sessionRes] = await Promise.all([
        fetchNearbyStoresWithMapsAndSupabase(),
        fetchCategoriesFromSupabase(),
        fetchProductsWithLiveTradingPrices(),
        supabase.auth.getSession(),
      ]);

      if (!mounted) return;
      setStores(storesList);
      setCategories(categoriesList);
      setProducts(productsList);
      setUserEmail(sessionRes.data.session?.user?.email ?? null);
      setIsLoadingStores(false);
    }

    loadInitialData();

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (mounted) {
        setUserEmail(session?.user?.email ?? null);
      }
    });

    return () => {
      mounted = false;
      authListener.subscription.unsubscribe();
    };
  }, []);

  const handleRefreshNearbyStores = async () => {
    setIsLoadingStores(true);
    const updated = await fetchNearbyStoresWithMapsAndSupabase();
    setStores(updated);
    setIsLoadingStores(false);
  };

  const handleAddToCart = async (product: ProductItem) => {
    setCartCount((prev) => prev + 1);
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const userId = sessionData.session?.user?.id;
      if (userId) {
        await supabase.from('cart_items').upsert(
          {
            user_id: userId,
            product_id: product.id,
            unit_price: product.tradingPrice,
            quantity: 1,
          },
          { onConflict: 'user_id,product_id' }
        );
      }
    } catch {
      // Local cart counter already updated
    }
  };

  const handleTabClick = (tab: 'home' | 'payment' | 'cart' | 'account') => {
    setActiveTab(tab);
    onNavigate?.(tab);
  };

  const filteredProducts = products.filter((item) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return item.nameAr.toLowerCase().includes(q) || item.nameEn.toLowerCase().includes(q);
  });

  return (
    <div className="app">
      <header className="header">
        <div className="logo">
          <div className="logo-mark">T</div>
          <div>
            <h1>{t.brandName}</h1>
            <p>{userEmail ? userEmail : t.tagline}</p>
          </div>
        </div>

        <div className="header-actions">
          <button
            type="button"
            onClick={() => setLang((prev) => (prev === 'ar' ? 'en' : 'ar'))}
            aria-label="Toggle language"
          >
            {lang === 'ar' ? 'EN' : 'AR'}
          </button>
          <button
            type="button"
            onClick={() => handleTabClick('cart')}
            aria-label={t.navCart}
          >
            🛒 <span className="cart-count-badge">{cartCount}</span>
          </button>
          <button
            type="button"
            onClick={() => handleTabClick('account')}
            aria-label={t.navAccount}
          >
            👤
          </button>
        </div>
      </header>

      <section className="hero">
        <div className="tavila-brand-box">
          <div>
            <h2 className="tavila-hero-title">TAVILA</h2>
            <p className="tavila-hero-subtitle">{t.tagline}</p>
          </div>
        </div>
      </section>

      <section className="nearby-stores-section">
        <div className="nearby-stores-card">
          <div className="nearby-stores-header">
            <div className="nearby-stores-title-wrap">
              <span>📍</span>
              <h2>{t.nearbyStoresTitle}</h2>
            </div>
            <button
              type="button"
              className="nearby-maps-btn"
              onClick={handleRefreshNearbyStores}
            >
              🗺️ {isLoadingStores ? '...' : t.nearbyStoresAction}
            </button>
          </div>

          <div className="nearby-stores-grid">
            {stores.map((store) => (
              <div key={store.id} className="store-item-card">
                <div className="store-name-only">
                  {lang === 'ar' ? store.nameAr : store.nameEn}
                </div>
                <div className="store-status-badges">
                  <span
                    className={`status-pill ${
                      store.isActive ? 'active-pill' : 'inactive-pill'
                    }`}
                  >
                    {store.isActive ? t.activeStatus : t.inactiveStatus}
                  </span>
                  <span
                    className={`status-pill ${
                      store.isSubscribed ? 'subscribed-pill' : 'unsubscribed-pill'
                    }`}
                  >
                    {store.isSubscribed ? t.subscribedStatus : t.unsubscribedStatus}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="search-section">
        <h2>{t.searchLabel}</h2>
        <div className="search-box">
          <span>🔍</span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.searchPlaceholder}
          />
        </div>
      </section>

      <section className="categories">
        <div className="section-heading">
          <div>
            <span className="section-label">TAVILA</span>
            <h2>{t.categoriesTitle}</h2>
          </div>
          <button
            type="button"
            className="view-all"
            onClick={() => onNavigate?.('shop')}
          >
            {t.viewAll}
          </button>
        </div>

        <div className="category-grid">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="category-card"
              onClick={() => onNavigate?.('shop')}
            >
              <div className="category-image-wrap">
                <img
                  src={cat.imageUrl}
                  alt={lang === 'ar' ? cat.nameAr : cat.nameEn}
                  className="category-image"
                />
              </div>
              <div className="category-info">
                <h3>{lang === 'ar' ? cat.nameAr : cat.nameEn}</h3>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section id="offers" className="categories">
        <div className="section-heading">
          <div>
            <span className="section-label">★</span>
            <h2>{t.featuredProductsTitle}</h2>
          </div>
          <button
            type="button"
            className="view-all"
            onClick={() => onNavigate?.('shop')}
          >
            {t.viewAll}
          </button>
        </div>

        <div className="product-grid">
          {filteredProducts.map((product) => (
            <div key={product.id} className="product-card">
              <div className="product-image-box">
                <img
                  src={product.imageUrl}
                  alt={lang === 'ar' ? product.nameAr : product.nameEn}
                  className="product-image"
                />
              </div>
              <div className="product-title">
                {lang === 'ar' ? product.nameAr : product.nameEn}
              </div>
              <div className="product-live-price">
                {product.tradingPrice} {lang === 'ar' ? product.currencyAr : product.currencyEn}
              </div>
              <button
                type="button"
                className="add-to-cart-btn"
                onClick={() => handleAddToCart(product)}
              >
                {t.addToCart}
              </button>
            </div>
          ))}
        </div>
      </section>

      <div className="bottom-shop-cta-wrap">
        <button
          type="button"
          className="shop-button"
          onClick={() => onNavigate?.('shop')}
        >
          {t.startShoppingBottom}
        </button>
      </div>

      <footer>
        <h3>TAVILA</h3>
        <p>{t.tagline}</p>
      </footer>

      <nav className="bottom-nav" aria-label="Bottom Navigation">
        <button
          type="button"
          className={`bottom-nav-item ${activeTab === 'home' ? 'active' : ''}`}
          onClick={() => handleTabClick('home')}
        >
          <span>🏠</span>
          <span>{t.navHome}</span>
        </button>

        <button
          type="button"
          className={`bottom-nav-item ${activeTab === 'payment' ? 'active' : ''}`}
          onClick={() => handleTabClick('payment')}
        >
          <span>💳</span>
          <span>{t.navPayment}</span>
        </button>

        <button
          type="button"
          className={`bottom-nav-item ${activeTab === 'cart' ? 'active' : ''}`}
          onClick={() => handleTabClick('cart')}
        >
          <span>
            🛒 <span className="cart-count-badge">{cartCount}</span>
          </span>
          <span>{t.navCart}</span>
        </button>

        <button
          type="button"
          className={`bottom-nav-item ${activeTab === 'account' ? 'active' : ''}`}
          onClick={() => handleTabClick('account')}
        >
          <span>👤</span>
          <span>{t.navAccount}</span>
        </button>
      </nav>
    </div>
  );
};
