// تغطية التاجر: المناطق اللي التاجر بيوصلها. المنتجات بتورث تغطية تاجرها،
// ومفيش منطقة على مستوى المنتج نفسه. تاجر من غير تغطية = بيوصل كل حتة في
// محافظته، عشان ما يختفيش حاجة من المتجر والتغطية لسه فاضية.
import { readGeo, type GeoStore } from "../city/geo";
import type { CustomerArea } from "./customerArea";

export type CoverageLevel = "governorate" | "city" | "district";

export type MerchantCoverage = {
  // مستوى التغطية اللي التاجر حدده
  level: CoverageLevel;
  // معرّفات المناطق على المستوى ده (محافظات أو مدن أو أحياء)
  ids: string[];
};

export type CoverageMap = Record<string, MerchantCoverage>;

// بيانات اللوحة: نفس كائن إعدادات اللوحة اللي فيه الأقسام والعروض.
const PANEL_KEY = "tavila_unified_control_center_v1";
const FIELD = "merchantCoverage";

const readPanel = (): Record<string, unknown> => {
  try {
    const raw = localStorage.getItem(PANEL_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? (parsed as Record<string, unknown>) : {};
  } catch {
    return {};
  }
};

export const readCoverageMap = (): CoverageMap => {
  const stored = readPanel()[FIELD];
  if (!stored || typeof stored !== "object") return {};
  const out: CoverageMap = {};
  Object.entries(stored as Record<string, unknown>).forEach(([merchantId, value]) => {
    const row = value as Partial<MerchantCoverage>;
    const level = row?.level;
    if (level !== "governorate" && level !== "city" && level !== "district") return;
    const ids = Array.isArray(row.ids) ? row.ids.filter((id): id is string => typeof id === "string") : [];
    out[merchantId] = { level, ids };
  });
  return out;
};

export const writeCoverageMap = (map: CoverageMap): void => {
  try {
    const panel = readPanel();
    panel[FIELD] = map;
    localStorage.setItem(PANEL_KEY, JSON.stringify(panel));
  } catch {
    // اللوحة مش قادرة تكتب: التغطية تفضل زي ما هي
  }
};

// التاجر بيوصل المكان ده؟
// - مفيش تغطية مسجّلة: أيوه (افتراضي بيحمي من الاختفاء).
// - تغطية بمستوى محافظة: لازم المحافظة تكون من ضمنها.
// - مستوى مدينة: المدينة المختارة من ضمنها.
// - مستوى حي: الحي المختار من ضمنها، ولو العميل مختارش حي بعد، بنشوف مدينته.
export const merchantServesArea = (
  merchantId: string | null | undefined,
  area: CustomerArea | null,
  coverage: CoverageMap = readCoverageMap()
): boolean => {
  // المتجر الكبير نفسه مالوش تغطية: بيوصل كل حتة.
  if (!merchantId) return true;
  if (!area) return true;
  const row = coverage[merchantId];
  if (!row || row.ids.length === 0) return true;
  if (row.level === "governorate") return row.ids.includes(area.governorateId);
  if (row.level === "city") return row.ids.includes(area.cityId);
  if (area.districtId) return row.ids.includes(area.districtId);
  return false;
};

export const merchantsServingArea = (
  area: CustomerArea | null,
  coverage: CoverageMap = readCoverageMap()
): string[] =>
  Object.entries(coverage)
    .filter(([merchantId]) => merchantServesArea(merchantId, area, coverage))
    .map(([merchantId]) => merchantId);

export const coverageLabel = (coverage: CoverageMap, merchantId: string, geo: GeoStore = readGeo()): string => {
  const row = coverage[merchantId];
  if (!row || row.ids.length === 0) return "كل المحافظات";
  const names = row.ids
    .map((id) => {
      if (row.level === "governorate") return geo.governorates.find((g) => g.id === id)?.name;
      if (row.level === "city") return geo.cities.find((c) => c.id === id)?.name;
      return geo.cities.flatMap((c) => c.districts).find((d) => d.id === id)?.name;
    })
    .filter((name): name is string => Boolean(name));
  return names.length ? names.join("، ") : "بدون مناطق";
};
