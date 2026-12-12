-- الدالة الوحيدة اللي بتحسب العمولة. مفيش أي مكان تاني بيحسب بنفسه.
create or replace function public.commission_percent_for(p_product_id text)
returns numeric
language sql
stable
security definer
set search_path to 'public'
as $$
  with p as (
    select cp.section from public.catalog_products cp where cp.id = p_product_id
  )
  select coalesce(
    (select o.percent from public.commission_product_overrides o
      where o.product_id = p_product_id and o.is_active),
    (select c.percent from public.commission_section_map m
       join public.commission_categories c on c.id = m.category_id
      where m.section = (select section from p) and c.is_active)
  );
$$;

create or replace function public.commission_category_for(p_product_id text)
returns text
language sql
stable
security definer
set search_path to 'public'
as $$
  select m.category_id
    from public.catalog_products cp
    join public.commission_section_map m on m.section = cp.section
    join public.commission_categories c on c.id = m.category_id and c.is_active
   where cp.id = p_product_id;
$$;

-- المبلغ: نسبة الفئة على قيمة البند. لو المنتج مش متصنّف → null (مفيش عمولة عشوائية).
create or replace function public.commission_amount_for(p_product_id text, p_line_total numeric)
returns numeric
language sql
stable
security definer
set search_path to 'public'
as $$
  select case when public.commission_percent_for(p_product_id) is null then null
              else round(coalesce(p_line_total,0) * public.commission_percent_for(p_product_id) / 100.0, 2)
         end;
$$;

-- تعديل نسبة فئة (المدير العام أو الإدارة فقط) + سجل تعديل.
create or replace function public.set_commission_percent(
  p_category_id text,
  p_percent numeric,
  p_effective_from timestamptz default null,
  p_note text default null
) returns jsonb
language plpgsql
security definer
set search_path to 'public'
as $$
declare
  v_old numeric;
  v_actor uuid := auth.uid();
begin
  if not public.is_ops_staff() then
    raise exception 'forbidden';
  end if;
  if p_percent is null or p_percent < 0 or p_percent > 100 then
    raise exception 'bad_percent';
  end if;
  select percent into v_old from public.commission_categories where id = p_category_id;
  if v_old is null then
    raise exception 'unknown_category';
  end if;
  update public.commission_categories
     set percent = p_percent,
         effective_from = coalesce(p_effective_from, now()),
         updated_at = now(),
         updated_by = v_actor
   where id = p_category_id;
  insert into public.pricing_audit (kind, target, old_value, new_value, note, changed_by)
  values ('commission', p_category_id, v_old, p_percent, p_note, v_actor);
  return jsonb_build_object('ok', true, 'category_id', p_category_id, 'old_percent', v_old, 'new_percent', p_percent);
end;
$$;

create or replace function public.set_commission_category_active(p_category_id text, p_active boolean)
returns jsonb
language plpgsql
security definer
set search_path to 'public'
as $$
declare v_actor uuid := auth.uid(); v_old boolean;
begin
  if not public.is_ops_staff() then raise exception 'forbidden'; end if;
  select is_active into v_old from public.commission_categories where id = p_category_id;
  if v_old is null then raise exception 'unknown_category'; end if;
  update public.commission_categories set is_active = p_active, updated_at = now(), updated_by = v_actor where id = p_category_id;
  insert into public.pricing_audit (kind, target, old_value, new_value, note, changed_by)
  values ('commission_toggle', p_category_id, case when v_old then 1 else 0 end, case when p_active then 1 else 0 end, null, v_actor);
  return jsonb_build_object('ok', true, 'category_id', p_category_id, 'is_active', p_active);
end;
$$;

create or replace function public.add_commission_category(
  p_id text, p_name_ar text, p_name_en text, p_percent numeric
) returns jsonb
language plpgsql
security definer
set search_path to 'public'
as $$
declare v_actor uuid := auth.uid();
begin
  if not public.is_ops_staff() then raise exception 'forbidden'; end if;
  if coalesce(btrim(p_id),'') = '' or coalesce(btrim(p_name_ar),'') = '' then raise exception 'bad_input'; end if;
  if p_percent is null or p_percent < 0 or p_percent > 100 then raise exception 'bad_percent'; end if;
  insert into public.commission_categories (id, name_ar, name_en, percent, updated_by)
  values (p_id, p_name_ar, coalesce(nullif(btrim(p_name_en),''), p_name_ar), p_percent, v_actor);
  insert into public.pricing_audit (kind, target, old_value, new_value, note, changed_by)
  values ('commission_add', p_id, null, p_percent, p_name_ar, v_actor);
  return jsonb_build_object('ok', true, 'category_id', p_id);
end;
$$;

-- ربط تصنيف كتالوج بفئة (لما يضيف تصنيف جديد).
create or replace function public.set_commission_section_category(p_section text, p_category_id text)
returns jsonb
language plpgsql
security definer
set search_path to 'public'
as $$
declare v_actor uuid := auth.uid();
begin
  if not public.is_ops_staff() then raise exception 'forbidden'; end if;
  insert into public.commission_section_map (section, category_id) values (p_section, p_category_id)
  on conflict (section) do update set category_id = excluded.category_id;
  insert into public.pricing_audit (kind, target, note, changed_by)
  values ('commission', p_section, 'ربط التصنيف بالفئة ' || p_category_id, v_actor);
  return jsonb_build_object('ok', true);
end;
$$;

-- استثناء منتج واحد بقرار المدير، بسبب مسجّل.
create or replace function public.set_product_commission_override(
  p_product_id text, p_percent numeric, p_reason text, p_active boolean default true
) returns jsonb
language plpgsql
security definer
set search_path to 'public'
as $$
declare v_actor uuid := auth.uid(); v_old numeric;
begin
  if not public.is_ops_staff() then raise exception 'forbidden'; end if;
  if coalesce(btrim(p_reason),'') = '' then raise exception 'reason_required'; end if;
  if p_percent is null or p_percent < 0 or p_percent > 100 then raise exception 'bad_percent'; end if;
  select percent into v_old from public.commission_product_overrides where product_id = p_product_id;
  insert into public.commission_product_overrides (product_id, percent, reason, is_active, created_by, updated_at)
  values (p_product_id, p_percent, btrim(p_reason), p_active, v_actor, now())
  on conflict (product_id) do update
    set percent = excluded.percent, reason = excluded.reason, is_active = excluded.is_active, updated_at = now();
  insert into public.pricing_audit (kind, target, old_value, new_value, note, changed_by)
  values ('override', p_product_id, v_old, p_percent, btrim(p_reason), v_actor);
  return jsonb_build_object('ok', true);
end;
$$;

-- تعديل سعر منتج: بيتحفظ في السجل، والطلب القديم سعره محفوظ في بنوده.
create or replace function public.set_product_price(p_product_id text, p_price numeric, p_note text default null)
returns jsonb
language plpgsql
security definer
set search_path to 'public'
as $$
declare v_actor uuid := auth.uid(); v_old numeric;
begin
  if not public.is_ops_staff() then raise exception 'forbidden'; end if;
  if p_price is null or p_price <= 0 then raise exception 'bad_price'; end if;
  select price into v_old from public.catalog_products where id = p_product_id;
  if v_old is null then raise exception 'unknown_product'; end if;
  update public.catalog_products set price = p_price, updated_at = now(), updated_by = v_actor where id = p_product_id;
  insert into public.pricing_audit (kind, target, old_value, new_value, note, changed_by)
  values ('product_price', p_product_id, v_old, p_price, p_note, v_actor);
  return jsonb_build_object('ok', true, 'product_id', p_product_id, 'old_price', v_old, 'new_price', p_price);
end;
$$;

-- تعديل تفاصيل المنتج (الاسم/الوصف/الماركة/الحجم) — الصورة ليها دالة لوحدها.
create or replace function public.set_product_details(
  p_product_id text, p_name text default null, p_description text default null,
  p_brand text default null, p_size text default null
) returns jsonb
language plpgsql
security definer
set search_path to 'public'
as $$
declare v_actor uuid := auth.uid(); v_old jsonb; v_new jsonb;
begin
  if not public.is_ops_staff() then raise exception 'forbidden'; end if;
  select jsonb_build_object('name', name, 'description', description, 'brand', brand, 'size', size)
    into v_old from public.catalog_products where id = p_product_id;
  if v_old is null then raise exception 'unknown_product'; end if;
  update public.catalog_products
     set name = coalesce(nullif(btrim(p_name),''), name),
         description = coalesce(p_description, description),
         brand = coalesce(p_brand, brand),
         size = coalesce(p_size, size),
         updated_at = now(), updated_by = v_actor
   where id = p_product_id;
  select jsonb_build_object('name', name, 'description', description, 'brand', brand, 'size', size)
    into v_new from public.catalog_products where id = p_product_id;
  insert into public.pricing_audit (kind, target, note, changed_by)
  values ('product_price', p_product_id, 'تفاصيل المنتج: ' || v_old::text || ' → ' || v_new::text, v_actor);
  return jsonb_build_object('ok', true, 'before', v_old, 'after', v_new);
end;
$$;

create or replace function public.set_product_image(p_product_id text, p_url text)
returns jsonb
language plpgsql
security definer
set search_path to 'public'
as $$
declare v_actor uuid := auth.uid(); v_old text;
begin
  if not public.is_ops_staff() then raise exception 'forbidden'; end if;
  if coalesce(btrim(p_url),'') = '' then raise exception 'bad_url'; end if;
  select image into v_old from public.catalog_products where id = p_product_id;
  if v_old is null and not exists (select 1 from public.catalog_products where id = p_product_id) then
    raise exception 'unknown_product';
  end if;
  update public.catalog_products set image = p_url, updated_at = now(), updated_by = v_actor where id = p_product_id;
  insert into public.pricing_audit (kind, target, note, changed_by)
  values ('product_price', p_product_id, 'صورة المنتج: ' || coalesce(v_old,'(فاضية)') || ' → ' || p_url, v_actor);
  return jsonb_build_object('ok', true, 'old_image', v_old, 'new_image', p_url);
end;
$$;

create or replace function public.set_delivery_fee(p_rule_id uuid, p_fee numeric, p_note text default null)
returns jsonb
language plpgsql
security definer
set search_path to 'public'
as $$
declare v_actor uuid := auth.uid(); v_old numeric;
begin
  if not public.is_ops_staff() then raise exception 'forbidden'; end if;
  if p_fee is null or p_fee <= 0 then raise exception 'bad_fee'; end if;
  select flat_fee into v_old from public.delivery_fee_rules where id = p_rule_id;
  if v_old is null then raise exception 'unknown_rule'; end if;
  update public.delivery_fee_rules set flat_fee = p_fee, updated_at = now() where id = p_rule_id;
  insert into public.pricing_audit (kind, target, old_value, new_value, note, changed_by)
  values ('delivery_fee', p_rule_id::text, v_old, p_fee, p_note, v_actor);
  return jsonb_build_object('ok', true, 'old_fee', v_old, 'new_fee', p_fee);
end;
$$;

-- معاينة تأثير نسبة جديدة قبل اعتمادها: أمثلة منتجات + أثر على مبيعات آخر فترة.
create or replace function public.commission_impact_preview(p_category_id text, p_percent numeric)
returns jsonb
language plpgsql
security definer
set search_path to 'public'
as $$
declare
  v_old numeric;
  v_samples jsonb;
  v_orders int;
  v_sales numeric;
  v_old_amount numeric;
  v_new_amount numeric;
begin
  if not public.is_ops_staff() then raise exception 'forbidden'; end if;
  select percent into v_old from public.commission_categories where id = p_category_id;
  if v_old is null then raise exception 'unknown_category'; end if;

  select jsonb_agg(jsonb_build_object('id', id, 'name', name, 'price', price,
         'commission_now', round(price * v_old / 100.0, 2),
         'commission_after', round(price * p_percent / 100.0, 2)))
    into v_samples
    from (select cp.id, cp.name, cp.price
            from public.catalog_products cp
            join public.commission_section_map m on m.section = cp.section
           where m.category_id = p_category_id and cp.status = 'active'
           order by cp.price desc limit 5) s;

  select count(distinct oi.order_id), coalesce(sum(oi.line_total),0)
    into v_orders, v_sales
    from public.order_items oi
    join public.commission_section_map m on m.section = oi.product_section
   where m.category_id = p_category_id
     and oi.order_id in (select id from public.orders where created_at >= now() - interval '30 days');

  v_old_amount := round(coalesce(v_sales,0) * v_old / 100.0, 2);
  v_new_amount := round(coalesce(v_sales,0) * p_percent / 100.0, 2);

  return jsonb_build_object(
    'category_id', p_category_id,
    'current_percent', v_old,
    'proposed_percent', p_percent,
    'samples', coalesce(v_samples, '[]'::jsonb),
    'last_30_days_orders', v_orders,
    'last_30_days_products_value', v_sales,
    'commission_now', v_old_amount,
    'commission_after', v_new_amount,
    'difference', round(v_new_amount - v_old_amount, 2)
  );
end;
$$;

-- المنتجات اللي من غير تصنيف معروف: بتظهر للإدارة بدل ما تتحسب عليها عمولة عشوائية.
create or replace function public.uncategorized_products()
returns table (id text, name text, section text, price numeric)
language sql
stable
security definer
set search_path to 'public'
as $$
  select cp.id, cp.name, cp.section, cp.price
    from public.catalog_products cp
   where cp.status = 'active'
     and not exists (
       select 1 from public.commission_section_map m
         join public.commission_categories c on c.id = m.category_id and c.is_active
        where m.section = cp.section)
   order by cp.name;
$$;
