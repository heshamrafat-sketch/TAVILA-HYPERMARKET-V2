import React, { useEffect, useMemo, useState } from "react";
import "./city.css";
import { fetchActiveGovernorates, submitServiceRequest } from "../services/serviceRequests";
import {
  arDigits,
  cityFamilies,
  cityPageBySlug,
  cityPlaces,
  familyBySlug,
  familyOfSection,
  homeTradeBySlug,
  homeTrades,
  sectionBySlug,
  sectionsInFamily,
  sectionsLabel,
  servicesNode,
  type CityPlaceView,
  type CitySectionView,
} from "./cityData";
import {
  activeCities,
  activeCitiesIn,
  activeGovernorates,
  clearCustomerGeo,
  districtLabel,
  findDistrict,
  findGovernorate,
  matchGovernorateByName,
  readCustomerGeo,
  readGeo,
  writeCustomerGeo,
} from "./geo";

interface CityRouterProps {
  path: string;
  onNavigate: (path: string) => void;
  onBackToStore: () => void;
}

type Filter = "all" | "open" | "delivers";

const mapsUrl = (place: CityPlaceView, cityName: string): string =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${place.name} ${cityName}`
  )}`;

const telUrl = (phone: string): string => `tel:${phone.replace(/\s+/g, "")}`;

export default function CityRouter({
  path,
  onNavigate,
  onBackToStore,
}: CityRouterProps) {
  // صفحات المدينة مالهاش شريط سفلي مثبّت، فبنشيل الهامش اللي بيحجزه المتجر.
  useEffect(() => {
    document.body.classList.add("city-route");
    return () => document.body.classList.remove("city-route");
  }, []);

  const parts = path.split("/").filter(Boolean);
  const slug = parts[1] ?? "";

  if (!slug) {
    return <CityIndex onNavigate={onNavigate} onBackToStore={onBackToStore} />;
  }

  if (slug === "services") {
    return (
      <ServicesSection
        tradeSlug={parts[2] ?? ""}
        onNavigate={onNavigate}
        onBackToStore={onBackToStore}
      />
    );
  }

  if (slug === "f") {
    return (
      <FamilyPage
        familySlug={parts[2] ?? ""}
        onNavigate={onNavigate}
        onBackToStore={onBackToStore}
      />
    );
  }

  const section = sectionBySlug(slug);
  if (!section) {
    return (
      <Shell onBackToStore={onBackToStore} onNavigate={onNavigate}>
        <div className="city-head">
          <span className="city-chip">TAVILA</span>
          <div className="city-title">القسم غير موجود</div>
          <div className="city-sub">المسار /city/{slug} مش قسم معروف.</div>
        </div>
        <button type="button" className="act act-primary" onClick={() => onNavigate("/city")}>
          كل الأقسام
        </button>
      </Shell>
    );
  }

  return (
    <SectionPage
      slug={section.slug}
      onNavigate={onNavigate}
      onBackToStore={onBackToStore}
    />
  );
}

function Shell({
  children,
  onNavigate,
  onBackToStore,
}: {
  children: React.ReactNode;
  onNavigate: (path: string) => void;
  onBackToStore: () => void;
}) {
  return (
    <div dir="rtl" lang="ar" className="city-shell">
      <div className="city-wrap">
        <div className="city-top">
          <span className="city-brand">
            <span className="city-brand-mark">ط</span>
            TAVILA · أقسام المدينة
          </span>
          <span style={{ display: "flex", gap: 6 }}>
            <button type="button" className="city-btn-ghost" onClick={() => onNavigate("/city")}>
              الأقسام
            </button>
            <button type="button" className="city-btn-ghost" onClick={onBackToStore}>
              المتجر
            </button>
          </span>
        </div>
        {children}
      </div>
    </div>
  );
}

function CityIndex({
  onNavigate,
  onBackToStore,
}: {
  onNavigate: (path: string) => void;
  onBackToStore: () => void;
}) {
  const families = cityFamilies();
  // محافظة العميل: بتتقرأ لو معروفة، ولو مش معروفة بنسألها مرة واحدة وبنفتكرها.
  const geo = useMemo(() => readGeo(), []);
  const [customerGeo, setCustomerGeo] = useState(readCustomerGeo());
  const governorates = activeGovernorates(geo);
  const governorate = customerGeo ? findGovernorate(geo, customerGeo.governorateId) : null;
  // محافظة واحدة مفعّلة = مفيش سؤال: بنسجلها على طول من غير ما نطلب ضغطة.
  useEffect(() => {
    if (!customerGeo && governorates.length === 1) {
      const city = geo.cities.find(
        (item) => item.governorateId === governorates[0].id && item.active
      );
      const next = { governorateId: governorates[0].id, cityId: city?.id ?? "" };
      writeCustomerGeo(next);
      setCustomerGeo(next);
    }
  }, [customerGeo, governorates, geo]);

  const pickGovernorate = (id: string) => {
    const city = geo.cities.find((item) => item.governorateId === id && item.active);
    const next = { governorateId: id, cityId: city?.id ?? "" };
    writeCustomerGeo(next);
    setCustomerGeo(next);
  };

  return (
    <Shell onNavigate={onNavigate} onBackToStore={onBackToStore}>
      <div className="city-head">
        <span className="city-chip">TAVILA</span>
        <div className="city-title">
          {governorate
            ? `كل خدمات ومحلات ${governorate.name}`
            : "كل خدمات ومحلات محافظتك"}
        </div>
        <div className="city-sub">
          {sectionsLabel(families.reduce((sum, family) => sum + family.count, 0))} في{" "}
          {arDigits(families.length)} عائلات. اختار عائلة، وبعدها القسم، وبعدها المكان.
        </div>
      </div>

      <div className="city-gov">
        {governorate ? (
          <div className="city-gov-row">
            <span className="city-gov-label">محافظتك: {governorate.name}</span>
            <button
              type="button"
              className="city-btn-ghost"
              onClick={() => {
                clearCustomerGeo();
                setCustomerGeo(null);
              }}
            >
              تغيير
            </button>
          </div>
        ) : governorates.length > 1 ? (
          <>
            <div className="city-gov-label">
              إنت فين؟ اختار محافظتك عشان نعرضلك خدمات ومحلات محافظتك، وهنفتكرها.
            </div>
            <div className="city-filters">
              {governorates.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="city-filter"
                  onClick={() => pickGovernorate(item.id)}
                >
                  {item.name}
                </button>
              ))}
            </div>
          </>
        ) : (
          <div className="city-gov-label">
            مفيش محافظة مفعّلة دلوقتي. فعّلها من لوحة الإدارة ← المدن والتوصيل.
          </div>
        )}
      </div>

      <div className="city-grid city-grid-tiles">
        {families.map((family) => (
          <button
            key={family.slug}
            type="button"
            className="city-tile"
            onClick={() => onNavigate(`/city/f/${family.slug}`)}
          >
            <span className="city-mono">{family.monogram}</span>
            <span>
              <span className="city-tile-title">{family.title}</span>
              <span className="city-tile-sub">{sectionsLabel(family.count)}</span>
            </span>
          </button>
        ))}
      </div>

      <button
        type="button"
        className="city-tile city-tile-wide"
        onClick={() => onNavigate("/city/services")}
      >
        <span className="city-mono">مه</span>
        <span>
          <span className="city-tile-title">اطلب صنايعي</span>
          <span className="city-tile-sub">سباكة وكهرباء وتكييف — طلب زيارة</span>
        </span>
      </button>

      {families.length === 0 ? (
        <div className="city-note">
          مفيش أقسام مفعّلة. ضيف عائلات وأقسام من لوحة الإدارة ← الأقسام.
        </div>
      ) : null}

      <div className="city-note">
        أسماء المحلات والتقييمات من خرائط جوجل. الأرقام والمواعيد بتظهر بس لما
        تتأكد من صاحب المكان.
      </div>
    </Shell>
  );
}

function FamilyPage({
  familySlug,
  onNavigate,
  onBackToStore,
}: {
  familySlug: string;
  onNavigate: (path: string) => void;
  onBackToStore: () => void;
}) {
  const family = familyBySlug(familySlug);
  const sections = useMemo(() => (family ? sectionsInFamily(family.nodeId) : []), [family]);

  if (!family) {
    return (
      <Shell onBackToStore={onBackToStore} onNavigate={onNavigate}>
        <div className="city-head">
          <span className="city-chip">TAVILA</span>
          <div className="city-title">العائلة غير موجودة</div>
          <div className="city-sub">المسار /city/f/{familySlug} مش عائلة معروفة.</div>
        </div>
        <button type="button" className="act act-primary" onClick={() => onNavigate("/city")}>
          كل العائلات
        </button>
      </Shell>
    );
  }

  return (
    <Shell onNavigate={onNavigate} onBackToStore={onBackToStore}>
      <div className="city-head">
        <span className="city-chip">TAVILA</span>
        <div className="city-title">{family.title}</div>
        <div className="city-sub">{sectionsLabel(sections.length)} — اختار القسم.</div>
      </div>

      <div className="city-grid city-grid-tiles">
        {sections.map((section) => (
          <SectionTile key={section.slug} section={section} onNavigate={onNavigate} />
        ))}
      </div>

      {sections.length === 0 ? (
        <div className="city-note">العائلة دي مفيهاش أقسام مفعّلة دلوقتي.</div>
      ) : null}

      <button type="button" className="act" onClick={() => onNavigate("/city")}>
        كل العائلات
      </button>
    </Shell>
  );
}

function SectionTile({
  section,
  onNavigate,
}: {
  section: CitySectionView;
  onNavigate: (path: string) => void;
}) {
  return (
    <button
      type="button"
      className="city-tile"
      onClick={() => onNavigate(`/city/${section.slug}`)}
    >
      <span className="city-mono">{section.monogram}</span>
      <span>
        <span className="city-tile-title">{section.title}</span>
        {section.short ? <span className="city-tile-sub">{section.short}</span> : null}
      </span>
    </button>
  );
}

function SectionPage({
  slug,
  onNavigate,
  onBackToStore,
}: {
  slug: string;
  onNavigate: (path: string) => void;
  onBackToStore: () => void;
}) {
  const section = sectionBySlug(slug);
  const sectionPlaces = useMemo(() => (section ? cityPlaces(section.nodeId) : []), [section]);
  const [filter, setFilter] = useState<Filter>("all");
  // المدن والمناطق تُقرأ من بيانات اللوحة، مش من قائمة مثبّتة في الكود.
  const geo = useMemo(() => readGeo(), []);
  // مدن المحافظة اللي اختارها العميل، ولو مفيش اختيار أو المحافظة مفيهاش مدن
  // مفعّلة بنرجع لكل المدن المفعّلة بدل ما الصفحة تفضل فاضية.
  const customerGeo = useMemo(() => readCustomerGeo(), []);
  const cities = useMemo(() => {
    const scoped = customerGeo ? activeCitiesIn(geo, customerGeo.governorateId) : [];
    return scoped.length > 0 ? scoped : activeCities(geo);
  }, [geo, customerGeo]);
  const [cityId, setCityId] = useState<string>(
    (customerGeo && cities.some((item) => item.id === customerGeo.cityId)
      ? customerGeo.cityId
      : cities[0]?.id) ?? ""
  );
  const city = cities.find((item) => item.id === cityId) ?? cities[0];

  // العناصر بتتقص على المدينة المختارة: المدينة بتتحدد من منطقة العنصر، واللي
  // بيغطي المدينة كلها بياخد cityId من بياناته. العنصر اللي منطقته مش معروفة
  // بيفضل ظاهر بدل ما يختفي.
  const allPlaces = useMemo(() => {
    if (!city) return sectionPlaces;
    return sectionPlaces.filter((place) => {
      if (place.cityId) return place.cityId === city.id;
      const found = findDistrict(geo, place.districtId);
      return found ? found.city.id === city.id : true;
    });
  }, [sectionPlaces, city, geo]);
  // المدن اللي ليها عناصر في القسم ده بس، زائد المدينة الحالية عشان الزائر
  // يشوف إن قسم مدينته لسه فاضي بدل ما يفضل يدور.
  const cityChips = useMemo(() => {
    const withPlaces = new Set<string>();
    sectionPlaces.forEach((place) => {
      if (place.cityId) {
        withPlaces.add(place.cityId);
        return;
      }
      const found = findDistrict(geo, place.districtId);
      if (found) withPlaces.add(found.city.id);
    });
    // مفيش مبدّل مدينة غير لما القسم فيه عناصر في أكتر من مدينة فعلاً.
    if (withPlaces.size <= 1) return [] as typeof cities;
    const list = cities.filter((item) => withPlaces.has(item.id));
    const active = cities.find((item) => item.id === cityId);
    if (active && !list.some((item) => item.id === active.id)) list.unshift(active);
    return list;
  }, [sectionPlaces, cities, cityId, geo]);

  const [district, setDistrict] = useState<string>("all");

  // شرائح المناطق تُبنى من مخزن المدن بالمعرّفات. أي منطقة مستخدمة في القسم
  // ومالهاش شريحة (منطقة مدينة تانية، أو موقوفة، أو مش معرّفة) بتاخد شريحة
  // بنفسها عشان مفيش مكان يفضل مش ممكن الوصول له.
  const districtChips = useMemo(() => {
    const chips: { key: string; label: string }[] = [{ key: "all", label: "كل المناطق" }];
    if (city) {
      city.districts
        .filter((item) => item.active)
        .forEach((item) => chips.push({ key: item.id, label: item.name }));
    }
    const used = new Set(allPlaces.map((place) => place.districtId));
    const insideCity = new Set(city ? city.districts.map((item) => item.id) : []);
    let inactive = false;
    let unknown = false;
    [...used].forEach((id) => {
      if (id === "" || insideCity.has(id)) return;
      const found = findDistrict(geo, id);
      if (!found) unknown = true;
      else if (!found.district.active) inactive = true;
      else chips.push({ key: id, label: found.district.name });
    });
    if (inactive) chips.push({ key: "inactive", label: "مناطق موقوفة" });
    if (used.has("")) chips.push({ key: "citywide", label: "كل المدينة" });
    if (unknown) chips.push({ key: "unknown", label: "منطقة غير معرّفة" });
    return chips;
  }, [allPlaces, city, geo]);

  const places = useMemo(() => {
    if (!section) return [];
    let list = allPlaces;
    if (district === "inactive") {
      list = list.filter((place) => {
        const found = findDistrict(geo, place.districtId);
        return found ? !found.district.active : false;
      });
    } else if (district === "citywide") {
      list = list.filter((place) => place.districtId === "");
    } else if (district === "unknown") {
      list = list.filter((place) => place.districtId !== "" && !findDistrict(geo, place.districtId));
    } else if (district !== "all") {
      list = list.filter((place) => place.districtId === district);
    }
    if (filter === "open") list = list.filter((place) => place.openNow);
    if (filter === "delivers") list = list.filter((place) => place.delivers);
    return list;
  }, [allPlaces, filter, district, geo]);

  if (!section) return null;

  const family = familyOfSection(section.nodeId);
  // الفلاتر اللي مالهاش بيانات متعرضش: مفيش «مفتوح الآن» من غير مواعيد، ومفيش
  // «بيوصل» من غير شرط توصيل متسجل.
  const hasHours = allPlaces.some((place) => place.hours);
  const hasOpenState = allPlaces.some((place) => place.hasOpenState);
  const hasDelivers = allPlaces.some((place) => place.delivers);

  return (
    <Shell onNavigate={onNavigate} onBackToStore={onBackToStore}>
      <div className="city-head">
        <span className="city-chip">TAVILA</span>
        <div className="city-title">{section.title}</div>
        <div className="city-sub">{section.tagline}</div>
        {family ? (
          <button
            type="button"
            className="city-btn-ghost"
            onClick={() => onNavigate(`/city/f/${family.slug}`)}
          >
            « {family.title}
          </button>
        ) : null}
      </div>

      {cities.length === 0 ? (
        <div className="city-note">
          مفيش مدينة مفعّلة حالياً. فعّل مدينة ومناطقها من لوحة الإدارة ← المدن والتوصيل.
        </div>
      ) : null}

      {cityChips.length > 1 ? (
        <div className="city-filters">
          {cityChips.map((item) => (
            <button
              key={item.id}
              type="button"
              className={item.id === cityId ? "city-filter city-filter-on" : "city-filter"}
              onClick={() => {
                setCityId(item.id);
                setDistrict("all");
              }}
            >
              {item.name}
            </button>
          ))}
        </div>
      ) : null}

      {districtChips.length > 1 ? (
        <div className="city-filters">
          {districtChips.map((chip) => (
            <button
              key={chip.key}
              type="button"
              className={district === chip.key ? "city-filter city-filter-on" : "city-filter"}
              onClick={() => setDistrict(chip.key)}
            >
              {chip.label}
            </button>
          ))}
        </div>
      ) : null}

      <div className="city-filters">
        <button
          type="button"
          className={filter === "all" ? "city-filter city-filter-on" : "city-filter"}
          onClick={() => setFilter("all")}
        >
          الكل ({arDigits(allPlaces.length)})
        </button>
        {hasOpenState ? (
          <button
            type="button"
            className={filter === "open" ? "city-filter city-filter-on" : "city-filter"}
            onClick={() => setFilter("open")}
          >
            مفتوح الآن
          </button>
        ) : null}
        {hasDelivers ? (
          <button
            type="button"
            className={filter === "delivers" ? "city-filter city-filter-on" : "city-filter"}
            onClick={() => setFilter("delivers")}
          >
            بيوصل
          </button>
        ) : null}
      </div>

      <div className="city-grid">
        {places.map((place) => (
          <div key={place.id} className="place-card">
            <div className="place-top">
              <div>
                <div className="place-name">{place.name}</div>
                <div className="place-area">
                  {section.placeLabel} · {districtLabel(geo, place.districtId)}
                </div>
                {place.hours ? (
                  <div className="place-hours">المواعيد: {place.hours}</div>
                ) : null}
                {place.phone ? (
                  <div className="place-phone">
                    <span dir="ltr">{place.phone}</span>
                    {place.phoneKind === "مركزي" ? (
                      <span className="place-phone-tag">خط مركزي</span>
                    ) : null}
                  </div>
                ) : null}
              </div>
              <div className="place-badges">
                {(() => {
                  const info = findDistrict(geo, place.districtId);
                  if (place.districtId && (!info || !info.district.active)) {
                    return <span className="badge badge-closed">منطقة موقوفة</span>;
                  }
                  return null;
                })()}
                {place.rated ? (
                  <span className="badge badge-open" dir="ltr">
                    ★ {place.rating}
                    {place.reviews ? ` · ${place.reviews}` : ""}
                  </span>
                ) : null}
                {place.hasOpenState ? (
                  <span className={place.openNow ? "badge badge-open" : "badge badge-closed"}>
                    {place.openNow ? "مفتوح الآن" : "مقفول"}
                  </span>
                ) : null}
                {place.delivers ? <span className="badge badge-deliver">بيوصل</span> : null}
                {place.demo ? <span className="badge badge-demo">بيانات تجريبية</span> : null}
              </div>
            </div>
            {place.note ? <div className="place-area">{place.note}</div> : null}
            {/* سطور البيانات التجريبية مالهاش أي زر: لا اتصال برقم مش حقيقي ولا
                اتجاهات لاسم مش موجود. */}
            {place.demo ? null : (
              <div className="place-actions">
                {place.phone ? (
                  <a className="act act-primary" href={telUrl(place.phone)}>
                    اتصل
                  </a>
                ) : null}
                <a
                  className={place.phone ? "act" : "act act-primary"}
                  href={place.mapsUrl || mapsUrl(place, city?.name ?? "")}
                  target="_blank"
                  rel="noreferrer"
                >
                  الاتجاهات
                </a>
              </div>
            )}
          </div>
        ))}
      </div>

      {places.length === 0 ? (
        <div className="city-note">مفيش نتيجة بالفلتر ده. جرّب «الكل».</div>
      ) : null}

      <div className="city-note">
        أسماء المحلات والتقييمات من خرائط جوجل. الأرقام والمواعيد بتظهر بس لما
        تتأكد من صاحب المكان، والسطور المعلَّمة «بيانات تجريبية» للعرض لحد ما
        توصل بياناتها.
      </div>
    </Shell>
  );
}

function ServicesSection({
  tradeSlug,
  onNavigate,
  onBackToStore,
}: {
  tradeSlug: string;
  onNavigate: (path: string) => void;
  onBackToStore: () => void;
}) {
  const geo = useMemo(() => readGeo(), []);
  const trades = useMemo(() => homeTrades(servicesNode()?.id), []);
  const [activeTrade, setActiveTrade] = useState<string>(tradeSlug || trades[0]?.slug || "");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [when, setWhen] = useState("في أقرب وقت");
  const [workType, setWorkType] = useState("تشطيب شقة");
  const [size, setSize] = useState("حتى ١٠٠ م²");
  const [savedId, setSavedId] = useState("");
  const [sendNote, setSendNote] = useState("");
  // المحافظات الشغالة بتيجي من قاعدة البيانات (القراءة عامة)، فاللي السيرفر
  // بيرفضه ما بيتعرضش أصلاً. لو القاعدة مش متاحة، نرجع لقائمة المتجر.
  const [dbGovernorates, setDbGovernorates] = useState<Array<{ id: string; name: string }>>([]);
  useEffect(() => {
    let alive = true;
    fetchActiveGovernorates().then((rows) => {
      if (alive && rows.length > 0) setDbGovernorates(rows);
    });
    return () => {
      alive = false;
    };
  }, []);
  const activeGovernorates = useMemo(
    () =>
      dbGovernorates.length > 0
        ? dbGovernorates
        : geo.governorates
            .filter((governorate) => governorate.active)
            .map((governorate) => ({ id: governorate.id, name: governorate.name })),
    [dbGovernorates, geo]
  );
  // المحافظة بتتاخد من المحافظة اللي العميل اختارها، وإلا أول محافظة شغالة.
  const [governorateId, setGovernorateId] = useState(
    () => readCustomerGeo()?.governorateId || ""
  );

  const trade = homeTradeBySlug(activeTrade) ?? trades[0];

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!trade) return;
    if (!name.trim() || !phone.trim() || !address.trim()) return;
    if (!governorateId) {
      setSendNote("اختار المحافظة الأول، عشان الطلب يوصل للمكتب اللي بيخدمها.");
      return;
    }
    const id = `SRV-${Math.floor(1000 + Math.random() * 9000)}`;
    const notes = trade.project ? `${workType} · ${size}` : "";
    const record = {
      id,
      trade: trade.title,
      name: name.trim(),
      phone: phone.trim(),
      address: address.trim(),
      governorateId,
      when,
      ...(trade.project ? { workType, size } : {}),
      createdAt: new Date().toISOString(),
    };
    // مفيش نسخة محلية من الطلب: الاسم والرقم والعنوان مش بيتخزنوا على جهاز
    // العميل. الطلب مصدره السيرفر، ولو مش وصل يبقى العميل يعيد الإرسال.
    const sent = await submitServiceRequest({
      ref: record.id,
      trade: record.trade,
      name: record.name,
      mobile: record.phone,
      address: record.address,
      governorateId: record.governorateId,
      preferredTime: record.when,
      notes,
    });
    if (sent.ok) {
      setSavedId(id);
      setSendNote("");
      setName("");
      setPhone("");
      setAddress("");
      return;
    }
    setSavedId("");
    if ((sent.reason || "").includes("governorate_unresolved")) {
      // السيرفر رفض المحافظة بدل ما يحوّل الطلب لمحافظة تانية من نفسه.
      setSendNote(
        "المحافظة اللي اختارتها مش مفتوحة للخدمة دلوقتي. اختار محافظة تانية، أو كلّمنا ونوصلك."
      );
    } else if (sent.reason === "not_configured") {
      setSendNote(
        "الطلبات مش متوصلة بقاعدة البيانات دلوقتي، فطلبك ما اتسجلش. بياناتك مش متخزنة على جهازك، فكلّمنا ونوصلك."
      );
    } else {
      setSendNote(
        "الطلب ما وصلش للسيرفر. بياناتك مش متخزنة على الجهاز، فجرّب تبعته تاني قبل ما تقفل الصفحة."
      );
    }
  };

  if (!trade) {
    return (
      <Shell onNavigate={onNavigate} onBackToStore={onBackToStore}>
        <div className="city-head">
          <span className="city-chip">TAVILA</span>
          <div className="city-title">خدمات المنزل والمهن</div>
          <div className="city-sub">مفيش مهن مضافة تحت قسم الخدمات دلوقتي.</div>
        </div>
        <div className="city-note">
          ضيف مهن من شجرة الأقسام (عُقد من نوع «مهنة منزلية» تحت قسم الخدمات).
        </div>
      </Shell>
    );
  }

  return (
    <Shell onNavigate={onNavigate} onBackToStore={onBackToStore}>
      <div className="city-head">
        <span className="city-chip">TAVILA</span>
        <div className="city-title">اطلب صنايعي</div>
        <div className="city-sub">
          بنبعتلك صنايعي متأكد منه — اختار النوع وابعت طلبك.
        </div>
      </div>

      <div className="trades">
        {trades.map((item) => (
          <button
            key={item.slug}
            type="button"
            className={item.slug === activeTrade ? "trade-chip trade-chip-on" : "trade-chip"}
            onClick={() => {
              setActiveTrade(item.slug);
              onNavigate(`/city/services/${item.slug}`);
            }}
          >
            {item.title}
          </button>
        ))}
      </div>

      <div className="city-note">{trade.hint}</div>

      {/* الصنايعية بيفضلوا مخفيين لحد ما يبقى فيه مزود متأكد برقمه وسعره. */}
      {trade.providers.length > 0 ? (
        <div className="city-grid">
          {trade.providers.map((provider) => (
            <div key={provider.id} className="place-card">
              <div className="place-top">
                <div>
                  <div className="place-name">{provider.name}</div>
                  <div className="place-area">
                    {trade.title} · {districtLabel(geo, provider.districtId)}
                  </div>
                  <div className="place-hours">{provider.jobs}</div>
                </div>
                <div className="place-badges">
                  {provider.rating ? (
                    <span className="badge badge-open">★ {arDigits(provider.rating)}</span>
                  ) : null}
                  {trade.priceFrom ? (
                    <span className="badge badge-deliver">{trade.priceFrom}</span>
                  ) : null}
                </div>
              </div>
              <div className="place-area">{trade.hint}</div>
            </div>
          ))}
        </div>
      ) : null}

      <div className="place-card">
        <div className="place-name">
          {trade.project ? "اطلب معاينة للمشروع" : `اطلب ${trade.title}`}
        </div>
        <div className="place-area">
          اكتب بياناتك والمهندس بيتواصل معاك على الرقم اللي هتكتبه.
        </div>
        {savedId ? (
          <div className="city-done">
            تم تسجيل الطلب {savedId} — {trade.title}. هنكلمك على {phone || "الرقم اللي كتبته"}.
          </div>
        ) : null}
        {sendNote ? <div className="city-note">{sendNote}</div> : null}
        <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 9 }}>
          <div className="form-row">
            <label className="form-label" htmlFor="srv-name">
              الاسم
            </label>
            <input
              id="srv-name"
              className="form-input"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="اسمك"
              required
            />
          </div>
          <div className="form-row">
            <label className="form-label" htmlFor="srv-phone">
              الموبايل
            </label>
            <input
              id="srv-phone"
              className="form-input"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="01xxxxxxxxx"
              inputMode="tel"
              required
            />
          </div>
          <div className="form-row">
            <label className="form-label" htmlFor="srv-address">
              العنوان
            </label>
            <input
              id="srv-address"
              className="form-input"
              value={address}
              onChange={(event) => setAddress(event.target.value)}
              placeholder="الحي / الشارع / رقم العمارة"
              required
            />
          </div>
          {trade.project ? (
            <>
              <div className="form-row">
                <label className="form-label" htmlFor="srv-work">
                  نوع الشغل
                </label>
                <select
                  id="srv-work"
                  className="form-input"
                  value={workType}
                  onChange={(event) => setWorkType(event.target.value)}
                >
                  <option>تشطيب شقة</option>
                  <option>ترميم وتجديد</option>
                  <option>توسعة أو إضافة دور</option>
                  <option>بناء من الأساس</option>
                  <option>أعمال صغيرة ومتفرقة</option>
                </select>
              </div>
              <div className="form-row">
                <label className="form-label" htmlFor="srv-size">
                  المساحة التقريبية
                </label>
                <select
                  id="srv-size"
                  className="form-input"
                  value={size}
                  onChange={(event) => setSize(event.target.value)}
                >
                  <option>حتى ١٠٠ م²</option>
                  <option>١٠٠ – ٢٠٠ م²</option>
                  <option>٢٠٠ – ٤٠٠ م²</option>
                  <option>أكبر من ٤٠٠ م²</option>
                </select>
              </div>
            </>
          ) : null}
          <div className="form-row">
            <label className="form-label" htmlFor="srv-gov">
              المحافظة
            </label>
            <select
              id="srv-gov"
              className="form-input"
              value={governorateId}
              onChange={(event) => setGovernorateId(event.target.value)}
              required
            >
              <option value="">اختار المحافظة</option>
              {activeGovernorates.map((governorate) => (
                <option key={governorate.id} value={governorate.id}>
                  {governorate.name}
                </option>
              ))}
            </select>
          </div>
          <div className="form-row">
            <label className="form-label" htmlFor="srv-when">
              الميعاد
            </label>
            <select
              id="srv-when"
              className="form-input"
              value={when}
              onChange={(event) => setWhen(event.target.value)}
            >
              <option>في أقرب وقت</option>
              <option>النهاردة بعد العصر</option>
              <option>بكرة الصبح</option>
              <option>أحدد ميعاد لاحقاً</option>
            </select>
          </div>
          {sendNote ? <div className="city-note">{sendNote}</div> : null}
          <button type="submit" className="act act-primary">
            {trade.project ? "اطلب معاينة" : `اطلب ${trade.title}`}
          </button>
          <div className="city-note">هنكلمك في أقرب وقت على الرقم اللي كتبته.</div>
        </form>
      </div>
    </Shell>
  );
}
