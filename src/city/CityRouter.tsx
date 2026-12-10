import React, { useEffect, useMemo, useState } from "react";
import "./city.css";
import {
  cityPageBySlug,
  cityPlaces,
  citySections,
  homeTradeBySlug,
  homeTrades,
  sectionBySlug,
  servicesNode,
  type CityPlaceView,
} from "./cityData";
import { activeCities, districtLabel, findDistrict, readGeo } from "./geo";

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
  const sections = citySections();
  const services = cityPageBySlug("services");
  return (
    <Shell onNavigate={onNavigate} onBackToStore={onBackToStore}>
      <div className="city-head">
        <span className="city-chip">TAVILA</span>
        <div className="city-title">أقسام المدينة</div>
        <div className="city-sub">
          المطاعم والصيدليات والمستشفيات والمهن المنزلية وباقي اللي البيت محتاجه،
          كل قسم في صفحته.
        </div>
      </div>

      <div className="city-grid city-grid-tiles">
        {services ? (
          <button
            type="button"
            className="city-tile"
            onClick={() => onNavigate(`/city/${services.slug}`)}
          >
            <span className="city-mono">{services.monogram}</span>
            <span>
              <span className="city-tile-title">{services.title}</span>
              {services.short ? <span className="city-tile-sub">{services.short}</span> : null}
            </span>
          </button>
        ) : null}

        {sections.map((section) => (
          <button
            key={section.slug}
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
        ))}
      </div>

      <div className="city-note">
        البيانات المعروضة تجريبية للعرض فقط، لحد ما تُربط قاعدة البيانات.
      </div>
    </Shell>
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
  const cities = activeCities(geo);
  const [cityId, setCityId] = useState<string>(cities[0]?.id ?? "");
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
  const [district, setDistrict] = useState<string>("all");

  // شرائح المناطق تُبنى من مخزن المدن بالمعرّفات، ومكان بمنطقة موقوفة أو محذوفة
  // يفضل ظاهر في شريحة خاصة بدل ما يتوه.
  const districtChips = useMemo(() => {
    if (!section) return [] as { key: string; label: string }[];
    const chips: { key: string; label: string }[] = [{ key: "all", label: "كل المناطق" }];
    if (city) {
      city.districts
        .filter((item) => item.active)
        .forEach((item) => chips.push({ key: item.id, label: item.name }));
    }
    const used = new Set(allPlaces.map((place) => place.districtId));
    const inactiveUsed = city
      ? city.districts.filter((item) => !item.active && used.has(item.id))
      : [];
    if (inactiveUsed.length > 0) chips.push({ key: "inactive", label: "مناطق موقوفة" });
    if (used.has("")) chips.push({ key: "citywide", label: "كل المدينة" });
    const known = new Set(geo.cities.flatMap((item) => item.districts.map((d) => d.id)));
    if ([...used].some((id) => id !== "" && !known.has(id))) {
      chips.push({ key: "unknown", label: "منطقة غير معرّفة" });
    }
    return chips;
  }, [allPlaces, city, geo]);

  const places = useMemo(() => {
    if (!section) return [];
    let list = allPlaces;
    if (district === "inactive") {
      const inactiveIds = new Set(
        city ? city.districts.filter((item) => !item.active).map((item) => item.id) : []
      );
      list = list.filter((place) => inactiveIds.has(place.districtId));
    } else if (district === "citywide") {
      list = list.filter((place) => place.districtId === "");
    } else if (district === "unknown") {
      const known = new Set(geo.cities.flatMap((item) => item.districts.map((d) => d.id)));
      list = list.filter((place) => place.districtId !== "" && !known.has(place.districtId));
    } else if (district !== "all") {
      list = list.filter((place) => place.districtId === district);
    }
    if (filter === "open") list = list.filter((place) => place.openNow);
    if (filter === "delivers") list = list.filter((place) => place.delivers);
    return list;
  }, [allPlaces, filter, district, city, geo]);

  if (!section) return null;

  return (
    <Shell onNavigate={onNavigate} onBackToStore={onBackToStore}>
      <div className="city-head">
        <span className="city-chip">TAVILA</span>
        <div className="city-title">{section.title}</div>
        <div className="city-sub">{section.tagline}</div>
      </div>

      {cities.length === 0 ? (
        <div className="city-note">
          مفيش مدينة مفعّلة حالياً. فعّل مدينة ومناطقها من لوحة الإدارة ← المدن والتوصيل.
        </div>
      ) : null}

      {cities.length > 1 ? (
        <div className="city-filters">
          {cities.map((item) => (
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
          الكل ({allPlaces.length})
        </button>
        <button
          type="button"
          className={filter === "open" ? "city-filter city-filter-on" : "city-filter"}
          onClick={() => setFilter("open")}
        >
          مفتوح الآن
        </button>
        <button
          type="button"
          className={filter === "delivers" ? "city-filter city-filter-on" : "city-filter"}
          onClick={() => setFilter("delivers")}
        >
          بيوصل
        </button>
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
                <div className="place-hours">المواعيد: {place.hours}</div>
              </div>
              <div className="place-badges">
                {(() => {
                  const info = findDistrict(geo, place.districtId);
                  if (place.districtId && (!info || !info.district.active)) {
                    return <span className="badge badge-closed">منطقة موقوفة</span>;
                  }
                  return null;
                })()}
                <span className={place.openNow ? "badge badge-open" : "badge badge-closed"}>
                  {place.openNow ? "مفتوح الآن" : "مقفول"}
                </span>
                {place.delivers ? <span className="badge badge-deliver">بيوصل</span> : null}
              </div>
            </div>
            {place.note ? <div className="place-area">{place.note}</div> : null}
            <div className="place-actions">
              <a className="act act-primary" href={telUrl(place.phone)}>
                اتصل
              </a>
              <a
                className="act"
                href={mapsUrl(place, city?.name ?? "")}
                target="_blank"
                rel="noreferrer"
              >
                الاتجاهات
              </a>
            </div>
          </div>
        ))}
      </div>

      {places.length === 0 ? (
        <div className="city-note">مفيش نتيجة بالفلتر ده. جرّب «الكل».</div>
      ) : null}

      <div className="city-note">
        البيانات المعروضة تجريبية للعرض فقط، لحد ما تُربط قاعدة البيانات.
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

  const trade = homeTradeBySlug(activeTrade) ?? trades[0];

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!trade) return;
    if (!name.trim() || !phone.trim() || !address.trim()) return;
    const id = `SRV-${Math.floor(1000 + Math.random() * 9000)}`;
    try {
      const raw = localStorage.getItem("tavila_service_requests_v1");
      const list = raw ? (JSON.parse(raw) as unknown[]) : [];
      list.push({
        id,
        trade: trade.title,
        name: name.trim(),
        phone: phone.trim(),
        address: address.trim(),
        when,
        ...(trade.project ? { workType, size } : {}),
        createdAt: new Date().toISOString(),
      });
      localStorage.setItem("tavila_service_requests_v1", JSON.stringify(list));
    } catch {
      // لو التخزين مش متاح، الطلب يظهر على الشاشة بس
    }
    setSavedId(id);
    setName("");
    setPhone("");
    setAddress("");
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
        <div className="city-title">خدمات المنزل والمهن</div>
        <div className="city-sub">
          المهن اللي كل بيت في بورسعيد بيحتاجها: سباك، نجار، كهربائي، فني دش،
          تكييف، نقاش، ألومنيوم وزجاج، نقل عفش، حداد، ومكافحة حشرات.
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
                <span className="badge badge-open">★ {provider.rating}</span>
                <span className="badge badge-deliver">{trade.priceFrom}</span>
              </div>
            </div>
            <div className="place-area">{trade.hint}</div>
          </div>
        ))}
      </div>

      <div className="place-card">
        <div className="place-name">
          {trade.project ? "اطلب معاينة للمشروع" : `اطلب ${trade.title}`}
        </div>
        <div className="place-area">
          اكتب بياناتك والمهندس بيتواصل معاك. الطلب بيتحفظ على الجهاز لحد ما
          تُربط قاعدة البيانات.
        </div>
        {savedId ? (
          <div className="city-done">
            تم تسجيل الطلب {savedId} — {trade.title}. هنكلمك على {phone || "الرقم اللي كتبته"}.
          </div>
        ) : null}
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
          <button type="submit" className="act act-primary">
            {trade.project ? "اطلب معاينة" : `اطلب ${trade.title}`}
          </button>
        </form>
      </div>

      <div className="city-note">
        نفس الطلبات بتظهر لبوانب الخدمات في بوابة «الخدمات» داخل /enter/services.
      </div>
    </Shell>
  );
}
