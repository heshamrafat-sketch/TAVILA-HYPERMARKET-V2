create table if not exists public.staff_login_codes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  code_hash text not null,
  expires_at timestamptz not null,
  used_at timestamptz,
  attempts int not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists staff_login_codes_user_idx on public.staff_login_codes(user_id, created_at desc);
alter table public.staff_login_codes enable row level security;
-- مفيش أي سياسة: الجدول بيتقرأ ويكتب من الدالة بس بالـ service role.
