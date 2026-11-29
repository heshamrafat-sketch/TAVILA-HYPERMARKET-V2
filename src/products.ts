export type ProductAvailability =
  | 'available'
  | 'out_of_stock'
  | 'coming_soon'
  | 'price_pending';

export type TavilaProduct = {
  id: string;
  category: string;
  subcategory: string;
  name: string;
  brand: string;
  variant: string;
  packSize: string;
  imageUrl: string | null;
  retailPrice: number | null;
  wholesalePrice: number | null;
  currency: 'EGP';
  priceSourceName: string | null;
  priceSourceUrl: string | null;
  priceUpdatedAt: string | null;
  productPageUrl: string | null;
  availability: ProductAvailability;
};

const category = 'الألبان والجبن';

const sources = {
  milk: 'https://www.carrefouregypt.com/mafegy/ar/c/FEGY1630500',
  cheese: 'https://www.carrefouregypt.com/mafegy/ar/c/FEGY1630200',
  yogurt: 'https://www.carrefouregypt.com/mafegy/ar/c/FEGY1630600',
  eggs: 'https://www.carrefouregypt.com/mafegy/ar/c/FEGY1630400',
  butter: 'https://www.carrefouregypt.com/mafegy/ar/c/FEGY1630100',
  cream: 'https://www.carrefouregypt.com/mafegy/ar/c/FEGY1630300',
  labneh: 'https://www.carrefouregypt.com/mafegy/ar/c/FEGY1630201',
};

const p = (
  id: string,
  subcategory: string,
  name: string,
  brand: string,
  variant: string,
  packSize: string,
  retailPrice: number,
  sourceUrl: string,
  productPageUrl: string | null = null,
  imageUrl: string | null = null
): TavilaProduct => ({
  id,
  category,
  subcategory,
  name,
  brand,
  variant,
  packSize,
  imageUrl,
  retailPrice,
  wholesalePrice: null,
  currency: 'EGP',
  priceSourceName: 'كارفور مصر – سعر مرجعي منشور',
  priceSourceUrl: sourceUrl,
  priceUpdatedAt: '2026-11-30',
  productPageUrl,
  availability: 'price_pending',
});

export const products: TavilaProduct[] = [
  // الألبان
  p('milk-juhayna-1l', 'الألبان', 'لبن جهينة كامل الدسم', 'جهينة', 'كامل الدسم', '1 لتر', 53.50, sources.milk,
    'https://www.carrefouregypt.com/mafegy/ar/full-cream-milk/juhayna-full-cream-milk-1l/p/12721',
    'https://cdn.mafrservices.com/sys-master-root/h87/hf0/13688480038942/12721_main.jpg?im=Resize%3D376'),

  p('milk-almarai-1l', 'الألبان', 'لبن المراعي كامل الدسم', 'المراعي', 'كامل الدسم', '1 لتر', 53.50, sources.milk,
    'https://www.carrefouregypt.com/mafegy/ar/full-cream-milk/almarai-full-cream-milk-1l-pet/p/512348',
    'https://cdn.mafrservices.com/sys-master-root/hcb/hee/48220799008798/512348_main.jpg?im=Resize%3D376'),

  p('milk-bekhero-500', 'الألبان', 'لبن بخيره كامل الدسم', 'بخيره', 'كامل الدسم', '500 مل', 23.99, sources.milk,
    'https://www.carrefouregypt.com/mafegy/ar/full-cream-milk/bekhero-full-cream-milk-500m/p/40556',
    'https://cdn.mafrservices.com/sys-master-root/h72/hfd/26626187755550/40556_main.jpg?im=Resize%3D376'),

  p('milk-almarai-skimmed', 'الألبان', 'لبن المراعي خالي الدسم', 'المراعي', 'خالي الدسم', '1 لتر', 53.99, 'https://www.carrefouregypt.com/mafegy/ar/p/307056'),

  p('milk-juhayna-lactose', 'الألبان', 'لبن جهينة خالي اللاكتوز', 'جهينة', 'خالي اللاكتوز وخالي الدسم', '1 لتر', 98.99, 'https://www.carrefouregypt.com/mafegy/ar/p/543596'),

  p('milk-almarai-half', 'الألبان', 'لبن المراعي نصف الدسم', 'المراعي', 'نصف دسم', '1 لتر', 53.50, sources.milk),

  // الجبن الأبيض
  p('cheese-bramily', 'الجبن الأبيض', 'جبنة براميلي طازة', 'شيزا', 'براميلي', '250 جم', 40, sources.cheese,
    'https://www.carrefouregypt.com/mafegy/ar/egyptian-white-cheese/cheese-bramily-fresh/p/345956',
    'https://cdn.mafrservices.com/sys-master-root/h4a/he4/12572517924894/345956_main.jpg?im=Resize%3D376'),

  p('cheese-quraish', 'الجبن الأبيض', 'جبنة قريش', 'كارفور', 'قريش طازجة', '250 جم', 36.25, sources.cheese,
    'https://www.carrefouregypt.com/mafegy/ar/egyptian-white-cheese/karish-cheese/p/327038',
    'https://cdn.mafrservices.com/sys-master-root/h5d/hc6/14609980260382/327038_main.jpg?im=Resize%3D376'),

  p('cheese-domty-feta', 'الجبن الأبيض', 'جبنة فيتا طبيعي', 'دومتي', 'فيتا طبيعي', '500 جم', 88.50, sources.cheese),

  p('cheese-dina-white', 'الجبن الأبيض', 'جبنة بيضاء سوفت', 'مزارع دينا', 'بيضاء طرية', '450 جم', 108.99, sources.cheese),

  // الجبن المطبوخ
  p('cheese-cheddar', 'الجبن المطبوخ', 'جبنة شيدر نيوزلندي', 'العربية', 'شيدر', '250 جم', 115, sources.cheese,
    'https://www.carrefouregypt.com/mafegy/ar/cheddar-cheese/cheddar-newzeland-import/p/30619',
    'https://cdn.mafrservices.com/sys-master-root/h6b/he8/14609976393758/30619_main.jpg?im=Resize%3D376'),

  p('cheese-mozzarella', 'الجبن المطبوخ', 'جبنة موتزاريلا مبشورة', 'كارفور', 'موتزاريلا', '250 جم', 50, sources.cheese),

  p('cheese-kiri', 'الجبن المطبوخ', 'جبنة كريمي سبريد', 'كيري', 'قابلة للدهن', '500 جم', 305.99, sources.cheese),

  // منتجات الألبان
  p('yogurt-almarai-natural', 'منتجات الألبان', 'زبادي المراعي طبيعي', 'المراعي', 'طبيعي', '12 × 105 جم', 79.99, sources.yogurt,
    'https://www.carrefouregypt.com/mafegy/ar/full-fat-yogurt/almarai-natural-yoghurt-105g-9-3/p/468738',
    'https://cdn.mafrservices.com/pim-content/EGY/media/product/468738/1751279403/468738_main.jpg?im=Resize%3D376'),

  p('yogurt-juhayna-natural', 'منتجات الألبان', 'زبادي جهينة طبيعي', 'جهينة', 'طبيعي', '12 × 105 جم', 100.99, sources.yogurt),

  p('yogurt-almarai-greek', 'منتجات الألبان', 'زبادي يوناني المراعي', 'المراعي', '5% دسم', '170 جم', 33.99, sources.yogurt),

  p('rayeb-almarai', 'منتجات الألبان', 'لبن رايب المراعي', 'المراعي', 'رايب', '220 مل', 14.99, sources.yogurt,
    'https://www.carrefouregypt.com/mafegy/ar/yogurt-drink/almarai-rayeb-220m/p/508837'),

  p('rayeb-juhayna', 'منتجات الألبان', 'لبن رايب جهينة', 'جهينة', 'رايب', '440 مل', 24.99, sources.yogurt),

  p('cream-almarai', 'منتجات الألبان', 'كريمة طبخ المراعي', 'المراعي', 'كريمة طبخ', '200 مل', 63.99, sources.cream),

  p('cream-juhayna', 'منتجات الألبان', 'كريمة طبخ جهينة', 'جهينة', 'كريمة طبخ', '500 مل', 134.99, sources.cream),

  p('butter-almarai', 'منتجات الألبان', 'زبدة المراعي طبيعية غير مملحة', 'المراعي', 'غير مملحة', '100 جم', 99.99, sources.butter),

  p('butter-fern', 'منتجات الألبان', 'زبدة خليط فيرن', 'فيرن', 'خليط', '1 كجم', 178.99, sources.butter),

  p('ghee-ezbetna', 'منتجات الألبان', 'سمن جاموسي طبيعي', 'عزبتنا', 'جاموسي', '250 جم', 149.99, 'https://www.carrefouregypt.com/mafegy/ar/c/FEGY1630107'),

  p('labneh-juhayna', 'منتجات الألبان', 'لبنة جهينة سادة', 'جهينة', 'سادة', '250 جم', 95.99, sources.labneh),

  // البيض
  p('eggs-royal-red', 'البيض', 'بيض رويال أحمر', 'رويال', 'أحمر', '30 بيضة', 145.99, sources.eggs,
    'https://www.carrefouregypt.com/mafegy/ar/red-eggs/royal-red-eggs-30-pcs/p/659533',
    'https://cdn.mafrservices.com/pim-content/EGY/media/product/659533/1788244700/659533_main.jpg?im=Resize%3D376'),

  p('eggs-healthy-white', 'البيض', 'بيض هيلثي تشويس أبيض', 'هيلثي تشويس', 'أبيض', '30 بيضة', 156.99, sources.eggs),

  p('eggs-healthy-brown', 'البيض', 'بيض هيلثي تشويس بني', 'هيلثي تشويس', 'بني', '30 بيضة', 163.99, sources.eggs),
];
