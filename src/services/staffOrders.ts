// src/services/staffOrders.ts
// طلبات العملاء الحقيقية بين قاعدة البيانات واللوحة.
// القراءة للموظفين بس (Supabase Auth + RLS)، والنطاق بيتفلتر على السيرفر
// بعمود governorate_id، والفلتر في اللوحة زيادة احتياطية بس.
import { hasConfiguredSupabase, supabase } from '../lib/supabase';

export type StaffOrderRow = {
  id: string;
  status: string | null;
  customer_name: string | null;
  customer_phone: string | null;
  delivery_address: string | null;
  governorate_id: string | null;
  products_total: number | string | null;
  service_fee: number | string | null;
  delivery_fee: number | string | null;
  platform_commission: number | string | null;
  payment_method: string | null;
  created_at: string | null;
};

export type StaffOrderItemRow = {
  order_id: string;
  product_name: string | null;
  image_url: string | null;
  unit_price: number | string | null;
  quantity: number | string | null;
  line_total: number | string | null;
};

export type StaffOrdersResult = {
  orders: StaffOrderRow[];
  itemsByOrder: Record<string, StaffOrderItemRow[]>;
  error: string | null;
};

// حالات الطلب في قاعدة البيانات ← اللي بيشوفه الموظف.
// القايمة دي مطابقة لـ orders_status_check بالحرف، وأي حالة مش معروفة
// بتظهر زي ما هي، مش بتتترجم لتخمين.
export const ORDER_STATUS_LABELS: Record<string, string> = {
  pending: 'جديد',
  merchant_accepted: 'قبله التاجر',
  merchant_rejected: 'رفضه التاجر',
  preparing: 'قيد التجهيز',
  ready_for_pickup: 'جاهز للاستلام',
  courier_assigned: 'اتسند لمندوب',
  picked_up: 'استلمه المندوب',
  on_the_way: 'في الطريق',
  delivered: 'تم التسليم',
  cancelled: 'ملغي',
};

// الترتيب اللي الطلب بيمشي بيه على السيرفر. «ملغي» و«رفضه التاجر» بره
// المسار: بيتوقفوا وما بيتنقلوش لحالة تانية بالزر.
export const ORDER_STATUS_FLOW: string[] = [
  'pending',
  'merchant_accepted',
  'preparing',
  'ready_for_pickup',
  'courier_assigned',
  'picked_up',
  'on_the_way',
  'delivered',
];

export const statusLabel = (raw?: string | null): string => {
  if (!raw) return '—';
  return ORDER_STATUS_LABELS[raw] || raw;
};

export const dbStatusForLabel = (label: string): string | null => {
  const found = Object.keys(ORDER_STATUS_LABELS).find(
    (key) => ORDER_STATUS_LABELS[key] === label
  );
  return found || null;
};

export const PAYMENT_LABELS: Record<string, string> = {
  cash_on_delivery: 'الدفع عند الاستلام',
  card: 'بطاقة',
  wallet: 'محفظة إلكترونية',
  bank_transfer: 'تحويل بنكي',
};

export const paymentLabel = (raw?: string | null): string => {
  if (!raw) return '—';
  return PAYMENT_LABELS[raw] || raw;
};

// الإجمالي اللي العميل بيدفعه فعلاً: البضاعة + رسوم الخدمة + التوصيل.
// عمولة تافيلا مش جزء من إجمالي العميل، فمش داخلة هنا.
export const orderTotal = (row: StaffOrderRow): number =>
  Number(row.products_total || 0) +
  Number(row.service_fee || 0) +
  Number(row.delivery_fee || 0);

// رقم مختصر من الـ uuid عشان الموظف يقدر ينطقه في التليفون.
// مش رقم مخترع: هو أول ٨ حروف من نفس المعرّف اللي العميل بيشوفه.
export const shortRef = (id: string): string =>
  id ? id.replace(/-/g, '').slice(0, 8).toUpperCase() : '—';

export const fetchStaffOrders = async (
  governorateIds: string[] = [],
  limit = 200
): Promise<StaffOrdersResult> => {
  if (!hasConfiguredSupabase) {
    return { orders: [], itemsByOrder: {}, error: 'not_configured' };
  }
  try {
    let query = supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);
    if (governorateIds.length > 0) {
      query = query.in('governorate_id', governorateIds);
    }
    const { data, error } = await query;
    if (error) return { orders: [], itemsByOrder: {}, error: error.message };

    const orders = (data || []) as StaffOrderRow[];
    const itemsByOrder: Record<string, StaffOrderItemRow[]> = {};
    const ids = orders.map((row) => row.id).filter(Boolean);

    if (ids.length > 0) {
      const itemsResult = await supabase
        .from('order_items')
        .select('order_id,product_name,image_url,unit_price,quantity,line_total')
        .in('order_id', ids);
      if (itemsResult.error) {
        return { orders, itemsByOrder, error: itemsResult.error.message };
      }
      ((itemsResult.data || []) as StaffOrderItemRow[]).forEach((item) => {
        if (!itemsByOrder[item.order_id]) itemsByOrder[item.order_id] = [];
        itemsByOrder[item.order_id].push(item);
      });
    }

    return { orders, itemsByOrder, error: null };
  } catch (err) {
    return {
      orders: [],
      itemsByOrder: {},
      error: err instanceof Error ? err.message : 'network',
    };
  }
};

export const updateOrderStatus = async (
  orderId: string,
  label: string
): Promise<{ ok: boolean; reason?: string }> => {
  const dbStatus = dbStatusForLabel(label);
  if (!dbStatus) return { ok: false, reason: 'unknown_status' };
  if (!hasConfiguredSupabase) return { ok: false, reason: 'not_configured' };
  try {
    // select بعد التحديث عشان نعرف إن الصف اتغيّر فعلاً: من غير كده، لو
    // مفيش صلاحية تحديث، السيرفر بيرجع نجاح من غير ما يغيّر حاجة.
    const { data, error } = await supabase
      .from('orders')
      .update({ status: dbStatus, updated_at: new Date().toISOString() })
      .eq('id', orderId)
      .select('id');
    if (error) return { ok: false, reason: error.message };
    if (!data || data.length === 0) return { ok: false, reason: 'not_permitted' };
    return { ok: true };
  } catch (err) {
    return { ok: false, reason: err instanceof Error ? err.message : 'network' };
  }
};
