create or replace function public.match_store_offers_v2(p_limit integer default 5000)
returns jsonb
language plpgsql
security definer
set search_path to 'public'
as $$
declare v_conf int := 0; v_cand int := 0; r record; v_pid text; v_status text;
begin
  for r in
    select o.id, o.product_name_raw, o.brand, o.size
    from public.store_offers o
    where o.match_status = 'none'
    limit coalesce(p_limit, 5000)
  loop
    with tokens as (
      select distinct t
      from regexp_split_to_table(lower(r.product_name_raw), '[^a-z0-9\u0600-\u06FF]+') as t
      where length(t) > 1
        and t not in ('offer','pack','pcs','piece','pieces','the','and','with','for','of','size','ml','g','kg','l','x','new')
    ),
    translated as (
      select distinct coalesce(s.term_ar, tok.t) as ar
      from tokens tok
      left join public.catalog_synonyms s on s.term_en = tok.t
    )
    select p.id,
           case when bool_and(position(tr.ar in p.name) > 0) then 'confirmed' else 'candidate' end
      into v_pid, v_status
    from public.catalog_products p
    join translated tr on true
    where p.status = 'active'
      and (r.brand is null or p.brand is null or lower(btrim(p.brand)) = lower(btrim(r.brand)))
      and (r.size is null or p.size is null or lower(btrim(p.size)) = lower(btrim(r.size)))
    group by p.id
    having count(*) filter (where position(tr.ar in p.name) > 0) >= greatest(1, count(*) / 2)
    order by count(*) filter (where position(tr.ar in p.name) > 0) desc
    limit 1;

    if v_pid is not null then
      update public.store_offers
         set product_id = v_pid,
             match_status = v_status,
             match_note = case when v_status = 'confirmed'
                               then 'مطابقة بالماركة والمقاس وترجمة الصنف'
                               else 'تشابه بعد الترجمة — محتاج مراجعة' end,
             updated_at = now()
       where id = r.id;
      if v_status = 'confirmed' then v_conf := v_conf + 1; else v_cand := v_cand + 1; end if;
    end if;
  end loop;
  return jsonb_build_object('confirmed', v_conf, 'candidates', v_cand);
end $$;
