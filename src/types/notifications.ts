export type NotificationCategory = 'abandoned_cart' | 'order_expired' | 'promo' | 'system';

export interface PurchaseItem {
  id: string;
  name: string;
  quantity: number;
  unitPrice: number;
  inStock: boolean;
}

export interface PurchaseContextData {
  referenceId: string;
  items: PurchaseItem[];
  currency: string;
  reactivatedAt?: string;
}

export interface CustomerNotification {
  id: string;
  title: string;
  message: string;
  category: NotificationCategory;
  createdAt: string;
  isRead: boolean;
  canReactivatePurchase: boolean;
  purchaseData?: PurchaseContextData;
}

export interface ReactivationResult {
  success: boolean;
  message: string;
  adjustedItems?: PurchaseItem[];
}
