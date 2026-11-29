
import { ShoppingCart, Search, Menu, User, MapPin } from 'lucide-react';

export default function App() {
  return (
    <div className="app" dir="rtl">
      <header className="header">
        <div className="logo">
          <span className="logo-mark">T</span>
          <div>
            <h1>TAVILA</h1>
            <p>تافيلا هايبر ماركت</p>
          </div>
        </div>

        <div className="location">
          <MapPin size={18} />
          <span>حدد عنوان التوصيل</span>
        </div>

        <div className="header-actions">
          <button aria-label="حسابي"><User /></button>
          <button aria-label="السلة"><ShoppingCart /></button>
        </div>
      </header>

      <section className="hero">
        <span className="eyebrow">أهلاً بك في تافيلا</span>
        <h2>كل احتياجاتك<br />في مكان واحد</h2>
        <p>تسوق بسهولة، واكتشف أفضل المنتجات والعروض.</p>
        <button className="shop-button">ابدأ التسوق الآن</button>
      </section>

      <section className="search-section">
        <h2>اكتشف منتجاتنا</h2>
        <div className="search-box">
          <Search />
          <input placeholder="بتدور على إيه النهارده؟" />
          <Menu />
        </div>
      </section>

      <section className="categories">
        <h2>تسوق حسب الأقسام</h2>
        <div className="category-grid">
          {['الخضروات والفاكهة', 'اللحوم والدواجن', 'الأسماك', 'الألبان والجبن', 'البقالة والحبوب', 'المشروبات'].map((item) => (
            <div className="category-card" key={item}>
              <span>🛒</span>
              <h3>{item}</h3>
            </div>
          ))}
        </div>
      </section>

      <footer>© TAVILA - كل احتياجاتك في مكان واحد</footer>
    </div>
  );
}
