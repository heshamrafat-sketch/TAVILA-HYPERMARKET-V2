/**
 * بحث المتجر: تطبيع عربي قوي + مرادفات عربي/إنجليزي + أخطاء كتابة بسيطة.
 *
 * السبب: كل أسماء المنتجات في الكتالوج عربي، والعميل بيكتب مرة بحروف عربي
 * ومرة بالإنجليزي، ومرة يكتب الكلمة ناقصة حرف أو بحرف زيادة. البحث القديم كان
 * `includes` على نص متطبع بالحروف الكبيرة بس، فـ«جبنه» مكانتش تلاقي «جبنة»
 * و«cheese» مكانتش تلاقي «جبنة» خالص.
 *
 * القاعدة: الملف ده ما بيعملش أي تخمين على المنتج نفسه، هو بس بيوصّل كلمة
 * العميل بالكلمة اللي مكتوبة في الصف. مفيش سعر ولا صورة بتتغير من هنا.
 */

/** تطبيع نص للبحث: توحيد الهمزات والتاء المربوطة والياء، وشيل التشكيل والتطويل. */
export const normalizeSearch = (value: string | null | undefined): string =>
  (value || '')
    .toString()
    .normalize('NFKC')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '')
    .replace(/\u0640/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/[٠-٩]/g, (digit) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit)))
    .replace(/[۰-۹]/g, (digit) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(digit)))
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLocaleLowerCase('en');

/**
 * مجموعات مترادفة: نفس الحاجة بالعربي والإنجليزي. كل مجموعة بتتطبع عند التحميل،
 * فأي كلمة فيها بتفتح باقي المجموعة في الاتجاهين.
 */
const RAW_ALIAS_GROUPS: string[][] = [
  ['لبن', 'حليب', 'milk', 'laban', 'alban'],
  ['جبن', 'جبنه', 'cheese', 'gebna', 'gibna'],
  ['زبادي', 'يوجورت', 'yoghurt', 'yogurt', 'zabadi'],
  ['زبده', 'butter', 'zibda'],
  ['سمنه', 'سمن', 'ghee', 'samna'],
  ['بيض', 'egg', 'eggs', 'beid'],
  ['ارز', 'rice', 'roz', 'ruz'],
  ['مكرونه', 'معكرونه', 'pasta', 'macaroni', 'makarona', 'spaghetti'],
  ['اندومي', 'نودلز', 'noodle', 'noodles', 'indomie'],
  ['دقيق', 'طحين', 'flour'],
  ['سكر', 'sugar', 'sokkar', 'sukkar'],
  ['زيت', 'oil', 'zeit', 'zayt'],
  ['شاي', 'tea', 'shai'],
  ['قهوه', 'coffee', 'ahwa', 'qahwa', 'بن'],
  ['نسكافيه', 'nescafe', 'نسكافية'],
  ['مياه', 'ميه', 'water', 'mayya', 'مياه معدنيه'],
  ['عصير', 'juice', 'aseer', 'عصائر'],
  ['كولا', 'بيبسي', 'soda', 'cola', 'pepsi', 'coke', 'مشروب غازي'],
  ['فراخ', 'دجاج', 'chicken', 'farakh', 'دجاجه'],
  ['لحمه', 'لحم', 'meat', 'beef', 'lahma', 'لحوم'],
  ['سمك', 'fish', 'samak', 'اسماك'],
  ['جمبري', 'روبيان', 'shrimp', 'prawn'],
  ['تونة', 'tuna', 'تونس'],
  ['فول', 'beans', 'foul', 'fool'],
  ['عدس', 'lentil', 'lentils'],
  ['حمص', 'chickpea', 'hummus'],
  ['طماطم', 'بندوره', 'tomato', 'tomatoes'],
  ['بطاطس', 'بطاطا', 'potato', 'potatoes'],
  ['بصل', 'onion', 'basal'],
  ['توم', 'ثوم', 'garlic'],
  ['خيار', 'cucumber'],
  ['جزر', 'carrot', 'carrots'],
  ['ليمون', 'lemon'],
  ['تفاح', 'apple', 'apples'],
  ['موز', 'banana', 'bananas'],
  ['برتقال', 'orange', 'oranges'],
  ['عنب', 'grape', 'grapes'],
  ['مانجو', 'مانجا', 'mango'],
  ['بطيخ', 'watermelon'],
  ['فراوله', 'strawberry', 'فراولة'],
  ['عيش', 'خبز', 'bread', 'aish', 'مخبوزات'],
  ['بيتزا', 'pizza'],
  ['فطيره', 'فطائر', 'pie', 'pastry', 'معجنات'],
  ['ملح', 'salt'],
  ['فلفل', 'pepper'],
  ['كمون', 'cumin'],
  ['توابل', 'بهارات', 'spices', 'spice'],
  ['صلصه', 'صوص', 'sauce', 'ketchup', 'كاتشب'],
  ['مايونيز', 'mayonnaise', 'مايونيز'],
  ['عسل', 'honey'],
  ['مربي', 'jam', 'مربى'],
  ['طحينه', 'tahini', 'طحينة'],
  ['حلاوه', 'halva', 'حلاوة'],
  ['شوكولاته', 'شيكولاته', 'chocolate', 'شوكولاتة'],
  ['بسكويت', 'biscuit', 'cookies', 'كوكيز'],
  ['شيبسي', 'chips', 'crisps'],
  ['صابون', 'soap'],
  ['شامبو', 'shampoo'],
  ['منظف', 'detergent', 'cleaner', 'منظفات'],
  ['مسحوق غسيل', 'غسيل', 'laundry', 'منظف غسيل'],
  ['برسيل', 'persil'],
  ['اريال', 'ariel'],
  ['تايد', 'tide'],
  ['اوكسي', 'oxy', 'اوسي'],
  ['باهي', 'bahi'],
  ['فلفيتا', 'velveta', 'فيلفيتا'],
  ['منعم', 'جل غسيل', 'softener', 'downy', 'داوني'],
  ['مناديل', 'tissue', 'tissues', 'كلينكس'],
  ['حفاضات', 'بامبرز', 'diapers', 'pampers'],
  ['معجون اسنان', 'اسنان', 'toothpaste', 'سنان'],
  ['فرشاه اسنان', 'toothbrush'],
  ['مزيل عرق', 'deodorant'],
  ['كريم', 'cream', 'lotion', 'مرطب'],
  ['مجمدات', 'مجمد', 'frozen'],
  ['معلبات', 'كانز', 'canned', 'tin'],
  ['كورن فليكس', 'حبوب الافطار', 'cereal', 'cornflakes'],
  ['مكسرات', 'nuts'],
  ['فواكه مجففه', 'dried fruit'],
  ['وجبات جاهزه', 'وجبات', 'meal', 'meals', 'ساندوتش'],
  ['كافيه', 'cafe', 'coffee shop'],
  ['قهوه تركي', 'تركي', 'turkish'],
  ['شاي فتله', 'فتله', 'tea bags', 'اكياس شاي'],
  ['جهينه', 'juhayna'],
  ['المراعي', 'almarai', 'al marai'],
  ['دومتي', 'domty'],
  ['ابو عوف', 'abu auf', 'abuauf'],
  ['ليبتون', 'lipton'],
  ['دوف', 'dove'],
  ['ريجينا', 'regina'],
  ['كارفور', 'carrefour'],
  ['اوكسي', 'oxy'],
  ['شايني', 'shiny'],
  ['مولتو', 'molto'],
  ['الضحى', 'al daha', 'aldahha'],
  ['بخيره', 'bekheira'],
  ['الزعيم', 'el zaeem', 'elzaeem'],
  ['هيلثي تشويس', 'healthy choice'],
  ['الملكه', 'el maleka', 'maleka'],
  ['فيتريك', 'vitrac'],
  ['باهي', 'bahi'],
  ['امتنان', 'emtenan'],
  ['دراهم', 'darahim'],
  ['مرام', 'maram'],
  ['الساعه', 'el sa3a'],
  ['المزاج', 'el mazag'],
  ['زمزم', 'zamzam'],
  ['ريحانه', 'rehana'],
  ['المطبخ المصري', 'masry kitchen'],
  ['ايطاليانو', 'italiano'],
  ['تحضير الكافيه', 'cafe prep'],
  ['تحضير المطعم', 'restaurant prep'],
  ['حج عرفه', 'hag arafa'],
  ['برانش', 'brunch'],
  ['فيرن', 'fern'],
  ['كوكي', 'cooky', 'cookie'],
  ['ستار', 'star'],
  ['دريم', 'dream'],
  ['بيتي تروبيكانا', 'betty tropicana'],
  ['تروبيكانا', 'tropicana'],
  ['كوكاكولا', 'coca cola', 'cocacola'],
  ['سفن اب', 'seven up', '7up'],
  ['ميرندا', 'mirinda'],
  ['شويبس', 'schweppes'],
  ['نستله', 'nestle'],
  ['كادبوري', 'cadbury'],
  ['جالاكسي', 'galaxy'],
  ['كيت كات', 'kit kat'],
  ['لاييز', 'lays'],
  ['دوريتوس', 'doritos'],
  ['اولكر', 'ulker'],
  ['بيجري', 'bigry'],
  ['كلوروكس', 'clorox'],
  ['فيري', 'fairy'],
  ['بريف', 'prif'],
  ['كلين', 'clean'],
  ['سافو', 'savo'],
  ['لايف بوي', 'lifebuoy'],
  ['لوكس', 'lux'],
  ['فاين', 'fine'],
  ['سيلكت', 'select'],
  ['جونسون', 'johnson']
];

const ALIAS_GROUPS: string[][] = RAW_ALIAS_GROUPS.map((group) =>
  Array.from(
    new Set(
      group
        .map((term) => normalizeSearch(term))
        .filter((term) => term.length > 1)
    )
  )
).filter((group) => group.length > 1);

/** كلمة → أرقام المجموعات اللي فيها. الكلمة ممكن تبقى في أكتر من مجموعة. */
const ALIAS_INDEX = new Map<string, number[]>();
ALIAS_GROUPS.forEach((group, index) => {
  group.forEach((term) => {
    const existing = ALIAS_INDEX.get(term);
    if (existing) {
      if (!existing.includes(index)) existing.push(index);
    } else {
      ALIAS_INDEX.set(term, [index]);
    }
  });
});

/** كل الكلمات المكافئة لكلمة واحدة (نفسها + مرادفاتها في الاتجاهين). */
const equivalents = (term: string): string[] => {
  const out = new Set<string>([term]);
  const groups = ALIAS_INDEX.get(term);
  if (groups) {
    groups.forEach((groupIndex) => {
      ALIAS_GROUPS[groupIndex].forEach((alias) => out.add(alias));
    });
  }
  return Array.from(out);
};

/**
 * لوحة المفاتيح: العميل بيكتب الكلمة العربية وهو على كيبورد إنجليزي، فبتطلع
 * «gfk» بدل «لبن». الخريطة دي بترجّع الحروف لمكانها العربي.
 */
const LATIN_KEY_TO_ARABIC: Record<string, string> = {
  q: 'ض', w: 'ص', e: 'ث', r: 'ق', t: 'ف', y: 'غ', u: 'ع', i: 'ه', o: 'خ',
  p: 'ح', a: 'ش', s: 'س', d: 'ي', f: 'ب', g: 'ل', h: 'ا', j: 'ت', k: 'ن',
  l: 'م', z: 'ئ', x: 'ء', c: 'ؤ', v: 'ر', b: 'لا', n: 'ى', m: 'ة'
};

const layoutToArabic = (value: string): string =>
  value
    .split('')
    .map((char) => LATIN_KEY_TO_ARABIC[char] ?? char)
    .join('');

const ARABIC_TO_LATIN_KEY: Record<string, string> = {
  ض: 'q', ص: 'w', ث: 'e', ق: 'r', ف: 't', غ: 'y', ع: 'u', ه: 'i', خ: 'o',
  ح: 'p', ش: 'a', س: 's', ي: 'd', ب: 'f', ل: 'g', ا: 'h', ت: 'j', ن: 'k',
  م: 'l', ئ: 'z', ء: 'x', ؤ: 'c', ر: 'v', ى: 'n', ة: 'm', 'لا': 'b'
};

/** العكس: العميل كتب عربي والكيبورد إنجليزي، فالكلمة بقت حروف إنجليزي. */
const layoutToLatin = (value: string): string =>
  value
    .replace(/لا/g, 'b')
    .split('')
    .map((char) => ARABIC_TO_LATIN_KEY[char] ?? char)
    .join('');

const isLatinOnly = (value: string): boolean => /^[a-z0-9 ]+$/.test(value);
const isArabicOnly = (value: string): boolean => /[\u0600-\u06FF]/.test(value);

/** مسافة التعديل، مع خروج سريع لو الفرق في الطول كبير. */
const editDistance = (a: string, b: string, limit: number): number => {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > limit) return limit + 1;
  let previous = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i += 1) {
    const current = [i];
    let rowBest = i;
    for (let j = 1; j <= b.length; j += 1) {
      current[j] = Math.min(
        current[j - 1] + 1,
        previous[j] + 1,
        previous[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
      );
      if (current[j] < rowBest) rowBest = current[j];
    }
    if (rowBest > limit) return limit + 1;
    previous = current;
  }
  return previous[b.length];
};

/** مقارنة الأخطاء الكتابية بتحصل جوه نفس الحروف بس: عربي مع عربي أو إنجليزي مع إنجليزي. */
const sameScript = (a: string, b: string): boolean =>
  /[\u0600-\u06FF]/.test(a) === /[\u0600-\u06FF]/.test(b);

const fuzzyLimit = (length: number): number => {
  if (length >= 8) return 2;
  if (length >= 4) return 1;
  return 0;
};

export type SearchableProduct = {
  name: string;
  brand?: string | null;
  packSize?: string | null;
  category?: string | null;
  subcategory?: string | null;
  description?: string | null;
  variant?: string | null;
};

type PreparedDoc = {
  name: string;
  /** كل الكلمات: كلمات الصف نفسه + مرادفاتها. */
  tokens: Set<string>;
  /** كلمات الصف زي ما هي، من غير مرادفات: مقارنة الأخطاء الكتابية بتحصل عليها بس. */
  rawTokens: Set<string>;
  all: string;
};

const prepare = (item: SearchableProduct): PreparedDoc => {
  const fields = [
    item.name,
    item.brand,
    item.packSize,
    item.category,
    item.subcategory,
    item.description,
    item.variant
  ]
    .filter(Boolean)
    .map((field) => normalizeSearch(field as string))
    .filter(Boolean);

  const all = fields.join(' ');
  const tokens = new Set<string>();
  const rawTokens = new Set<string>();
  fields.forEach((field) =>
    field.split(' ').forEach((token) => {
      if (!token) return;
      tokens.add(token);
      rawTokens.add(token);
    })
  );

  // أي مرادف موجود في نص الصف بيتضاف ككلمة مكافئة، فالمنتج اللي فيه «جبنة»
  // بيتلاقى بكلمة «cheese» من غير ما نغيّر اسمه.
  tokens.forEach((token) => {
    const groups = ALIAS_INDEX.get(token);
    if (!groups) return;
    groups.forEach((groupIndex) =>
      ALIAS_GROUPS[groupIndex].forEach((alias) => tokens.add(alias))
    );
  });
  ALIAS_INDEX.forEach((_, term) => {
    if (term.includes(' ') && all.includes(term)) {
      equivalents(term).forEach((alias) => tokens.add(alias));
    }
  });

  return { name: normalizeSearch(item.name), tokens, rawTokens, all };
};

/** درجة كلمة بحث واحدة ضد صف واحد. صفر معناها مفيش تطابق. */
const scoreWord = (word: string, doc: PreparedDoc): number => {
  const variants = equivalents(word);
  let best = 0;
  for (const variant of variants) {
    // الاسم نفسه: أقوى تطابق، والفرق بين كلمة كاملة ونص كلمة مهم
    // («شاي» لازم تسبق «شايني»).
    if (doc.name === variant) {
      best = Math.max(best, 16);
    } else if (doc.name.startsWith(variant + ' ')) {
      best = Math.max(best, 13);
    } else if (doc.name.startsWith(variant)) {
      best = Math.max(best, 9);
    } else if (doc.name.includes(' ' + variant + ' ')) {
      best = Math.max(best, 8);
    } else if (doc.name.includes(variant)) {
      best = Math.max(best, 6);
    }

    if (doc.tokens.has(variant)) best = Math.max(best, 7);

    // الأخطاء الكتابية بتتقارن مع كلمات الصف نفسها. لو الكلمة اللي اتكتبت مش
    // معروفة عندنا أصلًا (يعني غالبًا مكتوبة غلط)، بنسمح بالمقارنة مع مرادفاتها
    // كمان: «chiken» توصل لـ«chicken» اللي جوه صفوف الدجاج.
    const fuzzyPool = ALIAS_INDEX.has(word) ? doc.rawTokens : doc.tokens;

    for (const token of fuzzyPool) {
      if (token === variant) continue;
      if (token.startsWith(variant)) {
        best = Math.max(best, 5);
      } else if (variant.length >= 4 && token.includes(variant)) {
        best = Math.max(best, 4);
      } else {
        const limit = fuzzyLimit(variant.length);
        if (
          limit > 0 &&
          sameScript(variant, token) &&
          Math.abs(token.length - variant.length) <= limit
        ) {
          const distance = editDistance(variant, token, limit);
          if (distance <= limit) best = Math.max(best, 4 - distance);
        }
      }
    }
  }
  return best;
};

const PREPARED = new WeakMap<object, PreparedDoc>();

const prepareCached = (item: SearchableProduct): PreparedDoc => {
  const cached = PREPARED.get(item as object);
  if (cached) return cached;
  const doc = prepare(item);
  PREPARED.set(item as object, doc);
  return doc;
};

const runSearch = <T extends SearchableProduct>(
  items: T[],
  query: string
): Array<{ item: T; score: number; index: number }> => {
  const words = query.split(' ').filter(Boolean);
  if (words.length === 0) return [];
  const scored: Array<{ item: T; score: number; index: number }> = [];
  items.forEach((item, index) => {
    const doc = prepareCached(item);
    let total = 0;
    for (const word of words) {
      const score = scoreWord(word, doc);
      if (score <= 0) return;
      total += score;
    }
    scored.push({ item, score: total, index });
  });
  // الأعلى درجة أولًا، وبعدين الاسم الأقصر (الأقرب للكلمة اللي اتكتبت).
  return scored.sort(
    (a, b) =>
      b.score - a.score ||
      normalizeSearch(a.item.name).length - normalizeSearch(b.item.name).length ||
      a.index - b.index
  );
};

/**
 * بحث المنتجات: بترجّع النتائج مرتبة بالأقرب أولًا.
 * لو مفيش نتيجة والكلمة مكتوبة بحروف إنجليزي، بتحاول تاني بعد ما ترجّع
 * الحروف لمكانها على الكيبورد العربي (والعكس).
 */
export const searchProducts = <T extends SearchableProduct>(
  items: T[],
  rawQuery: string
): T[] => {
  const query = normalizeSearch(rawQuery);
  if (!query) return items;

  let found = runSearch(items, query);
  if (found.length === 0 && isLatinOnly(query)) {
    const swapped = normalizeSearch(layoutToArabic(query));
    if (swapped && swapped !== query) found = runSearch(items, swapped);
  }
  if (found.length === 0 && isArabicOnly(query)) {
    const swapped = normalizeSearch(layoutToLatin(query));
    if (swapped && swapped !== query) found = runSearch(items, swapped);
  }

  return found.map((entry) => entry.item);
};
