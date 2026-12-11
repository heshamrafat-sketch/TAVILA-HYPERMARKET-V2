import { useEffect, useMemo, useState } from "react";
import "./pricing.css";
import { supabase } from "../supabaseClient";
import catalogRows from "../data/catalogExport.json";
import {
  DEFAULT_SECTION_FACTORS,
  FACTORS_SETTING_KEY,
  factorFor
} from "./sectionFactors";

/**
 * شاشة التسعير: صف واحد لكل منتج، فيه سعر العبور وسعر جملة بورسعيد والقطاعي،
 * وتكلفة الشراء والنقل، والتكلفة الفعلية، وسعر البيع، والربح للوحدة والهامش.
 *
 * الأرقام بتتعدل من الشاشة وبتتحفظ في الداتابيز (جدول product_costs)، مش في
 * المتصفح. وكل سعر بيتسجل معاه تاريخ آخر تحديث ومصدره.
 *
 * ربح المنصة من الأوردرات الحقيقية مش من الهامش النظري، فهو في عمود منفصل
 * ولسه مش مربوط بالأوردرات — بيتكتب «—» لحد ما يتربط.
 */

type CatalogRow = {
  id: string;
  name: string;
  section: string;
  subdivision: string;
  price: number | null;
};

type CostRow = {
  product_id: string;
  product_name: string | null;
  category: string | null;
  obour_price: number | null;
  obour_source: string | null;
  obour_updated_at: string | null;
  wholesale_price: number | null;
  wholesale_source: string | null;
  wholesale_updated_at: string | null;
  retail_price: number | null;
  retail_source: string | null;
  retail_updated_at: string | null;
  purchase_cost: number | null;
  transport_cost: number | null;
  sale_price: number | null;
  updated_at: string | null;
};

type Draft = {
  obour_price: string;
  wholesale_price: string;
  retail_price: string;
  purchase_cost: string;
  transport_cost: string;
  sale_price: string;
};

const catalog = catalogRows as CatalogRow[];

/** لينك المنتج المباشر اللي بيتنسخ للإعلانات: /p/<id> */
const productShareLink = (id: string): string =>
  `${typeof window !== 'undefined' ? window.location.origin : ''}/p/${encodeURIComponent(id)}`;

const copyLink = async (id: string): Promise<boolean> => {
  const url = productShareLink(id);
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(url);
      return true;
    }
  } catch {
    return false;
  }
  return false;
};


const num = (value: string): number | null => {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const parsed = Number(trimmed.replace(/[^\d.-]/g, ""));
  return Number.isFinite(parsed) ? parsed : null;
};

const egp = (value: number | null): string =>
  value === null ? "—" : `${value.toFixed(2)} ج`;

const day = (iso: string | null): string => {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("ar-EG", { day: "2-digit", month: "2-digit", year: "2-digit" });
};

const draftFrom = (row?: CostRow): Draft => ({
  obour_price: row?.obour_price != null ? String(row.obour_price) : "",
  wholesale_price: row?.wholesale_price != null ? String(row.wholesale_price) : "",
  retail_price: row?.retail_price != null ? String(row.retail_price) : "",
  purchase_cost: row?.purchase_cost != null ? String(row.purchase_cost) : "",
  transport_cost: row?.transport_cost != null ? String(row.transport_cost) : "",
  sale_price: row?.sale_price != null ? String(row.sale_price) : ""
});

const computed = (draft: Draft) => {
  const purchase = num(draft.purchase_cost);
  const transport = num(draft.transport_cost);
  // مفيش تكلفة متسجلة = «—»، مش صفر
  const actual =
    purchase === null && transport === null ? null : (purchase ?? 0) + (transport ?? 0);
  const sale = num(draft.sale_price);
  const profit = sale === null || actual === null ? null : sale - actual;
  const margin = sale === null || sale <= 0 || profit === null ? null : (profit / sale) * 100;
  return { actual, sale, profit, margin };
};

export default function PricingCenter({ userName }: { userName?: string }) {
  const [rows, setRows] = useState<Record<string, CostRow>>({});
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState<string | null>(null);
  const [savedAt, setSavedAt] = useState<string>("");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("الكل");
  const [sort, setSort] = useState<"margin" | "name" | "category">("margin");
  const [limit, setLimit] = useState(40);
  const [bulkOpen, setBulkOpen] = useState(false);
  const [copiedId, setCopiedId] = useState("");
  const [factors, setFactors] = useState<Record<string, number>>(DEFAULT_SECTION_FACTORS);
  const [factorsOpen, setFactorsOpen] = useState(false);
  const [factorsSaved, setFactorsSaved] = useState("");

  useEffect(() => {
    let alive = true;
    const load = async () => {
      const { data, error: loadError } = await supabase
        .from("product_costs")
        .select(
          "product_id, product_name, category, obour_price, obour_source, obour_updated_at, wholesale_price, wholesale_source, wholesale_updated_at, retail_price, retail_source, retail_updated_at, purchase_cost, transport_cost, sale_price, updated_at"
        );
      if (!alive) return;
      if (loadError) {
        // القراءة محمية بصلاحية الموظف؛ لو مش مسجّل دخول بنقولها بالعربي
        // بدل ما نرمي رسالة قاعدة البيانات.
        setError(
          /permission|policy|row-level/i.test(loadError.message)
            ? "الأسعار بتتقرا بعد تسجيل دخول الموظف — سجّل الدخول وشوفها."
            : loadError.message
        );
      }
      const map: Record<string, CostRow> = {};
      (data as CostRow[] | null)?.forEach((row) => {
        map[row.product_id] = row;
      });
      setRows(map);
      setLoading(false);
    };
    load();
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    let alive = true;
    const load = async () => {
      const { data } = await supabase
        .from("pricing_settings")
        .select("value")
        .eq("key", FACTORS_SETTING_KEY)
        .maybeSingle();
      if (!alive || !data || !data.value) return;
      setFactors({ ...DEFAULT_SECTION_FACTORS, ...(data.value as Record<string, number>) });
    };
    load();
    return () => {
      alive = false;
    };
  }, []);

  const saveFactors = async () => {
    const { error: saveError } = await supabase
      .from("pricing_settings")
      .upsert(
        { key: FACTORS_SETTING_KEY, value: factors, updated_at: new Date().toISOString(), updated_by: userName ?? null },
        { onConflict: "key" }
      );
    if (saveError) {
      setError(saveError.message);
      return;
    }
    setFactorsSaved(new Date().toLocaleTimeString("ar-EG"));
    setError("");
  };

  const categories = useMemo(() => {
    const set = new Set<string>();
    catalog.forEach((item) => set.add(item.section));
    return ["الكل", ...[...set].sort()];
  }, []);

  const draftFor = (id: string): Draft => drafts[id] ?? draftFrom(rows[id]);

  const setField = (id: string, field: keyof Draft, value: string) => {
    setDrafts((prev) => ({ ...prev, [id]: { ...(prev[id] ?? draftFrom(rows[id])), [field]: value } }));
  };

  const saveRow = async (item: CatalogRow) => {
    const draft = draftFor(item.id);
    const now = new Date().toISOString();
    const prev = rows[item.id];
    setSaving(item.id);
    const payload = {
      product_id: item.id,
      product_name: item.name,
      category: item.section,
      obour_price: num(draft.obour_price),
      obour_source: "إدخال يدوي",
      obour_updated_at: num(draft.obour_price) === null ? prev?.obour_updated_at ?? null : now,
      wholesale_price: num(draft.wholesale_price),
      wholesale_source: "إدخال يدوي",
      wholesale_updated_at:
        num(draft.wholesale_price) === null ? prev?.wholesale_updated_at ?? null : now,
      retail_price: num(draft.retail_price),
      retail_source: "إدخال يدوي",
      retail_updated_at: num(draft.retail_price) === null ? prev?.retail_updated_at ?? null : now,
      purchase_cost: num(draft.purchase_cost),
      transport_cost: num(draft.transport_cost),
      sale_price: num(draft.sale_price),
      updated_at: now,
      updated_by: userName ?? null
    };
    const { error: saveError } = await supabase
      .from("product_costs")
      .upsert(payload, { onConflict: "product_id" });
    setSaving(null);
    if (saveError) {
      setError(saveError.message);
      return;
    }
    setRows((prevRows) => ({ ...prevRows, [item.id]: payload as unknown as CostRow }));
    setDrafts((prevDrafts) => {
      const next = { ...prevDrafts };
      delete next[item.id];
      return next;
    });
    setSavedAt(new Date().toLocaleTimeString("ar-EG"));
    setError("");
  };

  const visible = useMemo(() => {
    const text = query.trim();
    const list = catalog
      .filter((item) => (category === "الكل" ? true : item.section === category))
      .filter((item) => (text ? item.name.includes(text) : true))
      .map((item) => {
        const draft = drafts[item.id] ?? draftFrom(rows[item.id]);
        const calc = computed(draft);
        return { item, draft, calc };
      });

    if (sort === "name") list.sort((a, b) => a.item.name.localeCompare(b.item.name, "ar"));
    else if (sort === "category")
      list.sort((a, b) => a.item.section.localeCompare(b.item.section, "ar"));
    else
      list.sort((a, b) => {
        const am = a.calc.margin;
        const bm = b.calc.margin;
        if (am === null && bm === null) return 0;
        if (am === null) return 1;
        if (bm === null) return -1;
        return am - bm;
      });
    return list;
  }, [catalog, category, query, sort, drafts, rows]);

  const tone = (calc: ReturnType<typeof computed>): string => {
    if (calc.sale !== null && calc.profit !== null && calc.profit < 0) return "pc-bad";
    if (calc.margin !== null && calc.margin < 10) return "pc-warn";
    return "";
  };

  const field = (
    id: string,
    key: keyof Draft,
    placeholder: string,
    source?: { source: string | null; at: string | null }
  ) => (
    <label className="pc-field">
      <input
        type="text"
        inputMode="decimal"
        value={draftFor(id)[key]}
        placeholder={placeholder}
        onChange={(event) => setField(id, key, event.target.value)}
      />
      {source ? (
        <small>
          {source.source ?? "—"} • {day(source.at)}
        </small>
      ) : null}
    </label>
  );

  return (
    <div className="pc-shell" dir="rtl" lang="ar">
      <header className="pc-head">
        <div>
          <h1>التسعير</h1>
          <p>
            سعر العبور، جملة بورسعيد، القطاعي، والتكلفة الفعلية — والتعديل بيتحفظ في الداتابيز
          </p>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button type="button" className="pc-primary" onClick={() => setBulkOpen((open) => !open)}>
            {bulkOpen ? "إغلاق الإدخال السريع" : "إدخال أسعار السوق"}
          </button>
          <button
            type="button"
            className="pc-secondary"
            onClick={() => setFactorsOpen((open) => !open)}
          >
            {factorsOpen ? "إغلاق معاملات الأقسام" : "معاملات الأقسام"}
          </button>
        </div>
      </header>

      {error ? <div className="pc-error">{error}</div> : null}

      {factorsOpen ? (
        <section className="pc-bulk">
          <h2>معاملات الأقسام</h2>
          <p>
            سعر البيع = سعر السوق × المعامل. الأساسيات جوه البقالة والحبوب على{" "}
            {factorFor("البقالة والحبوب", "الأرز", "أرز").toFixed(2)}.
          </p>
          <div className="pc-bulk-list">
            {Object.keys(DEFAULT_SECTION_FACTORS).map((name) => (
              <div className="pc-bulk-row" key={name} style={{ gridTemplateColumns: "1fr auto" }}>
                <strong>{name}</strong>
                <input
                  type="text"
                  inputMode="decimal"
                  value={String(factors[name] ?? DEFAULT_SECTION_FACTORS[name])}
                  onChange={(event) =>
                    setFactors((prev) => ({ ...prev, [name]: Number(event.target.value) || 1 }))
                  }
                  style={{
                    width: 76,
                    padding: "7px 8px",
                    border: "1px solid #f1e5dc",
                    borderRadius: 9,
                    textAlign: "center",
                    fontWeight: 800
                  }}
                />
              </div>
            ))}
          </div>
          <button type="button" className="pc-save" onClick={saveFactors}>
            حفظ المعاملات
          </button>
          {factorsSaved ? <span className="pc-updated">اتحفظت {factorsSaved}</span> : null}
        </section>
      ) : null}

      <div className="pc-controls">
        <input
          type="search"
          placeholder="ابحث باسم المنتج"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <select value={category} onChange={(event) => setCategory(event.target.value)}>
          {categories.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
        <select value={sort} onChange={(event) => setSort(event.target.value as typeof sort)}>
          <option value="margin">ترتيب بالهامش (الأقل الأول)</option>
          <option value="name">ترتيب بالاسم</option>
          <option value="category">ترتيب بالقسم</option>
        </select>
        <span className="pc-count">{visible.length} منتج</span>
      </div>

      {bulkOpen ? (
        <section className="pc-bulk">
          <h2>إدخال أسعار السوق</h2>
          <p>اكتب العبور والجملة والقطاعي بس، وبعدها اضغط حفظ الصف.</p>
          <div className="pc-bulk-list">
            {visible.slice(0, 30).map(({ item }) => (
              <div className="pc-bulk-row" key={item.id}>
                <strong>{item.name}</strong>
                <div className="pc-bulk-inputs">
                  {field(item.id, "obour_price", "العبور")}
                  {field(item.id, "wholesale_price", "جملة")}
                  {field(item.id, "retail_price", "قطاعي")}
                </div>
                <button
                  type="button"
                  className="pc-save"
                  onClick={() => saveRow(item)}
                  disabled={saving === item.id}
                >
                  {saving === item.id ? "..." : "حفظ"}
                </button>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {loading ? <p className="pc-loading">جاري تحميل الأسعار…</p> : null}

      <div className="pc-list">
        {visible.slice(0, limit).map(({ item, draft, calc }) => (
          <article className={`pc-card ${tone(calc)}`} key={item.id}>
            <div className="pc-card-head">
              <strong>{item.name}</strong>
              <span>{item.section}</span>
            </div>

            <div className="pc-grid">
              {field(item.id, "obour_price", "سعر العبور", {
                source: rows[item.id]?.obour_source ?? null,
                at: rows[item.id]?.obour_updated_at ?? null
              })}
              {field(item.id, "wholesale_price", "جملة بورسعيد", {
                source: rows[item.id]?.wholesale_source ?? null,
                at: rows[item.id]?.wholesale_updated_at ?? null
              })}
              {field(item.id, "retail_price", "قطاعي", {
                source: rows[item.id]?.retail_source ?? null,
                at: rows[item.id]?.retail_updated_at ?? null
              })}
              {field(item.id, "purchase_cost", "تكلفة الشراء")}
              {field(item.id, "transport_cost", "تكلفة النقل")}
              {field(item.id, "sale_price", "سعر البيع")}
            </div>

            <div className="pc-figures">
              <span>
                التكلفة الفعلية <b>{egp(calc.actual)}</b>
              </span>
              <span>
                الربح للوحدة <b>{egp(calc.profit)}</b>
              </span>
              <span>
                الهامش{" "}
                <b>{calc.margin === null ? "—" : `${calc.margin.toFixed(1)}%`}</b>
              </span>
              <span className="pc-muted">
                ربح المنصة من الأوردرات <b>—</b>
              </span>
            </div>

            <div className="pc-card-foot">
              <span className="pc-updated">
                آخر تحديث {day(rows[item.id]?.updated_at ?? null)}
              </span>
              <button
                type="button"
                className="pc-link"
                onClick={async () => {
                  const ok = await copyLink(item.id);
                  setCopiedId(ok ? item.id : "");
                  window.setTimeout(() => setCopiedId(""), 1600);
                }}
              >
                {copiedId === item.id ? "اتنسخ" : "لينك المنتج"}
              </button>
              <button
                type="button"
                className="pc-save"
                onClick={() => saveRow(item)}
                disabled={saving === item.id}
              >
                {saving === item.id ? "جاري الحفظ…" : "حفظ الصف"}
              </button>
            </div>
          </article>
        ))}
      </div>

      {visible.length > limit ? (
        <button type="button" className="pc-more" onClick={() => setLimit((value) => value + 40)}>
          عرض {Math.min(40, visible.length - limit)} منتج كمان
        </button>
      ) : null}

      <footer className="pc-foot">
        <span>الأسعار بتتحفظ في جدول product_costs على الداتابيز.</span>
        {savedAt ? <span>آخر حفظ {savedAt}</span> : null}
        <span className="pc-muted">
          ربح المنصة من الأوردرات لسه مش مربوط — العمود بيتكتب «—» لحد ما يتربط.
        </span>
      </footer>
    </div>
  );
}
