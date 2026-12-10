import { ChevronLeft, ChevronRight, Star } from 'lucide-react';
import { readPointsSettings } from './pointsSettings';
import { egpValueOfPoints, pointsBalance, pointsForEgp } from './pointsEngine';
import { DEMO_POINTS_LEDGER } from './demoPoints';
import { formatMoney, formatPoints } from './pointsFormat';
import './points.css';

type PointsLanguage = 'ar' | 'en';

interface RewardsHomeSectionProps {
  language?: PointsLanguage;
  onOpenPoints: () => void;
}

/**
 * شريط النقاط في الصفحة الرئيسية: سطر واحد بالرصيد وباب للتاب.
 * كل التفاصيل (الإزاي بتكسب، الدعوة، التقييم، عرض أول طلب) في تاب نقاطي،
 * عشان الصفحة الرئيسية توصل للمنتجات بسرعة.
 */
export default function RewardsHomeSection({
  language = 'ar',
  onOpenPoints
}: RewardsHomeSectionProps) {
  const isArabic = language === 'ar';
  const settings = readPointsSettings();
  if (!settings.enabled) return null;

  const balance = pointsBalance(DEMO_POINTS_LEDGER);
  const balanceEgp = egpValueOfPoints(balance, settings);
  const egpPerUnit = egpValueOfPoints(pointsForEgp(1, settings), settings);

  return (
    <section
      className="pts-strip"
      id="tavila-points"
      aria-label={isArabic ? 'نقاط TAVILA' : 'TAVILA Points'}
    >
      <span className="pts-strip-icon">
        <Star size={13} />
      </span>
      <div className="pts-strip-text">
        <strong>
          {formatPoints(balance, language)}
          {isArabic ? ' نقطة' : ' pts'}
        </strong>
        <span>
          {isArabic
            ? `= ${formatMoney(balanceEgp, language)} ج خصم · ${formatPoints(
                pointsForEgp(1, settings),
                language
              )} نقطة = ${formatMoney(egpPerUnit, language)} ج`
            : `= ${formatMoney(balanceEgp, language)} EGP off · ${formatPoints(
                pointsForEgp(1, settings),
                language
              )} pts = ${formatMoney(egpPerUnit, language)} EGP`}
        </span>
      </div>
      <span className="pts-strip-demo">{isArabic ? 'ديمو' : 'demo'}</span>
      <button type="button" className="pts-strip-cta" onClick={onOpenPoints}>
        {isArabic ? 'نقاطي' : 'My points'}
        {isArabic ? <ChevronLeft size={13} /> : <ChevronRight size={13} />}
      </button>
    </section>
  );
}
