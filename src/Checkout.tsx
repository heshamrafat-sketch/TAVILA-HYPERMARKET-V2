// src/Checkout.tsx
import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  MapPin,
  ShoppingBag,
  User,
  Truck,
  AlertTriangle,
  CheckCircle2
} from 'lucide-react';

export type CheckoutItem = {
  id: string;
  name: string;
  price: number | null;
  quantity: number;
  maxQuantity?: number;
};

export type CustomerLocation = {
  address: string;
  latitude: number | null;
  longitude: number | null;
  method: 'gps' | 'manual';
};

export type CheckoutSubmissionData = {
  customerName: string;
  phone: string;
  address: string;
  location: CustomerLocation | null;
  items: CheckoutItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
};

export type CheckoutOrderResult = {
  ok: boolean;
  orderId?: string;
  message?: string;
};

type CheckoutProps = {
  items: CheckoutItem[];
  minOrderTotal?: number;
  deliveryFee?: number | null;
  onBackToCart: () => void;
  onSubmitOrder: (
    data: CheckoutSubmissionData
  ) => Promise<CheckoutOrderResult | void> | CheckoutOrderResult | void;
};

const money = (value: number) =>
  `${value.toLocaleString('ar-EG')} جنيه`;

const isValidPositivePrice = (price: number | null): price is number =>
  typeof price === 'number' && Number.isFinite(price) && price > 0;

const isValidPositiveQuantity = (qty: number): boolean =>
  typeof qty === 'number' && Number.isSafeInteger(qty) && qty > 0;

export default function Checkout({
  items,
  minOrderTotal = 100,
  deliveryFee = null,
  onBackToCart,
  onSubmitOrder
}: CheckoutProps) {
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [location, setLocation] = useState<CustomerLocation | null>(null);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedOrderId, setConfirmedOrderId] = useState<string | null>(null);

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

  const hasInvalidItem = useMemo(() => {
    if (!Array.isArray(items) || items.length === 0) return true;
    return items.some((item) => {
      if (!isValidPositiveQuantity(item.quantity)) return true;
      if (
        typeof item.maxQuantity === 'number' &&
        Number.isFinite(item.maxQuantity) &&
        item.quantity > item.maxQuantity
      ) {
        return true;
      }
      return false;
    });
  }, [items]);

  const pendingItems = useMemo(
    () => items.filter((item) => !isValidPositivePrice(item.price)),
    [items]
  );

  const hasPendingOrInvalidPrices = pendingItems.length > 0;

  const subtotal = useMemo(() => {
    if (hasPendingOrInvalidPrices) return null;
    return items.reduce((sum, item) => {
      const unitPrice = item.price as number;
      return sum + unitPrice * item.quantity;
    }, 0);
  }, [items, hasPendingOrInvalidPrices]);

  const hasValidDeliveryFee =
    typeof deliveryFee === 'number' &&
    Number.isFinite(deliveryFee) &&
    deliveryFee >= 0;

  const isBelowMinimumOrder =
    subtotal === null ? true : subtotal < minOrderTotal;

  const finalTotal =
    subtotal !== null && hasValidDeliveryFee
      ? subtotal + deliveryFee
      : null;

  const canSubmitOrder =
    !isSubmitting &&
    items.length > 0 &&
    !hasInvalidItem &&
    !hasPendingOrInvalidPrices &&
    !isBelowMinimumOrder &&
    hasValidDeliveryFee &&
    finalTotal !== null;

  const handleSubmit = async () => {
    if (isSubmitting) return;
    setError('');
    setConfirmedOrderId(null);

    if (items.length === 0) {
      setError('سلة التسوق فارغة. أضف منتجات صالحة قبل إتمام الطلب.');
      return;
    }

    if (hasInvalidItem) {
      setError(
        'توجد كميات غير صالحة أو تتجاوز المخزون المتاح. يرجى مراجعة السلة.'
      );
      return;
    }

    if (hasPendingOrInvalidPrices) {
      setError(
        'لا يمكن تأكيد الطلب لوجود منتجات بسعر معلق أو غير محدد نهائيًا.'
      );
      return;
    }

    if (subtotal === null || subtotal < minOrderTotal) {
      setError(
        `الحد الأدنى لقيمة المنتجات لتأكيد الطلب هو ${money(minOrderTotal)}.`
      );
      return;
    }

    if (!hasValidDeliveryFee || finalTotal === null) {
      setError(
        'لا يمكن تأكيد الطلب قبل احتساب رسوم التوصيل الفعلية المعتمدة.'
      );
      return;
    }

    const cleanName = customerName.trim();
    const cleanPhone = phone.trim();
    const cleanAddress = address.trim();

    if (!cleanName) {
      setError('من فضلك اكتب اسم المستلم.');
      return;
    }

    if (!/^01[0125][0-9]{8}$/.test(cleanPhone)) {
      setError(
        'من فضلك اكتب رقم هاتف مصري صحيح مكونًا من 11 رقمًا.'
      );
      return;
    }

    if (!cleanAddress) {
      setError('من فضلك اكتب عنوان التوصيل بالتفصيل.');
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await onSubmitOrder({
        customerName: cleanName,
        phone: cleanPhone,
        address: cleanAddress,
        location,
        items,
        subtotal,
        deliveryFee,
        total: finalTotal
      });

      if (result && result.ok === false) {
        setError(
          result.message ||
            'تعذر تأكيد تسجيل الطلب. يرجى المحاولة مرة أخرى.'
        );
        return;
      }

      if (result && result.orderId) {
        setConfirmedOrderId(result.orderId);
      }
    } catch {
      setError(
        'حدث خطأ أثناء إرسال الطلب. لم يتم تأكيد الطلب قبل نجاح الحفظ.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const fieldStyle: React.CSSProperties = {
    width: '100%',
    padding: 13,
    border: '1px solid #ddd',
    borderRadius: 10,
    fontSize: 15,
    boxSizing: 'border-box',
    marginTop: 7
  };

  const sectionStyle: React.CSSProperties = {
    background: '#fff',
    border: '1px solid #eee',
    borderRadius: 15,
    padding: 18,
    marginBottom: 16
  };

  return (
    <section
      id="checkout"
      dir="rtl"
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
          <ArrowRight size={17} style={{ verticalAlign: 'middle' }} /> العودة
          إلى السلة
        </button>
        <button
          type="button"
          disabled={isSubmitting}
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
            cursor: isSubmitting ? 'not-allowed' : 'pointer'
          }}
        >
          القائمة الرئيسية
        </button>
      </div>

      <h2 style={{ color: '#14532d', marginBottom: 8 }}>
        مراجعة الطلب وتأكيد البيانات
      </h2>

      <p style={{ color: '#777', lineHeight: 1.8, marginBottom: 20 }}>
        راجع المنتجات وأدخل بيانات الاستلام قبل اعتماد الطلب.
      </p>

      <div style={sectionStyle}>
        <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <User size={20} color="#14532d" />
          بيانات العميل
        </h3>

        <label style={{ display: 'block', marginTop: 15 }}>
          اسم المستلم
          <input
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="الاسم بالكامل"
            autoComplete="name"
            disabled={isSubmitting}
            style={fieldStyle}
          />
        </label>

        <label style={{ display: 'block', marginTop: 14 }}>
          رقم الهاتف
          <input
            type="tel"
            inputMode="numeric"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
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
          عنوان التوصيل
        </h3>

        <label style={{ display: 'block', marginTop: 15 }}>
          العنوان بالتفصيل
          <textarea
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="المدينة والحي والشارع ورقم العقار والعلامة المميزة"
            rows={3}
            disabled={isSubmitting}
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
            <MapPin size={15} style={{ verticalAlign: 'middle' }} /> تم حفظ
            إحداثيات موقع التوصيل.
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
            لم يتم حفظ إحداثيات الموقع بعد. يمكن إدخال العنوان يدويًا، وسيتم
            استكمال ربط الخريطة في مرحلة التكامل.
          </p>
        )}
      </div>

      <div style={sectionStyle}>
        <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <ShoppingBag size={20} color="#14532d" />
          تفاصيل المنتجات
        </h3>

        {items.length === 0 ? (
          <p style={{ color: '#777', marginTop: 14 }}>
            لا توجد منتجات في السلة حاليًا.
          </p>
        ) : (
          items.map((item) => {
            const validPrice = isValidPositivePrice(item.price);
            const exceedsStock =
              typeof item.maxQuantity === 'number' &&
              Number.isFinite(item.maxQuantity) &&
              item.quantity > item.maxQuantity;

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
                    الكمية: {item.quantity.toLocaleString('ar-EG')}
                    {exceedsStock && typeof item.maxQuantity === 'number'
                      ? ` (يتجاوز المتاح: ${item.maxQuantity.toLocaleString('ar-EG')})`
                      : ''}
                  </p>
                </div>

                <strong style={{ color: '#14532d', whiteSpace: 'nowrap' }}>
                  {!validPrice
                    ? 'السعر يحدد عند الطلب'
                    : money((item.price as number) * item.quantity)}
                </strong>
              </div>
            );
          })
        )}
      </div>

      <div style={sectionStyle}>
        <h3>ملخص الفاتورة</h3>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            marginTop: 16
          }}
        >
          <span>قيمة المنتجات</span>
          <strong>
            {subtotal === null ? 'غير محدد (سعر معلق)' : money(subtotal)}
          </strong>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            marginTop: 12,
            fontSize: 13,
            color: '#555'
          }}
        >
          <span>الحد الأدنى للطلب</span>
          <strong>{money(minOrderTotal)}</strong>
        </div>

        {hasPendingOrInvalidPrices && (
          <p
            style={{
              color: '#9a3412',
              background: '#fff7ed',
              padding: 12,
              borderRadius: 9,
              lineHeight: 1.8,
              marginTop: 12,
              display: 'flex',
              alignItems: 'center',
              gap: 8
            }}
          >
            <AlertTriangle size={18} style={{ flexShrink: 0 }} />
            <span>
              توجد منتجات لم يحدد سعرها نهائيًا بعد. يُمنع تأكيد الطلب أو
              احتساب إجمالي نهائي بوجود سعر معلق.
            </span>
          </p>
        )}

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            marginTop: 15
          }}
        >
          <span>
            <Truck size={17} style={{ verticalAlign: 'middle' }} /> رسوم
            التوصيل
          </span>
          <strong>
            {hasValidDeliveryFee
              ? money(deliveryFee as number)
              : 'بانتظار احتساب الرسوم الفعلية المعتمدة'}
          </strong>
        </div>

        <hr
          style={{ border: 0, borderTop: '1px solid #ddd', margin: '18px 0' }}
        />

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: 17,
            fontWeight: 800,
            color: '#14532d'
          }}
        >
          <span>الإجمالي النهائي</span>
          <strong>
            {finalTotal !== null
              ? money(finalTotal)
              : 'غير متاح قبل تحديد الأسعار ورسوم التوصيل المعتمدة'}
          </strong>
        </div>
      </div>

      {confirmedOrderId && (
        <p
          style={{
            color: '#14532d',
            background: '#f0fdf4',
            padding: 12,
            borderRadius: 9,
            marginBottom: 14,
            display: 'flex',
            alignItems: 'center',
            gap: 8
          }}
        >
          <CheckCircle2 size={18} style={{ flexShrink: 0 }} />
          <span>تم تسجيل الطلب بنجاح. رقم الطلب: {confirmedOrderId}</span>
        </p>
      )}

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
        disabled={!canSubmitOrder}
        style={{
          width: '100%',
          padding: 16,
          border: 0,
          borderRadius: 12,
          background: !canSubmitOrder ? '#aaa' : '#f97316',
          color: '#fff',
          fontSize: 17,
          fontWeight: 800,
          cursor: !canSubmitOrder ? 'not-allowed' : 'pointer'
        }}
      >
        {isSubmitting ? 'جاري إرسال الطلب...' : 'اعتماد وإرسال الطلب'}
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
        لن يتم تأكيد الطلب أو عرض نجاحه إلا بعد التحقق من البيانات والأسعار
        ورسوم التوصيل وتأكيد تسجيل الطلب.
      </p>
    </section>
  );
}
