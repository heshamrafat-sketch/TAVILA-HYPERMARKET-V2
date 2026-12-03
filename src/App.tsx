// src/App.tsx
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ShoppingCart,
  User,
  Home,
  CreditCard,
  Search,
  MapPin,
  ChevronUp,
  Plus,
  Minus,
  Trash2,
  X,
  ArrowLeft,
  Store,
  Truck,
  ShieldCheck,
  Headset,
  Sparkles
} from 'lucide-react';

import GlobalProductSearch from './GlobalProductSearch';
import { catalog } from './catalog';
import { products as catalogProducts } from './products';
import CustomerLocation from './CustomerLocation';
import NearbyStores from './components/NearbyStores';
import Checkout from './Checkout';
import { supabase } from './lib/supabase';
import {
  fetchCategoriesFromSupabase,
  fetchNearbyStoresWithMapsAndSupabase,
  fetchProductsWithLiveTradingPrices,
  type NearbyStoreItem
} from './services/tavilaService';
import {
  translate,
  translateCategory,
  formatMoney
} from './translations';

type Language = 'ar' | 'en';

type StoreProduct = {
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

type BottomPanel = 'account' | 'payment' | 'partner' | null;

const LOGO_IMAGE = '/IMG_٢٠٢٦١١٢٩_٠٧١٧٥٨.png';
const HERO_IMAGE = '/file_000000007f1c81f49c9c06c7c3d3cf9b.png';

const categoryImages: Record<string, string> = {
  'الخضروات والفاكهة': 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=700&q=85',
  'اللحوم والدواجن': 'https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?auto=format&fit=crop&w=700&q=85',
  'الأسماك والمأكولات البحرية': 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=700&q=85',
  'الألبان والجبن': 'https://images.unsplash.com/photo-1628088062854-d1870b4553da?auto=format&fit=crop&w=700&q=85',
  'البقالة والحبوب': 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=700&q=85',
  'المشروبات والعصائر': 'https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=700&q=85',
  'المجمدات': '/1795931586770.jpg',
  'المخبوزات والمعجنات': 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=700&q=85',
  'الحلويات والآيس كريم': 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=700&q=85',
  'المطاعم والوجبات الجاهزة': 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=700&q=85',
  'البيتزا والفطائر': 'https://images.unsplash.com/photo-1579751626657-72bc17010498?auto=format&fit=crop&w=700&q=85',
  'الكافيهات والمشروبات الساخنة': 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=700&q=85',
  'المنظفات والمنزل': 'https://images.unsplash.com/photo-1585421514284-efb74c2b69ba?auto=format&fit=crop&w=700&q=85',
  'العناية الشخصية': 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=700&q=85',
  'مستحضرات التجميل والعناية بالبشرة': 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=700&q=85'
};

const categorySubtitles: Record<string, { ar: string; en: string }> = {
  'الخضروات والفاكهة': { ar: 'طازجة كل يوم', en: 'Fresh every day' },
  'اللحوم والدواجن': { ar: 'جودة تختارها', en: 'Quality you can choose' },
  'الأسماك والمأكولات البحرية': { ar: 'اختيارات بحرية طازجة', en: 'Fresh seafood choices' },
  'الألبان والجبن': { ar: 'منتجات يومية', en: 'Daily essentials' },
  'البقالة والحبوب': { ar: 'كل أساسيات البيت', en: 'Everyday essentials' },
  'المشروبات والعصائر': { ar: 'انتعاش في كل وقت', en: 'Refreshments for every moment' },
  'المجمدات': { ar: 'سهولة وسرعة التحضير', en: 'Easy and quick preparation' },
  'المخبوزات والمعجنات': { ar: 'طازجة وشهية', en: 'Fresh and delicious' },
  'الحلويات والآيس كريم': { ar: 'حلاوة كل يوم', en: 'A little sweetness every day' }
};

const foodCategories = new Set([
  'الخضروات والفاكهة',
  'اللحوم والدواجن',
  'الأسماك والمأكولات البحرية',
  'الألبان والجبن',
  'البقالة والحبوب',
  'المشروبات والعصائر',
  'المجمدات',
  'المخبوزات والمعجنات',
  'الحلويات والآيس كريم',
  'المطاعم والوجبات الجاهزة',
  'البيتزا والفطائر',
  'الكافيهات والمشروبات الساخنة'
]);

const normalizeText = (value: string): string =>
  value.trim().replace(/\s+/g, ' ').toLocaleLowerCase('ar');

const detailedProducts: StoreProduct[] = catalogProducts.map(item => ({
  id: item.id,
  name: item.name,
  description: item.variant,
  price: item.retailPrice,
  category: item.category,
  subcategory: item.subcategory,
  image: item.imageUrl,
  brand: item.brand,
  variant: item.variant,
  packSize: item.packSize,
  availability: item.availability
}));

const existingProductKeys = new Set(
  detailedProducts.map(item =>
    `${item.category}|${normalizeText(item.subcategory)}|${normalizeText(item.name)}`
  )
);

const additionalCatalogProducts: StoreProduct[] = catalog.flatMap(
  (category, categoryIndex) =>
    category.subcategories.flatMap((subcategory, subcategoryIndex) =>
      subcategory.products
        .map((productName, productIndex) => {
          const key =
            `${category.name}|${normalizeText(subcategory.name)}|${normalizeText(productName)}`;

          if (existingProductKeys.has(key)) return null;
          existingProductKeys.add(key);

          return {
            id: `catalog-${categoryIndex}-${subcategoryIndex}-${productIndex}`,
            name: productName,
            description: 'صنف من كتالوج تافيلا',
            price: null,
            category: category.name,
            subcategory: subcategory.name,
            image: null,
            brand: '',
            variant: productName,
            packSize: '',
            availability: 'price_pending' as const
          };
        })
        .filter((item): item is StoreProduct => item !== null)
    )
);

const initialProducts: StoreProduct[] = [
  ...detailedProducts,
  ...additionalCatalogProducts
];

const isFoodOrDrink = (item: StoreProduct): boolean =>
  foodCategories.has(item.category);

const canAddToCart = (item: StoreProduct): boolean => {
  if (item.availability === 'out_of_stock') return false;
  if (isFoodOrDrink(item)) return true;
  return item.availability === 'available' && item.price !== null;
};

const getCategoryImage = (name: string): string =>
  categoryImages[name] ||
  'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=700&q=85';

function ProductPrice({
  item,
  language
}: {
  item: StoreProduct;
  language: Language;
}) {
  if (isFoodOrDrink(item)) {
    return (
      <strong className="tavila-product-price">
        {item.price === null
          ? (language === 'ar' ? 'السعر يحدد عند الطلب' : 'Price on request')
          : formatMoney(language, item.price)}
      </strong>
    );
  }

  return (
    <div className="tavila-coming-price">
      {item.price !== null && (
        <span>{formatMoney(language, item.price)}</span>
      )}
      <strong>{language === 'ar' ? 'قريبًا' : 'Coming soon'}</strong>
    </div>
  );
}

export default function App() {
  const [language, setLanguage] = useState<Language>(() => {
    try {
      return localStorage.getItem('tavila-language') === 'en' ? 'en' : 'ar';
    } catch {
      return 'ar';
    }
  });

  const [products, setProducts] = useState<StoreProduct[]>(initialProducts);
  const [liveStores, setLiveStores] = useState<NearbyStoreItem[]>([]);
  const [isSyncingLiveData, setIsSyncingLiveData] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [cart, setCart] = useState<Record<string, number>>(() => {
    try {
      return JSON.parse(localStorage.getItem('tavila-cart') || '{}');
    } catch {
      return {};
    }
  });

  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedSubcategory, setSelectedSubcategory] = useState<string | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<StoreProduct | null>(null);
  const [showCart, setShowCart] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [showSearchIcon, setShowSearchIcon] = useState(false);
  const [bottomPanel, setBottomPanel] = useState<BottomPanel>(null);
  const [currentPath, setCurrentPath] = useState(window.location.pathname);

  const cartSectionRef = useRef<HTMLElement | null>(null);
  const productScrollPosition = useRef<number | null>(null);

  const isArabic = language === 'ar';
  const direction = isArabic ? 'rtl' : 'ltr';

  const t = (key: Parameters<typeof translate>[1]) =>
    translate(language, key);

  useEffect(() => {
    try {
      localStorage.setItem('tavila-language', language);
      localStorage.setItem('tavila-cart', JSON.stringify(cart));
    } catch {
      // استمرار عمل التطبيق حتى إذا تعذر التخزين المحلي.
    }

    document.documentElement.lang = language;
    document.documentElement.dir = direction;
  }, [language, cart, direction]);

  useEffect(() => {
    let active = true;

    async function syncLiveBackend() {
      setIsSyncingLiveData(true);
      try {
        const [storesRes, liveProductsRes, categoriesRes, sessionRes] = await Promise.all([
          fetchNearbyStoresWithMapsAndSupabase(),
          fetchProductsWithLiveTradingPrices(),
          fetchCategoriesFromSupabase(),
          supabase.auth.getSession()
        ]);

        if (!active) return;

        setLiveStores(storesRes);
        setUserEmail(sessionRes.data.session?.user?.email ?? null);

        if (Array.isArray(liveProductsRes) && liveProductsRes.length > 0) {
          setProducts(prev => {
            const priceMap = new Map<string, number>();
            const imageMap = new Map<string, string>();

            liveProductsRes.forEach(lp => {
              if (lp.tradingPrice > 0) {
                priceMap.set(normalizeText(lp.nameAr), lp.tradingPrice);
                priceMap.set(normalizeText(lp.nameEn), lp.tradingPrice);
                priceMap.set(lp.id, lp.tradingPrice);
              }
              if (lp.imageUrl) {
                imageMap.set(normalizeText(lp.nameAr), lp.imageUrl);
                imageMap.set(normalizeText(lp.nameEn), lp.imageUrl);
                imageMap.set(lp.id, lp.imageUrl);
              }
            });

            const mergedExisting = prev.map(item => {
              const livePrice =
                priceMap.get(item.id) ??
                priceMap.get(normalizeText(item.name));
              const liveImage =
                imageMap.get(item.id) ??
                imageMap.get(normalizeText(item.name));

              return {
                ...item,
                price: typeof livePrice === 'number' ? livePrice : item.price,
                image: liveImage || item.image
              };
            });

            const existingIds = new Set(mergedExisting.map(p => p.id));
            const extraFromDb: StoreProduct[] = liveProductsRes
              .filter(lp => !existingIds.has(lp.id))
              .map(lp => {
                const matchedCat = categoriesRes.find(c => c.id === lp.categoryId);
                return {
                  id: lp.id,
                  name: isArabic ? lp.nameAr : lp.nameEn,
                  description: isArabic ? lp.nameEn : lp.nameAr,
                  price: lp.tradingPrice > 0 ? lp.tradingPrice : null,
                  category: matchedCat ? matchedCat.nameAr : 'البقالة والحبوب',
                  subcategory: matchedCat ? matchedCat.nameAr : 'منتجات متاحة',
                  image: lp.imageUrl || LOGO_IMAGE,
                  brand: 'TAVILA',
                  variant: isArabic ? lp.nameAr : lp.nameEn,
                  packSize: '',
                  availability: lp.isAvailable ? 'available' : 'out_of_stock'
                };
              });

            return [...extraFromDb, ...mergedExisting];
          });
        }
      } catch {
        // الحفاظ على البيانات المحلية عند تعذر الاتصال بالشبكة
      } finally {
        if (active) setIsSyncingLiveData(false);
      }
    }

    syncLiveBackend();

    const { data: authSub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (active) {
        setUserEmail(session?.user?.email ?? null);
      }
    });

    return () => {
      active = false;
      authSub.subscription.unsubscribe();
    };
  }, [isArabic]);

  useEffect(() => {
    const onScroll = () => setShowSearchIcon(window.scrollY > 120);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onPopState = () => setCurrentPath(window.location.pathname);
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    if (showCart) {
      cartSectionRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }
  }, [showCart]);

  const selectedCatalogCategory = catalog.find(
    category => category.name === selectedCategory
  );

  const availableSubcategories = useMemo(() => {
    const productSubcategories = products
      .filter(item => item.category === selectedCategory)
      .map(item => item.subcategory)
      .filter(Boolean);

    const catalogSubcategories = selectedCatalogCategory
      ? selectedCatalogCategory.subcategories.map(item => item.name)
      : [];

    return Array.from(new Set([
      ...catalogSubcategories,
      ...productSubcategories
    ]));
  }, [selectedCategory, selectedCatalogCategory, products]);

  const filteredCategories = useMemo(() => {
    return catalog.filter(category =>
      normalizeText(category.name).includes(normalizeText(search))
    );
  }, [search]);

  const filteredProducts = useMemo(() => {
    return products.filter(item => {
      const matchesCategory =
        !selectedCategory || item.category === selectedCategory;

      const matchesSubcategory =
        !selectedSubcategory || item.subcategory === selectedSubcategory;

      const searchable = [
        item.name,
        item.brand,
        item.variant,
        item.packSize,
        item.category,
        item.subcategory,
        item.description
      ].join(' ');

      return matchesCategory &&
        matchesSubcategory &&
        normalizeText(searchable).includes(normalizeText(search));
    });
  }, [search, selectedCategory, selectedSubcategory, products]);

  const cartItems = products.filter(item => (cart[item.id] || 0) > 0);
  const cartCount = Object.values(cart).reduce((sum, count) => sum + count, 0);

  const knownTotal = cartItems.reduce(
    (sum, item) => sum + (item.price ?? 0) * cart[item.id],
    0
  );

  const pendingPriceCount = cartItems
    .filter(item => item.price === null)
    .reduce((sum, item) => sum + cart[item.id], 0);

  const openProductDetails = (item: StoreProduct) => {
    productScrollPosition.current = window.scrollY;
    setSelectedProduct(item);
  };

  const closeProductDetails = () => {
    setSelectedProduct(null);
    if (productScrollPosition.current !== null) {
      window.scrollTo(0, productScrollPosition.current);
      productScrollPosition.current = null;
    }
  };

  const addToCart = async (id: string) => {
    const item = products.find(product => product.id === id);
    if (!item || !canAddToCart(item)) return;

    const nextQty = (cart[id] || 0) + 1;
    setCart(old => ({ ...old, [id]: nextQty }));
    setShowCart(true);

    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const userId = sessionData.session?.user?.id;
      if (userId) {
        await supabase.from('cart_items').upsert(
          {
            user_id: userId,
            product_id: item.id,
            unit_price: item.price ?? 0,
            quantity: nextQty
          },
          { onConflict: 'user_id,product_id' }
        );
      }
    } catch {
      // الاحتفاظ بالحالة المحلية للسلة
    }
  };

  const changeQuantity = (id: string, amount: number) => {
    setCart(old => {
      const next = { ...old };
      const quantity = (next[id] || 0) + amount;
      if (quantity <= 0) delete next[id];
      else next[id] = quantity;
      return next;
    });
  };

  const removeFromCart = (id: string) => {
    setCart(old => {
      const next = { ...old };
      delete next[id];
      return next;
    });
  };

  const openCategory = (name: string) => {
    setSelectedCategory(name);
    setSelectedSubcategory(null);
    setSearch('');
  };

  const closeCategory = () => {
    setSelectedCategory(null);
    setSelectedSubcategory(null);
    setSearch('');
  };

  const goToProducts = () => {
    setSelectedCategory(null);
    setSelectedSubcategory(null);
    setSearch('');
    setSelectedProduct(null);
    setShowCart(false);
    if (window.location.pathname !== '/products') {
      window.history.pushState({}, '', '/products');
    }
    setCurrentPath('/products');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goToHome = () => {
    if (window.location.pathname !== '/') {
      window.history.pushState({}, '', '/');
    }
    setCurrentPath('/');
    setSelectedCategory(null);
    setSelectedSubcategory(null);
    setSelectedProduct(null);
    setShowCart(false);
    setBottomPanel(null);
    setSearch('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goToCheckout = () => {
    window.history.pushState({}, '', '/checkout');
    setCurrentPath('/checkout');
    setShowCart(false);
    window.scrollTo(0, 0);
  };

  const selectProductFromSearch = (product: { id: string }) => {
    const item = products.find(productItem => productItem.id === product.id);
    if (item) {
      openProductDetails(item);
      setShowSearch(false);
    }
  };

  const handleRefreshStores = async () => {
    setIsSyncingLiveData(true);
    try {
      const updated = await fetchNearbyStoresWithMapsAndSupabase();
      setLiveStores(updated);
    } finally {
      setIsSyncingLiveData(false);
    }
  };

  if (currentPath === '/checkout') {
    return (
      <div className="app" dir={direction} lang={language}>
        <Checkout
          items={cartItems.map(item => ({
            id: item.id,
            name: item.name,
            price: item.price,
            quantity: cart[item.id]
          }))}
          onBackToCart={() => {
            window.history.pushState({}, '', '/');
            setCurrentPath('/');
            setShowCart(true);
          }}
          onSubmitOrder={async () => {
            try {
              const { data: sessionData } = await supabase.auth.getSession();
              const userId = sessionData.session?.user?.id;
              if (userId) {
                await supabase.from('orders').insert({
                  user_id: userId,
                  total_amount: knownTotal,
                  status: 'pending'
                });
              }
            } catch {
              // تجاهل خطأ الشبكة عند التنبيه المحلي
            }
            window.alert(
              isArabic
                ? 'تم التحقق من البيانات محليًا، لكن لم يتم إرسال طلب فعلي حتى الآن.'
                : 'Your details were checked locally. No real order has been submitted yet.'
            );
          }}
        />
      </div>
    );
  }

  return (
    <div
      className={`app tavila-app ${selectedCategory ? 'category-open' : ''}`}
      dir={direction}
      lang={language}
    >
      <style>{`
        .tavila-app {
          --tavila-green: #14532d;
          --tavila-orange: #f97316;
          --tavila-pale: #fff7ed;
          --tavila-border: #f1e5dc;
          background: #fff;
          color: #252525;
          padding-bottom: 88px;
          min-height: 100vh;
        }
        .tavila-app * { box-sizing: border-box; }
        .tavila-header {
          position: sticky; top: 0; z-index: 100;
          display: flex; align-items: center; justify-content: space-between;
          gap: 10px; padding: 10px 4%;
          background: rgba(255,255,255,.97);
          border-bottom: 1px solid #f2eee9;
          backdrop-filter: blur(12px);
        }
        .tavila-brand { display:flex; align-items:center; gap:8px; min-width:0; }
        .tavila-brand img { width:44px; height:44px; object-fit:contain; border-radius:12px; }
        .tavila-brand h1 { margin:0; color:var(--tavila-green); font-size:21px; font-weight:900; letter-spacing:.5px; }
        .tavila-brand p { margin:1px 0 0; color:var(--tavila-orange); font-size:10px; font-weight:700; }
        .tavila-header-actions { display:flex; align-items:center; gap:7px; }
        .tavila-icon-btn,.tavila-language-btn {
          position:relative; width:40px; height:40px; border:1px solid #f2e7dc;
          border-radius:13px; background:#fff; color:var(--tavila-green);
          display:grid; place-items:center; cursor:pointer;
        }
        .tavila-language-btn { width:auto; min-width:42px; padding:0 9px; font-weight:800; }
        .tavila-count {
          position:absolute; top:-6px; inset-inline-end:-6px;
          min-width:19px; height:19px; padding:0 4px;
          border-radius:20px; display:grid; place-items:center;
          background:var(--tavila-orange); color:#fff; font-size:10px; font-weight:900;
        }
        .tavila-location { padding:8px 4%; background:#fffaf5; display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap; }
        .tavila-compact-hero {
          margin:10px 4%; padding:10px 14px; border-radius:16px;
          background:linear-gradient(115deg,#fff4e8,#f2f9f0);
          border:1px solid var(--tavila-border);
          display:flex; align-items:center; justify-content:space-between; gap:12px;
        }
        .tavila-compact-hero-left { display:flex; align-items:center; gap:10px; min-width:0; }
        .tavila-compact-hero img { width:52px; height:52px; object-fit:contain; border-radius:12px; background:#fff; padding:4px; flex-shrink:0; }
        .tavila-compact-hero h2 { color:var(--tavila-green); font-size:18px; font-weight:900; margin:0; line-height:1.25; }
        .tavila-compact-hero p { color:#666; font-size:11px; margin:2px 0 0; }
        .tavila-primary {
          display:inline-flex; align-items:center; justify-content:center; gap:7px;
          border:0; border-radius:12px; padding:11px 16px;
          color:#fff; background:var(--tavila-orange); font-weight:800; cursor:pointer;
        }
        .tavila-section { margin:20px 4%; }
        .tavila-section-head { display:flex; justify-content:space-between; align-items:center; gap:10px; margin-bottom:12px; }
        .tavila-section-head h2 { color:var(--tavila-green); font-size:18px; margin:0; }
        .tavila-section-head p { color:#888; font-size:11px; margin:4px 0 0; }
        .tavila-view-all { border:0; background:transparent; color:var(--tavila-orange); font-size:12px; font-weight:800; cursor:pointer; white-space:nowrap; }
        .tavila-live-stores-strip {
          display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:8px; margin:10px 4% 0;
        }
        .tavila-live-store-box {
          border:1px solid var(--tavila-border); border-radius:12px; padding:9px 8px;
          background:#fff; text-align:center; display:flex; flex-direction:column; gap:5px;
        }
        .tavila-live-store-name { font-size:12px; font-weight:800; color:#252525; word-break:break-word; }
        .tavila-live-store-badges { display:flex; flex-wrap:wrap; justify-content:center; gap:4px; }
        .tavila-badge { font-size:10px; font-weight:700; padding:2px 7px; border-radius:999px; }
        .tavila-badge.on { background:#dcfce7; color:#14532d; }
        .tavila-badge.off { background:#f3f4f6; color:#6b7280; }
        .tavila-badge.sub { background:#fff0e5; color:#ea580c; }
        .tavila-category-strip,.tavila-featured-strip {
          display:flex; gap:11px; overflow-x:auto; padding:3px 1px 12px;
          scroll-snap-type:x mandatory; -webkit-overflow-scrolling:touch;
        }
        .tavila-category {
          flex:0 0 116px; width:116px; scroll-snap-align:start;
          border:1px solid var(--tavila-border); border-radius:15px;
          background:#fff; padding:8px; text-align:center; cursor:pointer;
        }
        .tavila-category img { width:100%; height:76px; border-radius:10px; object-fit:cover; }
        .tavila-category strong { display:block; color:#333; font-size:11px; line-height:1.6; margin-top:7px; }
        .tavila-category small { display:block; color:#999; font-size:9px; margin-top:3px; }
        .tavila-product-card {
          flex:0 0 158px; width:158px; border:1px solid var(--tavila-border);
          border-radius:16px; background:#fff; overflow:hidden; scroll-snap-align:start;
        }
        .tavila-product-card img { width:100%; height:116px; padding:9px; object-fit:contain; background:#fff; }
        .tavila-product-card h3 { font-size:12px; line-height:1.6; margin:0 0 5px; min-height:38px; }
        .tavila-product-card-body { padding:9px; }
        .tavila-product-price { display:block; color:var(--tavila-green); font-size:11px; line-height:1.7; margin-top:7px; }
        .tavila-coming-price { display:flex; flex-wrap:wrap; align-items:center; gap:6px; margin-top:7px; font-size:11px; }
        .tavila-coming-price span { color:#999; text-decoration:line-through; }
        .tavila-coming-price strong { color:var(--tavila-orange); }
        .tavila-card-btn {
          width:100%; border:0; border-radius:9px; padding:9px 5px;
          background:var(--tavila-green); color:#fff; font-size:11px; font-weight:800; cursor:pointer; margin-top:8px;
        }
        .tavila-card-btn.orange { background:var(--tavila-orange); }
        .tavila-card-btn:disabled { background:#aaa; cursor:not-allowed; }
        .tavila-search-box { margin:14px 4%; }
        .tavila-search-box h2 { color:var(--tavila-green); font-size:17px; margin:0 0 10px; }
        .tavila-product-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:11px; }
        .tavila-product-grid .tavila-product-card { width:auto; min-width:0; }
        .tavila-product-grid .tavila-product-card img { height:130px; }
        .tavila-bottom-cta-box { margin:18px 4%; display:flex; justify-content:center; }
        .tavila-bottom-cta-btn { width:100%; max-width:440px; padding:13px 20px; border-radius:12px; font-size:14px; }
        .tavila-bottom-nav {
          position:fixed; bottom:0; inset-inline:0; z-index:10020;
          display:grid; grid-template-columns:repeat(4,1fr); gap:3px;
          padding:7px 5px calc(7px + env(safe-area-inset-bottom));
          background:rgba(255,255,255,.98); border-top:1px solid #eee;
          box-shadow:0 -5px 18px #0000000a;
        }
        .tavila-nav-item {
          position:relative; border:0; background:transparent; color:#777;
          display:flex; flex-direction:column; align-items:center; justify-content:center;
          gap:4px; min-height:51px; font-size:10px; font-weight:700; cursor:pointer;
        }
        .tavila-nav-item.active { color:var(--tavila-green); }
        .tavila-nav-item.cart-nav svg { color:var(--tavila-orange); }
        .tavila-floating-search,.tavila-top-btn {
          position:fixed; right:13px; z-index:10010; width:44px; height:44px;
          border:0; border-radius:14px; background:#fff; color:var(--tavila-orange);
          box-shadow:0 4px 15px #0002; display:grid; place-items:center; cursor:pointer;
        }
        .tavila-floating-search { top:88px; }
        .tavila-top-btn { bottom:78px; }
        .tavila-floating-search-panel {
          position:fixed; top:140px; right:12px; left:12px; z-index:10011;
          background:#fff; padding:9px; border-radius:14px; box-shadow:0 5px 22px #0002;
        }
        .tavila-panel-backdrop { position:fixed; inset:0; z-index:10030; background:#0006; display:flex; align-items:flex-end; }
        .tavila-panel {
          width:100%; max-height:80vh; overflow:auto; background:#fff;
          border-radius:20px 20px 0 0; padding:20px 18px 30px;
        }
        .tavila-panel h2 { color:var(--tavila-green); font-size:18px; margin:0 0 14px; }
        .tavila-panel-row { display:flex; align-items:center; gap:12px; padding:13px 4px; border-bottom:1px solid #eee; color:#333; font-size:14px; }
        .tavila-panel-row button { border:0; background:transparent; color:inherit; font:inherit; width:100%; text-align:start; cursor:pointer; }
        .tavila-cart-section,.tavila-category-panel {
          margin:22px 4%; padding:17px; border:1px solid var(--tavila-border);
          border-radius:17px; background:#fff; box-shadow:0 5px 18px #00000008;
        }
        .tavila-cart-line { display:flex; align-items:center; justify-content:space-between; gap:8px; padding:12px 0; border-bottom:1px solid #eee; }
        .tavila-quantity { display:flex; align-items:center; gap:9px; }
        .tavila-quantity button { width:30px; height:30px; border:1px solid #eee; border-radius:9px; background:#fff; color:var(--tavila-green); }
        .tavila-benefits { display:grid; grid-template-columns:repeat(3,1fr); gap:8px; margin:25px 4%; }
        .tavila-benefits div { text-align:center; color:var(--tavila-green); font-size:10px; }
        .tavila-benefits p { color:#888; margin:4px 0; }
        .tavila-footer { text-align:center; padding:20px 10px; color:#888; font-size:11px; background:#fffaf5; }
        @media(max-width:650px) {
          .tavila-live-stores-strip { grid-template-columns:repeat(2,minmax(0,1fr)); }
        }
        @media(min-width:700px) {
          .tavila-product-grid { grid-template-columns:repeat(4,minmax(0,1fr)); }
          .tavila-compact-hero { max-width:1000px; margin:14px auto; padding:14px 18px; }
          .tavila-section,.tavila-search-box { max-width:1100px; margin:24px auto; }
        }
      `}</style>

      <header className="tavila-header">
        <div className="tavila-brand">
          <img src={LOGO_IMAGE} alt="TAVILA" />
          <div>
            <h1>TAVILA</h1>
            <p>
              {userEmail
                ? userEmail
                : (isArabic ? 'كل احتياجاتك في مكان واحد' : 'Everything in one place')}
            </p>
          </div>
        </div>

        <div className="tavila-header-actions">
          <button
            type="button"
            className="tavila-language-btn"
            onClick={() => setLanguage(value => value === 'ar' ? 'en' : 'ar')}
            aria-label={isArabic ? 'Switch to English' : 'التبديل إلى العربية'}
          >
            {isArabic ? 'EN' : 'ع'}
          </button>
          <button
            type="button"
            className="tavila-icon-btn"
            onClick={() => setShowCart(value => !value)}
            aria-label={isArabic ? 'السلة' : 'Cart'}
          >
            <ShoppingCart size={21} />
            {cartCount > 0 && <span className="tavila-count">{cartCount}</span>}
          </button>
          <button
            type="button"
            className="tavila-icon-btn"
            onClick={() => setBottomPanel('account')}
            aria-label={isArabic ? 'حسابي' : 'My account'}
          >
            <User size={21} />
          </button>
        </div>
      </header>

      <div className="tavila-location">
        <CustomerLocation />
        <button
          type="button"
          className="tavila-view-all"
          onClick={handleRefreshStores}
        >
          <MapPin size={13} style={{ verticalAlign: 'middle' }} />{' '}
          {isSyncingLiveData
            ? (isArabic ? 'جارٍ التحديث...' : 'Updating...')
            : (isArabic ? 'تحديث المتاجر القريبة' : 'Refresh nearby stores')}
        </button>
      </div>

      {currentPath !== '/products' && !selectedCategory && (
        <section className="tavila-compact-hero" aria-label="TAVILA">
          <div className="tavila-compact-hero-left">
            <img src={HERO_IMAGE} alt="TAVILA" />
            <div>
              <h2>
                <Sparkles size={14} style={{ verticalAlign: 'middle', color: '#f97316' }} />{' '}
                TAVILA
              </h2>
              <p>{isArabic ? 'كل احتياجاتك في مكان واحد' : 'Everything in one place'}</p>
            </div>
          </div>
        </section>
      )}

      {currentPath !== '/products' && !selectedCategory && liveStores.length > 0 && (
        <div className="tavila-live-stores-strip" aria-label={isArabic ? 'متاجر قريبة منك' : 'Nearby stores'}>
          {liveStores.map(store => (
            <div className="tavila-live-store-box" key={store.id}>
              <div className="tavila-live-store-name">
                {isArabic ? store.nameAr : store.nameEn}
              </div>
              <div className="tavila-live-store-badges">
                <span className={`tavila-badge ${store.isActive ? 'on' : 'off'}`}>
                  {store.isActive
                    ? (isArabic ? 'نشط' : 'Active')
                    : (isArabic ? 'غير نشط' : 'Inactive')}
                </span>
                <span className={`tavila-badge ${store.isSubscribed ? 'sub' : 'off'}`}>
                  {store.isSubscribed
                    ? (isArabic ? 'مشترك' : 'Subscribed')
                    : (isArabic ? 'غير مشترك' : 'Unsubscribed')}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {currentPath !== '/products' && !selectedCategory && (
        <NearbyStores language={language} />
      )}

      {currentPath !== '/products' && (
        <section className="tavila-search-box">
          <h2>{isArabic ? 'ابحث عن أي منتج في تافيلا' : 'Search TAVILA products'}</h2>
          <GlobalProductSearch
            products={products}
            value={search}
            onChange={setSearch}
            onSelect={selectProductFromSearch}
            placeholder={isArabic ? 'اكتب اسم المنتج أو العلامة التجارية...' : 'Product name or brand...'}
          />
        </section>
      )}

      {currentPath !== '/products' && !selectedCategory && (
        <section className="tavila-section">
          <div className="tavila-section-head">
            <div>
              <h2>{isArabic ? 'كل الأقسام الرئيسية' : 'Main Categories'}</h2>
              <p>{isArabic ? 'تسوق احتياجاتك من مكان واحد' : 'Shop your needs in one place'}</p>
            </div>
            <button type="button" className="tavila-view-all" onClick={() => setSearch('')}>
              {isArabic ? 'عرض الكل' : 'View all'}
            </button>
          </div>

          <div className="tavila-category-strip">
            {filteredCategories.map(category => {
              const subtitle = categorySubtitles[category.name];
              return (
                <button
                  type="button"
                  className="tavila-category"
                  key={category.name}
                  onClick={() => openCategory(category.name)}
                >
                  <img src={getCategoryImage(category.name)} alt={category.name} loading="lazy" />
                  <strong>{translateCategory(language, category.name)}</strong>
                  <small>
                    {subtitle
                      ? subtitle[language]
                      : (isArabic ? 'اكتشف المنتجات' : 'Explore products')}
                  </small>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {selectedCategory && (
        <section className="tavila-category-panel">
          <div className="tavila-section-head">
            <div>
              <h2>{translateCategory(language, selectedCategory)}</h2>
              <p>{isArabic ? 'اختر القسم الفرعي أو تصفح كل المنتجات' : 'Choose a subcategory or browse all products'}</p>
            </div>
            <button type="button" className="tavila-view-all" onClick={closeCategory}>
              {isArabic ? 'إغلاق' : 'Close'} <X size={14} />
            </button>
          </div>

          <div style={{ display: 'flex', gap: 8, overflowX: 'auto', padding: '5px 0 12px' }}>
            <button
              type="button"
              className="tavila-primary"
              style={{
                background: selectedSubcategory ? '#fff7ed' : '#14532d',
                color: selectedSubcategory ? '#14532d' : '#fff',
                whiteSpace: 'nowrap'
              }}
              onClick={() => setSelectedSubcategory(null)}
            >
              {isArabic ? 'كل منتجات القسم' : 'All products'}
            </button>
            {availableSubcategories.map(subcategory => (
              <button
                type="button"
                key={subcategory}
                className="tavila-primary"
                style={{
                  background: selectedSubcategory === subcategory ? '#14532d' : '#fff7ed',
                  color: selectedSubcategory === subcategory ? '#fff' : '#14532d',
                  whiteSpace: 'nowrap'
                }}
                onClick={() => setSelectedSubcategory(subcategory)}
              >
                {subcategory}
              </button>
            ))}
          </div>

          <GlobalProductSearch
            products={products}
            value={search}
            onChange={setSearch}
            onSelect={selectProductFromSearch}
            placeholder={isArabic ? 'ابحث في منتجات تافيلا...' : 'Search TAVILA products...'}
          />
        </section>
      )}

      <section className="tavila-section" id="products">
        <div className="tavila-section-head">
          <div>
            <h2>
              {currentPath === '/products'
                ? (isArabic ? 'كل منتجات تافيلا' : 'All TAVILA Products')
                : selectedSubcategory || (selectedCategory
                  ? (isArabic ? `منتجات ${selectedCategory}` : selectedCategory)
                  : (isArabic ? 'منتجات تهمك' : 'Products for you'))}
            </h2>
            <p>
              {filteredProducts.length.toLocaleString(isArabic ? 'ar-EG' : 'en-US')}{' '}
              {isArabic ? 'منتج في الكتالوج' : 'catalog products'}
            </p>
          </div>
          {currentPath === '/products' ? (
            <button type="button" className="tavila-view-all" onClick={goToHome}>
              {isArabic ? 'الرئيسية' : 'Home'}
            </button>
          ) : (
            <button type="button" className="tavila-view-all" onClick={goToProducts}>
              {isArabic ? 'عرض الكل' : 'View all'} <ArrowLeft size={14} />
            </button>
          )}
        </div>

        {currentPath !== '/products' && !selectedCategory && !search && (
          <div className="tavila-featured-strip">
            {filteredProducts.slice(0, 12).map(item => (
              <article className="tavila-product-card" key={`featured-${item.id}`}>
                <img
                  src={item.image || LOGO_IMAGE}
                  alt={item.name}
                  loading="lazy"
                  onError={event => { event.currentTarget.src = LOGO_IMAGE; }}
                />
                <div className="tavila-product-card-body">
                  <h3>{item.name}</h3>
                  <ProductPrice item={item} language={language} />
                  <button
                    type="button"
                    className="tavila-card-btn orange"
                    disabled={!canAddToCart(item)}
                    onClick={() => addToCart(item.id)}
                  >
                    <Plus size={13} style={{ verticalAlign: 'middle' }} />{' '}
                    {canAddToCart(item)
                      ? (isArabic ? 'أضف للسلة' : 'Add to cart')
                      : (isArabic ? 'غير متاح' : 'Unavailable')}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}

        {(currentPath === '/products' || selectedCategory || search) && (
          <div className="tavila-product-grid">
            {filteredProducts.map(item => (
              <article className="tavila-product-card" key={item.id}>
                <img
                  src={item.image || LOGO_IMAGE}
                  alt={item.name}
                  loading="lazy"
                  onError={event => { event.currentTarget.src = LOGO_IMAGE; }}
                />
                <div className="tavila-product-card-body">
                  <h3>{item.name}</h3>
                  <p style={{ color: '#888', fontSize: 10, margin: '3px 0' }}>
                    {[item.brand, item.packSize].filter(Boolean).join(' • ')}
                  </p>
                  <ProductPrice item={item} language={language} />
                  <button
                    type="button"
                    className="tavila-card-btn"
                    onClick={() => openProductDetails(item)}
                  >
                    {isArabic ? 'تفاصيل المنتج' : 'Product details'}
                  </button>
                  <button
                    type="button"
                    className="tavila-card-btn orange"
                    disabled={!canAddToCart(item)}
                    onClick={() => addToCart(item.id)}
                  >
                    <Plus size={13} style={{ verticalAlign: 'middle' }} />{' '}
                    {canAddToCart(item)
                      ? (isArabic ? 'أضف للسلة' : 'Add to cart')
                      : (item.availability === 'out_of_stock'
                        ? (isArabic ? 'غير متاح حاليًا' : 'Out of stock')
                        : (isArabic ? 'قريبًا' : 'Coming soon'))}
                  </button>
                </div>
              </article>
            ))}
            {filteredProducts.length === 0 && (
              <p style={{ gridColumn: '1/-1', color: '#888', textAlign: 'center', padding: 20 }}>
                {isArabic ? 'لا توجد منتجات مطابقة للبحث الحالي.' : 'No products match your search.'}
              </p>
            )}
          </div>
        )}
      </section>

      {currentPath !== '/products' && (
        <div className="tavila-bottom-cta-box">
          <button
            type="button"
            className="tavila-primary tavila-bottom-cta-btn"
            onClick={goToProducts}
          >
            {isArabic ? 'ابدأ التسوق' : 'Start Shopping'} <ArrowLeft size={16} />
          </button>
        </div>
      )}

      {selectedProduct && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={isArabic ? 'تفاصيل المنتج' : 'Product details'}
          onClick={event => {
            if (event.target === event.currentTarget) closeProductDetails();
          }}
          style={{
            position: 'fixed', inset: 0, zIndex: 10040,
            background: '#0008', display: 'grid', placeItems: 'center', padding: 16
          }}
        >
          <div style={{
            width: '100%', maxWidth: 430, maxHeight: '88vh', overflowY: 'auto',
            background: '#fff', borderRadius: 18, padding: 18
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ color: '#14532d', fontSize: 19 }}>
                {isArabic ? 'تفاصيل المنتج' : 'Product details'}
              </h2>
              <button type="button" onClick={closeProductDetails} aria-label={isArabic ? 'إغلاق' : 'Close'}>
                <X />
              </button>
            </div>
            <img
              src={selectedProduct.image || LOGO_IMAGE}
              alt={selectedProduct.name}
              onError={event => { event.currentTarget.src = LOGO_IMAGE; }}
              style={{ width: '100%', height: 190, objectFit: 'contain', background: '#fafafa', borderRadius: 12 }}
            />
            <h3 style={{ marginTop: 13 }}>{selectedProduct.name}</h3>
            <p style={{ color: '#777', lineHeight: 1.9, fontSize: 13 }}>
              {isArabic ? 'القسم: ' : 'Category: '}{translateCategory(language, selectedProduct.category)}
              <br />
              {isArabic ? 'القسم الفرعي: ' : 'Subcategory: '}{selectedProduct.subcategory || (isArabic ? 'غير محدد' : 'Not specified')}
              <br />
              {isArabic ? 'العلامة التجارية: ' : 'Brand: '}{selectedProduct.brand || (isArabic ? 'غير محددة' : 'Not specified')}
              <br />
              {isArabic ? 'العبوة / الوزن: ' : 'Pack / Weight: '}{selectedProduct.packSize || (isArabic ? 'غير محدد' : 'Not specified')}
            </p>
            <ProductPrice item={selectedProduct} language={language} />
            <button
              type="button"
              className="tavila-primary"
              style={{ width: '100%', marginTop: 15 }}
              disabled={!canAddToCart(selectedProduct)}
              onClick={() => {
                addToCart(selectedProduct.id);
                closeProductDetails();
              }}
            >
              <Plus size={16} /> {canAddToCart(selectedProduct)
                ? (isArabic ? 'أضف للسلة' : 'Add to cart')
                : (isArabic ? 'غير متاح حاليًا' : 'Currently unavailable')}
            </button>
          </div>
        </div>
      )}

      {showCart && (
        <section className="tavila-cart-section" ref={cartSectionRef} id="cart">
          <div className="tavila-section-head">
            <h2>{isArabic ? 'سلة مشترياتك' : 'Your cart'}</h2>
            <button type="button" className="tavila-view-all" onClick={() => setShowCart(false)}>
              {isArabic ? 'إغلاق' : 'Close'} <X size={14} />
            </button>
          </div>

          {cartItems.length === 0 ? (
            <p style={{ color: '#777' }}>
              {isArabic ? 'السلة فارغة حاليًا. أضف بعض المنتجات لتبدأ التسوق.' : 'Your cart is empty. Add products to start shopping.'}
            </p>
          ) : (
            <>
              {cartItems.map(item => (
                <div className="tavila-cart-line" key={item.id}>
                  <div style={{ minWidth: 0 }}>
                    <strong style={{ fontSize: 13 }}>{item.name}</strong>
                    <p style={{ color: '#14532d', fontSize: 12, margin: '5px 0' }}>
                      {item.price === null
                        ? (isArabic ? 'السعر يحدد عند الطلب' : 'Price on request')
                        : formatMoney(language, item.price * cart[item.id])}
                    </p>
                  </div>
                  <div className="tavila-quantity">
                    <button type="button" onClick={() => changeQuantity(item.id, -1)} aria-label={isArabic ? 'تقليل' : 'Decrease'}>
                      <Minus size={14} />
                    </button>
                    <strong>{cart[item.id]}</strong>
                    <button type="button" onClick={() => changeQuantity(item.id, 1)} aria-label={isArabic ? 'زيادة' : 'Increase'}>
                      <Plus size={14} />
                    </button>
                    <button type="button" onClick={() => removeFromCart(item.id)} aria-label={isArabic ? 'حذف' : 'Remove'} style={{ border: 0, color: '#dc2626', background: 'transparent' }}>
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}

              <h3 style={{ color: '#14532d', marginTop: 16, fontSize: 15 }}>
                {isArabic ? 'إجمالي المنتجات محددة السعر: ' : 'Priced products total: '}
                {formatMoney(language, knownTotal)}
              </h3>

              {pendingPriceCount > 0 && (
                <p style={{ color: '#9a3412', background: '#fff0e5', padding: 11, borderRadius: 10, fontSize: 12, lineHeight: 1.8 }}>
                  {isArabic
                    ? `يوجد ${pendingPriceCount} قطعة بانتظار تحديد السعر. الإجمالي النهائي غير محسوب بعد.`
                    : `${pendingPriceCount} item(s) are awaiting price confirmation. The final total is not calculated yet.`}
                </p>
              )}

              <button type="button" className="tavila-primary" style={{ width: '100%', marginTop: 12 }} onClick={goToCheckout}>
                {isArabic ? 'استكمال بيانات الطلب' : 'Continue to checkout'} <ArrowLeft size={16} />
              </button>
              <p style={{ color: '#888', fontSize: 11, lineHeight: 1.7 }}>
                {isArabic
                  ? 'الدفع وإرسال الطلب الفعلي غير مفعّلين بعد.'
                  : 'Payment and real order submission are not enabled yet.'}
              </p>
            </>
          )}
        </section>
      )}

      <section className="tavila-benefits">
        <div><Truck size={22} /><strong>{isArabic ? 'توصيل سهل' : 'Easy delivery'}</strong><p>{isArabic ? 'إلى عنوانك' : 'To your address'}</p></div>
        <div><ShieldCheck size={22} /><strong>{isArabic ? 'تسوق بثقة' : 'Shop with confidence'}</strong><p>{isArabic ? 'اختيارات متنوعة' : 'More choices'}</p></div>
        <div><Headset size={22} /><strong>{isArabic ? 'خدمة العملاء' : 'Customer care'}</strong><p>{isArabic ? 'دعم ومساعدة' : 'Help and support'}</p></div>
      </section>

      <footer className="tavila-footer">
        <strong style={{ color: '#14532d', fontSize: 15 }}>TAVILA | تافيلا</strong>
        <p>{isArabic ? 'كل احتياجاتك في مكان واحد' : 'Everything you need in one place'}</p>
        <p>© TAVILA</p>
      </footer>

      {showSearchIcon && (
        <button
          type="button"
          className="tavila-floating-search"
          aria-label={isArabic ? 'فتح البحث' : 'Open search'}
          aria-expanded={showSearch}
          onClick={() => setShowSearch(value => !value)}
        >
          <Search size={22} />
        </button>
      )}

      {showSearch && showSearchIcon && (
        <div className="tavila-floating-search-panel">
          <GlobalProductSearch
            products={products}
            value={search}
            onChange={setSearch}
            onSelect={selectProductFromSearch}
            compact
            placeholder={isArabic ? 'ابحث عن منتج...' : 'Search products...'}
          />
        </div>
      )}

      <button
        type="button"
        className="tavila-top-btn"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label={isArabic ? 'العودة لأعلى الصفحة' : 'Back to top'}
      >
        <ChevronUp size={23} />
      </button>

      <nav className="tavila-bottom-nav" aria-label={isArabic ? 'التنقل الرئيسي' : 'Main navigation'}>
        <button type="button" className={`tavila-nav-item ${currentPath === '/' && !showCart ? 'active' : ''}`} onClick={goToHome}>
          <Home size={21} />
          <span>{isArabic ? 'الرئيسية' : 'Home'}</span>
        </button>
        <button type="button" className="tavila-nav-item" onClick={() => setBottomPanel('payment')}>
          <CreditCard size={21} />
          <span>{isArabic ? 'طرق الدفع' : 'Payment'}</span>
        </button>
        <button type="button" className="tavila-nav-item cart-nav" onClick={() => setShowCart(value => !value)}>
          <ShoppingCart size={22} />
          {cartCount > 0 && <span className="tavila-count">{cartCount}</span>}
          <span>{isArabic ? 'السلة' : 'Cart'}</span>
        </button>
        <button type="button" className="tavila-nav-item" onClick={() => setBottomPanel('account')}>
          <User size={21} />
          <span>{isArabic ? 'حسابي' : 'Account'}</span>
        </button>
      </nav>

      {bottomPanel && (
        <div className="tavila-panel-backdrop" onClick={() => setBottomPanel(null)}>
          <div className="tavila-panel" dir={direction} onClick={event => event.stopPropagation()}>
            <div className="tavila-section-head">
              <h2>
                {bottomPanel === 'account'
                  ? (isArabic ? 'حسابي' : 'My account')
                  : bottomPanel === 'payment'
                    ? (isArabic ? 'طرق الدفع' : 'Payment methods')
                    : (isArabic ? 'الانضمام كشريك' : 'Join as a partner')}
              </h2>
              <button type="button" className="tavila-view-all" onClick={() => setBottomPanel(null)}>
                <X size={18} />
              </button>
            </div>

            {bottomPanel === 'account' && (
              <>
                {[
                  isArabic ? 'معلومات الحساب' : 'Account information',
                  isArabic ? 'الدولة' : 'Country',
                  isArabic ? 'العناوين' : 'Addresses',
                  isArabic ? 'العمليات السابقة' : 'Previous orders',
                  isArabic ? 'الإشعارات' : 'Notifications',
                  isArabic ? 'تسجيل خروج' : 'Sign out'
                ].map(label => (
                  <div className="tavila-panel-row" key={label}>
                    <User size={17} color="#14532d" />
                    <button type="button" onClick={() => window.alert(
                      isArabic ? 'سيتم تفعيل هذه الخدمة مع نظام الحسابات.' : 'This feature will be enabled with the account system.'
                    )}>{label}</button>
                  </div>
                ))}
                <div className="tavila-panel-row">
                  <Store size={18} color="#f97316" />
                  <button type="button" onClick={() => setBottomPanel('partner')}>
                    {isArabic ? 'الانضمام كشريك' : 'Join as a partner'}
                  </button>
                </div>
              </>
            )}

            {bottomPanel === 'payment' && (
              <p style={{ color: '#666', lineHeight: 1.9, fontSize: 13 }}>
                {isArabic
                  ? 'طرق الدفع الإلكتروني لم يتم ربطها بعد. لن يتم خصم أي مبالغ من خلال هذه الصفحة حاليًا.'
                  : 'Online payment methods have not been connected yet. No payment will be charged through this page.'}
              </p>
            )}

            {bottomPanel === 'partner' && (
              <>
                <p style={{ color: '#666', fontSize: 13, lineHeight: 1.8 }}>
                  {isArabic
                    ? 'اختر نوع الشراكة التي ترغب في التقدم لها. الانضمام متاح دون رسوم اشتراك.'
                    : 'Choose the partnership type you want to apply for. Joining is free.'}
                </p>
                {[
                  isArabic ? 'التاجر' : 'Merchant',
                  isArabic ? 'مندوب التوصيل' : 'Courier',
                  isArabic ? 'شركة التوصيل' : 'Delivery company'
                ].map(label => (
                  <div className="tavila-panel-row" key={label}>
                    <Store size={17} color="#14532d" />
                    <button type="button" onClick={() => window.alert(
                      isArabic ? 'سيتم فتح نموذج التقديم عند تفعيل بوابة الشركاء.' : 'The application form will open when partner onboarding is enabled.'
                    )}>{label}</button>
                  </div>
                ))}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
