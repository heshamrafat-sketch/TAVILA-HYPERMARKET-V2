import { useEffect, useState } from 'react';
import { ChevronLeft, X } from 'lucide-react';
import { formatDigits } from '../lib/digits';
import { readMarketingSettings } from './marketingSettings';
import {
  captureAttribution,
  dismissAnnouncement,
  isAnnouncementDismissed
} from './marketingState';
import './marketing.css';

type MarketingLanguage = 'ar' | 'en';

interface AnnouncementBarProps {
  language?: MarketingLanguage;
  /** اسم عرض شغال فعلاً، جاي من محرك العروض. فاضي = مفيش عرض. */
  activeOfferLabel?: string | null;
  /** عدد المنتجات في السلة، بيتحسب من السلة نفسها. */
  cartItemCount?: number;
  onOpenOffers?: () => void;
  onOpenCart?: () => void;
}

/**
 * الشريط العلوي: أعلن حاجة حقيقية بس، بالترتيب:
 * عرض شغال فعلاً ← سلة فيها حاجة ← نص صاحب المتجر ← حقائق المتجر الافتراضية.
 * بيتقفل بزر واحد ويفضل مقفول لباقي اليوم.
 */
export default function AnnouncementBar({
  language = 'ar',
  activeOfferLabel = '',
  cartItemCount = 0,
  onOpenOffers,
  onOpenCart
}: AnnouncementBarProps) {
  const isArabic = language === 'ar';
  const [settings] = useState(() => readMarketingSettings());
  const [hidden, setHidden] = useState(
    () => !settings.announcementEnabled || isAnnouncementDismissed()
  );

  // مصدر الزيارة (حملة، لينك من بوست) بيتحفظ أول ما المتجر يفتح.
  useEffect(() => {
    captureAttribution();
  }, []);

  if (hidden) return null;

  const offer = (activeOfferLabel || '').trim();
  const customText = settings.announcementText.trim();

  let text: string;
  let actionLabel = '';
  let onAction: (() => void) | undefined;

  if (offer) {
    text = isArabic ? `عرض شغال دلوقتي: ${offer}` : `Live offer: ${offer}`;
    actionLabel = isArabic ? 'شوف العرض' : 'See offer';
    onAction = onOpenOffers;
  } else if (cartItemCount > 0) {
    text = isArabic
      ? `سلتك فيها ${formatDigits(cartItemCount, language)} — كمّل طلبك`
      : `${cartItemCount} in your cart - finish your order`;
    actionLabel = isArabic ? 'السلة' : 'Cart';
    onAction = onOpenCart;
  } else if (customText) {
    text = customText;
  } else {
    text = isArabic
      ? 'الدفع عند الاستلام · التوصيل لحد باب البيت'
      : 'Cash on delivery · Delivery to your door';
  }

  const hasAction = Boolean(onAction && actionLabel);

  return (
    <div
      className="mk-bar"
      role="region"
      aria-label={isArabic ? 'شريط المتجر' : 'Store bar'}
    >
      {hasAction ? (
        <button type="button" className="mk-bar-main" onClick={onAction}>
          <span className="mk-bar-text">{text}</span>
          <span className="mk-bar-cta">
            {actionLabel} <ChevronLeft size={11} />
          </span>
        </button>
      ) : (
        <span className="mk-bar-main mk-bar-static">
          <span className="mk-bar-text">{text}</span>
        </span>
      )}

      <button
        type="button"
        className="mk-bar-close"
        onClick={() => {
          dismissAnnouncement();
          setHidden(true);
        }}
        aria-label={isArabic ? 'إغلاق الشريط' : 'Close bar'}
        title={isArabic ? 'إغلاق الشريط' : 'Close bar'}
      >
        <X size={13} />
      </button>
    </div>
  );
}
