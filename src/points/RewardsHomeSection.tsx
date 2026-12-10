import { Gift, Star, Ticket, Truck, Users } from 'lucide-react';
import { readPointsSettings } from './pointsSettings';
import {
  egpValueOfPoints,
  firstOrderDiscountPercentOfOrder,
  pointsBalance
} from './pointsEngine';
import { DEMO_POINTS_LEDGER } from './demoPoints';
import { formatMoney, formatPoints } from './pointsFormat';
import './points.css';

type PointsLanguage = 'ar' | 'en';

interface RewardsHomeSectionProps {
  language?: PointsLanguage;
  onOpenPoints: () => void;
}

/**
 * قسم الاستقطاب في الصفحة الرئيسية: النقاط، دعوة صديق، وعرض أول طلب.
 * الأرقام بتتقرأ من إعدادات النقاط، والرصيد المعروض ديمو.
 */
export default function RewardsHomeSection({
  language = 'ar',
  onOpenPoints
}: RewardsHomeSectionProps) {
  const isArabic = language === 'ar';
  const settings = readPointsSettings();
  const balance = pointsBalance(DEMO_POINTS_LEDGER);
  const balanceEgp = egpValueOfPoints(balance, settings);
  const firstOrderPercent = firstOrderDiscountPercentOfOrder(settings);

  const number = (value: number): string => formatPoints(value, language);

  if (!settings.enabled) return null;

  return (
    <section className="pts-section" id="tavila-points" aria-label={isArabic ? 'نقاط TAVILA' : 'TAVILA Points'}>
      <div className="pts-home-card">
        <div className="pts-home-top">
          <span className="pts-badge">
            <Star size={11} /> {isArabic ? 'نقاط TAVILA' : 'TAVILA Points'}
          </span>
          <span className="pts-demo-chip">{isArabic ? 'ديمو' : 'Demo'}</span>
        </div>

        <h2 className="pts-home-title">
          {isArabic
            ? `كل ${number(settings.egpPerPoint)} جنيه = نقطة`
            : `${number(settings.egpPerPoint)} EGP = 1 point`}
        </h2>
        <p className="pts-home-sub">
          {isArabic
            ? `و${number(settings.minRedeemPoints)} نقطة = ${formatMoney(
                egpValueOfPoints(settings.minRedeemPoints, settings)
              )} ج خصم. النقاط على حساب تافيلا، مش على حساب التاجر.`
            : `${number(settings.minRedeemPoints)} points = ${formatMoney(
                egpValueOfPoints(settings.minRedeemPoints, settings)
              )} EGP off. Funded by TAVILA, never by the merchant.`}
        </p>

        <div className="pts-home-balance">
          <div className="pts-home-balance-main">
            <strong>{number(balance)}</strong>
            <span>{isArabic ? 'نقطة في رصيدك' : 'points in your balance'}</span>
          </div>
          <div className="pts-home-balance-eq">
            {isArabic
              ? `= ${formatMoney(balanceEgp)} ج خصم`
              : `= ${formatMoney(balanceEgp)} EGP off`}
          </div>
        </div>

        <button type="button" className="pts-home-cta" onClick={onOpenPoints}>
          {isArabic ? 'اعرف نقاطك واستبدلها' : 'See and redeem your points'}
        </button>

        <div className="pts-home-grid">
          <div className="pts-home-tile">
            <span className="pts-home-tile-icon">
              <Gift size={15} />
            </span>
            <strong>
              {isArabic
                ? `×${number(settings.firstOrderPointsMultiplier)}`
                : `x${number(settings.firstOrderPointsMultiplier)}`}
            </strong>
            <span>{isArabic ? 'نقاط أول طلب' : 'first-order points'}</span>
          </div>
          <div className="pts-home-tile">
            <span className="pts-home-tile-icon">
              <Star size={15} />
            </span>
            <strong>+{number(settings.reviewBonus)}</strong>
            <span>{isArabic ? 'تقييم الطلب' : 'order review'}</span>
          </div>
          <div className="pts-home-tile">
            <span className="pts-home-tile-icon">
              <Users size={15} />
            </span>
            <strong>+{number(settings.inviteFriendBonus)}</strong>
            <span>{isArabic ? 'دعوة صديق' : 'invite a friend'}</span>
          </div>
        </div>
      </div>

      <div className="pts-home-delivery">
        <Truck size={12} />
        <span>
          {isArabic
            ? `توصيل مجاني من ${formatMoney(
                settings.freeDeliveryThresholdEgp
              )} ج · وتحت كده نقاطك هي اللي بتوفر لك`
            : `Free delivery from ${formatMoney(
                settings.freeDeliveryThresholdEgp
              )} EGP · below that your points do the work`}
        </span>
      </div>

      <div className="pts-first-order">
        <span className="pts-first-order-icon">
          <Ticket size={16} />
        </span>
        <div className="pts-first-order-text">
          <strong>{isArabic ? 'أول طلب: بتكسب من أول مرة' : 'First order: you win from the start'}</strong>
          <div className="pts-first-order-chips">
            <span className="pts-chip">
              <Ticket size={10} />
              {isArabic
                ? `خصم ${number(firstOrderPercent)}% على أول طلب`
                : `${number(firstOrderPercent)}% off your first order`}
            </span>
            <span className="pts-chip">
              <Star size={10} />
              {isArabic
                ? `نقاط ×${number(settings.firstOrderPointsMultiplier)}`
                : `points x${number(settings.firstOrderPointsMultiplier)}`}
            </span>
          </div>
          <span className="pts-first-order-note">
            {isArabic
              ? `الاتنين على حساب تافيلا، ومش بيتخصم من التاجر. والتوصيل مش جزء من عرض أول طلب: التوصيل مجاني من ${formatMoney(
                  settings.freeDeliveryThresholdEgp
                )} ج وطالع، وأول طلب تحت الحد ده بيدفع التوصيل زي أي طلب.`
              : `Both funded by TAVILA, never the merchant. Delivery is not part of the first-order offer: it is free from ${formatMoney(
                  settings.freeDeliveryThresholdEgp
                )} EGP up, so a first order under that pays delivery like any other.`}
          </span>
        </div>
      </div>
    </section>
  );
}
