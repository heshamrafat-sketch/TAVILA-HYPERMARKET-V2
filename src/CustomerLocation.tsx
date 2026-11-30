
import { useEffect, useState } from 'react';
import { MapPin, Navigation, X } from 'lucide-react';

type SavedCustomerLocation = {
  address: string;
  latitude: number | null;
  longitude: number | null;
  method: 'gps' | 'manual';
};

const STORAGE_KEY = 'tavila-customer-location';

export default function CustomerLocation() {
  const [savedLocation, setSavedLocation] =
    useState<SavedCustomerLocation | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [address, setAddress] = useState('');
  const [isLocating, setIsLocating] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);

      if (stored) {
        const parsed = JSON.parse(stored) as SavedCustomerLocation;

        if (parsed && typeof parsed.address === 'string') {
          setSavedLocation(parsed);
          setAddress(parsed.address);
        }
      }
    } catch {
      // تجاهل البيانات غير الصالحة
    }
  }, []);

  const saveLocation = (location: SavedCustomerLocation) => {
    setSavedLocation(location);
    setAddress(location.address);
    setMessage('');

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(location));
    } catch {
      setMessage('تم تحديد الموقع لهذه الجلسة، لكن تعذر حفظه على الجهاز.');
    }

    setIsOpen(false);
  };

  const locateMe = () => {
    setMessage('');

    if (!('geolocation' in navigator)) {
      setMessage('المتصفح لا يدعم تحديد الموقع. اكتب عنوانك يدويًا.');
      return;
    }

    setIsLocating(true);

    navigator.geolocation.getCurrentPosition(
      position => {
        const { latitude, longitude } = position.coords;

        saveLocation({
          address: 'موقعي الحالي',
          latitude,
          longitude,
          method: 'gps'
        });

        setIsLocating(false);
      },
      error => {
        setIsLocating(false);

        if (error.code === error.PERMISSION_DENIED) {
          setMessage('لم يتم السماح بالوصول للموقع. يمكنك كتابة العنوان يدويًا.');
        } else if (error.code === error.TIMEOUT) {
          setMessage('استغرق تحديد الموقع وقتًا طويلًا. حاول مرة أخرى أو اكتب العنوان.');
        } else {
          setMessage('تعذر تحديد الموقع حاليًا. حاول مرة أخرى أو اكتب العنوان.');
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 60000
      }
    );
  };

  const saveManualAddress = (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    const trimmed = address.trim();

    if (!trimmed) {
      setMessage('اكتب عنوان التوصيل أولًا.');
      return;
    }

    saveLocation({
      address: trimmed,
      latitude: null,
      longitude: null,
      method: 'manual'
    });
  };

  return (
    <>
      <button
        type="button"
        className="location"
        onClick={() => {
          setMessage('');
          setIsOpen(true);
        }}
        aria-label="تحديد عنوان التوصيل"
        style={{
          border: 0,
          background: 'transparent',
          padding: '8px 4px',
          cursor: 'pointer',
          textAlign: 'right',
          maxWidth: 260
        }}
      >
        <MapPin size={18} />

        <span style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <strong style={{ fontSize: 12, fontWeight: 700 }}>
            عنوان التوصيل
          </strong>

          <span style={{ fontSize: 12, color: 'var(--muted)' }}>
            {savedLocation?.address || 'حدد موقعك أو اكتب عنوانك'}
          </span>
        </span>
      </button>

      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="اختيار عنوان التوصيل"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1000,
            background: '#0008',
            display: 'grid',
            placeItems: 'center',
            padding: 16
          }}
        >
          <section
            style={{
              width: 'min(100%, 420px)',
              background: 'var(--white)',
              color: 'var(--text)',
              borderRadius: 18,
              padding: 20,
              boxShadow: '0 16px 50px #0003'
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12
              }}
            >
              <h2 style={{ margin: 0, fontSize: 19 }}>
                حدد عنوان التوصيل
              </h2>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="إغلاق"
                style={{
                  border: 0,
                  background: 'transparent',
                  cursor: 'pointer',
                  padding: 6
                }}
              >
                <X size={20} />
              </button>
            </div>

            <p
              style={{
                fontSize: 13,
                lineHeight: 1.8,
                color: 'var(--muted)',
                margin: '10px 0 16px'
              }}
            >
              استخدم موقعك الحالي أو اكتب عنوانك يدويًا.
              لن يتم طلب موقعك إلا بعد الضغط على الزر والسماح من المتصفح.
            </p>

            <button
              type="button"
              onClick={locateMe}
              disabled={isLocating}
              style={{
                width: '100%',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                gap: 8,
                padding: '12px 14px',
                border: 0,
                borderRadius: 12,
                background: 'var(--orange)',
                color: '#fff',
                fontWeight: 700,
                cursor: isLocating ? 'wait' : 'pointer',
                opacity: isLocating ? 0.7 : 1
              }}
            >
              <Navigation size={18} />
              {isLocating ? 'جارٍ تحديد الموقع...' : 'استخدم موقعي الحالي'}
            </button>

            <div
              style={{
                textAlign: 'center',
                fontSize: 12,
                color: 'var(--muted)',
                margin: '14px 0'
              }}
            >
              أو اكتب عنوانك
            </div>

            <form
              onSubmit={saveManualAddress}
              style={{ display: 'grid', gap: 10 }}
            >
              <input
                value={address}
                onChange={event => setAddress(event.target.value)}
                placeholder="المنطقة، الشارع، رقم العقار..."
                aria-label="عنوان التوصيل يدويًا"
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  border: '1px solid #ddd',
                  borderRadius: 10,
                  padding: 12,
                  font: 'inherit'
                }}
              />

              <button
                type="submit"
                style={{
                  width: '100%',
                  border: '1px solid var(--green)',
                  borderRadius: 12,
                  background: 'var(--green)',
                  color: '#fff',
                  padding: 12,
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                حفظ العنوان
              </button>
            </form>

            {message && (
              <p
                role="status"
                style={{
                  color: 'var(--orange-dark)',
                  fontSize: 13,
                  lineHeight: 1.7,
                  margin: '12px 0 0'
                }}
              >
                {message}
              </p>
            )}

            {savedLocation && (
              <p
                style={{
                  fontSize: 11,
                  color: 'var(--muted)',
                  lineHeight: 1.6,
                  margin: '12px 0 0'
                }}
              >
                {savedLocation.latitude !== null &&
                savedLocation.longitude !== null
                  ? 'إحداثيات موقعك محفوظة على هذا الجهاز لاستخدامها لاحقًا في تحديد أقرب متجر.'
                  : 'العنوان محفوظ على هذا الجهاز. تحديد أقرب متجر بدقة يحتاج إحداثيات أو تحديدًا على الخريطة.'}
              </p>
            )}
          </section>
        </div>
      )}
    </>
  );
}
