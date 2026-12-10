import { useMemo, useState } from "react";
import {
  DEFAULT_POINTS_SETTINGS,
  readPointsSettings,
  resetPointsSettings,
  writePointsSettings,
  type PointsSettings,
} from "./pointsSettings";
import {
  deliveryRewardEconomics,
  egpValueOfPoints,
  firstOrderRewardFor,
  pointsForOrderTotal,
  roundEgp,
  summarizePoints,
} from "./pointsEngine";
import { DEMO_POINTS_LEDGER, DEMO_POINTS_STATS } from "./demoPoints";
import { formatMoney, formatMoneyRange } from "./pointsFormat";

interface PointsAdminPanelProps {
  /** تعديل الأرقام للمدير العام بس، الأدمن بيشوفها للقراءة */
  canEdit?: boolean;
}

type Draft = {
  egpPerPoint: string;
  pointValueEgp: string;
  orderMarginPercent: string;
  firstOrderMarginSharePercent: string;
  firstOrderPointsMultiplier: string;
  deliveryFeeMinEgp: string;
  deliveryFeeMaxEgp: string;
  freeDeliveryThresholdEgp: string;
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
  orderMarginPercent: String(settings.orderMarginPercent),
  firstOrderMarginSharePercent: String(settings.firstOrderMarginSharePercent),
  firstOrderPointsMultiplier: String(settings.firstOrderPointsMultiplier),
  deliveryFeeMinEgp: String(settings.deliveryFeeMinEgp),
  deliveryFeeMaxEgp: String(settings.deliveryFeeMaxEgp),
  freeDeliveryThresholdEgp: String(settings.freeDeliveryThresholdEgp),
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
  { key: "orderMarginPercent", label: "هامش الطلب", hint: "قيمة مبدئية لحد ما تتأكد من حسابه", suffix: "%" },
  { key: "firstOrderMarginSharePercent", label: "خصم أول طلب من الهامش", hint: "نص الهامش = ٥٠٪", suffix: "%" },
  { key: "firstOrderPointsMultiplier", label: "مضاعف نقاط أول طلب", hint: "النقاط بتتضرب في الرقم ده", suffix: "×" },
  { key: "deliveryFeeMinEgp", label: "أقل رسم توصيل", hint: "أرخص منطقة", suffix: "ج" },
  { key: "deliveryFeeMaxEgp", label: "أعلى رسم توصيل", hint: "أغلى منطقة", suffix: "ج" },
  { key: "freeDeliveryThresholdEgp", label: "التوصيل المجاني من", hint: "أي طلب من الرقم ده وطالع توصيله مجاني", suffix: "ج" },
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
      orderMarginPercent: Number(draft.orderMarginPercent) || 0,
      firstOrderMarginSharePercent: Number(draft.firstOrderMarginSharePercent) || 0,
      firstOrderPointsMultiplier: Number(draft.firstOrderPointsMultiplier) || 1,
      deliveryFeeMinEgp: Number(draft.deliveryFeeMinEgp) || 0,
      deliveryFeeMaxEgp: Number(draft.deliveryFeeMaxEgp) || 0,
      freeDeliveryThresholdEgp: Number(draft.freeDeliveryThresholdEgp) || 0,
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
  const firstOrderCost = firstOrderRewardFor(
    DEMO_POINTS_STATS.averageFirstOrderValue,
    draftSettings
  );
  const aboveThresholdOrder =
    draftSettings.freeDeliveryThresholdEgp > 0
      ? draftSettings.freeDeliveryThresholdEgp
      : DEMO_POINTS_STATS.averageFirstOrderValue;
  const aboveThresholdCost = firstOrderRewardFor(aboveThresholdOrder, draftSettings);
  const aboveThresholdRows: Array<[string, string]> = [
    ["هامش الطلب", `${formatMoney(aboveThresholdCost.marginEgp)} ج`],
    ["خصم أول طلب", `${formatMoney(aboveThresholdCost.discountEgp)} ج`],
    [
      "توصيل مجاني على تافيلا",
      `${formatMoneyRange(
        aboveThresholdCost.deliveryCostMinEgp,
        aboveThresholdCost.deliveryCostMaxEgp
      )} ج`,
    ],
    ["نقاط مضاعفة", `${formatMoney(aboveThresholdCost.bonusPointsValueEgp)} ج`],
    [
      "إجمالي على تافيلا",
      `${formatMoneyRange(
        aboveThresholdCost.costToTavilaMinEgp,
        aboveThresholdCost.costToTavilaEgp
      )} ج`,
    ],
    [
      "صافي بعد التوصيل والنقاط",
      `${formatMoney(aboveThresholdCost.marginAfterCostEgp)} ج`,
    ],
    ["على التاجر", "0 ج"],
  ];
  const deliveryReward = deliveryRewardEconomics(draftSettings);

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
    setNotice("رجعت الأرقام للافتراضي: ١٠ جنيه للنقطة، و١٠٠ نقطة = ٥ جنيه، وأول طلب نص الهامش + نقاط مضاعفة، والتوصيل مجاني من ١٠٠٠ ج.");
  };

  return (
    <section className="bg-white border border-tavila-border rounded-2xl p-4 sm:p-5 space-y-4">
      <div className="flex items-start justify-between gap-2 flex-wrap">
        <div>
          <h2 className="font-extrabold text-base sm:text-lg">نظام النقاط والاستقطاب</h2>
          <p className="text-xs text-tavila-muted mt-1 leading-relaxed">
            النقاط وعرض أول طلب على حساب تافيلا، والتاجر مش بيتحمّل أي خصم أو عمولة بسببها.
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
          طلب {formatMoney(exampleOrder)} ج مسلّم = <strong>{examplePoints}</strong> نقطة
        </div>
        <div>
          {draftSettings.minRedeemPoints} نقطة = <strong>{minRedeemValue}</strong> ج خصم
        </div>
        <div>
          {draftSettings.freeDeliveryPoints} نقطة = توصيل مجاني (
          {formatMoney(egpValueOfPoints(draftSettings.freeDeliveryPoints, draftSettings))} ج)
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

      <div className="border border-tavila-orange-light rounded-xl p-3 space-y-2 bg-tavila-orange-light/40">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="font-extrabold text-sm text-tavila-green">
            تكلفة أول طلب على تافيلا
          </div>
          <span className="text-[10px] text-tavila-muted">
            طلب {formatMoney(firstOrderCost.orderTotal)} ج، تحت حد التوصيل المجاني
          </span>
        </div>
        <div className="border border-tavila-border rounded-xl divide-y divide-tavila-border text-xs bg-white">
          <div className="flex items-center justify-between gap-2 p-2.5">
            <span className="text-tavila-muted">
              هامش الطلب ({draftSettings.orderMarginPercent}% من {firstOrderCost.orderTotal})
            </span>
            <span className="font-extrabold whitespace-nowrap shrink-0">
              {formatMoney(firstOrderCost.marginEgp)} ج
            </span>
          </div>
          <div className="flex items-center justify-between gap-2 p-2.5">
            <span className="text-tavila-muted">
              خصم أول طلب ({firstOrderCost.marginSharePercent}% من الهامش)
            </span>
            <span className="font-extrabold whitespace-nowrap shrink-0">
              {formatMoney(firstOrderCost.discountEgp)} ج
            </span>
          </div>
          <div className="flex items-center justify-between gap-2 p-2.5">
            <span className="text-tavila-muted">
              {firstOrderCost.freeDelivery
                ? `توصيل مجاني على تافيلا (الطلب من ${formatMoney(
                    draftSettings.freeDeliveryThresholdEgp
                  )} ج)`
                : "توصيل (العميل بيدفعه، الطلب تحت الحد)"}
            </span>
            <span className="font-extrabold whitespace-nowrap shrink-0">
              {formatMoneyRange(
                firstOrderCost.deliveryCostMinEgp,
                firstOrderCost.deliveryCostMaxEgp
              )}{" "}
              ج
            </span>
          </div>
          <div className="flex items-center justify-between gap-2 p-2.5">
            <span className="text-tavila-muted">
              نقاط مضاعفة ×{draftSettings.firstOrderPointsMultiplier} ({firstOrderCost.bonusPoints} نقطة)
            </span>
            <span className="font-extrabold whitespace-nowrap shrink-0">
              {formatMoney(firstOrderCost.bonusPointsValueEgp)} ج
            </span>
          </div>
          <div className="flex items-center justify-between gap-2 p-2.5 bg-tavila-orange-light">
            <span className="font-extrabold text-tavila-text">إجمالي أول طلب</span>
            <span className="font-extrabold text-tavila-orange-dark whitespace-nowrap shrink-0">
              {formatMoneyRange(
                firstOrderCost.costToTavilaMinEgp,
                firstOrderCost.costToTavilaEgp
              )}{" "}
              ج
            </span>
          </div>
          <div className="flex items-center justify-between gap-2 p-2.5">
            <span className="text-tavila-muted">نص الهامش الباقي لتافيلا</span>
            <span className="font-extrabold text-tavila-green whitespace-nowrap shrink-0">
              {formatMoney(firstOrderCost.keptMarginEgp)} ج
            </span>
          </div>
          <div
            className={`flex items-center justify-between gap-2 p-2.5 ${
              firstOrderCost.exceedsMargin ? "bg-amber-50" : "bg-white"
            }`}
          >
            <span
              className={
                firstOrderCost.exceedsMargin
                  ? "text-amber-800 font-bold"
                  : "text-tavila-muted"
              }
            >
              صافي بعد التوصيل والنقاط
            </span>
            <span
              className={`font-extrabold whitespace-nowrap shrink-0 ${
                firstOrderCost.exceedsMargin ? "text-amber-800" : "text-tavila-green"
              }`}
            >
              {formatMoney(firstOrderCost.marginAfterCostEgp)} ج
            </span>
          </div>
          <div className="flex items-center justify-between gap-2 p-2.5 bg-tavila-green-soft">
            <span className="text-tavila-green font-bold">على التاجر</span>
            <span className="font-extrabold text-tavila-green whitespace-nowrap shrink-0">0 ج</span>
          </div>
        </div>
        <div className="text-[10px] text-tavila-muted leading-relaxed">
          الخصم = {firstOrderCost.marginSharePercent}% من هامش الطلب ({firstOrderCost.discountPercentOfOrder}% من
          قيمة الطلب)، والنص التاني بيفضل لتافيلا. العميل بيكسب {formatMoney(firstOrderCost.discountEgp)} ج خصم
          و{firstOrderCost.earnedPoints} نقطة بدل {firstOrderCost.basePoints}. والتوصيل مش جزء من العرض:
          الطلب فوق {formatMoney(draftSettings.freeDeliveryThresholdEgp)} ج توصيله مجاني زي أي طلب، والطلب
          اللي تحته بيدفع التوصيل.
        </div>
        {firstOrderCost.exceedsMargin && (
          <div className="text-[10.5px] font-bold text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-2 leading-relaxed">
            الخصم لوحده محكوم بنص الهامش، لكن التوصيل المجاني على الطلبات الكبيرة والنقاط
            المضاعفة بياكلوا النص التاني. بالأرقام دي أول طلب فوق الحد بيكلف تافيلا{" "}
            {formatMoney(aboveThresholdCost.costToTavilaEgp)} ج مقابل هامش{" "}
            {formatMoney(aboveThresholdCost.marginEgp)} ج. قلل مضاعف النقاط أو ارفع حد التوصيل المجاني، أو
            ارفع نسبة الهامش لو الحقيقي أعلى.
          </div>
        )}
      </div>

      <div className="border border-tavila-border rounded-xl p-3 space-y-2 bg-white">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="font-extrabold text-xs text-tavila-green">
            أول طلب فوق حد التوصيل المجاني
          </div>
          <span className="text-[10px] text-tavila-muted">
            على طلب {formatMoney(aboveThresholdCost.orderTotal)} ج، توصيله مجاني
          </span>
        </div>
        <div className="grid grid-cols-1 gap-1 text-[11px]">
          {aboveThresholdRows.map(([label, value]) => (
            <div
              key={label}
              className="flex items-center justify-between gap-2 py-1 border-b border-tavila-border last:border-b-0"
            >
              <span className="text-tavila-muted">{label}</span>
              <span className="font-extrabold whitespace-nowrap shrink-0">{value}</span>
            </div>
          ))}
        </div>
        <div className="text-[10px] text-tavila-muted leading-relaxed">
          الحالة دي بتظهر لأن التوصيل مجاني لكل طلب من{" "}
          {formatMoney(draftSettings.freeDeliveryThresholdEgp)} ج، فأول طلب فوق الحد بيتحمّل فيه
          تافيلا رسم التوصيل كمان. الطلب اللي تحت الحد العميل بيدفع توصيله، فمفيش رسم توصيل على
          تافيلا.
        </div>
      </div>

            <div className="border border-tavila-green-soft bg-tavila-green-soft/30 rounded-xl p-3 space-y-2">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="font-extrabold text-xs text-tavila-green">مكافأة التوصيل المجاني</div>
          <span className="text-[10px] text-tavila-muted">
            {deliveryReward.points} نقطة = توصيل مجاني
          </span>
        </div>
        <div className="grid grid-cols-1 gap-1 text-[11px]">
          <div className="flex items-center justify-between gap-2 py-1 border-b border-tavila-border last:border-b-0">
            <span className="text-tavila-muted">قيمة النقاط اللي بتتشال</span>
            <span className="font-extrabold whitespace-nowrap shrink-0">
              {formatMoney(deliveryReward.pointsValueEgp)} ج
            </span>
          </div>
          <div className="flex items-center justify-between gap-2 py-1 border-b border-tavila-border last:border-b-0">
            <span className="text-tavila-muted">بتكلف تافيلا (رسم المندوب)</span>
            <span className="font-extrabold whitespace-nowrap shrink-0">
              {formatMoneyRange(deliveryReward.feeMinEgp, deliveryReward.feeMaxEgp)} ج
            </span>
          </div>
          <div className="flex items-center justify-between gap-2 py-1 border-b border-tavila-border last:border-b-0">
            <span className="text-tavila-muted">بتوفر للعميل</span>
            <span className="font-extrabold whitespace-nowrap shrink-0">
              {formatMoneyRange(deliveryReward.feeMinEgp, deliveryReward.feeMaxEgp)} ج
            </span>
          </div>
          <div className="flex items-center justify-between gap-2 py-1 border-b border-tavila-border last:border-b-0">
            <span className="text-tavila-muted">السعر العادل بالنقاط</span>
            <span className="font-extrabold whitespace-nowrap shrink-0">
              من {formatMoney(deliveryReward.fairPointsMin)} لـ {formatMoney(deliveryReward.fairPointsMax)} نقطة
            </span>
          </div>
          <div className="flex items-center justify-between gap-2 py-1">
            <span className="text-tavila-muted">فرق بتتحمّله تافيلا</span>
            <span className="font-extrabold text-amber-800 whitespace-nowrap shrink-0">
              {formatMoneyRange(deliveryReward.gapMinEgp, deliveryReward.gapMaxEgp)} ج
            </span>
          </div>
        </div>
        <div className="text-[10px] text-tavila-muted leading-relaxed">
          دي أرخص مكافأة على تافيلا: بتكلفها رسم المندوب بس، والعميل بيوفر الرسم اللي كان هيدفعه.
          السعر الحالي ({deliveryReward.points} نقطة) أقل من السعر العادل بالنقاط، يعني تافيلا بتدفع
          الفرق. عدّل «نقاط التوصيل المجاني» لو عايز المكافأة تغطي تكلفتها.
        </div>
      </div>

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
            <span className="font-extrabold">{formatMoney(issuedCost)} ج</span>
          </div>
          <div className="flex items-center justify-between gap-2 p-2.5">
            <span className="text-tavila-muted">قيمة النقاط اللي اتصرفت</span>
            <span className="font-extrabold">{formatMoney(redeemedCost)} ج</span>
          </div>
          <div className="flex items-center justify-between gap-2 p-2.5 bg-tavila-green-soft">
            <span className="text-tavila-green font-bold">على التاجر</span>
            <span className="font-extrabold text-tavila-green">0 ج</span>
          </div>
        </div>

        <div className="text-[10px] text-tavila-muted leading-relaxed">
          تكلفة البرنامج كلها على تافيلا. رصيد ديمو العميل الحالي {summary.balance} نقطة
          = {formatMoney(egpValueOfPoints(summary.balance, draftSettings))} ج.
        </div>
      </div>
    </section>
  );
}
