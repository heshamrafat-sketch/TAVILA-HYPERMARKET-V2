create or replace function public.staff_lookup_email(p_email text)
returns uuid
language sql
security definer
set search_path = public
as $$
  select u.id
  from auth.users u
  join public.staff_profiles sp on sp.user_id = u.id
  where lower(u.email) = lower(trim(p_email))
    and coalesce(sp.active, false) = true
  limit 1;
$$;
revoke all on function public.staff_lookup_email(text) from public, anon, authenticated;
grant execute on function public.staff_lookup_email(text) to service_role;
