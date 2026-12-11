-- supabase/orders_staff_scope.sql
-- نطاق حساب الطاقم على الطلبات: الموظف الشغال بيشوف طلبات محافظاته بس،
-- والمدير العام (app_metadata.role = GM) بيشوف الكل.
--
-- الوضع قبل الملف ده: سياسة القراءة الوحيدة للطاقم كانت is_active_admin()،
-- ودي بتقرا جدول profiles القديم (role = 'admin') ومابتقراش staff_profiles،
-- ومفيهاش أي شرط محافظة. يعني حساب الطاقم الجديد ما كانش هيشوف أي طلب،
-- وأي أدمن قديم كان بيشوف كل المحافظات.
--
-- السياسات دي زيادة (additive): القديمة زي ما هي، عشان الحسابات القديمة
-- ما تتقفلش. ومفيش أي سياسة كتابة للزائر على الجدول.
--
-- نفس شكل سياسات service_requests بالحرف، عشان القاعدة تبقى واحدة.

-- ===== 1) قراءة الطلبات =====
drop policy if exists "staff can read orders in scope" on public.orders;
create policy "staff can read orders in scope"
  on public.orders for select to authenticated
  using (
    public.is_active_staff()
    and (
      coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'GM'
      or governorate_id = any (
        select jsonb_array_elements_text(
          coalesce(auth.jwt() -> 'app_metadata' -> 'governorate_ids', '[]'::jsonb)
        )
      )
    )
  );

-- ===== 2) تحديث حالة الطلب (نفس النطاق) =====
drop policy if exists "staff can update orders in scope" on public.orders;
create policy "staff can update orders in scope"
  on public.orders for update to authenticated
  using (
    public.is_active_staff()
    and (
      coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'GM'
      or governorate_id = any (
        select jsonb_array_elements_text(
          coalesce(auth.jwt() -> 'app_metadata' -> 'governorate_ids', '[]'::jsonb)
        )
      )
    )
  )
  with check (
    public.is_active_staff()
    and (
      coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'GM'
      or governorate_id = any (
        select jsonb_array_elements_text(
          coalesce(auth.jwt() -> 'app_metadata' -> 'governorate_ids', '[]'::jsonb)
        )
      )
    )
  );

-- ===== 3) أصناف الطلب: بس لأصناف طلب ظاهر للحساب =====
-- الاستعلام جوه exists بيتنفذ بنفس صلاحيات اللي بيسأل، فبيرجع الطلبات
-- اللي سياسة الطلبات سمحت له يشوفها بس.
drop policy if exists "staff can read items of visible orders" on public.order_items;
create policy "staff can read items of visible orders"
  on public.order_items for select to authenticated
  using (
    public.is_active_staff()
    and exists (
      select 1 from public.orders o where o.id = order_items.order_id
    )
  );

-- ===== 4) صلاحية التحديث =====
-- الصلاحية على عمود الحالة بس. الطاقم يقدر يحرّك الطلب في مساره، وما يقدرش
-- يلمس المبالغ ولا بيانات العميل. لو حاول، قاعدة البيانات بترفض.
grant update (status, updated_at) on public.orders to authenticated;
