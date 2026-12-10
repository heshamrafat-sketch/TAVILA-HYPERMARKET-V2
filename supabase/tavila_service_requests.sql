-- supabase/tavila_service_requests.sql
-- جدول طلبات الخدمة («اطلب صنايعي»).
-- القراءة والتعديل للموظفين اللي داخلين بلينك إيميل (Supabase Auth)،
-- والإضافة مفتوحة لأي زائر، ومفيش أي صلاحية قراءة للزوار.

create table if not exists public.tavila_service_requests (
  id uuid primary key default gen_random_uuid(),
  ref text not null,
  trade text not null,
  customer_name text not null,
  mobile text not null,
  address text not null,
  preferred_time text,
  notes text,
  status text not null default 'new',
  created_at timestamptz not null default now()
);

alter table public.tavila_service_requests enable row level security;

drop policy if exists "visitors can send a service request" on public.tavila_service_requests;
create policy "visitors can send a service request"
  on public.tavila_service_requests
  for insert
  to anon, authenticated
  with check (true);

drop policy if exists "staff can read service requests" on public.tavila_service_requests;
create policy "staff can read service requests"
  on public.tavila_service_requests
  for select
  to authenticated
  using (true);

drop policy if exists "staff can update service requests" on public.tavila_service_requests;
create policy "staff can update service requests"
  on public.tavila_service_requests
  for update
  to authenticated
  using (true)
  with check (true);

create index if not exists tavila_service_requests_created_at_idx
  on public.tavila_service_requests (created_at desc);
