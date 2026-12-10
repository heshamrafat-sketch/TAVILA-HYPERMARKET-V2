import { useState } from 'react';
import { ArrowRight, ArrowLeft, Copy, Gift, Star, Ticket, Truck, Users } from 'lucide-react';
import { readPointsSettings } from './pointsSettings';
import {
  effectiveCashbackPercent,
  egpValueOfPoints,
  firstOrderBonusFor,
  orderPointsReward,
  pointsBalance,
  pointsForOrderTotal,
  redemptionCost
} from './pointsEngine';
import { DEMO_CUSTOMER, DEMO_POINTS_LEDGER, DEMO_POINTS_STATS } from './demoPoints';
import { formatMoney, formatPoints } from './pointsFormat';
import './points.css';

type PointsLanguage = 'ar' | 'en';

interface PointsPageProps {
  language?: PointsLanguage;
  onBack: () => void;
}

/**
 * صفحة نقاط العميل: الرصيد، مكافأة أول طلب، إزاي بيكسب، الاستبدال، السجل، ودعوة صديق.
 * كل الأرقام من إعدادات النقاط، والحركات ديمو.
 */
export default function PointsPage({ language = 'ar', onBack }: PointsPageProps) {
  const isArabic = language === 'ar';
  const settings = readPointsSettings();
  const ledger = DEMO_POINTS_LEDGER;
  const balance = pointsBalance(ledger);
  const balanceEgp = egpValueOfPoints(balance, settings);
  const [notice, setNotice] = useState('');
  const [copied, setCopied] = useState(false);

  const number = (value: number): string => formatPoints(value, language);

  const minRedeemValue = egpValueOfPoints(settings.minRedeemPoints, settings);
  const canRedeem = balance >= settings.minRedeemPoints;
  const missingForRedeem = Math.max(settings.minRedeemPoints - balance, 0);
  const redeemProgress = Math.min(
    Math.round((balance / Math.max(settings.minRedeemPoints, 1)) * 100),
    100
  );
  const exampleOrder = DEMO_POINTS_STATS.averageOrderValue;
  const exampleReward = orderPointsReward(exampleOrder, settings);
  const firstOrder = firstOrderBonusFor(exampleOrder, settings);
  const redemption = redemptionCost(settings.minRedeemPoints, exampleOrder, settings);
  const cashback = effectiveCashbackPercent(settings);

  const handleRedeem = () => {
    setNotice(
      isArabic
        ? `خصم ${formatMoney(minRedeemValue, language)} ج بيتحسب في صفحة الدفع. النسخة دي ديمو، فمفيش خصم بيتسجل فعليًا.`
        : `${formatMoney(minRedeemValue, language)} EGP off is applied at checkout. This is a demo, so no redemption is recorded.`
    );
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(DEMO_CUSTOMER.referralCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
      setNotice(
        isArabic
          ? `كود الدعوة: ${DEMO_CUSTOMER.referralCode}`
          : `Invite code: ${DEMO_CUSTOMER.referralCode}`
      );
    }
  };

  const dateLabel = (iso: string): string => {
    try {
      return new Date(iso).toLocaleDateString(isArabic ? 'ar-EG' : 'en-US', {
        day: '2-digit',
        month: 'short'
      });
    } catch {
      return iso;
    }
  };

  return (
    <div className="pts-page">
      <header className="pts-page-head">
        <button
          type="button"
          className="pts-back"
          onClick={onBack}
          aria-label={isArabic ? 'رجوع للمتجر' : 'Back to store'}
        >
          {isArabic ? <ArrowRight size={17} /> : <ArrowLeft size={17} />}
        </button>
        <div>
          <h1>{isArabic ? 'نقاطي' : 'My points'}</h1>
          <p>
            {isArabic
              ? `${DEMO_CUSTOMER.nameAr} · ${DEMO_CUSTOMER.areaAr}`
              : `${DEMO_CUSTOMER.nameEn} · ${DEMO_CUSTOMER.areaEn}`}
          </p>
        </div>
      </header>

      <div className="pts-body">
        <div className="pts-demo-note">
          <span>⚠️</span>
          <span>
            {isArabic
              ? 'بيانات تجريبية (ديمو): الرصيد والحركات مش حقيقية.'
              : 'Demo data: the balance and history are not real.'}
          </span>
        </div>

        <div className="pts-balance-card">
          <div className="pts-balance-label">{isArabic ? 'رصيدك الحالي' : 'Current balance'}</div>
          <div className="pts-balance-value">
            <strong>{number(balance)}</strong>
            <span>{isArabic ? 'نقطة' : 'points'}</span>
          </div>
          <div className="pts-balance-eq">
            {isArabic
              ? `تساوي ${formatMoney(balanceEgp, language)} ج خصم`
              : `worth ${formatMoney(balanceEgp, language)} EGP off`}
          </div>

          <div className="pts-progress">
            <div style={{ width: `${redeemProgress}%` }} />
          </div>
          <div className="pts-progress-caption">
            <span>
              {isArabic
                ? `أقل استبدال ${number(settings.minRedeemPoints)} نقطة`
                : `Redeem from ${number(settings.minRedeemPoints)} points`}
            </span>
            <span>
              {missingForRedeem > 0
                ? isArabic
                  ? `ناقصك ${number(missingForRedeem)} نقطة`
                  : `${number(missingForRedeem)} points to go`
                : isArabic
                  ? 'تقدر تستبدل دلوقتي'
                  : 'Ready to redeem'}
            </span>
          </div>
        </div>

        <div className="pts-card pts-first-card">
          <h2 className="pts-card-title">
            <Gift size={14} /> {isArabic ? 'مكافأة أول طلب' : 'First-order bonus'}
          </h2>

          <div className="pts-perk-row">
            <span className="pts-perk-icon">
              <Star size={13} />
            </span>
            <div className="pts-perk-text">
              <strong>
                {isArabic
                  ? `${number(settings.firstOrderBonusPoints)} نقطة هدية`
                  : `${number(settings.firstOrderBonusPoints)} bonus points`}
              </strong>
              <span>
                {isArabic
                  ? 'نقاط ثابتة تتضاف بعد أول طلب مسلّم، مش خصم على الطلب'
                  : 'a flat points bonus after the first delivered order, not a discount'}
              </span>
            </div>
            <span className="pts-perk-value">
              {isArabic
                ? `+${number(settings.firstOrderBonusPoints)}`
                : `+${number(settings.firstOrderBonusPoints)}`}
            </span>
          </div>

          <div className="pts-example">
            {isArabic
              ? `مثال: أول طلب ${formatMoney(exampleOrder, language)} ج = ${number(
                  firstOrder.orderPoints
                )} نقطة + ${number(firstOrder.points)} نقطة هدية = ${number(
                  firstOrder.totalPoints
                )} نقطة، تساوي ${formatMoney(firstOrder.totalValueEgp, language)} ج على الطلب اللي بعده.`
              : `Example: a ${formatMoney(exampleOrder, language)} EGP first order = ${number(
                  firstOrder.orderPoints
                )} points + ${number(firstOrder.points)} bonus = ${number(
                  firstOrder.totalPoints
                )} points, worth ${formatMoney(
                  firstOrder.totalValueEgp
                , language)} EGP on your next order.`}
          </div>

          <div className="pts-delivery-note">
            <Truck size={12} />
            <span>
              {isArabic
                ? 'مفيش خصم على أول طلب ومفيش توصيل مجاني: التوصيل بيتحسب على الطلب زي ما هو، والنقاط هي اللي بترجع لك فلوس على الطلب اللي بعده.'
                : 'No first-order discount and no free delivery: delivery is charged as usual, and the points come back to you on your next order.'}
            </span>
          </div>
        </div>

        <div className="pts-card">
          <h2 className="pts-card-title">
            <Star size={14} /> {isArabic ? 'إزاي بتكسب نقاط' : 'How you earn'}
          </h2>

          <div className="pts-earn-row">
            <div className="pts-earn-row-text">
              <strong>
                {isArabic
                  ? `كل ${formatMoney(settings.egpPerPoint, language)} جنيه في الطلب المسلّم`
                  : `Every ${formatMoney(settings.egpPerPoint, language)} EGP delivered`}
              </strong>
              <span>
                {isArabic
                  ? `مثال: طلب ${formatMoney(exampleOrder, language)} ج = ${number(
                      pointsForOrderTotal(exampleOrder, settings)
                    )} نقطة، تساوي ${formatMoney(exampleReward.valueEgp, language)} ج`
                  : `Example: a ${formatMoney(exampleOrder, language)} EGP order = ${number(
                      pointsForOrderTotal(exampleOrder, settings)
                    )} points, worth ${formatMoney(exampleReward.valueEgp, language)} EGP`}
              </span>
            </div>
            <span className="pts-earn-row-value">
              {isArabic
                ? `${number(1)} نقطة / ${formatMoney(settings.egpPerPoint, language)} ج`
                : `${number(1)} pt / ${formatMoney(settings.egpPerPoint, language)} EGP`}
            </span>
          </div>

          <div className="pts-earn-row">
            <div className="pts-earn-row-text">
              <strong>{isArabic ? 'أول طلب مسلّم' : 'First delivered order'}</strong>
              <span>
                {isArabic
                  ? `+${number(settings.firstOrderBonusPoints)} نقطة هدية`
                  : `+${number(settings.firstOrderBonusPoints)} bonus points`}
              </span>
            </div>
            <span className="pts-earn-row-value">+{number(settings.firstOrderBonusPoints)}</span>
          </div>

          <div className="pts-earn-row">
            <div className="pts-earn-row-text">
              <strong>{isArabic ? 'تقييم الطلب' : 'Rating an order'}</strong>
              <span>{isArabic ? 'تقييم لكل طلب مسلّم' : 'per delivered order'}</span>
            </div>
            <span className="pts-earn-row-value">+{number(settings.reviewBonus)}</span>
          </div>

          <div className="pts-earn-row">
            <div className="pts-earn-row-text">
              <strong>{isArabic ? 'دعوة صديق' : 'Inviting a friend'}</strong>
              <span>
                {isArabic
                  ? `+${number(settings.inviteFriendBonus)} لك و+${number(
                      settings.inviteeWelcomeBonus
                    )} له بعد أول طلب`
                  : `+${number(settings.inviteFriendBonus)} for you and +${number(
                      settings.inviteeWelcomeBonus
                    )} for them after their first order`}
              </span>
            </div>
            <span className="pts-earn-row-value">+{number(settings.inviteFriendBonus)}</span>
          </div>
        </div>

        <div className="pts-card">
          <h2 className="pts-card-title">
            <Ticket size={14} /> {isArabic ? 'استبدل نقاطك' : 'Redeem your points'}
          </h2>

          <div className="pts-redeem-grid">
            <div className={`pts-redeem-card ${canRedeem ? '' : 'locked'}`}>
              <div className="pts-redeem-text">
                <strong>{isArabic ? 'خصم على الطلب' : 'Order discount'}</strong>
                <span>
                  {isArabic
                    ? `${number(settings.minRedeemPoints)} نقطة = ${formatMoney(
                        minRedeemValue
                      , language)} ج · أقصى ${number(settings.maxRedeemShareOfOrder)}% من الطلب`
                    : `${number(settings.minRedeemPoints)} pts = ${formatMoney(
                        minRedeemValue
                      , language)} EGP · up to ${number(settings.maxRedeemShareOfOrder)}% of the order`}
                </span>
              </div>
              <button
                type="button"
                className="pts-redeem-btn"
                disabled={!canRedeem}
                onClick={handleRedeem}
              >
                {canRedeem
                  ? isArabic
                    ? 'استخدم'
                    : 'Use'
                  : isArabic
                    ? `ناقصك ${number(missingForRedeem)}`
                    : `Need ${number(missingForRedeem)}`}
              </button>
            </div>
          </div>

          <div className="pts-delivery-note" style={{ marginTop: 10 }}>
            <Ticket size={12} />
            <span>
              {isArabic
                ? `${number(settings.minRedeemPoints)} نقطة بتاخد ${formatMoney(
                    redemption.valueEgp
                  , language)} ج خصم، والـ${number(settings.minRedeemPoints)} نقطة دي اتلمّت من ${formatMoney(
                    redemption.points * settings.egpPerPoint
                  , language)} ج مشتريات، يعني ${formatMoney(cashback, language)}% رجوع.`
                : `${number(settings.minRedeemPoints)} points take ${formatMoney(
                    redemption.valueEgp
                  , language)} EGP off, and those ${number(
                    settings.minRedeemPoints
                  )} points came from ${formatMoney(
                    redemption.points * settings.egpPerPoint
                  , language)} EGP of orders, an effective ${formatMoney(cashback, language)}% back.`}
            </span>
          </div>

          {notice && <div className="pts-notice">{notice}</div>}
        </div>

        <div className="pts-card">
          <h2 className="pts-card-title">
            <Gift size={14} /> {isArabic ? 'سجل النقاط' : 'Points history'}
          </h2>
          {ledger
            .slice()
            .reverse()
            .map((entry) => (
              <div className="pts-ledger-row" key={entry.id}>
                <div className="pts-ledger-text">
                  <strong>{isArabic ? entry.labelAr : entry.labelEn}</strong>
                  <span>{dateLabel(entry.date)}</span>
                </div>
                <span
                  className={`pts-ledger-points ${entry.kind === 'earn' ? 'earn' : 'redeem'}`}
                >
                  {entry.kind === 'earn' ? '+' : '-'}
                  {number(entry.points)}
                </span>
              </div>
            ))}
        </div>

        <div className="pts-invite-card">
          <h2 className="pts-card-title">
            <Users size={14} /> {isArabic ? 'ادعي صديقك' : 'Invite a friend'}
          </h2>
          <p style={{ fontSize: 10.5, color: '#6b7280', lineHeight: 1.55, margin: 0 }}>
            {isArabic
              ? `لما أول طلب لصديقك يتسلّم: +${number(
                  settings.inviteFriendBonus
                )} نقطة لك و+${number(settings.inviteeWelcomeBonus)} نقطة له.`
              : `When your friend's first order is delivered: +${number(
                  settings.inviteFriendBonus
                )} points for you and +${number(settings.inviteeWelcomeBonus)} for them.`}
          </p>
          <div className="pts-invite-code-row">
            <span className="pts-invite-code">{DEMO_CUSTOMER.referralCode}</span>
            <button type="button" className="pts-copy-btn" onClick={handleCopy}>
              <Copy size={12} />
              {copied ? (isArabic ? 'تم النسخ' : 'Copied') : isArabic ? 'انسخ' : 'Copy'}
            </button>
          </div>
        </div>

        <div className="pts-card" style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
          <span style={{ color: '#f97316', flex: '0 0 auto' }}>
            <Truck size={15} />
          </span>
          <p style={{ margin: 0, fontSize: 10, color: '#6b7280', lineHeight: 1.6 }}>
            {isArabic
              ? 'كل النقاط وكل خصم استبدال ومكافأة أول طلب على حساب تافيلا. التاجر مش بيتحمّل أي جزء، ومفيش عمولة بتزيد عليه بسبب البرنامج.'
              : 'All points, redemption discounts and the first-order bonus are funded by TAVILA. The merchant pays nothing and no commission increases because of the programme.'}
          </p>
        </div>

        <p className="pts-footnote">
          {isArabic
            ? `الاستبدال بيبدأ من ${number(settings.minRedeemPoints)} نقطة = ${formatMoney(
                minRedeemValue
              , language)} ج خصم، والرجوع الفعلي ${formatMoney(cashback, language)}% من قيمة الطلب.`
            : `Redemption starts at ${number(settings.minRedeemPoints)} points = ${formatMoney(
                minRedeemValue
              , language)} EGP off, an effective ${formatMoney(cashback, language)}% back.`}
        </p>
      </div>
    </div>
  );
}
