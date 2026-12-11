// السوق الكبير: المتجر مقسوم بـ«دكاكين» حسب نوع الحاجة، مش حسب اسم التاجر.
// القايمة بتتبني من الكتالوج نفسه، فالدكان بيظهر لما يبقى فيه بضاعة فعلية بس،
// ولما تنزل بضاعة في نوع جديد الدكان بتاعه بيظهر لوحده.

export type SouqProductLike = {
  id: string;
  name: string;
  price: number | null;
  category: string;
  subcategory?: string;
  image?: string | null;
  packSize?: string;
  availability?: string;
};

export type SouqStallIcon =
  | 'fish'
  | 'grocery'
  | 'meat'
  | 'dairy'
  | 'drinks'
  | 'produce'
  | 'coffee'
  | 'frozen'
  | 'bakery'
  | 'pizza'
  | 'sweets'
  | 'cleaning'
  | 'care'
  | 'baby'
  | 'meal'
  | 'other';

export type SouqStallGroupId =
  | 'fresh'
  | 'grocery'
  | 'sweets'
  | 'home'
  | 'other';

export type SouqStall<T extends SouqProductLike> = {
  id: string;
  name: string;
  /** جملة قصيرة تحت الاسم بتقول الدكان بيبيع إيه */
  note: string;
  icon: SouqStallIcon;
  group: SouqStallGroupId;
  items: T[];
  fromPrice: number | null;
};

export const SOUQ_GROUPS: { id: SouqStallGroupId; name: string }[] = [
  { id: 'fresh', name: 'الطازة واللحوم' },
  { id: 'grocery', name: 'البقالة والمشروبات' },
  { id: 'sweets', name: 'الحلويات والمخبوزات' },
  { id: 'home', name: 'البيت والعناية' },
  { id: 'other', name: 'دكاكين تانية' }
];

type StallRule = {
  id: string;
  name: string;
  note: string;
  icon: SouqStallIcon;
  group: SouqStallGroupId;
  /** كلمات بتتطابق مع القسم أو القسم الفرعي أو اسم المنتج */
  keys: string[];
};

// الترتيب هنا هو ترتيب المحاولة: أول قاعدة بتاخد المنتج، والباقي بيكمّل.
const STALL_RULES: StallRule[] = [
  // الدكاكين دي بتتطابق بالاسم الأول: كلماتها محددة ومش بتتشارك مع دكان تاني.
  {
    id: 'bride',
    name: 'دكان العروسة',
    note: 'تجهيزات العروسة من مفروشات وأواني وسجاد',
    icon: 'other',
    group: 'home',
    keys: ['تجهيزات العروسة', 'العروسة', 'أطقم حلل', 'اطقم حلل', 'أطقم صواني', 'أطقم أكواب', 'أطقم سفرة']
  },
  {
    id: 'furniture',
    name: 'دكان المفروشات',
    note: 'بطاطين وملاءات ومراتب ومفارش وسجاد وفوط',
    icon: 'other',
    group: 'home',
    keys: ['مفروشات', 'بطاطين', 'ملاءات', 'مراتب', 'وسائد', 'مخدات', 'مخدة', 'مفارش', 'مفرش', 'ستائر', 'سجاد', 'موكيت', 'مشايات', 'فوط', 'أطقم حمام', 'لحاف', 'كيس مخدة', 'أكياس مخدة']
  },
  {
    id: 'hardware',
    name: 'دكان خردوات',
    note: 'مسامير ومفكات ومواسير ولمبات ودهانات',
    icon: 'other',
    group: 'home',
    keys: ['خردوات', 'مسامير', 'براغي', 'مفكات', 'مفك', 'شاكوش', 'منشار', 'أقفال', 'مفاتيح', 'حنفيات', 'خلاطات', 'مواسير', 'وصلات', 'سلوك', 'كابلات', 'لمبات', 'لمبة', 'لحام', 'دهانات', 'دهان', 'فرشاة دهان', 'شريط لاصق', 'أدوات قياس', 'شريط قياس', 'عدد وأدوات']
  },
  {
    id: 'fish',
    name: 'محل السمك',
    note: 'سمك طازة ومملح ومأكولات بحرية',
    icon: 'fish',
    group: 'fresh',
    keys: ['سمك', 'أسماك', 'اسماك', 'بحري', 'جمبري', 'سردين', 'بلطي', 'بوري', 'رنجة', 'فسيخ', 'مأكولات بحرية']
  },
  {
    id: 'meat',
    name: 'محل اللحوم والدواجن',
    note: 'لحوم حمراء ودواجن ومصنعات',
    icon: 'meat',
    group: 'fresh',
    keys: ['لحوم', 'لحمة', 'دواجن', 'فراخ', 'دجاج', 'مصنعات', 'بانيه', 'كبدة', 'سجق']
  },
  {
    id: 'produce',
    name: 'بسطة الخضار والفاكهة',
    note: 'خضار وفاكهة طازة',
    icon: 'produce',
    group: 'fresh',
    keys: ['خضروات', 'خضار', 'فاكهة', 'فاكهه', 'طماطم', 'بطاطس', 'موز', 'تفاح', 'بصل']
  },
  {
    id: 'dairy',
    name: 'دكان الألبان والجبن',
    note: 'لبن وجبن وزبدة',
    icon: 'dairy',
    group: 'fresh',
    keys: ['ألبان', 'البان', 'جبن', 'جبنة', 'لبن', 'زبادي', 'زبدة', 'قشطة', 'حليب', 'بيض', 'كريمة', 'لبنة', 'قشدة', 'رايب']
  },
  {
    id: 'grocery',
    name: 'دكان البقالة',
    note: 'أرز ومكرونة وسكر وزيوت وتوابل',
    icon: 'grocery',
    group: 'grocery',
    keys: ['بقالة', 'حبوب', 'أرز', 'ارز', 'مكرونة', 'سكر', 'زيت', 'سمن', 'توابل', 'صلصة', 'دقيق', 'عدس', 'فول', 'شاي', 'مكرونه']
  },
  {
    id: 'drinks',
    name: 'عصائر ومشروبات',
    note: 'عصاير ومياه ومشروبات غازية',
    icon: 'drinks',
    group: 'grocery',
    keys: ['مشروبات', 'عصير', 'عصائر', 'مياه', 'مياه غازية', 'غازية', 'مشروب']
  },
  {
    id: 'coffee',
    name: 'كشك القهوة',
    note: 'قهوة وشاي ومشروبات سخنة',
    icon: 'coffee',
    group: 'grocery',
    keys: ['كافيه', 'قهوة', 'كافيين', 'اسبريسو', 'نسكافيه', 'مشروبات ساخنة', 'ساخنة']
  },
  {
    id: 'frozen',
    name: 'ثلاجة المجمدات',
    note: 'مجمدات وخضار مجمدة',
    icon: 'frozen',
    group: 'grocery',
    keys: ['مجمدات', 'مجمد', 'فريزر', 'مجمدة']
  },
  {
    id: 'bakery',
    name: 'فرن المخبوزات',
    note: 'عيش ومعجنات وفطائر',
    icon: 'bakery',
    group: 'sweets',
    keys: ['مخبوزات', 'معجنات', 'عيش', 'خبز', 'فطير', 'كرواسون']
  },
  {
    id: 'pizza',
    name: 'كشك البيتزا والفطائر',
    note: 'بيتزا وفطائر جاهزة',
    icon: 'pizza',
    group: 'sweets',
    keys: ['بيتزا', 'فطائر', 'فطيرة']
  },
  {
    id: 'sweets',
    name: 'كشك الحلويات',
    note: 'حلويات وآيس كريم',
    icon: 'sweets',
    group: 'sweets',
    keys: ['حلويات', 'حلوة', 'آيس كريم', 'ايس كريم', 'بسكوت', 'شوكولاتة', 'كيك', 'جاتو']
  },
  {
    id: 'cleaning',
    name: 'بتاع المنظفات والبيت',
    note: 'مساحيق وأدوات نظافة وحاجات البيت',
    icon: 'cleaning',
    group: 'home',
    keys: ['منظفات', 'منزل', 'غسيل', 'صابون', 'كلور', 'معطر', 'أدوات نظافة', 'جلي', 'مسحوق']
  },
  {
    id: 'care',
    name: 'دكان العناية الشخصية',
    note: 'شعر وجسم وأسنان',
    icon: 'care',
    group: 'home',
    keys: ['عناية', 'شامبو', 'شعر', 'جسم', 'أسنان', 'اسنان', 'معجون', 'كريم', 'ديودرانت']
  },
  {
    id: 'baby',
    name: 'دكان مستلزمات الأطفال',
    note: 'حاجات الرضع والأطفال',
    icon: 'baby',
    group: 'home',
    keys: ['أطفال', 'اطفال', 'رضع', 'بامبرز', 'حفاضات', 'ببرونة']
  },
  {
    id: 'meal',
    name: 'كشك الوجبات الجاهزة',
    note: 'أكل جاهز للتسليم',
    icon: 'meal',
    group: 'other',
    keys: ['وجبات', 'جاهزة', 'مطاعم', 'ساندوتش', 'شاورما', 'برجر']
  }
];

// تطبيع عربي بسيط قبل المطابقة
const normText = (value: string): string =>
  (value || '')
    .replace(/[\u064B-\u0652]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    // «ال» التعريف بتتشال من أول كل كلمة: «الألبان» تبقى «البان» و«ألبان» تبقى «البان»
    .replace(/(^|\s)ال/g, '$1')
    .toLowerCase();

/**
 * المطابقة بكلمة كاملة، مش بأي جزء من الحروف.
 * قبل كده «كادبوري» كانت بتتطابق مع دكان السمك لأن فيها «بوري»،
 * و«سجق» كانت بتلقط «سجقان»… إلخ.
 */
const matches = (product: SouqProductLike, keys: string[]): boolean => {
  const haystack = normText(`${product.category} ${product.subcategory || ''} ${product.name}`);
  return keys.some((key) => {
    const needle = normText(key).trim();
    if (!needle) return false;
    const escaped = needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`(^|[^\\p{L}\\p{N}])${escaped}([^\\p{L}\\p{N}]|$)`, 'u').test(haystack);
  });
};

/**
 * بناء الدكاكين من المنتجات نفسها.
 * كل منتج بيدخل أول دكان بيطابقه، والباقي بيروح لدكان «حاجات تانية»،
 * وأي دكان مالوش ولا منتج بيتشال من الصفحة.
 */
export const buildSouqStalls = <T extends SouqProductLike>(
  products: T[]
): SouqStall<T>[] => {
  const buckets = new Map<string, T[]>();
  const leftover: T[] = [];
  const ruleById = new Map(STALL_RULES.map((rule) => [rule.id, rule]));

  products.forEach((product) => {
    const rule = STALL_RULES.find((candidate) => matches(product, candidate.keys));
    if (!rule) {
      leftover.push(product);
      return;
    }
    const list = buckets.get(rule.id) || [];
    list.push(product);
    buckets.set(rule.id, list);
  });

  const stalls: SouqStall<T>[] = [];

  STALL_RULES.forEach((rule) => {
    const items = buckets.get(rule.id);
    if (!items || items.length === 0) return;
    stalls.push({
      id: rule.id,
      name: rule.name,
      note: rule.note,
      icon: rule.icon,
      group: rule.group,
      items,
      fromPrice: lowestPrice(items)
    });
  });

  if (leftover.length > 0) {
    stalls.push({
      id: 'other',
      name: 'دكان حاجات تانية',
      note: 'بضاعة منوعة من الكتالوج',
      icon: 'other',
      group: 'other',
      items: leftover,
      fromPrice: lowestPrice(leftover)
    });
  }

  // ترتيب المجموعات زي ما السوق بيتبني: الطازة الأول، وبعدها البقالة…
  const groupOrder = SOUQ_GROUPS.map((group) => group.id);
  return stalls.sort((a, b) => {
    const groupDiff = groupOrder.indexOf(a.group) - groupOrder.indexOf(b.group);
    if (groupDiff !== 0) return groupDiff;
    return b.items.length - a.items.length;
  });
};

const lowestPrice = <T extends SouqProductLike>(items: T[]): number | null => {
  const prices = items
    .map((item) => item.price)
    .filter((price): price is number => typeof price === 'number' && price > 0);
  if (prices.length === 0) return null;
  return Math.min(...prices);
};

export const stallById = <T extends SouqProductLike>(
  stalls: SouqStall<T>[],
  id: string
): SouqStall<T> | null => stalls.find((stall) => stall.id === id) || null;
