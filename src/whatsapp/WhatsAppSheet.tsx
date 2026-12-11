import { useEffect, useMemo, useState } from "react";
import { supabase, productImageUrl } from "../lib/supabase";

/**
 * /whatsapp-sheet — ورقة نقل يدوي لكتالوج WhatsApp Business.
 *
 * صفحة موبايل خفيفة: المنتجات اللي ليها صورة وسعر بس، مرتبة بالأقسام
 * (الأقسام اللي فيها منتجات أكتر الأول)، وبحث سريع، وزرار «انسخ» بينسخ
 * سطر واحد جاهز للصق في كتالوج واتساب.
 *
 * مش بتبيع ومش بتضيف للسلة. غرضها النقل اليدوي بس.
 */

type SheetItem = {
  id: string;
  name: string;
  section: string;
  size: string;
  price: number;
  image: string;
};

const LIMIT = 150;

const money = (value: number): string => `${value.toFixed(2)} جنيه`;

const oneLine = (item: SheetItem): string =>
  `${item.name} — ${item.size || "—"} — ${money(item.price)}`;

export default function WhatsAppSheet() {
  const [items, setItems] = useState<SheetItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [copiedId, setCopiedId] = useState("");

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const { data, error: readError } = await supabase
          .from("catalog_products")
          .select("id,name,section,size,price,image")
          .gt("price", 0)
          .not("image", "is", null)
          .neq("image", "")
          .eq("status", "active")
          .order("image_neutral", { ascending: false })
          .limit(LIMIT);
        if (!alive) return;
        if (readError) {
          setError(readError.message);
          setLoading(false);
          return;
        }
        const rows = (data || [])
          .map((row: any) => ({
            id: String(row.id),
            name: String(row.name || ""),
            section: String(row.section || "غير مصنّف"),
            size: String(row.size || ""),
            price: Number(row.price || 0),
            image: productImageUrl(row.image) || ""
          }))
          .filter((row) => row.price > 0 && row.image && row.name);
        setItems(rows);
        setLoading(false);
      } catch (err) {
        if (alive) {
          setError("تعذر تحميل المنتجات");
          setLoading(false);
        }
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  const grouped = useMemo(() => {
    const term = query.trim();
    const filtered = term
      ? items.filter(
          (item) =>
            item.name.includes(term) ||
            item.section.includes(term) ||
            item.size.includes(term)
        )
      : items;
    const buckets = new Map<string, SheetItem[]>();
    filtered.forEach((item) => {
      const bucket = buckets.get(item.section);
      if (bucket) bucket.push(item);
      else buckets.set(item.section, [item]);
    });
    // الأقسام اللي عليها حركة (أكتر منتجات في الورقة) الأول.
    return [...buckets.entries()].sort((a, b) => b[1].length - a[1].length);
  }, [items, query]);

  const copy = async (item: SheetItem) => {
    const line = oneLine(item);
    try {
      await navigator.clipboard.writeText(line);
    } catch {
      const area = document.createElement("textarea");
      area.value = line;
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      document.body.removeChild(area);
    }
    setCopiedId(item.id);
    window.setTimeout(() => setCopiedId(""), 1400);
  };

  const total = grouped.reduce((sum, [, list]) => sum + list.length, 0);

  return (
    <div dir="rtl" lang="ar" className="wa-sheet">
      <style>{`
        .wa-sheet { min-height:100vh; background:#fffaf6; color:#252525; font-family:inherit; padding:10px 10px 40px; }
        .wa-sheet-head { position:sticky; top:0; z-index:5; background:#fffaf6; padding:6px 0 8px; border-bottom:1px solid #f1e5dc; }
        .wa-sheet-title { display:flex; align-items:baseline; justify-content:space-between; gap:8px; }
        .wa-sheet-title h1 { font-size:15px; font-weight:900; margin:0; color:#14532d; }
        .wa-sheet-title span { font-size:10.5px; color:#777; font-weight:700; }
        .wa-sheet-search { width:100%; margin-top:7px; padding:9px 11px; border-radius:11px; border:1px solid #f1e5dc; background:#fff; font-size:13px; }
        .wa-sheet-sec { margin-top:12px; }
        .wa-sheet-sec h2 { font-size:12px; font-weight:900; color:#14532d; margin:0 0 6px; display:flex; align-items:center; gap:6px; }
        .wa-sheet-sec h2 i { font-style:normal; font-size:9.5px; font-weight:800; color:#9a3412; background:#fff0e5; border-radius:999px; padding:1px 7px; }
        .wa-sheet-row { display:flex; align-items:center; gap:9px; background:#fff; border:1px solid #f1e5dc; border-radius:12px; padding:7px; margin-bottom:6px; }
        .wa-sheet-row img { width:44px; height:44px; border-radius:9px; object-fit:contain; background:#fff; border:1px solid #f6efe7; flex:0 0 44px; }
        .wa-sheet-mid { flex:1; min-width:0; }
        .wa-sheet-name { font-size:12px; font-weight:800; line-height:1.35; }
        .wa-sheet-meta { font-size:10px; color:#777; margin-top:1px; }
        .wa-sheet-price { font-size:12.5px; font-weight:900; color:#14532d; margin-top:2px; }
        .wa-sheet-copy { flex:0 0 auto; font-size:10.5px; font-weight:900; border:1px solid #fdba74; color:#9a3412; background:#fff7ed; border-radius:9px; padding:7px 9px; }
        .wa-sheet-copy.is-done { border-color:#86efac; color:#166534; background:#dcfce7; }
        .wa-sheet-empty { text-align:center; color:#777; font-size:12px; padding:28px 8px; }
      `}</style>

      <div className="wa-sheet-head">
        <div className="wa-sheet-title">
          <h1>ورقة كتالوج واتساب</h1>
          <span>{total} منتج</span>
        </div>
        <input
          className="wa-sheet-search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="ابحث بالاسم أو القسم…"
          inputMode="search"
        />
      </div>

      {loading && <p className="wa-sheet-empty">بيحمّل…</p>}
      {!loading && error && <p className="wa-sheet-empty">{error}</p>}
      {!loading && !error && grouped.length === 0 && (
        <p className="wa-sheet-empty">مفيش منتجات مطابقة</p>
      )}

      {grouped.map(([section, list]) => (
        <section className="wa-sheet-sec" key={section}>
          <h2>
            {section} <i>{list.length}</i>
          </h2>
          {list.map((item) => (
            <div className="wa-sheet-row" key={item.id}>
              <img src={item.image} alt={item.name} loading="lazy" />
              <div className="wa-sheet-mid">
                <div className="wa-sheet-name">{item.name}</div>
                <div className="wa-sheet-meta">{item.size || "—"}</div>
                <div className="wa-sheet-price">{money(item.price)}</div>
              </div>
              <button
                type="button"
                className={`wa-sheet-copy${copiedId === item.id ? " is-done" : ""}`}
                onClick={() => copy(item)}
              >
                {copiedId === item.id ? "اتنسخ" : "انسخ"}
              </button>
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}
