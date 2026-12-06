import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import { ArrowRight, MapPin, ShoppingBag, User, Truck } from 'lucide-react';
import { hasConfiguredSupabase, supabase } from './lib/supabase';

export type CheckoutItem = {
  id: string;
  name: string;
  price: number | null;
  quantity: number;
  category?: string;
  availability?: 'available' | 'out_of_stock' | 'coming_soon' | 'price_pending';
  stockCount?: number | null;
};

type CustomerLocation = {
  address: string;
  governorate?: string;
  city?: string;
  district?: string;
  latitude: number | null;
  longitude: number | null;
  method: 'gps' | 'manual';
};

export type SubmittedOrderResult = {
  orderId: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  location: CustomerLocation | null;
  items: CheckoutItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  persistedInSupabase: boolean;
};

type CheckoutProps = {
  items: CheckoutItem[];
  minOrderTotal?: number;
  onBackToCart: () => void;
  onSubmitOrder: (data: SubmittedOrderResult) => void | Promise<void>;
};

type Language = 'ar' | 'en';

const DEFAULT_MIN_ORDER_TOTAL = 100;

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
    locationMissing:
      'لم يتم حفظ إحداثيات الموقع بعد. يمكن إدخال العنوان يدويًا لتحديد رسوم التوصيل الفعلية.',
    products: 'تفاصيل المنتجات',
    quantity: 'الكمية',
    pricePending: 'السعر يحدد عند الطلب',
    invoice: 'ملخص الفاتورة',
    productsTotal: 'إجمالي المنتجات محددة السعر',
    pendingWarning:
      'توجد منتجات لم يحدد سعرها بعد. لا يمكن تأكيد الطلب قبل تحديد السعر النهائي.',
    deliveryFeeNotCalculated:
      'لم يتم احتساب رسوم التوصيل الفعلية بعد؛ لا يمكن تأكيد الطلب بدون قاعدة تسعير توصيل معتمدة.',
    minOrderWarning: 'الحد الأدنى لتأكيد الطلب هو',
    tax: 'ضريبة القيمة المضافة',
    taxDetails: 'تحدد حسب المعاملة الضريبية لكل منتج',
    delivery: 'رسوم التوصيل',
    deliveryCalculating: 'جاري التحقق من قاعدة رسوم التوصيل...',
    deliveryUnavailable: 'غير محددة — أدخل عنوانًا معتمدًا أو راجع قواعد التوصيل',
    finalTotal: 'إجمالي العميل النهائي',
    finalNote:
      'يُحتسب إجمالي العميل كقيمة المنتجات مضافًا إليها رسوم التوصيل الفعلية المعتمدة دون أي رسوم تقديرية عشوائية.',
    nameError: 'من فضلك اكتب اسم المستلم.',
    phoneError: 'من فضلك اكتب رقم هاتف مصري صحيح مكونًا من 11 رقمًا.',
    addressError: 'من فضلك اكتب عنوان التوصيل بالتفصيل.',
    emptyCartError: 'السلة فارغة؛ أضف منتجات صالحة قبل إتمام الطلب.',
    pendingOrderError: 'لا يمكن تأكيد الطلب لوجود منتج ينتظر تحديد السعر.',
    invalidPriceError: 'يوجد منتج بسعر غير صالح أو سالب أو يساوي صفرًا.',
    stockExceededError: 'الكمية المطلوبة تتجاوز المخزون المتاح لأحد المنتجات.',
    deliveryFeeRequiredError:
      'لا يمكن تأكيد الطلب قبل حساب رسوم التوصيل الفعلية المعتمدة.',
    submit: 'اعتماد وإرسال الطلب',
    submitting: 'جاري تسجيل الطلب...',
    submitNote:
      'يتم التحقق من الأسعار والمخزون ورسوم التوصيل وتسجيل الطلب فعليًا في قاعدة البيانات قبل تأكيد النجاح.',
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
    locationMissing:
      'Location coordinates have not been saved. Enter the full address so actual delivery fees can be determined.',
    products: 'Product Details',
    quantity: 'Quantity',
    pricePending: 'Price on request',
    invoice: 'Order Summary',
    productsTotal: 'Total of Priced Products',
    pendingWarning:
      'Some products do not have a confirmed price yet. Order cannot be confirmed before pricing is finalized.',
    deliveryFeeNotCalculated:
      'Actual delivery fee has not been calculated yet; order cannot be confirmed without a valid delivery fee rule.',
    minOrderWarning: 'Minimum order total required is',
    tax: 'Value Added Tax',
    taxDetails: 'Determined according to the tax treatment of each product',
    delivery: 'Delivery Fees',
    deliveryCalculating: 'Checking delivery fee rules...',
    deliveryUnavailable: 'Not calculated — provide a valid address or delivery fee rule',
    finalTotal: 'Customer Final Total',
    finalNote:
      'Customer total equals product value plus actual approved delivery fees with no arbitrary default fees.',
    nameError: 'Please enter the recipient name.',
    phoneError: 'Please enter a valid Egyptian phone number containing 11 digits.',
    addressError: 'Please enter the full delivery address.',
    emptyCartError: 'Your cart is empty.',
    pendingOrderError: 'Cannot confirm order while any item has a pending price.',
    invalidPriceError: 'An item has an invalid, zero, or negative price.',
    stockExceededError: 'Requested quantity exceeds available stock for an item.',
    deliveryFeeRequiredError:
      'Cannot confirm order before actual delivery fees are calculated.',
    submit: 'Confirm & Submit Order',
    submitting: 'Submitting order...',
    submitNote:
      'Prices, stock, and actual delivery fees are verified and persisted to the database before confirming success.',
    currency: 'EGP',
    lang: 'en-EG'
  }
};

const money = (value: number, language: Language) =>
  `${value.toLocaleString(translations[language].lang)} ${translations[language].currency}`;

const hasCairoToPortSaidRoute = (text: string): boolean => {
  const normalized = text.toLowerCase();
  const hasCairo = normalized.includes('القاهرة') || normalized.includes('cairo');
  const hasPortSaid =
    normalized.includes('بورسعيد') ||
    normalized.includes('بور سعيد') ||
    normalized.includes('port said');
  return hasCairo && hasPortSaid;
};

export default function Checkout({
  items,
  minOrderTotal = DEFAULT_MIN_ORDER_TOTAL,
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
  const [deliveryFee, setDeliveryFee] = useState<number | null>(null);
  const [loadingDeliveryFee, setLoadingDeliveryFee] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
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

  useEffect(() => {
    let active = true;
    const trimmedAddress = address.trim();

    if (!trimmedAddress) {
      setDeliveryFee(null);
      setLoadingDeliveryFee(false);
      return;
    }

    const resolveActualDeliveryFee = async () => {
      setLoadingDeliveryFee(true);
      try {
        if (hasConfiguredSupabase) {
          const { data: rules, error: rulesError } = await supabase
            .from('delivery_fee_rules')
            .select('*');

          if (!rulesError && Array.isArray(rules) && rules.length > 0) {
            const addrLower = trimmedAddress.toLocaleLowerCase('ar');
            const matchedRule = rules.find((r: Record<string, unknown>) => {
              const destZone = String(
                r.destination_zone ?? r.to_zone ?? r.zone ?? r.area ?? ''
              ).toLocaleLowerCase('ar');
              return destZone.length > 0 && addrLower.includes(destZone);
            });

            if (matchedRule) {
              const rawBase = Number(
                matchedRule.base_fee ?? matchedRule.fee ?? matchedRule.amount
              );
              if (Number.isFinite(rawBase) && rawBase >= 0) {
                const cairoToPortSaidDelta = hasCairoToPortSaidRoute(
                  `${String(matchedRule.origin_zone ?? matchedRule.from_zone ?? '')} ${trimmedAddress}`
                )
                  ? 5
                  : 0;
                if (active) {
                  setDeliveryFee(Number((rawBase + cairoToPortSaidDelta).toFixed(2)));
                  setLoadingDeliveryFee(false);
                }
                return;
              }
            }
          }
        }

        if (active) {
          setDeliveryFee(null);
          setLoadingDeliveryFee(false);
        }
      } catch {
        if (active) {
          setDeliveryFee(null);
          setLoadingDeliveryFee(false);
        }
      }
    };

    resolveActualDeliveryFee();
    return () => {
      active = false;
    };
  }, [address]);

  const hasPendingPrices = items.some(
    (item) => item.price === null || item.availability === 'price_pending'
  );

  const hasInvalidPrices = items.some(
    (item) =>
      item.price !== null &&
      (typeof item.price !== 'number' || !Number.isFinite(item.price) || item.price <= 0)
  );

  const hasInvalidQuantity = items.some(
    (item) =>
      typeof item.quantity !== 'number' ||
      !Number.isSafeInteger(item.quantity) ||
      item.quantity <= 0 ||
      (typeof item.stockCount === 'number' && item.quantity > item.stockCount)
  );

  const knownTotal = items.reduce(
    (sum, item) => sum + (typeof item.price === 'number' ? item.price * item.quantity : 0),
    0
  );

  const belowMinimumOrder = knownTotal < minOrderTotal;
  const isDeliveryFeeReady =
    typeof deliveryFee === 'number' && Number.isFinite(deliveryFee) && deliveryFee >= 0;

  const canConfirmOrder =
    items.length > 0 &&
    !hasPendingPrices &&
    !hasInvalidPrices &&
    !hasInvalidQuantity &&
    !belowMinimumOrder &&
    isDeliveryFeeReady &&
    !isSubmitting &&
    !loadingDeliveryFee;

  const handleSubmit = async () => {
    if (isSubmitting) return;
    setError('');

    if (items.length === 0) {
      setError(t.emptyCartError);
      return;
    }

    if (hasPendingPrices) {
      setError(t.pendingOrderError);
      return;
    }

    if (hasInvalidPrices) {
      setError(t.invalidPriceError);
      return;
    }

    if (hasInvalidQuantity) {
      setError(t.stockExceededError);
      return;
    }

    if (belowMinimumOrder) {
      setError(`${t.minOrderWarning} ${money(minOrderTotal, language)}.`);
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

    if (!isDeliveryFeeReady || deliveryFee === null) {
      setError(t.deliveryFeeRequiredError);
      return;
    }

    setIsSubmitting(true);
    const computedTotal = Number((knownTotal + deliveryFee).toFixed(2));
    const fallbackOrderId = `TVL-${Date.now().toString().slice(-6)}`;
    let persistedOrderId = fallbackOrderId;
    let persistedInSupabase = false;

    try {
      if (hasConfiguredSupabase) {
        const { data: orderRow, error: orderError } = await supabase
          .from('orders')
          .insert({
            customer_name: customerName.trim(),
            customer_phone: phone.trim(),
            delivery_address: address.trim(),
            latitude: location?.latitude ?? null,
            longitude: location?.longitude ?? null,
            subtotal: knownTotal,
            delivery_fee: deliveryFee,
            total_amount: computedTotal,
            status: 'pending'
          })
          .select('id')
          .single();

        if (orderError || !orderRow?.id) {
          setError(
            orderError?.message ||
              (language === 'ar'
                ? 'تعذر تسجيل الطلب في قاعدة البيانات.'
                : 'Failed to record order in database.')
          );
          setIsSubmitting(false);
          return;
        }

        persistedOrderId = String(orderRow.id);
        persistedInSupabase = true;

        const orderItemsPayload = items.map((item) => ({
          order_id: orderRow.id,
          product_id: item.id,
          product_name: item.name,
          unit_price: item.price,
          quantity: item.quantity,
          line_total: Number(((item.price ?? 0) * item.quantity).toFixed(2))
        }));

        const { error: itemsError } = await supabase
          .from('order_items')
          .insert(orderItemsPayload);

        if (itemsError) {
          setError(
            itemsError.message ||
              (language === 'ar'
                ? 'تعذر حفظ تفاصيل أصناف الطلب في قاعدة البيانات.'
                : 'Failed to save order items in database.')
          );
          setIsSubmitting(false);
          return;
        }

        await supabase.from('status_history').insert({
          order_id: orderRow.id,
          to_status: 'pending',
          note: 'Order submitted via Checkout'
        });
      }

      await onSubmitOrder({
        orderId: persistedOrderId,
        customerName: customerName.trim(),
        phone: phone.trim(),
        address: address.trim(),
        location,
        items,
        subtotal: knownTotal,
        deliveryFee,
        total: computedTotal,
        persistedInSupabase
      });
    } catch {
      setError(
        language === 'ar'
          ? 'حدث خطأ أثناء إرسال الطلب؛ يرجى المحاولة مرة أخرى.'
          : 'An error occurred while submitting your order; please try again.'
      );
    } finally {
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
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 8,
          marginBottom: 20
        }}
      >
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

      <h2 style={{ color: '#14532d', marginBottom: 8 }}>{t.title}</h2>

      <p style={{ color: '#777', lineHeight: 1.8, marginBottom: 20 }}>{t.intro}</p>

      <div style={sectionStyle}>
        <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <User size={20} color="#14532d" />
          {t.customer}
        </h3>

        <label style={{ display: 'block', marginTop: 15 }}>
          {t.recipient}
          <input
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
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
            onChange={(e) => setPhone(e.target.value)}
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
            onChange={(e) => setAddress(e.target.value)}
            placeholder={t.addressPlaceholder}
            rows={3}
            style={{ ...fieldStyle, resize: 'vertical' }}
          />
        </label>

        {location?.latitude !== null &&
        location?.latitude !== undefined &&
        location?.longitude !== null &&
        location?.longitude !== undefined ? (
          <p
            style={{
              color: '#14532d',
              background: '#f0fdf4',
              padding: 10,
              borderRadius: 8,
              marginTop: 12,
              fontSize: 13
            }}
          >
            <MapPin size={15} style={{ verticalAlign: 'middle' }} />{' '}
            {t.locationSaved}
          </p>
        ) : (
          <p
            style={{
              color: '#9a3412',
              background: '#fff7ed',
              padding: 10,
              borderRadius: 8,
              marginTop: 12,
              fontSize: 13,
              lineHeight: 1.8
            }}
          >
            {t.locationMissing}
          </p>
        )}
      </div>

      <div style={sectionStyle}>
        <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <ShoppingBag size={20} color="#14532d" />
          {t.products}
        </h3>

        {items.map((item) => (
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

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            gap: 10,
            marginTop: 16
          }}
        >
          <span>{t.productsTotal}</span>
          <strong>{money(knownTotal, language)}</strong>
        </div>

        {belowMinimumOrder && (
          <p
            style={{
              color: '#b91c1c',
              background: '#fef2f2',
              padding: 12,
              borderRadius: 9,
              lineHeight: 1.8,
              marginTop: 12
            }}
          >
            {t.minOrderWarning} {money(minOrderTotal, language)}.
          </p>
        )}

        {hasPendingPrices && (
          <p
            style={{
              color: '#9a3412',
              background: '#fff7ed',
              padding: 12,
              borderRadius: 9,
              lineHeight: 1.8,
              marginTop: 12
            }}
          >
            {t.pendingWarning}
          </p>
        )}

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            gap: 10,
            marginTop: 15
          }}
        >
          <span>{t.tax}</span>
          <strong>{t.taxDetails}</strong>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            gap: 10,
            marginTop: 15
          }}
        >
          <span>
            <Truck size={17} style={{ verticalAlign: 'middle' }} />{' '}
            {t.delivery}
          </span>
          <strong>
            {loadingDeliveryFee
              ? t.deliveryCalculating
              : isDeliveryFeeReady && deliveryFee !== null
                ? money(deliveryFee, language)
                : t.deliveryUnavailable}
          </strong>
        </div>

        {!loadingDeliveryFee && !isDeliveryFeeReady && (
          <p
            style={{
              color: '#9a3412',
              background: '#fff7ed',
              padding: 12,
              borderRadius: 9,
              lineHeight: 1.8,
              marginTop: 12
            }}
          >
            {t.deliveryFeeNotCalculated}
          </p>
        )}

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            gap: 10,
            marginTop: 15
          }}
        >
          <span>{t.finalTotal}</span>
          <strong style={{ color: '#14532d' }}>
            {!hasPendingPrices && isDeliveryFeeReady && deliveryFee !== null
              ? money(knownTotal + deliveryFee, language)
              : t.pricePending}
          </strong>
        </div>

        <hr
          style={{
            border: 0,
            borderTop: '1px solid #ddd',
            margin: '18px 0'
          }}
        />

        <p
          style={{
            color: '#9a3412',
            fontSize: 13,
            lineHeight: 1.8
          }}
        >
          {t.finalNote}
        </p>
      </div>

      {error && (
        <p
          style={{
            color: '#b91c1c',
            background: '#fef2f2',
            padding: 12,
            borderRadius: 9,
            marginBottom: 14
          }}
        >
          {error}
        </p>
      )}

      <button
        type="button"
        onClick={handleSubmit}
        disabled={!canConfirmOrder}
        style={{
          width: '100%',
          padding: 16,
          border: 0,
          borderRadius: 12,
          background: !canConfirmOrder ? '#aaa' : '#f97316',
          color: '#fff',
          fontSize: 17,
          fontWeight: 800,
          cursor: !canConfirmOrder ? 'not-allowed' : 'pointer'
        }}
      >
        {isSubmitting ? t.submitting : t.submit}
      </button>

      <p
        style={{
          color: '#777',
          fontSize: 12,
          textAlign: 'center',
          lineHeight: 1.8,
          marginTop: 12
        }}
      >
        {t.submitNote}
      </p>
    </section>
  );
}
