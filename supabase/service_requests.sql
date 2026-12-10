-- supabase/service_requests.sql
-- طلبات الخدمة («اطلب صنايعي») — الأسماء متفقة مع spec فريق الأدوار:
-- service_requests / staff_profiles / governorates، والمحافظة governorate_id.
--
-- ملاحظة عن الإيقاف: `active` في staff_profiles بيتقرأ في كل استعلام عن طريق
-- is_active_staff()، فالموظف الموقوف بيفقد الوصول من أول استعلام. لكن صلاحية
-- role/governorate_ids جوه الـ JWT بتفضل موجودة لحد ما التوكن يتجدد، فإيقاف
-- موظف لازم يكون خطوتين مع بعض: set active=false، وتحديث app_metadata بتاعته.
-- الخطوتين دول بيتعملوا في خطوة واحدة من اللوحة عن طريق set_staff_active()
-- تحت: هي security definer، وبتتحقق جواها إن اللي بينادي مدير عام شغال،
-- وبتحدّث الاتنين مع بعض. مفيش خطوة يدوية على حد.
--
-- القواعد:
-- - الزائر ما بيقراش أي صف، وما بيكتبش في الجدول مباشرة: الكتابة عبر دالة واحدة
--   اللي بتحدّد المحافظة من السيرفر وترفض لو مش قادرة تحددها.
-- - القراءة والتحديث للموظفين، والمحافظة مفروضة في RLS من الـ JWT
--   (app_metadata.role و app_metadata.governorate_ids)، والاستعلام في اللوحة فلتر بس.

create table if not exists public.governorates (
  id text primary key,
  name text not null,
  active boolean not null default true
);

insert into public.governorates (id, name, active) values
  ('gov-portsaid', 'بورسعيد', true),
  ('gov-ismailia', 'الإسماعيلية', false),
  ('gov-suez', 'السويس', false)
on conflict (id) do nothing;

create table if not exists public.staff_profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  role text not null,
  -- مصفوفة فاضية = كل المحافظات، للمدير العام فقط.
  governorate_ids text[] not null default '{}',
  active boolean not null default true
);

create table if not exists public.service_requests (
  id uuid primary key default gen_random_uuid(),
  ref text not null,
  trade text not null,
  customer_name text not null,
  mobile text not null,
  address text not null,
  governorate_id text not null references public.governorates (id),
  preferred_time text,
  notes text,
  status text not null default 'new',
  created_at timestamptz not null default now()
);

-- الموظف الشغال بس: بتتنادى مرة لكل استعلام، مش لكل صف.
create or replace function public.is_active_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.staff_profiles p
    where p.user_id = auth.uid()
      and p.active = true
  );
$$;

revoke all on function public.is_active_staff() from public;
grant execute on function public.is_active_staff() to authenticated;

alter table public.governorates enable row level security;
alter table public.staff_profiles enable row level security;
alter table public.service_requests enable row level security;

-- المحافظات مقروءة للجميع (أسماء مش بيانات شخصية)، والتعديل للسيرفر بس.
drop policy if exists "governorates are public to read" on public.governorates;
create policy "governorates are public to read"
  on public.governorates for select to anon, authenticated using (true);

-- الموظف يشوف ملفه هو بس.
drop policy if exists "staff can read their own profile" on public.staff_profiles;
create policy "staff can read their own profile"
  on public.staff_profiles for select to authenticated
  using (user_id = auth.uid());

-- قراءة الطلبات: المدير العام يشوف الكل، وغيره محافظاته من الـ JWT.
drop policy if exists "staff can read service requests in scope" on public.service_requests;
create policy "staff can read service requests in scope"
  on public.service_requests for select to authenticated
  using (
    public.is_active_staff()
    and (
      (auth.jwt() -> 'app_metadata' ->> 'role') = 'GM'
      or governorate_id = any (
        select jsonb_array_elements_text(
          coalesce(auth.jwt() -> 'app_metadata' -> 'governorate_ids', '[]'::jsonb)
        )
      )
    )
  );

drop policy if exists "staff can update service requests in scope" on public.service_requests;
create policy "staff can update service requests in scope"
  on public.service_requests for update to authenticated
  using (
    public.is_active_staff()
    and (
      (auth.jwt() -> 'app_metadata' ->> 'role') = 'GM'
      or governorate_id = any (
        select jsonb_array_elements_text(
          coalesce(auth.jwt() -> 'app_metadata' -> 'governorate_ids', '[]'::jsonb)
        )
      )
    )
  )
  with check (true);

-- مفيش سياسة insert للزوار: الكتابة عبر الدالة دي بس.
--
-- لما كتالوج المناطق (cities/districts) يوصل قاعدة البيانات: الدالة دي تاخد
-- p_city_id بدل p_governorate_id، وتجيب المحافظة بـ
--   select c.governorate_id into v_gov from public.cities c
--    join public.governorates g on g.id = c.governorate_id and g.active
--   where c.id = p_city_id;
-- وبعدها ترفض لو v_gov فاضي، وما تاخدش أي محافظة من العميل. الفورم كمان
-- يبعت المدينة بدل المحافظة.
create or replace function public.create_service_request(
  p_trade text,
  p_name text,
  p_mobile text,
  p_address text,
  p_governorate_id text,
  p_preferred_time text,
  p_notes text,
  p_ref text
) returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_gov text;
  v_ref text;
begin
  if coalesce(trim(p_name), '') = ''
     or coalesce(trim(p_mobile), '') = ''
     or coalesce(trim(p_address), '') = ''
     or coalesce(trim(p_trade), '') = '' then
    raise exception 'missing_fields';
  end if;

  -- المحافظة اللي العميل اختارها لازم تكون موجودة وشغالة. مفيش تعيين صامت
  -- لمحافظة تانية حتى لو فيه محافظة واحدة شغالة بس: الطلب اللي يوصل لمحافظة
  -- غير اللي اختارها العميل أسوأ من الطلب اللي يفشل ويبان له.
  select id into v_gov from public.governorates
   where id = p_governorate_id and active = true;

  if v_gov is null then
    raise exception 'governorate_unresolved';
  end if;

  v_ref := coalesce(
    nullif(trim(p_ref), ''),
    'SRV-' || lpad((floor(random() * 9000) + 1000)::int::text, 4, '0')
  );

  insert into public.service_requests
    (ref, trade, customer_name, mobile, address, governorate_id, preferred_time, notes)
  values
    (v_ref, trim(p_trade), trim(p_name), trim(p_mobile), trim(p_address),
     v_gov, p_preferred_time, nullif(trim(coalesce(p_notes, '')), ''));

  return v_ref;
end;
$$;

revoke all on function public.create_service_request(text, text, text, text, text, text, text, text) from public;
grant execute on function public.create_service_request(text, text, text, text, text, text, text, text) to anon, authenticated;

create index if not exists service_requests_created_at_idx
  on public.service_requests (created_at desc);

create index if not exists service_requests_governorate_idx
  on public.service_requests (governorate_id, created_at desc);

-- orders: نفس قاعدة المحافظة. الجدول فاضي في المشروع دلوقتي (٠ صفوف)،
-- فالإضافة مش بتلمس أي بيانات. لو بقى فيه صفوف، القيد NOT NULL يتضاف بعد
-- تعبئة القيم مش قبلها.
alter table public.orders
  add column if not exists governorate_id text references public.governorates (id);

alter table public.orders
  alter column governorate_id set not null;

-- ===== إدارة الموظفين من اللوحة =====
-- المدير العام بس يقدر يقرا قائمة الموظفين ويوقف/يفعّل حد. الدالتين دول
-- security definer عشان يقدروا يقراوا auth.users، والتحقق من المدير العام
-- جواهم، مش في الواجهة.

create or replace function public.list_staff()
returns table (
  user_id uuid,
  email text,
  role text,
  governorate_ids text[],
  active boolean
)
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if not public.is_active_staff()
     or coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') <> 'GM' then
    raise exception 'not_allowed';
  end if;

  return query
    select p.user_id, u.email::text, p.role, p.governorate_ids, p.active
      from public.staff_profiles p
      left join auth.users u on u.id = p.user_id
     order by p.active desc, p.role, u.email;
end;
$$;

revoke all on function public.list_staff() from public;
grant execute on function public.list_staff() to authenticated;

-- الإيقاف والتفعيل: بيحدّث staff_profiles.active و auth.users.app_metadata
-- في نفس المعاملة، فالخطوتين ما يفترقوش. الموظف الموقوف بيفقد القراءة من أول
-- استعلام لأن is_active_staff() بتقرا active، وبيشيل صلاحيته من التوكن الجديد.
create or replace function public.set_staff_active(p_user_id uuid, p_active boolean)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_role text;
  v_govs text[];
begin
  if not public.is_active_staff()
     or coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') <> 'GM' then
    raise exception 'not_allowed';
  end if;

  -- المدير العام ما يوقفش نفسه، عشان ما يقفلش البوابة على الكل.
  if p_user_id = auth.uid() and p_active = false then
    raise exception 'cannot_deactivate_self';
  end if;

  update public.staff_profiles
     set active = p_active
   where user_id = p_user_id
   returning role, governorate_ids into v_role, v_govs;

  if v_role is null then
    raise exception 'staff_not_found';
  end if;

  if p_active then
    update auth.users
       set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb)
             || jsonb_build_object(
                  'role', v_role,
                  'governorate_ids', to_jsonb(v_govs)
                )
     where id = p_user_id;
  else
    update auth.users
       set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb)
             - 'role' - 'governorate_ids'
     where id = p_user_id;
  end if;
end;
$$;

revoke all on function public.set_staff_active(uuid, boolean) from public;
grant execute on function public.set_staff_active(uuid, boolean) to authenticated;
