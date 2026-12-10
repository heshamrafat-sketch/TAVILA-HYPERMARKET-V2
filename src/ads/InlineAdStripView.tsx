import { Megaphone, ChevronLeft, ChevronRight } from 'lucide-react';
import type { InlineAdStrip } from './inlineAds';

type AdLanguage = 'ar' | 'en';

interface InlineAdStripViewProps {
  strip: InlineAdStrip;
  language?: AdLanguage;
  onTap: (strip: InlineAdStrip) => void;
}

/**
 * شريط إعلاني بين صفوف المنتجات: الصورة خلفية، وعليه لافتة «إعلان» صغيرة
 * عشان ما يتقريش كمنتج. الشريط كله قابل للضغط وبيودّي على الوجهة المحددة.
 */
export default function InlineAdStripView({
  strip,
  language = 'ar',
  onTap
}: InlineAdStripViewProps) {
  const isArabic = language === 'ar';
  return (
    <button
      type="button"
      className="tavila-inline-ad"
      data-ad-id={strip.id}
      onClick={() => onTap(strip)}
      aria-label={strip.headline}
      style={{
        gridColumn: '1 / -1',
        backgroundImage: strip.imageUrl ? `url("${strip.imageUrl}")` : undefined
      }}
    >
      <span className="tavila-inline-ad-shade" aria-hidden="true" />
      <span className="tavila-inline-ad-label">
        <Megaphone size={10} />
        {isArabic ? 'إعلان' : 'Ad'}
      </span>
      <span className="tavila-inline-ad-copy">
        <strong>{strip.headline}</strong>
        {strip.subline ? <span>{strip.subline}</span> : null}
      </span>
      <span className="tavila-inline-ad-go" aria-hidden="true">
        {isArabic ? <ChevronLeft size={14} /> : <ChevronRight size={14} />}
      </span>
    </button>
  );
}
