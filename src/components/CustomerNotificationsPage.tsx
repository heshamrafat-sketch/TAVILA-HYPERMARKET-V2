// src/components/CustomerNotificationsPage.tsx
import React, { useMemo, useState } from 'react';
import { Bell, CheckCheck, Clock, X, FileText, Ban } from 'lucide-react';

type Language = 'ar' | 'en';

export type CustomerOrderNotificationItem = {
  orderId: string;
  createdAt: string;
  createdAtMs?: number;
  items: Array<{
    id: string;
    name: string;
    price: number | null;
    quantity: number;
    category?: string;
  }>;
  subtotal: number;
  deliveryFee: number;
  total: number;
  paymentMethod: string;
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  geoLocationText: string;
  status:
    | 'confirmed'
    | 'preparing'
    | 'out_for_delivery'
    | 'delivered'
    | 'failed'
    | 'cancelled';
  failureReason?: string;
  steps?: Array<{
    key: string;
    labelAr: string;
    labelEn: string;
    completed: boolean;
    timestamp?: string;
  }>;
  lastSectionBeforeOrder?: string;
};

interface CustomerNotificationsPageProps {
  language?: Language;
  customerOrders?: CustomerOrderNotificationItem[];
  activeOrderInvoice?: CustomerOrderNotificationItem | null;
  onClose?: () => void;
  onSelectOrder?: (order: CustomerOrderNotificationItem) => void;
  onCancelOrder?: (orderId: string) => void;
  canCancelOrder?: (order: CustomerOrderNotificationItem) => boolean;
  getRemainingCancelSeconds?: (order: CustomerOrderNotificationItem) => number;
  formatCountdownMMSS?: (totalSec: number) => string;
  onBackToShopping?: () => void;
  onUnreadCountChange?: (count: number) => void;
}

export const CustomerNotificationsPage: React.FC<
  CustomerNotificationsPageProps
> = ({
  language = 'ar',
  customerOrders = [],
  activeOrderInvoice = null,
  onClose,
  onSelectOrder,
  onCancelOrder,
  canCancelOrder,
  getRemainingCancelSeconds,
  formatCountdownMMSS,
  onBackToShopping,
  onUnreadCountChange
}) => {
  const isArabic = language === 'ar';
  const [readOrderIds, setReadOrderIds] = useState<string[]>([]);

  const unreadCount = useMemo(() => {
    const count = customerOrders.filter(
      (o) => !readOrderIds.includes(o.orderId)
    ).length;
    onUnreadCountChange?.(count);
    return count;
  }, [customerOrders, readOrderIds, onUnreadCountChange]);

  const markAllAsRead = () => {
    setReadOrderIds(customerOrders.map((o) => o.orderId));
    onUnreadCountChange?.(0);
  };

  return (
    <section
      className="tavila-workspace-box"
      style={{
        borderColor: '#14532d',
        background: '#fff',
        marginTop: 8
      }}
      aria-label={isArabic ? 'إشعارات الطلبات والفواتير' : 'Order Notifications'}
    >
      <div className="tavila-section-head">
        <div>
          <h2 style={{ color: '#14532d' }}>
            <Bell
              size={15}
              style={{ verticalAlign: 'middle', color: '#ea580c' }}
            />{' '}
            {isArabic
              ? `إشعاراتي ومتابعة الطلبات (${customerOrders.length})`
              : `My Notifications & Orders (${customerOrders.length})`}
          </h2>
          <p>
            {isArabic
              ? `غير المقروءة: ${unreadCount}`
              : `Unread: ${unreadCount}`}
          </p>
        </div>

        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {customerOrders.length > 0 && (
            <button
              type="button"
              className="tavila-role-chip"
              onClick={markAllAsRead}
            >
              <CheckCheck size={12} style={{ verticalAlign: 'middle' }} />{' '}
              {isArabic ? 'تحديد الكل كمقروء' : 'Mark all read'}
            </button>
          )}
          {onBackToShopping && (
            <button
              type="button"
              className="tavila-role-chip active"
              onClick={onBackToShopping}
            >
              {isArabic ? 'العودة للتسوق' : 'Back to Shopping'}
            </button>
          )}
          {onClose && (
            <button
              type="button"
              className="tavila-view-all"
              onClick={onClose}
            >
              {isArabic ? 'إغلاق' : 'Close'} <X size={13} />
            </button>
          )}
        </div>
      </div>

      {customerOrders.length === 0 ? (
        <div className="tavila-order-card" style={{ textAlign: 'center' }}>
          <p style={{ margin: 0, color: '#6b7280' }}>
            {isArabic
              ? 'لا توجد طلبات أو إشعارات مسجلة لحسابك حتى الآن.'
              : 'No orders or notifications recorded for your account yet.'}
          </p>
        </div>
      ) : (
        customerOrders.map((ord) => {
          const isSelected = activeOrderInvoice?.orderId === ord.orderId;
          const allowCancel = canCancelOrder ? canCancelOrder(ord) : false;
          const remSec = getRemainingCancelSeconds
            ? getRemainingCancelSeconds(ord)
            : 0;
          const countdownLabel = formatCountdownMMSS
            ? formatCountdownMMSS(remSec)
            : `${remSec}s`;

          return (
            <div
              key={ord.orderId}
              className={`tavila-order-card ${
                isSelected ? 'highlighted' : ''
              }`}
              style={{ background: isSelected ? '#fff7ed' : '#fffaf5' }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 6,
                  flexWrap: 'wrap'
                }}
              >
                <div>
                  <strong>
                    <FileText
                      size={12}
                      style={{ verticalAlign: 'middle', color: '#14532d' }}
                    />{' '}
                    {ord.orderId}
                  </strong>{' '}
                  — <span>{ord.createdAt}</span>
                </div>

                <span
                  style={{
                    fontWeight: 900,
                    fontSize: 10.5,
                    padding: '2px 8px',
                    borderRadius: 999,
                    background:
                      ord.status === 'cancelled' || ord.status === 'failed'
                        ? '#fee2e2'
                        : '#dcfce7',
                    color:
                      ord.status === 'cancelled' || ord.status === 'failed'
                        ? '#b91c1c'
                        : '#14532d'
                  }}
                >
                  {ord.status === 'confirmed' &&
                    (isArabic ? 'تم التأكيد' : 'Confirmed')}
                  {ord.status === 'preparing' &&
                    (isArabic ? 'جاري التجهيز' : 'Preparing')}
                  {ord.status === 'out_for_delivery' &&
                    (isArabic ? 'خرج للتوصيل' : 'Out for Delivery')}
                  {ord.status === 'delivered' &&
                    (isArabic ? 'تم التسليم' : 'Delivered')}
                  {ord.status === 'cancelled' &&
                    (isArabic ? 'ملغي' : 'Cancelled')}
                  {ord.status === 'failed' &&
                    (isArabic ? 'تعذر الإتمام' : 'Failed')}
                </span>
              </div>

              <div style={{ marginTop: 4, color: '#374151' }}>
                {isArabic ? 'العنوان:' : 'Address:'} {ord.deliveryAddress}
              </div>
              <div style={{ marginTop: 2, color: '#14532d', fontWeight: 800 }}>
                {isArabic ? 'الإجمالي:' : 'Total:'} {ord.total}{' '}
                {isArabic ? 'جنيه' : 'EGP'} ({ord.paymentMethod})
              </div>

              {ord.failureReason && (
                <div
                  style={{
                    marginTop: 3,
                    color: '#b91c1c',
                    fontWeight: 700,
                    fontSize: 10.5
                  }}
                >
                  {ord.failureReason}
                </div>
              )}

              {Array.isArray(ord.steps) && ord.steps.length > 0 && (
                <div className="tavila-role-row" style={{ marginTop: 6 }}>
                  {ord.steps.map((st) => (
                    <span
                      key={st.key}
                      className={`tavila-role-chip ${
                        st.completed ? 'active' : ''
                      }`}
                    >
                      {st.completed ? '✓ ' : '• '}
                      {isArabic ? st.labelAr : st.labelEn}
                    </span>
                  ))}
                </div>
              )}

              <div
                style={{
                  display: 'flex',
                  gap: 6,
                  marginTop: 6,
                  flexWrap: 'wrap',
                  alignItems: 'center'
                }}
              >
                {onSelectOrder && (
                  <button
                    type="button"
                    className="tavila-role-chip"
                    onClick={() => {
                      setReadOrderIds((prev) =>
                        prev.includes(ord.orderId)
                          ? prev
                          : [...prev, ord.orderId]
                      );
                      onSelectOrder(ord);
                    }}
                  >
                    {isArabic ? 'عرض تفاصيل الفاتورة' : 'View Invoice'}
                  </button>
                )}

                {allowCancel && onCancelOrder && (
                  <button
                    type="button"
                    className="tavila-role-chip"
                    style={{
                      background: '#dc2626',
                      color: '#fff',
                      borderColor: '#dc2626'
                    }}
                    onClick={() => onCancelOrder(ord.orderId)}
                  >
                    <Ban size={11} style={{ verticalAlign: 'middle' }} />{' '}
                    <Clock size={11} style={{ verticalAlign: 'middle' }} />{' '}
                    {isArabic
                      ? `إلغاء خلال (${countdownLabel})`
                      : `Cancel (${countdownLabel})`}
                  </button>
                )}
              </div>
            </div>
          );
        })
      )}
    </section>
  );
};

export default CustomerNotificationsPage;
