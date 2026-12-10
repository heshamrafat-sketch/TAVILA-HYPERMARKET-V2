import { useState } from 'react';
import { ArrowRight, ArrowLeft, Copy, Gift, Star, Ticket, Truck, Users } from 'lucide-react';
import { readPointsSettings } from './pointsSettings';
import {
  egpValueOfPoints,
  firstOrderDiscountPercentOfOrder,
  firstOrderRewardFor,
  pointsBalance,
  pointsForOrderTotal
} from './pointsEngine';
import { DEMO_CUSTOMER, DEMO_POINTS_LEDGER } from './demoPoints';
import { formatMoney, formatMoneyRange, formatPoints } from './pointsFormat';
import './points.css';

type PointsLanguage = 'ar' | 'en';

interface PointsPageProps {
  language?: PointsLanguage;
  onBack: () => void;
}

/**
 * صفحة نقاط العميل: الرصيد، عرض أول طلب، إزاي بيكسب، الاستبدال، السجل، ودعوة صديق.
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
  const deliverySavingMin = Math.min(settings.deliveryFeeMinEgp, settings.deliveryFeeMaxEgp);
  const deliverySavingMax = Math.max(settings.deliveryFeeMinEgp, settings.deliveryFeeMaxEgp);
  const deliveryValue = egpValueOfPoints(settings.freeDeliveryPoints, settings);
  const canRedeemDiscount = balance >= settings.minRedeemPoints;
  const canRedeemDelivery = balance >= settings.freeDeliveryPoints;
  const remainingForDelivery = Math.max(settings.freeDeliveryPoints - balance, 0);
  const deliveryProgress = Math.min(
    Math.round((balance / Math.max(settings.freeDeliveryPoints, 1)) * 100),
    100
  );
  const exampleOrder = 355;
  const exampleReward = firstOrderRewardFor(exampleOrder, settings);
  const firstOrderPercent = firstOrderDiscountPercentOfOrder(settings);

  const handleRedeem = (kind: 'discount' | 'delivery') => {
    setNotice(
      isArabic
        ? kind === 'discount'
          ? `خصم ${formatMoney(minRedeemValue)} ج بيتحسب في صفحة الدفع. النسخة دي ديمو، فمفيش خصم بيتسجل فعليًا.`
          : 'التوصيل المجاني بيتحسب في صفحة الدفع. النسخة دي ديمو، فمفيش استبدال بيتسجل فعليًا.'
        : kind === 'discount'
          ? `${formatMoney(minRedeemValue)} EGP off is applied at checkout. This is a demo, so no redemption is recorded.`
          : 'Free delivery is applied at checkout. This is a demo, so no redemption is recorded.'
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
            {isArabic ? `تساوي ${formatMoney(balanceEgp)} ج خصم` : `worth ${formatMoney(balanceEgp)} EGP off`}
          </div>

          <div className="pts-progress">
            <div style={{ width: `${deliveryProgress}%` }} />
          </div>
          <div className="pts-progress-caption">
            <span>
              {isArabic
                ? `توصيل مجاني عند ${number(settings.freeDeliveryPoints)} نقطة`
                : `Free delivery at ${number(settings.freeDeliveryPoints)} points`}
            </span>
            <span>
              {remainingForDelivery > 0
                ? isArabic
                  ? `ناقصك ${number(remainingForDelivery)} نقطة`
                  : `${number(remainingForDelivery)} points to go`
                : isArabic
                  ? 'وصلت للتوصيل المجاني'
                  : 'Free delivery unlocked'}
            </span>
          </div>
        </div>

        <div className="pts-card pts-first-card">
          <h2 className="pts-card-title">
            <Gift size={14} /> {isArabic ? 'عرض أول طلب' : 'First-order offer'}
          </h2>

          <div className="pts-perk-row">
            <span className="pts-perk-icon">
              <Ticket size={13} />
            </span>
            <div className="pts-perk-text">
              <strong>
                {isArabic
                  ? `خصم ${number(firstOrderPercent)}% على أول طلب`
                  : `${number(firstOrderPercent)}% off your first order`}
              </strong>
              <span>
                {isArabic
                  ? `بيتحسب من هامش الطلب، والنص التاني بيفضل لتافيلا`
                  : `taken from the order margin, the other half stays with TAVILA`}
              </span>
            </div>
            <span className="pts-perk-value">
              {isArabic
                ? `${formatMoney(exampleReward.discountEgp)} ج`
                : `${formatMoney(exampleReward.discountEgp)} EGP`}
            </span>
          </div>

          <div className="pts-perk-row">
            <span className="pts-perk-icon">
              <Star size={13} />
            </span>
            <div className="pts-perk-text">
              <strong>
                {isArabic
                  ? `نقاط مضاعفة ×${number(settings.firstOrderPointsMultiplier)}`
                  : `${number(settings.firstOrderPointsMultiplier)}x points`}
              </strong>
              <span>
                {isArabic
                  ? 'كل نقطة بتتحسب مضاعفة على أول طلب'
                  : 'every point on the first order is multiplied'}
              </span>
            </div>
            <span className="pts-perk-value">
              {isArabic
                ? `×${number(settings.firstOrderPointsMultiplier)}`
                : `x${number(settings.firstOrderPointsMultiplier)}`}
            </span>
          </div>

          <div className="pts-example">
            {isArabic
              ? `مثال: أول طلب ${formatMoney(exampleOrder)} ج = خصم ${formatMoney(
                  exampleReward.discountEgp
                )} ج + ${number(exampleReward.earnedPoints)} نقطة بدل ${number(
                  exampleReward.basePoints
                )}، والتوصيل عليه لأنه تحت ${formatMoney(
                  settings.freeDeliveryThresholdEgp
                )} ج.`
              : `Example: a ${formatMoney(exampleOrder)} EGP first order = ${formatMoney(
                  exampleReward.discountEgp
                )} EGP off + ${number(
                  exampleReward.earnedPoints
                )} points instead of ${number(
                  exampleReward.basePoints
                )}, and delivery is paid because it is under ${formatMoney(
                  settings.freeDeliveryThresholdEgp
                )} EGP.`}
          </div>

          <div className="pts-delivery-note">
            <Truck size={12} />
            <span>
              {isArabic
                ? `التوصيل مجاني للطلبات من ${formatMoney(
                    settings.freeDeliveryThresholdEgp
                  )} ج وطالع. وتحت كده التوصيل بيتدفع، وتقدر تستبدل نقاطك بتوصيل مجاني بدل ما تدفعه.`
                : `Delivery is free from ${formatMoney(
                    settings.freeDeliveryThresholdEgp
                  )} EGP up. Below that you pay it, or redeem points for a free delivery instead.`}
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
                  ? `كل ${formatMoney(settings.egpPerPoint)} جنيه في الطلب المسلّم`
                  : `Every ${formatMoney(settings.egpPerPoint)} EGP delivered`}
              </strong>
              <span>
                {isArabic
                  ? `مثال: طلب ${formatMoney(355)} ج = ${number(
                      pointsForOrderTotal(355, settings)
                    )} نقطة`
                  : `Example: a ${formatMoney(355)} EGP order = ${number(
                      pointsForOrderTotal(355, settings)
                    )} points`}
              </span>
            </div>
            <span className="pts-earn-row-value">
              {isArabic
                ? `${number(1)} لكل ${formatMoney(settings.egpPerPoint)} ج`
                : `${number(1)} per ${formatMoney(settings.egpPerPoint)} EGP`}
            </span>
          </div>

          <div className="pts-earn-row">
            <div className="pts-earn-row-text">
              <strong>{isArabic ? 'أول طلب مسلّم' : 'First delivered order'}</strong>
              <span>
                {isArabic
                  ? 'خصم ونقاط مضاعفة'
                  : 'discount and multiplied points'}
              </span>
            </div>
            <span className="pts-earn-row-value">
              {isArabic
                ? `×${number(settings.firstOrderPointsMultiplier)}`
                : `x${number(settings.firstOrderPointsMultiplier)}`}
            </span>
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
            <div className={`pts-redeem-card ${canRedeemDelivery ? '' : 'locked'}`}>
              <div className="pts-redeem-text">
                <strong>
                  {isArabic ? 'توصيل مجاني — أول حاجة تصرف عليها' : 'Free delivery — the first thing to spend on'}
                </strong>
                <span>
                  {isArabic
                    ? `${number(settings.freeDeliveryPoints)} نقطة · بيوفر لك ${formatMoneyRange(
                        deliverySavingMin,
                        deliverySavingMax
                      )} ج حسب المنطقة`
                    : `${number(settings.freeDeliveryPoints)} pts · saves you ${formatMoneyRange(
                        deliverySavingMin,
                        deliverySavingMax,
                        'en'
                      )} EGP by area`}
                </span>
              </div>
              <button
                type="button"
                className="pts-redeem-btn"
                disabled={!canRedeemDelivery}
                onClick={() => handleRedeem('delivery')}
              >
                {canRedeemDelivery
                  ? isArabic
                    ? 'استخدم'
                    : 'Use'
                  : isArabic
                    ? `ناقصك ${number(remainingForDelivery)}`
                    : `Need ${number(remainingForDelivery)}`}
              </button>
            </div>
            <div className={`pts-redeem-card ${canRedeemDiscount ? '' : 'locked'}`}>
              <div className="pts-redeem-text">
                <strong>{isArabic ? 'خصم على الطلب' : 'Order discount'}</strong>
                <span>
                  {isArabic
                    ? `${number(settings.minRedeemPoints)} نقطة = ${formatMoney(minRedeemValue)} ج · أقصى ${number(settings.maxRedeemShareOfOrder)}% من الطلب`
                    : `${number(settings.minRedeemPoints)} pts = ${formatMoney(minRedeemValue)} EGP · up to ${number(settings.maxRedeemShareOfOrder)}% of the order`}
                </span>
              </div>
              <button
                type="button"
                className="pts-redeem-btn"
                disabled={!canRedeemDiscount}
                onClick={() => handleRedeem('discount')}
              >
                {canRedeemDiscount
                  ? isArabic
                    ? 'استخدم'
                    : 'Use'
                  : isArabic
                    ? `ناقصك ${number(
                        Math.max(settings.minRedeemPoints - balance, 0)
                      )}`
                    : `Need ${number(
                        Math.max(settings.minRedeemPoints - balance, 0)
                      )}`}
              </button>
            </div>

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
                  className={`pts-ledger-points ${
                    entry.kind === 'earn' ? 'earn' : 'redeem'
                  }`}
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
              ? 'كل النقاط وكل خصم استبدال وعرض أول طلب على حساب تافيلا. التاجر مش بيتحمّل أي جزء، ومفيش عمولة بتزيد عليه بسبب البرنامج.'
              : 'All points, redemption discounts and the first-order offer are funded by TAVILA. The merchant pays nothing and no commission increases because of the programme.'}
          </p>
        </div>

        <p className="pts-footnote">
          {isArabic
            ? `الاستبدال بيبدأ من ${number(settings.minRedeemPoints)} نقطة = ${formatMoney(minRedeemValue)} ج خصم.`
            : `Redemption starts at ${number(settings.minRedeemPoints)} points = ${formatMoney(minRedeemValue)} EGP off.`}
        </p>
      </div>
    </div>
  );
}
