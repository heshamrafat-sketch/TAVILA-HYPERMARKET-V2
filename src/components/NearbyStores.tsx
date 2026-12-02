
import { useEffect, useState } from 'react';
import { Store, MapPin, ChevronLeft, ChevronRight } from 'lucide-react';
import {
  getNearbyStores,
  type NearbyStore
} from '../services/nearbyStoresService';

type NearbyStoresProps = {
  language: 'ar' | 'en';
};

const LOCATION_UPDATED_EVENT = 'tavila-location-updated';

export default function NearbyStores({
  language
}: NearbyStoresProps) {
  const isArabic = language === 'ar';

  const [stores, setStores] = useState<NearbyStore[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;

    const loadStores = async () => {
      setIsLoading(true);
      setError('');

      try {
        const result = await getNearbyStores();

        if (isMounted) {
          setStores(result);
        }
      } catch {
        if (isMounted) {
          setError(
            isArabic
              ? 'تعذر تحميل المتاجر حاليًا.'
              : 'Stores could not be loaded right now.'
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    // التحميل الأول عند ظهور قسم المتاجر.
    void loadStores();

    // إعادة التحميل فور حفظ العميل لموقع جديد.
    const handleLocationUpdated = () => {
      void loadStores();
    };

    window.addEventListener(
      LOCATION_UPDATED_EVENT,
      handleLocationUpdated
    );

    return () => {
      isMounted = false;

      window.removeEventListener(
        LOCATION_UPDATED_EVENT,
        handleLocationUpdated
      );
    };
  }, [isArabic]);

  const scrollStores = (direction: 'next' | 'previous') => {
    const container = document.getElementById('tavila-nearby-stores');

    if (!container) return;

    const amount = Math.max(container.clientWidth * 0.75, 220);

    container.scrollBy({
      left: direction === 'next' ? amount : -amount,
      behavior: 'smooth'
    });
  };

  return (
    <section
      aria-labelledby="nearby-stores-heading"
      dir={isArabic ? 'rtl' : 'ltr'}
      style={{
        margin: '24px 4%',
        padding: '18px 14px',
        background: '#fff',
        border: '1px solid #f1e5dc',
        borderRadius: 18,
        boxShadow: '0 5px 18px #00000008'
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          marginBottom: 16
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 9
          }}
        >
          <MapPin size={21} color="#f97316" />

          <h2
            id="nearby-stores-heading"
            style={{
              fontSize: 17,
              fontWeight: 800,
              color: '#252525'
            }}
          >
            {isArabic
              ? 'متاجر قريبة من موقعك'
              : 'Stores Near Your Location'}
          </h2>
        </div>

        <div style={{ display: 'flex', gap: 6 }}>
          <button
            type="button"
            onClick={() => scrollStores('previous')}
            aria-label={isArabic ? 'السابق' : 'Previous'}
            style={{
              width: 32,
              height: 32,
              borderRadius: '50%',
              background: '#fff7ed',
              color: '#c2410c',
              display: 'grid',
              placeItems: 'center'
            }}
          >
            {isArabic
              ? <ChevronRight size={18} />
              : <ChevronLeft size={18} />}
          </button>

          <button
            type="button"
            onClick={() => scrollStores('next')}
            aria-label={isArabic ? 'التالي' : 'Next'}
            style={{
              width: 32,
              height: 32,
              borderRadius: '50%',
              background: '#fff7ed',
              color: '#c2410c',
              display: 'grid',
              placeItems: 'center'
            }}
          >
            {isArabic
              ? <ChevronLeft size={18} />
              : <ChevronRight size={18} />}
          </button>
        </div>
      </div>

      {isLoading && (
        <p
          role="status"
          style={{
            padding: 16,
            textAlign: 'center',
            color: '#777',
            fontSize: 13
          }}
        >
          {isArabic ? 'جارٍ تحميل المتاجر...' : 'Loading stores...'}
        </p>
      )}

      {!isLoading && error && (
        <p
          role="alert"
          style={{
            padding: 16,
            textAlign: 'center',
            color: '#b91c1c',
            fontSize: 13
          }}
        >
          {error}
        </p>
      )}

      {!isLoading && !error && stores.length === 0 && (
        <div
          style={{
            padding: '22px 12px',
            textAlign: 'center',
            background: '#fffaf6',
            borderRadius: 14,
            color: '#777'
          }}
        >
          <Store
            size={32}
            color="#f97316"
            style={{ margin: '0 auto 10px' }}
          />

          <p style={{ fontSize: 13, lineHeight: 1.8 }}>
            {isArabic
              ? 'لا توجد متاجر شريكة معتمدة للعرض حاليًا.'
              : 'There are no approved partner stores to display yet.'}
          </p>
        </div>
      )}

      {!isLoading && !error && stores.length > 0 && (
        <div
          id="tavila-nearby-stores"
          style={{
            display: 'flex',
            gap: 12,
            overflowX: 'auto',
            overflowY: 'hidden',
            padding: '2px 1px 10px',
            scrollSnapType: 'x mandatory',
            WebkitOverflowScrolling: 'touch'
          }}
        >
          {stores.map(store => (
            <article
              key={store.id}
              style={{
                flex: '0 0 142px',
                width: 142,
                minWidth: 142,
                padding: 10,
                border: '1px solid #f1e5dc',
                borderRadius: 14,
                background: '#fff',
                scrollSnapAlign: 'start',
                textAlign: 'center'
              }}
            >
              <div
                aria-hidden="true"
                style={{
                  height: 82,
                  borderRadius: 11,
                  background: '#fff7ed',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: 10,
                  overflow: 'hidden'
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    width: 88,
                    height: 20,
                    borderRadius: '7px 7px 0 0',
                    overflow: 'hidden',
                    border: '1px solid #c2410c'
                  }}
                >
                  {[0, 1, 2, 3, 4].map(part => (
                    <span
                      key={part}
                      style={{
                        flex: 1,
                        background: part % 2 === 0
                          ? '#f97316'
                          : '#ffffff'
                      }}
                    />
                  ))}
                </div>

                <div
                  style={{
                    width: 78,
                    height: 42,
                    background: '#ffffff',
                    border: '1px solid #e7c9ad',
                    display: 'grid',
                    placeItems: 'center',
                    color: '#14532d'
                  }}
                >
                  <Store size={27} />
                </div>
              </div>

              <h3
                style={{
                  fontSize: 13,
                  fontWeight: 800,
                  lineHeight: 1.6,
                  color: '#252525',
                  minHeight: 42
                }}
              >
                {store.name}
              </h3>

              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 5,
                  marginTop: 8
                }}
              >
                <span
                  style={{
                    display: 'block',
                    padding: '5px 7px',
                    borderRadius: 20,
                    background: store.isSubscribed
                      ? '#dcfce7'
                      : '#fee2e2',
                    color: store.isSubscribed
                      ? '#166534'
                      : '#991b1b',
                    fontSize: 10,
                    fontWeight: 700
                  }}
                >
                  {store.isSubscribed
                    ? (isArabic ? 'مشترك' : 'Subscribed')
                    : (isArabic ? 'غير مشترك' : 'Not subscribed')}
                </span>

                <span
                  style={{
                    display: 'block',
                    padding: '5px 7px',
                    borderRadius: 20,
                    background: store.isActive
                      ? '#dcfce7'
                      : '#f3f4f6',
                    color: store.isActive
                      ? '#166534'
                      : '#4b5563',
                    fontSize: 10,
                    fontWeight: 700
                  }}
                >
                  {store.isActive
                    ? (isArabic ? 'نشط' : 'Active')
                    : (isArabic ? 'غير نشط' : 'Inactive')}
                </span>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
