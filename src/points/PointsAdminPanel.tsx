import { useMemo, useState } from "react";
import {
  DEFAULT_POINTS_SETTINGS,
  readPointsSettings,
  resetPointsSettings,
  writePointsSettings,
  type PointsSettings,
} from "./pointsSettings";
import {
  egpValueOfPoints,
  pointsForOrderTotal,
  roundEgp,
  summarizePoints,
} from "./pointsEngine";
import { DEMO_POINTS_LEDGER, DEMO_POINTS_STATS } from "./demoPoints";

interface PointsAdminPanelProps {
  /** تعديل الأرقام للمدير العام بس، الأدمن بيشوفها للقراءة */
  canEdit?: boolean;
}

type Draft = {
  egpPerPoint: string;
  pointValueEgp: string;
  firstOrderBonus: string;
  reviewBonus: string;
  inviteFriendBonus: string;
  inviteeWelcomeBonus: string;
  minRedeemPoints: string;
  freeDeliveryPoints: string;
  maxRedeemShareOfOrder: string;
};

const toDraft = (settings: PointsSettings): Draft => ({
  egpPerPoint: String(settings.egpPerPoint),
  pointValueEgp: String(settings.pointValueEgp),
  firstOrderBonus: String(settings.firstOrderBonus),
  reviewBonus: String(settings.reviewBonus),
  inviteFriendBonus: String(settings.inviteFriendBonus),
  inviteeWelcomeBonus: String(settings.inviteeWelcomeBonus),
  minRedeemPoints: String(settings.minRedeemPoints),
  freeDeliveryPoints: String(settings.freeDeliveryPoints),
  maxRedeemShareOfOrder: String(settings.maxRedeemShareOfOrder),
});

const FIELDS: Array<{
  key: keyof Draft;
  label: string;
  hint: string;
  suffix: string;
}> = [
  { key: "egpPerPoint", label: "كل كام جنيه = نقطة", hint: "على الطلب المسلّم بس", suffix: "ج" },
  { key: "pointValueEgp", label: "قيمة النقطة", hint: "بالجنيه عند الاستبدال", suffix: "ج" },
  { key: "firstOrderBonus", label: "مكافأة أول طلب", hint: "مرة واحدة لكل عميل", suffix: "نقطة" },
  { key: "reviewBonus", label: "مكافأة التقييم", hint: "لكل طلب مسلّم", suffix: "نقطة" },
  { key: "inviteFriendBonus", label: "مكافأة الداعي", hint: "بعد أول طلب للصديق", suffix: "نقطة" },
  { key: "inviteeWelcomeBonus", label: "مكافأة الصديق", hint: "على أول طلب له", suffix: "نقطة" },
  { key: "minRedeemPoints", label: "أقل استبدال", hint: "أقل عدد نقاط للاستخدام", suffix: "نقطة" },
  { key: "freeDeliveryPoints", label: "نقاط التوصيل المجاني", hint: "تستبدل بتوصيل مجاني", suffix: "نقطة" },
  { key: "maxRedeemShareOfOrder", label: "أقصى نسبة من الطلب", hint: "تقدر النقاط تغطيها", suffix: "%" },
];

/**
 * إعدادات نظام النقاط والاستقطاب داخل تبويب التسويق.
 * كل رقم هنا بيتحفظ في إعدادات النقاط، والواجهة وصفحة النقاط بيقروا منه.
 */
export default function PointsAdminPanel({ canEdit = true }: PointsAdminPanelProps) {
  const [settings, setSettings] = useState<PointsSettings>(() => readPointsSettings());
  const [draft, setDraft] = useState<Draft>(() => toDraft(readPointsSettings()));
  const [notice, setNotice] = useState("");

  const draftSettings = useMemo<PointsSettings>(() => {
    return {
      ...settings,
      egpPerPoint: Number(draft.egpPerPoint) || settings.egpPerPoint,
      pointValueEgp: Number(draft.pointValueEgp) || settings.pointValueEgp,
      firstOrderBonus: Number(draft.firstOrderBonus) || 0,
      reviewBonus: Number(draft.reviewBonus) || 0,
      inviteFriendBonus: Number(draft.inviteFriendBonus) || 0,
      inviteeWelcomeBonus: Number(draft.inviteeWelcomeBonus) || 0,
      minRedeemPoints: Number(draft.minRedeemPoints) || settings.minRedeemPoints,
      freeDeliveryPoints: Number(draft.freeDeliveryPoints) || 0,
      maxRedeemShareOfOrder: Number(draft.maxRedeemShareOfOrder) || 0,
    };
  }, [draft, settings]);

  const exampleOrder = 355;
  const examplePoints = pointsForOrderTotal(exampleOrder, draftSettings);
  const minRedeemValue = egpValueOfPoints(draftSettings.minRedeemPoints, draftSettings);
  const summary = summarizePoints(DEMO_POINTS_LEDGER, draftSettings);
  const issuedCost = roundEgp(
    DEMO_POINTS_STATS.pointsIssuedThisMonth * draftSettings.pointValueEgp
  );
  const redeemedCost = roundEgp(
    DEMO_POINTS_STATS.pointsRedeemedThisMonth * draftSettings.pointValueEgp
  );

  const handleSave = () => {
    if (!canEdit) return;
    const saved = writePointsSettings(draftSettings);
    setSettings(saved);
    setDraft(toDraft(saved));
    setNotice("تم حفظ أرقام النقاط. الواجهة وصفحة النقاط بيقروا من نفس الإعدادات.");
  };

  const handleReset = () => {
    if (!canEdit) return;
    const reset = resetPointsSettings();
    setSettings(reset);
    setDraft(toDraft(reset));
    setNotice("رجعت الأرقام للافتراضي: ١٠ جنيه للنقطة، و١٠٠ نقطة = ٥ جنيه.");
  };

  return (
    <section className="bg-white border border-tavila-border rounded-2xl p-4 sm:p-5 space-y-4">
      <div className="flex items-start justify-between gap-2 flex-wrap">
        <div>
          <h2 className="font-extrabold text-base sm:text-lg">نظام النقاط والاستقطاب</h2>
          <p className="text-xs text-tavila-muted mt-1 leading-relaxed">
            النقاط على حساب تافيلا، والتاجر مش بيتحمّل أي خصم أو عمولة بسببها.
          </p>
        </div>
        <span className="bg-tavila-orange-light text-tavila-text text-[10px] font-extrabold px-2.5 py-1 rounded-full whitespace-nowrap">
          بيانات ديمو
        </span>
      </div>

      {!canEdit && (
        <div className="text-xs bg-tavila-bg border border-tavila-border rounded-xl p-2.5 text-tavila-muted">
          الأرقام دي للمدير العام. تقدر تشوفها هنا، وتعديلها من حسابه.
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
        {FIELDS.map((field) => (
          <label key={field.key} className="flex flex-col gap-1">
            <span className="text-[11px] font-bold text-tavila-text">{field.label}</span>
            <div className="flex items-center gap-1 border border-tavila-border rounded-xl bg-tavila-bg px-2 py-1.5">
              <input
                type="number"
                inputMode="decimal"
                value={draft[field.key]}
                disabled={!canEdit}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, [field.key]: e.target.value }))
                }
                className="w-full bg-transparent border-0 outline-none appearance-none text-sm font-bold text-tavila-text disabled:text-tavila-muted"
              />
              <span className="text-[10px] text-tavila-muted whitespace-nowrap">
                {field.suffix}
              </span>
            </div>
            <span className="text-[9.5px] text-tavila-muted leading-tight">{field.hint}</span>
          </label>
        ))}
      </div>

      <div className="bg-tavila-bg border border-tavila-border rounded-xl p-3 text-xs space-y-1">
        <div className="font-extrabold text-tavila-green">مثال فوري على الأرقام اللي فوق</div>
        <div>
          طلب {exampleOrder} ج مسلّم = <strong>{examplePoints}</strong> نقطة
        </div>
        <div>
          {draftSettings.minRedeemPoints} نقطة = <strong>{minRedeemValue}</strong> ج خصم
        </div>
        <div>
          {draftSettings.freeDeliveryPoints} نقطة = توصيل مجاني (
          {egpValueOfPoints(draftSettings.freeDeliveryPoints, draftSettings)} ج)
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={handleSave}
          disabled={!canEdit}
          className="bg-tavila-orange hover:bg-tavila-orange-dark text-white px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition disabled:opacity-50"
        >
          حفظ أرقام النقاط
        </button>
        <button
          type="button"
          onClick={handleReset}
          disabled={!canEdit}
          className="border border-tavila-border bg-white text-tavila-text px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap disabled:opacity-50"
        >
          رجوع للافتراضي ({DEFAULT_POINTS_SETTINGS.egpPerPoint} ج / {DEFAULT_POINTS_SETTINGS.minRedeemPoints} نقطة)
        </button>
      </div>

      {notice && (
        <div className="text-xs bg-tavila-green-soft border border-tavila-green-soft text-tavila-green rounded-xl p-2.5 font-bold">
          {notice}
        </div>
      )}

      <div className="border border-tavila-border rounded-xl p-3 space-y-2">
        <div className="font-extrabold text-sm text-tavila-green">حجم البرنامج وتكلفته (ديمو)</div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
          <div className="border border-tavila-border rounded-xl p-2.5 bg-tavila-bg">
            <div className="text-[10px] text-tavila-muted">أعضاء نشطين</div>
            <div className="font-extrabold text-base mt-0.5">{DEMO_POINTS_STATS.activeMembers}</div>
          </div>
          <div className="border border-tavila-border rounded-xl p-2.5 bg-tavila-bg">
            <div className="text-[10px] text-tavila-muted">نقاط صادرة هذا الشهر</div>
            <div className="font-extrabold text-base mt-0.5">
              {DEMO_POINTS_STATS.pointsIssuedThisMonth.toLocaleString("en-US")}
            </div>
          </div>
          <div className="border border-tavila-border rounded-xl p-2.5 bg-tavila-bg">
            <div className="text-[10px] text-tavila-muted">نقاط مستبدلة</div>
            <div className="font-extrabold text-base mt-0.5">
              {DEMO_POINTS_STATS.pointsRedeemedThisMonth.toLocaleString("en-US")}
            </div>
          </div>
          <div className="border border-tavila-border rounded-xl p-2.5 bg-tavila-bg">
            <div className="text-[10px] text-tavila-muted">دعوات أدت لأول طلب</div>
            <div className="font-extrabold text-base mt-0.5">
              {DEMO_POINTS_STATS.firstOrdersFromInvites}
            </div>
          </div>
        </div>

        <div className="border border-tavila-border rounded-xl divide-y divide-tavila-border text-xs bg-tavila-bg/60">
          <div className="flex items-center justify-between gap-2 p-2.5">
            <span className="text-tavila-muted">تكلفة النقاط الصادرة هذا الشهر</span>
            <span className="font-extrabold">{issuedCost} ج</span>
          </div>
          <div className="flex items-center justify-between gap-2 p-2.5">
            <span className="text-tavila-muted">قيمة النقاط اللي اتصرفت</span>
            <span className="font-extrabold">{redeemedCost} ج</span>
          </div>
          <div className="flex items-center justify-between gap-2 p-2.5 bg-tavila-green-soft">
            <span className="text-tavila-green font-bold">على التاجر</span>
            <span className="font-extrabold text-tavila-green">0 ج</span>
          </div>
        </div>

        <div className="text-[10px] text-tavila-muted leading-relaxed">
          تكلفة البرنامج كلها على تافيلا. رصيد ديمو العميل الحالي {summary.balance} نقطة
          = {egpValueOfPoints(summary.balance, draftSettings)} ج.
        </div>
      </div>
    </section>
  );
}
