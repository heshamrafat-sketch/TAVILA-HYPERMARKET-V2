create table if not exists public.catalog_synonyms (
  term_en text primary key,
  term_ar text not null,
  note text
);

insert into public.catalog_synonyms (term_en, term_ar)
select distinct on (term_en) term_en, term_ar from (values
 ('oil','زيت'),('olive','زيتون'),('hummus','حمص'),('honey','عسل'),('wafer','ويفر'),
 ('chocolate','شوكولاتة'),('cheese','جبن'),('milk','لبن'),('rice','أرز'),('sugar','سكر'),
 ('water','مياه'),('tissue','مناديل'),('soap','صابون'),('shampoo','شامبو'),
 ('toothpaste','معجون'),('detergent','منظف'),('bread','عيش'),('flour','دقيق'),
 ('tea','شاي'),('coffee','قهوة'),('juice','عصير'),('tuna','تونة'),('pasta','مكرونة'),
 ('salt','ملح'),('pepper','فلفل'),('dates','تمر'),('butter','زبدة'),('yogurt','زبادي'),
 ('cream','كريمة'),('biscuit','بسكويت'),('candy','حلوى'),('chips','شيبسي'),
 ('tomato','طماطم'),('potato','بطاطس'),('onion','بصل'),('garlic','ثوم'),
 ('cucumber','خيار'),('carrot','جزر'),('lemon','ليمون'),('apple','تفاح'),
 ('banana','موز'),('orange','برتقال'),('mango','مانجو'),('grape','عنب'),
 ('egg','بيض'),('eggs','بيض'),('chicken','دجاج'),('beef','لحم'),('meat','لحم'),
 ('fish','سمك'),('shrimp','جمبري'),('lentil','عدس'),('bean','فول'),('beans','فول'),
 ('chickpea','حمص'),('nut','مكسرات'),('nuts','مكسرات'),('almond','لوز'),
 ('hazelnut','بندق'),('pistachio','فستق'),('raisin','زبيب'),('vanilla','فانيليا'),
 ('cocoa','كاكاو'),('baking','خبز'),('powder','بودرة'),('sheet','شريط'),
 ('sheets','أقراص'),('laundry','غسيل'),('dish','أطباق'),('floor','أرضيات'),
 ('glass','زجاج'),('scourer','سلك'),('sponge','سفنجة'),('clothesline','حبل غسيل'),
 ('antibacterial','مضاد بكتيريا'),('colour','لون'),('color','لون'),('white','أبيض'),
 ('black','أسود'),('red','أحمر'),('green','أخضر'),('small','صغير'),('large','كبير'),
 ('medium','وسط'),('triple','ثلاثي'),('double','مزدوج'),('palm','نخيل'),('loofah','ليفة'),
 ('spa','سبا'),('shower','استحمام'),('hand','يد'),('face','وجه'),('body','جسم'),
 ('hair','شعر'),('oil','زيت'),('mixed','مشكل'),('frozen','مجمد'),('fresh','طازج'),
 ('smoked','مدخن'),('roasted','محمص'),('salted','مملح'),('sweet','حلو'),
 ('diet','دايت'),('zero','زيرو'),('light','لايت'),('kids','أطفال'),('baby','أطفال')
) as v(term_en, term_ar) order by term_en, term_ar
on conflict (term_en) do update set term_ar = excluded.term_ar;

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
    ),
    translated as (
      select coalesce(s.term_ar, tok.t) as ar
      from tokens tok
      left join public.catalog_synonyms s on s.term_en = tok.t
      where tok.t not in ('offer','pack','pcs','piece','pieces','the','and','with','for','of','size','ml','g','kg','l','x')
    )
    select p.id,
           case when bool_and(position(tr.ar in p.name) > 0) then 'confirmed' else 'candidate' end
      into v_pid, v_status
    from public.catalog_products p
    where p.status = 'active'
      and (r.brand is null or p.brand is null or lower(btrim(p.brand)) = lower(btrim(r.brand)))
      and (r.size is null or p.size is null or lower(btrim(p.size)) = lower(btrim(r.size)))
      and exists (select 1 from translated tr where position(tr.ar in p.name) > 0)
      and (select count(*) from translated) > 0
      and (select count(*) from translated tr where position(tr.ar in p.name) > 0) >=
          greatest(1, (select count(*) from translated) / 2)
    group by p.id
    order by (select count(*) from translated tr where position(tr.ar in p.name) > 0) desc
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
