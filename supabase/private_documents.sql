-- supabase/private_documents.sql
-- مستندات الهوية والتراخيص: bucket خاص + قراءة بروابط موقعة قصيرة الأجل،
-- للموظف صاحب المستند أو المدير العام، ومحدش غيرهم.
--
-- اللي كان بيحصل قبل كده: مفيش bucket اسمه product-images في المشروع أصلاً،
-- والـ bucket الوحيد tavila-documents كان public=true ومفتوح للكتابة للزوار
-- (سياسة insert على public). يعني أي حد عنده الرابط يقرا، وأي حد يقدر يرفع.
-- الملف ده بيقفل الاتنين: bucket خاص للمستندات، وقراءة بموظف مسجل الدخول بس.
--
-- ملاحظة عن الاحتفاظ: العمود retention_expires_at موجود فاضي (null) لحد ما
-- صاحب المشروع يختار المدة. مفيش حذف تلقائي دلوقتي، ومفيش مهمة مجدولة بتحذف.
-- الاختيار بتاعه، والدالة اللي هتحذف هتتضاف بعد ما يقرر.

-- ===== 1) دالة المدير العام =====
-- نفس فحص is_active_staff() وزيادة: الدور في الـ JWT لازم يكون GM.
create or replace function public.is_active_gm()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.is_active_staff()
     and coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'GM';
$$;

revoke all on function public.is_active_gm() from public;
grant execute on function public.is_active_gm() to authenticated;

-- ===== 2) الـ buckets =====
-- مستندات: خاص، ١٠ ميجا، صور و PDF بس.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'identity-docs',
  'identity-docs',
  false,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
)
on conflict (id) do update
  set public = false,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- صور المنتجات والإعلانات: عام (دي صور عرض عادية)، الرفع مسموح زي ما كان.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'product-images',
  'product-images',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do update
  set public = true,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- ===== 3) قفل tavila-documents =====
-- بقى خاص، والسياسات اللي كانت بتسمح للزوار يرفعوا ويقروا اتشالت.
update storage.buckets set public = false where id = 'tavila-documents';
drop policy if exists tavila_docs_authenticated_or_anon_upload on storage.objects;
drop policy if exists tavila_docs_public_read on storage.objects;

-- ===== 4) سياسات identity-docs =====
-- الرفع: الموظف المسجل دخول، وجوه فولدره هو (أول جزء من المسار = user id).
drop policy if exists "identity docs: upload into own folder" on storage.objects;
create policy "identity docs: upload into own folder"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'identity-docs'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

-- القراءة: صاحب المستند أو المدير العام.
drop policy if exists "identity docs: owner or GM can read" on storage.objects;
create policy "identity docs: owner or GM can read"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'identity-docs'
    and (
      owner = (select auth.uid())
      or public.is_active_gm()
    )
  );

-- التعديل والحذف: المدير العام بس.
drop policy if exists "identity docs: GM can update" on storage.objects;
create policy "identity docs: GM can update"
  on storage.objects for update to authenticated
  using (bucket_id = 'identity-docs' and public.is_active_gm())
  with check (bucket_id = 'identity-docs' and public.is_active_gm());

drop policy if exists "identity docs: GM can delete" on storage.objects;
create policy "identity docs: GM can delete"
  on storage.objects for delete to authenticated
  using (bucket_id = 'identity-docs' and public.is_active_gm());

-- ===== 5) سياسات product-images =====
-- قراءة عامة (البكت public)، ورفع للطاقم أو الزائر زي ما كان، بس على صور.
drop policy if exists "product images: anyone can read" on storage.objects;
create policy "product images: anyone can read"
  on storage.objects for select to anon, authenticated
  using (bucket_id = 'product-images');

drop policy if exists "product images: upload" on storage.objects;
create policy "product images: upload"
  on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'product-images');

-- ===== 6) جدول المستندات =====
-- صف لكل مستند مرفوع، مربوط بصاحبه وبمسار التخزين، ومكان لنتيجة المراجعة
-- ومكان لمدة الاحتفاظ (فاضي لحد ما تختار).
create table if not exists public.partner_documents (
  id uuid primary key default gen_random_uuid(),
  owner_user_id uuid not null references auth.users (id) on delete cascade,
  kind text not null,
  storage_path text not null unique,
  original_name text,
  mime_type text,
  byte_size bigint,
  status text not null default 'pending',
  reviewed_at timestamptz,
  reviewed_by uuid references auth.users (id),
  retention_expires_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.partner_documents enable row level security;

drop policy if exists "owner adds own documents" on public.partner_documents;
create policy "owner adds own documents"
  on public.partner_documents for insert to authenticated
  with check (owner_user_id = (select auth.uid()));

drop policy if exists "owner reads own documents" on public.partner_documents;
create policy "owner reads own documents"
  on public.partner_documents for select to authenticated
  using (owner_user_id = (select auth.uid()));

drop policy if exists "GM reads all documents" on public.partner_documents;
create policy "GM reads all documents"
  on public.partner_documents for select to authenticated
  using (public.is_active_gm());

drop policy if exists "GM reviews documents" on public.partner_documents;
create policy "GM reviews documents"
  on public.partner_documents for update to authenticated
  using (public.is_active_gm())
  with check (public.is_active_gm());

create index if not exists partner_documents_owner_idx
  on public.partner_documents (owner_user_id, created_at desc);
