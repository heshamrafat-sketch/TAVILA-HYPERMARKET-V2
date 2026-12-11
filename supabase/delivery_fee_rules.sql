-- رسوم التوصيل الرسمية: الرقم اللي العميل بيدفعه بيتقرا من الجدول ده،
-- مش من إعدادات المتصفح. المدير العام بيعدّل من اللوحة، واللوحة بتحدّث الجدول.
--
-- الأربع قواعد اللي هشام وافق عليها (11 ديسمبر 2026):
--   بورسعيد 35، الحي الإماراتي 40، بورفؤاد 40، الفيروز 45.

create table if not exists public.delivery_fee_rules (
  area_name text primary key,
  flat_fee numeric not null check (flat_fee >= 0),
  active boolean not null default true,
  updated_at timestamptz not null default now()
);

alter table public.delivery_fee_rules enable row level security;

-- القراءة لأي زائر: صفحة الدفع بتحسب الرسوم قبل تسجيل الدخول.
drop policy if exists delivery_fee_rules_read on public.delivery_fee_rules;
create policy delivery_fee_rules_read on public.delivery_fee_rules
  for select using (active = true);

-- الكتابة للطاقم اللي دوره GM أو ADMIN في ملف الموظف.
drop policy if exists delivery_fee_rules_write on public.delivery_fee_rules;
create policy delivery_fee_rules_write on public.delivery_fee_rules
  for all to authenticated
  using (
    exists (
      select 1 from public.staff_profiles p
      where p.user_id = auth.uid()
        and p.active
        and p.role in ('GM', 'ADMIN')
    )
  )
  with check (
    exists (
      select 1 from public.staff_profiles p
      where p.user_id = auth.uid()
        and p.active
        and p.role in ('GM', 'ADMIN')
    )
  );

insert into public.delivery_fee_rules (area_name, flat_fee, active)
values
  ('بورسعيد', 35, true),
  ('الحي الإماراتي', 40, true),
  ('بورفؤاد', 40, true),
  ('الفيروز', 45, true)
on conflict (area_name) do update
  set flat_fee = excluded.flat_fee,
      active = excluded.active,
      updated_at = now();

select area_name, flat_fee, active from public.delivery_fee_rules order by flat_fee, area_name;
