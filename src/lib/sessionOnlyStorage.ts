/**
 * ذاكرة الجلسة: مكان واحد لأي حاجة محتاجة تفضل طول ما الصفحة شغالة، ومش
 * بتتخزن على الجهاز خالص.
 *
 * ليه: اللي بيتكتب في localStorage أو sessionStorage بيبقى موجود في المتصفح
 * بعد ما الصفحة تتقفل، وأي حد يفتح المتصفح ده (أو ياخد نسخة من بياناته) بيشوفه.
 * وكان فيه هناك أسماء عملاء وأرقامهم وعناوينهم وإحداثياتهم، وشكاوى وملاحظات
 * كول سنتر، وملفات شركاء فيها الرقم القومي والسجل التجاري ورخص بالصور،
 * وباسوردات نص صريح، ورقم كارت وتاريخه.
 *
 * القاعدة: اللي لازم يفضل بعد ما الصفحة تتقفل، مكانه السيرفر بقواعد وصول،
 * مش المتصفح. واللي محتاجه الصفحة وهي شغالة، مكانه هنا.
 *
 * الواجهة نفس واجهة التخزين (get/set/remove) عشان الكود القديم يتغيّر بأقل
 * تعديل ممكن، لكن اللي بيتكتب هنا بيروح للذاكرة بس ومش بيمس أي storage.
 */

const memory = new Map<string, string>();

export const sessionOnlyGet = (key: string): string | null =>
  memory.has(key) ? (memory.get(key) as string) : null;

export const sessionOnlySet = (key: string, value: string): void => {
  memory.set(key, value);
};

export const sessionOnlyRemove = (key: string): void => {
  memory.delete(key);
};

/**
 * مفاتيح كانت بتتخزن على الجهاز وفيها بيانات شخصية أو أسرار.
 * بتتمسح من كل متصفح أول ما التطبيق يقوم، عشان اللي اتخزن قبل التحديث
 * مايفضلش قاعدة بيانات مفتوحة على أجهزة الناس.
 */
export const LEGACY_PERSONAL_STORAGE_KEYS: string[] = [
  // حساب العميل: اسم وإيميل وباسورد وعنوان وتليفون
  'tavila-customer-sub',
  // طلبات العملاء: اسم وتليفون وعنوان وإحداثيات
  'tavila-customer-orders',
  // سجل التوصيل: بيانات العميل والمندوب
  'tavila-delivery-orders',
  // شكاوى العملاء وملاحظات الكول سنتر
  'tavila-cc-complaints',
  'tavila-cc-logs',
  // نسخة قديمة من طلبات «اطلب صنايعي»: اسم ورقم وعنوان
  'tavila_service_requests_v1',
  // ملفات الشركاء وموظفي الكول سنتر: باسورد وصور مستندات base64
  'tavila-partner-records',
  'tavila-cc-partners',
  // برنامج الشركاء: طلبات وأرقام وحسابات وجلسة
  'tavila-partner-program-apps-v1',
  'tavila-partner-accounts-v1',
  'tavila-partner-session-v1',
  'tavila-merchant-session',
  // العنوان المحفوظ وإحداثيات الموقع
  'tavila-saved-delivery-profile-v1',
  'tavila-customer-location',
  // بيانات الدفع
  'tavila-card-number',
  'tavila-card-expiry',
  'tavila-wallet-instapay-phone',
  'tavila-other-payment-text',
  // اشتراك مؤقت
  'tavila-temp-subscription'
];

/** توكن جلسة Supabase فيه إيميل صاحب الحساب وتوكن طويل الأمد. */
const SUPABASE_SESSION_KEY = /^sb-.*-auth-token$/;

const removeFrom = (storage: Storage | null, key: string): void => {
  if (!storage) return;
  try {
    storage.removeItem(key);
  } catch {
    // التخزين ممكن يكون مقفول (وضع خاص). مفيش حاجة نقدر نعملها.
  }
};

const readStorage = (kind: 'local' | 'session'): Storage | null => {
  try {
    return kind === 'local' ? window.localStorage : window.sessionStorage;
  } catch {
    return null;
  }
};

/**
 * بتمسح كل المفاتيح القديمة اللي كانت فيها بيانات شخصية أو أسرار.
 * بتتنادى مرة واحدة عند بداية التطبيق، وبتشتغل كل مرة: مفيش علامة "اتعملت
 * قبل كده"، لأن المسح رخيص ومفيش سبب يخلي نسخة قديمة تفضل لو رجعت تاني.
 */
export const purgeLegacyPersonalStorage = (): void => {
  if (typeof window === 'undefined') return;

  const local = readStorage('local');
  const session = readStorage('session');

  LEGACY_PERSONAL_STORAGE_KEYS.forEach((key) => {
    removeFrom(local, key);
    removeFrom(session, key);
  });

  // أي توكن جلسة Supabase قديم اتخزن على الجهاز بيتمسح، والجلسة الجديدة
  // بتتحفظ في sessionStorage بس (شوف src/lib/supabase.ts).
  if (local) {
    try {
      const stale: string[] = [];
      for (let index = 0; index < local.length; index += 1) {
        const key = local.key(index);
        if (key && SUPABASE_SESSION_KEY.test(key)) stale.push(key);
      }
      stale.forEach((key) => removeFrom(local, key));
    } catch {
      // التخزين مقفول
    }
  }
};
