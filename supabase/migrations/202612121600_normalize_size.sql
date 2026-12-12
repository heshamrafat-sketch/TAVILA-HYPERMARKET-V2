-- تطبيع المقاس: يحوّل «500ml / 500 مل / 0.5 لتر» لنفس القيمة، ونفس الحكاية للجرام والكيلو والقطع.
create or replace function public.normalize_size(p_raw text)
returns text
language plpgsql
immutable
as $$
declare t text; n numeric; unit text; base text; factor numeric;
begin
  if p_raw is null then return null; end if;
  t := lower(btrim(p_raw));
  t := translate(t, '٠١٢٣٤٥٦٧٨٩', '0123456789');
  t := replace(t, ',', '.');
  t := btrim(regexp_replace(t, '\s+', ' ', 'g'));
  if t = '' then return null; end if;
  -- أول رقم في النص
  n := (regexp_match(t, '(\d+(?:\.\d+)?)'))[1]::numeric;
  if n is null then return null; end if;
  unit := lower((regexp_match(t, '(\d+(?:\.\d+)?)\s*([^\d\s\.]+)'))[2]);
  if unit is null then return n::text; end if;

  if unit in ('ml','ملي','مل','مليلتر','مليليتر','مليلترات') then base := 'ml'; factor := 1;
  elsif unit in ('l','لتر','لترات','ليتر','lt') then base := 'ml'; factor := 1000;
  elsif unit in ('جم','جرام','جرامات','غرام','g','gm','gr') then base := 'g'; factor := 1;
  elsif unit in ('كجم','كج','كيلو','كيلوجرام','كيلوجرامات','kg','kgs') then base := 'g'; factor := 1000;
  elsif unit in ('قطعة','قطع','قطعه','pcs','pc','piece','pieces') then base := 'pcs'; factor := 1;
  elsif unit in ('عبوة','علبة','عبوه','pack','packs') then base := 'pack'; factor := 1;
  else return n::text || unit;
  end if;
  return trim_scale(n * factor)::text || base;
end $$;
