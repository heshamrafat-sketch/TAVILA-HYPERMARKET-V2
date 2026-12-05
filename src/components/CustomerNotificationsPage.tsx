import React, { useEffect, useState } from 'react';
import { useCustomerNotifications } from '../hooks/useCustomerNotifications';
import { CustomerNotification } from '../types/notifications';

type FilterTab = 'all' | 'unread' | 'reactivable';

interface CustomerNotificationsPageProps {
  onUnreadCountChange?: (count: number) => void;
}

export const CustomerNotificationsPage: React.FC<CustomerNotificationsPageProps> = ({
  onUnreadCountChange,
}) => {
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
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth <= 768 : false
  );

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (typeof onUnreadCountChange === 'function') {
      onUnreadCountChange(unreadCount);
    }
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(
          'tavila_unread_notifications_count',
          String(unreadCount)
        );
        window.dispatchEvent(
          new CustomEvent('tavila:notifications-updated', {
            detail: { unreadCount },
          })
        );
      } catch {
        // ignore storage errors
      }
    }
  }, [unreadCount, onUnreadCountChange]);

  const handleOpenNotification = (notification: CustomerNotification) => {
    if (!notification.isRead) {
      markAsRead(notification.id);
    }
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
    <div
      style={{
        ...styles.page,
        ...(isMobile ? styles.pageMobile : {}),
      }}
      dir="rtl"
    >
      <header
        style={{
          ...styles.header,
          ...(isMobile ? styles.headerMobile : {}),
        }}
      >
        <div style={styles.headerTextWrap}>
          <h1
            style={{
              ...styles.title,
              ...(isMobile ? styles.titleMobile : {}),
            }}
          >
            صفحة العميل — الإشعارات
          </h1>
          <p
            style={{
              ...styles.subtitle,
              ...(isMobile ? styles.subtitleMobile : {}),
            }}
          >
            يتم تصفير عداد الإشعارات تلقائياً فور قراءتها مع إبقاء سجل
            الإشعارات متاحاً وإمكانية إعادة تنشيط الشراء.
          </p>
        </div>

        <div
          style={{
            ...styles.headerActions,
            ...(isMobile ? styles.headerActionsMobile : {}),
          }}
        >
          <div style={styles.bellBox} aria-label="عداد الإشعارات غير المقروءة">
            <span>الإشعارات</span>
            {unreadCount > 0 ? (
              <span style={styles.badge}>{unreadCount}</span>
            ) : (
              <span style={styles.badgeZero}>0</span>
            )}
          </div>

          {unreadCount > 0 && (
            <button
              type="button"
              onClick={clearAllUnreadBadges}
              style={{
                ...styles.secondaryBtn,
                ...(isMobile ? styles.headerActionBtnMobile : {}),
              }}
            >
              تصفير العداد الآن
            </button>
          )}

          <button
            type="button"
            onClick={resetDemoData}
            style={{
              ...styles.ghostBtn,
              ...(isMobile ? styles.headerActionBtnMobile : {}),
            }}
          >
            إعادة ضبط التجربة
          </button>
        </div>
      </header>

      {statusBanner && (
        <div
          style={{
            ...styles.banner,
            ...(isMobile ? styles.bannerMobile : {}),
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

      <div
        style={{
          ...styles.layout,
          ...(isMobile ? styles.layoutMobile : {}),
        }}
      >
        <section
          style={{
            ...styles.mainColumn,
            ...(isMobile ? styles.mainColumnMobile : {}),
          }}
        >
          <div
            style={{
              ...styles.tabsBar,
              ...(isMobile ? styles.tabsBarMobile : {}),
            }}
          >
            <button
              type="button"
              onClick={() => setFilterTab('all')}
              style={{
                ...styles.tabBtn,
                ...(isMobile ? styles.tabBtnMobile : {}),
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
                ...(isMobile ? styles.tabBtnMobile : {}),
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
                ...(isMobile ? styles.tabBtnMobile : {}),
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
                    ...(isMobile ? styles.cardMobile : {}),
                    ...(item.isRead ? styles.cardRead : styles.cardUnread),
                  }}
                >
                  <div
                    style={{
                      ...styles.cardTop,
                      ...(isMobile ? styles.cardTopMobile : {}),
                    }}
                  >
                    <div style={styles.titleRow}>
                      {!item.isRead && (
                        <span style={styles.unreadDot} title="غير مقروء" />
                      )}
                      <h2
                        style={{
                          ...styles.cardTitle,
                          ...(isMobile ? styles.cardTitleMobile : {}),
                        }}
                      >
                        {item.title}
                      </h2>
                    </div>
                    <span style={styles.timeText}>{item.createdAt}</span>
                  </div>

                  <p
                    style={{
                      ...styles.cardMessage,
                      ...(isMobile ? styles.cardMessageMobile : {}),
                    }}
                  >
                    {item.message}
                  </p>

                  {item.purchaseData && (
                    <div
                      style={{
                        ...styles.metaBox,
                        ...(isMobile ? styles.metaBoxMobile : {}),
                      }}
                    >
                      <span style={styles.metaText}>
                        رقم المرجع: {item.purchaseData.referenceId}
                      </span>
                      <span style={styles.metaText}>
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
                    style={{
                      ...styles.cardFooter,
                      ...(isMobile ? styles.cardFooterMobile : {}),
                    }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <span style={styles.statusLabel}>
                      {item.isRead
                        ? 'مقروء (محفوظ في السجل)'
                        : 'جديد — انقر لفتحه وتصفير العداد'}
                    </span>

                    <div
                      style={{
                        ...styles.buttonsGroup,
                        ...(isMobile ? styles.buttonsGroupMobile : {}),
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => handleOpenNotification(item)}
                        style={{
                          ...styles.detailBtn,
                          ...(isMobile ? styles.cardActionBtnMobile : {}),
                        }}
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
                            ...(isMobile ? styles.cardActionBtnMobile : {}),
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

        <aside
          style={{
            ...styles.sideColumn,
            ...(isMobile ? styles.sideColumnMobile : {}),
          }}
        >
          <div
            style={{
              ...styles.panel,
              ...(isMobile ? styles.panelMobile : {}),
            }}
          >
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
                      <div style={styles.cartItemInfo}>
                        <div style={styles.cartItemName}>{ci.name}</div>
                        <div style={styles.cartItemMeta}>
                          الكمية: {ci.quantity} × {ci.unitPrice} ج.م
                        </div>
                      </div>
                      <strong style={styles.cartItemTotal}>
                        {ci.quantity * ci.unitPrice} ج.م
                      </strong>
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
            <div
              style={{
                ...styles.panel,
                ...(isMobile ? styles.panelMobile : {}),
              }}
            >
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
                      whiteSpace: 'normal',
                      wordBreak: 'break-word',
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
    width: '100%',
    maxWidth: 1120,
    margin: '0 auto',
    padding: 24,
    boxSizing: 'border-box',
    overflowX: 'hidden',
    fontFamily: 'system-ui, -apple-system, sans-serif',
    color: '#0f172a',
    backgroundColor: '#f8fafc',
    minHeight: '100vh',
  },
  pageMobile: {
    padding: '12px 10px 88px',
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
    width: '100%',
    maxWidth: '100%',
    boxSizing: 'border-box',
  },
  headerMobile: {
    padding: 12,
    gap: 10,
    marginBottom: 14,
  },
  headerTextWrap: {
    flex: '1 1 240px',
    minWidth: 0,
    maxWidth: '100%',
  },
  title: {
    margin: 0,
    fontSize: 22,
    fontWeight: 700,
    wordBreak: 'break-word',
  },
  titleMobile: {
    fontSize: 17,
  },
  subtitle: {
    margin: '6px 0 0',
    fontSize: 14,
    color: '#475569',
    lineHeight: 1.5,
    wordBreak: 'break-word',
  },
  subtitleMobile: {
    fontSize: 12.5,
  },
  headerActions: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    flexWrap: 'wrap',
    maxWidth: '100%',
  },
  headerActionsMobile: {
    width: '100%',
    gap: 6,
  },
  headerActionBtnMobile: {
    flex: '1 1 auto',
    fontSize: 12,
    padding: '7px 10px',
    whiteSpace: 'normal',
    textAlign: 'center',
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
    maxWidth: '100%',
  },
  badge: {
    backgroundColor: '#dc2626',
    color: '#ffffff',
    borderRadius: 999,
    padding: '2px 8px',
    fontSize: 12,
    fontWeight: 700,
  },
  badgeZero: {
    backgroundColor: '#e2e8f0',
    color: '#475569',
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
    boxSizing: 'border-box',
  },
  ghostBtn: {
    padding: '8px 12px',
    borderRadius: 8,
    border: '1px solid #e2e8f0',
    backgroundColor: '#f8fafc',
    color: '#475569',
    cursor: 'pointer',
    fontSize: 13,
    boxSizing: 'border-box',
  },
  banner: {
    padding: '12px 16px',
    borderRadius: 10,
    marginBottom: 18,
    fontWeight: 600,
    fontSize: 14,
    width: '100%',
    maxWidth: '100%',
    boxSizing: 'border-box',
    wordBreak: 'break-word',
  },
  bannerMobile: {
    padding: '10px 12px',
    fontSize: 12.5,
    marginBottom: 12,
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
    width: '100%',
    maxWidth: '100%',
  },
  layoutMobile: {
    display: 'flex',
    flexDirection: 'column',
    gap: 14,
    width: '100%',
    maxWidth: '100%',
  },
  mainColumn: {
    gridColumn: 'span 2',
    minWidth: 0,
    width: '100%',
    maxWidth: '100%',
  },
  mainColumnMobile: {
    gridColumn: 'auto',
    width: '100%',
    maxWidth: '100%',
    minWidth: 0,
  },
  sideColumn: {
    display: 'flex',
    flexDirection: 'column',
    gap: 16,
    minWidth: 0,
    width: '100%',
    maxWidth: '100%',
  },
  sideColumnMobile: {
    width: '100%',
    maxWidth: '100%',
    minWidth: 0,
    gap: 12,
  },
  tabsBar: {
    display: 'flex',
    gap: 8,
    marginBottom: 14,
    flexWrap: 'wrap',
    width: '100%',
    maxWidth: '100%',
    boxSizing: 'border-box',
  },
  tabsBarMobile: {
    gap: 6,
    marginBottom: 12,
  },
  tabBtn: {
    padding: '8px 14px',
    borderRadius: 8,
    border: '1px solid #cbd5e1',
    backgroundColor: '#ffffff',
    cursor: 'pointer',
    fontWeight: 600,
    fontSize: 13,
    boxSizing: 'border-box',
  },
  tabBtnMobile: {
    flex: '1 1 auto',
    minWidth: 0,
    padding: '7px 8px',
    fontSize: 11.5,
    whiteSpace: 'normal',
    wordBreak: 'break-word',
    textAlign: 'center',
    lineHeight: 1.3,
  },
  activeTabBtn: {
    backgroundColor: '#0f172a',
    color: '#ffffff',
    borderColor: '#0f172a',
  },
  list: {
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
    width: '100%',
    maxWidth: '100%',
  },
  card: {
    borderRadius: 12,
    padding: 18,
    border: '1px solid #e2e8f0',
    transition: 'all 0.2s ease',
    cursor: 'pointer',
    width: '100%',
    maxWidth: '100%',
    boxSizing: 'border-box',
    overflow: 'hidden',
  },
  cardMobile: {
    padding: 12,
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
    width: '100%',
    maxWidth: '100%',
  },
  cardTopMobile: {
    flexWrap: 'wrap',
    alignItems: 'flex-start',
    gap: 6,
  },
  titleRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    minWidth: 0,
    flex: '1 1 180px',
    maxWidth: '100%',
  },
  unreadDot: {
    width: 9,
    height: 9,
    minWidth: 9,
    borderRadius: '50%',
    backgroundColor: '#2563eb',
    display: 'inline-block',
  },
  cardTitle: {
    margin: 0,
    fontSize: 16,
    fontWeight: 700,
    wordBreak: 'break-word',
    overflowWrap: 'break-word',
    minWidth: 0,
  },
  cardTitleMobile: {
    fontSize: 14.5,
    lineHeight: 1.4,
  },
  timeText: {
    fontSize: 12,
    color: '#64748b',
    flexShrink: 0,
  },
  cardMessage: {
    margin: '10px 0',
    fontSize: 14,
    lineHeight: 1.6,
    color: '#334155',
    wordBreak: 'break-word',
    overflowWrap: 'break-word',
    maxWidth: '100%',
  },
  cardMessageMobile: {
    fontSize: 13,
    lineHeight: 1.55,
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
    width: '100%',
    maxWidth: '100%',
    boxSizing: 'border-box',
  },
  metaBoxMobile: {
    flexDirection: 'column',
    gap: 6,
    padding: '8px 10px',
    fontSize: 11.5,
  },
  metaText: {
    wordBreak: 'break-word',
    overflowWrap: 'break-word',
    maxWidth: '100%',
  },
  reactivatedTag: {
    color: '#15803d',
    fontWeight: 700,
    wordBreak: 'break-word',
  },
  cardFooter: {
    display: 'flex',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
    marginTop: 8,
    width: '100%',
    maxWidth: '100%',
  },
  cardFooterMobile: {
    flexDirection: 'column',
    alignItems: 'stretch',
    gap: 8,
  },
  statusLabel: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: 500,
    wordBreak: 'break-word',
  },
  buttonsGroup: {
    display: 'flex',
    gap: 8,
    flexWrap: 'wrap',
    maxWidth: '100%',
  },
  buttonsGroupMobile: {
    width: '100%',
    flexDirection: 'column',
    gap: 8,
  },
  cardActionBtnMobile: {
    width: '100%',
    maxWidth: '100%',
    minWidth: 0,
    whiteSpace: 'normal',
    wordBreak: 'break-word',
    textAlign: 'center',
    padding: '9px 12px',
    fontSize: 12.5,
    lineHeight: 1.35,
    boxSizing: 'border-box',
  },
  detailBtn: {
    padding: '7px 12px',
    borderRadius: 8,
    border: '1px solid #cbd5e1',
    backgroundColor: '#ffffff',
    cursor: 'pointer',
    fontSize: 13,
    fontWeight: 600,
    boxSizing: 'border-box',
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
    boxSizing: 'border-box',
  },
  disabledBtn: { opacity: 0.6, cursor: 'not-allowed' },
  panel: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 18,
    border: '1px solid #e2e8f0',
    width: '100%',
    maxWidth: '100%',
    boxSizing: 'border-box',
  },
  panelMobile: {
    padding: 12,
  },
  panelHeaderRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  panelTitle: {
    margin: '0 0 12px',
    fontSize: 16,
    fontWeight: 700,
    wordBreak: 'break-word',
  },
  detailTitle: {
    margin: '0 0 6px',
    fontWeight: 700,
    fontSize: 15,
    wordBreak: 'break-word',
  },
  closeBtn: {
    border: 'none',
    backgroundColor: '#f1f5f9',
    padding: '4px 10px',
    borderRadius: 6,
    cursor: 'pointer',
    fontSize: 12,
    flexShrink: 0,
  },
  emptyText: {
    margin: 0,
    fontSize: 13,
    color: '#64748b',
    lineHeight: 1.6,
    wordBreak: 'break-word',
  },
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
    gap: 8,
    paddingBottom: 8,
    borderBottom: '1px solid #f1f5f9',
  },
  cartItemInfo: {
    minWidth: 0,
    flex: 1,
  },
  cartItemName: {
    fontSize: 14,
    fontWeight: 600,
    wordBreak: 'break-word',
  },
  cartItemMeta: {
    fontSize: 12,
    color: '#64748b',
  },
  cartItemTotal: {
    flexShrink: 0,
  },
  cartTotalRow: {
    display: 'flex',
    justifyContent: 'space-between',
    marginTop: 12,
    paddingTop: 10,
    borderTop: '2px solid #e2e8f0',
    fontSize: 15,
  },
};
