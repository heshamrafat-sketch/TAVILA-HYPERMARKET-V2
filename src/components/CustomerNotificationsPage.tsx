import React, { useState } from 'react';
import { useCustomerNotifications } from '../hooks/useCustomerNotifications';
import { CustomerNotification } from '../types/notifications';

type FilterTab = 'all' | 'unread' | 'reactivable';

export const CustomerNotificationsPage: React.FC = () => {
  const {
    notifications,
    unreadCount,
    activeCartItems,
    reactivatingId,
    statusBanner,
    markAsRead,
    clearAllUnreadBadges,
    reactivatePurchase,
    resetDemoData,
  } = useCustomerNotifications();

  const [selectedNotification, setSelectedNotification] =
    useState<CustomerNotification | null>(null);
  const [filterTab, setFilterTab] = useState<FilterTab>('all');

  const handleOpenNotification = (notification: CustomerNotification) => {
    markAsRead(notification.id);
    setSelectedNotification({ ...notification, isRead: true });
  };

  const filteredNotifications = notifications.filter((item) => {
    if (filterTab === 'unread') return !item.isRead;
    if (filterTab === 'reactivable') return item.canReactivatePurchase;
    return true;
  });

  const cartTotal = activeCartItems.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );

  return (
    <div style={styles.page} dir="rtl">
      <header style={styles.header}>
        <div>
          <h1 style={styles.title}>صفحة العميل — الإشعارات</h1>
          <p style={styles.subtitle}>
            يتم إخفاء رقم الإشعار تلقائياً بعد فتحه مع إبقاء سجل الإشعارات
            متاحاً وإمكانية إعادة تنشيط الشراء.
          </p>
        </div>

        <div style={styles.headerActions}>
          <div style={styles.bellBox} aria-label="عداد الإشعارات غير المقروءة">
            <span>الإشعارات</span>
            {unreadCount > 0 && <span style={styles.badge}>{unreadCount}</span>}
          </div>

          {unreadCount > 0 && (
            <button
              type="button"
              onClick={clearAllUnreadBadges}
              style={styles.secondaryBtn}
            >
              إزالة العداد
            </button>
          )}

          <button type="button" onClick={resetDemoData} style={styles.ghostBtn}>
            إعادة ضبط التجربة
          </button>
        </div>
      </header>

      {statusBanner && (
        <div
          style={{
            ...styles.banner,
            ...(statusBanner.type === 'success'
              ? styles.bannerSuccess
              : statusBanner.type === 'warning'
              ? styles.bannerWarning
              : styles.bannerError),
          }}
        >
          {statusBanner.text}
        </div>
      )}

      <div style={styles.layout}>
        <section style={styles.mainColumn}>
          <div style={styles.tabsBar}>
            <button
              type="button"
              onClick={() => setFilterTab('all')}
              style={{
                ...styles.tabBtn,
                ...(filterTab === 'all' ? styles.activeTabBtn : {}),
              }}
            >
              الكل ({notifications.length})
            </button>
            <button
              type="button"
              onClick={() => setFilterTab('unread')}
              style={{
                ...styles.tabBtn,
                ...(filterTab === 'unread' ? styles.activeTabBtn : {}),
              }}
            >
              غير مقروء ({unreadCount})
            </button>
            <button
              type="button"
              onClick={() => setFilterTab('reactivable')}
              style={{
                ...styles.tabBtn,
                ...(filterTab === 'reactivable' ? styles.activeTabBtn : {}),
              }}
            >
              قابلة لإعادة الشراء
            </button>
          </div>

          <div style={styles.list}>
            {filteredNotifications.map((item) => {
              const isBusy = reactivatingId === item.id;
              return (
                <article
                  key={item.id}
                  onClick={() => handleOpenNotification(item)}
                  style={{
                    ...styles.card,
                    ...(item.isRead ? styles.cardRead : styles.cardUnread),
                  }}
                >
                  <div style={styles.cardTop}>
                    <div style={styles.titleRow}>
                      {!item.isRead && (
                        <span style={styles.unreadDot} title="غير مقروء" />
                      )}
                      <h2 style={styles.cardTitle}>{item.title}</h2>
                    </div>
                    <span style={styles.timeText}>{item.createdAt}</span>
                  </div>

                  <p style={styles.cardMessage}>{item.message}</p>

                  {item.purchaseData && (
                    <div style={styles.metaBox}>
                      <span>رقم المرجع: {item.purchaseData.referenceId}</span>
                      <span>
                        الأصناف:{' '}
                        {item.purchaseData.items
                          .map((p) => `${p.name} (${p.quantity})`)
                          .join(' • ')}
                      </span>
                      {item.purchaseData.reactivatedAt && (
                        <span style={styles.reactivatedTag}>
                          أُعيد تنشيطه الساعة {item.purchaseData.reactivatedAt}
                        </span>
                      )}
                    </div>
                  )}

                  <div
                    style={styles.cardFooter}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <span style={styles.statusLabel}>
                      {item.isRead
                        ? 'مقروء (محفوظ في السجل)'
                        : 'جديد — انقر لفتحه وإزالة العداد'}
                    </span>

                    <div style={styles.buttonsGroup}>
                      <button
                        type="button"
                        onClick={() => handleOpenNotification(item)}
                        style={styles.detailBtn}
                      >
                        فتح الإشعار
                      </button>

                      {item.canReactivatePurchase && item.purchaseData && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => reactivatePurchase(item.id)}
                          style={{
                            ...styles.reactivateBtn,
                            ...(isBusy ? styles.disabledBtn : {}),
                          }}
                        >
                          {isBusy
                            ? 'جارٍ التنشيط...'
                            : 'إعادة تنشيط عملية الشراء'}
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <aside style={styles.sideColumn}>
          <div style={styles.panel}>
            <h3 style={styles.panelTitle}>السلة النشطة بعد إعادة التنشيط</h3>
            {activeCartItems.length === 0 ? (
              <p style={styles.emptyText}>
                لا توجد عناصر مُعادة حالياً. اضغط على «إعادة تنشيط عملية الشراء» في
                أي إشعار شراء.
              </p>
            ) : (
              <>
                <ul style={styles.cartList}>
                  {activeCartItems.map((ci) => (
                    <li key={ci.id} style={styles.cartItem}>
                      <div>
                        <div style={styles.cartItemName}>{ci.name}</div>
                        <div style={styles.cartItemMeta}>
                          الكمية: {ci.quantity} × {ci.unitPrice} ج.م
                        </div>
                      </div>
                      <strong>{ci.quantity * ci.unitPrice} ج.م</strong>
                    </li>
                  ))}
                </ul>
                <div style={styles.cartTotalRow}>
                  <span>الإجمالي</span>
                  <strong>{cartTotal} ج.م</strong>
                </div>
              </>
            )}
          </div>

          {selectedNotification && (
            <div style={styles.panel}>
              <div style={styles.panelHeaderRow}>
                <h3 style={styles.panelTitle}>تفاصيل الإشعار المفتوح</h3>
                <button
                  type="button"
                  onClick={() => setSelectedNotification(null)}
                  style={styles.closeBtn}
                >
                  إغلاق
                </button>
              </div>
              <p style={styles.detailTitle}>{selectedNotification.title}</p>
              <p style={styles.cardMessage}>{selectedNotification.message}</p>
              <p style={styles.timeText}>
                الوقت: {selectedNotification.createdAt}
              </p>
              {selectedNotification.canReactivatePurchase &&
                selectedNotification.purchaseData && (
                  <button
                    type="button"
                    disabled={reactivatingId === selectedNotification.id}
                    onClick={() => reactivatePurchase(selectedNotification.id)}
                    style={{
                      ...styles.reactivateBtn,
                      width: '100%',
                      marginTop: 12,
                    }}
                  >
                    {reactivatingId === selectedNotification.id
                      ? 'جارٍ التنشيط...'
                      : 'إعادة تنشيط عملية الشراء'}
                  </button>
                )}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  page: {
    maxWidth: 1120,
    margin: '0 auto',
    padding: 24,
    fontFamily: 'system-ui, -apple-system, sans-serif',
    color: '#0f172a',
    backgroundColor: '#f8fafc',
    minHeight: '100vh',
  },
  header: {
    display: 'flex',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 16,
    marginBottom: 20,
    backgroundColor: '#ffffff',
    padding: 20,
    borderRadius: 14,
    border: '1px solid #e2e8f0',
  },
  title: { margin: 0, fontSize: 22, fontWeight: 700 },
  subtitle: { margin: '6px 0 0', fontSize: 14, color: '#475569' },
  headerActions: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    flexWrap: 'wrap',
  },
  bellBox: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 8,
    padding: '8px 14px',
    borderRadius: 999,
    backgroundColor: '#f1f5f9',
    fontWeight: 600,
    fontSize: 14,
  },
  badge: {
    backgroundColor: '#dc2626',
    color: '#ffffff',
    borderRadius: 999,
    padding: '2px 8px',
    fontSize: 12,
    fontWeight: 700,
  },
  secondaryBtn: {
    padding: '8px 14px',
    borderRadius: 8,
    border: '1px solid #cbd5e1',
    backgroundColor: '#ffffff',
    cursor: 'pointer',
    fontWeight: 600,
  },
  ghostBtn: {
    padding: '8px 12px',
    borderRadius: 8,
    border: 'none',
    backgroundColor: 'transparent',
    color: '#64748b',
    cursor: 'pointer',
    fontSize: 13,
  },
  banner: {
    padding: '12px 16px',
    borderRadius: 10,
    marginBottom: 18,
    fontWeight: 600,
    fontSize: 14,
  },
  bannerSuccess: {
    backgroundColor: '#dcfce7',
    color: '#166534',
    border: '1px solid #86efac',
  },
  bannerWarning: {
    backgroundColor: '#fef9c3',
    color: '#854d0e',
    border: '1px solid #fde047',
  },
  bannerError: {
    backgroundColor: '#fee2e2',
    color: '#991b1b',
    border: '1px solid #fca5a5',
  },
  layout: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
    gap: 20,
    alignItems: 'start',
  },
  mainColumn: { gridColumn: 'span 2' },
  sideColumn: { display: 'flex', flexDirection: 'column', gap: 16 },
  tabsBar: { display: 'flex', gap: 8, marginBottom: 14, flexWrap: 'wrap' },
  tabBtn: {
    padding: '8px 14px',
    borderRadius: 8,
    border: '1px solid #cbd5e1',
    backgroundColor: '#ffffff',
    cursor: 'pointer',
    fontWeight: 600,
    fontSize: 13,
  },
  activeTabBtn: {
    backgroundColor: '#0f172a',
    color: '#ffffff',
    borderColor: '#0f172a',
  },
  list: { display: 'flex', flexDirection: 'column', gap: 12 },
  card: {
    borderRadius: 12,
    padding: 18,
    border: '1px solid #e2e8f0',
    transition: 'all 0.2s ease',
    cursor: 'pointer',
  },
  cardUnread: {
    backgroundColor: '#ffffff',
    borderRight: '4px solid #2563eb',
  },
  cardRead: {
    backgroundColor: '#f8fafc',
    opacity: 0.92,
  },
  cardTop: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  titleRow: { display: 'flex', alignItems: 'center', gap: 8 },
  unreadDot: {
    width: 9,
    height: 9,
    borderRadius: '50%',
    backgroundColor: '#2563eb',
    display: 'inline-block',
  },
  cardTitle: { margin: 0, fontSize: 16, fontWeight: 700 },
  timeText: { fontSize: 12, color: '#64748b' },
  cardMessage: {
    margin: '10px 0',
    fontSize: 14,
    lineHeight: 1.6,
    color: '#334155',
  },
  metaBox: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 12,
    fontSize: 12,
    color: '#475569',
    backgroundColor: '#f1f5f9',
    padding: '8px 12px',
    borderRadius: 8,
    marginBottom: 12,
  },
  reactivatedTag: { color: '#15803d', fontWeight: 700 },
  cardFooter: {
    display: 'flex',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
    marginTop: 8,
  },
  statusLabel: { fontSize: 12, color: '#64748b', fontWeight: 500 },
  buttonsGroup: { display: 'flex', gap: 8, flexWrap: 'wrap' },
  detailBtn: {
    padding: '7px 12px',
    borderRadius: 8,
    border: '1px solid #cbd5e1',
    backgroundColor: '#ffffff',
    cursor: 'pointer',
    fontSize: 13,
    fontWeight: 600,
  },
  reactivateBtn: {
    padding: '8px 14px',
    borderRadius: 8,
    border: 'none',
    backgroundColor: '#16a34a',
    color: '#ffffff',
    cursor: 'pointer',
    fontSize: 13,
    fontWeight: 700,
  },
  disabledBtn: { opacity: 0.6, cursor: 'not-allowed' },
  panel: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 18,
    border: '1px solid #e2e8f0',
  },
  panelHeaderRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  panelTitle: { margin: '0 0 12px', fontSize: 16, fontWeight: 700 },
  detailTitle: { margin: '0 0 6px', fontWeight: 700, fontSize: 15 },
  closeBtn: {
    border: 'none',
    backgroundColor: '#f1f5f9',
    padding: '4px 10px',
    borderRadius: 6,
    cursor: 'pointer',
    fontSize: 12,
  },
  emptyText: { margin: 0, fontSize: 13, color: '#64748b', lineHeight: 1.6 },
  cartList: {
    listStyle: 'none',
    padding: 0,
    margin: 0,
    display: 'flex',
    flexDirection: 'column',
    gap: 10,
  },
  cartItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 8,
    borderBottom: '1px solid #f1f5f9',
  },
  cartItemName: { fontSize: 14, fontWeight: 600 },
  cartItemMeta: { fontSize: 12, color: '#64748b' },
  cartTotalRow: {
    display: 'flex',
    justifyContent: 'space-between',
    marginTop: 12,
    paddingTop: 10,
    borderTop: '2px solid #e2e8f0',
    fontSize: 15,
  },
};

