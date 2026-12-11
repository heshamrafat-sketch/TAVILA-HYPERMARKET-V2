// كاناري بوابة المدير: بيبعت محاولة دخول مرفوضة عن قصد ويتأكد إن النظام
// شغال، من غير ما يزعج صاحب المتجر بإيميل.
//
// القاعدة: الكاناري ما بيشتغلش من غير علامة الاختبار. لو العلامة مش موجودة
// بيقف ويرجع خطأ بدل ما يبعت محاولة تتحسب حركة حقيقية وتوصل إيميل.
//
// الاستخدام:
//   SUPABASE_URL=... SUPABASE_ANON_KEY=... TAVILA_TEST_MARKER=... \
//     node scripts/canary-manager.mjs
//
// العلامة هي نفس السر TEST_MARKER اللي في إعدادات دالة gm-unlock،
// والهيدر x-tavila-test هو اللي الدالة بتقراه. أي محاولة من غيره
// بتتسجل حركة حقيقية وبتنبّه صاحب المتجر.

const url = (process.env.SUPABASE_URL || '').replace(/\/+$/, '');
const anon = process.env.SUPABASE_ANON_KEY || '';
const marker = process.env.TAVILA_TEST_MARKER || '';

if (!url || !anon) {
  console.error('لازم SUPABASE_URL و SUPABASE_ANON_KEY');
  process.exit(1);
}
if (!marker) {
  console.error('لازم TAVILA_TEST_MARKER: الكاناري مش بيبعت محاولة من غير علامة الاختبار');
  process.exit(1);
}

const res = await fetch(`${url}/functions/v1/gm-unlock`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    apikey: anon,
    Authorization: `Bearer ${anon}`,
    'x-tavila-test': marker,
  },
  body: JSON.stringify({
    action: 'redeem_code',
    linkToken: `canary-${Date.now()}`,
    code: '000000',
    device: 'agent-test',
  }),
});

const body = await res.json().catch(() => ({}));
console.log(JSON.stringify({ status: res.status, body }));
// الرد المتوقع: رفض بسبب لينك مش موجود. المهم إنه رد، وإن السجل اتكتب
// بعلامة اختبار ومن غير إيميل.
process.exit(body && body.error === 'bad_link' ? 0 : 2);
