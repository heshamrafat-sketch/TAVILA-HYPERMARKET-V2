// اختيار العميل لمكانه: محافظة ← مدينة ← منطقة، من بيانات اللوحة نفسها.
// الاختيار بيعيش في التخزين الجلسي بس (sessionStorage) مع باقي حالة الجلسة،
// ومفيش أي حاجة بتتكتب على جهاز الزائر.
import { readGeo, type GeoStore } from "../city/geo";
import { sessionOnlyGet, sessionOnlyRemove, sessionOnlySet } from "../lib/sessionOnlyStorage";

export type CustomerArea = {
  governorateId: string;
  cityId: string;
  districtId: string;
  // المصدر: اختيار يدوي ولا ملء تلقائي من الموقع.
  source: "manual" | "gps";
};

const AREA_KEY = "tavila-customer-area-v1";

export const readCustomerArea = (): CustomerArea | null => {
  const raw = sessionOnlyGet(AREA_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<CustomerArea>;
    if (!parsed || typeof parsed.governorateId !== "string" || !parsed.governorateId) return null;
    if (typeof parsed.cityId !== "string" || !parsed.cityId) return null;
    return {
      governorateId: parsed.governorateId,
      cityId: parsed.cityId,
      districtId: typeof parsed.districtId === "string" ? parsed.districtId : "",
      source: parsed.source === "gps" ? "gps" : "manual"
    };
  } catch {
    return null;
  }
};

export const writeCustomerArea = (area: CustomerArea): void => {
  sessionOnlySet(AREA_KEY, JSON.stringify(area));
};

export const clearCustomerArea = (): void => {
  sessionOnlyRemove(AREA_KEY);
};

// المحافظات الشغالة بس: الموقوفة ما تظهرش للعميل.
export const activeGovernorates = (geo: GeoStore) =>
  geo.governorates.filter((item) => item.active);

export const citiesOf = (geo: GeoStore, governorateId: string) =>
  geo.cities.filter((city) => city.governorateId === governorateId && city.active);

export const districtsOf = (geo: GeoStore, cityId: string) => {
  const city = geo.cities.find((item) => item.id === cityId);
  if (!city) return [];
  return city.districts.filter((district) => district.active);
};

// أقل تكلفة: أول محافظة شغالة وأول مدينة فيها، عشان الشريط يبقى له معنى من
// غير ما نفترض اختيار العميل.
export const defaultCustomerArea = (geo: GeoStore = readGeo()): CustomerArea | null => {
  const governorate = activeGovernorates(geo)[0];
  if (!governorate) return null;
  const city = citiesOf(geo, governorate.id)[0];
  if (!city) return null;
  return {
    governorateId: governorate.id,
    cityId: city.id,
    districtId: city.districts.find((d) => d.active)?.id ?? "",
    source: "manual"
  };
};

export const areaLabel = (area: CustomerArea | null, geo: GeoStore, language: "ar" | "en"): string => {
  if (!area) return language === "ar" ? "اختار مكانك" : "Choose your area";
  const governorate = geo.governorates.find((g) => g.id === area.governorateId);
  const city = geo.cities.find((c) => c.id === area.cityId);
  const district = city?.districts.find((d) => d.id === area.districtId);
  const parts = [district?.name, city?.name, governorate?.name].filter(Boolean);
  return parts.length ? parts.join(language === "ar" ? "، " : ", ") : "—";
};
