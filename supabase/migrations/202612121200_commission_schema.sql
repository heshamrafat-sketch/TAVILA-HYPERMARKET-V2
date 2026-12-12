-- نظام العمولات حسب الفئة: جدول مركزي مربوط بتصنيفات الكتالوج الموجودة،
-- ودالة واحدة هي المصدر الوحيد لأي حساب عمولة في المنصة.

create table if not exists public.commission_categories (
  id text primary key,
  name_ar text not null,
  name_en text not null,
  percent numeric(5,2) not null check (percent >= 0 and percent <= 100),
  is_active boolean not null default true,
  effective_from timestamptz not null default now(),
  sort_order int not null default 100,
  updated_at timestamptz not null default now(),
  updated_by uuid
);

-- ربط تصنيف الكتالوج (catalog_products.section) بالفئة. كل تصنيف موجود
-- لازم يكون له صف واحد بالظبط، ومفيش تصنيف مكرر أو مخترع.
create table if not exists public.commission_section_map (
  section text primary key,
  category_id text not null references public.commission_categories(id) on update cascade,
  created_at timestamptz not null default now()
);

-- استثناء لمنتج واحد بقرار المدير العام، مع سبب مسجّل.
create table if not exists public.commission_product_overrides (
  product_id text primary key,
  percent numeric(5,2) not null check (percent >= 0 and percent <= 100),
  reason text not null,
  is_active boolean not null default true,
  created_by uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- سجل تعديلات واحد للعمولات والتوصيل والأسعار.
create table if not exists public.pricing_audit (
  id bigserial primary key,
  kind text not null check (kind in ('commission','commission_toggle','commission_add','override','delivery_fee','product_price','reversal')),
  target text not null,
  old_value numeric,
  new_value numeric,
  note text,
  changed_by uuid,
  changed_at timestamptz not null default now()
);

create index if not exists pricing_audit_changed_at_idx on public.pricing_audit (changed_at desc);

alter table public.commission_categories enable row level security;
alter table public.commission_section_map enable row level security;
alter table public.commission_product_overrides enable row level security;
alter table public.pricing_audit enable row level security;

-- القراءة متاحة لأي حد شغال في المنصة (الشاشات بتعرض النسب)،
-- والتعديل كله من الدوال بس (مفيش policy للكتابة = مفيش كتابة من المتصفح).
drop policy if exists "staff read commission categories" on public.commission_categories;
create policy "staff read commission categories" on public.commission_categories
  for select using (public.is_active_staff());

drop policy if exists "staff read commission map" on public.commission_section_map;
create policy "staff read commission map" on public.commission_section_map
  for select using (public.is_active_staff());

drop policy if exists "ops read commission overrides" on public.commission_product_overrides;
create policy "ops read commission overrides" on public.commission_product_overrides
  for select using (public.is_ops_staff());

drop policy if exists "ops read pricing audit" on public.pricing_audit;
create policy "ops read pricing audit" on public.pricing_audit
  for select using (public.is_ops_staff());

-- أعمدة العمولة على بنود الطلب: النسبة والقيمة بتتحفظ وقت الطلب.
alter table public.order_items add column if not exists product_section text;
alter table public.order_items add column if not exists commission_category_id text;
alter table public.order_items add column if not exists commission_percent numeric(5,2);
alter table public.order_items add column if not exists commission_amount numeric(12,2);
