import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CustomerNotification,
  PurchaseItem,
  ReactivationResult,
} from '../types/notifications';

const STORAGE_KEY = 'customer_notifications_v1';

const INITIAL_NOTIFICATIONS: CustomerNotification[] = [
  {
    id: 'notif-101',
    title: 'لم تكتمل عملية الشراء في سلتك',
    message:
      'توقفت عملية الدفع قبل التأكيد. يمكنك إعادة تنشيط الطلب ومتابعة إتمامه بضغطة واحدة.',
    category: 'abandoned_cart',
    createdAt: 'منذ 15 دقيقة',
    isRead: false,
    canReactivatePurchase: true,
    purchaseData: {
      referenceId: 'ORD-88421',
      currency: 'ج.م',
      items: [
        {
          id: 'p-1',
          name: 'باقة قهوة مختصة (500 جم)',
          quantity: 2,
          unitPrice: 320,
          inStock: true,
        },
        {
          id: 'p-2',
          name: 'مطحنة يدوية ستانلس',
          quantity: 1,
          unitPrice: 850,
          inStock: true,
        },
      ],
    },
  },
  {
    id: 'notif-102',
    title: 'انتهت مهلة حجز طلب سابق',
    message:
      'تم إيقاف طلبك السابق لانتهاء وقت الدفع، ولا تزال المنتجات متاحة لإعادة التنشيط.',
    category: 'order_expired',
    createdAt: 'أمس • 08:30 م',
    isRead: false,
    canReactivatePurchase: true,
    purchaseData: {
      referenceId: 'ORD-88390',
      currency: 'ج.م',
      items: [
        {
          id: 'p-3',
          name: 'طقم أكواب زجاج مزدوج (قطعتان)',
          quantity: 1,
          unitPrice: 410,
          inStock: true,
        },
        {
          id: 'p-4',
          name: 'ميزان رقمي للقهوة',
          quantity: 1,
          unitPrice: 690,
          inStock: false,
        },
      ],
    },
  },
  {
    id: 'notif-103',
    title: 'تأكيد استلام فاتورتك الإلكترونية',
    message:
      'تم إصدار الفاتورة الضريبية لطلبك الأخير وهي متاحة للمراجعة في سجل الحساب.',
    category: 'system',
    createdAt: 'قبل 3 أيام',
    isRead: true,
    canReactivatePurchase: false,
  },
];

async function validateAndReactivatePurchase(
  items: PurchaseItem[]
): Promise<ReactivationResult> {
  await new Promise((resolve) => setTimeout(resolve, 500));

  const availableItems = items.filter((item) => item.inStock);
  const outOfStockItems = items.filter((item) => !item.inStock);

  if (availableItems.length === 0) {
    return {
      success: false,
      message: 'عذراً، جميع الأصناف المرتبطة بعملية الشراء غير متوفرة حالياً.',
    };
  }

  if (outOfStockItems.length > 0) {
    const skippedNames = outOfStockItems.map((i) => i.name).join('، ');
    return {
      success: true,
      adjustedItems: availableItems,
      message: `تمت إعادة تنشيط الأصناف المتوفرة إلى السلة، وتم استبعاد غير المتوفر مؤقتاً: ${skippedNames}.`,
    };
  }

  return {
    success: true,
    adjustedItems: availableItems,
    message: 'تمت إعادة تنشيط عملية الشراء بنجاح وإعادة الأصناف إلى سلتك.',
  };
}

function loadInitialNotifications(): CustomerNotification[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_NOTIFICATIONS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : INITIAL_NOTIFICATIONS;
  } catch {
    return INITIAL_NOTIFICATIONS;
  }
}

export function useCustomerNotifications() {
  const [notifications, setNotifications] = useState<CustomerNotification[]>(
    loadInitialNotifications
  );
  const [activeCartItems, setActiveCartItems] = useState<PurchaseItem[]>([]);
  const [reactivatingId, setReactivatingId] = useState<string | null>(null);
  const [statusBanner, setStatusBanner] = useState<{
    type: 'success' | 'warning' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(notifications));
    } catch {
      // تجاهل أخطاء التخزين المحلي
    }
  }, [notifications]);

  // إزالة/تصفير العداد تلقائياً عند قراءة كل الإشعارات
  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.isRead).length,
    [notifications]
  );

  // إزالة رقم إشعار محدد بعد فتحه
  const markAsRead = useCallback((notificationId: string) => {
    setNotifications((prev) =>
      prev.map((item) =>
        item.id === notificationId && !item.isRead
          ? { ...item, isRead: true }
          : item
      )
    );
  }, []);

  // إزالة العداد بالكامل عند الرغبة في تصفيره
  const clearAllUnreadBadges = useCallback(() => {
    setNotifications((prev) =>
      prev.map((item) => (item.isRead ? item : { ...item, isRead: true }))
    );
  }, []);

  // إعادة تنشيط عملية الشراء مع إبقاء الإشعار في صفحة العميل
  const reactivatePurchase = useCallback(
    async (notificationId: string) => {
      const target = notifications.find((n) => n.id === notificationId);
      if (!target || !target.purchaseData || reactivatingId) return;

      markAsRead(notificationId);
      setReactivatingId(notificationId);
      setStatusBanner(null);

      try {
        const result = await validateAndReactivatePurchase(
          target.purchaseData.items
        );

        if (!result.success || !result.adjustedItems) {
          setStatusBanner({ type: 'error', text: result.message });
          return;
        }

        setActiveCartItems((prevCart) => {
          const merged = [...prevCart];
          for (const incoming of result.adjustedItems!) {
            const existingIndex = merged.findIndex((m) => m.id === incoming.id);
            if (existingIndex >= 0) {
              merged[existingIndex] = {
                ...merged[existingIndex],
                quantity: merged[existingIndex].quantity + incoming.quantity,
              };
            } else {
              merged.push({ ...incoming });
            }
          }
          return merged;
        });

        setNotifications((prev) =>
          prev.map((item) =>
            item.id === notificationId
              ? {
                  ...item,
                  isRead: true,
                  purchaseData: item.purchaseData
                    ? {
                        ...item.purchaseData,
                        reactivatedAt: new Date().toLocaleTimeString('ar-EG', {
                          hour: '2-digit',
                          minute: '2-digit',
                        }),
                      }
                    : undefined,
                }
              : item
          )
        );

        setStatusBanner({
          type: result.message.includes('استبعاد') ? 'warning' : 'success',
          text: result.message,
        });
      } finally {
        setReactivatingId(null);
      }
    },
    [notifications, reactivatingId, markAsRead]
  );

  const resetDemoData = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setNotifications(INITIAL_NOTIFICATIONS);
    setActiveCartItems([]);
    setStatusBanner(null);
  }, []);

  return {
    notifications,
    unreadCount,
    activeCartItems,
    reactivatingId,
    statusBanner,
    markAsRead,
    clearAllUnreadBadges,
    reactivatePurchase,
    resetDemoData,
  };
}

