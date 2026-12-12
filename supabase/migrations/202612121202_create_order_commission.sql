CREATE OR REPLACE FUNCTION public.create_order(p_customer_name text, p_customer_phone text, p_delivery_address text, p_governorate_id text, p_delivery_fee numeric DEFAULT NULL::numeric, p_payment_method text DEFAULT NULL::text, p_latitude double precision DEFAULT NULL::double precision, p_longitude double precision DEFAULT NULL::double precision, p_items jsonb DEFAULT NULL::jsonb, p_delivery_area text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_gov text;
  v_order_id uuid;
  v_token uuid;
  v_item jsonb;
  v_qty int;
  v_price numeric;
  v_name text;
  v_pid text;
  v_img text;
  v_section text;
  v_pct numeric;
  v_item_commission numeric;
  v_products_total numeric := 0;
  v_commission_total numeric := 0;
  v_service_fee numeric := 0;
  v_service_units int := 0;
  v_uncategorized text[] := '{}';
  v_rate numeric := 0;
  v_fee numeric;
  v_rule_id uuid;
  v_rule_area text;
  v_payment text := coalesce(nullif(trim(p_payment_method), ''), 'cash_on_delivery');
  v_area text := btrim(coalesce(p_delivery_area, ''));
begin
  if coalesce(trim(p_customer_name), '') = ''
     or coalesce(trim(p_customer_phone), '') = ''
     or coalesce(trim(p_delivery_address), '') = '' then
    raise exception 'missing_fields';
  end if;

  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'empty_order';
  end if;

  select id into v_gov
    from public.governorates
   where id = p_governorate_id and active = true;
  if v_gov is null then
    raise exception 'governorate_unresolved';
  end if;

  if v_area = '' then
    raise exception 'delivery_area_required';
  end if;

  select r.id, r.area_name, r.flat_fee
    into v_rule_id, v_rule_area, v_fee
    from public.delivery_fee_rules r
   where r.rule_type = 'area'
     and r.is_active = true
     and r.flat_fee > 0
     and lower(btrim(r.area_name)) = lower(v_area)
   limit 1;

  if v_rule_id is null then
    raise exception 'no_delivery_for_area';
  end if;

  if v_fee is null or v_fee <= 0 then
    raise exception 'no_delivery_for_area';
  end if;

  -- المرور الأول: السعر من الكتالوج، والعمولة من الدالة المركزية لكل بند لوحده.
  -- رسوم التوصيل مش داخلة في وعاء العمولة خالص.
  for v_item in select * from jsonb_array_elements(p_items) loop
    v_qty := coalesce((v_item ->> 'quantity')::int, 0);
    v_pid := nullif(btrim(coalesce(v_item ->> 'product_id', '')), '');
    if v_pid is null then
      raise exception 'product_required';
    end if;
    if v_qty < 1 or v_qty > 99 then
      raise exception 'bad_quantity';
    end if;
    select p.price, p.name, p.section into v_price, v_name, v_section
      from public.catalog_products p
     where p.id = v_pid and p.status = 'active';
    if v_price is null or v_price <= 0 then
      raise exception 'unknown_product:%', v_pid;
    end if;
    v_products_total := v_products_total + (v_qty * v_price);
    v_service_fee := v_service_fee + public.service_fee_for(v_price, v_qty);
    if v_price > 100 then v_service_units := v_service_units + v_qty; end if;
    v_pct := public.commission_percent_for(v_pid);
    if v_pct is null then
      v_uncategorized := array_append(v_uncategorized, v_pid);
    else
      v_commission_total := v_commission_total
        + round((v_qty * v_price) * v_pct / 100.0, 2);
    end if;
  end loop;

  if v_products_total <= 0 then
    raise exception 'empty_order';
  end if;

  v_commission_total := round(v_commission_total, 2);
  -- النسبة المعروضة على الطلب = المتوسط المرجح الفعلي (بتتحفظ وقت الطلب).
  v_rate := case when v_products_total > 0
                 then round(v_commission_total / v_products_total * 100.0, 4)
                 else 0 end;

  insert into public.orders (
    customer_id, status, customer_name, customer_phone, delivery_address,
    delivery_latitude, delivery_longitude, products_total, delivery_fee,
    commission_rate, platform_commission, merchant_net, courier_due,
    service_fee, service_fee_units,
    payment_method, governorate_id,
    delivery_fee_rule_id, delivery_fee_rule_type, delivery_fee_area, delivery_fee_calculated_at
  ) values (
    null, 'pending', trim(p_customer_name), trim(p_customer_phone),
    trim(p_delivery_address), p_latitude, p_longitude, v_products_total,
    v_fee, v_rate, v_commission_total, v_products_total - v_commission_total, v_fee,
    v_service_fee, v_service_units,
    v_payment, v_gov,
    v_rule_id, 'area', v_rule_area, now()
  )
  returning id, customer_token into v_order_id, v_token;

  -- المرور التاني: بنود الطلب بنسبتها وقيمتها محفوظة زي ما كانت وقت الطلب.
  for v_item in select * from jsonb_array_elements(p_items) loop
    v_qty := coalesce((v_item ->> 'quantity')::int, 0);
    v_pid := nullif(btrim(coalesce(v_item ->> 'product_id', '')), '');
    select p.price, p.name, p.image, p.section into v_price, v_name, v_img, v_section
      from public.catalog_products p
     where p.id = v_pid and p.status = 'active';
    v_pct := public.commission_percent_for(v_pid);
    v_item_commission := case when v_pct is null then 0
                               else round((v_qty * v_price) * v_pct / 100.0, 2) end;
    insert into public.order_items (
      order_id, product_id, product_code, product_name, image_url, unit_price, quantity, line_total,
      product_section, commission_category_id, commission_percent, commission_amount
    ) values (
      v_order_id,
      null,
      v_pid,
      v_name,
      v_img,
      v_price,
      v_qty,
      v_price * v_qty,
      v_section,
      public.commission_category_for(v_pid),
      v_pct,
      v_item_commission
    );
  end loop;

  -- قيود العمولة: بتتسجل وقت الطلب لكل طرف، والرصيد بعد كل حركة.
  -- طول ما النسب صفر مفيش قيود أصلاً.
  if v_commission_total > 0 then
    declare
      v_store uuid;
      v_courier uuid;
      v_item_row record;
    begin
      select merchant_store_id, courier_id into v_store, v_courier from public.orders where id = v_order_id;
      for v_item_row in
        select id, commission_amount from public.order_items
         where order_id = v_order_id and coalesce(commission_amount,0) > 0
      loop
        if v_store is not null then
          perform public.post_commission_entry('merchant', v_store::text, v_order_id, v_item_row.id, v_item_row.commission_amount, 'charge', null, 'عمولة على منتج في الطلب');
        end if;
        if v_courier is not null then
          perform public.post_commission_entry('courier', v_courier::text, v_order_id, v_item_row.id, 0, 'charge', null, null);
        end if;
      end loop;
    end;
  end if;

  begin
    perform net.http_post(
      url := (select value from private.app_config where key = 'push_url'),
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'x-push-key', (select value from private.app_config where key = 'push_key')
      ),
      body := jsonb_build_object(
        'title', 'أوردر جديد',
        'body', 'أوردر بـ ' || round(v_products_total + v_fee, 2)::text || ' جنيه — ' || trim(p_customer_name),
        'url', '/enter/admin/activity',
        'tag', 'order-' || v_order_id::text
      ),
      timeout_milliseconds := 3000
    );
  exception when others then
    null;
  end;

  return jsonb_build_object(
    'order_id', v_order_id,
    'customer_token', v_token,
    'products_total', v_products_total,
    'delivery_fee', v_fee,
    'platform_commission', v_commission_total,
    'commission_rate', v_rate,
    'merchant_net', v_products_total - v_commission_total,
    'courier_due', v_fee,
    'service_fee', v_service_fee,
    'service_fee_units', v_service_units,
    'uncategorized_products', to_jsonb(v_uncategorized),
    'delivery_fee_rule_id', v_rule_id,
    'delivery_fee_rule_type', 'area',
    'delivery_fee_area', v_rule_area,
    'total', v_products_total + v_fee + v_service_fee,
    'governorate_id', v_gov
  );
end;
$function$;
