import { useMemo, useState } from "react";
import {
  DEFAULT_POINTS_SETTINGS,
  readPointsSettings,
  resetPointsSettings,
  writePointsSettings,
  type PointsSettings,
} from "./pointsSettings";
import {
  effectiveCashbackPercent,
  egpValueOfPoints,
  firstOrderBonusFor,
  orderPointsReward,
  redemptionCost,
  rewardScopeLabel,
  roundEgp,
  summarizePoints,
} from "./pointsEngine";
import { DEMO_POINTS_LEDGER, DEMO_POINTS_STATS } from "./demoPoints";
import { formatMoney, formatPoints } from "./pointsFormat";

interface PointsAdminPanelProps {
  /** تعديل الأرقام للمدير العام بس، الأدمن بيشوفها للقراءة */
  canEdit?: boolean;
}

type Draft = {
  egpPerPoint: string;
  pointValueEgp: string;
  minRedeemPoints: string;
  maxRedeemShareOfOrder: string;
  firstOrderBonusPoints: string;
  reviewBonus: string;
  inviteFriendBonus: string;
  inviteeWelcomeBonus: string;
};

const toDraft = (settings: PointsSettings): Draft => ({
  egpPerPoint: String(settings.egpPerPoint),
  pointValueEgp: String(settings.pointValueEgp),
  minRedeemPoints: String(settings.minRedeemPoints),
  maxRedeemShareOfOrder: String(settings.maxRedeemShareOfOrder),
  firstOrderBonusPoints: String(settings.firstOrderBonusPoints),
  reviewBonus: String(settings.reviewBonus),
  inviteFriendBonus: String(settings.inviteFriendBonus),
  inviteeWelcomeBonus: String(settings.inviteeWelcomeBonus),
});

const FIELDS: Array<{
  key: keyof Draft;
  label: string;
  hint: string;
  suffix: string;
}> = [
  { key: "egpPerPoint", label: "كل كام جنيه = نقطة", hint: "المعدل الأساسي على الطلب المسلّم", suffix: "ج" },
  { key: "pointValueEgp", label: "قيمة النقطة", hint: "بالجنيه عند الاستبدال", suffix: "ج" },
  { key: "minRedeemPoints", label: "أقل استبدال", hint: "أقل عدد نقاط للاستخدام", suffix: "نقطة" },
  { key: "maxRedeemShareOfOrder", label: "أقصى نسبة من الطلب", hint: "تقدر النقاط تغطيها", suffix: "%" },
  { key: "firstOrderBonusPoints", label: "هدية أول طلب", hint: "نقاط ثابتة، مش خصم", suffix: "نقطة" },
  { key: "reviewBonus", label: "مكافأة التقييم", hint: "لكل طلب مسلّم", suffix: "نقطة" },
  { key: "inviteFriendBonus", label: "مكافأة الداعي", hint: "بعد أول طلب للصديق", suffix: "نقطة" },
  { key: "inviteeWelcomeBonus", label: "مكافأة الصديق", hint: "على أول طلب له", suffix: "نقطة" },
];

/**
 * إعدادات نظام النقاط والاستقطاب داخل تبويب التسويق.
 * كل رقم هنا بيتحفظ في إعدادات النقاط، والواجهة وصفحة النقاط بيقروا منه.
 * التكلفة بتتعرض بالجنيه لكل طلب، مش بنسبة.
 */
export default function PointsAdminPanel({ canEdit = true }: PointsAdminPanelProps) {
  const [settings, setSettings] = useState<PointsSettings>(() => readPointsSettings());
  const [draft, setDraft] = useState<Draft>(() => toDraft(readPointsSettings()));
  const [scopeText, setScopeText] = useState<string>(() =>
    readPointsSettings().rewardCategoryScope.join(", ")
  );
  const [notice, setNotice] = useState("");

  const draftSettings = useMemo<PointsSettings>(() => {
    return {
      ...settings,
      egpPerPoint: Number(draft.egpPerPoint) || settings.egpPerPoint,
      pointValueEgp: Number(draft.pointValueEgp) || settings.pointValueEgp,
      minRedeemPoints: Number(draft.minRedeemPoints) || settings.minRedeemPoints,
      maxRedeemShareOfOrder: Number(draft.maxRedeemShareOfOrder) || 0,
      firstOrderBonusPoints: Number(draft.firstOrderBonusPoints) || 0,
      reviewBonus: Number(draft.reviewBonus) || 0,
      inviteFriendBonus: Number(draft.inviteFriendBonus) || 0,
      inviteeWelcomeBonus: Number(draft.inviteeWelcomeBonus) || 0,
      rewardCategoryScope: scopeText
        .split(/[,،\n]/)
        .map((item) => item.trim())
        .filter(Boolean),
    };
  }, [draft, scopeText, settings]);

  const summary = summarizePoints(DEMO_POINTS_LEDGER, draftSettings);
  const cashback = effectiveCashbackPercent(draftSettings);
  const averageOrder = DEMO_POINTS_STATS.averageOrderValue;
  const largeOrder = DEMO_POINTS_STATS.largeOrderValue;

  const averageReward = orderPointsReward(averageOrder, draftSettings);
  const largeReward = orderPointsReward(largeOrder, draftSettings);
  const firstOrder = firstOrderBonusFor(averageOrder, draftSettings);
  const minRedemption = redemptionCost(draftSettings.minRedeemPoints, averageOrder, draftSettings);
  const bigRedemption = redemptionCost(largeReward.points, averageOrder, draftSettings);

  const issuedCost = roundEgp(
    DEMO_POINTS_STATS.pointsIssuedThisMonth * draftSettings.pointValueEgp
  );
  const redeemedCost = roundEgp(
    DEMO_POINTS_STATS.pointsRedeemedThisMonth * draftSettings.pointValueEgp
  );

  const costRows: Array<{ label: string; detail: string; value: string }> = [
    {
      label: `طلب ${formatMoney(averageOrder)} ج (المتوسط)`,
      detail: `${formatPoints(averageReward.points)} نقطة`,
      value: `${formatMoney(averageReward.valueEgp)} ج`,
    },
    {
      label: `طلب ${formatMoney(largeOrder)} ج`,
      detail: `${formatPoints(largeReward.points)} نقطة`,
      value: `${formatMoney(largeReward.valueEgp)} ج`,
    },
    {
      label: `أول طلب ${formatMoney(averageOrder)} ج + الهدية`,
      detail: `${formatPoints(firstOrder.totalPoints)} نقطة`,
      value: `${formatMoney(firstOrder.totalValueEgp)} ج`,
    },
    {
      label: `استبدال ${formatPoints(draftSettings.minRedeemPoints)} نقطة`,
      detail: `من ${formatMoney(draftSettings.minRedeemPoints * draftSettings.egpPerPoint)} ج مشتريات`,
      value: `${formatMoney(minRedemption.valueEgp)} ج`,
    },
    {
      label: `استبدال ${formatPoints(largeReward.points)} نقطة`,
      detail: `من ${formatMoney(largeReward.points * draftSettings.egpPerPoint)} ج مشتريات`,
      value: `${formatMoney(bigRedemption.valueEgp)} ج`,
    },
  ];

  const handleSave = () => {
    if (!canEdit) return;
    const saved = writePointsSettings(draftSettings);
    setSettings(saved);
    setDraft(toDraft(saved));
    setScopeText(saved.rewardCategoryScope.join(", "));
    setNotice("تم حفظ أرقام النقاط. الواجهة وصفحة النقاط بيقروا من نفس الإعدادات.");
  };

  const handleReset = () => {
    if (!canEdit) return;
    const reset = resetPointsSettings();
    setSettings(reset);
    setDraft(toDraft(reset));
    setScopeText("");
    setNotice(
      "رجعت الأرقام للافتراضي: كل ١ جنيه = نقطة، و٥٠ نقطة = ١ جنيه، وهدية أول طلب ٢٥٠ نقطة، والتوصيل بيتحسب على كل طلب."
    );
  };

  return (
    <section className="bg-white border border-tavila-border rounded-2xl p-4 sm:p-5 space-y-4">
      <div className="flex items-start justify-between gap-2 flex-wrap">
        <div>
          <h2 className="font-extrabold text-base sm:text-lg">نظام النقاط والاستقطاب</h2>
          <p className="text-xs text-tavila-muted mt-1 leading-relaxed">
            النقاط ومكافأة أول طلب على حساب تافيلا، والتاجر مش بيتحمّل أي خصم أو عمولة بسببها.
            التوصيل بيتحسب على العميل في كل الحالات.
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

      <div className="border border-tavila-border rounded-xl p-3 space-y-1.5 bg-tavila-bg">
        <div className="text-[11.5px] font-bold text-tavila-text">أقسام العروض</div>
        <input
          type="text"
          value={scopeText}
          disabled={!canEdit}
          onChange={(e) => setScopeText(e.target.value)}
          placeholder="سيبها فاضية = كل الأقسام"
          className="w-full border border-tavila-border rounded-xl bg-white px-2.5 py-1.5 text-xs font-bold text-tavila-text"
        />
        <div className="text-[9.5px] text-tavila-muted leading-relaxed">
          اكتب أسماء الأقسام مفصولة بفاصلة. فاضية = العرض على كل الأقسام. العروض اللي بتلم سلة
          أحسن تتحط على الأقسام اللي فيها مساحة، وتبعد عن اللبن والرز والسكر والمكرونة. القايمة
          دي بتتكتب هنا، مش في الكود. العرض حاليًا على: {rewardScopeLabel(draftSettings)}.
        </div>
      </div>

      <div className="bg-tavila-bg border border-tavila-border rounded-xl p-3 text-xs space-y-1">
        <div className="font-extrabold text-tavila-green">الأرقام دي معناها إيه</div>
        <div>
          كل {formatMoney(draftSettings.egpPerPoint)} ج بياخد نقطة، والنقطة بتساوي{" "}
          {formatMoney(draftSettings.pointValueEgp)} ج، يعني اللي بيرجع للعميل{" "}
          <strong>{formatMoney(cashback)}%</strong> من قيمة الطلب المسلّم.
        </div>
        <div>
          {formatMoney(1 / Math.max(draftSettings.pointValueEgp, 0.001))} نقطة = ١ ج، وأقل استبدال{" "}
          {formatPoints(draftSettings.minRedeemPoints)} نقطة = {formatMoney(minRedemption.valueEgp)} ج.
        </div>
      </div>

      <div className="border border-tavila-orange-light rounded-xl p-3 space-y-2 bg-tavila-orange-light/40">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="font-extrabold text-sm text-tavila-green">
            تكلفة النقاط بالجنيه لكل طلب
          </div>
          <span className="text-[10px] text-tavila-muted">اللي بيطلع من جيب تافيلا</span>
        </div>
        <div className="border border-tavila-border rounded-xl divide-y divide-tavila-border text-xs bg-white">
          {costRows.map((row) => (
            <div key={row.label} className="flex items-center justify-between gap-2 p-2.5">
              <span className="text-tavila-muted">
                {row.label}
                <span className="block text-[9.5px] text-tavila-muted">{row.detail}</span>
              </span>
              <span className="font-extrabold whitespace-nowrap shrink-0">{row.value}</span>
            </div>
          ))}
          <div className="flex items-center justify-between gap-2 p-2.5 bg-tavila-green-soft">
            <span className="text-tavila-green font-bold">على التاجر</span>
            <span className="font-extrabold text-tavila-green whitespace-nowrap shrink-0">0 ج</span>
          </div>
        </div>
        <div className="text-[10px] text-tavila-muted leading-relaxed">
          مفيش خصم على أول طلب ومفيش توصيل مجاني في أي حد سعري: أول طلب بياخد نقاط بس، والتوصيل
          بيتحسب على العميل زي أي طلب. لو التكلفة دي عالية على هامشه، قلل قيمة النقطة أو ارفع
          المعدل، والفرق بيظهر هنا في نفس اللحظة.
        </div>
      </div>

      <div className="border border-tavila-border rounded-xl p-3 space-y-2">
        <div className="font-extrabold text-xs">حجم البرنامج وتكلفته (ديمو)</div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
          {[
            ["أعضاء نشطين", formatPoints(DEMO_POINTS_STATS.activeMembers)],
            ["نقاط صادرة هذا الشهر", formatPoints(DEMO_POINTS_STATS.pointsIssuedThisMonth)],
            ["نقاط مستبدلة", formatPoints(DEMO_POINTS_STATS.pointsRedeemedThisMonth)],
            ["دعوات أدت لأول طلب", formatPoints(DEMO_POINTS_STATS.firstOrdersFromInvites)],
          ].map(([label, value]) => (
            <div key={label} className="bg-tavila-bg border border-tavila-border rounded-xl p-2">
              <div className="text-[9.5px] text-tavila-muted leading-tight">{label}</div>
              <div className="font-extrabold text-sm mt-0.5">{value}</div>
            </div>
          ))}
        </div>
        <div className="border border-tavila-border rounded-xl divide-y divide-tavila-border text-xs bg-white">
          <div className="flex items-center justify-between gap-2 p-2.5">
            <span className="text-tavila-muted">تكلفة النقاط الصادرة هذا الشهر</span>
            <span className="font-extrabold whitespace-nowrap shrink-0">
              {formatMoney(issuedCost)} ج
            </span>
          </div>
          <div className="flex items-center justify-between gap-2 p-2.5">
            <span className="text-tavila-muted">قيمة النقاط اللي اتصرفت</span>
            <span className="font-extrabold whitespace-nowrap shrink-0">
              {formatMoney(redeemedCost)} ج
            </span>
          </div>
          <div className="flex items-center justify-between gap-2 p-2.5 bg-tavila-green-soft">
            <span className="text-tavila-green font-bold">على التاجر</span>
            <span className="font-extrabold text-tavila-green whitespace-nowrap shrink-0">0 ج</span>
          </div>
        </div>
        <div className="text-[10px] text-tavila-muted leading-relaxed">
          تكلفة البرنامج كلها على تافيلا. رصيد ديمو العميل الحالي {formatPoints(summary.balance)} نقطة ={" "}
          {formatMoney(egpValueOfPoints(summary.balance, draftSettings))} ج.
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
          رجوع للافتراضي ({formatMoney(DEFAULT_POINTS_SETTINGS.egpPerPoint)} ج /{" "}
          {formatPoints(DEFAULT_POINTS_SETTINGS.minRedeemPoints)} نقطة)
        </button>
      </div>

      {notice && (
        <div className="text-xs bg-tavila-green-soft border border-tavila-green-soft text-tavila-green rounded-xl p-2.5 font-bold">
          {notice}
        </div>
      )}
    </section>
  );
}
