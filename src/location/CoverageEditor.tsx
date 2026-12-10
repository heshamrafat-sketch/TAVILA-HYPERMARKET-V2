// محرّر تغطية التاجر: بيقرا ويكتب نفس خريطة merchantCoverage اللي الكتالوج
// بيفلتر بيها، فمفيش نسخة تانية من التغطية. القائمة كلها من بيانات اللوحة
// (readGeo)، مفيش أسماء مثبّتة في الكود.
import { useMemo, useState } from "react";
import { readGeo } from "../city/geo";
import {
  readCoverageMap,
  writeCoverageMap,
  type CoverageLevel,
} from "./merchantCoverage";

type Props = {
  merchantId: string;
  merchantName: string;
  onSaved?: () => void;
};

const LEVELS: { id: CoverageLevel; label: string }[] = [
  { id: "governorate", label: "محافظات" },
  { id: "city", label: "مدن" },
  { id: "district", label: "أحياء" },
];

export function CoverageEditor({ merchantId, merchantName, onSaved }: Props) {
  const geo = useMemo(() => readGeo(), []);
  const stored = useMemo(() => readCoverageMap()[merchantId], [merchantId]);
  const [level, setLevel] = useState<CoverageLevel>(stored?.level ?? "city");
  const [ids, setIds] = useState<string[]>(stored?.ids ?? []);
  const [saved, setSaved] = useState("");

  const options = useMemo(() => {
    if (level === "governorate") {
      return geo.governorates.map((g) => ({ id: g.id, name: g.name }));
    }
    if (level === "city") {
      return geo.cities.map((c) => ({
        id: c.id,
        name: `${c.name} — ${geo.governorates.find((g) => g.id === c.governorateId)?.name ?? ""}`.trim(),
      }));
    }
    return geo.cities.flatMap((c) =>
      c.districts.map((d) => ({ id: d.id, name: `${d.name} — ${c.name}` }))
    );
  }, [geo, level]);

  const toggle = (id: string) =>
    setIds((current) =>
      current.includes(id) ? current.filter((row) => row !== id) : [...current, id]
    );

  const save = () => {
    const map = readCoverageMap();
    if (ids.length === 0) {
      // قائمة فاضية = التاجر بيوصل كل حتة، وده الافتراضي الآمن.
      delete map[merchantId];
    } else {
      map[merchantId] = { level, ids };
    }
    writeCoverageMap(map);
    setSaved(ids.length === 0 ? "اتشالت التغطية: بيوصل كل المحافظات" : "اتحفظت التغطية");
    onSaved?.();
  };

  return (
    <div className="border border-tavila-border rounded-xl p-3 space-y-2 bg-tavila-bg/40">
      <div className="text-xs font-extrabold">تغطية {merchantName}</div>
      <div className="flex gap-1.5">
        {LEVELS.map((row) => (
          <button
            key={row.id}
            type="button"
            onClick={() => {
              setLevel(row.id);
              setIds([]);
            }}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold border ${
              level === row.id
                ? "bg-tavila-green text-white border-tavila-green"
                : "bg-white border-tavila-border text-tavila-text"
            }`}
          >
            {row.label}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-1.5 max-h-44 overflow-y-auto">
        {options.map((option) => {
          const on = ids.includes(option.id);
          return (
            <button
              key={option.id}
              type="button"
              onClick={() => toggle(option.id)}
              className={`px-2 py-1 rounded-lg text-[11px] font-bold border ${
                on
                  ? "bg-tavila-green-soft text-tavila-green border-tavila-green"
                  : "bg-white border-tavila-border text-tavila-muted"
              }`}
            >
              {option.name}
            </button>
          );
        })}
      </div>
      <p className="text-[11px] text-tavila-muted leading-relaxed">
        من غير أي اختيار، التاجر بيوصل كل المحافظات. اختار الأماكن اللي بيوصلها
        بس، ومنتجاته هتختفي من الأماكن التانية.
      </p>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={save}
          className="px-3 py-1.5 rounded-lg bg-tavila-green text-white text-[11px] font-extrabold"
        >
          حفظ التغطية
        </button>
        {saved && <span className="text-[11px] font-bold text-tavila-green">{saved}</span>}
      </div>
    </div>
  );
}
