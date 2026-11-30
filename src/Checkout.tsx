
import { useEffect, useState } from 'react';
import { ArrowRight, MapPin, ShoppingBag, User, Phone, Truck } from 'lucide-react';

export type CheckoutItem = {
  id: string;
  name: string;
  price: number | null;
  quantity: number;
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
    phone: string;
    address: string;
    location: CustomerLocation | null;
    items: CheckoutItem[];
  }) => void;
};

const money = (value: number) =>
  `${value.toLocaleString('ar-EG')} جنيه`;

export default function Checkout({
  items,
  onBackToCart,
  onSubmitOrder
}: CheckoutProps) {
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [location, setLocation] = useState<CustomerLocation | null>(null);
  const [error, setError] = useState('');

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
  const hasPendingPrices = pendingItems.length > 0;

  const handleSubmit = () => {
    setError('');

    if (!customerName.trim()) {
      setError('من فضلك اكتب اسم المستلم.');
      return;
    }

    if (!/^01[0125][0-9]{8}$/.test(phone.trim())) {
      setError('من فضلك اكتب رقم هاتف مصري صحيح مكونًا من 11 رقمًا.');
      return;
    }

    if (!address.trim()) {
      setError('من فضلك اكتب عنوان التوصيل بالتفصيل.');
      return;
    }

    onSubmitOrder({
      customerName: customerName.trim(),
      phone: phone.trim(),
      address: address.trim(),
      location,
      items
    });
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
      
<div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 20 }}>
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
    <ArrowRight size={17} style={{ verticalAlign: 'middle' }} /> العودة إلى السلة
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
    القائمة الرئيسية
  </button>
</div>

        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: '10px 16px',
          border: '1px solid #14532d',
          borderRadius: 10,
          color: '#14532d',
          background: '#fff',
          fontWeight: 700,
          cursor: 'pointer',
          marginBottom: 20
        }}
      >
        <ArrowRight size={18} />
        العودة إلى السلة
      </button>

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
            onChange={e => setCustomerName(e.target.value)}
            placeholder="الاسم بالكامل"
            autoComplete="name"
            style={fieldStyle}
          />
        </label>

        <label style={{ display: 'block', marginTop: 14 }}>
          رقم الهاتف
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
          عنوان التوصيل
        </h3>

        <label style={{ display: 'block', marginTop: 15 }}>
          العنوان بالتفصيل
          <textarea
            value={address}
            onChange={e => setAddress(e.target.value)}
            placeholder="المدينة والحي والشارع ورقم العقار والعلامة المميزة"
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
            <MapPin size={15} style={{ verticalAlign: 'middle' }} />
            تم حفظ إحداثيات موقع التوصيل.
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
            لم يتم حفظ إحداثيات الموقع بعد. يمكن إدخال العنوان يدويًا،
            وسيتم استكمال ربط الخريطة في مرحلة التكامل.
          </p>
        )}
      </div>

      <div style={sectionStyle}>
        <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <ShoppingBag size={20} color="#14532d" />
          تفاصيل المنتجات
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
                الكمية: {item.quantity.toLocaleString('ar-EG')}
              </p>
            </div>

            <strong style={{ color: '#14532d', whiteSpace: 'nowrap' }}>
              {item.price === null
                ? 'السعر يحدد عند الطلب'
                : money(item.price * item.quantity)}
            </strong>
          </div>
        ))}
      </div>

      <div style={sectionStyle}>
        <h3>ملخص الفاتورة</h3>

        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          marginTop: 16
        }}>
          <span>إجمالي المنتجات محددة السعر</span>
          <strong>{money(knownTotal)}</strong>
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
            توجد منتجات لم يحدد سعرها بعد. لن يمكن اعتماد إجمالي نهائي
            قبل تأكيد أسعارها.
          </p>
        )}

        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          marginTop: 15
        }}>
          <span>ضريبة القيمة المضافة</span>
          <strong>تحدد حسب المعاملة الضريبية لكل منتج</strong>
        </div>

        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          marginTop: 15
        }}>
          <span>
            <Truck size={17} style={{ verticalAlign: 'middle' }} /> رسوم التوصيل
          </span>
          <strong>تحدد حسب عنوان التوصيل</strong>
        </div>

        <hr style={{ border: 0, borderTop: '1px solid #ddd', margin: '18px 0' }} />

        <p style={{
          color: '#9a3412',
          fontSize: 13,
          lineHeight: 1.8
        }}>
          الإجمالي النهائي سيظهر بعد تحديد الأسعار والضريبة ورسوم التوصيل.
          لا يتم احتساب ضريبة أو رسوم تقديرية بشكل عشوائي.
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
        disabled={items.length === 0 || hasPendingPrices}
        style={{
          width: '100%',
          padding: 16,
          border: 0,
          borderRadius: 12,
          background: items.length === 0 || hasPendingPrices
            ? '#aaa'
            : '#f97316',
          color: '#fff',
          fontSize: 17,
          fontWeight: 800,
          cursor: items.length === 0 || hasPendingPrices
            ? 'not-allowed'
            : 'pointer'
        }}
      >
        اعتماد وإرسال الطلب
      </button>

      <p style={{
        color: '#777',
        fontSize: 12,
        textAlign: 'center',
        lineHeight: 1.8,
        marginTop: 12
      }}>
        زر الاعتماد جاهز للربط بمرحلة تسجيل الطلب في قاعدة البيانات.
        الطلب الفعلي لن يُرسل قبل تنفيذ هذا الربط.
      </p>
    </section>
  );
}

