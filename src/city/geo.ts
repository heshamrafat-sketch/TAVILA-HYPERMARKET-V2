// المدن والمناطق وشركات التوصيل: بيانات تُدار من اللوحة، لا شيء منها مثبّت في الكود.
// تُخزَّن في localStorage لحد ما تُربط قاعدة البيانات، وكل الشاشات تقرأ منها.

export type District = {
  id: string;
  name: string;
  active: boolean;
  deliveryFee: number;
};

export type City = {
  id: string;
  name: string;
  governorate: string;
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
  cities: City[];
  companies: DeliveryCompany[];
};

const GEO_KEY = "tavila_geo_v1";

export const DEFAULT_GEO: GeoStore = {
  cities: [
    {
      id: "portsaid",
      name: "بورسعيد",
      governorate: "بورسعيد",
      active: true,
      districts: [
        { id: "sharq", name: "الشرق", active: true, deliveryFee: 20 },
        { id: "arab", name: "العرب", active: true, deliveryFee: 20 },
        { id: "manakh", name: "المناخ", active: true, deliveryFee: 20 },
        { id: "dawahi", name: "الضواحي", active: true, deliveryFee: 25 },
        { id: "portfouad", name: "بورفؤاد", active: true, deliveryFee: 30 },
        { id: "zohour", name: "الزهور", active: true, deliveryFee: 20 },
        { id: "ganoub", name: "الجنوب", active: true, deliveryFee: 25 },
        { id: "salam", name: "السلام", active: true, deliveryFee: 25 },
      ],
    },
    {
      id: "ismailia",
      name: "الإسماعيلية",
      governorate: "الإسماعيلية",
      active: false,
      districts: [
        { id: "ism-1", name: "حي أول", active: false, deliveryFee: 25 },
        { id: "ism-2", name: "حي ثان", active: false, deliveryFee: 25 },
      ],
    },
    {
      id: "suez",
      name: "السويس",
      governorate: "السويس",
      active: false,
      districts: [
        { id: "suez-1", name: "الأربعين", active: false, deliveryFee: 25 },
        { id: "suez-2", name: "فيصل", active: false, deliveryFee: 25 },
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

export const readGeo = (): GeoStore => {
  try {
    const raw = localStorage.getItem(GEO_KEY);
    if (!raw) return clone(DEFAULT_GEO);
    const parsed = JSON.parse(raw) as Partial<GeoStore>;
    if (!parsed || !Array.isArray(parsed.cities) || !Array.isArray(parsed.companies)) {
      return clone(DEFAULT_GEO);
    }
    return migrateCompanies({ cities: parsed.cities, companies: parsed.companies });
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

export const activeCities = (geo: GeoStore): City[] =>
  geo.cities.filter((city) => city.active);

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

export const newId = (prefix: string): string =>
  `${prefix}-${Date.now().toString(36).slice(-5)}`;
