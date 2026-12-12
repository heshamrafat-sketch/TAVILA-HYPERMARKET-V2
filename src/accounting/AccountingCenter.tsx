import { useMemo, useState } from "react";
import "./accounting.css";
import {
  DEMO_COMMISSION_LEDGER,
  DEMO_PARTY_COMMISSION_SUMMARY,
  entryTypeLabels,
  paymentMethodLabels,
  selectLedger,
  summaryFor,
  type CommissionEntryType,
  type CommissionPartyType,
} from "./commissionLedger";
import {
  DEMO_BANNER,
  DEMO_EXPENSES,
  DEMO_FROM,
  DEMO_TODAY,
  MERCHANTS,
  COURIER_NAMES,
} from "./demoData";
import {
  buildCashBoxSeries,
  buildCompanyAccount,
  buildCourierDay,
  buildInvoices,
  buildMerchantPeriod,
  buildProfit,
  canOpenScreen,
  companyOptions,
  count,
  courierOptions,
  dateOptions,
  dayLabel,
  defaultCourierFor,
  defaultMerchantFor,
  egp,
  invoiceOutstanding,
  merchantOptions,
  screensFor,
  shortDayLabel,
} from "./settlement";
import { closureIdFor, readClosures, saveClosure, type ClosureMap } from "./store";
import {
  SCREEN_HINTS,
  SCREEN_TITLES,
  type AccountingScreen,
  type AccountingViewer,
  type CourierDayClosure,
} from "./types";

interface AccountingCenterProps {
  screen: AccountingScreen;
  viewer: AccountingViewer;
}

export default function AccountingCenter({ screen, viewer }: AccountingCenterProps) {
  const allowed = screensFor(viewer.role);
  const [active, setActive] = useState<AccountingScreen>(
    canOpenScreen(viewer.role, screen) ? screen : allowed[0]
  );

  if (!canOpenScreen(viewer.role, active)) {
    return (
      <div dir="rtl" lang="ar" className="acc-shell">
        <div className="acc-card acc-denied">
          <strong>صفحة غير مصرّح بها</strong>
          <p>دورك الحالي لا يفتح {SCREEN_TITLES[active]}.</p>
        </div>
      </div>
    );
  }

  return (
    <div dir="rtl" lang="ar" className="acc-shell">
      <div className="acc-head">
        <div>
          <div className="acc-head-title">{SCREEN_TITLES[active]}</div>
          <div className="acc-head-hint">{SCREEN_HINTS[active]}</div>
        </div>
        <span className="acc-demo">{DEMO_BANNER}</span>
      </div>

      {allowed.length > 1 && (
        <div className="acc-tabs" role="tablist">
          {allowed.map((item) => (
            <button
              key={item}
              type="button"
              role="tab"
              aria-selected={item === active}
              className={`acc-tab ${item === active ? "acc-tab-on" : ""}`}
              onClick={() => setActive(item)}
            >
              {SCREEN_TITLES[item]}
            </button>
          ))}
        </div>
      )}

      {active === "courier-daily" && <CourierDailyScreen viewer={viewer} />}
      {active === "merchant" && <MerchantScreen viewer={viewer} />}
      {active === "cashbox" && <CashBoxScreen />}
      {active === "companies" && <CompaniesScreen />}
      {active === "profit" && <ProfitScreen />}
      {active === "invoices" && <InvoicesScreen viewer={viewer} />}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* ١. تسوية المندوب اليومية                                            */
/* ------------------------------------------------------------------ */

function CourierDailyScreen({ viewer }: { viewer: AccountingViewer }) {
  const lockedToSelf = viewer.role === "COURIER";
  const ownAccountKnown = COURIER_NAMES.includes(viewer.name);
  const [courier, setCourier] = useState(defaultCourierFor(viewer));
  const [date, setDate] = useState(DEMO_TODAY);
  const [counted, setCounted] = useState("");
  const [closures, setClosures] = useState<ClosureMap>(() => readClosures());

  const day = useMemo(() => buildCourierDay(courier, date), [courier, date]);
  const closure = closures[closureIdFor(courier, date)] ?? null;
  const expected = Math.abs(day.net);
  const countedValue = Number(counted.replace(/[^\d.-]/g, "")) || 0;
  const difference = countedValue - expected;

  if (lockedToSelf && !ownAccountKnown) {
    return (
      <div className="acc-card acc-empty">
        <strong>لا توجد حركة مسجّلة لحسابك</strong>
        <p>البيانات التجريبية الحالية فيها تسويات لمناديب آخرين. حسابك هيتعرض هنا أول ما تبدأ أول يوم توصيل.</p>
      </div>
    );
  }

  const handleClose = () => {
    const record: CourierDayClosure = {
      id: closureIdFor(courier, date),
      courierName: courier,
      date,
      deliveredCount: day.deliveredCount,
      returnedCount: day.returnedCount,
      cashHanded: day.cashHanded,
      feeKept: day.feeKept,
      feeOwed: day.feeOwed,
      net: day.net,
      countedCash: countedValue,
      difference,
      closedBy: viewer.name,
      closedAt: new Date().toISOString(),
      note: day.net > 0 ? "توريد كاش البضاعة والخدمة" : "صرف أجر توصيل",
    };
    setClosures(saveClosure(record));
    setCounted("");
  };

  return (
    <>
      <div className="acc-toolbar">
        <label className="acc-field">
          <span>المندوب</span>
          <select
            className="acc-select"
            value={courier}
            disabled={lockedToSelf}
            onChange={(event) => setCourier(event.target.value)}
          >
            {(lockedToSelf ? [courier] : courierOptions()).map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <label className="acc-field">
          <span>اليوم</span>
          <select
            className="acc-select"
            value={date}
            onChange={(event) => setDate(event.target.value)}
          >
            {dateOptions().map((value) => (
              <option key={value} value={value}>
                {dayLabel(value)}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">طلبات وصّلها</div>
          <div className="kpi-value">{count(day.deliveredCount)}</div>
          <div className="kpi-hint">
            مرتجع: {count(day.returnedCount)} — غير محسوب في التسوية
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">كاش بضاعة وخدمة في يده</div>
          <div className="kpi-value">{egp(day.cashHanded)}</div>
          <div className="kpi-hint">بضاعة {egp(day.goodsCash)} + خدمة {egp(day.serviceFees)}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">أجره اليوم</div>
          <div className="kpi-value">{egp(day.earning)}</div>
          <div className="kpi-hint">
            {egp(day.feeKept)} من الكاش + {egp(day.feeOwed)} على تافيلا
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">الصافي</div>
          <div className="kpi-value">{egp(Math.abs(day.net))}</div>
          <div className="kpi-hint">
            {day.net > 0 ? "عليه لتافيلا" : day.net < 0 ? "له على تافيلا" : "متسوّي"}
          </div>
        </div>
      </div>

      <div className={`acc-net ${day.net > 0 ? "acc-net-due" : "acc-net-owed"}`}>
        {day.net > 0 ? (
          <>
            <strong>على المندوب تسليم {egp(day.net)}</strong>
            <span>
              كاش بضاعة وخدمة {egp(day.cashHanded)} − أجره على تافيلا {egp(day.feeOwed)}. رسم
              التوصيل {egp(day.feeKept)} احتفظ به من الكاش، فمش داخل الحساب.
            </span>
          </>
        ) : day.net < 0 ? (
          <>
            <strong>تافيلا تدفع له {egp(Math.abs(day.net))}</strong>
            <span>
              الطلبات دي اتدفعت أونلاين، فالفولس مع تافيلا وهي اللي عليها رسم التوصيل. مفيش كاش
              بضاعة في يده.
            </span>
          </>
        ) : (
          <>
            <strong>اليوم متسوّي</strong>
            <span>مفيش فلوس رايحة ولا جاية.</span>
          </>
        )}
      </div>

      <div className="acc-card">
        <div className="acc-card-head">
          <span>تفصيل طلبات اليوم</span>
          <span className="acc-card-sub">{dayLabel(date)}</span>
        </div>
        {day.lines.length === 0 ? (
          <p className="acc-empty-line">لا توجد طلبات مسلّمة لهذا المندوب في هذا اليوم.</p>
        ) : (
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>الطلب</th>
                  <th>العميل</th>
                  <th>كاش يسلّمه</th>
                  <th>أجره</th>
                </tr>
              </thead>
              <tbody>
                {day.lines.map((line) => (
                  <tr key={line.order.id}>
                    <td>
                      <span className="acc-strong">{line.order.id}</span>
                      <span className="acc-cell-sub">{line.order.time}</span>
                    </td>
                    <td>
                      <span className="acc-strong">{line.order.customerName}</span>
                      <span className="acc-cell-sub">
                        {line.order.payment === "cash_on_delivery" ? "كاش" : "أونلاين"} ·{" "}
                        {line.order.merchantName}
                      </span>
                    </td>
                    <td className="acc-num">
                      {line.cashHanded > 0 ? egp(line.cashHanded) : "—"}
                    </td>
                    <td className="acc-num">{egp(line.feeKept + line.feeOwed)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {closure ? (
        <div className="acc-card acc-locked">
          <div className="acc-card-head">
            <span>اليوم مقفول</span>
            <span className="acc-badge acc-badge-lock">مقفل</span>
          </div>
          <div className="acc-lines">
            <div>
              <span>{closure.net > 0 ? "المستلَم من المندوب" : "المدفوع للمندوب"}</span>
              <strong>{egp(closure.countedCash)}</strong>
            </div>
            <div>
              <span>المتوقع</span>
              <strong>{egp(Math.abs(closure.net))}</strong>
            </div>
            <div>
              <span>الفرق</span>
              <strong className={closure.difference === 0 ? "" : "acc-warn"}>
                {closure.difference === 0 ? "مطابق" : egp(closure.difference)}
              </strong>
            </div>
            <div>
              <span>أقفلها</span>
              <strong>{closure.closedBy}</strong>
            </div>
          </div>
          <p className="acc-note">
            اليوم ده مقفول ومحسوب: {count(closure.deliveredCount)} طلب، أجره{" "}
            {egp(closure.feeKept + closure.feeOwed)}. لو في طلب جديد عليه لازم يتفتح يوم جديد أو
            يُعاد فتح التسوية من الإدارة.
          </p>
        </div>
      ) : (
        <div className="acc-card acc-close">
          <div className="acc-card-head">
            <span>إقفال اليوم</span>
            <span className="acc-card-sub">
              {day.net > 0 ? "المستلَم من المندوب" : "المدفوع للمندوب"}: {egp(expected)}
            </span>
          </div>
          <div className="acc-close-row">
            <input
              type="number"
              inputMode="numeric"
              className="acc-input"
              placeholder="الكاش المستلَم فعليًا"
              value={counted}
              onChange={(event) => setCounted(event.target.value)}
            />
            <button
              type="button"
              className="acc-btn"
              disabled={counted.trim() === ""}
              onClick={handleClose}
            >
              إقفال اليوم وتسجيله
            </button>
          </div>
          {counted.trim() !== "" && (
            <p className={`acc-diff ${difference === 0 ? "acc-diff-ok" : "acc-diff-bad"}`}>
              {difference === 0
                ? "المبلغ مطابق للمتوقع."
                : difference > 0
                  ? `في زيادة ${egp(difference)} عن المتوقع.`
                  : `في عجز ${egp(Math.abs(difference))} عن المتوقع.`}
            </p>
          )}
          <p className="acc-note">
            الإقفال بيسجّل عدد الطلبات والكاش وأجر المندوب والفرق، ويقفل اليوم نهائيًا.
          </p>
        </div>
      )}

      <CommissionSection
        partyType="courier"
        partyId={courier}
        partyName={courier}
        from={date}
        to={date}
        passThrough={{
          label: "رسوم التوصيل اللي العميل دفعها",
          value: day.earning,
          hint: "بتعدي للمندوب كاملة",
        }}
      />
    </>
  );
}


/* ------------------------------------------------------------------ */
/* قسم الحركات المالية — يقرا من commission_ledger والـview             */
/* ------------------------------------------------------------------ */

function CommissionSection({
  partyType,
  partyId,
  partyName,
  from,
  to,
  passThrough,
}: {
  partyType: CommissionPartyType;
  partyId: string;
  partyName: string;
  from: string;
  to: string;
  passThrough?: { label: string; value: number; hint: string };
}) {
  const [entryType, setEntryType] = useState<CommissionEntryType | "all">("all");
  const rows = useMemo(
    () =>
      selectLedger(DEMO_COMMISSION_LEDGER, {
        partyType,
        partyId,
        entryType,
        from,
        to,
      }),
    [partyType, partyId, entryType, from, to]
  );
  const summary = summaryFor(DEMO_PARTY_COMMISSION_SUMMARY, partyType, partyId);

  return (
    <div className="acc-card">
      <div className="acc-card-head">
        <span>الحركات المالية</span>
        <span className="acc-card-sub">{partyName}</span>
      </div>

      <div className="acc-lines">
        <div>
          <span>عمولة مستحقة عليه</span>
          <strong>{egp(summary ? summary.accrued : 0)}</strong>
        </div>
        <div>
          <span>اتحصّل منها</span>
          <strong>{egp(summary ? Math.abs(summary.collected) : 0)}</strong>
        </div>
        <div>
          <span>عكوس (مرتجع وإلغاء)</span>
          <strong className="acc-warn">{egp(summary ? summary.reversed : 0)}</strong>
        </div>
        <div className="acc-lines-total">
          <span>الباقي عليه</span>
          <strong>{egp(summary ? summary.balance : 0)}</strong>
        </div>
      </div>

      {passThrough ? (
        <div className="acc-net acc-net-owed" style={{ marginTop: 10 }}>
          <strong>
            {passThrough.label}: {egp(passThrough.value)}
          </strong>
          <span>{passThrough.hint} — ده مش عمولة، وبيتحسب لوحده ومش بيتجمع مع الباقي اللي فوق.</span>
        </div>
      ) : null}

      <div className="acc-toolbar" style={{ marginTop: 12 }}>
        <label className="acc-field">
          <span>نوع الحركة</span>
          <select
            className="acc-select"
            value={entryType}
            onChange={(event) => setEntryType(event.target.value as CommissionEntryType | "all")}
          >
            <option value="all">الكل</option>
            <option value="charge">{entryTypeLabels.charge}</option>
            <option value="reversal">{entryTypeLabels.reversal}</option>
            <option value="collection">{entryTypeLabels.collection}</option>
          </select>
        </label>
      </div>

      {rows.length === 0 ? (
        <p className="acc-empty-line">
          مفيش حركات عمولة على {partyName} في الفترة دي. النسب صفر دلوقتي، وأول ما تتشغّل الفئات
          بتظهر القيود هنا زي ما هي من السجل.
        </p>
      ) : (
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>التاريخ</th>
                <th>الطلب</th>
                <th>النوع</th>
                <th>المبلغ</th>
                <th>الرصيد بعدها</th>
                <th>ملاحظة</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => (
                <tr key={`${row.partyId}-${row.createdAt}-${index}`}>
                  <td>{shortDayLabel(row.createdAt.slice(0, 10))}</td>
                  <td>{row.orderId ? row.orderId.slice(0, 8) : "—"}</td>
                  <td>
                    {entryTypeLabels[row.entryType]}
                    {row.paymentMethod ? ` (${paymentMethodLabels[row.paymentMethod]})` : ""}
                  </td>
                  <td className="acc-num">{egp(row.amount)}</td>
                  <td className="acc-num">{egp(row.balanceAfter)}</td>
                  <td>{row.note || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* ٢. تسوية التاجر                                                     */
/* ------------------------------------------------------------------ */

function MerchantScreen({ viewer }: { viewer: AccountingViewer }) {
  const ownAccountKnown = MERCHANTS.includes(viewer.name);
  const [merchant, setMerchant] = useState(defaultMerchantFor(viewer));
  const [from, setFrom] = useState(DEMO_FROM);
  const [to, setTo] = useState(DEMO_TODAY);

  const period = useMemo(
    () => buildMerchantPeriod(merchant, from, to),
    [merchant, from, to]
  );

  if (viewer.role === "MERCHANT" && !ownAccountKnown) {
    return (
      <div className="acc-card acc-empty">
        <strong>لا توجد حركة مسجّلة لمتجرك</strong>
        <p>البيانات التجريبية الحالية فيها تسويات لتجار آخرين. تسويتك هتظهر هنا أول ما يبدأ البيع.</p>
      </div>
    );
  }

  return (
    <>
      <div className="acc-toolbar">
        <label className="acc-field">
          <span>التاجر</span>
          <select
            className="acc-select"
            value={merchant}
            disabled={viewer.role === "MERCHANT"}
            onChange={(event) => setMerchant(event.target.value)}
          >
            {(viewer.role === "MERCHANT" ? [merchant] : merchantOptions()).map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <label className="acc-field">
          <span>من</span>
          <select
            className="acc-select"
            value={from}
            onChange={(event) => setFrom(event.target.value)}
          >
            {[...dateOptions()].reverse().map((value) => (
              <option key={value} value={value}>
                {shortDayLabel(value)}
              </option>
            ))}
          </select>
        </label>
        <label className="acc-field">
          <span>إلى</span>
          <select
            className="acc-select"
            value={to}
            onChange={(event) => setTo(event.target.value)}
          >
            {dateOptions().map((value) => (
              <option key={value} value={value}>
                {shortDayLabel(value)}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">طلبات مسلّمة</div>
          <div className="kpi-value">{count(period.deliveredCount)}</div>
          <div className="kpi-hint">مرتجع: {count(period.returnedCount)}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">قيمة البضاعة المباعة</div>
          <div className="kpi-value">{egp(period.goodsSold)}</div>
          <div className="kpi-hint">مرتجع بقيمة {egp(period.returnedValue)}</div>
        </div>
        {period.commission > 0 ? (
          <div className="kpi-card">
            <div className="kpi-label">عمولة المنصة</div>
            <div className="kpi-value">{egp(period.commission)}</div>
            <div className="kpi-hint">محفوظة على الطلبات وقت البيع</div>
          </div>
        ) : null}
        <div className="kpi-card">
          <div className="kpi-label">مدفوع لك</div>
          <div className="kpi-value">{egp(period.paid)}</div>
          <div className="kpi-hint">تحويلات وانستاباي وكاش</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">
            {period.outstanding < 0 ? "دفعنا لك زيادة" : "الباقي لك"}
          </div>
          <div className="kpi-value">{egp(period.outstanding)}</div>
          <div className="kpi-hint">
            {period.outstanding < 0 ? "أكتر من المستحق، بيتخصم من التسوية الجاية" : "مستحق على تافيلا"}
          </div>
        </div>
      </div>

      <div className="acc-net acc-net-owed">
        <strong>
          {period.outstanding < 0
            ? `دفعنا لك زيادة ${egp(period.outstanding)}`
            : `على تافيلا ${egp(period.outstanding)}`}
        </strong>
        <span>
          قيمة البضاعة المباعة {egp(period.goodsSold)}{" "}
          {period.commission > 0 ? `ناقص عمولة المنصة ${egp(period.commission)} ` : ""}
          ناقص ما تم دفعه {egp(period.paid)}.
        </span>
      </div>

      <CommissionSection
        partyType="merchant"
        partyId={merchant}
        partyName={merchant}
        from={from}
        to={to}
      />

      <div className="acc-card">
        <div className="acc-card-head">
          <span>يوم بيوم</span>
          <span className="acc-card-sub">
            {shortDayLabel(from)} — {shortDayLabel(to)}
          </span>
        </div>
        {period.days.length === 0 ? (
          <p className="acc-empty-line">لا توجد طلبات في الفترة المختارة.</p>
        ) : (
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>اليوم</th>
                  <th>طلبات</th>
                  <th>بضاعة</th>
                  {period.commission > 0 ? <th>عمولة</th> : null}
                  <th>مدفوع</th>
                </tr>
              </thead>
              <tbody>
                {period.days.map((row) => (
                  <tr key={row.date}>
                    <td>{shortDayLabel(row.date)}</td>
                    <td>{count(row.orders)}</td>
                    <td className="acc-num">{egp(row.goods)}</td>
                    {period.commission > 0 ? (
                      <td className="acc-num">{row.commission > 0 ? egp(row.commission) : "—"}</td>
                    ) : null}
                    <td className="acc-num">{row.paid > 0 ? egp(row.paid) : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="acc-note">
          {period.commission > 0
            ? "العمولة ونسبتها محفوظة على كل طلب وقت بيعه، والشاشة بتقراها زي ما هي. النسب نفسها في الجدول المركزي للفئات، وأي تعديل عليها بيسري على الطلبات الجديدة بس."
            : "مفيش عمولة على البيع دلوقتي، فالمستحق هو قيمة البضاعة كاملة. أول ما تتحرك نسبة أي فئة، بيظهر سطر العمولة هنا لوحده."}{" "}
          المرتجعات بتظهر في خانتها ومش بتتحسب.
        </p>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* ٣. الخزنة                                                           */
/* ------------------------------------------------------------------ */

function CashBoxScreen() {
  const [date, setDate] = useState(DEMO_TODAY);
  const series = useMemo(() => buildCashBoxSeries(DEMO_FROM, DEMO_TODAY), []);
  const day = series.find((item) => item.date === date) ?? series[series.length - 1];

  return (
    <>
      <div className="acc-toolbar">
        <label className="acc-field">
          <span>يوم الخزنة</span>
          <select
            className="acc-select"
            value={day.date}
            onChange={(event) => setDate(event.target.value)}
          >
            {series.map((item) => (
              <option key={item.date} value={item.date}>
                {dayLabel(item.date)}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">رصيد افتتاحي</div>
          <div className="kpi-value">{egp(day.opening)}</div>
          <div className="kpi-hint">ترحيل من إقفال اليوم السابق</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">دخل من المناديب</div>
          <div className="kpi-value">{egp(day.cashFromCouriers)}</div>
          <div className="kpi-hint">كاش بضاعة وخدمة</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">مدفوع للتجار</div>
          <div className="kpi-value">{egp(day.paidToMerchants)}</div>
          <div className="kpi-hint">تحويلات وتسويات</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">أجور مناديب مدفوعة</div>
          <div className="kpi-value">{egp(day.paidToCouriers)}</div>
          <div className="kpi-hint">طلبات أونلاين</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">مصروفات</div>
          <div className="kpi-value">{egp(day.expenses)}</div>
          <div className="kpi-hint">تشغيل وتغليف وصيانة</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">إيداع بنك / محفظة</div>
          <div className="kpi-value">{egp(day.deposits)}</div>
          <div className="kpi-hint">تحويل نهاية اليوم</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">رصيد الإقفال المتوقع</div>
          <div className="kpi-value">{egp(day.expectedClosing)}</div>
          <div className="kpi-hint">الجرد الفعلي: {egp(day.countedClosing)}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">الفرق</div>
          <div className="kpi-value">
            {day.difference === 0
              ? "مطابق"
              : day.difference < 0
                ? `عجز ${egp(day.difference)}`
                : `زيادة ${egp(day.difference)}`}
          </div>
          <div className="kpi-hint">
            {day.difference === 0
              ? "الخزنة مطابقة للجرد"
              : day.difference < 0
                ? "عجز في الخزنة"
                : "زيادة في الخزنة"}
          </div>
        </div>
      </div>

      {day.difference !== 0 && (
        <div className="acc-alert">
          <strong>
            فرق خزنة {day.difference < 0 ? "بالعجز" : "بالزيادة"} {egp(day.difference)}
          </strong>
          <span>
            المتوقع {egp(day.expectedClosing)} والجرد الفعلي {egp(day.countedClosing)}. لازم
            يتسجل سبب الفرق قبل إقفال اليوم.
          </span>
        </div>
      )}

      <div className="acc-card">
        <div className="acc-card-head">
          <span>حركة الخزنة</span>
          <span className="acc-card-sub">{day.moves.length} حركة</span>
        </div>
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>الحركة</th>
                <th>النوع</th>
                <th>المبلغ</th>
              </tr>
            </thead>
            <tbody>
              {day.moves.map((move) => (
                <tr key={move.id}>
                  <td>
                    <span className="acc-strong">{move.label}</span>
                    <span className="acc-cell-sub">{move.note}</span>
                  </td>
                  <td>
                    <span className={move.direction === "in" ? "acc-in" : "acc-out"}>
                      {move.direction === "in" ? "وارد" : "صادر"}
                    </span>
                  </td>
                  <td>{egp(move.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="acc-card">
        <div className="acc-card-head">
          <span>إقفال الأيام</span>
          <span className="acc-card-sub">آخر {count(series.length)} أيام</span>
        </div>
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>اليوم</th>
                <th>متوقع</th>
                <th>فعلي</th>
                <th>الفرق</th>
              </tr>
            </thead>
            <tbody>
              {[...series].reverse().map((item) => (
                <tr key={item.date}>
                  <td>{shortDayLabel(item.date)}</td>
                  <td>{egp(item.expectedClosing)}</td>
                  <td>{egp(item.countedClosing)}</td>
                  <td className={item.difference === 0 ? "" : "acc-warn"}>
                    {item.difference === 0
                      ? "مطابق"
                      : item.difference < 0
                        ? `عجز ${egp(item.difference)}`
                        : `زيادة ${egp(item.difference)}`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* ٤. حساب شركات التوصيل                                               */
/* ------------------------------------------------------------------ */

function CompaniesScreen() {
  const [company, setCompany] = useState(companyOptions()[0]);
  const [from, setFrom] = useState(DEMO_FROM);
  const [to, setTo] = useState(DEMO_TODAY);
  const account = useMemo(
    () => buildCompanyAccount(company, from, to),
    [company, from, to]
  );

  return (
    <>
      <div className="acc-toolbar">
        <label className="acc-field">
          <span>الشركة</span>
          <select
            className="acc-select"
            value={company}
            onChange={(event) => setCompany(event.target.value)}
          >
            {companyOptions().map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <label className="acc-field">
          <span>من</span>
          <select className="acc-select" value={from} onChange={(event) => setFrom(event.target.value)}>
            {[...dateOptions()].reverse().map((value) => (
              <option key={value} value={value}>
                {shortDayLabel(value)}
              </option>
            ))}
          </select>
        </label>
        <label className="acc-field">
          <span>إلى</span>
          <select className="acc-select" value={to} onChange={(event) => setTo(event.target.value)}>
            {dateOptions().map((value) => (
              <option key={value} value={value}>
                {shortDayLabel(value)}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">رحلات مسلّمة</div>
          <div className="kpi-value">{count(account.trips)}</div>
          <div className="kpi-hint">كل مناديب الشركة</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">أجر الرحلة</div>
          <div className="kpi-value">{egp(account.feePerTrip)}</div>
          <div className="kpi-hint">تافيلا تدفعه للشركة</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">رحلات على تافيلا</div>
          <div className="kpi-value">{count(account.onlineTrips)}</div>
          <div className="kpi-hint">مدفوعة أونلاين</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">إجمالي مستحق</div>
          <div className="kpi-value">{egp(account.total)}</div>
          <div className="kpi-hint">قبل الدفع</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">مدفوع</div>
          <div className="kpi-value">{egp(account.paid)}</div>
          <div className="kpi-hint">تحويلات مسجّلة</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">الباقي</div>
          <div className="kpi-value">{egp(account.outstanding)}</div>
          <div className="kpi-hint">مستحق على تافيلا</div>
        </div>
      </div>

      <CommissionSection
        partyType="company"
        partyId={company}
        partyName={company}
        from={from}
        to={to}
        passThrough={{
          label: "أجر الرحلات اللي تافيلا قبضتها",
          value: account.total,
          hint: "رسوم التوصيل على الرحلات المدفوعة أونلاين",
        }}
      />

      <div className="acc-card">
        <div className="acc-card-head">
          <span>الرحلات يوم بيوم</span>
          <span className="acc-card-sub">
            {shortDayLabel(from)} — {shortDayLabel(to)}
          </span>
        </div>
        {account.days.length === 0 ? (
          <p className="acc-empty-line">لا توجد رحلات للشركة في الفترة المختارة.</p>
        ) : (
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>اليوم</th>
                  <th>رحلات</th>
                  <th>أونلاين</th>
                  <th>المستحق</th>
                </tr>
              </thead>
              <tbody>
                {account.days.map((row) => (
                  <tr key={row.date}>
                    <td>{shortDayLabel(row.date)}</td>
                    <td>{count(row.trips)}</td>
                    <td>{count(row.onlineTrips)}</td>
                    <td>{egp(row.amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="acc-note">
          رحلات الكاش المندوب بياخد أجره منها ويسلّم شركته بنفسه، فمش على تافيلا. اللي على تافيلا
          هو رحلات الأونلاين، لأن الفلوس معاها.
        </p>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* ٥. الأرباح                                                          */
/* ------------------------------------------------------------------ */

function ProfitScreen() {
  const report = useMemo(() => buildProfit(DEMO_FROM, DEMO_TODAY), []);
  const maxNet = Math.max(...report.days.map((day) => Math.abs(day.net)), 1);

  return (
    <>
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">طلبات الشهر</div>
          <div className="kpi-value">{count(report.total.orders)}</div>
          <div className="kpi-hint">{count(report.days.length)} يوم عمل</div>
        </div>
        {report.total.commission > 0 ? (
          <div className="kpi-card">
            <div className="kpi-label">عمولة المنصة</div>
            <div className="kpi-value">{egp(report.total.commission)}</div>
            <div className="kpi-hint">مجموع المحفوظ على الطلبات</div>
          </div>
        ) : null}
        <div className="kpi-card">
          <div className="kpi-label">رسوم خدمة</div>
          <div className="kpi-value">{egp(report.total.serviceFees)}</div>
          <div className="kpi-hint">عشرة جنيهات على كل صنف فوق ١٠٠ ج</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">إعلانات وعروض</div>
          <div className="kpi-value">{egp(report.total.adRevenue)}</div>
          <div className="kpi-hint">عروض التجار داخل الموقع</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">صافي الربح</div>
          <div className="kpi-value">
            {report.total.net < 0
              ? `عجز ${egp(report.total.net)}`
              : egp(report.total.net)}
          </div>
          <div className="kpi-hint">بعد كل التكاليف والمصروفات</div>
        </div>
      </div>

      <div className="acc-card">
        <div className="acc-card-head">
          <span>صافي الربح يوم بيوم</span>
          <span className="acc-card-sub">
            {shortDayLabel(DEMO_FROM)} — {shortDayLabel(DEMO_TODAY)}
          </span>
        </div>
        <div className="acc-chart">
          {report.days.map((day) => (
            <div className="acc-bar" key={day.date}>
              <span className={`acc-bar-value ${day.net < 0 ? "acc-num-neg" : ""}`}>
                {day.net < 0 ? "\u2212" : ""}
                {count(Math.abs(day.net))}
              </span>
              <div className="acc-bar-track">
                <div
                  className={`acc-bar-fill ${day.net < 0 ? "acc-bar-neg" : ""}`}
                  style={{ height: `${Math.round((Math.abs(day.net) / maxNet) * 100)}%` }}
                />
              </div>
              <span className="acc-bar-label">{shortDayLabel(day.date)}</span>
            </div>
          ))}
        </div>
      </div>

      {report.days
        .filter((day) => day.net < 0)
        .map((day) => {
          const dayExpenses = DEMO_EXPENSES.filter((expense) => expense.date === day.date);
          const income = day.commission + day.serviceFees + day.adRevenue;
          const costs = day.companyCosts + day.expenses;
          const beforeExpenses = income - day.companyCosts;
          return (
            <div className="acc-net acc-net-due" key={`loss-${day.date}`}>
              <strong>
                {shortDayLabel(day.date)}: عجز {egp(day.net)}
              </strong>
              <span>
                إيراد {egp(income)} مقابل تكاليف ومصروفات {egp(costs)}.{" "}
                {beforeExpenses > 0
                  ? "اليوم كسبان قبل المصروفات، والنقص كله من مصروفات اتصرفت في نفس اليوم"
                  : "التكاليف لوحدها أعلى من إيراد اليوم"}
                {dayExpenses.length > 0
                  ? `: ${dayExpenses
                      .map((expense) => `${expense.title} ${egp(expense.amount)}`)
                      .join("، ")}.`
                  : "."}
              </span>
            </div>
          );
        })}

      <div className="acc-card">
        <div className="acc-card-head">
          <span>إيه اللي دخل وإيه اللي خرج</span>
          <span className="acc-card-sub">إجمالي الفترة</span>
        </div>
        <div className="acc-lines">
          {report.total.commission > 0 ? (
            <div>
              <span>عمولة المنصة من البيع</span>
              <strong>{egp(report.total.commission)}</strong>
            </div>
          ) : null}
          <div>
            <span>رسوم خدمة محصّلة (عشرة جنيهات للصنف فوق ١٠٠ ج)</span>
            <strong>{egp(report.total.serviceFees)}</strong>
          </div>
          <div>
            <span>إيراد إعلانات وعروض</span>
            <strong>{egp(report.total.adRevenue)}</strong>
          </div>
          <div>
            <span>رسوم توصيل محصّلة من العملاء</span>
            <strong>{egp(report.total.deliveryFeesCollected)}</strong>
          </div>
          <div>
            <span>أجور مناديب مدفوعة</span>
            <strong className="acc-warn">−{egp(report.total.courierFeesPaid)}</strong>
          </div>
          <div>
            <span>مستحقات شركات التوصيل</span>
            <strong className="acc-warn">−{egp(report.total.companyCosts)}</strong>
          </div>
          <div>
            <span>مصروفات تشغيل</span>
            <strong className="acc-warn">−{egp(report.total.expenses)}</strong>
          </div>
          <div className="acc-lines-total">
            <span>الصافي</span>
            <strong>{egp(report.total.net)}</strong>
          </div>
        </div>
        <p className="acc-note">
          رسم التوصيل بيدخل ويخرج بنفس القيمة لأنه أجر المندوب نفسه، فصافي التوصيل صفر، وربح تافيلا{" "}
          {report.total.commission > 0
            ? "من عمولة البيع ورسوم الخدمة والإعلانات. "
            : "من رسوم الخدمة والإعلانات. "}
          {" "}
          رسوم الخدمة عشرة جنيهات على كل صنف سعره فوق ١٠٠ ج، ومحفوظة على الطلب وقت البيع.
        </p>
      </div>

      <div className="acc-card">
        <div className="acc-card-head">
          <span>يوم بيوم</span>
          <span className="acc-card-sub">إيراد وتكلفة وصافي</span>
        </div>
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>اليوم</th>
                <th>طلبات</th>
                <th>إيراد</th>
                <th>تكلفة</th>
                <th>الصافي</th>
              </tr>
            </thead>
            <tbody>
              {report.days.map((day) => (
                <tr key={day.date}>
                  <td>{shortDayLabel(day.date)}</td>
                  <td>{count(day.orders)}</td>
                  <td>{egp(day.commission + day.serviceFees + day.adRevenue)}</td>
                  <td>{egp(day.companyCosts + day.expenses)}</td>
                  <td className={day.net < 0 ? "acc-warn" : "acc-in"}>
                    {day.net < 0 ? `عجز ${egp(day.net)}` : egp(day.net)}
                  </td>
                </tr>
              ))}
              <tr>
                <td className="acc-strong">الإجمالي</td>
                <td className="acc-strong">{count(report.total.orders)}</td>
                <td className="acc-strong">
                  {egp(report.total.commission + report.total.serviceFees + report.total.adRevenue)}
                </td>
                <td className="acc-strong">
                  {egp(report.total.companyCosts + report.total.expenses)}
                </td>
                <td className="acc-strong">
                  {report.total.net < 0
                    ? `عجز ${egp(report.total.net)}`
                    : egp(report.total.net)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* ٦. الفواتير                                                         */
/* ------------------------------------------------------------------ */

function InvoicesScreen({ viewer }: { viewer: AccountingViewer }) {
  const invoices = useMemo(() => buildInvoices(viewer), [viewer]);
  const total = invoices.reduce((acc, invoice) => acc + invoice.amount, 0);
  const paid = invoices.reduce((acc, invoice) => acc + invoice.paid, 0);
  const outstanding = invoices.reduce(
    (acc, invoice) => acc + invoiceOutstanding(invoice),
    0
  );

  if (invoices.length === 0) {
    return (
      <div className="acc-card acc-empty">
        <strong>لا توجد فواتير على حسابك</strong>
        <p>أول ما تتحرك فلوس على حسابك هتظهر الفاتورة هنا بمبلغها والمتبقي عليها.</p>
      </div>
    );
  }

  return (
    <>
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">عدد الفواتير</div>
          <div className="kpi-value">{count(invoices.length)}</div>
          <div className="kpi-hint">كل الأطراف</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">إجمالي المبالغ</div>
          <div className="kpi-value">{egp(total)}</div>
          <div className="kpi-hint">قبل الدفع</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">مدفوع</div>
          <div className="kpi-value">{egp(paid)}</div>
          <div className="kpi-hint">مسجّل ومؤكد</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">متبقي</div>
          <div className="kpi-value">{egp(outstanding)}</div>
          <div className="kpi-hint">لسه محتاج تسوية</div>
        </div>
      </div>

      <div className="acc-card">
        <div className="acc-card-head">
          <span>كل الفواتير</span>
          <span className="acc-card-sub">{count(invoices.length)} فاتورة</span>
        </div>
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>الفاتورة</th>
                <th>الطرف</th>
                <th>المبلغ</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((invoice) => (
                <tr key={invoice.id}>
                  <td>
                    <span className="acc-strong">{invoice.number}</span>
                    <span className="acc-cell-sub">{shortDayLabel(invoice.date)}</span>
                  </td>
                  <td>
                    <span className="acc-strong">{invoice.party}</span>
                    <span className="acc-cell-sub">
                      {invoice.partyKind} · {invoice.title}
                    </span>
                  </td>
                  <td>
                    <span className="acc-strong">{egp(invoice.amount)}</span>
                    <span className="acc-cell-sub">
                      <span
                        className={`acc-badge ${
                          invoice.status === "مدفوعة"
                            ? "acc-badge-paid"
                            : invoice.status === "غير مدفوعة"
                              ? "acc-badge-due"
                              : "acc-badge-part"
                        }`}
                      >
                        {invoice.status === "مدفوعة جزئيًا" ? "جزئيًا" : invoice.status}
                      </span>
                    </span>
                    <span className="acc-cell-sub">
                      {invoiceOutstanding(invoice) === 0
                        ? "مسددة بالكامل"
                        : `متبقي ${egp(invoiceOutstanding(invoice))}`}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
