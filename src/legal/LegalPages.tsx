import type { ReactNode } from 'react';

export type LegalSlug = 'about' | 'returns' | 'terms' | 'contact';

export const LEGAL_LINKS: { slug: LegalSlug; ar: string; en: string }[] = [
  { slug: 'about', ar: 'من نحن', en: 'About' },
  { slug: 'returns', ar: 'سياسة الاسترجاع', en: 'Returns' },
  { slug: 'terms', ar: 'الشروط والأحكام', en: 'Terms' },
  { slug: 'contact', ar: 'تواصل معنا', en: 'Contact' }
];

type Props = {
  slug: LegalSlug;
  isArabic: boolean;
  onBack: () => void;
  onOpen: (slug: LegalSlug) => void;
  supportPhone: string;
  whatsappHref: string;
};

const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <section style={{ display: 'grid', gap: 6, marginBottom: 16 }}>
    <h3 style={{ margin: 0, fontSize: 14, fontWeight: 900, color: '#14532d' }}>{title}</h3>
    <div style={{ fontSize: 12.5, lineHeight: 1.95, color: '#3f3a34' }}>{children}</div>
  </section>
);

const Pending = ({ children }: { children: ReactNode }) => (
  <span
    style={{
      display: 'inline-block',
      padding: '1px 8px',
      borderRadius: 999,
      background: '#fff0e5',
      border: '1px solid #fdba74',
      color: '#9a3412',
      fontWeight: 800,
      fontSize: 11.5
    }}
  >
    {children}
  </span>
);

/**
 * صفحات المتجر الأساسية: من نحن، الاسترجاع، الشروط، تواصل معنا.
 * المحتوى مكتوب بلغة المتجر الحقيقية وبورسعيد، ومفيش وعد بحاجة المتجر ما بيعملهاش.
 * أي رقم أو مدة محتاجة قرار من صاحب المتجر (زي مدة الاسترجاع) متعلّمة «محتاجة
 * قرار» بدل ما نخترعها.
 */
export default function LegalPage({
  slug,
  isArabic,
  onBack,
  onOpen,
  supportPhone,
  whatsappHref
}: Props) {
  const title = LEGAL_LINKS.find((link) => link.slug === slug);
  const heading = isArabic ? title?.ar : title?.en;

  return (
    <div
      style={{
        maxWidth: 720,
        margin: '0 auto',
        padding: '14px 14px 40px',
        display: 'grid',
        gap: 12
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <button
          type="button"
          onClick={onBack}
          style={{
            border: '1px solid #f1e5dc',
            background: '#fff',
            borderRadius: 999,
            padding: '6px 12px',
            fontSize: 12,
            fontWeight: 800,
            color: '#14532d',
            cursor: 'pointer'
          }}
        >
          {isArabic ? 'رجوع' : 'Back'}
        </button>
        <h1 style={{ margin: 0, fontSize: 19, fontWeight: 900, color: '#14532d' }}>
          {heading}
        </h1>
      </div>

      {slug === 'about' && (
        <>
          <Section title={isArabic ? 'تافيلا إيه؟' : 'What TAVILA is'}>
            {isArabic ? (
              <p style={{ margin: 0 }}>
                تافيلا متجر أونلاين بيشتغل في بورسعيد. بنوصّل طلبات البيت — بقالة
                وخضار وفاكهة ولحوم وأسماك ومنظفات وحاجات الأطفال — لحد باب البيت،
                والدفع عند الاستلام. اللي بيعمل الطلب بيشوف السعر النهائي قبل ما
                يدفع، ومفيش رسوم مخفية بتتضاف بعد كده.
              </p>
            ) : (
              <p style={{ margin: 0 }}>
                TAVILA is an online store that delivers in Port Said. Groceries,
                produce, meat, fish, household and kids' supplies, to your door,
                paid cash on delivery.
              </p>
            )}
          </Section>
          <Section title={isArabic ? 'بنشتغل إزاي' : 'How we work'}>
            {isArabic ? (
              <p style={{ margin: 0 }}>
                بنشتري من تجار بورسعيد المعروفين، وبنعرض المنتجات بأسعارها. لما
                تطلب، بنجهّز الطلب من المخزن وبنبعته مع مندوب، وبتدفع له وقت
                الاستلام. لو حاجة مش متوفرة بنبلغك قبل ما الطلب يخرج.
              </p>
            ) : (
              <p style={{ margin: 0 }}>
                We source from known Port Said merchants, and we tell you if
                something is out of stock before the order goes out.
              </p>
            )}
          </Section>
          <Section title={isArabic ? 'المنطقة اللي بنوصّل فيها' : 'Where we deliver'}>
            {isArabic ? (
              <p style={{ margin: 0 }}>
                بورسعيد دلوقتي. باقي المحافظات لسه مش مفتوحة، ولما تتفتح هتلاقي
                الاختيار ظاهر وقت الطلب.
              </p>
            ) : (
              <p style={{ margin: 0 }}>Port Said today. Other governorates are not open yet.</p>
            )}
          </Section>
        </>
      )}

      {slug === 'returns' && (
        <>
          <Section title={isArabic ? 'لو حاجة وصلتك غلط' : 'If something arrives wrong'}>
            {isArabic ? (
              <p style={{ margin: 0 }}>
                لو الطلب وصل ناقص، أو صنف مش اللي طلبته، أو حاجة تالفة، كلّمنا على
                نفس رقم الطلب وبنستبدلها أو بنرجّع فلوسها. بلّغنا وقت الاستلام
                أحسن، لأن الطازة (لحوم وأسماك وخضار) ما ينفعش ترجع بعد ما تسيب
                المندوب.
              </p>
            ) : (
              <p style={{ margin: 0 }}>
                If an order arrives short, wrong or damaged, call us with the order
                number and we replace it or refund it.
              </p>
            )}
          </Section>
          <Section title={isArabic ? 'مدة الاسترجاع' : 'Return window'}>
            {isArabic ? (
              <p style={{ margin: 0 }}>
                مدة الاسترجاع للأصناف المعلّبة (بقالة، منظفات، معلبات):{' '}
                <Pending>محتاجة قرار من الإدارة</Pending> — الرقم ده مش محسوم
                لسه، ومش هنكتب رقم من دماغنا. الطازة بتتستلم وتتراجع قدام المندوب
                على الباب.
              </p>
            ) : (
              <p style={{ margin: 0 }}>
                Packaged-goods return window: <Pending>pending decision</Pending>.
              </p>
            )}
          </Section>
          <Section title={isArabic ? 'الفلوس بترجع إزاي' : 'How refunds work'}>
            {isArabic ? (
              <p style={{ margin: 0 }}>
                بما إن الدفع عند الاستلام، الفلوس بترجع كاش مع المندوب في نفس
                الزيارة، أو بخصمها من طلبك اللي بعده لو تحب.
              </p>
            ) : (
              <p style={{ margin: 0 }}>Cash back with the courier, or deducted from your next order.</p>
            )}
          </Section>
        </>
      )}

      {slug === 'terms' && (
        <>
          <Section title={isArabic ? 'الطلب والتأكيد' : 'Ordering'}>
            {isArabic ? (
              <p style={{ margin: 0 }}>
                الطلب بيتأكد لما يوصلك تأكيد من تافيلا. لو صنف خلص قبل ما نجهّز،
                بنبلّغك وبنشيله من الحساب، والسعر النهائي اللي بتدفعه هو اللي
                بيظهرلك قبل الاستلام.
              </p>
            ) : (
              <p style={{ margin: 0 }}>
                An order is confirmed when you receive confirmation from TAVILA.
              </p>
            )}
          </Section>
          <Section title={isArabic ? 'الأسعار' : 'Prices'}>
            {isArabic ? (
              <p style={{ margin: 0 }}>
                الأسعار بالجنيه المصري وبتشمل ضريبة القيمة المضافة اللي على المنتج.
                سعر التوصيل بيتحدد حسب المنطقة وبيبان قبل تأكيد الطلب.
              </p>
            ) : (
              <p style={{ margin: 0 }}>Prices in EGP, delivery fee shown before you confirm.</p>
            )}
          </Section>
          <Section title={isArabic ? 'الاستخدام المناسب' : 'Fair use'}>
            {isArabic ? (
              <p style={{ margin: 0 }}>
                لو طلب اتأكد ومحدش استلمه أكتر من مرة، ممكن نوقف الطلبات بالدفع
                عند الاستلام على الرقم ده ونتفق على طريقة تانية.
              </p>
            ) : (
              <p style={{ margin: 0 }}>
                Repeated confirmed orders that are not received may end cash-on-delivery
                for that number.
              </p>
            )}
          </Section>
          <Section title={isArabic ? 'بياناتك' : 'Your data'}>
            {isArabic ? (
              <p style={{ margin: 0 }}>
                بنستخدم اسمك ورقمك وعنوانك عشان نوصّل الطلب ونتواصل معاك بخصوصه
                بس. مش بنبيع بياناتك لحد.
              </p>
            ) : (
              <p style={{ margin: 0 }}>Your details are used to deliver and discuss your order only.</p>
            )}
          </Section>
        </>
      )}

      {slug === 'contact' && (
        <>
          <Section title={isArabic ? 'كلّمنا' : 'Talk to us'}>
            {isArabic ? (
              <p style={{ margin: 0 }}>
                فريق تافيلا موجود من الصبح لحد آخر اليوم. لو عندك سؤال عن طلب،
                اكتب رقم الطلب معاك عشان نلاقيه بسرعة.
              </p>
            ) : (
              <p style={{ margin: 0 }}>Message us with your order number and we will find it fast.</p>
            )}
          </Section>
          <div style={{ display: 'grid', gap: 8 }}>
            {supportPhone ? (
              <a
                href={`tel:${supportPhone}`}
                style={{
                  display: 'block',
                  padding: '12px 14px',
                  borderRadius: 14,
                  border: '1px solid #f1e5dc',
                  background: '#fff',
                  color: '#14532d',
                  fontWeight: 900,
                  textDecoration: 'none',
                  direction: 'ltr',
                  textAlign: 'center'
                }}
              >
                {supportPhone}
              </a>
            ) : null}
            {whatsappHref ? (
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: 'block',
                  padding: '12px 14px',
                  borderRadius: 14,
                  background: '#14532d',
                  color: '#fff',
                  fontWeight: 900,
                  textDecoration: 'none',
                  textAlign: 'center'
                }}
              >
                {isArabic ? 'واتساب تافيلا' : 'TAVILA WhatsApp'}
              </a>
            ) : null}
          </div>
        </>
      )}

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 6 }}>
        {LEGAL_LINKS.filter((link) => link.slug !== slug).map((link) => (
          <button
            key={link.slug}
            type="button"
            onClick={() => onOpen(link.slug)}
            style={{
              border: '1px solid #f1e5dc',
              background: '#fffaf6',
              borderRadius: 999,
              padding: '6px 12px',
              fontSize: 11.5,
              fontWeight: 800,
              color: '#7a5b3a',
              cursor: 'pointer'
            }}
          >
            {isArabic ? link.ar : link.en}
          </button>
        ))}
      </div>
    </div>
  );
}
