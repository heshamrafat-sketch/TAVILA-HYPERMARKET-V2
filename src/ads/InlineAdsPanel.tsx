import { useEffect, useMemo, useRef, useState } from "react";
import { formatPoints } from "../points/pointsFormat";
import {
  categorySignalLabel,
  destinationLabelSafe,
  isAdRenderable,
  newAdId,
  readDestinations,
  readInlineAds,
  sortCategoriesByNeed,
  suggestCategories,
  writeInlineAds,
  type AdDestinationIndex,
  type AdDestinationType,
  type InlineAdStrip,
} from "./inlineAds";

interface InlineAdsPanelProps {
  canEdit?: boolean;
}

type Draft = {
  id: string;
  imageUrl: string;
  headline: string;
  subline: string;
  destinationType: AdDestinationType | "";
  destinationValue: string;
  active: boolean;
};

const emptyDraft = (): Draft => ({
  id: "",
  imageUrl: "",
  headline: "",
  subline: "",
  destinationType: "",
  destinationValue: "",
  active: true,
});

const toDraft = (strip: InlineAdStrip): Draft => ({
  id: strip.id,
  imageUrl: strip.imageUrl,
  headline: strip.headline,
  subline: strip.subline,
  destinationType: strip.destinationType ?? "",
  destinationValue: strip.destinationValue,
  active: strip.active,
});

const destinationKey = (draft: Draft): string => {
  if (draft.destinationType === "offers") return "offers";
  if (draft.destinationType === "category" && draft.destinationValue)
    return `cat:${draft.destinationValue}`;
  return "";
};

/**
 * إدارة الشرايط الإعلانية اللي بتظهر بين صفوف المنتجات.
 * الوجهات: قسم أو صفحة العروض. الأقسام بتترتب بالأقل مبيعًا الأول،
 * وفيه اقتراح بضغطة واحدة لثلاث أقسام محتاجة دفع.
 */
export default function InlineAdsPanel({ canEdit = true }: InlineAdsPanelProps) {
  const [strips, setStrips] = useState<InlineAdStrip[]>(() => readInlineAds());
  const [draft, setDraft] = useState<Draft>(() => emptyDraft());
  const [notice, setNotice] = useState("");
  const [destinations, setDestinations] = useState<AdDestinationIndex>(() => readDestinations());
  const fileRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setDestinations(readDestinations());
  }, []);

  const totalTaps = useMemo(
    () => strips.reduce((total, strip) => total + strip.taps, 0),
    [strips]
  );
  const orderedCategories = useMemo(
    () => sortCategoriesByNeed(destinations.categories),
    [destinations.categories]
  );
  const suggestions = useMemo(() => suggestCategories(destinations, 3), [destinations]);

  const save = (next: InlineAdStrip[]) => {
    const written = writeInlineAds(next);
    setStrips(written);
  };

  const handleImage = (file: File | null) => {
    if (!file) return;
    if (file.size > 400 * 1024) {
      setNotice("الصورة كبيرة (أكبر من ٤٠٠ كيلو). صغّرها الأول عشان تتخزن في المتصفح.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      setDraft((prev) => ({ ...prev, imageUrl: result }));
      setNotice("");
    };
    reader.readAsDataURL(file);
  };

  const handleSaveDraft = () => {
    if (!canEdit) return;
    if (!draft.headline.trim()) {
      setNotice("اكتب عنوان الشريط الأول.");
      return;
    }
    if (!draft.imageUrl.trim()) {
      setNotice("اختار صورة للشريط.");
      return;
    }
    if (!draft.destinationType) {
      setNotice("اختار وجهة: قسم أو صفحة العروض. من غير وجهة الشريط مش بيظهر.");
      return;
    }
    if (draft.destinationType === "category" && !draft.destinationValue.trim()) {
      setNotice("اختار القسم اللي الشريط بيودّي عليه.");
      return;
    }
    const strip: InlineAdStrip = {
      id: draft.id || newAdId(),
      imageUrl: draft.imageUrl,
      headline: draft.headline.trim(),
      subline: draft.subline.trim(),
      destinationType: draft.destinationType,
      destinationValue: draft.destinationType === "offers" ? "" : draft.destinationValue.trim(),
      active: draft.active,
      taps: strips.find((item) => item.id === draft.id)?.taps ?? 0,
      updatedAt: new Date().toISOString(),
    };
    const next = draft.id
      ? strips.map((item) => (item.id === draft.id ? strip : item))
      : [...strips, strip];
    save(next);
    setDraft(emptyDraft());
    if (fileRef.current) fileRef.current.value = "";
    setNotice("تم حفظ الشريط. بيظهر بعد كل ٣ صفوف منتجات لو مفعّل وله وجهة.");
  };

  const toggleActive = (id: string) => {
    if (!canEdit) return;
    save(strips.map((item) => (item.id === id ? { ...item, active: !item.active } : item)));
  };

  const remove = (id: string) => {
    if (!canEdit) return;
    save(strips.filter((item) => item.id !== id));
    if (draft.id === id) setDraft(emptyDraft());
  };

  const resetTaps = (id: string) => {
    if (!canEdit) return;
    save(strips.map((item) => (item.id === id ? { ...item, taps: 0 } : item)));
  };

  const applyDestination = (value: string) => {
    if (!value) {
      setDraft((prev) => ({ ...prev, destinationType: "", destinationValue: "" }));
      return;
    }
    if (value === "offers") {
      setDraft((prev) => ({ ...prev, destinationType: "offers", destinationValue: "" }));
      return;
    }
    if (value.startsWith("cat:")) {
      setDraft((prev) => ({
        ...prev,
        destinationType: "category",
        destinationValue: value.slice(4),
      }));
    }
  };

  return (
    <section className="bg-white border border-tavila-border rounded-2xl p-4 sm:p-5 space-y-4">
      <div className="flex items-start justify-between gap-2 flex-wrap">
        <div>
          <h2 className="font-extrabold text-base sm:text-lg">شرايط إعلانية بين المنتجات</h2>
          <p className="text-xs text-tavila-muted mt-1 leading-relaxed">
            شريط واحد بعد كل ٣ صفوف منتجات، جوّه شبكة المنتجات نفسها. الشريط كله بيتضغط وبيودّي
            على قسم أو صفحة العروض، وبيعدّ ضغطاته. من غير وجهة مش بيظهر.
          </p>
        </div>
        <span className="bg-tavila-orange-light text-tavila-text text-[10px] font-extrabold px-2.5 py-1 rounded-full whitespace-nowrap">
          {formatPoints(strips.length)} شريط · {formatPoints(totalTaps)} ضغطة
        </span>
      </div>

      {!canEdit && (
        <div className="text-xs bg-tavila-bg border border-tavila-border rounded-xl p-2.5 text-tavila-muted">
          الشرايط دي للمدير العام. تقدر تشوفها هنا، وتعديلها من حسابه.
        </div>
      )}

      {strips.length > 0 && (
        <div className="space-y-2">
          {strips.map((strip) => (
            <div
              key={strip.id}
              className="border border-tavila-border rounded-xl p-2.5 flex items-start gap-2.5"
            >
              <div
                className="w-16 h-12 rounded-lg bg-tavila-bg border border-tavila-border shrink-0"
                style={{
                  backgroundImage: strip.imageUrl ? `url("${strip.imageUrl}")` : undefined,
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                }}
              />
              <div className="min-w-0 flex-1 space-y-0.5">
                <div className="text-xs font-extrabold text-tavila-text truncate">
                  {strip.headline || "بدون عنوان"}
                </div>
                <div className="text-[10px] text-tavila-muted truncate">
                  {destinationLabelSafe(strip)} 
                </div>
                <div className="flex items-center gap-2 text-[10px] font-bold flex-wrap">
                  <span className={strip.active ? "text-tavila-green" : "text-tavila-muted"}>
                    {strip.active ? "مفعّل" : "متوقف"}
                  </span>
                  <span className="text-tavila-muted">·</span>
                  <span className="text-tavila-text">{formatPoints(strip.taps)} ضغطة</span>
                  {!isAdRenderable(strip) && (
                    <span className="text-amber-700">· مش بيظهر في المتجر</span>
                  )}
                </div>
              </div>
              <div className="flex flex-col gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => toggleActive(strip.id)}
                  disabled={!canEdit}
                  className="text-[10px] font-extrabold border border-tavila-border rounded-lg px-2 py-1 disabled:opacity-50"
                >
                  {strip.active ? "إيقاف" : "تشغيل"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDraft(toDraft(strip));
                    setNotice("");
                  }}
                  disabled={!canEdit}
                  className="text-[10px] font-extrabold border border-tavila-border rounded-lg px-2 py-1 disabled:opacity-50"
                >
                  تعديل
                </button>
                <button
                  type="button"
                  onClick={() => resetTaps(strip.id)}
                  disabled={!canEdit}
                  className="text-[10px] font-extrabold border border-tavila-border rounded-lg px-2 py-1 disabled:opacity-50"
                >
                  تصفير العدّاد
                </button>
                <button
                  type="button"
                  onClick={() => remove(strip.id)}
                  disabled={!canEdit}
                  className="text-[10px] font-extrabold border border-red-200 text-red-700 rounded-lg px-2 py-1 disabled:opacity-50"
                >
                  حذف
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="border border-tavila-border rounded-xl p-3 space-y-2.5 bg-tavila-bg">
        <div className="text-[11.5px] font-bold text-tavila-text">
          {draft.id ? "تعديل شريط" : "شريط جديد"}
        </div>

        <label className="flex flex-col gap-1">
          <span className="text-[10.5px] font-bold text-tavila-muted">الصورة</span>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            disabled={!canEdit}
            onChange={(e) => handleImage(e.target.files?.[0] ?? null)}
            className="text-[11px]"
          />
          <input
            type="text"
            value={draft.imageUrl.startsWith("data:") ? "" : draft.imageUrl}
            disabled={!canEdit}
            onChange={(e) => setDraft((prev) => ({ ...prev, imageUrl: e.target.value }))}
            placeholder="أو الصق رابط صورة"
            className="w-full border border-tavila-border rounded-lg bg-white px-2 py-1.5 text-[11px]"
          />
          {draft.imageUrl ? (
            <div
              className="h-16 rounded-lg border border-tavila-border"
              style={{
                backgroundImage: `url("${draft.imageUrl}")`,
                backgroundSize: "cover",
                backgroundPosition: "center",
              }}
            />
          ) : null}
        </label>

        <label className="flex flex-col gap-1">
          <span className="text-[10.5px] font-bold text-tavila-muted">العنوان</span>
          <input
            type="text"
            value={draft.headline}
            disabled={!canEdit}
            onChange={(e) => setDraft((prev) => ({ ...prev, headline: e.target.value }))}
            placeholder="مثال: عرض على الجبن والقهوة"
            className="w-full border border-tavila-border rounded-lg bg-white px-2 py-1.5 text-[11px] font-bold"
          />
        </label>

        <label className="flex flex-col gap-1">
          <span className="text-[10.5px] font-bold text-tavila-muted">سطر تحت العنوان (اختياري)</span>
          <input
            type="text"
            value={draft.subline}
            disabled={!canEdit}
            onChange={(e) => setDraft((prev) => ({ ...prev, subline: e.target.value }))}
            className="w-full border border-tavila-border rounded-lg bg-white px-2 py-1.5 text-[11px]"
          />
        </label>

        <div className="flex flex-col gap-1">
          <span className="text-[10.5px] font-bold text-tavila-muted">
            الوجهة (الأقل مبيعًا الأول)
          </span>
          <select
            value={destinationKey(draft)}
            disabled={!canEdit}
            onChange={(e) => applyDestination(e.target.value)}
            className="w-full border border-tavila-border rounded-lg bg-white px-2 py-1.5 text-[11px] font-bold"
          >
            <option value="">اختار وجهة</option>
            <option value="offers">صفحة العروض</option>
            {orderedCategories.map((signal) => (
              <option key={signal.name} value={`cat:${signal.name}`}>
                {signal.name} — {categorySignalLabel(signal)}
              </option>
            ))}
          </select>
          {!destinations.hasSalesHistory && (
            <span className="text-[9.5px] text-tavila-muted leading-relaxed">
              لسه مفيش مبيعات مسجلة في المتجر، فالترتيب أبجدي. أول ما تبدأ الطلبات هتظهر هنا
              بالأقل مبيعًا الأول، ومعاها آخر طلب لكل قسم.
            </span>
          )}
          {destinations.hasSalesHistory && suggestions.length > 0 && (
            <div className="flex items-center gap-2 flex-wrap mt-1">
              <button
                type="button"
                disabled={!canEdit}
                onClick={() => applyDestination(`cat:${suggestions[0].name}`)}
                className="text-[10px] font-extrabold bg-tavila-orange text-white rounded-lg px-2.5 py-1.5 disabled:opacity-50"
              >
                اقترح: {suggestions[0].name}
              </button>
              <span className="text-[9.5px] text-tavila-muted">
                الثلاثة المحتاجين دفع: {suggestions.map((item) => item.name).join(" · ")} — تقدر
                تغيّرها من القايمة.
              </span>
            </div>
          )}
        </div>

        <label className="flex items-center justify-between gap-2 border border-tavila-border rounded-lg bg-white px-2.5 py-2">
          <span className="text-[11px] font-bold text-tavila-text">مفعّل</span>
          <input
            type="checkbox"
            checked={draft.active}
            disabled={!canEdit}
            onChange={(e) => setDraft((prev) => ({ ...prev, active: e.target.checked }))}
            className="w-4 h-4 accent-tavila-orange"
          />
        </label>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleSaveDraft}
            disabled={!canEdit}
            className="bg-tavila-orange hover:bg-tavila-orange-dark text-white px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap disabled:opacity-50"
          >
            {draft.id ? "حفظ التعديل" : "إضافة الشريط"}
          </button>
          {draft.id && (
            <button
              type="button"
              onClick={() => {
                setDraft(emptyDraft());
                if (fileRef.current) fileRef.current.value = "";
              }}
              className="border border-tavila-border bg-white text-tavila-text px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap"
            >
              إلغاء
            </button>
          )}
        </div>
      </div>

      {notice && (
        <div className="text-xs bg-tavila-green-soft border border-tavila-green-soft text-tavila-green rounded-xl p-2.5 font-bold">
          {notice}
        </div>
      )}
    </section>
  );
}
