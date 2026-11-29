
import { useEffect, useMemo, useState } from 'react';
import {
  ShoppingCart, Search, User, MapPin, ArrowLeft, Sparkles,
  Truck, ShieldCheck, Headset, Plus, Minus, Trash2, Tag, X
} from 'lucide-react';
import { catalog } from './catalog';

type Category = {
  name: string;
  subtitle: string;
  image: string;
  badge?: string;
};

const categories: Category[] = [
  { name: 'الخضروات والفاكهة', subtitle: 'طازجة كل يوم', image: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=700&q=85' },
  { name: 'اللحوم والدواجن', subtitle: 'جودة تختارها', image: 'https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?auto=format&fit=crop&w=700&q=85' },
  { name: 'الأسماك والمأكولات البحرية', subtitle: 'اختيارات بحرية طازجة', image: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=700&q=85' },
  { name: 'الألبان والجبن', subtitle: 'منتجات يومية', image: 'https://images.unsplash.com/photo-1628088062854-d1870b4553da?auto=format&fit=crop&w=700&q=85' },
  { name: 'البقالة والحبوب', subtitle: 'كل أساسيات البيت', image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=700&q=85' },
  { name: 'المشروبات والعصائر', subtitle: 'انتعاش في كل وقت', image: 'https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=700&q=85' },
  { name: 'المجمدات', subtitle: 'سهولة وسرعة التحضير', image: '/1795931586770.jpg' },
  { name: 'المخبوزات والمعجنات', subtitle: 'طازجة وشهية', badge: 'قريبًا', image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=700&q=85' },
  { name: 'الحلويات والآيس كريم', subtitle: 'حلاوة كل يوم', badge: 'قريبًا', image: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=700&q=85' },
  { name: 'المطاعم والوجبات الجاهزة', subtitle: 'وجباتك المفضلة', badge: 'قريبًا', image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=700&q=85' },
  { name: 'البيتزا والفطائر', subtitle: 'اختيارات ساخنة', badge: 'قريبًا', image: 'https://images.unsplash.com/photo-1579751626657-72bc17010498?auto=format&fit=crop&w=700&q=85' },
  { name: 'الكافيهات والمشروبات الساخنة', subtitle: 'قهوة ومشروبات', badge: 'قريبًا', image: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=700&q=85' },
  { name: 'المنظفات والمنزل', subtitle: 'نظافة وراحة لبيتك', image: 'https://images.unsplash.com/photo-1585421514284-efb74c2b69ba?auto=format&fit=crop&w=700&q=85' },
  { name: 'العناية الشخصية', subtitle: 'اهتمامك يبدأ من هنا', image: 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=700&q=85' },
  { name: 'مستحضرات التجميل والعناية بالبشرة', subtitle: 'جمالك وعنايتك', image: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=700&q=85' },
  { name: 'مستلزمات الأطفال والرضع', subtitle: 'كل ما يحتاجه طفلك', badge: 'قريبًا', image: 'https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=700&q=85' },
  { name: 'مستلزمات الحيوانات الأليفة', subtitle: 'العناية بأصدقائك', badge: 'قريبًا', image: 'https://images.unsplash.com/photo-1450778869180-41d0601e046e?auto=format&fit=crop&w=700&q=85' },
  { name: 'الأدوات المكتبية والمدرسية', subtitle: 'للدراسة والعمل', badge: 'قريبًا', image: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=700&q=85' },
  { name: 'الكتب والقرطاسية', subtitle: 'المعرفة والإبداع', badge: 'قريبًا', image: 'https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=700&q=85' },
  { name: 'الملابس والأحذية والحقائب', subtitle: 'أناقتك في مكان واحد', badge: 'قريبًا', image: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=700&q=85' },
  { name: 'الإكسسوارات والهدايا', subtitle: 'هدايا لكل مناسبة', badge: 'قريبًا', image: 'https://images.unsplash.com/photo-1513201099705-a9746e1e201f?auto=format&fit=crop&w=700&q=85' },
  { name: 'الألعاب والترفيه', subtitle: 'متعة لكل الأعمار', badge: 'قريبًا', image: 'https://images.unsplash.com/photo-1558060370-d644479cb6f7?auto=format&fit=crop&w=700&q=85' },
  { name: 'الأدوات المنزلية والمطبخ', subtitle: 'كل ما يلزم منزلك', badge: 'قريبًا', image: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=700&q=85' },
  { name: 'الأثاث والمفروشات والديكور', subtitle: 'جمال وراحة لبيتك', badge: 'قريبًا', image: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=700&q=85' },
  { name: 'الأجهزة المنزلية والإلكترونيات', subtitle: 'تقنيات وحلول منزلية', badge: 'قريبًا', image: 'https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=700&q=85' },
  { name: 'الموبايلات والإكسسوارات', subtitle: 'عالم التكنولوجيا', badge: 'قريبًا', image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=700&q=85' },
  { name: 'العدد والأدوات ومستلزمات الصيانة', subtitle: 'للبيت والورشة', badge: 'قريبًا', image: 'https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=700&q=85' },
  { name: 'مستلزمات السيارات', subtitle: 'احتياجات سيارتك', badge: 'قريبًا', image: 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=700&q=85' },
  { name: 'الزهور والنباتات', subtitle: 'لمسات طبيعية جميلة', badge: 'قريبًا', image: 'https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=700&q=85' },
  { name: 'مستلزمات المطاعم والفنادق', subtitle: 'توريدات واحتياجات الأعمال', badge: 'قريبًا', image: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=700&q=85' },
  { name: 'مستلزمات السوبر ماركت والتجار', subtitle: 'تجارة بالجملة والكميات', badge: 'قريبًا', image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=700&q=85' },
  { name: 'منتجات المصانع والموردين', subtitle: 'من المنتج إلى التاجر', badge: 'قريبًا', image: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=700&q=85' }
];

const products = [
  { id: 1, name: 'زيت عباد الشمس', description: 'زيت نقي للاستخدام اليومي', price: 85, oldPrice: 95, category: 'البقالة والحبوب', image: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=500&q=85' },
  { id: 2, name: 'أرز مصري فاخر', description: 'أرز عالي الجودة', price: 32, oldPrice: 38, category: 'البقالة والحبوب', image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=500&q=85' },
  { id: 3, name: 'لبن طازج', description: 'لبن كامل الدسم', price: 40, oldPrice: 45, category: 'الألبان والجبن', image: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?auto=format&fit=crop&w=500&q=85' },
  { id: 4, name: 'سكر أبيض', description: 'سكر ناعم عالي الجودة', price: 30, oldPrice: 35, category: 'البقالة والحبوب', image: 'https://images.unsplash.com/photo-1581441363689-1f3c3c414635?auto=format&fit=crop&w=500&q=85' }
];

const money = (value: number) => `${value.toLocaleString('ar-EG')} جنيه`;

export default function App() {
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState<Record<number, number>>({});
  const [showCart, setShowCart] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const selectedCatalogCategory = catalog.find(
    category => category.name === selectedCategory
  );

  const filteredCategories = useMemo(
    () => categories.filter(item =>
      `${item.name} ${item.subtitle}`.includes(search.trim())
    ),
    [search]
  );

  const filteredProducts = useMemo(
    () => products.filter(item =>
      `${item.name} ${item.category}`.includes(search.trim())
    ),
    [search]
  );

  const cartItems = products.filter(item => (cart[item.id] || 0) > 0);
  const cartCount = Object.values(cart).reduce((sum, count) => sum + count, 0);
  const total = cartItems.reduce((sum, item) => sum + item.price * cart[item.id], 0);

  useEffect(() => {
    if (showCart) {
      document.getElementById('cart')?.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }
  }, [showCart, cart]);

  useEffect(() => {
    if (selectedCategory) {
      document.getElementById('subcategory-panel')?.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }
  }, [selectedCategory]);

  const addToCart = (id: number) => {
    setCart(old => ({ ...old, [id]: (old[id] || 0) + 1 }));
    setShowCart(true);
  };

  const changeQuantity = (id: number, amount: number) => {
    setCart(old => {
      const next = { ...old };
      const value = (next[id] || 0) + amount;
      if (value <= 0) delete next[id];
      else next[id] = value;
      return next;
    });
  };

  const goToProducts = () => {
    document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="app" dir="rtl">
      <header className="header">
        <div className="logo">
          <img src="/IMG_٢٠٢٦١١٢٩_٠٧١٧٥٨.png" alt="TAVILA" className="logo-image" />
          <div>
            <h1>TAVILA</h1>
            <p>تافيلا - كل احتياجاتك في مكان واحد</p>
          </div>
        </div>

        <div className="location">
          <MapPin size={18} />
          <span>حدد عنوان التوصيل</span>
        </div>

        <div className="header-actions">
          <button aria-label="حسابي"><User /></button>
          <button aria-label="سلة المشتريات" onClick={() => setShowCart(!showCart)}>
            <ShoppingCart />
            <span>{cartCount}</span>
          </button>
        </div>
      </header>

      <section className="hero">
        <div className="hero-banner">
          <img
            src="/file_000000007f1c81f49c9c06c7c3d3cf9b.png"
            alt="TAVILA Hypermarket"
            className="hero-banner-image"
          />
        </div>
        <div className="hero-content">
          <span className="eyebrow"><Sparkles size={16} /> أهلاً بك في TAVILA</span>
          <h2>كل احتياجاتك<br />في مكان واحد</h2>
          <p>من أجود المنتجات إلى باب بيتك. تسوق أسهل واختيارات أكثر وأسعار تناسبك.</p>
          <button className="shop-button" onClick={goToProducts}>
            ابدأ التسوق الآن <ArrowLeft size={18} />
          </button>
        </div>
      </section>

      <section className="search-section">
        <h2>ابحث عن كل ما تحتاجه</h2>
        <div className="search-box">
          <Search />
          <input
            type="search"
            value={search}
            onChange={event => setSearch(event.target.value)}
            placeholder="ابحث عن قسم أو منتج..."
            aria-label="البحث"
          />
          {search && (
            <button onClick={() => setSearch('')} aria-label="مسح البحث">
              <X size={18} />
            </button>
          )}
        </div>
      </section>

      <section className="categories" id="categories">
        <div className="section-heading">
          <div>
            <span className="section-label">اكتشف عالم تافيلا</span>
            <h2>كل الأقسام الرئيسية</h2>
            <p>تسوق احتياجاتك اليومية والتجارية من مكان واحد</p>
          </div>
          <button className="view-all" onClick={() => {
            setSearch('');
            setSelectedCategory(null);
          }}>
            كل الأقسام <ArrowLeft size={16} />
          </button>
        </div>

        <div className="category-grid">
          {filteredCategories.map(item => (
            <article
              className="category-card"
              key={item.name}
              role="button"
              tabIndex={0}
              aria-label={`افتح قسم ${item.name}`}
              onClick={() => setSelectedCategory(item.name)}
              onKeyDown={event => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  setSelectedCategory(item.name);
                }
              }}
              style={{ cursor: 'pointer' }}
            >
              <div className="category-image-wrap" style={{ position: 'relative' }}>
                <img
                  src={item.image}
                  alt={item.name}
                  className="category-image"
                  loading="lazy"
                />
                {item.badge && (
                  <span style={{
                    position: 'absolute',
                    top: 10,
                    right: 10,
                    background: '#f97316',
                    color: '#fff',
                    padding: '6px 12px',
                    borderRadius: 20,
                    fontSize: 12,
                    fontWeight: 800,
                    boxShadow: '0 2px 8px #0002'
                  }}>
                    {item.badge}
                  </span>
                )}
              </div>
              <div className="category-info">
                <h3>{item.name}</h3>
                <p>{item.subtitle}</p>
              </div>
            </article>
          ))}
          {filteredCategories.length === 0 && <p>لا توجد أقسام مطابقة للبحث.</p>}
        </div>
      </section>

      {selectedCategory && (
        <section
          id="subcategory-panel"
          style={{
            margin: '35px 6%',
            padding: 22,
            background: '#fff',
            border: '1px solid #f1e5dc',
            borderRadius: 18,
            boxShadow: '0 8px 25px #0000000b'
          }}
        >
          <div className="section-heading">
            <div>
              <span className="section-label">تصفح المنتجات</span>
              <h2>{selectedCategory}</h2>
              <p>اختر القسم الفرعي للوصول إلى المنتجات المتاحة به</p>
            </div>
            <button
              className="view-all"
              onClick={() => setSelectedCategory(null)}
            >
              إغلاق <X size={16} />
            </button>
          </div>

          {categories.find(item => item.name === selectedCategory)?.badge && (
            <p style={{
              background: '#fff0e5',
              color: '#9a3412',
              padding: 12,
              borderRadius: 10,
              lineHeight: 1.8,
              marginBottom: 18
            }}>
              هذا القسم قيد التجهيز وسيتم تفعيله قريبًا. تم تجهيز أقسامه الفرعية وقائمة المنتجات لتسهيل إضافتها مستقبلًا.
            </p>
          )}

          {selectedCatalogCategory ? (
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: 14
            }}>
              {selectedCatalogCategory.subcategories.map(subcategory => (
                <div
                  key={subcategory.name}
                  style={{
                    border: '1px solid #eee',
                    borderRadius: 13,
                    padding: 15,
                    background: '#fffaf6'
                  }}
                >
                  <h3 style={{
                    color: '#14532d',
                    fontSize: 16,
                    marginBottom: 10
                  }}>
                    {subcategory.name}
                  </h3>
                  <div style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: 7
                  }}>
                    {subcategory.products.map(product => (
                      <span
                        key={product}
                        style={{
                          background: '#fff',
                          border: '1px solid #f1e5dc',
                          borderRadius: 20,
                          padding: '6px 10px',
                          fontSize: 12,
                          color: '#444'
                        }}
                      >
                        {product}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: '#b91c1c' }}>
              لم يتم العثور على بيانات هذا القسم في ملف الكتالوج.
            </p>
          )}
        </section>
      )}

      <section id="offers" style={{ margin: '45px 6%', padding: 25, background: '#fff0e5', borderRadius: 20 }}>
        <div className="section-heading">
          <div>
            <span className="section-label">فرصتك للتوفير</span>
            <h2>عروض تافيلا المميزة</h2>
          </div>
          <Tag color="#ea580c" size={28} />
        </div>
        <p style={{ color: '#666', lineHeight: 2 }}>
          تابع أحدث العروض والاختيارات المميزة من تافيلا.
        </p>
        <button className="shop-button" onClick={goToProducts}>
          اكتشف المنتجات <ArrowLeft size={18} />
        </button>
      </section>

      <section id="products" style={{ margin: '45px 6%' }}>
        <div className="section-heading">
          <div>
            <span className="section-label">اختيارات تافيلا</span>
            <h2>منتجات مختارة لك</h2>
          </div>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(155px, 1fr))',
          gap: 16
        }}>
          {filteredProducts.map(item => (
            <article key={item.id} style={{
              background: '#fff',
              border: '1px solid #f1e5dc',
              borderRadius: 16,
              overflow: 'hidden',
              paddingBottom: 14
            }}>
              <img
                src={item.image}
                alt={item.name}
                loading="lazy"
                style={{ width: '100%', height: 145, objectFit: 'cover' }}
              />
              <div style={{ padding: 12 }}>
                <h3 style={{ fontSize: 14, marginBottom: 7 }}>{item.name}</h3>
                <p style={{ color: '#777', fontSize: 11 }}>{item.description}</p>
                <strong style={{ color: '#14532d' }}>{money(item.price)}</strong>
                <del style={{ color: '#999', fontSize: 11, marginRight: 8 }}>
                  {money(item.oldPrice)}
                </del>
                <button
                  onClick={() => addToCart(item.id)}
                  style={{
                    width: '100%',
                    marginTop: 12,
                    padding: 10,
                    borderRadius: 9,
                    background: '#f97316',
                    color: 'white',
                    fontWeight: 700
                  }}
                >
                  <Plus size={15} style={{ verticalAlign: 'middle' }} /> أضف للسلة
                </button>
              </div>
            </article>
          ))}
          {filteredProducts.length === 0 && <p>لا توجد منتجات مطابقة للبحث.</p>}
        </div>
      </section>

      {showCart && (
        <section id="cart" style={{
          margin: '35px 6%',
          padding: 22,
          background: '#fff',
          border: '1px solid #f1e5dc',
          borderRadius: 18,
          boxShadow: '0 8px 25px #0000000b'
        }}>
          <div className="section-heading">
            <h2>سلة مشترياتك</h2>
            <button className="view-all" onClick={() => setShowCart(false)}>إغلاق</button>
          </div>

          {cartItems.length === 0 ? (
            <p>السلة فارغة حاليًا. أضف بعض المنتجات لتبدأ التسوق.</p>
          ) : (
            <>
              {cartItems.map(item => (
                <div key={item.id} style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                  padding: '13px 0',
                  borderBottom: '1px solid #eee'
                }}>
                  <div>
                    <strong>{item.name}</strong>
                    <p style={{ color: '#14532d', fontSize: 13 }}>
                      {money(item.price * cart[item.id])}
                    </p>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <button onClick={() => changeQuantity(item.id, -1)} aria-label="تقليل الكمية">
                      <Minus size={17} />
                    </button>
                    <strong>{cart[item.id]}</strong>
                    <button onClick={() => changeQuantity(item.id, 1)} aria-label="زيادة الكمية">
                      <Plus size={17} />
                    </button>
                    <button
                      onClick={() => setCart(old => {
                        const next = { ...old };
                        delete next[item.id];
                        return next;
                      })}
                      aria-label="حذف المنتج"
                    >
                      <Trash2 size={17} color="#dc2626" />
                    </button>
                  </div>
                </div>
              ))}
              <h3 style={{ marginTop: 18, color: '#14532d' }}>
                الإجمالي: {money(total)}
              </h3>
              <p style={{ color: '#777', fontSize: 12, marginTop: 8 }}>
                هذه سلة تجريبية داخل الموقع، ولم يتم تفعيل الدفع أو الطلب الفعلي بعد.
              </p>
            </>
          )}
        </section>
      )}

      <section className="benefits">
        <div className="benefit-item">
          <Truck size={25} />
          <div><h3>توصيل سهل</h3><p>إلى عنوانك</p></div>
        </div>
        <div className="benefit-item">
          <ShieldCheck size={25} />
          <div><h3>تسوق بثقة</h3><p>تجربة آمنة</p></div>
        </div>
        <div className="benefit-item">
          <Headset size={25} />
          <div><h3>خدمة العملاء</h3><p>دعم ومساعدة</p></div>
        </div>
      </section>

      <footer>
        <h3>TAVILA | تافيلا</h3>
        <p>كل احتياجاتك في مكان واحد</p>
        <p>© جميع الحقوق محفوظة لـ TAVILA</p>
      </footer>
    </div>
  );
}
