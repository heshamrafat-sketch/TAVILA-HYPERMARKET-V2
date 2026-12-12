-- رسوم الخدمة: ١٠ جنيه على كل منتج سعره فوق ١٠٠ جنيه.
-- على العميل، مش على التاجر، ومش جزء من وعاء العمولة.
alter table public.orders add column if not exists service_fee numeric(12,2) not null default 0;
alter table public.orders add column if not exists service_fee_units int not null default 0;

create or replace function public.service_fee_per_unit() returns numeric
language sql immutable as $$ select 10::numeric $$;

-- رسوم بند واحد: صفر لو السعر ١٠٠ أو أقل.
create or replace function public.service_fee_for(p_unit_price numeric, p_quantity int)
returns numeric
language sql
immutable
as $$
  select case when coalesce(p_unit_price,0) > 100
              then 10 * greatest(coalesce(p_quantity,0),0)
              else 0 end::numeric;
$$;

-- نفس الدالة المركزية اللي بتحسب العمولة، بترجع الحاجتين مع بعض.
create or replace function public.order_line_amounts(p_product_id text, p_unit_price numeric, p_quantity int)
returns jsonb
language sql
stable
security definer
set search_path to 'public'
as $$
  select jsonb_build_object(
    'line_total', round(coalesce(p_unit_price,0) * coalesce(p_quantity,0), 2),
    'commission_percent', public.commission_percent_for(p_product_id),
    'commission_amount', coalesce(public.commission_amount_for(p_product_id, coalesce(p_unit_price,0) * coalesce(p_quantity,0)), 0),
    'service_fee', public.service_fee_for(p_unit_price, p_quantity)
  );
$$;
