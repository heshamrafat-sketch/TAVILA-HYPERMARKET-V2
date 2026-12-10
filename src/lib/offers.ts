/**
 * محرك العروض والخصومات: كوبون، خصم على قسم، عرض على تاجر، أو خصم على منتج.
 * كل عرض له تاريخ بداية ونهاية ومفتاح تشغيل/إيقاف، وكل حاجة متخزنة محليًا
 * وبتُدار من اللوحة.
 */

import {
  nodeChainIds,
  normalizeCatalogCategory,
  storeSectionOptions
} from './catalogSections';

export type OfferType = 'coupon' | 'category' | 'merchant' | 'product';

export type OfferDiscountType = 'percent' | 'amount';

export type OfferStatus = 'active' | 'scheduled' | 'ended' | 'off';

export type OfferRecord = {
  id: string;
  type: OfferType;
  /** كود الكوبون (للكوبون بس)، أو اسم القسم/رقم التاجر/رقم المنتج. */
  code: string;
  target: string;
  /** عقدة القسم اللي العرض بيشتغل عليها. المقارنة بالـ id مش بالاسم. */
  targetNodeId?: string;
  /** هل العرض يشمل الأقسام الفرعية تحت العقدة؟ الافتراضي: لأ. */
  includeChildren?: boolean;
  label: string;
  discountType: OfferDiscountType;
  /** نسبة مئوية (1-100) أو مبلغ بالجنيه. */
  value: number;
  /** أقل مبلغ للطلب عشان الكوبون يشتغل. */
  minOrder: number;
  startsAt: string;
  endsAt: string;
  enabled: boolean;
  isDemo: boolean;
  createdAt: string;
};

export const OFFERS_STORAGE_KEY = 'tavila-offers-v1';

export const OFFER_TYPE_LABELS: Record<OfferType, string> = {
  coupon: 'كوبون خصم',
  category: 'خصم على قسم',
  merchant: 'عرض تاجر',
  product: 'خصم على منتج'
};

export const OFFER_STATUS_LABELS: Record<OfferStatus, string> = {
  active: 'شغال دلوقتي',
  scheduled: 'مجدول',
  ended: 'خلص',
  off: 'موقوف'
};

export const OFFER_DISCOUNT_LABELS: Record<OfferDiscountType, string> = {
  percent: 'نسبة %',
  amount: 'مبلغ ثابت'
};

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

export const isoFromNowDays = (days: number): string =>
  new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();

const demoOffers = (): OfferRecord[] => [
  {
    id: 'offer-demo-category',
    type: 'category',
    code: '',
    target: 'الماركت والاحتياجات اليومية',
    label: 'خصم ١٥٪ على الألبان والأجبان',
    discountType: 'percent',
    value: 15,
    minOrder: 0,
    startsAt: isoFromNowDays(-2),
    endsAt: isoFromNowDays(12),
    enabled: true,
    isDemo: true,
    createdAt: isoFromNowDays(-2)
  },
  {
    id: 'offer-demo-coupon',
    type: 'coupon',
    code: 'TAVILA10',
    target: '',
    label: 'كوبون ١٠٪ على أي طلب من ٣٠٠ جنيه',
    discountType: 'percent',
    value: 10,
    minOrder: 300,
    startsAt: isoFromNowDays(-1),
    endsAt: isoFromNowDays(20),
    enabled: true,
    isDemo: true,
    createdAt: isoFromNowDays(-1)
  }
];

/**
 * إصلاح عروض القسم المحفوظة بالاسم: بتربطها بعقدة حقيقية في الشجرة،
 * عشان العرض اللي اتخزن في متصفح قديم ما يفضلش مطابق صفر منتج.
 */
const repairCategoryOffers = (offers: OfferRecord[]): OfferRecord[] => {
  const sections = storeSectionOptions();
  const leaves = sections.flatMap((section) =>
    section.subs.map((sub) => ({ ...sub, parent: section }))
  );
  const aliases: Record<string, string> = {
    'الألبان والأجبان': 'الألبان والجبن',
    الألبان: 'الألبان والجبن',
    'الحلويات والآيس كريم': 'الحلويات'
  };
  let changed = false;
  const next = offers.map((offer) => {
    if (offer.type !== 'category') return offer;
    if (offer.targetNodeId) return offer;
    const wanted = offer.target.trim();
    const alias = normalizeCatalogCategory(aliases[wanted] || wanted);
    const section =
      sections.find((item) => item.title.trim() === alias) ||
      sections.find((item) => item.title.trim().includes(alias));
    const leaf = leaves.find((item) => item.title.trim() === alias);
    const nodeId = section?.id || leaf?.parent.id;
    if (!nodeId) return offer;
    changed = true;
    return { ...offer, targetNodeId: nodeId };
  });
  return changed ? next : offers;
};

export const readOffers = (): OfferRecord[] => {
  const stored = readJson<OfferRecord[]>(OFFERS_STORAGE_KEY);
  if (!stored || !Array.isArray(stored) || stored.length === 0) {
    const seeded = repairCategoryOffers(demoOffers());
    writeJson(OFFERS_STORAGE_KEY, seeded);
    return seeded;
  }
  const repaired = repairCategoryOffers(stored);
  if (repaired !== stored) writeJson(OFFERS_STORAGE_KEY, repaired);
  return repaired;
};

export const writeOffers = (offers: OfferRecord[]): OfferRecord[] => {
  writeJson(OFFERS_STORAGE_KEY, offers);
  return offers;
};

export const offerStatus = (
  offer: OfferRecord,
  now = Date.now()
): OfferStatus => {
  if (!offer.enabled) return 'off';
  const start = Date.parse(offer.startsAt);
  const end = Date.parse(offer.endsAt);
  if (Number.isFinite(end) && now > end) return 'ended';
  if (Number.isFinite(start) && now < start) return 'scheduled';
  return 'active';
};

export const createOffer = (input: {
  type: OfferType;
  target: string;
  label: string;
  discountType: OfferDiscountType;
  value: number;
  minOrder?: number;
  startsAt: string;
  endsAt: string;
  enabled?: boolean;
  code?: string;
}): OfferRecord => {
  const offer: OfferRecord = {
    id: `offer-${Date.now().toString(36)}-${Math.random()
      .toString(36)
      .slice(2, 6)}`,
    type: input.type,
    code: (input.code || '').trim().toUpperCase(),
    target: (input.target || '').trim(),
    label: (input.label || '').trim(),
    discountType: input.discountType,
    value: Math.max(0, Number(input.value) || 0),
    minOrder: Math.max(0, Number(input.minOrder) || 0),
    startsAt: input.startsAt,
    endsAt: input.endsAt,
    enabled: input.enabled !== false,
    isDemo: false,
    createdAt: new Date().toISOString()
  };
  writeOffers([offer, ...readOffers()]);
  return offer;
};

export const updateOffer = (
  id: string,
  patch: Partial<OfferRecord>
): OfferRecord[] =>
  writeOffers(
    readOffers().map((offer) =>
      offer.id === id ? { ...offer, ...patch, id: offer.id } : offer
    )
  );

export const toggleOffer = (id: string): OfferRecord[] => {
  const target = readOffers().find((offer) => offer.id === id);
  return updateOffer(id, { enabled: !target?.enabled });
};

export const deleteOffer = (id: string): OfferRecord[] =>
  writeOffers(readOffers().filter((offer) => offer.id !== id));

export const activeOffers = (offers = readOffers()): OfferRecord[] =>
  offers.filter((offer) => offerStatus(offer) === 'active');

const discountAmount = (price: number, offer: OfferRecord): number => {
  const raw =
    offer.discountType === 'percent'
      ? (price * offer.value) / 100
      : offer.value;
  return Math.max(0, Math.min(price, Math.round(raw * 100) / 100));
};

/** أرخص سعر بعد أفضل عرض شغال على المنتج (قسمه أو تاجره أو المنتج نفسه). */
export const offerForProduct = (
  product: {
    id: string;
    category?: string | null;
    merchantId?: string | null;
    price: number | null;
    sectionId?: string | null;
  },
  offers = readOffers()
): { offer: OfferRecord; finalPrice: number; discount: number } | null => {
  // عرض على منتج من غير سعر (اسم تصفح) مش بيتطبق عليه أي خصم.
  if (typeof product.price !== 'number' || !(product.price > 0)) return null;
  const applicable = activeOffers(offers).filter((offer) => {
    if (offer.type === 'category') {
      // العرض بيطابق العقدة اللي بيسميها بالظبط، والأبناء اختيار صريح.
      if (offer.targetNodeId) {
        if (product.sectionId === offer.targetNodeId) return true;
        if (offer.includeChildren) {
          return nodeChainIds(product.sectionId).includes(offer.targetNodeId);
        }
        return false;
      }
      const wanted = offer.target.trim();
      const actual = (product.category || '').trim();
      return wanted !== '' && wanted === actual;
    }
    if (offer.type === 'merchant') {
      return Boolean(product.merchantId) && offer.target === product.merchantId;
    }
    if (offer.type === 'product') return offer.target === product.id;
    return false;
  });
  if (applicable.length === 0) return null;

  let best: { offer: OfferRecord; finalPrice: number; discount: number } | null =
    null;
  for (const offer of applicable) {
    const discount = discountAmount(product.price, offer);
    const finalPrice = Math.round((product.price - discount) * 100) / 100;
    if (!best || finalPrice < best.finalPrice) {
      best = { offer, finalPrice, discount };
    }
  }
  return best;
};

export type CouponCheck =
  | { ok: true; offer: OfferRecord; discount: number }
  | { ok: false; message: string };

export const COUPON_MESSAGES = {
  empty: 'اكتب كود الكوبون الأول.',
  not_found: 'الكوبون ده مش موجود أو مش شغال دلوقتي.',
  min_order: 'الكوبون ده بيشتغل من مبلغ أكبر.',
  off: 'الكوبون ده متوقف حاليًا.'
} as const;

export const checkCoupon = (
  code: string,
  subtotal: number,
  offers = readOffers()
): CouponCheck => {
  const wanted = (code || '').trim().toUpperCase();
  if (!wanted) return { ok: false, message: COUPON_MESSAGES.empty };
  const offer = offers.find(
    (item) => item.type === 'coupon' && item.code.toUpperCase() === wanted
  );
  if (!offer) return { ok: false, message: COUPON_MESSAGES.not_found };

  const status = offerStatus(offer);
  if (status === 'off' || status === 'ended') {
    return { ok: false, message: COUPON_MESSAGES.not_found };
  }
  if (status === 'scheduled') {
    return {
      ok: false,
      message: `الكوبون ده بيبدأ ${new Date(offer.startsAt).toLocaleDateString('ar-EG')}.`
    };
  }
  if (subtotal < offer.minOrder) {
    return {
      ok: false,
      message: `${COUPON_MESSAGES.min_order} (${offer.minOrder} جنيه).`
    };
  }
  return {
    ok: true,
    offer,
    discount: discountAmount(subtotal, offer)
  };
};
