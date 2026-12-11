import { useState } from 'react';
import { Check, Copy, Share2 } from 'lucide-react';
import { readMarketingSettings } from './marketingSettings';
import './marketing.css';

type MarketingLanguage = 'ar' | 'en';

interface ShareRowProps {
  language?: MarketingLanguage;
  /** لينك المتجر اللي بيتبعت (أصل الموقع). */
  url: string;
}

/**
 * دعوة للمشاركة: زرار واتساب بيفتح واتساب بنص جاهز + لينك المتجر،
 * وزرار نسخ. مفيش مكافأة معلنة هنا لأن مفيش نظام مكافآت حقيقي مربوط بالدعوة.
 */
export default function ShareRow({ language = 'ar', url }: ShareRowProps) {
  const isArabic = language === 'ar';
  const [copied, setCopied] = useState(false);
  const settings = readMarketingSettings();
  const target = (url || '').trim();
  if (!target) return null;

  const message = settings.shareMessage;
  const whatsappShare = `https://wa.me/?text=${encodeURIComponent(`${message} ${target}`)}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(target);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="mk-section mk-share" aria-label={isArabic ? 'شارك تافيلا' : 'Share TAVILA'}>
      <div className="mk-share-copy">
        <strong>{isArabic ? 'عرفت حد محتاج تافيلا؟' : 'Know someone who needs TAVILA?'}</strong>
        <span>
          {isArabic
            ? 'ابعتله لينك المتجر على واتساب، وخليه يطلب من عندك.'
            : 'Send them the store link on WhatsApp.'}
        </span>
      </div>

      <div className="mk-share-actions">
        <a
          className="mk-share-btn mk-share-wa"
          href={whatsappShare}
          target="_blank"
          rel="noopener noreferrer"
        >
          <Share2 size={14} />
          {isArabic ? 'شارك على واتساب' : 'Share on WhatsApp'}
        </a>
        <button type="button" className="mk-share-btn mk-share-copy-btn" onClick={copy}>
          {copied ? <Check size={14} /> : <Copy size={14} />}
          {copied
            ? isArabic
              ? 'اتنسخ'
              : 'Copied'
            : isArabic
              ? 'انسخ اللينك'
              : 'Copy link'}
        </button>
      </div>
    </section>
  );
}
