// اختيار المكان: محافظة، بعدها مدينة، بعدها منطقة. كل البيانات من اللوحة.
// «استخدم موقعي» بيملأ نفس الاختيار تلقائيًا بدل ما العميل يمشي على التلات خطوات.
import React, { useMemo, useState } from "react";
import { readGeo } from "../city/geo";
import {
  activeGovernorates,
  citiesOf,
  districtsOf,
  type CustomerArea
} from "./customerArea";

export default function LocationPicker({
  language,
  initial,
  onSave,
  onClose,
  onUseGps
}: {
  language: "ar" | "en";
  initial: CustomerArea | null;
  onSave: (area: CustomerArea) => void;
  onClose: () => void;
  onUseGps: () => Promise<CustomerArea | null>;
}) {
  const isArabic = language === "ar";
  const geo = useMemo(() => readGeo(), []);
  const [step, setStep] = useState<"governorate" | "city" | "district">(
    initial?.governorateId ? (initial.cityId ? "district" : "city") : "governorate"
  );
  const [governorateId, setGovernorateId] = useState(initial?.governorateId ?? "");
  const [cityId, setCityId] = useState(initial?.cityId ?? "");
  const [gpsNote, setGpsNote] = useState("");

  const governorates = activeGovernorates(geo);
  const cities = governorateId ? citiesOf(geo, governorateId) : [];
  const districts = cityId ? districtsOf(geo, cityId) : [];

  const pickGovernorate = (id: string) => {
    setGovernorateId(id);
    setCityId("");
    setStep("city");
  };

  const pickCity = (id: string) => {
    setCityId(id);
    setStep("district");
  };

  const pickDistrict = (id: string) => {
    onSave({ governorateId, cityId, districtId: id, source: "manual" });
  };

  const useGps = async () => {
    setGpsNote(isArabic ? "بنجيب موقعك…" : "Locating…");
    const found = await onUseGps();
    if (!found) {
      setGpsNote(
        isArabic
          ? "ما قدرناش نحدد مكانك. اختاره من القائمة."
          : "We could not locate you. Pick it from the list."
      );
      return;
    }
    onSave(found);
  };

  const rowStyle: React.CSSProperties = {
    width: "100%",
    textAlign: "start",
    padding: "13px 14px",
    border: "1px solid #f1e5dc",
    borderRadius: 12,
    background: "#fff",
    fontSize: 14,
    fontWeight: 700,
    color: "#252525",
    cursor: "pointer",
    fontFamily: "inherit"
  };

  const title =
    step === "governorate"
      ? isArabic ? "اختار المحافظة" : "Choose governorate"
      : step === "city"
        ? isArabic ? "اختار المدينة" : "Choose city"
        : isArabic ? "اختار المنطقة" : "Choose area";

  const back = () => {
    if (step === "district") setStep("city");
    else if (step === "city") setStep("governorate");
    else onClose();
  };

  return (
    <div
      dir={isArabic ? "rtl" : "ltr"}
      role="dialog"
      aria-modal="true"
      style={{
        position: "fixed",
        inset: 0,
        background: "#0006",
        zIndex: 9999,
        display: "flex",
        alignItems: "flex-end"
      }}
      onClick={onClose}
    >
      <div
        onClick={(event) => event.stopPropagation()}
        style={{
          width: "100%",
          maxHeight: "82vh",
          overflowY: "auto",
          background: "#fffaf6",
          borderTopLeftRadius: 20,
          borderTopRightRadius: 20,
          // مساحة تحت تساوي شريط التنقل السفلي + منطقة الأمان، عشان آخر خيار
          // في أي خطوة يبقى قابل للضغط ومش تحت الشريط.
          padding: "14px 14px calc(14px + 72px + env(safe-area-inset-bottom, 0px))",
          boxShadow: "0 -8px 25px rgba(80,45,20,.18)"
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
          <button
            type="button"
            onClick={back}
            style={{ ...rowStyle, width: "auto", padding: "8px 12px", fontSize: 12, background: "#fff0e5", border: "1px solid #fed7aa" }}
          >
            {isArabic ? "رجوع" : "Back"}
          </button>
          <div style={{ fontWeight: 900, fontSize: 16, color: "#14532d", flex: 1 }}>{title}</div>
        </div>

        <div style={{ display: "flex", gap: 6, marginBottom: 12, flexWrap: "wrap" }}>
          {governorateId ? (
            <span style={{ fontSize: 11, color: "#777", background: "#fff", border: "1px solid #f1e5dc", borderRadius: 999, padding: "3px 9px" }}>
              {geo.governorates.find((g) => g.id === governorateId)?.name}
            </span>
          ) : null}
          {cityId ? (
            <span style={{ fontSize: 11, color: "#777", background: "#fff", border: "1px solid #f1e5dc", borderRadius: 999, padding: "3px 9px" }}>
              {geo.cities.find((c) => c.id === cityId)?.name}
            </span>
          ) : null}
        </div>

        {step === "governorate" ? (
          <button type="button" onClick={() => void useGps()} style={{ ...rowStyle, background: "#14532d", color: "#fff", border: "none", marginBottom: 10 }}>
            {isArabic ? "استخدم موقعي الحالي" : "Use my current location"}
          </button>
        ) : null}
        {gpsNote ? (
          <div style={{ fontSize: 12, color: "#777", marginBottom: 10 }}>{gpsNote}</div>
        ) : null}

        <div style={{ display: "grid", gap: 8 }}>
          {step === "governorate"
            ? governorates.map((governorate) => (
                <button key={governorate.id} type="button" style={rowStyle} onClick={() => pickGovernorate(governorate.id)}>
                  {governorate.name}
                </button>
              ))
            : null}
          {step === "city"
            ? cities.map((city) => (
                <button key={city.id} type="button" style={rowStyle} onClick={() => pickCity(city.id)}>
                  {city.name}
                </button>
              ))
            : null}
          {step === "district"
            ? districts.map((district) => (
                <button key={district.id} type="button" style={rowStyle} onClick={() => pickDistrict(district.id)}>
                  <span>{district.name}</span>
                  <span style={{ float: isArabic ? "left" : "right", color: "#ea580c", fontSize: 12, fontWeight: 800 }}>
                    {isArabic ? "توصيل" : "Delivery"}
                  </span>
                </button>
              ))
            : null}
          {step === "city" && cities.length === 0 ? (
            <div style={{ fontSize: 13, color: "#777" }}>
              {isArabic ? "مفيش مدن مضافة للمحافظة دي في اللوحة." : "No cities added for this governorate yet."}
            </div>
          ) : null}
          {step === "district" && districts.length === 0 ? (
            <div style={{ fontSize: 13, color: "#777" }}>
              {isArabic ? "مفيش مناطق مضافة للمدينة دي في اللوحة." : "No areas added for this city yet."}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
