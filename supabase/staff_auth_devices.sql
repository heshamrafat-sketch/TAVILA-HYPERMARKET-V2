create table if not exists public.staff_devices (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  label text not null default '',
  credential_id text,
  public_key text,
  governorate_id text,
  registered_at timestamptz not null default now(),
  last_used_at timestamptz,
  revoked_at timestamptz
);
create table if not exists public.staff_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  device_id uuid references public.staff_devices(id) on delete cascade,
  started_at timestamptz not null default now(),
  expires_at timestamptz not null,
  ended_at timestamptz,
  ended_reason text
);
create index if not exists staff_devices_user_idx on public.staff_devices(user_id);
create index if not exists staff_sessions_user_idx on public.staff_sessions(user_id);
alter table public.staff_devices enable row level security;
alter table public.staff_sessions enable row level security;

drop policy if exists staff_devices_self_read on public.staff_devices;
create policy staff_devices_self_read on public.staff_devices for select to authenticated using (user_id = auth.uid());
drop policy if exists staff_sessions_self_read on public.staff_sessions;
create policy staff_sessions_self_read on public.staff_sessions for select to authenticated using (user_id = auth.uid());

create or replace function public.staff_register_device(p_label text, p_credential_id text default null)
returns uuid language plpgsql security definer set search_path = public as $$
declare v_id uuid;
begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  insert into staff_devices(user_id, label, credential_id, last_used_at)
  values (auth.uid(), coalesce(p_label,''), p_credential_id, now())
  returning id into v_id;
  return v_id;
end $$;

create or replace function public.staff_delete_device(p_device_id uuid)
returns boolean language plpgsql security definer set search_path = public as $$
declare v_uid uuid; v_role text; v_govs text[]; v_owner uuid;
begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  select user_id into v_owner from staff_devices where id = p_device_id;
  if v_owner is null then return false; end if;
  select role, coalesce(governorate_ids, array[]::text[]) into v_role, v_govs from staff_profiles where user_id = auth.uid() and active;
  if v_owner <> auth.uid() and coalesce(v_role,'') not in ('GM','ADMIN') then
    raise exception 'not allowed';
  end if;
  if v_owner <> auth.uid() and coalesce(v_role,'') in ('GM','ADMIN') then
    -- المدير بيحذف أجهزة الموظفين في محافظاته بس
    if not exists (
      select 1 from staff_profiles sp
      where sp.user_id = v_owner and sp.governorate_ids && v_govs
    ) then
      raise exception 'outside scope';
    end if;
  end if;
  update staff_devices set revoked_at = now() where id = p_device_id;
  update staff_sessions set ended_at = now(), ended_reason = 'device_deleted'
   where device_id = p_device_id and ended_at is null;
  return true;
end $$;

create or replace function public.staff_end_session(p_session_id uuid)
returns boolean language plpgsql security definer set search_path = public as $$
declare v_role text; v_govs text[]; v_owner uuid;
begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  select user_id into v_owner from staff_sessions where id = p_session_id;
  if v_owner is null then return false; end if;
  select role, coalesce(governorate_ids, array[]::text[]) into v_role, v_govs from staff_profiles where user_id = auth.uid() and active;
  if v_owner <> auth.uid() and coalesce(v_role,'') not in ('GM','ADMIN') then raise exception 'not allowed'; end if;
  update staff_sessions set ended_at = now(), ended_reason = 'ended_by_admin' where id = p_session_id and ended_at is null;
  return true;
end $$;

create or replace function public.staff_devices_overview()
returns table(device_id uuid, owner_id uuid, owner_email text, label text, registered_at timestamptz,
              last_used_at timestamptz, revoked boolean, governorate_ids text[])
language plpgsql security definer set search_path = public as $$
declare v_role text; v_govs text[];
begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  select role, coalesce(governorate_ids, array[]::text[]) into v_role, v_govs from staff_profiles where user_id = auth.uid() and active;
  if v_role is null then raise exception 'not staff'; end if;
  return query
    select d.id, d.user_id, u.email::text, d.label, d.registered_at, d.last_used_at,
           (d.revoked_at is not null), coalesce(sp.governorate_ids, array[]::text[])
    from staff_devices d
    join auth.users u on u.id = d.user_id
    left join staff_profiles sp on sp.user_id = d.user_id
    where v_role in ('GM','ADMIN') and (sp.governorate_ids && v_govs)
       or d.user_id = auth.uid()
    order by d.registered_at desc;
end $$;

create or replace function public.staff_sessions_overview()
returns table(session_id uuid, owner_id uuid, owner_email text, device_id uuid, device_label text,
              started_at timestamptz, expires_at timestamptz, ended_at timestamptz)
language plpgsql security definer set search_path = public as $$
declare v_role text; v_govs text[];
begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  select role, coalesce(governorate_ids, array[]::text[]) into v_role, v_govs from staff_profiles where user_id = auth.uid() and active;
  if v_role is null then raise exception 'not staff'; end if;
  return query
    select s.id, s.user_id, u.email::text, s.device_id, coalesce(d.label,''),
           s.started_at, s.expires_at, s.ended_at
    from staff_sessions s
    join auth.users u on u.id = s.user_id
    left join staff_devices d on d.id = s.device_id
    left join staff_profiles sp on sp.user_id = s.user_id
    where v_role in ('GM','ADMIN') and (sp.governorate_ids && v_govs)
       or s.user_id = auth.uid()
    order by s.started_at desc;
end $$;

revoke all on function public.staff_register_device(text, text) from public, anon;
revoke all on function public.staff_delete_device(uuid) from public, anon;
revoke all on function public.staff_end_session(uuid) from public, anon;
revoke all on function public.staff_devices_overview() from public, anon;
revoke all on function public.staff_sessions_overview() from public, anon;
grant execute on function public.staff_register_device(text, text) to authenticated;
grant execute on function public.staff_delete_device(uuid) to authenticated;
grant execute on function public.staff_end_session(uuid) to authenticated;
grant execute on function public.staff_devices_overview() to authenticated;
grant execute on function public.staff_sessions_overview() to authenticated;

-- ملاحظة: دالتا العرض بيستخدموا #variable_conflict use_column وبيقروا المحافظات من staff_profiles
-- (الجهاز بيتحدد بمحافظته هو، ولو ملهاش محافظة بنرجع لمحافظات صاحبه). النسخة الحية في المشروع هي الأصل.
