// إعدادات المنصة المشتركة بين الواجهة ولوحة الإدارة.
// المصدر الوحيد للحقيقة هو نفس الكائن الذي تحفظه لوحة الإدارة في localStorage،
// حتى تظهر قيمة العمولة في مكان واحد ويعدّلها المدير العام من تبويب الأرباح.
export const ADMIN_SETTINGS_STORAGE_KEY = 'tavila_unified_control_center_v1';

export const PLATFORM_COMMISSION_DEFAULT = 0;

// مفيش حد أدنى للطلب: الرقم ده كان مخترع في الكود واتشال. أي حد أدنى
// مستقبلي لازم ييجي من إعدادات اللوحة اللي هو بيديرها، مش من الكود.

export type PlatformSettings = {
  platformCommissionRate: number;
  platformCommissionUpdatedAt: string | null;
};

export const normalizeCommissionRate = (value: unknown): number => {
  const parsed = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(parsed) || parsed < 0) return PLATFORM_COMMISSION_DEFAULT;
  return Math.min(Number(parsed.toFixed(2)), 100);
};

export const readPlatformSettings = (): PlatformSettings => {
  const fallback: PlatformSettings = {
    platformCommissionRate: PLATFORM_COMMISSION_DEFAULT,
    platformCommissionUpdatedAt: null
  };
  try {
    const raw = localStorage.getItem(ADMIN_SETTINGS_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<PlatformSettings>;
    return {
      platformCommissionRate: normalizeCommissionRate(
        parsed.platformCommissionRate ?? PLATFORM_COMMISSION_DEFAULT
      ),
      platformCommissionUpdatedAt: parsed.platformCommissionUpdatedAt ?? null
    };
  } catch {
    return fallback;
  }
};

export const writePlatformSettings = (patch: Partial<PlatformSettings>): PlatformSettings => {
  const current = readPlatformSettings();
  const next: PlatformSettings = {
    platformCommissionRate: normalizeCommissionRate(
      patch.platformCommissionRate ?? current.platformCommissionRate
    ),
    platformCommissionUpdatedAt: new Date().toISOString()
  };
  try {
    const raw = localStorage.getItem(ADMIN_SETTINGS_STORAGE_KEY);
    const existing = raw ? JSON.parse(raw) : {};
    localStorage.setItem(
      ADMIN_SETTINGS_STORAGE_KEY,
      JSON.stringify({
        ...existing,
        platformCommissionRate: next.platformCommissionRate,
        platformCommissionUpdatedAt: next.platformCommissionUpdatedAt
      })
    );
  } catch {
    // تجاهل أخطاء التخزين المحلي
  }
  return next;
};

// النسبة الافتراضية صفر: لا عمولة على التاجر، والتحصيل عبر الاشتراكات.
// تُقرأ من إعدادات اللوحة في كل مرة، فلو غيّرها المدير العام تسري على الطلبات التالية.
export const getPlatformCommissionRate = (_category?: string): number => {
  // نسبة العمولة قرار سيرفر، مش قرار متصفح: أي قيمة محفوظة على الجهاز بتتشال
  // وبتتجاهل، عشان مايحصلش إن عميل بيدفع حاجة والتسوية بتحسب حاجة تانية.
  try {
    const raw = localStorage.getItem(ADMIN_SETTINGS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Record<string, unknown>;
      if ('platformCommissionRate' in parsed) {
        delete parsed.platformCommissionRate;
        delete parsed.platformCommissionUpdatedAt;
        localStorage.setItem(ADMIN_SETTINGS_STORAGE_KEY, JSON.stringify(parsed));
      }
    }
  } catch {
    /* التخزين مش متاح */
  }
  return PLATFORM_COMMISSION_DEFAULT;
};
