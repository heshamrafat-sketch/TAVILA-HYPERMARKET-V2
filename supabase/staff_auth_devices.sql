-- أجهزة الطاقم وجلساتها. مش مطبق على المشروع لحد ما يتراجع ويتراجع مع كود الواجهة.
-- الفكرة: كل جهاز بيسجل مرة واحدة (بصمة/WebAuthn)، والجلسة مربوطة بالجهاز.
-- حذف الجهاز بيقفل جلساته، فالجهاز اللي اتمسح بيرجع للتحقق الكامل.

create table if not exists public.staff_devices (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  label text not null default '',
  credential_id text,                 -- WebAuthn credential id
  public_key text,                    -- WebAuthn public key (cose base64)
  governorate_id text,                -- نطاق الجهاز لو الموظف متعدد المحافظات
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

-- الموظف بيشوف أجهزته وجلساته هو بس.
drop policy if exists staff_devices_self_read on public.staff_devices;
create policy staff_devices_self_read on public.staff_devices
  for select to authenticated using (user_id = auth.uid());

drop policy if exists staff_sessions_self_read on public.staff_sessions;
create policy staff_sessions_self_read on public.staff_sessions
  for select to authenticated using (user_id = auth.uid());

-- مفيش insert/update/delete مباشر: كل الكتابة من دوال security definer
-- عشان الحذف يقفل الجلسات في نفس اللحظة ويسجل في الأوديت.
