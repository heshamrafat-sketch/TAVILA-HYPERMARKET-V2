/**
 * معامل كل قسم: سعر البيع = سعر السوق × المعامل.
 * الأساسيات تحت 1 (أرخص من السوق عشان تجذب)، والباقي عند 1 أو فوقه شوية.
 * المعاملات محفوظة في جدول pricing_settings، فتتغير من شاشة التسعير من غير كود.
 */
export const DEFAULT_SECTION_FACTORS: Record<string, number> = {
  'البقالة والحبوب': 0.98,
  'الألبان والجبن': 0.98,
  'المشروبات والعصائر': 0.98,
  'الخضروات والفاكهة': 1,
  'اللحوم والدواجن': 1,
  'الأسماك والمأكولات البحرية': 1,
  'المجمدات': 1,
  'المخبوزات والمعجنات': 1.02,
  'مستلزمات الأطفال والرضع': 1.02,
  'المنظفات والمنزل': 1.03,
  'العناية الشخصية': 1.05,
  'الحلويات والآيس كريم': 1.05,
  'الكافيهات والمشروبات الساخنة': 1.05,
  'البيتزا والفطائر': 1.05,
  'المطاعم والوجبات الجاهزة': 1.05
};

/** معامل الأساسيات جوه البقالة والحبوب (سكر، زيت، أرز، مكرونة، دقيق، شاي) */
export const BASIC_ITEMS_FACTOR = 0.95;

/** أقسام فرعية بتتعامل كأساسيات */
export const BASIC_SUBDIVISIONS = ['الأرز', 'المكرونة', 'الزيوت', 'السكر', 'الحبوب', 'البقوليات', 'دقيق'];

export const FACTORS_SETTING_KEY = 'section_factors';

export const factorFor = (
  section: string,
  subdivision: string,
  name: string,
  factors: Record<string, number> = DEFAULT_SECTION_FACTORS
): number => {
  if (section === 'البقالة والحبوب') {
    const isBasic =
      BASIC_SUBDIVISIONS.some((key) => subdivision.includes(key)) ||
      (subdivision.includes('الشاي') && name.includes('شاي'));
    if (isBasic) return BASIC_ITEMS_FACTOR;
  }
  return factors[section] ?? 1;
};
