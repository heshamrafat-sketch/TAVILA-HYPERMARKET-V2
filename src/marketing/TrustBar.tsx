import type { ReactNode } from 'react';
import {
  Banknote,
  Headset,
  MessageCircle,
  Package,
  ShoppingBasket,
  Truck
} from 'lucide-react';
import './marketing.css';

type MarketingLanguage = 'ar' | 'en';

interface TrustBarProps {
  language?: MarketingLanguage;
  /** لينك واتساب المتجر جاهز (wa.me). فاضي = مفيش رقم متظبط. */
  whatsappHref?: string;
  /** لينك تليفون خدمة العملاء. فاضي = مفيش رقم متظبط. */
  telHref?: string;
}

/**
 * أربع خانات فوق المنتجات: كل واحدة حقيقة في المتجر دلوقتي.
 * الدفع عند الاستلام هو طريقة الدفع الشغالة، والتوصيل بيتحدد بمنطقة العميل،
 * والسلة واحدة لكل الأقسام. الخانة الرابعة للتواصل، ولو مفيش رقم متظبط
 * بنقول حاجة صحيحة بدالها بدل ما نعرض زرار مش شغال.
 */
export default function TrustBar({
  language = 'ar',
  whatsappHref = '',
  telHref = ''
}: TrustBarProps) {
  const isArabic = language === 'ar';

  const items: Array<{
    key: string;
    icon: ReactNode;
    title: string;
    note: string;
    href?: string;
  }> = [
    {
      key: 'cod',
      icon: <Banknote size={16} />,
      title: isArabic ? 'الدفع عند الاستلام' : 'Cash on delivery',
      note: isArabic ? 'تدفع لما الطلب يوصلك' : 'Pay when it arrives'
    },
    {
      key: 'delivery',
      icon: <Truck size={16} />,
      title: isArabic ? 'توصيل لباب البيت' : 'Doorstep delivery',
      note: isArabic ? 'الرسوم حسب منطقتك' : 'Fee by your area'
    },
    {
      key: 'cart',
      icon: <ShoppingBasket size={16} />,
      title: isArabic ? 'سلة واحدة لكل الأقسام' : 'One cart, all sections',
      note: isArabic ? 'بقالة وملابس وإلكترونيات مع بعض' : 'Groceries, clothes, electronics together'
    }
  ];

  if (whatsappHref) {
    items.push({
      key: 'whatsapp',
      icon: <MessageCircle size={16} />,
      title: isArabic ? 'اسألنا على واتساب' : 'Ask us on WhatsApp',
      note: isArabic ? 'بنرد على استفساراتك' : 'We answer your questions',
      href: whatsappHref
    });
  } else if (telHref) {
    items.push({
      key: 'call',
      icon: <Headset size={16} />,
      title: isArabic ? 'خدمة العملاء' : 'Customer service',
      note: isArabic ? 'اتصل بينا في أي وقت' : 'Call us any time',
      href: telHref
    });
  } else {
    items.push({
      key: 'details',
      icon: <Package size={16} />,
      title: isArabic ? 'تفاصيل كل منتج' : 'Full product details',
      note: isArabic ? 'صورة ووزن وسعر قبل ما تطلب' : 'Photo, size and price first'
    });
  }

  return (
    <section
      className="mk-section mk-trust"
      aria-label={isArabic ? 'مميزات الشراء من تافيلا' : 'Why buy from TAVILA'}
    >
      <ul className="mk-trust-grid">
        {items.map((item) => (
          <li key={item.key} className="mk-trust-item">
            {item.href ? (
              <a
                className="mk-trust-link"
                href={item.href}
                target={item.href.startsWith('http') ? '_blank' : undefined}
                rel={item.href.startsWith('http') ? 'noopener noreferrer' : undefined}
              >
                <span className="mk-trust-icon">{item.icon}</span>
                <span className="mk-trust-text">
                  <strong>{item.title}</strong>
                  <small>{item.note}</small>
                </span>
              </a>
            ) : (
              <div className="mk-trust-link">
                <span className="mk-trust-icon">{item.icon}</span>
                <span className="mk-trust-text">
                  <strong>{item.title}</strong>
                  <small>{item.note}</small>
                </span>
              </div>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
