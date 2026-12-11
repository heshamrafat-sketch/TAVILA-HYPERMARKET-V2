// المدن والمناطق وشركات التوصيل: بيانات تُدار من اللوحة، لا شيء منها مثبّت في الكود.
// تُخزَّن في localStorage لحد ما تُربط قاعدة البيانات، وكل الشاشات تقرأ منها.

export type District = {
  id: string;
  name: string;
  active: boolean;
  /** رسوم المنطقة زي ما الإدارة كتبتها. null يعني لسه متحددتش، ومش معناها صفر. */
};

// المحافظة فوق المدينة: العميل بيختار محافظته، واللي بيظهر له هو مدنها بس.
export type Governorate = {
  id: string;
  name: string;
  active: boolean;
};

export type City = {
  id: string;
  name: string;
  governorateId: string;
  active: boolean;
  districts: District[];
};

export type CompanyCourier = {
  id: string;
  name: string;
  phone: string;
  // معرّف المنطقة، مش اسمها: تغيير الاسم مش بيأثر على المندوب.
  districtId: string;
  active: boolean;
};

export type DeliveryCompany = {
  id: string;
  name: string;
  phone: string;
  districtIds: string[];
  active: boolean;
  couriers: CompanyCourier[];
};

export type GeoStore = {
  governorates: Governorate[];
  cities: City[];
  companies: DeliveryCompany[];
};

const GEO_KEY = "tavila_geo_v1";

export const DEFAULT_GEO: GeoStore = {
  governorates: [
    { id: "gov-portsaid", name: "بورسعيد", active: true },
    { id: "gov-ismailia", name: "الإسماعيلية", active: false },
    { id: "gov-suez", name: "السويس", active: false },
  ],
  cities: [
    {
      id: "portsaid",
      name: "بورسعيد",
      governorateId: "gov-portsaid",
      active: true,
      districts: [
        { id: "sharq", name: "الشرق", active: true },
        // شرق بورسعيد (سلام مصر) منطقة شرق القناة، مش حي الشرق، ومفيش توصيل لها.
        { id: "sharq-borsaid", name: "شرق بورسعيد", active: true },
        // سلام مصر اسم تاني لنفس المنطقة شرق القناة، بنسجله عشان عنوان العميل يتحل لمنطقة.
        { id: "salam-masr", name: "سلام مصر", active: true },
        // حي الغرب حي عادي في بورسعيد، ومفيش توصيل له.
        { id: "gharb", name: "الغرب", active: true },
        { id: "arab", name: "العرب", active: true },
        { id: "manakh", name: "المناخ", active: true },
        { id: "dawahi", name: "الضواحي", active: true },
        { id: "zohour", name: "الزهور", active: true },
        { id: "ganoub", name: "الجنوب", active: true },
        { id: "salam", name: "السلام", active: true },
        // منطقتين بيرجعلهم سعر مختلف في قواعد الرسوم الرسمية.
        { id: "emirati", name: "الحي الإماراتي", active: true },
        { id: "fayrouz", name: "الفيروز", active: true },
      ],
    },
    // بورفؤاد مدينة في المحافظة، مش حي في مدينة بورسعيد.
    {
      id: "portfouad",
      name: "بورفؤاد",
      governorateId: "gov-portsaid",
      active: true,
      districts: [{ id: "portfouad", name: "بورفؤاد", active: true }],
    },
    {
      id: "ismailia",
      name: "الإسماعيلية",
      governorateId: "gov-ismailia",
      active: false,
      districts: [
        { id: "ism-1", name: "حي أول", active: false },
        { id: "ism-2", name: "حي ثان", active: false },
      ],
    },
    {
      id: "suez",
      name: "السويس",
      governorateId: "gov-suez",
      active: false,
      districts: [
        { id: "suez-1", name: "الأربعين", active: false },
        { id: "suez-2", name: "فيصل", active: false },
      ],
    },
  ],
  companies: [
    {
      id: "comp-nile",
      name: "النيل للتوصيل السريع",
      phone: "+20663400101",
      districtIds: ["sharq", "arab", "manakh"],
      active: true,
      couriers: [
        { id: "c-1", name: "كريم سمير", phone: "01111112233", districtId: "sharq", active: true },
        { id: "c-2", name: "تامر حسن", phone: "01122223344", districtId: "arab", active: true },
      ],
    },
    {
      id: "comp-port",
      name: "بورسعيد إكسبريس",
      phone: "+20663400102",
      districtIds: ["portfouad", "dawahi", "zohour"],
      active: true,
      couriers: [
        { id: "c-3", name: "يوسف عادل", phone: "01133334455", districtId: "portfouad", active: true },
      ],
    },
  ],
};

const clone = (value: GeoStore): GeoStore => JSON.parse(JSON.stringify(value)) as GeoStore;

// نسخة أقدم كانت بتخزّن أسماء المناطق جوه الشركات والمناديب. بنحوّلها لمعرّفات
// وقت القراءة، فالتخزين القديم بيفضل شغّال من غير ما حد يعمل حاجة.
const migrateCompanies = (geo: GeoStore): GeoStore => {
  const nameToId = new Map<string, string>();
  geo.cities.forEach((city) =>
    city.districts.forEach((district) => {
      nameToId.set(district.id, district.id);
      nameToId.set(district.name, district.id);
    })
  );
  const toId = (value: string | undefined): string => (value ? nameToId.get(value) ?? value : "");
  return {
    ...geo,
    companies: geo.companies.map((company) => {
      const loose = company as unknown as {
        districtIds?: string[];
        districts?: string[];
        couriers: Array<CompanyCourier & { district?: string }>;
      };
      const ids = (loose.districtIds ?? loose.districts ?? []).map(toId).filter(Boolean);
      return {
        ...company,
        districtIds: ids,
        couriers: loose.couriers.map((courier) => ({
          ...courier,
          districtId: toId(courier.districtId ?? courier.district),
        })),
      };
    }),
  };
};

// المحافظات اتضافت بعد ما التخزين كان بيحمل اسم المحافظة جوه المدينة. بنبنيها
// من الأسماء القديمة مرة واحدة، فالبيانات القديمة تفضل شغالة.
const deriveGovernorates = (cities: Array<City & { governorate?: string }>): Governorate[] => {
  const byName = new Map<string, Governorate>();
  cities.forEach((city) => {
    const name = (city.governorate ?? "").trim() || city.name;
    if (!byName.has(name)) {
      byName.set(name, {
        id: `gov-${name.replace(/\s+/g, "-")}`,
        name,
        active: Boolean(city.active),
      });
    } else if (city.active) {
      const existing = byName.get(name) as Governorate;
      byName.set(name, { ...existing, active: true });
    }
  });
  return [...byName.values()];
};

// بورفؤاد اتحوّلت من حي لمدينة، و«الغرب» اتضاف. الترحيل بيمشي على التخزين
// القديم مرة واحدة عشان البيانات اللي فيه تفضل زي ما هي.
const migrateDistricts = (cities: City[]): City[] => {
  const cleaned = cities.map((city) => ({
    ...city,
    districts: city.districts.filter(
      (district) => !(district.id === "portfouad" && city.id === "portsaid")
    ),
  }));
  const portSaid = cleaned.find((city) => city.id === "portsaid");
  if (portSaid && !portSaid.districts.some((district) => district.id === "gharb")) {
    const index = portSaid.districts.findIndex((district) => district.id === "sharq");
    const next = [...portSaid.districts];
    next.splice(index + 1, 0, { id: "gharb", name: "الغرب", active: true });
    portSaid.districts = next;
  }
  if (!cleaned.some((city) => city.id === "portfouad")) {
    cleaned.push({
      id: "portfouad",
      name: "بورفؤاد",
      governorateId: portSaid?.governorateId ?? "gov-portsaid",
      active: true,
      districts: [{ id: "portfouad", name: "بورفؤاد", active: true }],
    });
  }
  return cleaned;
};

const migrateGeo = (parsed: Partial<GeoStore>): GeoStore => {
  const legacyCities = (parsed.cities ?? []) as Array<City & { governorate?: string }>;
  const governorates =
    Array.isArray(parsed.governorates) && parsed.governorates.length > 0
      ? parsed.governorates
      : deriveGovernorates(legacyCities);
  const cities: City[] = migrateDistricts(legacyCities.map((city) => {
    const governorateId =
      city.governorateId ||
      governorates.find((governorate) => governorate.name === city.governorate)?.id ||
      governorates[0]?.id ||
      "";
    return { ...city, governorateId };
  }));
  return migrateCompanies({
    governorates,
    cities,
    companies: parsed.companies ?? [],
  });
};

export const readGeo = (): GeoStore => {
  try {
    const raw = localStorage.getItem(GEO_KEY);
    if (!raw) return clone(DEFAULT_GEO);
    const parsed = JSON.parse(raw) as Partial<GeoStore>;
    if (!parsed || !Array.isArray(parsed.cities) || !Array.isArray(parsed.companies)) {
      return clone(DEFAULT_GEO);
    }
    return migrateGeo(parsed);
  } catch {
    return clone(DEFAULT_GEO);
  }
};

export const writeGeo = (value: GeoStore): void => {
  try {
    localStorage.setItem(GEO_KEY, JSON.stringify(value));
  } catch {
    // لو التخزين مش متاح، التغيير يفضل على الشاشة بس
  }
};

export const activeGovernorates = (geo: GeoStore): Governorate[] =>
  geo.governorates.filter((governorate) => governorate.active);

export const findGovernorate = (geo: GeoStore, id: string): Governorate | null =>
  geo.governorates.find((governorate) => governorate.id === id) ?? null;

export const governorateOfCity = (geo: GeoStore, cityId: string): Governorate | null => {
  const city = geo.cities.find((item) => item.id === cityId);
  return city ? findGovernorate(geo, city.governorateId) : null;
};

export const citiesInGovernorate = (geo: GeoStore, governorateId: string): City[] =>
  geo.cities.filter((city) => city.governorateId === governorateId);

export const activeCities = (geo: GeoStore): City[] =>
  geo.cities.filter((city) => city.active);

// المدن المفعّلة جوه محافظة مفعّلة، وهي اللي بتظهر للعميل.
export const activeCitiesIn = (geo: GeoStore, governorateId: string): City[] =>
  geo.governorates.some((governorate) => governorate.id === governorateId && governorate.active)
    ? geo.cities.filter((city) => city.active && city.governorateId === governorateId)
    : [];

export const governorateOfDistrict = (
  geo: GeoStore,
  districtId: string
): Governorate | null => {
  const found = findDistrict(geo, districtId);
  return found ? findGovernorate(geo, found.city.governorateId) : null;
};

export const cityOfDistrict = (geo: GeoStore, districtId: string): City | null => {
  const found = findDistrict(geo, districtId);
  return found ? found.city : null;
};

export const activeDistrictNames = (city: City | undefined): string[] =>
  city ? city.districts.filter((district) => district.active).map((district) => district.name) : [];

export const findDistrict = (
  geo: GeoStore,
  districtId: string
): { city: City; district: District } | null => {
  if (!districtId) return null;
  for (const city of geo.cities) {
    const district = city.districts.find((item) => item.id === districtId);
    if (district) return { city, district };
  }
  return null;
};

// اسم المنطقة يُقرأ من مخزن المدن، فلو اتغيّر الاسم بيتغيّر معاه كل مكان فيها.
export const districtLabel = (
  geo: GeoStore,
  districtId: string,
  fallback = "كل المدينة"
): string => {
  const found = findDistrict(geo, districtId);
  return found ? found.district.name : fallback;
};

// محافظة العميل: بنقراها لو معروفة، ولو مش معروفة بنسأله مرة وبنفتكرها.
const CUSTOMER_GEO_KEY = "tavila_customer_geo_v1";

export type CustomerGeo = { governorateId: string; cityId: string };

// اختيار العميل من شاشة المكان (tavila-customer-area-v1) هو المصدر الأول
// لأقسام المدينة: نفس الاختيار اللي بيفلتر الكتالوج والرسوم. المفتاح القديم
// بيفضل كاحتياطي لو الاختيار الجديد مش موجود في الجلسة.
const CUSTOMER_AREA_KEY = "tavila-customer-area-v1";

export const readCustomerGeo = (): CustomerGeo | null => {
  try {
    const raw = localStorage.getItem(CUSTOMER_GEO_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<CustomerGeo>;
      if (parsed && typeof parsed.governorateId === "string" && parsed.governorateId) {
        return { governorateId: parsed.governorateId, cityId: parsed.cityId ?? "" };
      }
    }
  } catch {
    // نكمل على اختيار الجلسة
  }
  try {
    const rawArea = window.sessionStorage.getItem(CUSTOMER_AREA_KEY);
    if (!rawArea) return null;
    const area = JSON.parse(rawArea) as { governorateId?: string; cityId?: string };
    if (!area || typeof area.governorateId !== "string" || !area.governorateId) return null;
    if (typeof area.cityId !== "string" || !area.cityId) return null;
    return { governorateId: area.governorateId, cityId: area.cityId };
  } catch {
    return null;
  }
};

export const writeCustomerGeo = (value: CustomerGeo): void => {
  try {
    localStorage.setItem(CUSTOMER_GEO_KEY, JSON.stringify(value));
  } catch {
    // لو التخزين مش متاح، الاختيار يفضل للجلسة بس
  }
};

// محافظة العميل من نص العنوان اللي كتبه في الشيك أوت.
export const matchGovernorateByName = (geo: GeoStore, text: string): Governorate | null => {
  const written = text.trim();
  if (!written) return null;
  return geo.governorates.find((item) => item.active && written.includes(item.name.trim())) ?? null;
};

export const clearCustomerGeo = (): void => {
  try {
    localStorage.removeItem(CUSTOMER_GEO_KEY);
  } catch {
    // تجاهل أخطاء التخزين
  }
};

export const newId = (prefix: string): string =>
  `${prefix}-${Date.now().toString(36).slice(-5)}`;
