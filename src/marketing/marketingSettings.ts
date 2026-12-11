/**
 * إعدادات الطبقة التسويقية: نص الشريط العلوي ونص المشاركة.
 *
 * القاعدة اللي بنيت عليها الملفات دي: مفيش نص تسويقي في الكود بيوعد بحاجة
 * المتجر مش بيعملها. مفيش نسبة خصم، مفيش عدّاد وقت، مفيش «آخر كمية».
 * اللي بيتعرض إما حقيقة في المتجر نفسه (الدفع عند الاستلام، التوصيل،
 * المنتجات اللي شافها الزائر، عرض شغال فعلاً من محرك العروض)،
 * أو نص كتبه صاحب المتجر بنفسه هنا.
 */

export type MarketingSettings = {
  /** الشريط العلوي يظهر ولا لأ. */
  announcementEnabled: boolean;
  /** نص يكتبه صاحب المتجر بنفسه. فاضي = الشريط بيقول الحقيقة الافتراضية. */
  announcementText: string;
  /** النص اللي بيتبعت مع لينك المتجر لما العميل يشاركه. */
  shareMessage: string;
};

export const MARKETING_SETTINGS_KEY = 'tavila-marketing-settings-v1';

export const DEFAULT_MARKETING_SETTINGS: MarketingSettings = {
  announcementEnabled: true,
  announcementText: '',
  shareMessage:
    'تافيلا: سوق إلكتروني في بورسعيد، توصيل لباب البيت والدفع عند الاستلام.'
};

const readStored = (): Partial<MarketingSettings> | null => {
  try {
    const raw = window.localStorage.getItem(MARKETING_SETTINGS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object') return null;
    return parsed as Partial<MarketingSettings>;
  } catch {
    return null;
  }
};

export const readMarketingSettings = (): MarketingSettings => {
  const stored = readStored();
  if (!stored) return { ...DEFAULT_MARKETING_SETTINGS };
  return {
    announcementEnabled:
      typeof stored.announcementEnabled === 'boolean'
        ? stored.announcementEnabled
        : DEFAULT_MARKETING_SETTINGS.announcementEnabled,
    announcementText:
      typeof stored.announcementText === 'string'
        ? stored.announcementText
        : DEFAULT_MARKETING_SETTINGS.announcementText,
    shareMessage:
      typeof stored.shareMessage === 'string' && stored.shareMessage.trim() !== ''
        ? stored.shareMessage
        : DEFAULT_MARKETING_SETTINGS.shareMessage
  };
};

export const saveMarketingSettings = (
  patch: Partial<MarketingSettings>
): MarketingSettings => {
  const next: MarketingSettings = { ...readMarketingSettings(), ...patch };
  try {
    window.localStorage.setItem(MARKETING_SETTINGS_KEY, JSON.stringify(next));
  } catch {
    /* التخزين مش متاح */
  }
  return next;
};
