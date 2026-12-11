/**
 * اختبارات تنضيف أسماء المناطق ومطابقتها بقواعد الرسوم.
 *
 * المشروع مفيهوش مشغّل اختبارات، فده سكربت عادي. طريقة التشغيل:
 *   npx sucrase ./src/lib -d ./.tmp-test --transforms typescript,imports
 *   printf '%s\n' '{"type":"commonjs"}' > ./.tmp-test/package.json
 *   printf '%s\n' '"use strict";' 'Object.defineProperty(exports, "__esModule", { value: true });' \
 *     'exports.hasConfiguredSupabase = false;' \
 *     'exports.supabase = { rpc: async () => ({ data: null, error: null }) };' \
 *     > ./.tmp-test/supabase.js
 *   node tests/deliveryFeeRules.test.cjs
 *   rm -rf ./.tmp-test
 */
const m = require('../.tmp-test/deliveryFeeRules.js');
const rules = m.mapAreaRules([
  { area_name: 'الضواحي', flat_fee: 35, is_deliverable: true },
  { area_name: 'الشرق', flat_fee: 35, is_deliverable: true },
  { area_name: 'العرب', flat_fee: 35, is_deliverable: true },
  { area_name: 'المناخ', flat_fee: 35, is_deliverable: true },
  { area_name: 'الزهور', flat_fee: 35, is_deliverable: true },
  { area_name: 'السلام', flat_fee: 35, is_deliverable: true },
  { area_name: 'الحي الإماراتي', flat_fee: 40, is_deliverable: true },
  { area_name: 'بورفؤاد', flat_fee: 40, is_deliverable: true },
  { area_name: 'الفيروز', flat_fee: 45, is_deliverable: true },
  { area_name: 'الجنوب', flat_fee: null, is_deliverable: false },
  { area_name: 'الغرب', flat_fee: null, is_deliverable: false },
  { area_name: 'شرق بورسعيد', flat_fee: null, is_deliverable: false },
]);
const cases = [
  ['fee الضواحي', m.feeForAreaName(rules, 'الضواحي'), 35],
  ['fee حي الضواحي (saved address)', m.feeForAreaName(rules, 'حي الضواحي'), 35],
  ['fee مدينة بورفؤاد', m.feeForAreaName(rules, 'مدينة بورفؤاد'), 40],
  ['fee بورفؤاد', m.feeForAreaName(rules, 'بورفؤاد'), 40],
  ['fee الشرق stays 35', m.feeForAreaName(rules, 'الشرق'), 35],
  ['fee شرق بورسعيد null', m.feeForAreaName(rules, 'شرق بورسعيد'), null],
  ['excluded شرق بورسعيد', m.isAreaExcluded(rules, 'شرق بورسعيد'), true],
  ['excluded الغرب', m.isAreaExcluded(rules, 'الغرب'), true],
  ['fee الغرب null', m.feeForAreaName(rules, 'الغرب'), null],
  ['old name غرب بورسعيد has no rule', m.feeForAreaName(rules, 'غرب بورسعيد'), null],
  ['سلام مصر no row', m.feeForAreaName(rules, 'سلام مصر'), null],
  ['سلام مصر not excluded flag', m.isAreaExcluded(rules, 'سلام مصر'), false],
  ['fee الحي الإماراتي', m.feeForAreaName(rules, 'الحي الإماراتي'), 40],
  ['norm حي الضواحي', m.normalizeAreaName('حي الضواحي'), 'الضواحي'],
  ['norm مدينة  بورفؤاد', m.normalizeAreaName('مدينة  بورفؤاد'), 'بورفؤاد'],
  ['norm الحي الإماراتي untouched', m.normalizeAreaName('الحي الإماراتي'), 'الحي الإماراتي'],
  ['norm الشرق untouched', m.normalizeAreaName('الشرق'), 'الشرق'],
  ['norm bare حي', m.normalizeAreaName('حي'), ''],
  ['norm harakat', m.normalizeAreaName('الضَّواحي'), 'الضواحي'],
];
let pass = 0;
for (const [l, got, want] of cases) { const ok = got === want; if (ok) pass += 1; console.log(ok ? 'PASS' : 'FAIL', l, '->', JSON.stringify(got), 'want', JSON.stringify(want)); }
console.log(`${pass}/${cases.length} passed`);
