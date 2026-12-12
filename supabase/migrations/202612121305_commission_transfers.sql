-- وسائل التحصيل: بيانات من اللوحة، مش مكتوبة في الكود.
create table if not exists public.payment_channels (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name_ar text not null,
  account_label text,
  account_name text,
  is_active boolean not null default true,
  sort_order integer not null default 100,
  created_by uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

insert into public.payment_channels (code, name_ar, account_label, account_name, sort_order)
values
  ('instapay', 'إنستاباي', null, null, 10),
  ('vodafone_cash', 'فودافون كاش', '01096549960', null, 20),
  ('bank_transfer', 'تحويل بنكي', null, null, 30),
  ('cash', 'كاش', null, null, 40)
on conflict (code) do nothing;

-- إثباتات التحويل اللي الطرف بيرفعها، والاعتماد من هشام.
create table if not exists public.commission_transfer_proofs (
  id uuid primary key default gen_random_uuid(),
  party_type text not null check (party_type in ('merchant','courier','company','provider')),
  party_id text not null,
  amount numeric not null check (amount > 0),
  channel_id uuid references public.payment_channels(id),
  reference text,
  proof_path text not null,
  note text,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  submitted_by uuid not null default auth.uid(),
  submitted_at timestamptz not null default now(),
  reviewed_by uuid,
  reviewed_at timestamptz,
  reject_reason text,
  ledger_entry_id bigint references public.commission_ledger(id)
);

create index if not exists commission_transfer_proofs_party_idx
  on public.commission_transfer_proofs (party_type, party_id, submitted_at desc);
create index if not exists commission_transfer_proofs_status_idx
  on public.commission_transfer_proofs (status, submitted_at desc);

-- صاحب المحل/المندوب بس هو اللي بيقدر يرفع باسمه.
create or replace function public.is_commission_party_owner(p_party_type text, p_party_id text, p_user uuid)
returns boolean language sql stable security definer set search_path to 'public' as $$
  select case
    when p_user is null then false
    when p_party_type = 'merchant' then exists (
      select 1 from public.merchant_stores s where s.id::text = p_party_id and s.owner_id = p_user)
    when p_party_type = 'courier' then exists (
      select 1 from public.courier_profiles c where c.user_id = p_user and c.user_id::text = p_party_id)
    else false
  end;
$$;

create or replace function public.submit_commission_transfer(
  p_party_type text, p_party_id text, p_amount numeric, p_channel_id uuid,
  p_proof_path text, p_reference text default null, p_note text default null)
returns uuid language plpgsql security definer set search_path to 'public' as $$
declare v_actor uuid := auth.uid(); v_id uuid; v_active boolean;
begin
  if v_actor is null then raise exception 'forbidden'; end if;
  if p_amount is null or p_amount <= 0 then raise exception 'bad_amount'; end if;
  if coalesce(btrim(p_proof_path), '') = '' then raise exception 'proof_required'; end if;
  if position(v_actor::text || '/' in p_proof_path) <> 1 then raise exception 'proof_path_forbidden'; end if;
  if not public.is_commission_party_owner(p_party_type, p_party_id, v_actor) then
    raise exception 'not_party_owner';
  end if;
  select is_active into v_active from public.payment_channels where id = p_channel_id;
  if v_active is null then raise exception 'unknown_channel'; end if;
  if not v_active then raise exception 'channel_inactive'; end if;

  insert into public.commission_transfer_proofs
    (party_type, party_id, amount, channel_id, reference, proof_path, note, submitted_by)
  values (p_party_type, p_party_id, p_amount, p_channel_id, p_reference, p_proof_path, p_note, v_actor)
  returning id into v_id;
  return v_id;
end $$;

create or replace function public.review_commission_transfer(
  p_id uuid, p_approve boolean, p_note text default null)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare v_actor uuid := auth.uid(); v public.commission_transfer_proofs; v_method text; v_code text; v_entry bigint;
begin
  if not public.is_ops_staff() then raise exception 'forbidden'; end if;
  select * into v from public.commission_transfer_proofs where id = p_id for update;
  if v.id is null then raise exception 'unknown_transfer'; end if;
  if v.status <> 'pending' then raise exception 'already_reviewed'; end if;
  select code into v_code from public.payment_channels where id = v.channel_id;
  v_method := case
    when v_code = 'cash' then 'cash'
    when v_code = 'bank_transfer' then 'bank_transfer'
    when v_code = 'instapay' then 'bank_transfer'
    else 'other' end;

  if p_approve then
    v_entry := public.post_commission_collection(
      v.party_type, v.party_id, v.amount, v_method,
      coalesce('تحويل ' || v_code || coalesce(' — ' || v.reference, ''), 'تحويل'));
    update public.commission_transfer_proofs
       set status = 'approved', reviewed_by = v_actor, reviewed_at = now(), ledger_entry_id = v_entry
     where id = p_id;
    return jsonb_build_object('ok', true, 'status', 'approved', 'ledger_entry_id', v_entry);
  else
    if coalesce(btrim(p_note), '') = '' then raise exception 'reason_required'; end if;
    update public.commission_transfer_proofs
       set status = 'rejected', reviewed_by = v_actor, reviewed_at = now(), reject_reason = p_note
     where id = p_id;
    return jsonb_build_object('ok', true, 'status', 'rejected');
  end if;
end $$;

create or replace function public.set_payment_channel(
  p_id uuid, p_code text, p_name_ar text, p_account_label text,
  p_account_name text, p_is_active boolean, p_sort_order integer)
returns uuid language plpgsql security definer set search_path to 'public' as $$
declare v_actor uuid := auth.uid(); v_id uuid := p_id;
begin
  if not public.is_ops_staff() then raise exception 'forbidden'; end if;
  if coalesce(btrim(p_name_ar), '') = '' then raise exception 'name_required'; end if;
  if v_id is null then
    insert into public.payment_channels (code, name_ar, account_label, account_name, is_active, sort_order, created_by)
    values (lower(btrim(p_code)), btrim(p_name_ar), p_account_label, p_account_name,
            coalesce(p_is_active, true), coalesce(p_sort_order, 100), v_actor)
    returning id into v_id;
  else
    update public.payment_channels
       set name_ar = btrim(p_name_ar), account_label = p_account_label, account_name = p_account_name,
           is_active = coalesce(p_is_active, true), sort_order = coalesce(p_sort_order, sort_order),
           updated_at = now()
     where id = v_id;
  end if;
  insert into public.pricing_audit (kind, target, note, changed_by)
  values ('payment_channel', v_id::text, coalesce('وسيلة تحصيل: ' || p_name_ar, 'وسيلة تحصيل'), v_actor);
  return v_id;
end $$;

alter table public.payment_channels enable row level security;
alter table public.commission_transfer_proofs enable row level security;

drop policy if exists payment_channels_read on public.payment_channels;
create policy payment_channels_read on public.payment_channels
  for select to authenticated using (is_active or public.is_ops_staff());

drop policy if exists proofs_read on public.commission_transfer_proofs;
create policy proofs_read on public.commission_transfer_proofs
  for select to authenticated
  using (public.is_ops_staff() or public.is_commission_party_owner(party_type, party_id, auth.uid()));

revoke insert, update, delete on public.commission_transfer_proofs from anon, authenticated;
revoke insert, update, delete on public.payment_channels from anon, authenticated;

-- تخزين صور التحويل: ملف خاص، والطرف بيحط ملفاته في فولدر بمعرّفه.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('commission-proofs', 'commission-proofs', false, 5242880,
        array['image/jpeg','image/png','image/webp','image/heic','application/pdf'])
on conflict (id) do update set file_size_limit = 5242880,
  allowed_mime_types = array['image/jpeg','image/png','image/webp','image/heic','application/pdf'];

drop policy if exists commission_proofs_insert on storage.objects;
create policy commission_proofs_insert on storage.objects
  for insert to authenticated
  with check (bucket_id = 'commission-proofs' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists commission_proofs_read on storage.objects;
create policy commission_proofs_read on storage.objects
  for select to authenticated
  using (bucket_id = 'commission-proofs'
         and ((storage.foldername(name))[1] = auth.uid()::text or public.is_ops_staff()));
