// شرايط إعلانية بتتحط بين صفوف المنتجات في المتجر.
// الوجهات: قسم أو صفحة العروض بس. لو الوجهة مش متحددة الشريط مش بيظهر خالص.
// كل شريط بيعدّ ضغطاته لوحده، والأقسام بتترتب في اللوحة بالأقل مبيعًا الأول.

export const INLINE_ADS_STORAGE_KEY = 'tavila-inline-ads-v1';
export const INLINE_ADS_UPDATED_EVENT = 'tavila-inline-ads-updated';
export const AD_DESTINATIONS_STORAGE_KEY = 'tavila-ad-destinations-v1';

/** بعد كل كام منتج يتحط شريط. ٦ منتجات = ٣ صفوف على شاشة ٣٩٠. */
export const AD_EVERY_N_PRODUCTS = 6;

/** أقصى عدد شرايط في الصفحة الواحدة، عشان قايمة فيها ألف منتج ما تبقاش حوائط إعلانات. */
export const MAX_ADS_PER_PAGE = 8;

export type AdDestinationType = 'category' | 'offers';

export type InlineAdStrip = {
  id: string;
  imageUrl: string;
  headline: string;
  subline: string;
  destinationType: AdDestinationType | null;
  destinationValue: string;
  active: boolean;
  taps: number;
  updatedAt: string;
};

/** إشارة القسم: مبيعاته في الفترة، وآخر طلب عليه. */
export type CategorySignal = {
  name: string;
  units: number;
  orders: number;
  daysSinceLastOrder: number | null;
  hasHistory: boolean;
};

export type AdDestinationIndex = {
  categories: CategorySignal[];
  /** هل فيه أي مبيعات مسجلة أصلًا؟ لو لأ، اللوحة بتقول كده بدل ما توري أصفار */
  hasSalesHistory: boolean;
  updatedAt: string;
};

export const EMPTY_DESTINATIONS: AdDestinationIndex = {
  categories: [],
  hasSalesHistory: false,
  updatedAt: ''
};

const normalizeStrip = (input: Partial<InlineAdStrip>, index: number): InlineAdStrip => {
  const type =
    input.destinationType === 'category' || input.destinationType === 'offers'
      ? input.destinationType
      : null;
  return {
    id: typeof input.id === 'string' && input.id ? input.id : `ad-${index + 1}`,
    imageUrl: typeof input.imageUrl === 'string' ? input.imageUrl : '',
    headline: typeof input.headline === 'string' ? input.headline : '',
    subline: typeof input.subline === 'string' ? input.subline : '',
    destinationType: type,
    destinationValue: typeof input.destinationValue === 'string' ? input.destinationValue : '',
    active: input.active !== false,
    taps: Number.isFinite(input.taps) ? Number(input.taps) : 0,
    updatedAt: typeof input.updatedAt === 'string' ? input.updatedAt : ''
  };
};

/** صورة مؤقتة واضحة إنها مؤقتة، مش صورة علامة تجارية. */
export const PLACEHOLDER_AD_IMAGE =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    "<svg xmlns='http://www.w3.org/2000/svg' width='720' height='200'>" +
      "<defs><pattern id='p' width='24' height='24' patternUnits='userSpaceOnUse' patternTransform='rotate(45)'>" +
      "<rect width='24' height='24' fill='#d7dce1'/><rect width='12' height='24' fill='#c7ced5'/></pattern></defs>" +
      "<rect width='720' height='200' fill='url(#p)'/>" +
      "<text x='700' y='188' font-family='sans-serif' font-size='20' font-weight='700' text-anchor='end' fill='#7b8794'>PLACEHOLDER</text>" +
      "</svg>"
  );

export const DEFAULT_INLINE_ADS: InlineAdStrip[] = [
  {
    id: 'ad-demo-offers',
    imageUrl: PLACEHOLDER_AD_IMAGE,
    headline: 'شوف كل العروض',
    subline: 'صورة مؤقتة — بتتغير من لوحة الإدارة',
    destinationType: 'offers',
    destinationValue: '',
    active: true,
    taps: 0,
    updatedAt: ''
  }
];

export const readInlineAds = (): InlineAdStrip[] => {
  try {
    const raw = localStorage.getItem(INLINE_ADS_STORAGE_KEY);
    if (raw === null) return DEFAULT_INLINE_ADS.map((strip) => ({ ...strip }));
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map((item, index) => normalizeStrip(item as Partial<InlineAdStrip>, index));
  } catch {
    return DEFAULT_INLINE_ADS.map((strip) => ({ ...strip }));
  }
};

export const writeInlineAds = (strips: InlineAdStrip[]): InlineAdStrip[] => {
  try {
    localStorage.setItem(INLINE_ADS_STORAGE_KEY, JSON.stringify(strips));
  } catch {
    // تجاهل أخطاء التخزين المحلي
  }
  try {
    window.dispatchEvent(new CustomEvent(INLINE_ADS_UPDATED_EVENT));
  } catch {
    // تجاهل
  }
  return strips;
};

export const newAdId = (): string => `ad-${Date.now().toString(36)}`;

/** الشريط بيظهر بس لو مفعّل، وله صورة وعنوان ووجهة متحددة. */
export const isAdRenderable = (strip: InlineAdStrip): boolean => {
  if (!strip.active) return false;
  if (!strip.imageUrl.trim()) return false;
  if (!strip.headline.trim()) return false;
  if (!strip.destinationType) return false;
  if (strip.destinationType === 'category' && !strip.destinationValue.trim()) return false;
  return true;
};

export const renderableAds = (strips: InlineAdStrip[]): InlineAdStrip[] =>
  strips.filter(isAdRenderable);

/** عدّ ضغطة على الشريط وتخزينها. */
export const trackAdTap = (id: string): InlineAdStrip[] => {
  const next = readInlineAds().map((strip) =>
    strip.id === id ? { ...strip, taps: strip.taps + 1 } : strip
  );
  try {
    localStorage.setItem(INLINE_ADS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // تجاهل
  }
  return next;
};

/**
 * ترتيب الأقسام: الأقل مبيعًا الأول، واللي ليه أقدم آخر طلب قبل غيره،
 * والأقسام اللي ملهاش تاريخ خالص في الأول.
 */
export const sortCategoriesByNeed = (categories: CategorySignal[]): CategorySignal[] => {
  return [...categories].sort((a, b) => {
    if (a.hasHistory !== b.hasHistory) return a.hasHistory ? 1 : -1;
    if (a.units !== b.units) return a.units - b.units;
    const aDays = a.daysSinceLastOrder ?? 9999;
    const bDays = b.daysSinceLastOrder ?? 9999;
    if (aDays !== bDays) return bDays - aDays;
    return a.name.localeCompare(b.name, "ar");
  });
};

/** أول ٣ أقسام محتاجة دفع. */
export const suggestCategories = (index: AdDestinationIndex, count = 3): CategorySignal[] =>
  sortCategoriesByNeed(index.categories).slice(0, count);

export const readDestinations = (): AdDestinationIndex => {
  try {
    const raw = localStorage.getItem(AD_DESTINATIONS_STORAGE_KEY);
    if (!raw) return EMPTY_DESTINATIONS;
    const parsed = JSON.parse(raw) as AdDestinationIndex;
    return {
      categories: Array.isArray(parsed.categories) ? parsed.categories : [],
      hasSalesHistory: parsed.hasSalesHistory === true,
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : ''
    };
  } catch {
    return EMPTY_DESTINATIONS;
  }
};

/** نص قصير لعدّاد القسم، بيتعرض جنب اسمه في اللوحة. */
export const categorySignalLabel = (signal: CategorySignal): string => {
  if (!signal.hasHistory) return "لسه مفيش مبيعات مسجلة";
  const units = `${signal.units} وحدة`;
  const last =
    signal.daysSinceLastOrder === null
      ? "مفيش طلب"
      : signal.daysSinceLastOrder === 0
        ? "آخر طلب النهاردة"
        : `آخر طلب من ${signal.daysSinceLastOrder} يوم`;
  return `${units} · ${last}`;
};

/** وصف وجهة شريط للعرض في اللوحة. */
export const destinationLabelSafe = (strip: InlineAdStrip): string => {
  if (strip.destinationType === 'offers') return 'صفحة العروض';
  if (strip.destinationType === 'category')
    return `قسم: ${strip.destinationValue || '—'}`;
  return 'وجهة مش متحددة — الشريط مش بيظهر';
};
