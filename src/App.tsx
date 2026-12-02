
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ShoppingCart, User, ArrowLeft, Sparkles, Search,
  Truck, ShieldCheck, Headset, Plus, Minus, Trash2, Tag, X
} from 'lucide-react';
import GlobalProductSearch from './GlobalProductSearch';

import { catalog } from './catalog';
import { products as catalogProducts } from './products';
import CustomerLocation from './CustomerLocation';
import NearbyStores from './components/NearbyStores';
import Checkout from './Checkout';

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
  { name: 'المخبوزات والمعجنات', subtitle: 'طازجة وشهية', image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=700&q=85' },
  { name: 'الحلويات والآيس كريم', subtitle: 'حلاوة كل يوم', image: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=700&q=85' },
  { name: 'المطاعم والوجبات الجاهزة', subtitle: 'وجباتك المفضلة', image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=700&q=85' },
  { name: 'البيتزا والفطائر', subtitle: 'اختيارات ساخنة', image: 'https://images.unsplash.com/photo-1579751626657-72bc17010498?auto=format&fit=crop&w=700&q=85' },
  { name: 'الكافيهات والمشروبات الساخنة', subtitle: 'قهوة ومشروبات', image: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=700&q=85' },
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

/*
 * توحيد أسماء الأقسام الفرعية المختلفة بين catalog.ts و products.ts.
 * لا نغيّر بيانات المنتجات الأصلية، بل نسمح بعرضها تحت الاسم المناسب.
 */
const subcategoryAliases: Record<string, string[]> = {
  'الأرز والمكرونة': ['الأرز', 'المكرونة'],
  'الزيوت والسمن': ['الزيوت', 'الزيوت والسمن'],
  'السكر والمحليات': ['السكر', 'السكر والمحليات'],
  'المصنعات واللحوم الجاهزة': ['المصنعات', 'المصنعات واللحوم الجاهزة'],
  'الأحشاء ومستلزمات الطبخ': ['الأحشاء', 'الأحشاء ومستلزمات الطبخ'],
  'البقوليات والحبوب': ['البقوليات', 'الحبوب', 'البقوليات والحبوب'],
  'التوابل والصلصات': ['التوابل والصلصات', 'الصلصات'],
  'الشاي والقهوة والمشروبات الساخنة': [
    'الشاي والقهوة والمشروبات الساخنة',
    'القهوة'
  ],
  'الأسماك المملحة والمدخنة': ['الأسماك المملحة', 'الأسماك المملحة والمدخنة']
};

const getSubcategoryMatches = (subcategory: string): string[] =>
  subcategoryAliases[subcategory] || [subcategory];

const normalizeText = (value: string): string =>
  value.trim().replace(/\s+/g, ' ').toLocaleLowerCase('ar');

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

// صور تمثيلية تلقائية حسب اسم المنتج وقسمه؛ لا تترك بطاقة المنتج فارغة.
const productImageRules: Array<{ keywords: string[]; image: string }> = [
  { keywords: ['بيض'], image: 'https://images.unsplash.com/photo-1518569656558-1f25e69d93d7?auto=format&fit=crop&w=700&q=85' },
  { keywords: ['لبن','زبادي','جبن','جبنة','قشطة','كريمة','زبدة','سمن'], image: 'https://images.unsplash.com/photo-1628088062854-d1870b4553da?auto=format&fit=crop&w=700&q=85' },
  { keywords: ['لحم','لحوم','بقري','ضاني','كفتة','برجر','سجق','كبد'], image: 'https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?auto=format&fit=crop&w=700&q=85' },
  { keywords: ['دجاج','فراخ','دواجن','أوراك','صدور','بانيه','بط','رومي'], image: 'https://images.unsplash.com/photo-1604503468506-a8da13d82791?auto=format&fit=crop&w=700&q=85' },
  { keywords: ['سمك','أسماك','جمبري','سلمون','بلطي','بوري','رنجة','سردين','كاليماري','حبار','فسيخ','ماكريل'], image: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=700&q=85' },
  { keywords: ['أرز','رز','حبوب','عدس','فول','فاصوليا'], image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=700&q=85' },
  { keywords: ['مكرونة','اسباجيتي','شعرية'], image: 'https://images.unsplash.com/photo-1551462147-ff29053bfc14?auto=format&fit=crop&w=700&q=85' },
  { keywords: ['بطاطس','طماطم','خيار','بصل','جزر','فلفل','خضروات','خضار'], image: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=700&q=85' },
  { keywords: ['فاكهة','فواكه','تفاح','موز','برتقال','عنب','مانجو','فراولة'], image: 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?auto=format&fit=crop&w=700&q=85' },
  { keywords: ['عصير','مشروبات','مياه'], image: 'https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=700&q=85' },
  { keywords: ['خبز','عيش','مخبوزات','معجنات','كرواسون','توست','دقيق'], image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=700&q=85' },
  { keywords: ['حلويات','شوكولاتة','بسكويت','كيك','آيس كريم'], image: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=700&q=85' },
  { keywords: ['قهوة','بن','شاي','نسكافيه'], image: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=700&q=85' },
  { keywords: ['منظف','منظفات','مطهر','مسحوق','صابون','مناديل'], image: 'https://images.unsplash.com/photo-1585421514284-efb74c2b69ba?auto=format&fit=crop&w=700&q=85' },
  { keywords: ['شامبو','عناية','كريم','غسول','مكياج','عطر'], image: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=700&q=85' },
  { keywords: ['قطط','كلاب','حيوانات'], image: 'https://images.unsplash.com/photo-1450778869180-41d0601e046e?auto=format&fit=crop&w=700&q=85' },
  { keywords: ['قلم','كراسة','كشكول','ورق','دفتر','كتاب'], image: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=700&q=85' },
  { keywords: ['ملابس','قميص','تيشيرت','بنطلون','حذاء','شنطة'], image: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=700&q=85' },
  { keywords: ['هدية','هدايا','إكسسوارات','ساعة','نظارة'], image: 'https://images.unsplash.com/photo-1513201099705-a9746e1e201f?auto=format&fit=crop&w=700&q=85' },
  { keywords: ['لعبة','ألعاب','دمية','عرائس'], image: 'https://images.unsplash.com/photo-1558060370-d644479cb6f7?auto=format&fit=crop&w=700&q=85' },
  { keywords: ['مطبخ','حلل','طاسات','أطباق','أكواب'], image: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=700&q=85' },
  { keywords: ['أثاث','كنب','كراسي','مفروشات','ستائر','سجاد','ديكور'], image: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=700&q=85' },
  { keywords: ['موبايل','هاتف','شاحن','كابل','سماعة','إلكترونيات'], image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=700&q=85' },
  { keywords: ['مفك','شاكوش','شنيور','عدة','أدوات صيانة'], image: 'https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=700&q=85' },
  { keywords: ['سيارة','سيارات','زيت محرك','إطارات'], image: 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=700&q=85' },
  { keywords: ['ورد','زهور','نبات'], image: 'https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=700&q=85' }
];
const categoryImageFallback = (category: string): string => {
  const c = category || '';
  if (/سمك|بحر/.test(c)) return 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=700&q=85';
  if (/لحوم|دواجن/.test(c)) return 'https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?auto=format&fit=crop&w=700&q=85';
  if (/ألبان|جبن/.test(c)) return 'https://images.unsplash.com/photo-1628088062854-d1870b4553da?auto=format&fit=crop&w=700&q=85';
  if (/فاكهة/.test(c)) return 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?auto=format&fit=crop&w=700&q=85';
  if (/خضار/.test(c)) return 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=700&q=85';
  if (/مخبوزات/.test(c)) return 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=700&q=85';
  if (/مشروبات|عصائر/.test(c)) return 'https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=700&q=85';
  return 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=700&q=85';
};
const resolveProductImage = (item: StoreProduct): string => {
  if (item.image) return item.image;
  const text = `${item.name} ${item.subcategory} ${item.category}`;
  const match = productImageRules.find(rule => rule.keywords.some(word => text.includes(word)));
  return match?.image || categoryImageFallback(item.category);
};
const products: StoreProduct[] = [
  ...detailedProducts,
  ...additionalCatalogProducts
].map(item => ({ ...item, image: resolveProductImage(item) }));

const money = (value: number | null): string =>
  value === null
    ? 'السعر غير محدد'
    : `${value.toLocaleString('ar-EG')} جنيه`;

/*
 * تحديد الغذاء والمشروبات من اسم القسم نفسه، وليس من كلمات عامة
 * مثل "مياه" أو "طعام" حتى لا تصنّف مياه السيارات أو طعام الحيوانات خطأً.
 */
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

const isFoodOrDrink = (item: StoreProduct): boolean =>
  foodCategories.has(item.category);

/*
 * الأغذية والمشروبات متاحة حتى لو لم يُحدد سعرها بعد.
 * نحتفظ بحالة "غير متاح" الصريحة فقط.
 * المنتجات غير الغذائية لا تدخل السلة قبل تفعيلها وتحديد سعرها.
 */
const canAddToCart = (item: StoreProduct): boolean => {
  if (item.availability === 'out_of_stock') return false;

  if (isFoodOrDrink(item)) return true;

  return item.availability === 'available' && item.price !== null;
};

const ProductPrice = ({ item }: { item: StoreProduct }) => {
  if (isFoodOrDrink(item)) {
    return (
      <strong style={{ color: '#14532d', display: 'block', marginTop: 8 }}>
        {item.price === null
          ? 'السعر يحدد عند الطلب'
          : money(item.price)}
      </strong>
    );
  }

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: 8,
      marginTop: 8,
      flexWrap: 'wrap'
    }}>
      {item.price !== null && (
        <span style={{
          color: '#888',
          textDecoration: 'line-through',
          textDecorationThickness: '2px'
        }}>
          {money(item.price)}
        </span>
      )}
      <strong style={{ color: '#f97316' }}>قريبًا</strong>
    </div>
  );
};

export default function App() {
  const [search, setSearch] = useState('');
const [showSearchIcon, setShowSearchIcon] = useState(false);
const [showFloatingSearch, setShowFloatingSearch] = useState(false);

useEffect(() => {
  const handleScroll = () => {
    const scrolled = window.scrollY > 120;
    setShowSearchIcon(scrolled);
    if (!scrolled) setShowFloatingSearch(false);
  };

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  return () => window.removeEventListener('scroll', handleScroll);
}, []);
  const [language, setLanguage] = useState<'ar' | 'en'>(() => {
  try {
    return localStorage.getItem('tavila-language') === 'en' ? 'en' : 'ar';
  } catch {
    return 'ar';
  }
});

useEffect(() => {
  try {
    localStorage.setItem('tavila-language', language);
  } catch {
    // تجاهل تعذر الحفظ
  }

  document.documentElement.lang = language;
  document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
}, [language]);
  const [cart, setCart] = useState<Record<string, number>>(() => {
  try {
    return JSON.parse(localStorage.getItem('tavila-cart') || '{}');
  } catch {
    return {};
  }
});
  const [selectedProduct, setSelectedProduct] = useState<StoreProduct | null>(null);
  const [showCart, setShowCart] = useState(false);
const cartSectionRef = useRef<HTMLElement | null>(null);   
  const productScrollPosition = useRef<number | null>(null);

  const openProductDetails = (product: StoreProduct) => {
    productScrollPosition.current = window.scrollY;
    setSelectedProduct(product);
  };

  const closeProductDetails = () => {
    setSelectedProduct(null);

    if (productScrollPosition.current !== null) {
      const previousScroll = productScrollPosition.current;
      productScrollPosition.current = null;
      window.scrollTo(0, previousScroll);
    }
  };
  const [currentPath, setCurrentPath] = useState(
  window.location.pathname
);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedSubcategory, setSelectedSubcategory] = useState<string | null>(null);
  const navigationHistory = useRef<Array<{
    selectedCategory: string | null;
    selectedSubcategory: string | null;
    search: string;
    scrollY: number;
  }>>([]);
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
  }, [selectedCategory, selectedCatalogCategory]);

  const filteredCategories = useMemo(
    () => categories.filter(item =>
      `${item.name} ${item.subtitle}`
        .toLocaleLowerCase('ar')
        .includes(search.trim().toLocaleLowerCase('ar'))
    ),
    [search]
  );

  const filteredProducts = useMemo(
    () => products.filter(item => {
      const hasGlobalSearch = normalizeText(search).length > 0;

      const matchesCategory =
        hasGlobalSearch ||
        !selectedCategory ||
        item.category === selectedCategory;

      const matchingSubcategories = selectedSubcategory
        ? getSubcategoryMatches(selectedSubcategory)
        : [];

      const matchesSubcategory =
        hasGlobalSearch ||
        !selectedSubcategory ||
        matchingSubcategories.includes(item.subcategory);

      const searchableText = [
        item.name,
        item.brand,
        item.variant,
        item.packSize,
        item.category,
        item.subcategory,
        item.description
      ].join(' ');

      const matchesSearch = normalizeText(searchableText)
        .includes(normalizeText(search));

      return matchesCategory && matchesSubcategory && matchesSearch;
    }),
    [search, selectedCategory, selectedSubcategory]
  );

  const cartItems = products.filter(item => (cart[item.id] || 0) > 0);

  const cartCount = Object.values(cart).reduce(
    (sum, count) => sum + count,
    0
  );

  const knownTotal = cartItems.reduce(
    (sum, item) => sum + (item.price ?? 0) * cart[item.id],
    0
  );

  const pendingPriceItems = cartItems.filter(item => item.price === null);

  const pendingPriceCount = pendingPriceItems.reduce(
    (sum, item) => sum + cart[item.id],
    0
  );
  const saveNavigationState = () => {
    navigationHistory.current.push({
      selectedCategory,
      selectedSubcategory,
      search,
      scrollY: window.scrollY
    });
  };
    const openCategory = (categoryName: string) => {
    saveNavigationState();
    setSelectedCategory(categoryName);
    setSelectedSubcategory(null);
  };
  const closeCategory = () => {
    setSelectedCategory(null);
    setSelectedSubcategory(null);
  };

      const showAllCategoryProducts = () => {
    setSelectedSubcategory(null);
  };

    const selectSubcategory = (subcategory: string) => {
    saveNavigationState();
    setSelectedSubcategory(subcategory);
  };
  const goBack = () => {
    const previousState = navigationHistory.current.pop();

    if (!previousState) return;

    setSelectedCategory(previousState.selectedCategory);
    setSelectedSubcategory(previousState.selectedSubcategory);
    setSearch(previousState.search);

    window.scrollTo(0, previousState.scrollY);
  };
    const goHome = () => {
    navigationHistory.current = [];
    setSelectedCategory(null);
    setSelectedSubcategory(null);
    setSelectedProduct(null);
    setSearch('');
    setShowCart(false);
    window.scrollTo(0, 0);
  };

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname);
    };
    window.addEventListener('popstate', handlePopState);

    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  useEffect(() => {
    localStorage.setItem('tavila-cart', JSON.stringify(cart));
  }, [cart]);
useEffect(() => {
  if (showCart) {
    cartSectionRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    });
  }
}, [showCart]);
  const addToCart = (id: string) => {
    const item = products.find(product => product.id === id);

    if (!item || !canAddToCart(item)) return;

    setCart(old => ({
      ...old,
      [id]: (old[id] || 0) + 1
    }));
      

    setShowCart(true);
  };

  const changeQuantity = (id: string, amount: number) => {
    setCart(old => {
      const next = { ...old };
      const value = (next[id] || 0) + amount;

      if (value <= 0) delete next[id];
      else next[id] = value;

      return next;
    });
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
    window.scrollTo(0, 0);
  };

  const goToHomePage = () => {
    if (window.location.pathname !== '/') {
      window.history.pushState({}, '', '/');
    }
    setCurrentPath('/');
    setSelectedCategory(null);
    setSelectedSubcategory(null);
    setSearch('');
    window.scrollTo(0, 0);
  };

  if (currentPath === '/checkout') {
    return (
      <div
  className="app"
  dir={language === 'ar' ? 'rtl' : 'ltr'}
  lang={language}
>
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
          onSubmitOrder={() => {
            window.alert(
              'تم التحقق من البيانات محليًا، لكن لم يتم إرسال طلب فعلي حتى الآن.'
            );
          }}
        />
      </div>
    );
  }

  return (
    <div
  className={`app ${selectedCategory ? 'category-open' : ''}`}
  dir={language === 'ar' ? 'rtl' : 'ltr'}
  lang={language}
>
      <header className="header">
        <div className="logo">
          <img
            src="/IMG_٢٠٢٦١١٢٩_٠٧١٧٥٨.png"
            alt="TAVILA"
            className="logo-image"
          />
          <div>
            <h1>TAVILA</h1>
          <p>{language === 'ar' ? 'تافيلا - كل احتياجاتك في مكان واحد' : 'TAVILA - Everything you need in one place'}</p>
          </div>
        </div>
<CustomerLocation />
        
<button
  type="button"
  onClick={() => setLanguage(language === 'ar' ? 'en' : 'ar')}
  aria-label={language === 'ar' ? 'Switch to English' : 'التبديل إلى العربية'}
  style={{
    padding: '5px 7px',
    minWidth: 34,
    height: 28,
    border: '1px solid #ddd',
    borderRadius: 7,
    background: '#fff',
    cursor: 'pointer',
    fontSize: 11,
    lineHeight: 1,
    fontWeight: 'bold',
    flexShrink: 0
  }}
>
<button
  type="button"
  aria-label={`سلة المشتريات - ${cartCount} منتجات`}
  onClick={() => setShowCart(!showCart)}
  style={{
    position: 'fixed',
    top: 20,
    left: 12,
    zIndex: 10000,
    width: 48,
    height: 48,
    display: 'grid',
    placeItems: 'center',
    border: 'none',
    borderRadius: 14,
    background: '#fff7ed',
    color: '#c2410c',
    boxShadow: '0 4px 12px #0003',
    cursor: 'pointer'
  }}
>
  <ShoppingCart size={25} />
  {cartCount > 0 && (
    <span style={{
      position: 'absolute',
      top: -5,
      right: -5,
      minWidth: 19,
      height: 19,
      padding: '0 4px',
      borderRadius: 20,
      background: '#f97316',
      color: '#fff',
      fontSize: 11,
      fontWeight: 'bold',
      display: 'grid',
      placeItems: 'center'
    }}>
      {cartCount}
    </span>
  )}
</button>

    
<button
  aria-label="حسابي والتسجيل"
  title="حسابي والتسجيل"
  style={{
    position: 'fixed',

      <header className="header">
        <div className="logo">
          <img
            src="/IMG_٢٠٢٦١١٢٩_٠٧١٧٥٨.png"
            alt="TAVILA"
            className="logo-image"
          />
          <div>
            <h1>TAVILA</h1>
            <p>
              {language === 'ar'
                ? 'تافيلا - كل احتياجاتك في مكان واحد'
                : 'TAVILA - Everything you need in one place'}
            </p>
          </div>
        </div>

        <CustomerLocation />

        {/* Language toggle */}
        <button
          type="button"
          onClick={() => setLanguage(language === 'ar' ? 'en' : 'ar')}
          aria-label={
            language === 'ar'
              ? 'Switch to English'
              : 'التبديل إلى العربية'
          }
          style={{
            padding: '5px 7px',
            minWidth: 38,
            height: 32,
            border: '1px solid #ddd',
            borderRadius: 7,
            background: '#fff',
            color: '#0F5132',
            cursor: 'pointer',
            fontSize: 12,
            fontWeight: 'bold',
            flexShrink: 0
          }}
        >
          {language === 'ar' ? 'EN' : 'ع'}
        </button>

        {/* Shopping cart */}
        <button
          type="button"
          aria-label={`سلة المشتريات - ${cartCount} منتجات`}
          onClick={() => setShowCart(!showCart)}
          style={{
            position: 'fixed',
            top: 20,
            left: 12,
            zIndex: 10000,
            width: 48,
            height: 48,
            display: 'grid',
            placeItems: 'center',
            border: '1px solid #eee',
            borderRadius: 14,
            background: '#fff',
            color: '#c2410c',
            boxShadow: '0 4px 12px #0003',
            cursor: 'pointer'
          }}
          
      <header className="header">
        <div className="logo">
          <img
            src="/IMG_٢٠٢٦١١٢٩_٠٧١٧٥٨.png"
            alt="TAVILA"
            className="logo-image"
          />
          <div>
            <h1>TAVILA</h1>
            <p>
              {language === 'ar'
                ? 'تافيلا - كل احتياجاتك في مكان واحد'
                : 'TAVILA - Everything you need in one place'}
            </p>
          </div>
        </div>

        <CustomerLocation />

        {/* Language toggle */}
        <button
          type="button"
          onClick={() => setLanguage(language === 'ar' ? 'en' : 'ar')}
          aria-label={
            language === 'ar'
              ? 'Switch to English'
              : 'التبديل إلى العربية'
          }
          style={{
            padding: '5px 7px',
            minWidth: 38,
            height: 32,
            border: '1px solid #ddd',
            borderRadius: 7,
            background: '#fff',
            color: '#0F5132',
            cursor: 'pointer',
            fontSize: 12,
            fontWeight: 'bold',
            flexShrink: 0
          }}
        >
          {language === 'ar' ? 'EN' : 'ع'}
        </button>

        {/* Shopping cart */}
        <button
          type="button"
          aria-label={`سلة المشتريات - ${cartCount} منتجات`}
          onClick={() => setShowCart(!showCart)}
          style={{
            position: 'fixed',
            top: 20,
            left: 12,
            zIndex: 10000,
            width: 48,
            height: 48,
            display: 'grid',
            placeItems: 'center',
            border: '1px solid #eee',
            borderRadius: 14,
            background: '#fff',
            color: '#c2410c',
            boxShadow: '0 4px 12px #0003',
            cursor: 'pointer'
          }}
        >
          <ShoppingCart size={25} />

          {cartCount > 0 && (
            <span
              style={{
                position: 'absolute',
                top: -5,
                right: -5,
                minWidth: 19,
                height: 19,
                padding: '0 4px',
                borderRadius: 20,
                background: '#f97316',
                color: '#fff',
                fontSize: 11,
                fontWeight: 'bold',
                display: 'grid',
                placeItems: 'center'
              }}
            >
              {cartCount}
            </span>
          )}
        </button>

        {/* Account icon */}
        <button

      <header className="header">
        <div className="logo">
          <img
            src="/IMG_٢٠٢٦١١٢٩_٠٧١٧٥٨.png"
            alt="TAVILA"
            className="logo-image"
          />
          <div>
            <h1>TAVILA</h1>
            <p>
              {language === 'ar'
                ? 'تافيلا - كل احتياجاتك في مكان واحد'
                : 'TAVILA - Everything you need in one place'}
            </p>
          </div>
        </div>

        <CustomerLocation />

        <button
          type="button"
          onClick={() => setLanguage(language === 'ar' ? 'en' : 'ar')}
          aria-label={language === 'ar' ? 'Switch to English' : 'التبديل إلى العربية'}
          style={{
            padding: '5px 7px',
            minWidth: 38,
            height: 32,
            border: '1px solid #ddd',
            borderRadius: 7,
            background: '#fff',
            color: '#0F5132',
            cursor: 'pointer',
            fontSize: 12,
            fontWeight: 'bold',
            flexShrink: 0
          }}
        >
          {language === 'ar' ? 'EN' : 'ع'}
        </button>

        <button
          type="button"
          aria-label={`سلة المشتريات - ${cartCount} منتجات`}
          onClick={() => setShowCart(!showCart)}
          style={{
            position: 'fixed',
            top: 20,
            left: 12,
            zIndex: 10000,
            width: 48,
            height: 48,
            display: 'grid',
            placeItems: 'center',
            border: '1px solid #eee',
            borderRadius: 14,
            background: '#fff',
            color: '#c2410c',
            boxShadow: '0 4px 12px #0003',
            cursor: 'pointer'
          }}
        >
          <ShoppingCart size={25} />
          {cartCount > 0 && (
            <span
              style={{
                position: 'absolute',
                top: -5,
                right: -5,
                minWidth: 19,
                height: 19,
                padding: '0 4px',
                borderRadius: 20,
                background: '#f97316',
                color: '#fff',
                fontSize: 11,
                fontWeight: 'bold',
                display: 'grid',
                placeItems: 'center'
              }}
            >
              {cartCount}
            </span>
          )}
        </button>

        <button
          type="button"
          aria-label="حسابي والتسجيل"
          title="حسابي والتسجيل"
          style={{
            position: 'fixed',
            top: 76,
            left: 12,
            zIndex: 10000,
            width: 48,
            height: 48,
            display: 'grid',
            placeItems: 'center',
            border: '1px solid #eee',
            borderRadius: 14,
            background: '#fff',
            color: '#c2410c',
            boxShadow: '0 4px 12px #0003',
            cursor: 'pointer'
          }}
        >
          <User size={23} />
        </button>
      </header>


      {showSearchIcon && (
  <button
    type="button"
    aria-label="فتح البحث عن المنتجات"
    aria-expanded={showFloatingSearch}
    onClick={() => setShowFloatingSearch(value => !value)}
    style={{
      position: 'fixed',
      top: 88,
      right: 12,
      zIndex: 10030,
      width: 46,
      height: 46,
      display: 'grid',
      placeItems: 'center',
      border: 'none',
      borderRadius: 14,
      background: '#fff7ed',
      color: '#c2410c',
      boxShadow: '0 4px 12px #0003',
      cursor: 'pointer'
    }}
  >
    <Search size={23} />
  </button>
)}

{showFloatingSearch && showSearchIcon && (
  <div style={{
    position: 'fixed',
    top: 142,
    right: 12,
    width: 'calc(100% - 24px)',
    maxWidth: 320,
    zIndex: 10030
  }}>
    <GlobalProductSearch
      products={products}
      value={search}
      onChange={setSearch}
      compact
      onSelect={product => {
        const fullProduct = products.find(item => item.id === product.id);
        if (fullProduct) {
          openProductDetails(fullProduct);
          setShowFloatingSearch(false);
        }
      }}
      placeholder="ابحث عن منتج..."
    />
  </div>
)}

      <section className="hero" style={{ display: currentPath === '/products' ? 'none' : undefined }}>

        <div className="hero-banner">
          <img
            src="/file_000000007f1c81f49c9c06c7c3d3cf9b.png"
            alt="TAVILA Hypermarket"
            className="hero-banner-image"
          />
        </div>

        <div className="hero-content">
          <span className="eyebrow">
        <Sparkles size={16} /> {language === 'ar' ? 'أهلاً بك في TAVILA' : 'Welcome to TAVILA'}
          </span>
       <h2>{language === 'ar' ? <>كل احتياجاتك<br />في مكان واحد</> : <>Everything You Need<br />In One Place</>}</h2>
          <p>
  {language === 'ar'
    ? 'من أجود المنتجات إلى باب بيتك. تسوق أسهل واختيارات أكثر وأسعار تناسبك.'
    : 'Quality products delivered to your door. Enjoy easier shopping, more choices and great prices.'}
</p>
          <button className="shop-button" onClick={goToProducts}>
        {language === 'ar' ? 'ابدأ التسوق الآن' : 'Start Shopping'} <ArrowLeft size={18} />
          </button>
        </div>
      </section>
{currentPath !== '/products' && !selectedCategory && (
  <NearbyStores language={language} />
)}
            <section className="search-section" style={{ display: currentPath === '/products' ? 'none' : undefined }}>
    <h2>{language === 'ar' ? 'ابحث عن أي منتج في تافيلا' : 'Search for any product at TAVILA'}</h2>

        <GlobalProductSearch
          products={products}
          value={search}
          onChange={setSearch}
          onSelect={product => {
            const fullProduct = products.find(
              item => item.id === product.id
            );
            if (fullProduct) openProductDetails(fullProduct);
         }}
      placeholder={language === 'ar' ? 'اكتب اسم المنتج أو العلامة التجارية...' : 'Enter product name or brand...'}
        />
      </section>

      <section className="categories" id="categories" style={{ display: currentPath === '/products' ? 'none' : undefined }}>
        <div className="section-heading">
          <div>
          <span className="section-label">
  {language === 'ar' ? 'اكتشف عالم تافيلا' : 'Discover TAVILA'}
</span>
      <h2>{language === 'ar' ? 'كل الأقسام الرئيسية' : 'All Main Categories'}</h2>
         <p>
  {language === 'ar'
    ? 'تسوق احتياجاتك اليومية والتجارية من مكان واحد'
    : 'Shop for all your daily and business needs in one place'}
</p>
</div>

<button
  className="view-all"
  onClick={() => {
    setSearch('');
    closeCategory();
  }}
>
  {language === 'ar' ? 'كل الأقسام' : 'All Categories'} <ArrowLeft size={16} />
</button>
        </div>

        <div
          className="category-grid"
          style={{
            display: 'grid',
            gridTemplateRows: 'repeat(3, 1fr)',
            gridAutoFlow: 'column',
            gridAutoColumns: '118px',
            gap: 10,
            overflowX: 'auto',
            overflowY: 'hidden',
            padding: '4px 2px 12px',
            scrollSnapType: 'x mandatory',
            WebkitOverflowScrolling: 'touch',
            direction: 'ltr'
          }}
        >
          {filteredCategories.map(item => (
            <article
              className="category-card"
              key={item.name}
              role="button"
              tabIndex={0}
              aria-label={`افتح قسم ${item.name}`}
              onClick={() => openCategory(item.name)}
              onKeyDown={event => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  openCategory(item.name);
                }
              }}
              dir="rtl"
              style={{ cursor: 'pointer', width: 118, minWidth: 118, height: 142, padding: 8, boxSizing: 'border-box', overflow: 'hidden', scrollSnapAlign: 'start', borderRadius: 14 }}
            >
              <div
                className="category-image-wrap"
                style={{ position: 'relative', height: 76, minHeight: 76, borderRadius: 10, overflow: 'hidden' }}
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="category-image"
                  loading="lazy"
                  style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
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

              <div className="category-info" style={{ padding: '6px 2px 0', textAlign: 'center' }}>
                <h3>{item.name}</h3>
                <p>{item.subtitle}</p>
              </div>
            </article>
          ))}

          {filteredCategories.length === 0 && (
            <p>لا توجد أقسام مطابقة للبحث.</p>
          )}
        </div>
      </section>

      {selectedCategory && currentPath !== '/products' && (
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
            <span className="section-label">
  {language === 'ar' ? 'تصفح المنتجات' : 'Browse Products'}
</span>
              <h2>{selectedCategory}</h2>
        <p>{language === 'ar' ? 'اختر القسم الفرعي لعرض منتجاته' : 'Choose a subcategory to view products'}</p> 
            </div>

            <div style={{ display: 'flex', gap: 8 }}>
              <button className="view-all" onClick={goBack}>
                {language === 'ar' ? 'رجوع' : 'Back'}
              </button>

              <button className="view-all" onClick={goHome}>
            {language === 'ar' ? 'الرئيسية' : 'Home'}
              </button>
            </div>
          </div>
          <div style={{ margin: '18px 0' }}>
            <h3 style={{
              fontSize: 14,
              marginBottom: 10,
              color: '#14532d'
            }}>
          {language === 'ar' ? 'البحث عن منتج في جميع أقسام تافيلا' : 'Search all TAVILA categories'}
            </h3>

            <GlobalProductSearch
              products={products}
              value={search}
              onChange={setSearch}
              onSelect={product => {
                const fullProduct = products.find(
                  item => item.id === product.id
                );
                if (fullProduct) openProductDetails(fullProduct);
              }}
        placeholder={language === 'ar' ? 'ابحث هنا في كل منتجات التطبيق...' : 'Search all products...'}
            />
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
              هذا القسم قيد التجهيز، وقد لا تتوفر به منتجات للبيع حاليًا.
            </p>
          )}

          <div style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 9,
            margin: '18px 0'
          }}>
            <button
              onClick={showAllCategoryProducts}
              style={{
                border: '1px solid #14532d',
                background: selectedSubcategory ? '#fff' : '#14532d',
                color: selectedSubcategory ? '#14532d' : '#fff',
                borderRadius: 22,
                padding: '10px 17px',
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
          {language === 'ar' ? 'كل منتجات القسم' : 'All Category Products'}
            </button>

            {availableSubcategories.map(subcategory => (
              <button
                key={subcategory}
                onClick={() => selectSubcategory(subcategory)}
                aria-pressed={selectedSubcategory === subcategory}
                style={{
                  border: '1px solid #14532d',
                  background: selectedSubcategory === subcategory
                    ? '#14532d'
                    : '#fff',
                  color: selectedSubcategory === subcategory
                    ? '#fff'
                    : '#14532d',
                  borderRadius: 22,
                  padding: '10px 17px',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                {subcategory}
              </button>
            ))}
          </div>

          {availableSubcategories.length === 0 && (
            <p style={{
              background: '#fffaf6',
              border: '1px solid #f1e5dc',
              borderRadius: 10,
              padding: 14,
              color: '#777',
              lineHeight: 1.8
            }}>
              {selectedCatalogCategory
                ? 'تم تجهيز بيانات هذا القسم في الكتالوج، لكن لا توجد منتجات مسجلة به حاليًا.'
                : 'لا توجد بيانات لهذا القسم في الكتالوج حتى الآن.'}
            </p>
          )}

          {selectedSubcategory && (
            <p style={{
              color: '#14532d',
              fontWeight: 700,
              marginTop: 12
            }}>
              القسم الفرعي المختار: {selectedSubcategory}
            </p>
          )}
        </section>
      )}

      <section
        id="offers"
        style={{
          display: currentPath === '/products' ? 'none' : undefined,
          margin: '45px 6%',
          padding: 25,
          background: '#fff0e5',
          borderRadius: 20
        }}
      >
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

      <section id="products" style={{ margin: '45px 6%', minHeight: '70vh' }}>
        {currentPath === '/products' && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', marginBottom: 22 }}>
            <div>
              <span className="section-label">TAVILA HYPERMARKET</span>
              <h2 style={{ color: '#14532d', margin: '8px 0' }}>{language === 'ar' ? 'كل المنتجات' : 'All Products'}</h2>
              <p style={{ color: '#777' }}>{language === 'ar' ? 'تصفح جميع منتجات تافيلا في صفحة واحدة' : 'Browse all TAVILA products in one place'}</p>
            </div>
            <button className="view-all" onClick={goToHomePage}>
              {language === 'ar' ? 'العودة للرئيسية' : 'Back to Home'} <ArrowLeft size={16} />
            </button>
          </div>
        )}
        <div className="section-heading">
          <div>
            <span className="section-label">اختيارات تافيلا</span>
            <h2>
              {currentPath === '/products'
                ? (language === 'ar' ? 'جميع المنتجات' : 'All Products')
                : selectedSubcategory
                  ? selectedSubcategory
                  : selectedCategory
                    ? `منتجات ${selectedCategory}`
                    : 'منتجات مختارة لك'}
            </h2>
            <p>{filteredProducts.length.toLocaleString('ar-EG')} منتج</p>
          </div>

          {(selectedCategory || selectedSubcategory) && (
            <button className="view-all" onClick={closeCategory}>
              عرض الكل <X size={16} />
            </button>
          )}
        </div>

        
<div className="product-grid">

          {filteredProducts.map(item => {
            const canAdd = canAddToCart(item);

            return (
              <article
  key={item.id}
  className="product-card"
>
                <img
                  src={item.image || categoryImageFallback(item.category)}
                  alt={item.name}
                  loading="lazy"
                  onError={event => {
                    event.currentTarget.onerror = null;
                    event.currentTarget.src = categoryImageFallback(item.category);
                  }}
                  style={{
                    width: '100%',
                    height: 135,
                    objectFit: 'contain',
                    background: '#fff',
                    display: 'block',
                    padding: 8
                  }}
                />

                <div style={{ padding: 9 }}>
                  <h3 style={{ fontSize: 12, marginBottom: 7 }}>
                    {item.name}
                  </h3>

                  <p style={{ color: '#777', fontSize: 10 }}>
                    {item.description}
                  </p>

                  <p style={{ color: '#666', fontSize: 10 }}>
                    {item.brand} • {item.packSize}
                  </p>

                  <ProductPrice item={item} />

                  <button
                    onClick={() => openProductDetails(item)}
                    style={{
                      width: '100%',
                      marginTop: 10,
                      padding: 9,
                      borderRadius: 9,
                      background: '#14532d',
                      color: 'white',
                      fontWeight: 700
                    }}
                  >
                    تفاصيل المنتج
                  </button>

                  <button
                    disabled={!canAdd}
                    onClick={() => addToCart(item.id)}
                    style={{
                      width: '100%',
                      marginTop: 8,
                      padding: 10,
                      borderRadius: 9,
                      background: canAdd ? '#f97316' : '#aaa',
                      color: 'white',
                      fontWeight: 700,
                      cursor: canAdd ? 'pointer' : 'not-allowed'
                    }}
                  >
                    <Plus size={15} style={{ verticalAlign: 'middle' }} />{' '}
                    {canAdd
                      ? 'أضف للسلة'
                      : item.availability === 'out_of_stock'
                        ? 'غير متاح حاليًا'
                        : 'قريبًا'}
                  </button>
                </div>
              </article>
            );
          })}

          {filteredProducts.length === 0 && (
            <p style={{
              color: '#777',
              gridColumn: '1 / -1',
              lineHeight: 1.8
            }}>
              لا توجد منتجات مطابقة للاختيار أو البحث الحالي.
            </p>
          )}
        </div>
      </section>

      {selectedProduct && (
        <div
          role="dialog"
          aria-modal="true"
        aria-label={language === 'ar' ? 'تفاصيل المنتج' : 'Product Details'}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1000,
            background: '#0008',
            display: 'grid',
            placeItems: 'center',
            padding: 18
          }}
        >
          <div style={{
            width: '100%',
            maxWidth: 430,
            maxHeight: '90vh',
            overflowY: 'auto',
            background: '#fff',
            borderRadius: 18,
            padding: 20
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 14
            }}>
              <h2 style={{ color: '#14532d', fontSize: 20 }}>
                {language === 'ar' ? 'تفاصيل المنتج' : 'Product Details'}
              </h2>
              <button
                onClick={closeProductDetails}
            aria-label={language === 'ar' ? 'إغلاق التفاصيل' : 'Close details'}
              >
                <X />
              </button>
            </div>

            {selectedProduct.image ? (
              <img
                src={selectedProduct.image}
                alt={selectedProduct.name}
                style={{
                  width: '100%',
                  height: 190,
                  objectFit: 'contain',
                  background: '#fafafa',
                  borderRadius: 12
                }}
              />
            ) : (
              <div style={{
                height: 150,
                display: 'grid',
                placeItems: 'center',
                background: '#f7f7f7',
                borderRadius: 12,
                color: '#777'
              }}>
                الصورة الحقيقية قيد الإضافة
              </div>
            )}

            <h3 style={{ marginTop: 14 }}>
              {selectedProduct.name}
            </h3>

            <p style={{ color: '#666', marginTop: 8 }}>
          {language === 'ar' ? 'القسم: ' : 'Category: '}{selectedProduct.category}
            </p>

            <p style={{ color: '#666', marginTop: 6 }}>
          {language === 'ar' ? 'القسم الفرعي: ' : 'Subcategory: '}{selectedProduct.subcategory || (language === 'ar' ? 'غير محدد' : 'Not specified')}
            </p>

            <p style={{ color: '#666', marginTop: 6 }}>
          {language === 'ar' ? 'العلامة التجارية: ' : 'Brand: '}{selectedProduct.brand || (language === 'ar' ? 'غير محددة' : 'Not specified')}
            </p>

            <p style={{ color: '#666', marginTop: 6 }}>
          {language === 'ar' ? 'النوع / المواصفة: ' : 'Type / Specification: '}{selectedProduct.variant || (language === 'ar' ? 'غير محدد' : 'Not specified')}
            </p>

            <p style={{ color: '#666', marginTop: 6 }}>
           {language === 'ar' ? 'العبوة / الوزن: ' : 'Pack / Weight: '}{selectedProduct.packSize || (language === 'ar' ? 'غير محدد' : 'Not specified')}
            </p>

            <div style={{ marginTop: 12 }}>
              <span style={{ color: '#14532d', fontWeight: 800 }}>
              {language === 'ar' ? 'سعر العميل:' : 'Customer Price:'}
              </span>
              <ProductPrice item={selectedProduct} />
            </div>

            <p style={{ color: '#777', fontSize: 12, marginTop: 8 }}>
              {selectedProduct.availability === 'out_of_stock'
  ? (language === 'ar' ? 'غير متاح حاليًا' : 'Currently unavailable')
  : isFoodOrDrink(selectedProduct)
    ? selectedProduct.price === null
      ? (language === 'ar' ? 'متاح - السعر يحدد عند الطلب' : 'Available - Price on request')
      : (language === 'ar' ? 'متاح' : 'Available')
    : selectedProduct.availability === 'available'
      ? (language === 'ar' ? 'متاح' : 'Available')
      : (language === 'ar' ? 'قريبًا' : 'Coming Soon')}
            </p>

            <button
              disabled={!canAddToCart(selectedProduct)}
              onClick={() => {
                addToCart(selectedProduct.id);
                closeProductDetails();
              }}
              style={{
                width: '100%',
                marginTop: 16,
                padding: 12,
                borderRadius: 10,
                background: canAddToCart(selectedProduct)
                  ? '#f97316'
                  : '#aaa',
                color: '#fff',
                fontWeight: 800,
                cursor: canAddToCart(selectedProduct)
                  ? 'pointer'
                  : 'not-allowed'
              }}
            >
              {canAddToCart(selectedProduct)
      
  ? (language === 'ar' ? 'أضف للسلة' : 'Add to Cart')
  : (language === 'ar' ? 'غير متاح حاليًا' : 'Currently unavailable')}
              
            </button>
          </div>
        </div>
      )}

      {showCart && (
        <section
  ref={cartSectionRef}
  id="cart"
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
            <h2>سلة مشترياتك</h2>
            <button
              className="view-all"
              onClick={() => setShowCart(false)}
            >
              إغلاق
            </button>
          </div>

          {cartItems.length === 0 ? (
            <p>
              السلة فارغة حاليًا. أضف بعض المنتجات لتبدأ التسوق.
            </p>
          ) : (
            <>
              {cartItems.map(item => (
                <div
                  key={item.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 10,
                    padding: '13px 0',
                    borderBottom: '1px solid #eee'
                  }}
                >
                  <div>
                    <strong>{item.name}</strong>
                    <p style={{ color: '#14532d', fontSize: 13 }}>
                      {item.price === null
                        ? 'السعر يحدد عند الطلب'
                        : money(item.price * cart[item.id])}
                    </p>
                  </div>

                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10
                  }}>
                    <button
                      onClick={() => changeQuantity(item.id, -1)}
                      aria-label="تقليل الكمية"
                    >
                      <Minus size={17} />
                    </button>

                    <strong>{cart[item.id]}</strong>

                    <button
                      onClick={() => changeQuantity(item.id, 1)}
                      aria-label="زيادة الكمية"
                    >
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
                إجمالي المنتجات محددة السعر: {money(knownTotal)}
              </h3>

              {pendingPriceCount > 0 && (
                <p style={{
                

                  color: '#9a3412',
                  background: '#fff0e5',
                  padding: 12,
                  borderRadius: 10,
                  marginTop: 10,
                  lineHeight: 1.8
                }}>
                  يوجد {pendingPriceCount.toLocaleString('ar-EG')} قطعة من
                  المنتجات الغذائية بانتظار تحديد السعر. الإجمالي النهائي
                  غير محسوب حتى يتم تحديد أسعارها.
                </p>
              )}
              <button
                type="button"
                onClick={() => {
                  window.history.pushState({}, '', '/checkout');
                  setCurrentPath('/checkout');
                  setShowCart(false);
                }}
                style={{
                  width: '100%',
                  padding: 14,
                  marginTop: 18,
                  background: '#14532d',
                  color: '#fff',
                  border: 'none',
                  borderRadius: 10,
                  cursor: 'pointer',
                  fontWeight: 'bold'
                }}
              >
                استكمال بيانات الطلب
              </button>
              <p style={{
                color: '#777',
                fontSize: 12,
                marginTop: 8
              }}>
                هذه سلة تجريبية داخل الموقع، ولم يتم تفعيل الدفع أو الطلب
                الفعلي بعد.
              </p>
            </>
          )}
        </section>
      )}
      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        style={{
          position: 'fixed',
          bottom: 86,
          right: 15,
          zIndex: 9999,
          width: 48,
          height: 48,
          borderRadius: '50%',
          border: 'none',
          background: '#f97316',
          color: 'white',
          fontSize: 26,
          fontWeight: 'bold',
          cursor: 'pointer',
          boxShadow: '0 3px 10px #0003'
        }}
        aria-label="لأعلى"
      >
        ↑
      </button>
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
