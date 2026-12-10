
import { useEffect, useState } from 'react';
import { MapPin, Navigation, X } from 'lucide-react';
import { sessionOnlyGet, sessionOnlySet } from './lib/sessionOnlyStorage';

type SavedCustomerLocation = {
  address: string;
  latitude: number | null;
  longitude: number | null;
  method: 'gps' | 'manual';
};

const STORAGE_KEY = 'tavila-customer-location';
const LOCATION_UPDATED_EVENT = 'tavila-location-updated';

export default function CustomerLocation({
  compact = false
}: {
  compact?: boolean;
}) {
  const [savedLocation, setSavedLocation] =
    useState<SavedCustomerLocation | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [address, setAddress] = useState('');
  const [isLocating, setIsLocating] = useState(false);
  const [message, setMessage] = useState('');
  const [language, setLanguage] = useState<'ar' | 'en'>(() =>
    document.documentElement.lang === 'en' ? 'en' : 'ar'
  );

  useEffect(() => {
    const observer = new MutationObserver(() => {
      setLanguage(document.documentElement.lang === 'en' ? 'en' : 'ar');
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['lang']
    });

    return () => observer.disconnect();
  }, []);

  const isArabic = language === 'ar';
  const direction = isArabic ? 'rtl' : 'ltr';

  const t = {
    title: isArabic ? 'عنوان التوصيل' : 'Delivery Address',
    choose: isArabic ? 'حدد موقعك أو اكتب عنوانك' : 'Choose your location or enter your address',
    chooseShort: isArabic ? 'عنوان التوصيل' : 'Delivery address',
    dialog: isArabic ? 'اختيار عنوان التوصيل' : 'Choose delivery address',
    close: isArabic ? 'إغلاق' : 'Close',
    description: isArabic
      ? 'استخدم موقعك الحالي أو اكتب عنوانك يدويًا. لن يتم طلب موقعك إلا بعد الضغط على الزر والسماح من المتصفح. العنوان بيتحفظ للجلسة دي بس، ومش بيتخزن على جهازك.'
      : 'Use your current location or enter your address manually. Your location is only requested after you press the button and allow it in your browser. The address is kept for this session only and is not stored on your device.',
    locating: isArabic ? 'جارٍ تحديد الموقع...' : 'Locating...',
    useLocation: isArabic ? 'استخدم موقعي الحالي' : 'Use my current location',
    or: isArabic ? 'أو اكتب عنوانك' : 'Or enter your address',
    placeholder: isArabic
      ? 'المنطقة، الشارع، رقم العقار...'
      : 'Area, street, building number...',
    save: isArabic ? 'حفظ العنوان' : 'Save address',
    savedGps: isArabic
      ? 'إحداثيات موقعك محفوظة للجلسة دي لاستخدامها في تحديد أقرب متجر.'
      : 'Your location coordinates are kept for this session to find the nearest store.',
    savedManual: isArabic
      ? 'العنوان محفوظ للجلسة دي. تحديد أقرب متجر بدقة يحتاج إحداثيات أو تحديدًا على الخريطة.'
      : 'Your address is kept for this session. Accurate nearest-store detection requires coordinates or map selection.',
    empty: isArabic ? 'اكتب عنوان التوصيل أولًا.' : 'Enter your delivery address first.',
    unsupported: isArabic
      ? 'المتصفح لا يدعم تحديد الموقع. اكتب عنوانك يدويًا.'
      : 'Your browser does not support location services. Enter your address manually.',
    denied: isArabic
      ? 'لم يتم السماح بالوصول للموقع. يمكنك كتابة العنوان يدويًا.'
      : 'Location access was denied. You can enter your address manually.',
    timeout: isArabic
      ? 'استغرق تحديد الموقع وقتًا طويلًا. حاول مرة أخرى أو اكتب العنوان.'
      : 'Location detection timed out. Try again or enter your address.',
    failed: isArabic
      ? 'تعذر تحديد الموقع حاليًا. حاول مرة أخرى أو اكتب العنوان.'
      : 'Unable to detect your location. Try again or enter your address.',
    storageError: isArabic
      ? 'تم تحديد الموقع للجلسة دي بس.'
      : 'Location is set for this session only.',
    currentLocation: isArabic ? 'موقعي الحالي' : 'My current location'
  };

  useEffect(() => {
    // العنوان والإحداثيات في الذاكرة للجلسة دي بس: مفيش نسخة على الجهاز.
    try {
      const stored = sessionOnlyGet(STORAGE_KEY);

      if (stored) {
        const parsed = JSON.parse(stored) as SavedCustomerLocation;

        if (parsed && typeof parsed.address === 'string') {
          setSavedLocation(parsed);
          setAddress(parsed.address);
        }
      }
    } catch {
      // تجاهل محتوى قديم تالف
    }
  }, []);

  const saveLocation = (location: SavedCustomerLocation) => {
    setSavedLocation(location);
    setAddress(location.address);
    setMessage('');

    sessionOnlySet(STORAGE_KEY, JSON.stringify(location));

    // إشعار قسم المتاجر بتغيير موقع العميل لإعادة تحميل النتائج.
    window.dispatchEvent(new Event(LOCATION_UPDATED_EVENT));

    setIsOpen(false);
  };

  const locateMe = () => {
    setMessage('');

    if (!('geolocation' in navigator)) {
      setMessage(t.unsupported);
      return;
    }

    setIsLocating(true);

    navigator.geolocation.getCurrentPosition(
      position => {
        const { latitude, longitude } = position.coords;

        saveLocation({
          address: t.currentLocation,
          latitude,
          longitude,
          method: 'gps'
        });

        setIsLocating(false);
      },
      error => {
        setIsLocating(false);

        if (error.code === error.PERMISSION_DENIED) {
          setMessage(t.denied);
        } else if (error.code === error.TIMEOUT) {
          setMessage(t.timeout);
        } else {
          setMessage(t.failed);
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
      setMessage(t.empty);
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
        aria-label={t.title}
        dir={direction}
        style={
          compact
            ? {
                border: '1px solid #fed7aa',
                background: '#fff',
                borderRadius: 99,
                padding: '3px 9px',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                fontSize: 10.5,
                fontWeight: 800,
                color: '#9a3412',
                minWidth: 0,
                maxWidth: '46%',
                flex: '0 0 auto'
              }
            : {
                border: 0,
                background: 'transparent',
                padding: '8px 4px',
                cursor: 'pointer',
                textAlign: isArabic ? 'right' : 'left',
                maxWidth: 260
              }
        }
      >
        <MapPin size={compact ? 12 : 18} />

        {compact ? (
          <span
            style={{
              minWidth: 0,
              overflow: 'hidden',
              whiteSpace: 'nowrap',
              textOverflow: 'ellipsis'
            }}
          >
            {savedLocation?.address || t.chooseShort}
          </span>
        ) : (
        <span style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <strong style={{ fontSize: 12, fontWeight: 700 }}>
            {t.title}
          </strong>

          <span style={{ fontSize: 12, color: 'var(--muted)' }}>
            {savedLocation?.address || t.choose}
          </span>
        </span>
        )}
      </button>

      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t.dialog}
          dir={direction}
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
              boxShadow: '0 16px 50px #0003',
              textAlign: isArabic ? 'right' : 'left'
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
                {t.title}
              </h2>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label={t.close}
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
              {t.description}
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
              {isLocating ? t.locating : t.useLocation}
            </button>

            <div
              style={{
                textAlign: 'center',
                fontSize: 12,
                color: 'var(--muted)',
                margin: '14px 0'
              }}
            >
              {t.or}
            </div>

            <form
              onSubmit={saveManualAddress}
              style={{ display: 'grid', gap: 10 }}
            >
              <input
                value={address}
                onChange={event => setAddress(event.target.value)}
                placeholder={t.placeholder}
                aria-label={t.title}
                dir={direction}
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
                {t.save}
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
                  ? t.savedGps
                  : t.savedManual}
              </p>
            )}
          </section>
        </div>
      )}
    </>
  );
}
