/**
 * حالة التسويق عند الزائر: المنتجات اللي فتحها، إغلاق الشريط، ومصدر الحملة.
 * كلها في التخزين المحلي، ومفيش حاجة منها بتتبعت لسيرفر.
 */

const RECENTLY_VIEWED_KEY = 'tavila-recently-viewed-v1';
const ANNOUNCEMENT_DISMISS_KEY = 'tavila-announcement-dismissed-v1';
const ATTRIBUTION_KEY = 'tavila-attribution-v1';

export const RECENTLY_VIEWED_LIMIT = 12;

const readJson = <T,>(key: string): T | null => {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
};

const writeJson = (key: string, value: unknown): void => {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* التخزين مش متاح */
  }
};

/** أكواد المنتجات اللي الزائر فتحها، الأحدث الأول. */
export const readRecentlyViewedIds = (): string[] => {
  const stored = readJson<unknown>(RECENTLY_VIEWED_KEY);
  if (!Array.isArray(stored)) return [];
  return stored
    .filter((id): id is string => typeof id === 'string' && id.trim() !== '')
    .slice(0, RECENTLY_VIEWED_LIMIT);
};

export const recordProductView = (id: string): void => {
  const clean = (id || '').trim();
  if (!clean) return;
  const rest = readRecentlyViewedIds().filter((item) => item !== clean);
  writeJson(RECENTLY_VIEWED_KEY, [clean, ...rest].slice(0, RECENTLY_VIEWED_LIMIT));
};

const todayKey = (): string => {
  const now = new Date();
  return `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
};

/** الشريط بيتقفل لباقي اليوم، مش للأبد. */
export const isAnnouncementDismissed = (): boolean => {
  const stored = readJson<{ day?: string }>(ANNOUNCEMENT_DISMISS_KEY);
  return Boolean(stored && stored.day === todayKey());
};

export const dismissAnnouncement = (): void => {
  writeJson(ANNOUNCEMENT_DISMISS_KEY, { day: todayKey() });
};

export type CampaignAttribution = {
  source?: string;
  medium?: string;
  campaign?: string;
  content?: string;
  term?: string;
  clickId?: string;
  landingPath?: string;
  at: string;
};

type AttributionStore = {
  first?: CampaignAttribution;
  last?: CampaignAttribution;
};

/**
 * مصدر الزيارة: بنحفظ أول لمسة وآخر لمسة. الحفظ هنا كامل، لكن ربطه بالطلب
 * محتاج بارامتر زيادة في دالة create_order (شغل السيرفر) عشان يوصل للفاتورة.
 */
export const captureAttribution = (
  search = window.location.search
): CampaignAttribution | null => {
  try {
    const params = new URLSearchParams(search || '');
    const pick = (key: string): string | undefined => {
      const value = (params.get(key) || '').trim();
      return value === '' ? undefined : value.slice(0, 120);
    };
    const source = pick('utm_source');
    const medium = pick('utm_medium');
    const campaign = pick('utm_campaign');
    const content = pick('utm_content');
    const term = pick('utm_term');
    const clickId =
      pick('fbclid') || pick('gclid') || pick('ttclid') || pick('msclkid');
    if (!source && !medium && !campaign && !clickId) return null;

    const record: CampaignAttribution = {
      source,
      medium,
      campaign,
      content,
      term,
      clickId,
      landingPath: `${window.location.pathname}${window.location.search}`.slice(0, 300),
      at: new Date().toISOString()
    };
    const stored = readJson<AttributionStore>(ATTRIBUTION_KEY);
    writeJson(ATTRIBUTION_KEY, {
      first: stored && stored.first ? stored.first : record,
      last: record
    });
    return record;
  } catch {
    return null;
  }
};

export const readAttribution = (): AttributionStore | null =>
  readJson<AttributionStore>(ATTRIBUTION_KEY);
