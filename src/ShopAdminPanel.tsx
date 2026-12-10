import { useMemo, useState } from 'react';
import CatalogAdminPanel from './CatalogAdminPanel';
import {
  DEFAULT_SHOP_PAGE_SETTINGS,
  describeBand,
  readShopPageSettings,
  saveShopPageSettings
} from './lib/shopSettings';
import type { ShopPageSettings, ShopPriceBand } from './lib/shopSettings';
import {
  OFFER_DISCOUNT_LABELS,
  OFFER_STATUS_LABELS,
  OFFER_TYPE_LABELS,
  createOffer,
  deleteOffer,
  offerStatus,
  readOffers,
  toggleOffer
} from './lib/offers';
import type { OfferDiscountType, OfferRecord, OfferType } from './lib/offers';
import {
  clearSearchMisses,
  readSearchMisses,
  searchMissesAsText
} from './lib/searchMissLog';

const field =
  'w-full px-3 py-2 rounded-xl border border-tavila-border bg-white text-xs font-bold';

const labelCls = 'text-[11px] font-extrabold text-tavila-muted';

const toDateInput = (iso: string): string => {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
};

const fromDateInput = (value: string, fallbackDays: number): string => {
  if (!value) {
    return new Date(Date.now() + fallbackDays * 86400000).toISOString();
  }
  return new Date(`${value}T23:59:00`).toISOString();
};

const readStoredList = <T,>(key: string): T[] => {
  try {
    const raw = window.localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
};

export default function ShopAdminPanel({
  categories: categoriesProp,
  merchants: merchantsProp
}: {
  categories?: string[];
  merchants?: Array<{ id: string; name: string }>;
} = {}) {
  const [settings, setSettings] = useState<ShopPageSettings>(() =>
    readShopPageSettings()
  );
  const [offers, setOffers] = useState<OfferRecord[]>(() => readOffers());
  const [savedNote, setSavedNote] = useState('');

  const [offerType, setOfferType] = useState<OfferType>('coupon');
  const [offerTarget, setOfferTarget] = useState('');
  const [offerLabel, setOfferLabel] = useState('');
  const [offerCode, setOfferCode] = useState('');
  const [discountType, setDiscountType] = useState<OfferDiscountType>('percent');
  const [discountValue, setDiscountValue] = useState('10');
  const [minOrder, setMinOrder] = useState('0');
  const [startsAt, setStartsAt] = useState(toDateInput(new Date().toISOString()));
  const [endsAt, setEndsAt] = useState(
    toDateInput(new Date(Date.now() + 14 * 86400000).toISOString())
  );
  const [formNote, setFormNote] = useState('');
  const [searchMisses, setSearchMisses] = useState(() => readSearchMisses());
  const [missNote, setMissNote] = useState('');

  const categories = useMemo<string[]>(() => {
    if (categoriesProp && categoriesProp.length > 0) return categoriesProp;
    const fromStore = readStoredList<string>('tavila-shop-categories-v1')
      .map((name) => String(name || '').trim())
      .filter(Boolean);
    if (fromStore.length > 0) return Array.from(new Set(fromStore));
    const custom = readStoredList<{ name?: string }>(
      'tavila-custom-categories'
    )
      .map((item) => (item.name || '').trim())
      .filter(Boolean);
    return Array.from(new Set(custom));
  }, [categoriesProp]);

  const merchants = useMemo<Array<{ id: string; name: string }>>(() => {
    if (merchantsProp && merchantsProp.length > 0) return merchantsProp;
    const fromStore = readStoredList<{ id?: string; name?: string }>(
      'tavila-shop-merchants-v1'
    )
      .filter((item) => Boolean(item.id))
      .map((item) => ({ id: String(item.id), name: String(item.name || item.id) }));
    if (fromStore.length > 0) return fromStore;
    return readStoredList<{ id?: string; storeName?: string; name?: string }>(
      'tavila-partner-records'
    )
      .filter((item) => Boolean(item.id))
      .map((item) => ({
        id: String(item.id),
        name: (item.storeName || item.name || String(item.id)).trim()
      }));
  }, [merchantsProp]);

  const sortedOffers = useMemo(
    () =>
      [...offers].sort(
        (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)
      ),
    [offers]
  );

  const persistSettings = (next: ShopPageSettings) => {
    setSettings(next);
    saveShopPageSettings(next);
    setSavedNote('اتحفظ');
    window.setTimeout(() => setSavedNote(''), 1800);
  };

  const updateBand = (id: string, patch: Partial<ShopPriceBand>) => {
    persistSettings({
      ...settings,
      priceBands: settings.priceBands.map((band) =>
        band.id === id ? { ...band, ...patch } : band
      )
    });
  };

  const addBand = () => {
    const band: ShopPriceBand = {
      id: `band-${Date.now().toString(36)}`,
      label: 'شريحة جديدة',
      min: null,
      max: null
    };
    persistSettings({ ...settings, priceBands: [...settings.priceBands, band] });
  };

  const removeBand = (id: string) => {
    persistSettings({
      ...settings,
      priceBands: settings.priceBands.filter((band) => band.id !== id)
    });
  };

  const handleCreateOffer = () => {
    setFormNote('');
    if (!offerLabel.trim()) {
      setFormNote('اكتب اسم العرض اللي هيظهر للعميل.');
      return;
    }
    if (offerType === 'coupon' && !offerCode.trim()) {
      setFormNote('الكوبون محتاج كود.');
      return;
    }
    if (
      (offerType === 'category' || offerType === 'merchant') &&
      !offerTarget
    ) {
      setFormNote('اختار القسم أو التاجر اللي العرض بيتطبق عليه.');
      return;
    }
    if (Number(discountValue) <= 0) {
      setFormNote('قيمة الخصم لازم أكبر من صفر.');
      return;
    }
    const created = createOffer({
      type: offerType,
      target: offerType === 'coupon' ? '' : offerTarget,
      label: offerLabel,
      code: offerType === 'coupon' ? offerCode : '',
      discountType,
      value: Number(discountValue),
      minOrder: Number(minOrder) || 0,
      startsAt: fromDateInput(startsAt, 0),
      endsAt: fromDateInput(endsAt, 14)
    });
    setOffers(readOffers());
    setOfferLabel('');
    setOfferCode('');
    setOfferTarget('');
    setFormNote(`اتعمل العرض: ${created.label}`);
  };

  const targetOptions =
    offerType === 'category'
      ? categories.map((name) => ({ id: name, name }))
      : offerType === 'merchant'
        ? merchants
        : [];

  return (
    <section className="space-y-4">
      <CatalogAdminPanel />

      {/* ترتيب المنتجات الافتراضي: بيتغير لوحده لما يبقى في مبيعات */}
      <div className="bg-tavila-green-soft border border-tavila-green rounded-2xl p-3 space-y-1">
        <div className="text-[11px] font-extrabold text-tavila-green">
          {(() => {
            let hasSales = false;
            try {
              const raw = window.localStorage.getItem('tavila-customer-orders');
              const parsed = raw ? JSON.parse(raw) : [];
              hasSales = Array.isArray(parsed) && parsed.length > 0;
            } catch {
              hasSales = false;
            }
            return hasSales
              ? 'ترتيب المنتجات الافتراضي دلوقتي: الأكثر مبيعًا (في طلبات مسجلة).'
              : 'ترتيب المنتجات الافتراضي دلوقتي: الأرخص أولًا، لأن مفيش مبيعات مسجلة لسه. أول ما تبقى في طلبات، الترتيب بيرجع للأكثر مبيعًا لوحده.';
          })()}
        </div>
        <div className="text-[10px] text-tavila-muted leading-relaxed">
          العميل يقدر يغيّر الترتيب بنفسه من شريط الترتيب في صفحة المنتجات؛ ده بس
          الترتيب اللي بيلاقيه من غير ما يختار حاجة.
        </div>
      </div>

      {/* البحث اللي مالاقاش حاجة: القاموس بيكبر من هنا، مش من تخمين */}
      <div className="bg-white border border-tavila-border rounded-2xl p-4 space-y-2">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <h2 className="font-extrabold text-sm sm:text-base">
            بحث بدون نتائج
          </h2>
          <span className="text-[11px] font-extrabold text-tavila-muted">
            {searchMisses.length} كلمة
          </span>
        </div>
        <p className="text-[10.5px] text-tavila-muted leading-relaxed">
          كل كلمة كتبها عميل ومجابتش ولا منتج بتتسجل هنا، والقاموس اللي بيخلي
          البحث يفهم العربي والإنجليزي بيتوسّع منها. السجل على الجهاز ده بس
          (localStorage: tavila-search-misses-v1) لحد ما تبقى فيه قاعدة بيانات،
          يعني اللي بتشوفه هو بحث الجهاز اللي انت فاتح منه اللوحة.
        </p>
        {searchMisses.length === 0 ? (
          <p className="text-[11px] font-bold text-tavila-muted">
            لسه مفيش كلمة جات من غير نتيجة.
          </p>
        ) : (
          <div className="space-y-1">
            {searchMisses.slice(0, 15).map((entry) => (
              <div
                key={entry.normalized}
                className="flex items-center justify-between gap-2 text-[11.5px] font-bold bg-tavila-bg rounded-xl px-2.5 py-1.5"
              >
                <span className="truncate">{entry.query}</span>
                <span className="text-tavila-muted text-[10.5px]">
                  {entry.count} مرة • {entry.where} •{' '}
                  {entry.lastAt.slice(0, 10)}
                </span>
              </div>
            ))}
          </div>
        )}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            className="px-3 py-1.5 rounded-xl bg-tavila-green text-white text-[11px] font-extrabold"
            onClick={() => {
              setSearchMisses(readSearchMisses());
              setMissNote('اتحدّث');
            }}
          >
            تحديث
          </button>
          <button
            type="button"
            className="px-3 py-1.5 rounded-xl border border-tavila-border bg-white text-[11px] font-extrabold"
            onClick={() => {
              const text = searchMissesAsText();
              if (!text) {
                setMissNote('مفيش حاجة تنسخها');
                return;
              }
              if (navigator.clipboard?.writeText) {
                void navigator.clipboard.writeText(text).then(
                  () => setMissNote('اتنسخت'),
                  () => setMissNote('النسخ مش متاح، خدها من السجل')
                );
              } else {
                setMissNote('النسخ مش متاح، خدها من السجل');
              }
            }}
          >
            نسخ القائمة
          </button>
          <button
            type="button"
            className="px-3 py-1.5 rounded-xl border border-tavila-border bg-white text-[11px] font-extrabold text-tavila-muted"
            onClick={() => {
              clearSearchMisses();
              setSearchMisses([]);
              setMissNote('اتمسح');
            }}
          >
            مسح السجل
          </button>
          {missNote && (
            <span className="text-[10.5px] font-extrabold text-tavila-green">
              {missNote}
            </span>
          )}
        </div>
      </div>

      {/* إعدادات صفحة التسوق */}
      <div className="bg-white border border-tavila-border rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <h2 className="font-extrabold text-sm sm:text-base">
            إعدادات صفحة التسوق
          </h2>
          <span className="text-[11px] font-extrabold text-tavila-green">
            {savedNote || 'أي تغيير بيتحفظ فورًا وبيظهر في الصفحة'}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {(
            [
              ['showPriceFilter', 'فلتر السعر'],
              ['showCategoryFilter', 'فلتر الأقسام'],
              ['showMerchantFilter', 'فلتر التجار'],
              ['showSortOptions', 'ترتيب السعر'],
              ['showOffersStrip', 'شريط العروض'],
              ['showReorderStrip', 'اطلب تاني']
            ] as Array<[keyof ShopPageSettings, string]>
          ).map(([key, label]) => (
            <label
              key={key}
              className="flex items-center justify-between gap-2 rounded-xl border border-tavila-border bg-tavila-bg px-3 py-2"
            >
              <span className="text-xs font-extrabold">{label}</span>
              <input
                type="checkbox"
                checked={Boolean(settings[key])}
                onChange={(event) =>
                  persistSettings({ ...settings, [key]: event.target.checked })
                }
              />
            </label>
          ))}
        </div>

        <div className="space-y-2">
          <div className="text-xs font-extrabold text-tavila-green">
            شرائح السعر
          </div>
          {settings.priceBands.length === 0 && (
            <p className="text-xs text-tavila-muted">
              مفيش شرائح. أضف واحدة عشان تظهر للعميل.
            </p>
          )}
          {settings.priceBands.map((band) => (
            <div
              key={band.id}
              className="grid grid-cols-[1fr_auto_auto_auto] gap-2 items-center"
            >
              <input
                className={field}
                value={band.label}
                onChange={(event) =>
                  updateBand(band.id, { label: event.target.value })
                }
                aria-label="اسم الشريحة"
              />
              <input
                className={`${field} w-20`}
                type="number"
                value={band.min ?? ''}
                placeholder="من"
                onChange={(event) =>
                  updateBand(band.id, {
                    min: event.target.value === '' ? null : Number(event.target.value)
                  })
                }
              />
              <input
                className={`${field} w-20`}
                type="number"
                value={band.max ?? ''}
                placeholder="لـ"
                onChange={(event) =>
                  updateBand(band.id, {
                    max: event.target.value === '' ? null : Number(event.target.value)
                  })
                }
              />
              <button
                type="button"
                onClick={() => removeBand(band.id)}
                className="px-2 py-2 rounded-lg border border-red-200 bg-red-50 text-red-700 text-[11px] font-extrabold"
              >
                حذف
              </button>
              <span className="col-span-4 text-[10px] text-tavila-muted">
                بتظهر للعميل كـ: {describeBand(band)}
              </span>
            </div>
          ))}
          <div className="flex gap-2 flex-wrap">
            <button
              type="button"
              onClick={addBand}
              className="px-3 py-2 rounded-xl border border-tavila-green text-tavila-green text-xs font-extrabold"
            >
              إضافة شريحة
            </button>
            <button
              type="button"
              onClick={() => {
                persistSettings({
                  ...settings,
                  priceBands: DEFAULT_SHOP_PAGE_SETTINGS.priceBands
                });
              }}
              className="px-3 py-2 rounded-xl border border-tavila-border bg-tavila-bg text-xs font-extrabold"
            >
              رجّع الشرائح الافتراضية
            </button>
          </div>
        </div>
      </div>

      {/* العروض والخصومات */}
      <div className="bg-white border border-tavila-border rounded-2xl p-4 space-y-3">
        <h2 className="font-extrabold text-sm sm:text-base">
          العروض والخصومات
        </h2>
        <p className="text-[11px] text-tavila-muted leading-relaxed">
          كوبون بكود، خصم على قسم، عرض على تاجر، أو خصم على منتج. كل عرض له
          تاريخ بداية ونهاية ومفتاح إيقاف، وبيظهر للعميل على المنتجات وشريط
          العروض.
        </p>

        <div className="grid grid-cols-2 gap-2">
          <label className="space-y-1">
            <span className={labelCls}>نوع العرض</span>
            <select
              className={field}
              value={offerType}
              onChange={(event) => {
                setOfferType(event.target.value as OfferType);
                setOfferTarget('');
              }}
            >
              {(
                Object.keys(OFFER_TYPE_LABELS) as OfferType[]
              ).map((type) => (
                <option key={type} value={type}>
                  {OFFER_TYPE_LABELS[type]}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1">
            <span className={labelCls}>نوع الخصم</span>
            <select
              className={field}
              value={discountType}
              onChange={(event) =>
                setDiscountType(event.target.value as OfferDiscountType)
              }
            >
              {(
                Object.keys(OFFER_DISCOUNT_LABELS) as OfferDiscountType[]
              ).map((type) => (
                <option key={type} value={type}>
                  {OFFER_DISCOUNT_LABELS[type]}
                </option>
              ))}
            </select>
          </label>

          {offerType === 'coupon' && (
            <label className="space-y-1">
              <span className={labelCls}>كود الكوبون</span>
              <input
                className={field}
                value={offerCode}
                onChange={(event) => setOfferCode(event.target.value)}
                placeholder="TAVILA10"
                dir="ltr"
              />
            </label>
          )}

          {(offerType === 'category' || offerType === 'merchant') && (
            <label className="space-y-1">
              <span className={labelCls}>
                {offerType === 'category' ? 'القسم' : 'التاجر'}
              </span>
              <select
                className={field}
                value={offerTarget}
                onChange={(event) => setOfferTarget(event.target.value)}
              >
                <option value="">اختار</option>
                {targetOptions.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.name}
                  </option>
                ))}
              </select>
            </label>
          )}

          <label className="space-y-1 col-span-2">
            <span className={labelCls}>اسم العرض كما يظهر للعميل</span>
            <input
              className={field}
              value={offerLabel}
              onChange={(event) => setOfferLabel(event.target.value)}
              placeholder="خصم ١٥٪ على الألبان"
            />
          </label>

          <label className="space-y-1">
            <span className={labelCls}>
              {discountType === 'percent' ? 'النسبة %' : 'المبلغ جنيه'}
            </span>
            <input
              className={field}
              type="number"
              value={discountValue}
              onChange={(event) => setDiscountValue(event.target.value)}
            />
          </label>

          <label className="space-y-1">
            <span className={labelCls}>أقل مبلغ للطلب</span>
            <input
              className={field}
              type="number"
              value={minOrder}
              onChange={(event) => setMinOrder(event.target.value)}
            />
          </label>

          <label className="space-y-1">
            <span className={labelCls}>يبدأ</span>
            <input
              className={field}
              type="date"
              value={startsAt}
              onChange={(event) => setStartsAt(event.target.value)}
            />
          </label>

          <label className="space-y-1">
            <span className={labelCls}>ينتهي</span>
            <input
              className={field}
              type="date"
              value={endsAt}
              onChange={(event) => setEndsAt(event.target.value)}
            />
          </label>
        </div>

        {formNote && (
          <div className="text-[11px] font-extrabold text-tavila-orange-dark bg-tavila-orange-light border border-tavila-border rounded-lg px-2.5 py-2">
            {formNote}
          </div>
        )}

        <button
          type="button"
          onClick={handleCreateOffer}
          className="w-full px-4 py-3 rounded-xl bg-tavila-green text-white text-xs font-extrabold"
        >
          إنشاء العرض
        </button>

        <div className="space-y-2 pt-2 border-t border-tavila-border">
          <div className="text-xs font-extrabold text-tavila-green">
            العروض ({sortedOffers.length})
          </div>
          {sortedOffers.length === 0 && (
            <p className="text-xs text-tavila-muted">مفيش عروض لسه.</p>
          )}
          {sortedOffers.map((offer) => {
            const status = offerStatus(offer);
            return (
              <div
                key={offer.id}
                className="border border-tavila-border rounded-xl p-3 bg-tavila-bg space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-xs font-extrabold">
                    {offer.label}
                  </span>
                  <span
                    className={`text-[10px] font-extrabold px-2 py-1 rounded-full border ${
                      status === 'active'
                        ? 'bg-tavila-green-soft text-tavila-green border-tavila-green-soft'
                        : status === 'scheduled'
                          ? 'bg-tavila-orange-light text-tavila-orange-dark border-tavila-border'
                          : 'bg-white text-tavila-muted border-tavila-border'
                    }`}
                  >
                    {OFFER_STATUS_LABELS[status]}
                  </span>
                </div>
                <div className="text-[11px] text-tavila-muted">
                  {OFFER_TYPE_LABELS[offer.type]}
                  {offer.code ? ` • ${offer.code}` : ''}
                  {offer.target ? ` • ${offer.target}` : ''} •{' '}
                  {offer.discountType === 'percent'
                    ? `${offer.value}%`
                    : `${offer.value} جنيه`}
                  {offer.minOrder > 0 ? ` • من ${offer.minOrder} جنيه` : ''}
                </div>
                <div className="text-[11px] text-tavila-muted">
                  من {toDateInput(offer.startsAt)} لحد {toDateInput(offer.endsAt)}
                  {offer.isDemo ? ' • ديمو' : ''}
                </div>
                <div className="flex gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={() => {
                      setOffers(toggleOffer(offer.id));
                    }}
                    className="px-3 py-1.5 rounded-lg border border-tavila-green text-tavila-green text-[11px] font-extrabold"
                  >
                    {offer.enabled ? 'إيقاف مؤقت' : 'تشغيل'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setOffers(deleteOffer(offer.id));
                    }}
                    className="px-3 py-1.5 rounded-lg border border-red-200 bg-red-50 text-red-700 text-[11px] font-extrabold"
                  >
                    حذف
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
