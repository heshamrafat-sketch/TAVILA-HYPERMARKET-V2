import { useMemo, useState } from 'react';
import {
  CATALOG_AVAILABILITY_LABELS,
  PRODUCT_IMAGE_PLACEHOLDER,
  unpinCatalogPrice,
  deleteCatalogProduct,
  groupCatalogKey,
  makeCatalogId,
  moveCatalogProduct,
  patchCatalogProduct,
  readCatalog,
  reorderCatalogProduct,
  sortCatalog,
  upsertCatalogProduct
} from './lib/catalogStore';
import type { CatalogAvailability, CatalogRecord } from './lib/catalogStore';
import { offerForProduct } from './lib/offers';
import { PRICE_CONFIDENCE_LABELS, catalogFilePrices } from './lib/catalogImport';
import {
  catalogSectionOptions,
  leafIdFor,
  sectionPathOf
} from './lib/catalogSections';
import type { CatalogSectionOption } from './lib/catalogSections';

const field =
  'w-full px-3 py-2 rounded-xl border border-tavila-border bg-white text-xs font-bold';
const labelCls = 'text-[11px] font-extrabold text-tavila-muted';
const chipBtn =
  'px-3 py-1.5 rounded-lg border border-tavila-border bg-white text-tavila-text text-[11px] font-extrabold';

const money = (value: number): string =>
  Number.isInteger(value) ? String(value) : value.toFixed(2).replace(/0$/, '');

/** بيقرا صورة من الجهاز ويصغّرها ويحولها لملف محفوظ مع المنتج (مش رابط). */
const fileToDataUrl = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('read-error'));
    reader.onload = () => {
      const image = new Image();
      image.onerror = () => reject(new Error('image-error'));
      image.onload = () => {
        const max = 900;
        const scale = Math.min(1, max / Math.max(image.width, image.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(image.width * scale));
        canvas.height = Math.max(1, Math.round(image.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      image.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });

function ImagePicker({
  value,
  onChange,
  label
}: {
  value: string;
  onChange: (next: string) => void;
  label: string;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const uploaded = value.startsWith('data:');

  const handleFile = async (file: File | undefined) => {
    setError('');
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('اختار صورة (JPG أو PNG أو WEBP).');
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setError('الصورة أكبر من ٨ ميجا. اختار صورة أصغر.');
      return;
    }
    setBusy(true);
    try {
      onChange(await fileToDataUrl(file));
    } catch {
      setError('مش قادر أقرا الصورة. جرّب صورة تانية.');
    }
    setBusy(false);
  };

  return (
    <div className="space-y-1.5 col-span-2">
      <span className={labelCls}>{label}</span>
      <div className="flex items-center gap-2">
        <img
          src={value || PRODUCT_IMAGE_PLACEHOLDER}
          alt=""
          className="w-14 h-14 rounded-lg border border-tavila-border object-cover bg-tavila-bg"
        />
        <label className="px-3 py-2 rounded-xl bg-tavila-green text-white text-[11px] font-extrabold">
          {busy ? 'بيترفع...' : 'ارفع صورة من الجهاز'}
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(event) => {
              void handleFile(event.target.files?.[0]);
              event.target.value = '';
            }}
          />
        </label>
        {value !== '' && (
          <button
            type="button"
            onClick={() => onChange('')}
            className={chipBtn}
          >
            شيل الصورة
          </button>
        )}
      </div>
      <input
        className={field}
        value={uploaded ? '' : value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="أو رابط صورة (اختياري)"
        dir="ltr"
      />
      <span className="text-[10px] text-tavila-muted">
        {uploaded
          ? 'الصورة مرفوعة من الجهاز ومحفوظة مع المنتج نفسه، مش رابط.'
          : 'من غير صورة، المنتج بيظهر بالبلاسهولدر الكريمي.'}
      </span>
      {error && (
        <span className="text-[10px] font-extrabold text-red-700">{error}</span>
      )}
    </div>
  );
}

function PreviewBlock({
  record,
  onClose
}: {
  record: CatalogRecord;
  onClose: () => void;
}) {
  const deal = useMemo(
    () =>
      offerForProduct({
        id: record.id,
        category: record.category,
        merchantId: record.merchantId,
        price: record.price
      }),
    [record]
  );
  const price = record.price;
  const finalPrice = deal ? deal.finalPrice : price;
  const image = record.image?.trim() ? record.image : PRODUCT_IMAGE_PLACEHOLDER;
  const soldOut = record.availability === 'out_of_stock';

  return (
    <div className="col-span-2 bg-white border-2 border-tavila-green/30 rounded-xl p-3 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-extrabold">معاينة كالعميل</span>
        <button
          type="button"
          onClick={onClose}
          className="px-3 py-1.5 rounded-lg bg-tavila-green text-white text-[11px] font-extrabold whitespace-nowrap shrink-0"
        >
          إغلاق
        </button>
      </div>

        <div>
          <div className={labelCls}>كرت المنتج في المتجر</div>
          <div className="mt-1.5 w-[170px] rounded-2xl border border-tavila-border bg-white p-2 space-y-1.5">
            <div className="rounded-xl overflow-hidden bg-tavila-bg aspect-square">
              <img
                src={image}
                alt=""
                className="w-full h-full object-cover"
                onError={(event) => {
                  event.currentTarget.src = PRODUCT_IMAGE_PLACEHOLDER;
                }}
              />
            </div>
            <div className="text-[11px] font-extrabold leading-snug line-clamp-2">
              {record.name}
            </div>
            <div className="text-[10px] text-tavila-muted">
              {record.brand} • {record.packSize}
            </div>
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-sm font-extrabold text-tavila-orange">
                {finalPrice === null ? 'السعر لسه' : money(finalPrice)}
              </span>
              {deal && price !== null && (
                <span className="text-[10px] text-tavila-muted line-through">
                  {money(price)}
                </span>
              )}
            </div>
            {deal && (
              <div className="inline-block px-1.5 py-1 rounded-md bg-tavila-orange-light text-tavila-orange-dark text-[9px] font-extrabold">
                {deal.offer.label}
              </div>
            )}
            <div className="text-[10px] text-tavila-muted">
              {soldOut
                ? 'خلص من المخزن'
                : `متوفر: ${record.stockCount ?? 0}`}
            </div>
            <div className="flex items-center gap-1.5">
              <span className="flex-1 px-2 py-1.5 rounded-lg bg-tavila-orange text-white text-[10px] font-extrabold text-center">
                + أضف
              </span>
              <span className="px-2 py-1.5 rounded-lg border border-tavila-border bg-white text-[10px] font-extrabold">
                التفاصيل
              </span>
            </div>
          </div>
        </div>

        <div className="bg-white border border-tavila-border rounded-2xl p-3 space-y-2">
          <div className={labelCls}>صفحة المنتج</div>
          <div className="rounded-xl overflow-hidden bg-tavila-bg">
            <img
              src={image}
              alt=""
              className="w-full h-40 object-cover"
              onError={(event) => {
                event.currentTarget.src = PRODUCT_IMAGE_PLACEHOLDER;
              }}
            />
          </div>
          <div className="text-sm font-extrabold">{record.name}</div>
          <div className="text-[11px] text-tavila-muted">
            {record.category} • {record.subcategory} • {record.brand} •{' '}
            {record.packSize}
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-lg font-extrabold text-tavila-orange">
              {finalPrice === null ? 'السعر لسه' : `${money(finalPrice)} جنيه`}
            </span>
            {deal && price !== null && (
              <span className="text-xs text-tavila-muted line-through">
                {money(price)} جنيه
              </span>
            )}
          </div>
          {deal && (
            <div className="inline-block px-2 py-1 rounded-md bg-tavila-orange-light text-tavila-orange-dark text-[10px] font-extrabold">
              {deal.offer.label}
            </div>
          )}
          <div className="text-[11px] text-tavila-muted">
            {CATALOG_AVAILABILITY_LABELS[record.availability]}
            {soldOut ? '' : ` • متوفر: ${record.stockCount ?? 0}`}
          </div>
          <button
            type="button"
            disabled
            className="w-full px-4 py-2.5 rounded-xl bg-tavila-orange/60 text-white text-xs font-extrabold"
          >
            أضف للسلة (معاينة فقط)
          </button>
          <p className="text-[10px] text-tavila-muted">
            دي معاينة لشكل المنتج عند العميل. الطلب الفعلي من صفحة المتجر.
          </p>
      </div>
    </div>
  );
}

function MoveBox({
  record,
  options,
  onMove
}: {
  record: CatalogRecord;
  options: CatalogSectionOption[];
  onMove: (target: { sectionId: string; subId: string; place: 'top' | 'end' }) => void;
}) {
  const initialSection =
    options.find((item) => item.title === record.category) || options[0];
  const [sectionId, setSectionId] = useState(initialSection?.id || '');
  const [subId, setSubId] = useState(
    initialSection?.subs.find((sub) => sub.title === record.subcategory)?.id ||
      initialSection?.subs[0]?.id ||
      ''
  );
  const [place, setPlace] = useState<'top' | 'end'>('end');
  const subs = options.find((item) => item.id === sectionId)?.subs ?? [];

  return (
    <div className="col-span-2 border border-tavila-border rounded-xl p-2.5 bg-white space-y-2">
      <div className={labelCls}>نقل لمنتج تاني في الأقسام (ترحيل)</div>
      <div className="grid grid-cols-2 gap-2">
        <label className="space-y-1">
          <span className={labelCls}>القسم</span>
          <select
            className={field}
            value={sectionId}
            onChange={(event) => {
              setSectionId(event.target.value);
              const next = options.find((item) => item.id === event.target.value);
              setSubId(next?.subs[0]?.id || '');
            }}
          >
            {options.map((item) => (
              <option key={item.id} value={item.id}>
                {item.title}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-1">
          <span className={labelCls}>التقسيم الفرعي</span>
          <select
            className={field}
            value={subId}
            onChange={(event) => setSubId(event.target.value)}
          >
            {subs.map((item) => (
              <option key={item.id} value={item.id}>
                {item.title}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-1 col-span-2">
          <span className={labelCls}>مكانه في القسم الجديد</span>
          <select
            className={field}
            value={place}
            onChange={(event) =>
              setPlace(event.target.value === 'top' ? 'top' : 'end')
            }
          >
            <option value="top">أول القسم</option>
            <option value="end">آخر القسم</option>
          </select>
        </label>
      </div>
      <button
        type="button"
        disabled={!sectionId || !subId}
        onClick={() => onMove({ sectionId, subId, place })}
        className="w-full px-3 py-2 rounded-xl bg-tavila-green text-white text-[11px] font-extrabold disabled:opacity-50"
      >
        نقل المنتج للقسم الجديد
      </button>
    </div>
  );
}

export default function CatalogAdminPanel() {
  const [records, setRecords] = useState<CatalogRecord[]>(() => readCatalog([]));
  const [query, setQuery] = useState('');
  const [note, setNote] = useState('');
  const [editingId, setEditingId] = useState('');
  const [previewId, setPreviewId] = useState('');

  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [subcategory, setSubcategory] = useState('');
  const [brand, setBrand] = useState('');
  const [packSize, setPackSize] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');
  const [image, setImage] = useState('');
  const [availability, setAvailability] =
    useState<CatalogAvailability>('available');

  const ordered = useMemo(() => sortCatalog(records), [records]);

  // الأقسام والتقسيمات بقت من شجرة الأقسام المشتركة، مش من الليستة اللي معانا.
  const sectionOptions = useMemo(() => catalogSectionOptions(records), [records]);
  const sections = sectionOptions.map((item) => item.title);
  const subsFor = (cat: string): string[] =>
    sectionOptions.find((item) => item.title === cat)?.subs.map((sub) => sub.title) ??
    [];

  const visible = useMemo(() => {
    const needle = query.trim();
    const list = needle
      ? ordered.filter((item) =>
          `${item.name} ${item.category} ${item.subcategory} ${item.brand}`
            .toLowerCase()
            .includes(needle.toLowerCase())
        )
      : ordered;
    return list.slice(0, 40);
  }, [ordered, query]);

  const groupSize = (item: CatalogRecord): { index: number; size: number } => {
    const key = groupCatalogKey(item);
    const group = ordered.filter((entry) => groupCatalogKey(entry) === key);
    return {
      index: group.findIndex((entry) => entry.id === item.id) + 1,
      size: group.length
    };
  };

  const handleAdd = () => {
    setNote('');
    if (!name.trim()) {
      setNote('اكتب اسم المنتج.');
      return;
    }
    if (!category.trim()) {
      setNote('اختار أو اكتب القسم.');
      return;
    }
    const numericPrice = Number(price);
    const record: CatalogRecord = {
      id: makeCatalogId(),
      name: name.trim(),
      description: subcategory.trim(),
      price:
        price.trim() !== '' && Number.isFinite(numericPrice) && numericPrice > 0
          ? numericPrice
          : null,
      category: category.trim(),
      subcategory: subcategory.trim() || 'عام',
      image: image.trim(),
      brand: brand.trim() || 'تافيلا',
      variant: subcategory.trim(),
      packSize: packSize.trim() || 'متوفر',
      availability:
        price.trim() === '' || !Number.isFinite(numericPrice) || numericPrice <= 0
          ? 'price_pending'
          : availability,
      stockCount: Number(stock) > 0 ? Number(stock) : 0,
      sectionId: leafIdFor(sectionOptions, category, subcategory),
      isDemo: false
    };
    const next = upsertCatalogProduct(record);
    setRecords(sortCatalog(next));
    setName('');
    setSubcategory('');
    setBrand('');
    setPackSize('');
    setPrice('');
    setStock('');
    setImage('');
    setNote(
      `اتضاف المنتج: ${record.name} (${record.id}) — نزل آخر قسمه، وتقدر تنقله أو تطلّعه أول القسم من تحت.`
    );
  };

  const updateField = (id: string, patch: Partial<CatalogRecord>) => {
    setRecords(sortCatalog(patchCatalogProduct(id, patch)));
  };

  const handleMove = (
    item: CatalogRecord,
    target: { sectionId: string; subId: string; place: 'top' | 'end' }
  ) => {
    const path = sectionPathOf(sectionOptions, target.sectionId, target.subId);
    if (!path) {
      setNote('اختار القسم والتقسيم تاني.');
      return;
    }
    const next = moveCatalogProduct(records, item.id, {
      category: path.category,
      subcategory: path.subcategory,
      sectionId: target.subId,
      place: target.place
    });
    setRecords(sortCatalog(next));
    const from = `${item.category} / ${item.subcategory}`;
    const to = `${path.category} / ${path.subcategory}`;
    setNote(
      from === to
        ? `«${item.name}» اتنقل ${target.place === 'top' ? 'لأول' : 'لآخر'} القسم.`
        : `«${item.name}» اتنقل من ${from} إلى ${to}${
            target.place === 'top' ? ' (أول القسم)' : ' (آخر القسم)'
          }.`
    );
  };

  const handleOrder = (item: CatalogRecord, mode: 'up' | 'down' | 'top') => {
    const next = reorderCatalogProduct(records, item.id, mode);
    if (next === records) {
      setNote(
        mode === 'top'
          ? `«${item.name}» أول قسمه بالفعل.`
          : `مش ممكن يتحرك أكتر في الاتجاه ده.`
      );
      return;
    }
    setRecords(sortCatalog(next));
    setNote(
      mode === 'top'
        ? `«${item.name}» طلع أول ${item.subcategory}.`
        : `اتغير ترتيب «${item.name}» في ${item.subcategory}.`
    );
  };

  return (
    <section className="space-y-4">
      <div className="bg-white border border-tavila-border rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <h2 className="font-extrabold text-sm sm:text-base">
            المنتجات (الكتالوج)
          </h2>
          <span className="text-[11px] font-extrabold text-tavila-muted">
            {records.length} منتج محفوظ
          </span>
        </div>
        <p className="text-[11px] text-tavila-muted leading-relaxed">
          كل المنتجات بقت بيانات محفوظة، بتضيف وتعدل من هنا من غير كود. ترفع صورة
          من الجهاز، تعاين المنتج زي ما العميل بيشوفه، وتنقله بين الأقسام أو تغير
          ترتيبه جوه قسمه.
        </p>

        <div className="grid grid-cols-2 gap-2">
          <label className="space-y-1 col-span-2">
            <span className={labelCls}>اسم المنتج</span>
            <input
              className={field}
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="مثال: لبن جهينة كامل الدسم ١ لتر"
            />
          </label>

          <label className="space-y-1">
            <span className={labelCls}>القسم</span>
            <input
              className={field}
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              list="catalog-categories"
              placeholder="الماركت"
            />
            <datalist id="catalog-categories">
              {sections.map((item) => (
                <option key={item} value={item} />
              ))}
            </datalist>
          </label>

          <label className="space-y-1">
            <span className={labelCls}>التقسيم الفرعي</span>
            <input
              className={field}
              value={subcategory}
              onChange={(event) => setSubcategory(event.target.value)}
              list="catalog-subcategories"
              placeholder="الألبان"
            />
            <datalist id="catalog-subcategories">
              {subsFor(category).map((item) => (
                <option key={item} value={item} />
              ))}
            </datalist>
          </label>

          <label className="space-y-1">
            <span className={labelCls}>الماركة</span>
            <input
              className={field}
              value={brand}
              onChange={(event) => setBrand(event.target.value)}
              placeholder="جهينة"
            />
          </label>

          <label className="space-y-1">
            <span className={labelCls}>الحجم / الوزن</span>
            <input
              className={field}
              value={packSize}
              onChange={(event) => setPackSize(event.target.value)}
              placeholder="1 لتر"
            />
          </label>

          <label className="space-y-1">
            <span className={labelCls}>السعر (جنيه)</span>
            <input
              className={field}
              type="number"
              value={price}
              onChange={(event) => setPrice(event.target.value)}
              placeholder="58.5"
            />
          </label>

          <label className="space-y-1">
            <span className={labelCls}>المخزون</span>
            <input
              className={field}
              type="number"
              value={stock}
              onChange={(event) => setStock(event.target.value)}
              placeholder="24"
            />
          </label>

          <ImagePicker
            label="صورة المنتج"
            value={image}
            onChange={setImage}
          />

          <label className="space-y-1 col-span-2">
            <span className={labelCls}>حالة المنتج</span>
            <select
              className={field}
              value={availability}
              onChange={(event) =>
                setAvailability(event.target.value as CatalogAvailability)
              }
            >
              {(
                Object.keys(CATALOG_AVAILABILITY_LABELS) as CatalogAvailability[]
              ).map((key) => (
                <option key={key} value={key}>
                  {CATALOG_AVAILABILITY_LABELS[key]}
                </option>
              ))}
            </select>
          </label>
        </div>

        {note && (
          <div className="text-[11px] font-extrabold text-tavila-green bg-tavila-green-soft border border-tavila-border rounded-lg px-2.5 py-2">
            {note}
          </div>
        )}

        <button
          type="button"
          onClick={handleAdd}
          className="w-full px-4 py-3 rounded-xl bg-tavila-green text-white text-xs font-extrabold"
        >
          إضافة المنتج للكتالوج
        </button>
      </div>

      <div className="bg-white border border-tavila-border rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <h2 className="font-extrabold text-sm sm:text-base">
            تعديل منتج موجود
          </h2>
          <span className="text-[11px] text-tavila-muted">
            أول ٤٠ نتيجة بس
          </span>
        </div>
        <input
          className={field}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="ابحث بالاسم أو القسم"
        />
        <div className="space-y-2">
          {visible.length === 0 && (
            <p className="text-xs text-tavila-muted">مفيش نتائج.</p>
          )}
          {visible.map((item) => {
            const place = groupSize(item);
            return (
              <div
                key={item.id}
                className="border border-tavila-border rounded-xl p-2.5 bg-tavila-bg space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-xs font-extrabold">{item.name}</span>
                  <span className="text-[10px] text-tavila-muted" dir="ltr">
                    {item.id}
                  </span>
                </div>
                <div className="text-[11px] text-tavila-muted">
                  {item.category} • {item.subcategory} •{' '}
                  {CATALOG_AVAILABILITY_LABELS[item.availability]} • ترتيب{' '}
                  {place.index} من {place.size}
                </div>
                {item.priceConfidence && (
                  <div className="text-[10px] font-extrabold text-tavila-orange-dark">
                    {PRICE_CONFIDENCE_LABELS[item.priceConfidence]}
                    {item.priceNote ? ` — ${item.priceNote.slice(0, 90)}` : ''}
                  </div>
                )}
                {item.pricePinned && (
                  <div className="flex items-center justify-between gap-2 flex-wrap rounded-lg border border-tavila-green bg-tavila-green-soft px-2 py-1.5">
                    <span className="text-[10px] font-extrabold text-tavila-green leading-relaxed">
                      السعر ده معدّل بإيدك، فهو مثبّت: التحديث التلقائي من ملف
                      الأسعار مش هيغيّره.
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const filePrices = catalogFilePrices();
                        const entry = filePrices[item.id];
                        setRecords(
                          sortCatalog(unpinCatalogPrice(item.id, filePrices))
                        );
                        setNote(
                          entry
                            ? `اتلغى تثبيت سعر «${item.name}»، ورجع لسعر الملف: ${money(entry.price)} جنيه.`
                            : `اتلغى تثبيت سعر «${item.name}». المنتج ده مش في ملف الأسعار، فسعره اللي كتبته هو اللي هيفضل.`
                        );
                      }}
                      className={chipBtn}
                    >
                      إلغاء التثبيت (الملف ياخد باله)
                    </button>
                  </div>
                )}
                <div className="flex items-center gap-2 flex-wrap">
                  <label className="text-[10px] font-extrabold text-tavila-muted">
                    السعر
                    <input
                      className={`${field} w-20 mt-1`}
                      type="number"
                      value={item.price ?? ''}
                      onChange={(event) =>
                        updateField(item.id, {
                          price:
                            event.target.value === ''
                              ? null
                              : Number(event.target.value),
                          // سعر بإيد اللوحة: بيتثبّت، وملف الأسعار بعد كده مش بيغيّره.
                          pricePinned: true,
                          availability:
                            event.target.value === ''
                              ? 'price_pending'
                              : item.availability === 'price_pending'
                                ? 'available'
                                : item.availability
                        })
                      }
                    />
                  </label>
                  <label className="text-[10px] font-extrabold text-tavila-muted">
                    المخزون
                    <input
                      className={`${field} w-20 mt-1`}
                      type="number"
                      value={item.stockCount ?? 0}
                      onChange={(event) =>
                        updateField(item.id, {
                          stockCount: Number(event.target.value) || 0
                        })
                      }
                    />
                  </label>
                  <label className="text-[10px] font-extrabold text-tavila-muted">
                    الحالة
                    <select
                      className={`${field} mt-1`}
                      value={item.availability}
                      onChange={(event) =>
                        updateField(item.id, {
                          availability: event.target
                            .value as CatalogAvailability
                        })
                      }
                    >
                      {(
                        Object.keys(
                          CATALOG_AVAILABILITY_LABELS
                        ) as CatalogAvailability[]
                      ).map((key) => (
                        <option key={key} value={key}>
                          {CATALOG_AVAILABILITY_LABELS[key]}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={() =>
                      setPreviewId(previewId === item.id ? '' : item.id)
                    }
                    className={chipBtn}
                  >
                    {previewId === item.id ? 'إغلاق المعاينة' : 'معاينة كالعميل'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleOrder(item, 'top')}
                    className={chipBtn}
                  >
                    أول القسم
                  </button>
                  <button
                    type="button"
                    onClick={() => handleOrder(item, 'up')}
                    className={chipBtn}
                  >
                    لأعلى
                  </button>
                  <button
                    type="button"
                    onClick={() => handleOrder(item, 'down')}
                    className={chipBtn}
                  >
                    لأسفل
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRecords(deleteCatalogProduct(item.id));
                      setNote(`اتحذف من الكتالوج: ${item.name}`);
                    }}
                    className="px-3 py-1.5 rounded-lg border border-red-200 bg-red-50 text-red-700 text-[11px] font-extrabold"
                  >
                    حذف
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingId(editingId === item.id ? '' : item.id)
                    }
                    className={chipBtn}
                  >
                    {editingId === item.id ? 'إغلاق' : 'تفاصيل'}
                  </button>
                </div>
                {previewId === item.id && (
                  <PreviewBlock
                    record={item}
                    onClose={() => setPreviewId('')}
                  />
                )}
                {editingId === item.id && (
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <label className="space-y-1 col-span-2">
                      <span className={labelCls}>الاسم</span>
                      <input
                        className={field}
                        value={item.name}
                        onChange={(event) =>
                          updateField(item.id, { name: event.target.value })
                        }
                      />
                    </label>
                    <ImagePicker
                      label="صورة المنتج"
                      value={item.image}
                      onChange={(next) =>
                        updateField(item.id, { image: next })
                      }
                    />
                    <MoveBox
                      key={`${item.id}-${item.category}-${item.subcategory}`}
                      record={item}
                      options={sectionOptions}
                      onMove={(target) => handleMove(item, target)}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

    </section>
  );
}
