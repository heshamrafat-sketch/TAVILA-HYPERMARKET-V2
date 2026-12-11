// src/services/orders.ts
// كتابة الطلب من المتجر عن طريق السيرفر. الزائر ما بيكتبش في orders مباشرة:
// الدالة create_order بتتحقق من المحافظة والبنود وبتعيد حساب الإجمالي،
// وبترجع توكن للعميل يقدر يشوف بيه طلبه هو بس.
import { hasConfiguredSupabase, supabase } from '../lib/supabase';
import { readGeo } from '../city/geo';
import { fetchActiveGovernorates } from './serviceRequests';

export type OrderLineInput = {
  product_name: string;
  unit_price: number;
  quantity: number;
  product_id?: string | null;
  image_url?: string | null;
};

export type SubmitOrderInput = {
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  governorateId: string;
  deliveryFee: number;
  /** اسم منطقة التوصيل، أو null للرسوم الافتراضية للمحافظة. */
  deliveryArea?: string | null;
  paymentMethod: string;
  latitude?: number | null;
  longitude?: number | null;
  items: OrderLineInput[];
};

export type SubmitOrderResult =
  | { ok: true; orderId: string; token: string; total: number }
  | { ok: false; reason: string };

// طرق الدفع المسموحة في قاعدة البيانات، والواجهة بتكتبها بالعربي.
export const toDbPaymentMethod = (label: string): string => {
  const text = (label || '').toLowerCase();
  if (text.includes('محفظة') || text.includes('wallet')) return 'wallet';
  if (text.includes('تحويل') || text.includes('bank')) return 'bank_transfer';
  if (text.includes('كارت') || text.includes('card') || text.includes('إلكترون')) return 'card';
  return 'cash_on_delivery';
};

// المحافظة اللي الطلب بيتسجل عليها: لو فيه محافظة شغالة واحدة، هي؛ لو أكتر،
// بنطابق اسم المدينة، ولو مفيش مطابقة بنرجع null عشان الطلب يفشل بوضوح.
export const resolveOrderGovernorateId = async (
  cityName?: string
): Promise<string | null> => {
  const active = await fetchActiveGovernorates();
  if (active.length === 0) return null;
  if (active.length === 1) return active[0].id;
  const geo = readGeo();
  const city = geo.cities.find((item) => item.name === cityName);
  if (!city) return null;
  return active.some((gov) => gov.id === city.governorateId)
    ? city.governorateId
    : null;
};

export const submitOrder = async (
  input: SubmitOrderInput
): Promise<SubmitOrderResult> => {
  if (!hasConfiguredSupabase) return { ok: false, reason: 'not_configured' };
  try {
    const { data, error } = await supabase.rpc('create_order', {
      p_customer_name: input.customerName,
      p_customer_phone: input.customerPhone,
      p_delivery_address: input.deliveryAddress,
      p_governorate_id: input.governorateId,
      // الرسوم بقت من السيرفر: بنبعت المنطقة بس، ومفيش p_delivery_fee.
      p_delivery_area: input.deliveryArea,
      p_payment_method: toDbPaymentMethod(input.paymentMethod),
      p_latitude: input.latitude ?? null,
      p_longitude: input.longitude ?? null,
      p_items: input.items,
    });
    if (error) return { ok: false, reason: error.message };
    const payload = (data || {}) as {
      order_id?: string;
      customer_token?: string;
      total?: number;
    };
    if (!payload.order_id || !payload.customer_token) {
      return { ok: false, reason: 'no_order_returned' };
    }
    return {
      ok: true,
      orderId: payload.order_id,
      token: payload.customer_token,
      total: Number(payload.total ?? 0),
    };
  } catch (err) {
    return { ok: false, reason: err instanceof Error ? err.message : 'network' };
  }
};

// قراءة الطلب للعميل بتوكنه، من غير ما يبقى له حساب.
export const getOrderForCustomer = async (
  orderId: string,
  token: string
): Promise<{ order: Record<string, unknown> | null; items: unknown[]; error: string | null }> => {
  if (!hasConfiguredSupabase) return { order: null, items: [], error: 'not_configured' };
  try {
    const { data, error } = await supabase.rpc('get_order_for_customer', {
      p_order_id: orderId,
      p_token: token,
    });
    if (error) return { order: null, items: [], error: error.message };
    const payload = (data || {}) as { order?: Record<string, unknown>; items?: unknown[] };
    return { order: payload.order ?? null, items: payload.items ?? [], error: null };
  } catch (err) {
    return { order: null, items: [], error: err instanceof Error ? err.message : 'network' };
  }
};
