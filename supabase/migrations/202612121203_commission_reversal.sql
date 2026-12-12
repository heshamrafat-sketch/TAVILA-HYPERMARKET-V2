-- المرتجعات والإلغاءات: العمولة بتترجع، ومستحق التاجر بيبقى صفر.
-- القيم الأصلية بتتحفظ في سجل التعديلات قبل التصفير.
create or replace function public.reverse_commission_on_cancel()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $$
begin
  if new.status in ('cancelled','merchant_rejected')
     and coalesce(old.status,'') not in ('cancelled','merchant_rejected')
     and coalesce(new.platform_commission, 0) <> 0 then
    insert into public.pricing_audit (kind, target, old_value, new_value, note, changed_by)
    values ('reversal', new.id::text, new.platform_commission, 0,
            'إلغاء الطلب: عمولة ' || new.platform_commission::text || ' اترجعت، ومستحق التاجر ' || coalesce(new.merchant_net,0)::text || ' اتصفّر',
            auth.uid());
    -- قيد عكسي لكل قيد أصلي، والأصل مبيتمسحش.
    insert into public.commission_ledger (party_type, party_id, order_id, order_item_id, entry_type, amount, balance_after, reverses_entry_id, note)
    select l.party_type, l.party_id, l.order_id, l.order_item_id, 'reversal', -l.amount,
           public.commission_balance(l.party_type, l.party_id) - l.amount, l.id, 'عكس عمولة بعد إلغاء الطلب'
      from public.commission_ledger l
     where l.order_id = new.id and l.entry_type = 'charge' and l.amount > 0
       and not exists (select 1 from public.commission_ledger x where x.reverses_entry_id = l.id);
    new.platform_commission := 0;
    new.merchant_net := 0;
    update public.order_items set commission_amount = 0 where order_id = new.id;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_reverse_commission_on_cancel on public.orders;
create trigger trg_reverse_commission_on_cancel
before update of status on public.orders
for each row execute function public.reverse_commission_on_cancel();
