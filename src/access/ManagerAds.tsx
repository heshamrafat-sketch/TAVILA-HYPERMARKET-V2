// بانل إعلانات الواجهة: صورة + أكتر من مكان + مدة + شكل الإعلان.
// كل حاجة بتتحفظ في الداتابيز، والإعلان المنتهي بيقف لوحده.
import React, { useEffect, useMemo, useState } from 'react';
import { supabase, PRODUCT_IMAGE_BUCKET } from '../lib/supabase';
import { supabaseUrl, supabaseAnonKey } from '../lib/supabaseEnv';

type AdRow = {
  id: string;
  slot: string;
  title: string | null;
  subtitle: string | null;
  image_url: string;
  starts_at: string;
  ends_at: string | null;
  active: boolean;
};

// الأماكن اللي بتترسم فعلاً في المتجر دلوقتي. أي مكان تاني مش في القائمة
// لأنه مش معروض على الواجهة (شريط الهوية مثلًا بيتعرض في المعاينة بس).
const SLOTS: { id: string; label: string; where: string }[] = [
  {
    id: 'campaigns',
    label: 'شريط العروض (أعلى الرئيسية)',
    where: 'أول شريط تحت الهيدر — بياخد عنوان وشارة ولافتة خصم',
  },
  {
    id: 'partner_cta',
    label: 'بانر انضمام الشركاء',
    where: 'بعد شبكة الأقسام في نص الرئيسية',
  },
  {
    id: 'category_page',
    label: 'إعلان جوّه صفحة القسم',
    where: 'شريط قصير تحت عنوان القسم وقبل المنتجات — ما بيزقش المنتجات لتحت',
  },
];

const todayInput = () => new Date().toISOString().slice(0, 10);

export default function ManagerAds() {
  const [ads, setAds] = useState<AdRow[]>([]);
  const [slots, setSlots] = useState<string[]>([]);
  const [imageUrl, setImageUrl] = useState('');
  const [imageRatio, setImageRatio] = useState(0);
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [badge, setBadge] = useState('');
  const [discount, setDiscount] = useState('');
  const [linkKind, setLinkKind] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [linkCategory, setLinkCategory] = useState('');
  const [linkSub, setLinkSub] = useState('');
  const [startsAt, setStartsAt] = useState(todayInput());
  const [endsAt, setEndsAt] = useState('');
  const [state, setState] = useState<'idle' | 'uploading' | 'saving' | 'error' | 'done'>('idle');
  const [message, setMessage] = useState('');
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from('storefront_ads')
        .select('id, slot, title, subtitle, image_url, starts_at, ends_at, active')
        .order('created_at', { ascending: false });
      setAds((data as AdRow[]) || []);
    })();
  }, [refresh]);

  const token = () =>
    typeof sessionStorage === 'undefined'
      ? ''
      : sessionStorage.getItem('tavila-manager-token') || '';

  const call = async (body: Record<string, unknown>) => {
    const res = await fetch(`${supabaseUrl}/functions/v1/gm-unlock`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${supabaseAnonKey}`,
        apikey: supabaseAnonKey,
      },
      body: JSON.stringify({ ...body, token: token() }),
    });
    return { ok: res.ok, body: await res.json().catch(() => ({})) };
  };

  const upload = async (file: File) => {
    setState('uploading');
    setMessage('');
    const path = `ads/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '')}`;
    const { error } = await supabase.storage
      .from(PRODUCT_IMAGE_BUCKET)
      .upload(path, file, { upsert: false });
    if (error) {
      setState('error');
      setMessage('مش قادر أرفع الصورة. جرّب صورة أصغر أو نوع تاني.');
      return;
    }
    const { data } = supabase.storage.from(PRODUCT_IMAGE_BUCKET).getPublicUrl(path);
    setImageUrl(data.publicUrl);
    setState('idle');
  };

  const save = async () => {
    if (slots.length === 0 || !imageUrl) {
      setState('error');
      setMessage('اختار صورة ومكان واحد على الأقل.');
      return;
    }
    if (linkKind === 'url' && !linkUrl.trim()) {
      setState('error');
      setMessage('اكتب اللينك اللي الإعلان يفتحه، أو اختار «مفيش ربط».');
      return;
    }
    if (
      (linkKind === 'category' || linkKind === 'subcategory') &&
      !linkCategory.trim()
    ) {
      setState('error');
      setMessage('اكتب اسم القسم اللي الإعلان يفتحه.');
      return;
    }
    if (linkKind === 'subcategory' && !linkSub.trim()) {
      setState('error');
      setMessage('اكتب اسم القسم الفرعي كمان.');
      return;
    }
    setState('saving');
    const { ok, body } = await call({
      action: 'save_ad',
      ad: {
        slots,
        imageUrl,
        title,
        subtitle,
        badgeText: badge,
        discountLabel: discount,
        linkKind: linkKind || null,
        linkValue:
          linkKind === 'url'
            ? linkUrl.trim()
            : linkKind === 'category' || linkKind === 'subcategory'
              ? linkCategory.trim()
              : null,
        linkSub: linkKind === 'subcategory' ? linkSub.trim() : null,
        startsAt: new Date(`${startsAt}T00:00:00`).toISOString(),
        endsAt: endsAt ? new Date(`${endsAt}T23:59:59`).toISOString() : null,
      },
    });
    if (ok && body?.ok) {
      setState('done');
      setMessage('الإعلان اتحفظ وطلع على الواجهة في الأماكن اللي اخترتها.');
      setSlots([]);
      setLinkKind('');
      setLinkUrl('');
      setLinkCategory('');
      setLinkSub('');
      setImageUrl('');
      setImageRatio(0);
      setTitle('');
      setSubtitle('');
      setBadge('');
      setDiscount('');
      setEndsAt('');
      setRefresh((n) => n + 1);
      return;
    }
    setState('error');
    setMessage(
      body?.error === 'unauthorized'
        ? 'الجلسة خلصت. اقفل الصفحة وافتحها بالكود تاني.'
        : 'مش قادر أحفظ الإعلان دلوقتي.'
    );
  };

  const remove = async (id: string) => {
    const { ok } = await call({ action: 'delete_ad', adId: id });
    if (ok) setRefresh((n) => n + 1);
  };

  const live = useMemo(
    () =>
      ads.filter(
        (a) => a.active && (!a.ends_at || new Date(a.ends_at).getTime() > Date.now())
      ),
    [ads]
  );

  return (
    <div className="tavila-order-card mgr-panel-card">
      <strong className="mgr-card-title">إعلانات الواجهة</strong>

      <div style={{ display: 'grid', gap: 8 }}>
        <label className="mgr-label">
          صورة الإعلان
          <input
            type="file"
            accept="image/*"
            className="tavila-input"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) upload(file);
            }}
          />
        </label>
        {state === 'uploading' && (
          <p style={{ margin: 0, fontSize: 11.5, color: '#777' }}>بيرفع الصورة…</p>
        )}
        {imageUrl && (
          <div>
            <div
              style={{
                border: '1px solid #f1e5dc',
                borderRadius: 14,
                padding: 10,
                background: '#fffdfb',
                marginBottom: 8
              }}
            >
              <div className="mgr-label" style={{ marginBottom: 6 }}>
                معاينة على الموبايل — زي ما هتظهر في المتجر بالظبط
              </div>
              {slots.length === 0 ? (
                <p className="mgr-screens-hint">
                  اختار مكان واحد على الأقل عشان تشوف المعاينة في مكانها.
                </p>
              ) : (
                slots.map((slotId) => {
                  const slot = SLOTS.find((x) => x.id === slotId);
                  return (
                    <div key={slotId} style={{ marginBottom: 10 }}>
                      <p
                        style={{
                          margin: '0 0 4px',
                          fontSize: 11,
                          color: '#777',
                          fontWeight: 700
                        }}
                      >
                        {slot ? slot.label : slotId}
                      </p>
                      <div
                        style={{
                          border: '1px solid #f1e5dc',
                          borderRadius: slotId === 'partner_cta' ? 14 : 12,
                          overflow: 'hidden',
                          background: '#fffaf6'
                        }}
                      >
                        <img
                          src={imageUrl}
                          alt="معاينة الإعلان"
                          onLoad={(e) => {
                            const img = e.currentTarget;
                            setImageRatio(
                              img.naturalWidth > 0
                                ? img.naturalHeight / img.naturalWidth
                                : 0
                            );
                          }}
                          style={{
                            display: 'block',
                            width: '100%',
                            height: 'auto',
                            maxHeight: slotId === 'partner_cta' ? 260 : 458,
                            objectFit: 'contain'
                          }}
                        />
                      </div>
                    </div>
                  );
                })
              )}
              <p className="mgr-screens-hint" style={{ margin: '2px 0 0' }}>
                الضغط عليه يفتح:{' '}
                {linkKind === 'offers'
                  ? 'صفحة العروض'
                  : linkKind === 'category'
                    ? `قسم: ${linkCategory || '— لسه مكتوبش'}`
                    : linkKind === 'subcategory'
                      ? `قسم فرعي: ${linkSub || '—'} داخل ${linkCategory || '—'}`
                      : linkKind === 'url'
                        ? linkUrl || '— لسه مكتوبش'
                        : 'مفيش ربط (مش هيتضغط)'}
              </p>
              <p className="mgr-screens-hint" style={{ margin: '2px 0 0' }}>
                بيظهر من {startsAt || '—'} {endsAt ? `لحد ${endsAt}` : '— من غير تاريخ نهاية'}
              </p>
            </div>
            {imageRatio > 1.25 && (
              <p style={{ margin: '6px 0 0', fontSize: 11, color: '#b45309' }}>
                الصورة أطول من المسموح (طولها {imageRatio.toFixed(2)} ضعف عرضها).
                هتتعرض كاملة من غير قص، بس أصغر من عرض المكان. الأفضل صورة أوسع،
                لحد ١.٢٥ ضعف العرض.
              </p>
            )}
            {imageRatio > 0 && imageRatio < 0.18 && (
              <p style={{ margin: '6px 0 0', fontSize: 11, color: '#777' }}>
                الصورة عريضة أوي، فهتطلع شريط رفيع. لو عايزها تبان أكتر، ارفع
                صورة أقرب للمربع.
              </p>
            )}
          </div>
        )}

        <div>
          <div className="mgr-label">الأماكن (أكتر من واحد مسموح)</div>
          <div style={{ display: 'grid', gap: 4 }}>
            {SLOTS.map((slot) => (
              <label
                key={slot.id}
                style={{ display: 'flex', gap: 6, alignItems: 'center', fontSize: 12 }}
              >
                <input
                  type="checkbox"
                  checked={slots.includes(slot.id)}
                  onChange={(e) =>
                    setSlots((prev) =>
                      e.target.checked
                        ? [...prev, slot.id]
                        : prev.filter((x) => x !== slot.id)
                    )
                  }
                />
                <span>
                  {slot.label} <span style={{ color: '#999' }}>— {slot.where}</span>
                </span>
              </label>
            ))}
          </div>
        </div>

        <div>
          <div className="mgr-label">لما حد يضغط على الإعلان يفتح إيه؟</div>
          <select
            className="tavila-input"
            value={linkKind}
            onChange={(e) => setLinkKind(e.target.value)}
          >
            <option value="">مفيش ربط — الإعلان يتعرض بس</option>
            <option value="offers">صفحة العروض</option>
            <option value="category">قسم</option>
            <option value="subcategory">قسم فرعي</option>
            <option value="url">صفحة أو لينك جديد</option>
          </select>
          {linkKind === 'url' && (
            <input
              type="text"
              className="tavila-input"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              placeholder="https://..."
              style={{ marginTop: 6 }}
            />
          )}
          {(linkKind === 'category' || linkKind === 'subcategory') && (
            <input
              type="text"
              className="tavila-input"
              value={linkCategory}
              onChange={(e) => setLinkCategory(e.target.value)}
              placeholder="اسم القسم زي ما هو في المتجر"
              style={{ marginTop: 6 }}
            />
          )}
          {linkKind === 'subcategory' && (
            <input
              type="text"
              className="tavila-input"
              value={linkSub}
              onChange={(e) => setLinkSub(e.target.value)}
              placeholder="اسم القسم الفرعي"
              style={{ marginTop: 6 }}
            />
          )}
          {linkKind === 'offers' && (
            <p style={{ margin: '6px 0 0', fontSize: 11, color: '#777' }}>
              بيفتح صفحة العروض اللي زرار «شوف العروض» بيروحها: المنتجات اللي
              عليها خصم حقيقي.
            </p>
          )}
        </div>

        <label className="mgr-label">
          عنوان (اختياري)
          <input
            type="text"
            className="tavila-input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </label>
        <label className="mgr-label">
          سطر تحت العنوان (اختياري)
          <input
            type="text"
            className="tavila-input"
            value={subtitle}
            onChange={(e) => setSubtitle(e.target.value)}
          />
        </label>
        <div style={{ display: 'flex', gap: 8 }}>
          <label className="mgr-label" style={{ flex: 1 }}>
            شارة (اختياري)
            <input
              type="text"
              className="tavila-input"
              value={badge}
              onChange={(e) => setBadge(e.target.value)}
            />
          </label>
          <label className="mgr-label" style={{ flex: 1 }}>
            لافتة خصم (اختياري)
            <input
              type="text"
              className="tavila-input"
              value={discount}
              onChange={(e) => setDiscount(e.target.value)}
            />
          </label>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <label className="mgr-label" style={{ flex: 1 }}>
            يبدأ
            <input
              type="date"
              className="tavila-input"
              value={startsAt}
              onChange={(e) => setStartsAt(e.target.value)}
            />
          </label>
          <label className="mgr-label" style={{ flex: 1 }}>
            ينتهي (فاضي = مفتوح)
            <input
              type="date"
              className="tavila-input"
              value={endsAt}
              onChange={(e) => setEndsAt(e.target.value)}
            />
          </label>
        </div>

        <button
          type="button"
          className="tavila-primary"
          onClick={save}
          disabled={state === 'saving' || state === 'uploading'}
        >
          {state === 'saving' ? 'بيتحفظ…' : 'حفظ الإعلان'}
        </button>
        {state === 'done' && (
          <p style={{ margin: 0, color: '#14532d', fontWeight: 800, fontSize: 12 }}>
            {message}
          </p>
        )}
        {state === 'error' && (
          <p style={{ margin: 0, color: '#b91c1c', fontWeight: 700, fontSize: 12 }}>
            {message}
          </p>
        )}

        <div style={{ marginTop: 6 }}>
          <div className="mgr-label">الإعلانات الشغالة ({live.length})</div>
          <div style={{ display: 'grid', gap: 6 }}>
            {live.map((ad) => (
              <div
                key={ad.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  border: '1px solid #f1e5dc',
                  borderRadius: 12,
                  padding: 8,
                }}
              >
                <img
                  src={ad.image_url}
                  alt=""
                  style={{ width: 56, height: 40, objectFit: 'cover', borderRadius: 8 }}
                />
                <div style={{ flex: 1, minWidth: 0, fontSize: 11.5 }}>
                  <div style={{ fontWeight: 800 }}>
                    {SLOTS.find((s) => s.id === ad.slot)?.label || ad.slot}
                  </div>
                  <div style={{ color: '#777' }}>
                    ينتهي: {ad.ends_at ? new Date(ad.ends_at).toLocaleDateString('ar-EG') : 'مفتوح'}
                  </div>
                </div>
                <button
                  type="button"
                  className="tavila-view-all"
                  onClick={() => remove(ad.id)}
                >
                  إيقاف
                </button>
              </div>
            ))}
            {live.length === 0 && (
              <p style={{ margin: 0, fontSize: 11.5, color: '#777' }}>
                مفيش إعلانات شغالة. الواجهة بتعرض صورها الأصلية.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
