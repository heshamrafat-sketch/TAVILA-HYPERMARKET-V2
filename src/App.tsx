
import {
  ShoppingCart,
  Search,
  Menu,
  User,
  MapPin,
  ArrowLeft,
  Sparkles,
  Truck,
  ShieldCheck,
  Headset
} from 'lucide-react';

const categories = [
  {
    name: 'الخضروات والفاكهة',
    subtitle: 'طازجة كل يوم',
    image: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=700&q=85'
  },
  {
    name: 'اللحوم والدواجن',
    subtitle: 'جودة تختارها',
    image: 'https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?auto=format&fit=crop&w=700&q=85'
  },
  {
    name: 'الأسماك والمأكولات البحرية',
    subtitle: 'اختيارات بحرية طازجة',
    image: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=700&q=85'
  },
  {
    name: 'الألبان والجبن',
    subtitle: 'منتجات يومية',
    image: 'https://images.unsplash.com/photo-1628088062854-d1870b4553da?auto=format&fit=crop&w=700&q=85'
  },
  {
    name: 'البقالة والحبوب',
    subtitle: 'كل أساسيات البيت',
    image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=700&q=85'
  },
  {
    name: 'المشروبات والعصائر',
    subtitle: 'انتعاش في كل وقت',
    image: 'https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=700&q=85'
  },
  {
    name: 'المجمدات',
  subtitle: 'سهولة وسرعة التحضير',
  image: '/1795931586770.jpg'
  },
  {
    name: 'المنظفات والمنزل',
    subtitle: 'نظافة وراحة لبيتك',
    image: 'https://images.unsplash.com/photo-1585421514284-efb74c2b69ba?auto=format&fit=crop&w=700&q=85'
  },
  {
    name: 'العناية الشخصية',
    subtitle: 'اهتمامك يبدأ من هنا',
    image: 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=700&q=85'
  },
  {
    name: 'مستلزمات المطاعم',
    subtitle: 'حلول للأعمال والتجار',
    image: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=700&q=85'
  }
  
  {
    name: 'العناية الشخصية',
    subtitle: 'اهتمامك يبدأ من هنا',
    image: 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=700&q=85'
  },
  {
    name: 'مستلزمات المطاعم',
    subtitle: 'حلول للأعمال والتجار',
    image: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=700&q=85'
  },
  {
    name: 'مستحضرات التجميل والعناية الشخصية',
    subtitle: 'جمالك وعنايتك في مكان واحد',
    image: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=700&q=85'
  },
  {
    name: 'الديكور المنزلي وإكسسوارات الزينة',
    subtitle: 'لمسات أنيقة تضيف جمالًا لبيتك',
    image: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=700&q=85'
  },
  {
    name: 'الأجهزة المنزلية',
    subtitle: 'قريبًا في TAVILA',
    badge: 'قريبًا',
    image: 'https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=700&q=85'
  }, 

];

export default function App() {
  return (
    <div className="app" dir="rtl">

      <header className="header">
        <div className="logo">
          <img
  src="/IMG_٢٠٢٦١١٢٩_٠٧١٧٥٨.png"
  alt="TAVILA"
  className="logo-image"
/>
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
          <button aria-label="حسابي">
            <User />
          </button>
          <button aria-label="سلة المشتريات">
            <ShoppingCart />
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
    <span className="eyebrow">
      <Sparkles size={16} />
      أهلاً بك في TAVILA
    </span>

    <h2>
      كل احتياجاتك
      <br />
      في مكان واحد
    </h2>

    <p>
      من أجود المنتجات إلى باب بيتك...
      <br />
      تسوق أسهل، اختيارات أكثر، وأسعار تناسبك.
      <br />
      وجهتك المثالية للبيت والتجارة والأعمال.
    </p>

    <button className="shop-button">
      ابدأ التسوق الآن
      <ArrowLeft size={18} />
    </button>
  </div>
</section>


      <section className="search-section">
        <h2>ابحث عن كل ما تحتاجه</h2>

        <div className="search-box">
          <Search />
          <input
            type="search"
            placeholder="بتدور على إيه النهارده؟"
            aria-label="البحث عن المنتجات"
          />
          <Menu />
        </div>
      </section>

      <section className="categories">
        <div className="section-heading">
          <div>
            <span className="section-label">اكتشف عالم تافيلا</span>
            <h2>تسوق حسب الأقسام</h2>
          </div>
          <button className="view-all">
            كل الأقسام
            <ArrowLeft size={16} />
          </button>
        </div>

        <div className="category-grid">
          {categories.map((item) => (
            <article className="category-card" key={item.name}>
              <div className="category-image-wrap">
                <img
                  src={item.image}
                  alt={item.name}
                  className="category-image"
                  loading="lazy"
                />
              </div>

              <div className="category-info">
                <h3>{item.name}</h3>
                <p>{item.subtitle}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="benefits">
        <div className="benefit-item">
          <Truck size={25} />
          <div>
            <h3>توصيل سهل</h3>
            <p>إلى عنوانك</p>
          </div>
        </div>

        <div className="benefit-item">
          <ShieldCheck size={25} />
          <div>
            <h3>تسوق بثقة</h3>
            <p>تجربة آمنة</p>
          </div>
        </div>

        <div className="benefit-item">
          <Headset size={25} />
          <div>
            <h3>خدمة العملاء</h3>
            <p>دعم ومساعدة</p>
          </div>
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
