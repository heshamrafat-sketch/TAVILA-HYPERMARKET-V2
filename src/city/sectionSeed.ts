// بذرة أولية لشجرة الأقسام. تُستخدم مرة واحدة لو المخزن فاضي بس؛ بعد كده كل حاجة تُدار من اللوحة.
// كل البيانات دي تجريبية ومعلَّم عليها كده في الصفحات.

export type SeedPlace = [string, string, string, boolean, boolean, string, string?];
export type SeedSection = {
  slug: string;
  title: string;
  tagline: string;
  // سطر قصير لبطاقة القسم في شبكة /city، بيقعد في سطر واحد على الموبايل.
  short: string;
  monogram: string;
  placeLabel: string;
  pageRole?: "restaurants" | "pharmacies";
  places: SeedPlace[];
};

export type SeedProvider = [string, string, string, string];
export type SeedTrade = {
  slug: string;
  title: string;
  hint: string;
  // السعر والمزودون بيتشالوا من البذرة: مفيش صنايعي ولا سعر حقيقي لسه،
  // والصفحة بتعرض الطلب بس لحد ما يتأكد صنايعي.
  priceFrom?: string;
  project?: boolean;
  providers?: SeedProvider[];
};

export const SEED_SECTIONS: SeedSection[] = [
  {
    slug: "restaurants",
    title: "المطاعم",
    tagline: "أكل جاهز من مطاعم المدينة، مع التوصيل أو الاستلام.",
    short: "أكل جاهز للتوصيل",
    monogram: "مط",
    placeLabel: "مطعم",
    pageRole: "restaurants",
    places: [
      ["مطعم أبو علي", "sharq", "١١ ص – ٢ ص", true, true, "+20663400001", "أسماك ومشويات"],
      ["كشري التحرير", "arab", "١٠ ص – ١٢ م", true, true, "+20663400002", "كشري وطواجن"],
      ["بيتزا بورفؤاد", "portfouad", "١٢ م – ١ ص", false, true, "+20663400003", "بيتزا وعجائن"],
      ["فول وطعمية الصباح", "manakh", "٦ ص – ١٢ م", true, false, "+20663400004", "فطار مصري"],
    ],
  },
  {
    slug: "pharmacies",
    title: "الصيدليات",
    tagline: "صيدلية قريبة، دواء متوفر، وتوصيل للبيت.",
    short: "دواء وتوصيل للبيت",
    monogram: "صي",
    placeLabel: "صيدلية",
    pageRole: "pharmacies",
    places: [
      ["صيدلية النور", "sharq", "٢٤ ساعة", true, true, "+20663400011"],
      ["صيدلية الرحمة", "arab", "٩ ص – ١ ص", true, true, "+20663400012"],
      ["صيدلية بورفؤاد المركزية", "portfouad", "٩ ص – ١١ م", false, false, "+20663400013"],
      ["صيدلية المناخ", "manakh", "٢٤ ساعة", true, true, "+20663400014", "خدمة مناوبة"],
    ],
  },
  {
    slug: "hospitals",
    title: "المستشفيات والعيادات",
    tagline: "طوارئ، عيادات خارجية، وأرقام الحجز.",
    short: "طوارئ ٢٤ ساعة",
    monogram: "مست",
    placeLabel: "مستشفى / عيادة",
    places: [
      ["مستشفى بورسعيد العام", "sharq", "٢٤ ساعة", true, false, "+20663400021", "طوارئ"],
      ["مستشفى النيل التخصصي", "arab", "٢٤ ساعة", true, false, "+20663400022", "طوارئ وعمليات"],
      ["عيادات الزهور", "zohour", "٤ م – ١٠ م", false, false, "+20663400023", "باطنة وأطفال"],
      ["مركز المناخ الطبي", "manakh", "١٠ ص – ٨ م", true, false, "+20663400024", "أشعة وتحاليل"],
    ],
  },
  {
    slug: "labs",
    title: "المعامل والتحاليل",
    tagline: "تحاليل من البيت أو من المعمل، والنتيجة على الموبايل.",
    short: "سحب من البيت",
    monogram: "مع",
    placeLabel: "معمل",
    places: [
      ["معمل البرج", "sharq", "٨ ص – ١٠ م", true, true, "+20663400031", "سحب من البيت"],
      ["معمل المختبر", "arab", "٨ ص – ٩ م", true, false, "+20663400032"],
      ["معمل بورفؤاد", "portfouad", "٩ ص – ٨ م", false, false, "+20663400033"],
    ],
  },
  {
    slug: "bakeries",
    title: "المخابز",
    tagline: "خبز طازج كل يوم، وحلويات وفينو للمناسبات.",
    short: "حلويات وفينو",
    monogram: "مخ",
    placeLabel: "مخبز",
    places: [
      ["مخبز الصفا", "sharq", "٦ ص – ٩ م", true, true, "+20663400041", "خبز بلدي"],
      ["مخبز الحرية", "arab", "٦ ص – ١٠ م", true, false, "+20663400042"],
      ["حلواني بورفؤاد", "portfouad", "٩ ص – ١٢ م", false, true, "+20663400043", "تورت وحلويات"],
    ],
  },
  {
    slug: "butchers",
    title: "الجزارة والدواجن",
    tagline: "لحمة تُقطّع على طلبك، وفراخ طازة بالكيلو.",
    short: "تتقطع على طلبك",
    monogram: "جز",
    placeLabel: "جزارة",
    places: [
      ["جزارة الحاج سيد", "sharq", "٨ ص – ١٠ م", true, true, "+20663400051", "تقطيع مجاني"],
      ["فراخ النيل", "arab", "٧ ص – ٩ م", true, true, "+20663400052"],
      ["جزارة بورفؤاد", "portfouad", "٨ ص – ٨ م", false, false, "+20663400053"],
    ],
  },
  {
    slug: "produce",
    title: "الخضار والفاكهة",
    tagline: "خضار اليوم بالكيلو، مع اختيار الجودة قبل الطلب.",
    short: "بالكيلو كل يوم",
    monogram: "خض",
    placeLabel: "محل خضار",
    places: [
      ["خضار الشرق", "sharq", "٦ ص – ١٠ م", true, true, "+20663400061"],
      ["فاكهة المناخ", "manakh", "٧ ص – ١١ م", true, true, "+20663400062"],
      ["خضار العرب", "arab", "٦ ص – ٩ م", true, false, "+20663400063"],
    ],
  },
  {
    slug: "gas",
    title: "أنابيب الغاز",
    tagline: "اسطوانة غاز تُطلب وتوصل للبيت في نفس اليوم.",
    short: "توصيل في نفس اليوم",
    monogram: "غا",
    placeLabel: "موزع غاز",
    places: [
      ["موزع غاز الشرق", "sharq", "٨ ص – ٨ م", true, true, "+20663400071", "توصيل داخل الحي"],
      ["موزع غاز بورفؤاد", "portfouad", "٩ ص – ٧ م", false, true, "+20663400072"],
    ],
  },
  {
    slug: "laundry",
    title: "المغسلة والتنظيف الجاف",
    tagline: "غسيل وكوي وتنظيف جاف، مع استلام وتوصيل.",
    short: "استلام وتوصيل",
    monogram: "مغ",
    placeLabel: "مغسلة",
    places: [
      ["مغسلة الياسمين", "sharq", "٨ ص – ١٠ م", true, true, "+20663400081", "كوي بالقطعة"],
      ["دراي كلين العرب", "arab", "٩ ص – ٩ م", true, true, "+20663400082"],
      ["مغسلة المناخ", "manakh", "٨ ص – ٨ م", false, false, "+20663400083"],
    ],
  },
  {
    slug: "gyms",
    title: "الجيم والرياضة",
    tagline: "جيم قريب، مواعيده، والاشتراك الشهري.",
    short: "اشتراكات شهرية",
    monogram: "جم",
    placeLabel: "جيم",
    places: [
      ["جيم بورسعيد الرياضي", "sharq", "٦ ص – ١٢ م", true, false, "+20663400091", "اشتراك شهري"],
      ["فتنس العرب", "arab", "٨ ص – ١١ م", true, false, "+20663400092"],
    ],
  },
  {
    slug: "stationery",
    title: "مكتبات ومدارس",
    tagline: "كشاكيل وأدوات مدرسية وتصوير مستندات.",
    short: "كشاكيل وتصوير",
    monogram: "مكت",
    placeLabel: "مكتبة",
    places: [
      ["مكتبة الطالب", "sharq", "٩ ص – ١٠ م", true, true, "+20663400101", "تصوير وطباعة"],
      ["مكتبة بورفؤاد", "portfouad", "٩ ص – ٩ م", false, false, "+20663400102"],
    ],
  },
  {
    slug: "mobiles",
    title: "الموبايلات والإكسسوارات",
    tagline: "موبايل جديد أو مستعمل، شاشة وجراب وصيانة.",
    short: "صيانة وشاشات",
    monogram: "موب",
    placeLabel: "محل موبايلات",
    places: [
      ["موبايل الشرق", "sharq", "١٠ ص – ١١ م", true, true, "+20663400111", "صيانة فورية"],
      ["إكسسوارات العرب", "arab", "١٠ ص – ١٠ م", true, false, "+20663400112"],
    ],
  },
  {
    slug: "car-service",
    title: "قطع غيار سيارات",
    tagline: "قطع غيار، كهرباء سيارات، وبنشر وخدمة سريعة.",
    short: "جديد واستيراد وورش",
    monogram: "سي",
    placeLabel: "ورشة / محل",
    places: [
      ["ورشة النصر", "manakh", "٨ ص – ٨ م", true, false, "+20663400121", "ميكانيكا وكهرباء"],
      ["بنشر بورفؤاد", "portfouad", "٢٤ ساعة", true, false, "+20663400122"],
      ["قطع غيار الشرق", "sharq", "٩ ص – ٩ م", true, false, "+20663400123"],
    ],
  },
  {
    slug: "hardware",
    title: "أدوات وعُدد",
    tagline: "عُدد وأدوات وسباكة وكهرباء منزلية.",
    short: "سباكة وكهرباء وعُدد",
    monogram: "عد",
    placeLabel: "محل أدوات",
    places: [
      ["عُدد الشرق", "sharq", "٨ ص – ٩ م", true, false, "+20663400131"],
      ["أدوات المناخ", "manakh", "٩ ص – ٩ م", true, true, "+20663400132"],
    ],
  },
  {
    slug: "decor",
    title: "الديكور والتشطيبات",
    tagline: "مكاتب ديكور وورش تشطيب: تشوف شغلهم قبل ما تطلب.",
    short: "شوف الشغل الأول",
    monogram: "ديك",
    placeLabel: "مكتب ديكور",
    places: [
      ["استوديو الديكور الحديث", "sharq", "١٠ ص – ٨ م", true, true, "+20663400141", "تشطيب شقق — صور أعمال متاحة"],
      ["بيت النيل للديكور", "arab", "١٠ ص – ٩ م", true, false, "+20663400142", "جبس ودهانات وورق حائط"],
      ["ورشة الزهور للتشطيبات", "zohour", "٩ ص – ٧ م", false, false, "+20663400143", "نجارة وستائر"],
    ],
  },
  {
    slug: "curtains",
    title: "الستائر والأقمشة",
    tagline: "ستائر تفصيل، أقمشة، وتركيب على المقاس.",
    short: "تفصيل وتركيب",
    monogram: "ست",
    placeLabel: "محل أقمشة",
    places: [
      ["أقمشة الشرق", "sharq", "١٠ ص – ٩ م", true, false, "+20663400151", "تفصيل وتركيب"],
      ["ستائر المناخ", "manakh", "١٠ ص – ٨ م", true, true, "+20663400152"],
    ],
  },
  {
    slug: "pets",
    title: "مستلزمات الحيوانات",
    tagline: "أكل قطط وكلاب، رمل، وإكسسوارات، مع التوصيل.",
    short: "أكل قطط وكلاب",
    monogram: "حيو",
    placeLabel: "محل مستلزمات",
    places: [
      ["بيت الحيوانات", "sharq", "١٠ ص – ١٠ م", true, true, "+20663400161", "أكل قطط وكلاب"],
      ["ركن القطط", "arab", "١٠ ص – ٩ م", true, true, "+20663400162", "رمل وأكل ومستلزمات"],
      ["مستلزمات بورفؤاد للحيوانات", "portfouad", "٩ ص – ٨ م", false, true, "+20663400163"],
    ],
  },
];

export const SEED_TRADES: SeedTrade[] = [
  {
    slug: "plumber",
    title: "سباك",
    hint: "تسريب، سيفون، تركيب خلاط أو سخان",
  },
  {
    slug: "carpenter",
    title: "نجار",
    hint: "باب، دولاب، إصلاح عفش، وتركيب",
  },
  {
    slug: "electrician",
    title: "كهربائي",
    hint: "لوحة كهرباء، بريزة، إنارة، وأعطال",
  },
  {
    slug: "dish",
    title: "فني دش",
    hint: "تركيب دش، ضبط إشارة، ورسيفر",
  },
  {
    slug: "ac",
    title: "تكييف وتبريد",
    hint: "تركيب، صيانة، وشحن فريون",
  },
  {
    slug: "painter",
    title: "نقاش ودهانات",
    hint: "دهان شقة، ورق حائط، ومعجون",
  },
  {
    slug: "aluminium",
    title: "ألومنيوم وزجاج",
    hint: "شبك، زجاج مكسور، وباب ألومنيوم",
  },
  {
    slug: "moving",
    title: "نقل وتركيب عفش",
    hint: "نقل شقة، فك وتركيب، وتغليف",
  },
  {
    slug: "locksmith",
    title: "حداد ومفتاح",
    hint: "فتح باب، تغيير كالون، وتصليح قفل",
  },
  {
    slug: "contractor",
    title: "مقاولات عامة",
    hint: "تشطيب، ترميم، توسعة، وأعمال بناء بإشراف هندسي",
    project: true,
  },
  {
    slug: "appliances",
    title: "صيانة أجهزة منزلية",
    hint: "ثلاجة، غسالة، بوتاجاز، وميكروويف",
  },
  {
    slug: "tailor",
    title: "خياطة وترزي",
    hint: "تضييق، تطويل، تفصيل، وتصليح ملابس",
  },
  {
    slug: "pest",
    title: "مكافحة حشرات",
    hint: "رش، تعقيم، ومكافحة قوارض",
  },
];
