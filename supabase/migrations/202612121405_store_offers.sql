-- عروض المتاجر: كل سعر جاي من متجر، بمصدره وتاريخ أخذه.
-- قاعدة العرض: مفيش سعر على الموقع من غير source_url وcaptured_at.
create table if not exists public.store_offers (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.merchant_stores(id) on delete cascade,
  branch text,
  product_id text references public.catalog_products(id) on delete set null,
  match_status text not null default 'none' check (match_status in ('confirmed','candidate','none')),
  match_note text,
  product_name_raw text not null,
  brand text,
  size text,
  barcode text,
  price_current numeric check (price_current is null or price_current >= 0),
  price_offer numeric check (price_offer is null or price_offer >= 0),
  price_previous numeric check (price_previous is null or price_previous >= 0),
  offer_expires date,
  image_url text,
  product_url text,
  store_page_url text,
  source_url text not null,
  captured_at timestamptz not null,
  category_raw text,
  active boolean not null default true,
  created_by uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists store_offers_store_idx on public.store_offers (store_id, active);
create index if not exists store_offers_product_idx on public.store_offers (product_id) where product_id is not null;
create index if not exists store_offers_name_idx on public.store_offers (lower(product_name_raw));

-- العرض العام: السعر المعروض = سعر العرض لو موجود وإلا السعر الحالي،
-- والعمر بالأيام، وحالة التحديث (أحدث من ٧ أيام / محتاج تحديث).
create or replace view public.store_offers_public as
select
  o.id, o.store_id, s.store_name, s.name_ar as store_name_ar, s.logo_url, s.area,
  o.branch, o.product_id, o.match_status, o.product_name_raw, o.brand, o.size, o.barcode,
  coalesce(o.price_offer, o.price_current) as display_price,
  o.price_current, o.price_offer, o.price_previous, o.offer_expires,
  o.image_url, o.product_url, o.store_page_url, o.source_url, o.captured_at, o.category_raw,
  floor(extract(epoch from (now() - o.captured_at)) / 86400)::int as age_days,
  case when o.captured_at >= now() - interval '7 days' then 'fresh' else 'needs_update' end as freshness,
  case when o.offer_expires is not null and o.offer_expires < current_date then false else true end as offer_live
from public.store_offers o
join public.merchant_stores s on s.id = o.store_id
where o.active
  and coalesce(btrim(o.source_url), '') <> ''
  and o.captured_at is not null
  and s.is_listed
  and coalesce(o.price_offer, o.price_current) is not null;

-- عروض منتج واحد في كل المتاجر: الأرخص الأول.
create or replace function public.product_store_offers(p_product_id text)
returns jsonb language sql stable security definer set search_path to 'public' as $$
  select coalesce(jsonb_agg(t order by t.display_price asc), '[]'::jsonb) from (
    select v.store_id, v.store_name, v.store_name_ar, v.logo_url, v.area, v.branch,
           v.display_price, v.price_current, v.price_offer, v.price_previous,
           v.offer_expires, v.offer_live, v.source_url, v.captured_at, v.freshness, v.age_days
    from public.store_offers_public v
    where v.product_id = p_product_id and v.match_status = 'confirmed'
  ) t;
$$;

-- عروض متجر واحد: صفحة المتجر.
create or replace function public.store_offers_for(p_store_id uuid, p_limit integer default 100)
returns jsonb language sql stable security definer set search_path to 'public' as $$
  select coalesce(jsonb_agg(t order by t.product_name_raw), '[]'::jsonb) from (
    select v.product_id, v.product_name_raw, v.brand, v.size, v.display_price, v.price_offer,
           v.price_previous, v.offer_expires, v.offer_live, v.image_url, v.product_url,
           v.source_url, v.captured_at, v.freshness, v.age_days, v.category_raw
    from public.store_offers_public v
    where v.store_id = p_store_id
    limit coalesce(p_limit, 100)
  ) t;
$$;

grant execute on function public.product_store_offers(text) to anon, authenticated;
grant execute on function public.store_offers_for(uuid, integer) to anon, authenticated;

-- مطابقة آمنة: مطابقة مؤكدة بس هي اللي بتجمع العروض تحت منتج واحد.
-- أي حاجة مش واثقة تتسجل candidate للمراجعة، ومش بتتدمج.
create or replace function public.match_store_offers(p_limit integer default 500)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare v_confirmed int := 0; v_candidates int := 0; r record; v_pid text;
begin
  if not public.is_ops_staff() then raise exception 'forbidden'; end if;
  for r in
    select o.id, o.product_name_raw, o.brand, o.size
    from public.store_offers o
    where o.product_id is null and o.match_status <> 'confirmed'
    limit coalesce(p_limit, 500)
  loop
    select p.id into v_pid
    from public.catalog_products p
    where lower(btrim(p.name)) = lower(btrim(r.product_name_raw))
      and (r.brand is null or p.brand is null or lower(btrim(p.brand)) = lower(btrim(r.brand)))
    limit 1;
    if v_pid is not null then
      update public.store_offers
         set product_id = v_pid, match_status = 'confirmed', match_note = 'مطابقة بالاسم والماركة', updated_at = now()
       where id = r.id;
      v_confirmed := v_confirmed + 1;
    else
      select p.id into v_pid
      from public.catalog_products p
      where lower(p.name) like '%' || lower(btrim(r.product_name_raw)) || '%'
         or lower(btrim(r.product_name_raw)) like '%' || lower(p.name) || '%'
      limit 1;
      if v_pid is not null then
        update public.store_offers
           set product_id = v_pid, match_status = 'candidate', match_note = 'تشابه اسم — محتاج مراجعة', updated_at = now()
         where id = r.id and match_status <> 'confirmed';
        v_candidates := v_candidates + 1;
      end if;
    end if;
  end loop;
  return jsonb_build_object('confirmed', v_confirmed, 'candidates', v_candidates);
end $$;

create or replace function public.confirm_store_offer_match(p_offer_id uuid, p_product_id text)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare v_actor uuid := auth.uid();
begin
  if not public.is_ops_staff() then raise exception 'forbidden'; end if;
  update public.store_offers
     set product_id = p_product_id, match_status = 'confirmed', match_note = 'مراجعة يدوية', updated_at = now()
   where id = p_offer_id;
  insert into public.pricing_audit (kind, target, note, changed_by)
  values ('store_offer_match', p_offer_id::text, 'مطابقة عرض متجر بمنتج الكتالوج', v_actor);
  return jsonb_build_object('ok', true);
end $$;
