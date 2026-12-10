import { useMemo, useState } from 'react';
import {
  CATALOG_AVAILABILITY_LABELS,
  deleteCatalogProduct,
  makeCatalogId,
  patchCatalogProduct,
  readCatalog,
  upsertCatalogProduct
} from './lib/catalogStore';
import type { CatalogAvailability, CatalogRecord } from './lib/catalogStore';

const field =
  'w-full px-3 py-2 rounded-xl border border-tavila-border bg-white text-xs font-bold';
const labelCls = 'text-[11px] font-extrabold text-tavila-muted';

export default function CatalogAdminPanel() {
  const [records, setRecords] = useState<CatalogRecord[]>(() => readCatalog([]));
  const [query, setQuery] = useState('');
  const [note, setNote] = useState('');
  const [editingId, setEditingId] = useState('');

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

  const categories = useMemo(
    () =>
      Array.from(new Set(records.map((item) => item.category).filter(Boolean))).sort(
        (a, b) => a.localeCompare(b, 'ar')
      ),
    [records]
  );

  const visible = useMemo(() => {
    const needle = query.trim();
    const list = needle
      ? records.filter((item) =>
          `${item.name} ${item.category} ${item.subcategory} ${item.brand}`
            .toLowerCase()
            .includes(needle.toLowerCase())
        )
      : records;
    return list.slice(0, 40);
  }, [records, query]);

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
      isDemo: false
    };
    const next = upsertCatalogProduct(record);
    setRecords(next);
    setName('');
    setSubcategory('');
    setBrand('');
    setPackSize('');
    setPrice('');
    setStock('');
    setImage('');
    setNote(`اتضاف المنتج: ${record.name} (${record.id}) — بيظهر في المتجر على طول.`);
  };

  const updateField = (id: string, patch: Partial<CatalogRecord>) => {
    setRecords(patchCatalogProduct(id, patch));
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
          كل المنتجات بقت بيانات محفوظة، بتضيف وتعدل من هنا من غير كود. ملف
          المنتجات القديم بقى بيانات أول تشغيل بس، وأي منتج جديد بيتضاف بنفسه.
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
              {categories.map((item) => (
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
              placeholder="الألبان"
            />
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

          <label className="space-y-1 col-span-2">
            <span className={labelCls}>رابط الصورة (اختياري)</span>
            <input
              className={field}
              value={image}
              onChange={(event) => setImage(event.target.value)}
              placeholder="https://..."
              dir="ltr"
            />
          </label>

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
          {visible.map((item) => (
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
                {CATALOG_AVAILABILITY_LABELS[item.availability]}
              </div>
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
                        availability: event.target.value as CatalogAvailability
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
                  onClick={() => setEditingId(editingId === item.id ? '' : item.id)}
                  className="px-3 py-1.5 rounded-lg border border-tavila-border bg-white text-tavila-text text-[11px] font-extrabold"
                >
                  {editingId === item.id ? 'إغلاق' : 'تفاصيل'}
                </button>
              </div>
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
                  <label className="space-y-1">
                    <span className={labelCls}>القسم</span>
                    <input
                      className={field}
                      value={item.category}
                      onChange={(event) =>
                        updateField(item.id, { category: event.target.value })
                      }
                    />
                  </label>
                  <label className="space-y-1">
                    <span className={labelCls}>التقسيم</span>
                    <input
                      className={field}
                      value={item.subcategory}
                      onChange={(event) =>
                        updateField(item.id, { subcategory: event.target.value })
                      }
                    />
                  </label>
                  <label className="space-y-1 col-span-2">
                    <span className={labelCls}>رابط الصورة</span>
                    <input
                      className={field}
                      value={item.image}
                      dir="ltr"
                      onChange={(event) =>
                        updateField(item.id, { image: event.target.value })
                      }
                    />
                  </label>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
