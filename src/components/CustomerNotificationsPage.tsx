import React from 'react';
import {
  Bell,
  CheckCircle2,
  Clock,
  Package,
  PhoneCall,
  RefreshCw,
  Truck,
  X
} from 'lucide-react';
import { formatMoney, translate } from '../translations';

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
  steps: Array<{
    key: 'received' | 'confirmed' | 'merchant_prep' | 'courier_pickup' | 'delivered';
    labelAr: string;
    labelEn: string;
    completed: boolean;
    timestamp?: string;
  }>;
};

interface CustomerNotificationsPageProps {
  language: Language;
  customerName: string;
  customerPhone: string;
  orders: CustomerOrderNotificationItem[];
  onClose: () => void;
  onSelectOrder: (order: CustomerOrderNotificationItem) => void;
  onCancelOrder: (orderId: string) => void;
  canCancelOrder: (order: CustomerOrderNotificationItem) => boolean;
  getRemainingSeconds: (order: CustomerOrderNotificationItem) => number;
  formatCountdown: (seconds: number) => string;
  onReorderItems?: (items: Array<{ id: string; quantity: number }>) => void;
}

const getStatusBadge = (
  status: CustomerOrderNotificationItem['status'],
  isArabic: boolean
) => {
  switch (status) {
    case 'confirmed':
      return {
        label: isArabic ? 'تم تأكيد الطلب' : 'Order Confirmed',
        bg: '#fef3c7',
        color: '#92400e',
        border: '#fcd34d'
      };
    case 'preparing':
      return {
        label: isArabic ? 'جاري التجهيز لدى التاجر' : 'Preparing at Merchant',
        bg: '#e0f2fe',
        color: '#075985',
        border: '#7dd3fc'
      };
    case 'out_for_delivery':
      return {
        label: isArabic ? 'خرج للتوصيل مع المندوب' : 'Out for Delivery',
        bg: '#ffedd5',
        color: '#9a3412',
        border: '#fdba74'
      };
    case 'delivered':
      return {
        label: isArabic ? 'تم التسليم بنجاح' : 'Delivered',
        bg: '#dcfce7',
        color: '#166534',
        border: '#86efac'
      };
    case 'cancelled':
      return {
        label: isArabic ? 'تم إلغاء الطلب' : 'Order Cancelled',
        bg: '#f3f4f6',
        color: '#374151',
        border: '#d1d5db'
      };
    case 'failed':
    default:
      return {
        label: isArabic ? 'تعذر إتمام الطلب' : 'Order Failed',
        bg: '#fee2e2',
        color: '#991b1b',
        border: '#fca5a5'
      };
  }
};

export const CustomerNotificationsPage: React.FC<
  CustomerNotificationsPageProps
> = ({
  language,
  customerName,
  customerPhone,
  orders,
  onClose,
  onSelectOrder,
  onCancelOrder,
  canCancelOrder,
  getRemainingSeconds,
  formatCountdown,
  onReorderItems
}) => {
  const isArabic = language === 'ar';

  return (
    <section
      className="tavila-workspace-box"
      style={{
        border: '1.5px solid #fdba74',
        background: '#fffaf5',
        marginTop: 10
      }}
      aria-label={isArabic ? 'إشعارات وطلبات العميل' : 'Customer Notifications'}
    >
      <div className="tavila-section-head">
        <div>
          <h2 style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Bell size={16} style={{ color: '#ea580c' }} />
            <span>
              {isArabic
                ? `إشعارات ومتابعة طلبات ${customerName || 'العميل'}`
                : `${customerName || 'Customer'} Notifications & Order Tracking`}
            </span>
          </h2>
          <p>
            {customerPhone
              ? `${isArabic ? 'رقم الهاتف:' : 'Phone:'} ${customerPhone} • `
              : ''}
            {isArabic
              ? 'جميع فواتيرك وحالات تجهيز وتوصيل طلباتك تظهر هنا'
              : 'All your invoices, preparation, and delivery updates appear here'}
          </p>
        </div>

        <button type="button" className="tavila-view-all" onClick={onClose}>
          {translate(language, 'close')} <X size={13} />
        </button>
      </div>

      {orders.length === 0 ? (
        <div
          className="tavila-order-card"
          style={{ background: '#fff', textAlign: 'center', padding: 16 }}
        >
          <Package size={24} style={{ color: '#ea580c', marginBottom: 6 }} />
          <div style={{ fontWeight: 700, color: '#14532d' }}>
            {isArabic
              ? 'لا توجد إشعارات أو طلبات مسجلة حتى الآن'
              : 'No notifications or orders recorded yet'}
          </div>
          <div style={{ fontSize: 11.5, color: '#6b7280', marginTop: 4 }}>
            {isArabic
              ? 'عند إتمام أي طلب سيصلك إشعار فوري هنا مع تفاصيل الفاتورة ومراحل التوصيل.'
              : 'Once you place an order, its invoice and delivery stages will appear here.'}
          </div>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: 8, marginTop: 8 }}>
          {orders.map((ord) => {
            const badge = getStatusBadge(ord.status, isArabic);
            const allowCancel = canCancelOrder(ord);
            const remSeconds = allowCancel ? getRemainingSeconds(ord) : 0;

            return (
              <div
                key={ord.orderId}
                className="tavila-order-card"
                style={{
                  background: '#fff',
                  border: '1px solid #fed7aa',
                  borderRadius: 12,
                  padding: 10
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 8,
                    flexWrap: 'wrap'
                  }}
                >
                  <div>
                    <strong style={{ color: '#14532d', fontSize: 13 }}>
                      {isArabic ? 'فاتورة طلب #' : 'Order #'}
                      {ord.orderId}
                    </strong>
                    <div
                      style={{
                        fontSize: 11,
                        color: '#6b7280',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 4,
                        marginTop: 2
                      }}
                    >
                      <Clock size={12} />
                      <span>{ord.createdAt}</span>
                    </div>
                  </div>

                  <span
                    style={{
                      background: badge.bg,
                      color: badge.color,
                      border: `1px solid ${badge.border}`,
                      borderRadius: 99,
                      padding: '3px 10px',
                      fontSize: 11,
                      fontWeight: 800
                    }}
                  >
                    {badge.label}
                  </span>
                </div>

                <div
                  style={{
                    marginTop: 8,
                    paddingTop: 8,
                    borderTop: '1px dashed #fed7aa',
                    fontSize: 11.5,
                    color: '#374151',
                    display: 'grid',
                    gap: 3
                  }}
                >
                  <div>
                    <strong>{isArabic ? 'الأصناف:' : 'Items:'}</strong>{' '}
                    {ord.items
                      .map((it) => `${it.name} (${it.quantity})`)
                      .join(' • ')}
                  </div>
                  <div>
                    <strong>
                      {isArabic ? 'إجمالي الفاتورة:' : 'Invoice Total:'}
                    </strong>{' '}
                    <span style={{ color: '#ea580c', fontWeight: 800 }}>
                      {formatMoney(language, ord.total)}
                    </span>{' '}
                    ({isArabic ? 'شامل التوصيل:' : 'incl. delivery:'}{' '}
                    {formatMoney(language, ord.deliveryFee)}) •{' '}
                    <strong>{isArabic ? 'الدفع:' : 'Payment:'}</strong>{' '}
                    {ord.paymentMethod}
                  </div>
                  <div>
                    <strong>{isArabic ? 'العنوان:' : 'Address:'}</strong>{' '}
                    {ord.deliveryAddress || ord.geoLocationText}
                  </div>
                  {ord.customerPhone && (
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 4
                      }}
                    >
                      <PhoneCall size={12} />
                      <span>{ord.customerPhone}</span>
                    </div>
                  )}
                  {ord.status === 'failed' && ord.failureReason && (
                    <div
                      style={{
                        color: '#b91c1c',
                        fontWeight: 700,
                        marginTop: 2
                      }}
                    >
                      {isArabic ? 'سبب التعذر:' : 'Reason:'} {ord.failureReason}
                    </div>
                  )}
                </div>

                <div
                  style={{
                    display: 'flex',
                    gap: 6,
                    flexWrap: 'wrap',
                    marginTop: 8
                  }}
                >
                  {ord.steps.map((st) => (
                    <span
                      key={st.key}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                        fontSize: 10.5,
                        padding: '2px 8px',
                        borderRadius: 99,
                        background: st.completed ? '#f0fdf4' : '#f9fafb',
                        color: st.completed ? '#166534' : '#6b7280',
                        border: `1px solid ${
                          st.completed ? '#86efac' : '#e5e7eb'
                        }`,
                        fontWeight: st.completed ? 700 : 500
                      }}
                    >
                      {st.completed ? (
                        <CheckCircle2 size={11} />
                      ) : (
                        <Truck size={11} />
                      )}
                      <span>{isArabic ? st.labelAr : st.labelEn}</span>
                    </span>
                  ))}
                </div>

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 8,
                    marginTop: 10,
                    flexWrap: 'wrap'
                  }}
                >
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className="tavila-role-chip active"
                      onClick={() => onSelectOrder(ord)}
                    >
                      {isArabic
                        ? 'عرض الفاتورة الكاملة ومتابعة الخطوات'
                        : 'View Full Invoice & Steps'}
                    </button>

                    {onReorderItems && ord.items.length > 0 && (
                      <button
                        type="button"
                        className="tavila-role-chip"
                        style={{
                          background: '#fff7ed',
                          color: '#ea580c',
                          borderColor: '#fdba74',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4
                        }}
                        onClick={() =>
                          onReorderItems(
                            ord.items.map((it) => ({
                              id: it.id,
                              quantity: it.quantity
                            }))
                          )
                        }
                      >
                        <RefreshCw size={11} />
                        <span>
                          {isArabic ? 'إعادة الطلب' : 'Reorder'}
                        </span>
                      </button>
                    )}
                  </div>

                  {allowCancel && (
                    <button
                      type="button"
                      className="tavila-role-chip"
                      style={{
                        background: '#fef2f2',
                        color: '#b91c1c',
                        borderColor: '#fca5a5',
                        fontWeight: 800
                      }}
                      onClick={() => onCancelOrder(ord.orderId)}
                    >
                      {isArabic
                        ? `إلغاء الطلب (متبقي ${formatCountdown(remSeconds)})`
                        : `Cancel Order (${formatCountdown(remSeconds)})`}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default CustomerNotificationsPage;
