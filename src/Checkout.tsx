import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import { ArrowRight, MapPin, ShoppingBag, User, Truck } from 'lucide-react';

export type CheckoutItem = {
  id: string;
  name: string;
  price: number | null;
  quantity: number;
  priceStatus?: 'confirmed' | 'estimated' | 'on_request';
};

type CustomerLocation = {
  address: string;
  latitude: number | null;
  longitude: number | null;
  method: 'gps' | 'manual';
};

type CheckoutProps = {
  items: CheckoutItem[];
  onBackToCart: () => void;
  onSubmitOrder: (data: {
    customerName: string;
    customerPhone: string;
    customerAddress: string;
    phone: string;
    address: string;
    location: CustomerLocation | null;
    items: CheckoutItem[];
  }) => void;
};

type Language = 'ar' | 'en';

const translations = {
  ar: {
    back: 'العودة إلى السلة',
    home: 'القائمة الرئيسية',
    title: 'مراجعة الطلب وتأكيد البيانات',
    intro: 'راجع المنتجات وأدخل بيانات الاستلام قبل اعتماد الطلب.',
    customer: 'بيانات العميل',
    recipient: 'اسم المستلم',
    fullName: 'الاسم بالكامل',
    phone: 'رقم الهاتف',
    addressTitle: 'عنوان التوصيل',
    detailedAddress: 'العنوان بالتفصيل',
    addressPlaceholder: 'المدينة والحي والشارع ورقم العقار والعلامة المميزة',
    locationSaved: 'تم حفظ إحداثيات موقع التوصيل.',
    locationMissing: 'لم يتم حفظ إحداثيات الموقع بعد. يمكن إدخال العنوان يدويًا، وسيتم استكمال ربط الخريطة في مرحلة التكامل.',
    products: 'تفاصيل المنتجات',
    quantity: 'الكمية',
    pricePending: 'السعر يحدد عند الطلب',
    estimatedPrice: 'قريبًا تحديد الأسعار — سعر تقديري تجريبي',
    invoice: 'ملخص الفاتورة',
    productsTotal: 'إجمالي المنتجات بالأسعار المعروضة',
    pendingWarning: 'توجد منتجات لم يحدد سعرها بعد. السعر النهائي لهذه المنتجات سيحدد عند الطلب.',
    estimatedWarning: 'تتضمن السلة أسعارًا تقديرية غير نهائية لأغراض التجربة فقط، ولا تمثل سعر بيع معتمدًا.',
    demoWarning: 'تنبيه: جميع الأسعار التقديرية أو غير المحددة تجريبية وغير نهائية. إكمال هذه الخطوة لا ينفذ دفعًا أو تحويلًا ماليًا.',
    tax: 'ضريبة القيمة المضافة',
    taxDetails: 'تحدد حسب المعاملة الضريبية لكل منتج',
    delivery: 'رسوم التوصيل',
    deliveryDetails: 'تحدد حسب عنوان التوصيل',
    finalNote: 'الإجمالي النهائي سيظهر بعد تأكيد الأسعار والضريبة ورسوم التوصيل. لا يتم احتساب ضريبة أو رسوم تقديرية بشكل عشوائي.',
    nameError: 'من فضلك اكتب اسم المستلم.',
    phoneError: 'من فضلك اكتب رقم هاتف مصري صحيح مكونًا من 11 رقمًا.',
    addressError: 'من فضلك اكتب عنوان التوصيل بالتفصيل.',
    submit: 'متابعة تجربة الطلب',
    submitNote: 'هذه متابعة تجريبية محلية للطلب وليست عملية دفع أو تحويل أموال، ولا تعني اعتماد الأسعار المعروضة للبيع الفعلي.',
    currency: 'جنيه',
    lang: 'ar-EG'
  },
  en: {
    back: 'Back to Cart',
    home: 'Home',
    title: 'Review Order & Confirm Details',
    intro: 'Review your products and enter delivery details before continuing.',
    customer: 'Customer Information',
    recipient: 'Recipient Name',
    fullName: 'Full name',
    phone: 'Phone Number',
    addressTitle: 'Delivery Address',
    detailedAddress: 'Full Address',
    addressPlaceholder: 'City, district, street, building number and landmark',
    locationSaved: 'Delivery location coordinates have been saved.',
    locationMissing: 'Location coordinates have not been saved. You can enter the address manually; map integration will be completed in a later stage.',
    products: 'Product Details',
    quantity: 'Quantity',
    pricePending: 'Price to be confirmed',
    estimatedPrice: 'Pricing confirmation coming soon — estimated demo price',
    invoice: 'Order Summary',
    productsTotal: 'Products total at displayed prices',
    pendingWarning: 'Some products do not have a specified price yet. Their final price will be determined upon request.',
    estimatedWarning: 'The cart contains estimated, non-final prices for testing only. They are not approved selling prices.',
    demoWarning: 'Notice: Estimated or unspecified prices are for testing only and are not final. Continuing does not make a payment or money transfer.',
    tax: 'Value Added Tax',
    taxDetails: 'Determined according to the tax treatment of each product',
    delivery: 'Delivery Fees',
    deliveryDetails: 'Determined according to the delivery address',
    finalNote: 'The final total will appear after prices, taxes and delivery fees are confirmed. No estimated taxes or fees are added arbitrarily.',
    nameError: 'Please enter the recipient name.',
    phoneError: 'Please enter a valid Egyptian phone number containing 11 digits.',
    addressError: 'Please enter the full delivery address.',
    submit: 'Continue Demo Order',
    submitNote: 'This is a local demo order flow, not a payment or money transfer, and does not approve the displayed prices for actual sale.',
    currency: 'EGP',
    lang: 'en-EG'
  }
};

const money = (value: number, language: Language) =>
  `${value.toLocaleString(translations[language].lang)} ${translations[language].currency}`;

export default function Checkout({
  items,
  onBackToCart,
  onSubmitOrder
}: CheckoutProps) {
  const [language, setLanguage] = useState<Language>(() =>
    document.documentElement.lang === 'en' ? 'en' : 'ar'
  );

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [location, setLocation] = useState<CustomerLocation | null>(null);
  const [error, setError] = useState('');

  const t = translations[language];

  useEffect(() => {
    const updateLanguage = () => {
      setLanguage(document.documentElement.lang === 'en' ? 'en' : 'ar');
    };

    updateLanguage();

    const observer = new MutationObserver(updateLanguage);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['lang']
    });

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('tavila-customer-location');

      if (saved) {
        const parsed = JSON.parse(saved) as CustomerLocation;
        setLocation(parsed);
        setAddress(parsed.address || '');
      }
    } catch {
      setLocation(null);
    }
  }, []);

  const knownTotal = items.reduce(
    (sum, item) => sum + (item.price ?? 0) * item.quantity,
    0
  );

  const pendingItems = items.filter(item => item.price === null);
  const estimatedItems = items.filter(
    item => item.price !== null && item.priceStatus === 'estimated'
  );
  const hasPendingPrices = pendingItems.length > 0;
  const hasEstimatedPrices = estimatedItems.length > 0;

  const handleSubmit = () => {
    setError('');

    if (items.length === 0) {
      setError(language === 'ar' ? 'السلة فارغة.' : 'Your cart is empty.');
      return;
    }

    if (!customerName.trim()) {
      setError(t.nameError);
      return;
    }

    if (!/^01[0125][0-9]{8}$/.test(phone.trim())) {
      setError(t.phoneError);
      return;
    }

    if (!address.trim()) {
      setError(t.addressError);
      return;
    }

    onSubmitOrder({
      customerName: customerName.trim(),
      customerPhone: phone.trim(),
      customerAddress: address.trim(),
      phone: phone.trim(),
      address: address.trim(),
      location,
      items
    });
  };

  const fieldStyle: CSSProperties = {
    width: '100%',
    padding: 13,
    border: '1px solid #ddd',
    borderRadius: 10,
    fontSize: 15,
    boxSizing: 'border-box',
    marginTop: 7
  };

  const sectionStyle: CSSProperties = {
    background: '#fff',
    border: '1px solid #eee',
    borderRadius: 15,
    padding: 18,
    marginBottom: 16
  };

  const isRTL = language === 'ar';

  return (
    <section
      id="checkout"
      dir={isRTL ? 'rtl' : 'ltr'}
      lang={language}
      style={{
        margin: '30px auto',
        padding: 16,
        maxWidth: 850,
        color: '#292929'
      }}
    >
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: 8,
        marginBottom: 20
      }}>
        <button
          type="button"
          onClick={onBackToCart}
          style={{
            flex: '1 1 140px',
            padding: 12,
            border: '1px solid #14532d',
            borderRadius: 10,
            color: '#14532d',
            background: '#fff',
            fontWeight: 700,
            cursor: 'pointer'
          }}
        >
          <ArrowRight
            size={17}
            style={{
              verticalAlign: 'middle',
              transform: isRTL ? 'none' : 'rotate(180deg)'
            }}
          />{' '}
          {t.back}
        </button>

        <button
          type="button"
          onClick={() => {
            window.history.pushState({}, '', '/');
            window.dispatchEvent(new PopStateEvent('popstate'));
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          style={{
            flex: '1 1 140px',
            padding: 12,
            border: '1px solid #f97316',
            borderRadius: 10,
            color: '#ea580c',
            background: '#fff7ed',
            fontWeight: 700,
            cursor: 'pointer'
          }}
        >
          {t.home}
        </button>
      </div>

      <h2 style={{ color: '#14532d', marginBottom: 8 }}>
        {t.title}
      </h2>

      <p style={{ color: '#777', lineHeight: 1.8, marginBottom: 20 }}>
        {t.intro}
      </p>

      <div style={sectionStyle}>
        <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <User size={20} color="#14532d" />
          {t.customer}
        </h3>

        <label style={{ display: 'block', marginTop: 15 }}>
          {t.recipient}
          <input
            value={customerName}
            onChange={e => setCustomerName(e.target.value)}
            placeholder={t.fullName}
            autoComplete="name"
            style={fieldStyle}
          />
        </label>

        <label style={{ display: 'block', marginTop: 14 }}>
          {t.phone}
          <input
            type="tel"
            inputMode="numeric"
            value={phone}
            onChange={e => setPhone(e.target.value)}
            placeholder="01xxxxxxxxx"
            autoComplete="tel"
            style={fieldStyle}
          />
        </label>
      </div>

      <div style={sectionStyle}>
        <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <MapPin size={20} color="#14532d" />
          {t.addressTitle}
        </h3>

        <label style={{ display: 'block', marginTop: 15 }}>
          {t.detailedAddress}
          <textarea
            value={address}
            onChange={e => setAddress(e.target.value)}
            placeholder={t.addressPlaceholder}
            rows={3}
            style={{ ...fieldStyle, resize: 'vertical' }}
          />
        </label>

        {location?.latitude !== null &&
        location?.latitude !== undefined &&
        location?.longitude !== null &&
        location?.longitude !== undefined ? (
          <p style={{
            color: '#14532d',
            background: '#f0fdf4',
            padding: 10,
            borderRadius: 8,
            marginTop: 12,
            fontSize: 13
          }}>
            <MapPin size={15} style={{ verticalAlign: 'middle' }} />{' '}
            {t.locationSaved}
          </p>
        ) : (
          <p style={{
            color: '#9a3412',
            background: '#fff7ed',
            padding: 10,
            borderRadius: 8,
            marginTop: 12,
            fontSize: 13,
            lineHeight: 1.8
          }}>
            {t.locationMissing}
          </p>
        )}
      </div>

      <div style={sectionStyle}>
        <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <ShoppingBag size={20} color="#14532d" />
          {t.products}
        </h3>

        {items.map(item => (
          <div
            key={item.id}
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              gap: 12,
              padding: '13px 0',
              borderBottom: '1px solid #eee'
            }}
          >
            <div>
              <strong>{item.name}</strong>
              <p style={{ color: '#777', fontSize: 13, marginTop: 5 }}>
                {t.quantity}: {item.quantity.toLocaleString(t.lang)}
              </p>
              {item.priceStatus === 'estimated' && (
                <p style={{
                  color: '#9a3412',
                  fontSize: 12,
                  lineHeight: 1.6,
                  marginTop: 5
                }}>
                  {t.estimatedPrice}
                </p>
              )}
            </div>

            <strong style={{ color: '#14532d', whiteSpace: 'nowrap' }}>
              {item.price === null
                ? t.pricePending
                : money(item.price * item.quantity, language)}
            </strong>
          </div>
        ))}
      </div>

      <div style={sectionStyle}>
        <h3>{t.invoice}</h3>

        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          gap: 10,
          marginTop: 16
        }}>
          <span>{t.productsTotal}</span>
          <strong>{money(knownTotal, language)}</strong>
        </div>

        {hasPendingPrices && (
          <p style={{
            color: '#9a3412',
            background: '#fff7ed',
            padding: 12,
            borderRadius: 9,
            lineHeight: 1.8,
            marginTop: 12
          }}>
            {t.pendingWarning}
          </p>
        )}

        {hasEstimatedPrices && (
          <p style={{
            color: '#9a3412',
            background: '#fff7ed',
            padding: 12,
            borderRadius: 9,
            lineHeight: 1.8,
            marginTop: 12
          }}>
            {t.estimatedWarning}
          </p>
        )}

        <p style={{
          color: '#9a3412',
          background: '#fff7ed',
          padding: 12,
          borderRadius: 9,
          lineHeight: 1.8,
          marginTop: 12
        }}>
          {t.demoWarning}
        </p>

        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          gap: 10,
          marginTop: 15
        }}>
          <span>{t.tax}</span>
          <strong>{t.taxDetails}</strong>
        </div>

        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          gap: 10,
          marginTop: 15
        }}>
          <span>
            <Truck size={17} style={{ verticalAlign: 'middle' }} />{' '}
            {t.delivery}
          </span>
          <strong>{t.deliveryDetails}</strong>
        </div>

        <hr style={{
          border: 0,
          borderTop: '1px solid #ddd',
          margin: '18px 0'
        }} />

        <p style={{
          color: '#9a3412',
          fontSize: 13,
          lineHeight: 1.8
        }}>
          {t.finalNote}
        </p>
      </div>

      {error && (
        <p style={{
          color: '#b91c1c',
          background: '#fef2f2',
          padding: 12,
          borderRadius: 9,
          marginBottom: 14
        }}>
          {error}
        </p>
      )}

      <button
        type="button"
        onClick={handleSubmit}
        disabled={items.length === 0}
        style={{
          width: '100%',
          padding: 16,
          border: 0,
          borderRadius: 12,
          background: items.length === 0 ? '#aaa' : '#f97316',
          color: '#fff',
          fontSize: 17,
          fontWeight: 800,
          cursor: items.length === 0 ? 'not-allowed' : 'pointer'
        }}
      >
        {t.submit}
      </button>

      <p style={{
        color: '#777',
        fontSize: 12,
        textAlign: 'center',
        lineHeight: 1.8,
        marginTop: 12
      }}>
        {t.submitNote}
      </p>
    </section>
  );
}
