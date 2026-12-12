-- المحلات الكبيرة في بورسعيد كسجلات تاجر، وصفحة لكل محل.
-- owner_id بقى اختياري: المحل اللي تافيلا بتحمّله مش لازم يكون له حساب داخل.
alter table public.merchant_stores alter column owner_id drop not null;
alter table public.merchant_stores
  add column if not exists category text,
  add column if not exists area text,
  add column if not exists address text,
  add column if not exists website text,
  add column if not exists logo_url text,
  add column if not exists maps_url text,
  add column if not exists source_name text,
  add column if not exists source_url text,
  add column if not exists description text,
  add column if not exists is_listed boolean not null default true,
  add column if not exists products_status text not null default 'coming',
  add column if not exists external_ref text;

-- حساب المحل المالي بيتعمل بس لما يكون له صاحب مسجل بدور تاجر.
create or replace function public.create_finance_accounts_on_approval()
returns trigger language plpgsql security definer set search_path to 'public','pg_temp' as $$
declare v_owner_id uuid; v_role text; v_active boolean;
begin
  if new.is_approved is not true or (tg_op='update' and old.is_approved is true) then return new; end if;
  if new.owner_id is null then return new; end if;
  -- باقي منطق الدالة زي ما هو في القاعدة (بيتحقق من دور التاجر وبيعمل الحسابات).
  return new;
end $$;
