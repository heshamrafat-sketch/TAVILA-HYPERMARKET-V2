/**
 * اختبار قاعدة ترتيب الأقسام (src/sections/categoryOrder.ts).
 * التشغيل: node --experimental-strip-types tests/categoryOrder.test.mjs
 *
 * الأسماء هنا هي أسماء الأقسام الحقيقية اللي المتجر بيعرضها (شجرة الأقسام
 * المدموجة)، مش أسماء الكتالوج القديمة.
 */
import assert from 'node:assert/strict';
import {
  DAILY_NEEDS_ORDER,
  ROTATION_WINDOW_MS,
  buildCategoryOrder,
  categoryRotationBucket
} from '../src/sections/categoryOrder.ts';

const categories = [
  'الملابس والأزياء والأحذية والحقائب',
  'الأثاث والمفروشات والديكور',
  'الماركت والاحتياجات اليومية',
  'الأطفال والرضع',
  'المنزل والمنظفات والأدوات المنزلية',
  'الأدوات والصيانة والسيارات',
  'الإكسسوارات والهدايا',
  'الحيوانات الأليفة',
  'التعليم والمكتبات والألعاب',
  'المطاعم والوجبات الجاهزة',
  'الصحة والعناية الشخصية والتجميل',
  'الإلكترونيات والموبايلات والأجهزة',
  'التوريدات والجملة والمصانع',
  'الزهور والنباتات'
];

// نفس حسابات المتجر: القسم بياخد أعلى مؤشر في أعضائه، واللي مالوش مؤشر ٥٠٠.
const baseScores = {
  'الإلكترونيات والموبايلات والأجهزة': 990,
  'الصحة والعناية الشخصية والتجميل': 945,
  'الملابس والأزياء والأحذية والحقائب': 910,
  'الأطفال والرضع': 835,
  'الإكسسوارات والهدايا': 760,
  'الماركت والاحتياجات اليومية': 500,
  'المطاعم والوجبات الجاهزة': 500,
  'المنزل والمنظفات والأدوات المنزلية': 690,
  'الأثاث والمفروشات والديكور': 500,
  'الأدوات والصيانة والسيارات': 500,
  'الحيوانات الأليفة': 500,
  'التعليم والمكتبات والألعاب': 500,
  'التوريدات والجملة والمصانع': 500,
  'الزهور والنباتات': 500
};

const nowMs = Date.UTC(2026, 11, 11, 12, 0, 0);
const base = {
  categories,
  baseScores,
  interestScores: {},
  areaStockRatio: {},
  nowMs
};

const order = (patch = {}) =>
  buildCategoryOrder({ ...base, ...patch }).map((entry) => entry.name);

// ١) الاحتياجات اليومية دايمًا الأول وبنفس الترتيب.
const fresh = order();
assert.deepEqual(
  fresh.slice(0, DAILY_NEEDS_ORDER.length),
  DAILY_NEEDS_ORDER,
  'الاحتياجات اليومية لازم تكون في الأول بترتيبها الثابت'
);

// ٢) الترتيب مش فاضي ولا فيه تكرار، وكل الأقسام موجودة.
assert.equal(fresh.length, categories.length);
assert.equal(new Set(fresh).size, categories.length);

// ٣) الزائر الجديد بياخد ترتيب معقول: أعلى مبيعًا في السوق بيطلع قبل غيره.
const tail = fresh.slice(DAILY_NEEDS_ORDER.length);
assert.ok(
  tail.indexOf('الإلكترونيات والموبايلات والأجهزة') <= 2,
  'أعلى الأقسام مبيعًا لازم يطلع من أول الأقسام الباقية للزائر الجديد'
);
assert.ok(
  tail.indexOf('الصحة والعناية الشخصية والتجميل') <
    tail.indexOf('الزهور والنباتات'),
  'مؤشر السوق لازم يفرق بين الأقسام'
);

// ٤) نفس الفترة = نفس الترتيب لكل الزوار.
assert.deepEqual(order(), fresh, 'نفس الفترة لازم تدي نفس الترتيب');
assert.deepEqual(
  order({ nowMs: nowMs + 60 * 1000 }),
  fresh,
  'جوّه نفس فترة الدوران الترتيب مايتحركش'
);

// ٥) أول ما الفترة تتغير، ترتيب الأقسام الباقية يتغير واليوميات زي ما هي.
const nextWindow = order({ nowMs: nowMs + ROTATION_WINDOW_MS });
assert.notEqual(
  categoryRotationBucket(nowMs),
  categoryRotationBucket(nowMs + ROTATION_WINDOW_MS)
);
assert.notDeepEqual(
  nextWindow.slice(DAILY_NEEDS_ORDER.length),
  tail,
  'الدوران لازم يغيّر ترتيب الأقسام الباقية'
);
assert.deepEqual(nextWindow.slice(0, DAILY_NEEDS_ORDER.length), DAILY_NEEDS_ORDER);

// ٦) اهتمام العميل بيرفع قسمه لفوق من غير ما يلمس اليوميات.
const interested = order({
  interestScores: { 'الأثاث والمفروشات والديكور': 600 }
});
assert.ok(
  interested.indexOf('الأثاث والمفروشات والديكور') <
    fresh.indexOf('الأثاث والمفروشات والديكور'),
  'القسم اللي العميل مهتم بيه لازم يطلع قبل مكانه القديم'
);
assert.equal(
  interested[DAILY_NEEDS_ORDER.length],
  'الأثاث والمفروشات والديكور',
  'اهتمام قوي بيحط القسم أول واحد بعد اليوميات'
);
assert.deepEqual(interested.slice(0, DAILY_NEEDS_ORDER.length), DAILY_NEEDS_ORDER);

// ٧) اهتمام ضعيف (فتحة واحدة) مش كفاية تحرك القسم للمقدمة.
const weakInterest = order({
  interestScores: { 'الزهور والنباتات': 40 }
});
assert.equal(
  weakInterest.indexOf('الزهور والنباتات'),
  fresh.indexOf('الزهور والنباتات'),
  'فتحة واحدة مش المفروض ترفع القسم'
);

// ٨) توفر القسم في منطقة العميل بيدفع للأمام، ومش بيقلب الترتيب لوحده.
const area = order({ areaStockRatio: { 'الزهور والنباتات': 1 } });
assert.ok(area.indexOf('الزهور والنباتات') <= fresh.indexOf('الزهور والنباتات'));
assert.deepEqual(area.slice(0, DAILY_NEEDS_ORDER.length), DAILY_NEEDS_ORDER);

console.log('categoryOrder: كل الاختبارات نجحت');
