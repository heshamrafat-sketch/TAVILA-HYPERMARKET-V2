// بيانات أقسام المدينة: مطاعم، صيدليات، مستشفيات، مهن منزلية، وباقي الأقسام.
// كل البيانات تجريبية ومعلَّم عليها كذلك، لحد ما تُربط قاعدة البيانات.
import type { DoorRole } from "../access/roles";

export type CityPlace = {
  name: string;
  // معرّف المنطقة من مخزن المدن (geo). فاضي = تغطية على مستوى المدينة كلها.
  districtId: string;
  hours: string;
  openNow: boolean;
  delivers: boolean;
  phone: string;
  note?: string;
};

export type CitySection = {
  slug: string;
  title: string;
  tagline: string;
  monogram: string;
  roles: DoorRole[];
  placeLabel: string;
  places: CityPlace[];
};

export type HomeTrade = {
  slug: string;
  title: string;
  hint: string;
  priceFrom: string;
  project?: boolean;
  providers: { name: string; area: string; rating: string; jobs: string }[];
};

const P = (
  name: string,
  districtId: string,
  hours: string,
  openNow: boolean,
  delivers: boolean,
  phone: string,
  note?: string
): CityPlace => ({ name, districtId, hours, openNow, delivers, phone, note });

export const CITY_SECTIONS: CitySection[] = [
  {
    slug: "restaurants",
    title: "المطاعم",
    tagline: "أكل جاهز من مطاعم بورسعيد، مع التوصيل أو الاستلام.",
    monogram: "مط",
    roles: ["CUSTOMER"],
    placeLabel: "مطعم",
    places: [
      P("مطعم أبو علي", "sharq", "١١ ص – ٢ ص", true, true, "+20663400001", "أسماك ومشويات"),
      P("كشري التحرير", "arab", "١٠ ص – ١٢ م", true, true, "+20663400002", "كشري وطواجن"),
      P("بيتزا بورفؤاد", "portfouad", "١٢ م – ١ ص", false, true, "+20663400003", "بيتزا وعجائن"),
      P("فول وطعمية الصباح", "manakh", "٦ ص – ١٢ م", true, false, "+20663400004", "فطار مصري"),
    ],
  },
  {
    slug: "pharmacies",
    title: "الصيدليات",
    tagline: "صيدلية قريبة، دواء متوفر، وتوصيل للبيت.",
    monogram: "صي",
    roles: ["CUSTOMER"],
    placeLabel: "صيدلية",
    places: [
      P("صيدلية النور", "sharq", "٢٤ ساعة", true, true, "+20663400011"),
      P("صيدلية الرحمة", "arab", "٩ ص – ١ ص", true, true, "+20663400012"),
      P("صيدلية بورفؤاد المركزية", "portfouad", "٩ ص – ١١ م", false, false, "+20663400013"),
      P("صيدلية المناخ", "manakh", "٢٤ ساعة", true, true, "+20663400014", "خدمة مناوبة"),
    ],
  },
  {
    slug: "hospitals",
    title: "المستشفيات والعيادات",
    tagline: "طوارئ، عيادات خارجية، وأرقام الحجز.",
    monogram: "مست",
    roles: ["CUSTOMER"],
    placeLabel: "مستشفى / عيادة",
    places: [
      P("مستشفى بورسعيد العام", "sharq", "٢٤ ساعة", true, false, "+20663400021", "طوارئ"),
      P("مستشفى النيل التخصصي", "arab", "٢٤ ساعة", true, false, "+20663400022", "طوارئ وعمليات"),
      P("عيادات الزهور", "zohour", "٤ م – ١٠ م", false, false, "+20663400023", "باطنة وأطفال"),
      P("مركز المناخ الطبي", "manakh", "١٠ ص – ٨ م", true, false, "+20663400024", "أشعة وتحاليل"),
    ],
  },
  {
    slug: "labs",
    title: "المعامل والتحاليل",
    tagline: "تحاليل من البيت أو من المعمل، والنتيجة على الموبايل.",
    monogram: "مع",
    roles: ["CUSTOMER"],
    placeLabel: "معمل",
    places: [
      P("معمل البرج", "sharq", "٨ ص – ١٠ م", true, true, "+20663400031", "سحب من البيت"),
      P("معمل المختبر", "arab", "٨ ص – ٩ م", true, false, "+20663400032"),
      P("معمل بورفؤاد", "portfouad", "٩ ص – ٨ م", false, false, "+20663400033"),
    ],
  },
  {
    slug: "bakeries",
    title: "المخابز",
    tagline: "خبز طازج كل يوم، وحلويات وفينو للمناسبات.",
    monogram: "مخ",
    roles: ["CUSTOMER"],
    placeLabel: "مخبز",
    places: [
      P("مخبز الصفا", "sharq", "٦ ص – ٩ م", true, true, "+20663400041", "خبز بلدي"),
      P("مخبز الحرية", "arab", "٦ ص – ١٠ م", true, false, "+20663400042"),
      P("حلواني بورفؤاد", "portfouad", "٩ ص – ١٢ م", false, true, "+20663400043", "تورت وحلويات"),
    ],
  },
  {
    slug: "butchers",
    title: "الجزارة والدواجن",
    tagline: "لحمة تُقطّع على طلبك، وفراخ طازة بالكيلو.",
    monogram: "جز",
    roles: ["CUSTOMER"],
    placeLabel: "جزارة",
    places: [
      P("جزارة الحاج سيد", "sharq", "٨ ص – ١٠ م", true, true, "+20663400051", "تقطيع مجاني"),
      P("فراخ النيل", "arab", "٧ ص – ٩ م", true, true, "+20663400052"),
      P("جزارة بورفؤاد", "portfouad", "٨ ص – ٨ م", false, false, "+20663400053"),
    ],
  },
  {
    slug: "produce",
    title: "الخضار والفاكهة",
    tagline: "خضار اليوم بالكيلو، مع اختيار الجودة قبل الطلب.",
    monogram: "خض",
    roles: ["CUSTOMER"],
    placeLabel: "محل خضار",
    places: [
      P("خضار الشرق", "sharq", "٦ ص – ١٠ م", true, true, "+20663400061"),
      P("فاكهة المناخ", "manakh", "٧ ص – ١١ م", true, true, "+20663400062"),
      P("خضار العرب", "arab", "٦ ص – ٩ م", true, false, "+20663400063"),
    ],
  },
  {
    slug: "gas",
    title: "أنابيب الغاز",
    tagline: "اسطوانة غاز تُطلب وتوصل للبيت في نفس اليوم.",
    monogram: "غا",
    roles: ["CUSTOMER"],
    placeLabel: "موزع غاز",
    places: [
      P("موزع غاز الشرق", "sharq", "٨ ص – ٨ م", true, true, "+20663400071", "توصيل داخل الحي"),
      P("موزع غاز بورفؤاد", "portfouad", "٩ ص – ٧ م", false, true, "+20663400072"),
    ],
  },
  {
    slug: "laundry",
    title: "المغسلة والتنظيف الجاف",
    tagline: "غسيل وكوي وتنظيف جاف، مع استلام وتوصيل.",
    monogram: "مغ",
    roles: ["CUSTOMER"],
    placeLabel: "مغسلة",
    places: [
      P("مغسلة الياسمين", "sharq", "٨ ص – ١٠ م", true, true, "+20663400081", "كوي بالقطعة"),
      P("دراي كلين العرب", "arab", "٩ ص – ٩ م", true, true, "+20663400082"),
      P("مغسلة المناخ", "manakh", "٨ ص – ٨ م", false, false, "+20663400083"),
    ],
  },
  {
    slug: "gyms",
    title: "الجيم والرياضة",
    tagline: "جيم قريب، مواعيده، والاشتراك الشهري.",
    monogram: "جم",
    roles: ["CUSTOMER"],
    placeLabel: "جيم",
    places: [
      P("جيم بورسعيد الرياضي", "sharq", "٦ ص – ١٢ م", true, false, "+20663400091", "اشتراك شهري"),
      P("فتنس العرب", "arab", "٨ ص – ١١ م", true, false, "+20663400092"),
    ],
  },
  {
    slug: "stationery",
    title: "المكتبات ومستلزمات المدارس",
    tagline: "كشاكيل وأدوات مدرسية وتصوير مستندات.",
    monogram: "مكت",
    roles: ["CUSTOMER"],
    placeLabel: "مكتبة",
    places: [
      P("مكتبة الطالب", "sharq", "٩ ص – ١٠ م", true, true, "+20663400101", "تصوير وطباعة"),
      P("مكتبة بورفؤاد", "portfouad", "٩ ص – ٩ م", false, false, "+20663400102"),
    ],
  },
  {
    slug: "mobiles",
    title: "الموبايلات والإكسسوارات",
    tagline: "موبايل جديد أو مستعمل، شاشة وجراب وصيانة.",
    monogram: "موب",
    roles: ["CUSTOMER"],
    placeLabel: "محل موبايلات",
    places: [
      P("موبايل الشرق", "sharq", "١٠ ص – ١١ م", true, true, "+20663400111", "صيانة فورية"),
      P("إكسسوارات العرب", "arab", "١٠ ص – ١٠ م", true, false, "+20663400112"),
    ],
  },
  {
    slug: "car-service",
    title: "قطع غيار وخدمة السيارات",
    tagline: "قطع غيار، كهرباء سيارات، وبنشر وخدمة سريعة.",
    monogram: "سي",
    roles: ["CUSTOMER"],
    placeLabel: "ورشة / محل",
    places: [
      P("ورشة النصر", "manakh", "٨ ص – ٨ م", true, false, "+20663400121", "ميكانيكا وكهرباء"),
      P("بنشر بورفؤاد", "portfouad", "٢٤ ساعة", true, false, "+20663400122"),
      P("قطع غيار الشرق", "sharq", "٩ ص – ٩ م", true, false, "+20663400123"),
    ],
  },
  {
    slug: "hardware",
    title: "الأدوات المنزلية والعُدد",
    tagline: "عُدد وأدوات وسباكة وكهرباء منزلية.",
    monogram: "عد",
    roles: ["CUSTOMER"],
    placeLabel: "محل أدوات",
    places: [
      P("عُدد الشرق", "sharq", "٨ ص – ٩ م", true, false, "+20663400131"),
      P("أدوات المناخ", "manakh", "٩ ص – ٩ م", true, true, "+20663400132"),
    ],
  },
  {
    slug: "decor",
    title: "الديكور والتشطيبات",
    tagline: "مكاتب ديكور وورش تشطيب: تشوف شغلهم قبل ما تطلب.",
    monogram: "ديك",
    roles: ["CUSTOMER"],
    placeLabel: "مكتب ديكور",
    places: [
      P("استوديو الديكور الحديث", "sharq", "١٠ ص – ٨ م", true, true, "+20663400141", "تشطيب شقق — صور أعمال متاحة"),
      P("بيت النيل للديكور", "arab", "١٠ ص – ٩ م", true, false, "+20663400142", "جبس ودهانات وورق حائط"),
      P("ورشة الزهور للتشطيبات", "zohour", "٩ ص – ٧ م", false, false, "+20663400143", "نجارة وستائر"),
    ],
  },
  {
    slug: "curtains",
    title: "الستائر والأقمشة",
    tagline: "ستائر تفصيل، أقمشة، وتركيب على المقاس.",
    monogram: "ست",
    roles: ["CUSTOMER"],
    placeLabel: "محل أقمشة",
    places: [
      P("أقمشة الشرق", "sharq", "١٠ ص – ٩ م", true, false, "+20663400151", "تفصيل وتركيب"),
      P("ستائر المناخ", "manakh", "١٠ ص – ٨ م", true, true, "+20663400152"),
    ],
  },
];

export const HOME_TRADES: HomeTrade[] = [
  {
    slug: "plumber",
    title: "سباك",
    hint: "تسريب، سيفون، تركيب خلاط أو سخان",
    priceFrom: "من ١٢٠ ج",
    providers: [
      { name: "أسطى محمود السباك", area: "الشرق", rating: "٤٫٨", jobs: "٢١٢ شغلانة" },
      { name: "ورشة النيل للسباكة", area: "العرب", rating: "٤٫٦", jobs: "١٤٠ شغلانة" },
      { name: "أسطى كريم", area: "المناخ", rating: "٤٫٥", jobs: "٨٧ شغلانة" },
    ],
  },
  {
    slug: "carpenter",
    title: "نجار",
    hint: "باب، دولاب، إصلاح عفش، وتركيب",
    priceFrom: "من ١٥٠ ج",
    providers: [
      { name: "أسطى سامي النجار", area: "الشرق", rating: "٤٫٩", jobs: "٣٠١ شغلانة" },
      { name: "ورشة بورفؤاد", area: "بورفؤاد", rating: "٤٫٤", jobs: "٦٥ شغلانة" },
    ],
  },
  {
    slug: "electrician",
    title: "كهربائي",
    hint: "لوحة كهرباء، بريزة، إنارة، وأعطال",
    priceFrom: "من ١٠٠ ج",
    providers: [
      { name: "أسطى علاء الكهربائي", area: "العرب", rating: "٤٫٧", jobs: "١٨٤ شغلانة" },
      { name: "فريق النور", area: "الضواحي", rating: "٤٫٥", jobs: "٩٣ شغلانة" },
    ],
  },
  {
    slug: "dish",
    title: "فني دش",
    hint: "تركيب دش، ضبط إشارة، ورسيفر",
    priceFrom: "من ٨٠ ج",
    providers: [
      { name: "أسطى هاني الدش", area: "الشرق", rating: "٤٫٨", jobs: "٢٥٦ شغلانة" },
      { name: "دش بورسعيد", area: "المناخ", rating: "٤٫٣", jobs: "٧١ شغلانة" },
    ],
  },
  {
    slug: "ac",
    title: "تكييف وتبريد",
    hint: "تركيب، صيانة، وشحن فريون",
    priceFrom: "من ٢٠٠ ج",
    providers: [
      { name: "مركز التكييف الحديث", area: "الشرق", rating: "٤٫٧", jobs: "١٦٥ شغلانة" },
      { name: "تبريد العرب", area: "العرب", rating: "٤٫٤", jobs: "٥٨ شغلانة" },
    ],
  },
  {
    slug: "painter",
    title: "نقاش ودهانات",
    hint: "دهان شقة، ورق حائط، ومعجون",
    priceFrom: "من ١٨٠ ج",
    providers: [
      { name: "أسطى رمضان", area: "الزهور", rating: "٤٫٦", jobs: "١١٢ شغلانة" },
      { name: "دهانات بورفؤاد", area: "بورفؤاد", rating: "٤٫٢", jobs: "٤٤ شغلانة" },
    ],
  },
  {
    slug: "aluminium",
    title: "ألومنيوم وزجاج",
    hint: "شبك، زجاج مكسور، وباب ألومنيوم",
    priceFrom: "من ١٥٠ ج",
    providers: [
      { name: "ألومنيوم الشرق", area: "الشرق", rating: "٤٫٥", jobs: "٧٩ شغلانة" },
      { name: "زجاج المناخ", area: "المناخ", rating: "٤٫٣", jobs: "٣٦ شغلانة" },
    ],
  },
  {
    slug: "moving",
    title: "نقل وتركيب عفش",
    hint: "نقل شقة، فك وتركيب، وتغليف",
    priceFrom: "من ٤٠٠ ج",
    providers: [
      { name: "شركة النقل السريع", area: "بورسعيد", rating: "٤٫٦", jobs: "٩٨ نقلة" },
      { name: "عمال بورفؤاد", area: "بورفؤاد", rating: "٤٫١", jobs: "٢٧ نقلة" },
    ],
  },
  {
    slug: "locksmith",
    title: "حداد ومفتاح",
    hint: "فتح باب، تغيير كالون، وتصليح قفل",
    priceFrom: "من ١٠٠ ج",
    providers: [
      { name: "حداد الشرق", area: "الشرق", rating: "٤٫٧", jobs: "١٤٢ شغلانة" },
      { name: "مفاتيح العرب", area: "العرب", rating: "٤٫٤", jobs: "٥٣ شغلانة" },
    ],
  },
  {
    slug: "contractor",
    title: "مقاولات عامة",
    hint: "تشطيب، ترميم، توسعة، وأعمال بناء بإشراف هندسي",
    priceFrom: "معاينة مجانية",
    project: true,
    providers: [
      { name: "شركة بورسعيد للمقاولات", area: "الشرق", rating: "٤٫٧", jobs: "٦٤ مشروع" },
      { name: "مكتب النيل الهندسي", area: "العرب", rating: "٤٫٦", jobs: "٣٨ مشروع" },
      { name: "أسطى صابر للمقاولات", area: "الزهور", rating: "٤٫٣", jobs: "٢١ مشروع" },
    ],
  },
  {
    slug: "appliances",
    title: "صيانة أجهزة منزلية",
    hint: "ثلاجة، غسالة، بوتاجاز، وميكروويف",
    priceFrom: "من ١٥٠ ج",
    providers: [
      { name: "مركز الصيانة المعتمد", area: "الشرق", rating: "٤٫٦", jobs: "٣١٠ شغلانة" },
      { name: "فني أجهزة المناخ", area: "المناخ", rating: "٤٫٢", jobs: "٩٦ شغلانة" },
    ],
  },
  {
    slug: "tailor",
    title: "خياطة وترزي",
    hint: "تضييق، تطويل، تفصيل، وتصليح ملابس",
    priceFrom: "من ٥٠ ج",
    providers: [
      { name: "ترزي الشرق", area: "الشرق", rating: "٤٫٧", jobs: "١٨٩ شغلانة" },
      { name: "خياطة العرب", area: "العرب", rating: "٤٫٤", jobs: "٧٤ شغلانة" },
    ],
  },
  {
    slug: "pest",
    title: "مكافحة حشرات",
    hint: "رش، تعقيم، ومكافحة قوارض",
    priceFrom: "من ٢٥٠ ج",
    providers: [
      { name: "شركة الحماية", area: "بورسعيد", rating: "٤٫٥", jobs: "٦٧ شغلانة" },
    ],
  },
];

export const sectionBySlug = (slug: string): CitySection | undefined =>
  CITY_SECTIONS.find((section) => section.slug === slug);
