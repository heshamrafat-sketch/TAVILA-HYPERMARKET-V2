import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { ArrowRight, MapPin, ShoppingBag, User, Truck, CheckCircle2 } from 'lucide-react';

export type CheckoutItem = {
  id: string;
  name: string;
  price: number | null;
  quantity: number;
  maxQuantity?: number | null;
  pricePending?: boolean;
  isFoodOrBeverage?: boolean;
  availability?: 'available' | 'out_of_stock' | 'coming_soon' | 'price_pending';
  merchantId?: string | null;
  merchantName?: string | null;
};

export type CustomerLocation = {
  address: string;
  latitude: number | null;
  longitude: number | null;
  method: 'gps' | 'manual';
  area?: string;
  governorate?: string;
};

export type CheckoutOrderResult = {
  orderNumber?: string;
  orderId?: string;
};

type CheckoutProps = {
  items: CheckoutItem[];
  deliveryFee?: number | null;
  minOrderAmount?: number | null;
  onBackToCart: () => void;
  onSubmitOrder: (data: {
    customerName: string;
    phone: string;
    address: string;
    location: CustomerLocation | null;
    items: CheckoutItem[];
    productsSubtotal: number;
    deliveryFee: number;
    grandTotal: number;
  }) => Promise<CheckoutOrderResult | void> | CheckoutOrderResult | void;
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
    locationMissing: 'لم يتم حفظ إحداثيات الموقع بعد. يمكن إدخال العنوان يدويًا.',
    products: 'تفاصيل المنتجات',
    quantity: 'الكمية',
    pricePending: 'السعر يحدد عند الطلب',
    invoice: 'ملخص الفاتورة',
    productsTotal: 'إجمالي المنتجات',
    pendingWarning: 'توجد منتجات لم يحدد سعرها بعد («السعر يحدد عند الطلب»). لا يمكن إتمام الطلب أو احتساب إجمالي نهائي قبل تحديد السعر النهائي.',
    invalidPriceError: 'يوجد منتج بسعر غير صالح أو سالب أو غير رقمي ولا يمكن إتمام الطلب.',
    stockError: 'الكمية المطلوبة لأحد المنتجات تتجاوز الكمية المتاحة حاليًا.',
    minOrderError: 'إجمالي المنتجات أقل من الحد الأدنى المسموح به للطلب.',
    deliveryMissingError: 'لا يمكن تأكيد الطلب قبل احتساب رسوم التوصيل الفعلية المعتمدة.',
    emptyCartError: 'السلة فارغة. أضف منتجات صالحة للمتابعة.',
    tax: 'ضريبة القيمة المضافة',
    taxDetails: 'تحدد حسب المعاملة الضريبية لكل منتج',
    delivery: 'رسوم التوصيل',
    deliveryPending: 'تحدد وتُحسب حسب منطقة التوصيل قبل التأكيد',
    grandTotalLabel: 'الإجمالي النهائي للعميل',
    finalNote: 'يُحسب الإجمالي النهائي كقيمة المنتجات مضافًا إليها رسوم التوصيل المعتمدة دون رسوم افتراضية عشوائية.',
    nameError: 'من فضلك اكتب اسم المستلم.',
    phoneError: 'من فضلك اكتب رقم هاتف مصري صحيح مكونًا من 11 رقمًا.',
    addressError: 'من فضلك اكتب عنوان التوصيل بالتفصيل.',
    submit: 'اعتماد وإرسال الطلب',
    submitting: 'جاري تسجيل الطلب...',
    submitError: 'تعذر تأكيد تسجيل الطلب. يرجى المحاولة مرة أخرى.',
    successTitle: 'تم تسجيل الطلب بنجاح',
    orderNumberLabel: 'رقم الطلب',
    currency: 'جنيه',
    lang: 'ar-EG'
  },
  en: {
    back: 'Back to Cart',
    home: 'Home',
    title: 'Review Order & Confirm Details',
    intro: 'Review your products and enter delivery details before confirming your order.',
    customer: 'Customer Information',
    recipient: 'Recipient Name',
    fullName: 'Full name',
    phone: 'Phone Number',
    addressTitle: 'Delivery Address',
    detailedAddress: 'Full Address',
    addressPlaceholder: 'City, district, street, building number and landmark',
    locationSaved: 'Delivery location coordinates have been saved.',
    locationMissing: 'Location coordinates have not been saved. You can enter the address manually.',
    products: 'Product Details',
    quantity: 'Quantity',
    pricePending: 'Price to be confirmed upon order',
    invoice: 'Order Summary',
    productsTotal: 'Products Subtotal',
    pendingWarning: 'Some products have a pending price ("Price to be confirmed upon order"). Final total and order confirmation are blocked until prices are finalized.',
    invalidPriceError: 'One or more items have an invalid, negative, or non-numeric price.',
    stockError: 'Requested quantity for one or more items exceeds available stock.',
    minOrderError: 'Products subtotal is below the minimum order amount.',
    deliveryMissingError: 'Order cannot be confirmed before actual delivery fees are calculated.',
    emptyCartError: 'Your cart is empty.',
    tax: 'Value Added Tax',
    taxDetails: 'Determined according to each product tax rule',
    delivery: 'Delivery Fees',
    deliveryPending: 'Calculated based on delivery zone before confirmation',
    grandTotalLabel: 'Customer Final Total',
    finalNote: 'Customer total equals products value plus approved delivery fees with no arbitrary default fees.',
    nameError: 'Please enter the recipient name.',
    phoneError: 'Please enter a valid 11-digit Egyptian phone number.',
    addressError: 'Please enter the full delivery address.',
    submit: 'Confirm & Submit Order',
    submitting: 'Submitting order...',
    submitError: 'Failed to confirm order registration. Please try again.',
    successTitle: 'Order Confirmed',
    orderNumberLabel: 'Order Number',
    currency: 'EGP',
    lang: 'en-EG'
  }
};

const money = (value: number, language: Language) =>
  `${value.toLocaleString(translations[language].lang)} ${translations[language].currency}`;

const isItemPricePending = (item: CheckoutItem): boolean =>
  Boolean(item.pricePending) || item.availability === 'price_pending' || item.price === null;

const hasValidFinitePrice = (item: CheckoutItem): boolean => {
  if (isItemPricePending(item)) return false;
  return typeof item.price === 'number' && Number.isFinite(item.price) && item.price > 0;
};

export default function Checkout({
  items,
  deliveryFee = null,
  minOrderAmount = null,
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
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedOrderRef, setConfirmedOrderRef] = useState<string | null>(null);
  const submitLockRef = useRef(false);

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
        if (parsed.address) {
          setAddress(prev => prev || parsed.address);
        }
      }
    } catch {
      setLocation(null);
    }
  }, []);

  const hasPendingPrices = items.some(isItemPricePending);
  const hasInvalidPrices = items.some(
    item => !isItemPricePending(item) && !hasValidFinitePrice(item)
  );
  const hasStockExceeded = items.some(item => {
    if (
      typeof item.maxQuantity === 'number' &&
      Number.isFinite(item.maxQuantity)
    ) {
      return item.quantity > item.maxQuantity || item.maxQuantity <= 0;
    }
    return false;
  });

  const hasValidDeliveryFee =
    typeof deliveryFee === 'number' && Number.isFinite(deliveryFee) && deliveryFee >= 0;

  const canCalculateFinalTotal =
    items.length > 0 && !hasPendingPrices && !hasInvalidPrices && hasValidDeliveryFee;

  const productsSubtotal =
    hasPendingPrices || hasInvalidPrices
      ? 0
      : items.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0);

  const belowMinOrder =
    typeof minOrderAmount === 'number' &&
    Number.isFinite(minOrderAmount) &&
    minOrderAmount > 0 &&
    !hasPendingPrices &&
    !hasInvalidPrices &&
    productsSubtotal < minOrderAmount;

  const grandTotal = canCalculateFinalTotal
    ? productsSubtotal + Number(deliveryFee)
    : null;

  const isSubmitBlocked =
    isSubmitting ||
    items.length === 0 ||
    hasPendingPrices ||
    hasInvalidPrices ||
    hasStockExceeded ||
    belowMinOrder ||
    !hasValidDeliveryFee;

  const handleSubmit = async () => {
    setError('');

    if (submitLockRef.current || isSubmitting) {
      return;
    }

    if (items.length === 0) {
      setError(t.emptyCartError);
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

    if (hasPendingPrices) {
      setError(t.pendingWarning);
      return;
    }

    if (hasInvalidPrices) {
      setError(t.invalidPriceError);
      return;
    }

    if (hasStockExceeded) {
      setError(t.stockError);
      return;
    }

    if (belowMinOrder) {
      setError(t.minOrderError);
      return;
    }

    if (!hasValidDeliveryFee || grandTotal === null) {
      setError(t.deliveryMissingError);
      return;
    }

    submitLockRef.current = true;
    setIsSubmitting(true);

    try {
      const result = await onSubmitOrder({
        customerName: customerName.trim(),
        phone: phone.trim(),
        address: address.trim(),
        location,
        items,
        productsSubtotal,
        deliveryFee: Number(deliveryFee),
        grandTotal
      });

      const resolvedOrderRef =
        (result && typeof result === 'object' && (result.orderNumber || result.orderId)) ||
        null;

      if (!resolvedOrderRef) {
        setError(t.submitError);
        return;
      }

      setConfirmedOrderRef(String(resolvedOrderRef));
    } catch (err) {
      const message =
        err instanceof Error && err.message ? err.message : t.submitError;
      setError(message);
    } finally {
      submitLockRef.current = false;
      setIsSubmitting(false);
    }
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
          disabled={isSubmitting}
          style={{
            flex: '1 1 140px',
            padding: 12,
            border: '1px solid #14532d',
            borderRadius: 10,
            color: '#14532d',
            background: '#fff',
            fontWeight: 700,
            cursor: isSubmitting ? 'not-allowed' : 'pointer'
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

      {confirmedOrderRef && (
        <div
          role="status"
          style={{
            background: '#f0fdf4',
            border: '1px solid #86efac',
            color: '#14532d',
            borderRadius: 14,
            padding: 16,
            marginBottom: 18
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800 }}>
            <CheckCircle2 size={20} color="#15803d" />
            <span>{t.successTitle}</span>
          </div>
          <p style={{ marginTop: 8, fontSize: 15 }}>
            {t.orderNumberLabel}: <strong>{confirmedOrderRef}</strong>
          </p>
        </div>
      )}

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
            disabled={isSubmitting}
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
            disabled={isSubmitting}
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
            disabled={isSubmitting}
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

        {items.map(item => {
          const pending = isItemPricePending(item);
          const validPrice = hasValidFinitePrice(item);

          return (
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
              </div>

              <strong style={{ color: pending ? '#ea580c' : '#14532d', whiteSpace: 'nowrap' }}>
                {pending
                  ? t.pricePending
                  : validPrice
                    ? money(Number(item.price) * item.quantity, language)
                    : t.invalidPriceError}
              </strong>
            </div>
          );
        })}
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
          <strong>
            {hasPendingPrices || hasInvalidPrices
              ? t.pricePending
              : money(productsSubtotal, language)}
          </strong>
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

        {hasInvalidPrices && (
          <p style={{
            color: '#b91c1c',
            background: '#fef2f2',
            padding: 12,
            borderRadius: 9,
            lineHeight: 1.8,
            marginTop: 12
          }}>
            {t.invalidPriceError}
          </p>
        )}

        {hasStockExceeded && (
          <p style={{
            color: '#b91c1c',
            background: '#fef2f2',
            padding: 12,
            borderRadius: 9,
            lineHeight: 1.8,
            marginTop: 12
          }}>
            {t.stockError}
          </p>
        )}

        {belowMinOrder && (
          <p style={{
            color: '#b91c1c',
            background: '#fef2f2',
            padding: 12,
            borderRadius: 9,
            lineHeight: 1.8,
            marginTop: 12
          }}>
            {t.minOrderError} ({money(Number(minOrderAmount), language)})
          </p>
        )}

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
          <strong>
            {hasValidDeliveryFee
              ? money(Number(deliveryFee), language)
              : t.deliveryPending}
          </strong>
        </div>

        {grandTotal !== null && (
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            gap: 10,
            marginTop: 16,
            paddingTop: 12,
            borderTop: '1px solid #eee',
            fontSize: 17,
            color: '#14532d'
          }}>
            <strong>{t.grandTotalLabel}</strong>
            <strong>{money(grandTotal, language)}</strong>
          </div>
        )}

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
        disabled={isSubmitBlocked}
        style={{
          width: '100%',
          padding: 16,
          border: 0,
          borderRadius: 12,
          background: isSubmitBlocked ? '#aaa' : '#f97316',
          color: '#fff',
          fontSize: 17,
          fontWeight: 800,
          cursor: isSubmitBlocked ? 'not-allowed' : 'pointer'
        }}
      >
        {isSubmitting ? t.submitting : t.submit}
      </button>
    </section>
  );
}
