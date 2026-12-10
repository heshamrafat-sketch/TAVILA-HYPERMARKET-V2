-- supabase/orders_write.sql
-- كتابة الطلب من المتجر عن طريق السيرفر: الزائر ما بيكتبش في orders مباشرة،
-- بيكتب عن طريق create_order اللي بتتحقق وبتعيد حساب الإجمالي بنفسها.
--
-- ليه customer_id بقى nullable: العمود مربوط بـ profiles(id) اللي مربوط
-- بـ auth.users، والعميل في المتجر مش مسجل دخول. فبدل ما نعمل حساب وهمي لكل
-- عميل، الطلب الضيف بيتسجل بـ customer_id = null، وبياخد customer_token عشوائي
-- العميل بيستخدمه هو بس عشان يشوف طلبه. طلبات العملاء المسجلين لسه بتتسجل
-- بـ customer_id عادي، وسياسة القراءة القديمة بتاعتهم ما اتغيرتش.
--
-- قراءة الطلب للعميل: get_order_for_customer(p_order_id, p_token).
-- قراءة الطلبات للطاقم: نفس السياسات اللي كانت (admin / courier / merchant /
-- customer المسجل)، ومفيش أي سياسة قراءة للزائر على الجدول نفسه.

-- ===== 1) الأعمدة =====
alter table public.orders alter column customer_id drop not null;

alter table public.orders
  add column if not exists customer_token uuid not null default gen_random_uuid();

create index if not exists orders_customer_token_idx
  on public.orders (customer_token);

-- ===== 2) إنشاء الطلب =====
-- الإجماليات بتتحسب هنا من البنود، مش بتتاخد من العميل. الأسعار نفسها لسه
-- جاية من الواجهة لأن كتالوج المنتجات مش في قاعدة البيانات بعد؛ لما يوصل،
-- الخطوة اللي بعدها إن السعر يتقرا من جدول المنتجات هنا ونرفض أي فرق.
create or replace function public.create_order(
  p_customer_name text,
  p_customer_phone text,
  p_delivery_address text,
  p_governorate_id text,
  p_delivery_fee numeric,
  p_payment_method text,
  p_latitude double precision,
  p_longitude double precision,
  p_items jsonb
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_gov text;
  v_order_id uuid;
  v_token uuid;
  v_item jsonb;
  v_qty int;
  v_price numeric;
  v_name text;
  v_products_total numeric := 0;
  v_rate numeric := 0.15;
  v_commission numeric;
  v_fee numeric := coalesce(p_delivery_fee, 0);
  v_payment text := coalesce(nullif(trim(p_payment_method), ''), 'cash_on_delivery');
begin
  if coalesce(trim(p_customer_name), '') = ''
     or coalesce(trim(p_customer_phone), '') = ''
     or coalesce(trim(p_delivery_address), '') = '' then
    raise exception 'missing_fields';
  end if;

  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'empty_order';
  end if;

  if v_fee < 0 then
    raise exception 'bad_delivery_fee';
  end if;

  -- المحافظة لازم تكون موجودة وشغالة، زي طلبات الخدمة بالظبط.
  select id into v_gov
    from public.governorates
   where id = p_governorate_id and active = true;
  if v_gov is null then
    raise exception 'governorate_unresolved';
  end if;

  for v_item in select * from jsonb_array_elements(p_items) loop
    v_qty := coalesce((v_item ->> 'quantity')::int, 0);
    v_price := coalesce((v_item ->> 'unit_price')::numeric, 0);
    v_name := coalesce(trim(v_item ->> 'product_name'), '');
    if v_qty <= 0 or v_price < 0 or v_name = '' then
      raise exception 'bad_line';
    end if;
    v_products_total := v_products_total + (v_qty * v_price);
  end loop;

  if v_products_total <= 0 then
    raise exception 'empty_order';
  end if;

  v_commission := round(v_products_total * v_rate, 2);

  insert into public.orders (
    customer_id, status, customer_name, customer_phone, delivery_address,
    delivery_latitude, delivery_longitude, products_total, delivery_fee,
    commission_rate, platform_commission, merchant_net, courier_due,
    payment_method, governorate_id
  ) values (
    null, 'pending', trim(p_customer_name), trim(p_customer_phone),
    trim(p_delivery_address), p_latitude, p_longitude, v_products_total,
    v_fee, v_rate, v_commission, v_products_total - v_commission, v_fee,
    v_payment, v_gov
  )
  returning id, customer_token into v_order_id, v_token;

  for v_item in select * from jsonb_array_elements(p_items) loop
    insert into public.order_items (
      order_id, product_id, product_name, image_url, unit_price, quantity, line_total
    ) values (
      v_order_id,
      nullif(v_item ->> 'product_id', '')::uuid,
      trim(v_item ->> 'product_name'),
      nullif(v_item ->> 'image_url', ''),
      (v_item ->> 'unit_price')::numeric,
      (v_item ->> 'quantity')::int,
      ((v_item ->> 'unit_price')::numeric * (v_item ->> 'quantity')::int)
    );
  end loop;

  return jsonb_build_object(
    'order_id', v_order_id,
    'customer_token', v_token,
    'products_total', v_products_total,
    'delivery_fee', v_fee,
    'total', v_products_total + v_fee,
    'governorate_id', v_gov
  );
end;
$$;

revoke all on function public.create_order(
  text, text, text, text, numeric, text, double precision, double precision, jsonb
) from public;
grant execute on function public.create_order(
  text, text, text, text, numeric, text, double precision, double precision, jsonb
) to anon, authenticated;

-- ===== 3) قراءة العميل لطلبه =====
-- التوكن هو المفتاح: من غير توكن مطابق، الدالة بترجع not_found ومش بتقول
-- إن الطلب موجود أصلاً.
create or replace function public.get_order_for_customer(
  p_order_id uuid,
  p_token uuid
) returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_order jsonb;
  v_items jsonb;
begin
  select to_jsonb(o) into v_order
    from public.orders o
   where o.id = p_order_id
     and o.customer_token = p_token;

  if v_order is null then
    raise exception 'not_found';
  end if;

  select coalesce(jsonb_agg(to_jsonb(i) order by i.product_name), '[]'::jsonb)
    into v_items
    from public.order_items i
   where i.order_id = p_order_id;

  return jsonb_build_object('order', v_order, 'items', v_items);
end;
$$;

revoke all on function public.get_order_for_customer(uuid, uuid) from public;
grant execute on function public.get_order_for_customer(uuid, uuid) to anon, authenticated;
