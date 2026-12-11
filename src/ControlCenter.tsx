import React, { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { readMarketingSettings, saveMarketingSettings } from "./marketing/marketingSettings";
import ShopAdminPanel from "./ShopAdminPanel";
import { products as tavilaProducts } from "./products";
import {
  normalizeCommissionRate,
  readPlatformSettings,
} from "./platformSettings";
import MobileCameraUploader from "./MobileCameraUploader";
import PointsAdminPanel from "./points/PointsAdminPanel";
import InlineAdsPanel from "./ads/InlineAdsPanel";
import { downscaleImageDataUrl } from "./lib/imageDownscale";
import { hasConfiguredSupabase } from "./lib/supabase";
import {
  CODE_STATUS_LABELS,
  PARTNER_KINDS,
  PARTNER_KIND_LABELS,
  SUBSCRIPTION_HEALTH_LABELS,
  SUBSCRIPTION_PLAN_LABELS,
  approvalWhatsAppMessage,
  findAccountByApplication,
  loginLinkFor,
  PARTNER_ACCOUNT_STATUS_LABELS,
  applicationsToCsv,
  buildWhatsAppLink,
  codeStatus,
  codesToCsv,
  createActivationCode,
  daysBetween,
  decideApplication,
  downloadCsv,
  formatDateShort,
  readAccounts,
  readApplications,
  readCodes,
  readSettings,
  renewalWhatsAppMessage,
  saveSettings,
  subscriptionHealth,
} from "./lib/partnerProgram";
import type {
  ActivationCodeRecord,
  ApplicationStatus,
  PartnerAccountRecord,
  PartnerApplicationRecord,
  PartnerKind,
  PartnerProgramSettings,
  SubscriptionPlan,
} from "./lib/partnerProgram";
import {
  districtLabel,
  findGovernorate,
  newId,
  readGeo,
  writeGeo,
  type GeoStore,
} from "./city/geo";
import { arDigits } from "./lib/digits";
import SectionTreeEditor from "./sections/SectionTreeEditor";
import ServiceRequestsCard from "./operations/ServiceRequestsCard";
import OrdersCard from "./operations/OrdersCard";
import {
  fetchStaffOrders,
  orderTotal,
  shortRef,
  statusLabel,
  updateOrderStatus,
  type StaffOrderItemRow,
  type StaffOrderRow,
} from "./services/staffOrders";
import { scopeAllows, scopeLabel, scopedRows } from "./access/scope";
import StaffAccessCard from "./operations/StaffAccessCard";


export type UserRole =
  | "GM"
  | "ADMIN"
  | "CALL_CENTER"
  | "MERCHANT"
  | "COURIER"
  | "PARTNER"
  | "SERVICE";

type TabKey =
  | "operations"
  | "whatsapp"
  | "catalog"
  | "sections"
  | "marketing"
  | "finance"
  | "admin"
  | "codes"
  | "shop"
  | "areas"
  | "geo";

interface RoleConfig {
  label: string;
  badgeStyle: string;
  allowedTabs: TabKey[];
  canManageUsersAndRoles: boolean;
  canViewFinance: boolean;
  canEditCatalog: boolean;
}

const ROLE_PERMISSIONS: Record<UserRole, RoleConfig> = {
  GM: {
    label: "المدير العام",
    badgeStyle: "bg-tavila-orange-light text-tavila-text border-tavila-orange",
    allowedTabs: [
      "whatsapp",
      "operations",
      "catalog",
      "sections",
      "marketing",
      "finance",
      "admin",
      "codes",
      "shop",
      "areas",
      "geo",
    ],
    canManageUsersAndRoles: true,
    canViewFinance: true,
    canEditCatalog: true,
  },
  ADMIN: {
    label: "أدمن التشغيل",
    badgeStyle: "bg-tavila-green-soft text-tavila-green border-tavila-green-soft",
    allowedTabs: ["whatsapp", "operations", "catalog", "sections", "marketing", "shop", "areas", "geo"],
    canManageUsersAndRoles: false,
    canViewFinance: false,
    canEditCatalog: true,
  },
  CALL_CENTER: {
    label: "الكول سنتر وخدمة العملاء",
    badgeStyle: "bg-tavila-green-soft text-tavila-green border-tavila-green-soft",
    allowedTabs: ["operations"],
    canManageUsersAndRoles: false,
    canViewFinance: false,
    canEditCatalog: false,
  },
  MERCHANT: {
    label: "التاجر / الشريك",
    badgeStyle: "bg-tavila-orange-light text-orange-950 border-orange-300",
    allowedTabs: ["operations", "catalog"],
    canManageUsersAndRoles: false,
    canViewFinance: false,
    canEditCatalog: true,
  },
  COURIER: {
    label: "المندوب / التوصيل",
    badgeStyle: "bg-tavila-border text-tavila-text border-tavila-border",
    allowedTabs: ["operations"],
    canManageUsersAndRoles: false,
    canViewFinance: false,
    canEditCatalog: false,
  },
  PARTNER: {
    label: "الشريك",
    badgeStyle: "bg-tavila-orange-light text-tavila-text border-tavila-orange",
    allowedTabs: ["operations"],
    canManageUsersAndRoles: false,
    canViewFinance: false,
    canEditCatalog: false,
  },
  SERVICE: {
    label: "الخدمات",
    badgeStyle: "bg-tavila-green-soft text-tavila-green border-tavila-green-soft",
    allowedTabs: ["operations"],
    canManageUsersAndRoles: false,
    canViewFinance: false,
    canEditCatalog: false,
  },
};

interface HomeSection {
  id: string;
  title: string;
  visible: boolean;
}

interface CategoryItem {
  id: string;
  name: string;
  subCount: number;
}

interface PromoBanner {
  id: string;
  badge: string;
  title: string;
  active: boolean;
}

interface OrderRecord {
  id: string;
  customer: string;
  area: string;
  // محافظة الطلب: بتتحدد من مدينة العميل وقت الإنشاء، ومفيش طلب بدونها.
  governorateId: string;
  merchant: string;
  courier: string;
  amount: number;
  status: "جديد" | "قيد التجهيز" | "في الطريق" | "تم التسليم" | "مرتجع";
}

interface PartnerAccount {
  id: string;
  name: string;
  kind: "تاجر" | "مندوب";
  governorateId: string;
  zone: string;
  commissionOrFee: string;
  active: boolean;
}

interface AuditEntry {
  id: string;
  time: string;
  actor: string;
  role: UserRole;
  action: string;
}

const STORAGE_KEY = "tavila_unified_control_center_v1";
// تعديلات الكتالوج محفوظة على نفس الجهاز (localStorage) لأن المشروع لا يملك
// جدول منتجات مشتركاً بعد. نفس الشكل يصلح للتجار والمناديب والطلبات.
import { priceResearch } from "./priceResearch";
import {
  CATALOG_PANEL_OVERRIDES_KEY,
  unpinCatalogPrice,
} from "./lib/catalogStore";
import { catalogFilePrices } from "./lib/catalogImport";
import {
  makeDeliveryAreaId,
  parseAreaFee,
  readDeliveryAreas,
  writeDeliveryAreas
} from "./lib/deliveryAreas";
import type { DeliveryArea } from "./lib/deliveryAreas";
import { setDeliveryAreaActive, setDeliveryFee } from "./lib/deliveryFeeRules";
import { CoverageEditor } from "./location/CoverageEditor";
import { coverageLabel, readCoverageMap } from "./location/merchantCoverage";
import "./panel-v2.css";
import WhatsAppPage from "./whatsapp/WhatsAppPage";

const CATALOG_OVERRIDES_KEY = CATALOG_PANEL_OVERRIDES_KEY;

export type CatalogOverride = {
  price?: number | null;
  availability?: string;
  imageUrl?: string;
  updatedAt?: string;
  // السعر اتغيّر بإيد من المحرر: مثبّت، وملف الأسعار بعد كده مش بيغيّره.
  pricePinned?: boolean;
  // يقفل علامة "سعر تقديري" بعد ما المدير العام يراجع السعر أو يعدله.
  priceConfirmed?: boolean;
};

type EditorFieldDef = {
  key: string;
  label: string;
  kind: "text" | "number" | "select";
  options?: { value: string; label: string }[];
  placeholder?: string;
};

const PRODUCT_AVAILABILITY_OPTIONS = [
  { value: "available", label: "متاح" },
  { value: "out_of_stock", label: "غير متاح" },
  { value: "coming_soon", label: "قريباً" },
  { value: "price_pending", label: "السعر يحدد لاحقاً" },
];

// نمط تعديل واحد قابل لإعادة الاستخدام: أي سجل (منتج / تاجر / مندوب / طلب)
// يوصف بحقول ثم يُعرض بنفس البطاقة ونفس زر الحفظ.
function RecordEditorCard({
  title,
  subtitle,
  fields,
  values,
  onChange,
  onSave,
  onReset,
  dirty,
  extra,
}: {
  title: string;
  subtitle?: string;
  fields: EditorFieldDef[];
  values: Record<string, string>;
  onChange: (key: string, value: string) => void;
  onSave: () => void;
  onReset: () => void;
  dirty: boolean;
  extra?: React.ReactNode;
}) {
  const labelStyle: React.CSSProperties = {
    display: "block",
    fontSize: 11,
    fontWeight: 700,
    color: "#6b7280",
    marginBottom: 3,
  };
  const inputStyle: React.CSSProperties = {
    width: "100%",
    padding: "7px 9px",
    border: "1px solid var(--border)",
    borderRadius: 9,
    fontSize: 12.5,
    background: "#fff",
    color: "var(--text)",
  };
  return (
    <div
      style={{
        border: "1px solid var(--border)",
        borderRadius: 12,
        background: "#fff",
        padding: 10,
        display: "grid",
        gap: 8,
      }}
    >
      <div>
        <div style={{ fontSize: 13, fontWeight: 800, color: "var(--green)" }}>
          {title}
        </div>
        {subtitle && (
          <div style={{ fontSize: 11, color: "#777", marginTop: 2 }}>
            {subtitle}
          </div>
        )}
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
          gap: 8,
        }}
      >
        {fields.map((field) => (
          <label key={field.key}>
            <span style={labelStyle}>{field.label}</span>
            {field.kind === "select" ? (
              <select
                style={inputStyle}
                value={values[field.key] ?? ""}
                onChange={(e) => onChange(field.key, e.target.value)}
              >
                {(field.options ?? []).map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            ) : (
              <input
                style={inputStyle}
                type={field.kind === "number" ? "number" : "text"}
                step={field.kind === "number" ? "0.01" : undefined}
                placeholder={field.placeholder}
                value={values[field.key] ?? ""}
                onChange={(e) => onChange(field.key, e.target.value)}
              />
            )}
          </label>
        ))}
      </div>
      {extra}
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
        <button
          type="button"
          onClick={onSave}
          disabled={!dirty}
          style={{
            padding: "7px 14px",
            borderRadius: 9,
            border: "1px solid var(--green)",
            background: dirty ? "var(--green)" : "var(--border)",
            color: dirty ? "#fff" : "var(--muted)",
            fontSize: 12,
            fontWeight: 800,
            cursor: dirty ? "pointer" : "default",
          }}
        >
          حفظ التعديل
        </button>
        <button
          type="button"
          onClick={onReset}
          disabled={!dirty}
          style={{
            padding: "7px 12px",
            borderRadius: 9,
            border: "1px solid var(--border)",
            background: "#fffaf6",
            color: "var(--orange-dark)",
            fontSize: 12,
            fontWeight: 700,
            cursor: dirty ? "pointer" : "default",
          }}
        >
          تراجع
        </button>
      </div>
    </div>
  );
}

const INITIAL_SECTIONS: HomeSection[] = [
  { id: "sec-1", title: "بنر الهوية والشعار الرئيسي", visible: true },
  { id: "sec-2", title: "إعلان انضمام الشركاء", visible: true },
  { id: "sec-3", title: "شبكة الأقسام الرئيسية", visible: true },
  { id: "sec-4", title: "شريط المنتجات المميزة", visible: true },
  { id: "sec-5", title: "تصنيفات تهمك (الأعلى مبيعاً)", visible: true },
  { id: "sec-6", title: "بطاقة ترقبوا الافتتاح", visible: true },
];

const INITIAL_CATEGORIES: CategoryItem[] = [
  { id: "cat-1", name: "الماركت (ألبان وجبن وحلويات)", subCount: 9 },
  { id: "cat-2", name: "الأغذية", subCount: 1 },
  { id: "cat-3", name: "التسالي والمقرمشات والشيبس", subCount: 2 },
  { id: "cat-4", name: "المياه الغازية", subCount: 2 },
  { id: "cat-5", name: "المجمدات", subCount: 5 },
  { id: "cat-6", name: "البقالة والحبوب", subCount: 8 },
];

const INITIAL_PROMOS: PromoBanner[] = [
  { id: "prm-1", badge: "عرض خاص", title: "عرض خاص على سلة الماركت اليومية", active: true },
  { id: "prm-2", badge: "أوكازيون", title: "أوكازيون الأزياء والإلكترونيات الموسمية", active: true },
];

const INITIAL_PARTNERS: PartnerAccount[] = [
  { id: "PRT-1", name: "سوق الضواحي", kind: "تاجر", governorateId: "gov-portsaid", zone: "الضواحي", commissionOrFee: "بدون عمولة", active: true },
  { id: "PRT-2", name: "ماركت بورفؤاد", kind: "تاجر", governorateId: "gov-portsaid", zone: "بورفؤاد", commissionOrFee: "بدون عمولة", active: true },
  { id: "PRT-3", name: "كريم سمير", kind: "مندوب", governorateId: "gov-portsaid", zone: "الضواحي / العرب", commissionOrFee: "توصيل 25 ج", active: true },
  { id: "PRT-4", name: "تامر حسن", kind: "مندوب", governorateId: "gov-portsaid", zone: "بورفؤاد", commissionOrFee: "توصيل 30 ج", active: true },
  { id: "PRT-5", name: "ماركت الإسماعيلية", kind: "تاجر", governorateId: "gov-ismailia", zone: "الشيخ زايد", commissionOrFee: "بدون عمولة", active: true },
  { id: "PRT-6", name: "حسن فتحي", kind: "مندوب", governorateId: "gov-ismailia", zone: "حي الأمل", commissionOrFee: "توصيل 25 ج", active: true },
];

// طلب قاعدة البيانات ← صف اللوحة. الحقول اللي مالهاش مصدر في القاعدة
// بتفضل فاضية بدل ما تتخمّم (التاجر والمندوب لسه مش مسجلين على الطلب).
const orderRowToRecord = (row: StaffOrderRow): OrderRecord => ({
  id: shortRef(row.id),
  customer: row.customer_name || "—",
  area: row.delivery_address || "",
  governorateId: row.governorate_id || "",
  merchant: "",
  courier: "",
  amount: orderTotal(row),
  status: statusLabel(row.status) as OrderRecord["status"],
});

interface ControlCenterProps {
  currentUserName?: string;
  currentRole?: UserRole;
  onExit?: () => void;
  shopCategories?: string[];
  shopMerchants?: Array<{ id: string; name: string }>;
  initialTab?: TabKey;
  // محافظات الحساب. فاضية = كل المحافظات، للمدير العام وحده.
  governorateIds?: string[];
}

export default function ControlCenter({
  currentUserName = "هشام رأفت",
  currentRole = "GM",
  onExit,
  shopCategories = [],
  shopMerchants = [],
  initialTab,
  governorateIds = [],
}: ControlCenterProps) {
  const roleCfg = ROLE_PERMISSIONS[currentRole];

  // التبويب اللي الصفحة اتفتحت بيه. قبل كده كان بيبدأ دايمًا على أول تبويب،
  // فكل كارت في البوابة كان بيفتح نفس الشاشة (التشغيل والطلبات).
  const [activeTab, setActiveTab] = useState<TabKey>(() =>
    initialTab && roleCfg.allowedTabs.includes(initialTab)
      ? initialTab
      : roleCfg.allowedTabs[0]
  );
  useEffect(() => {
    if (initialTab && roleCfg.allowedTabs.includes(initialTab)) {
      setActiveTab(initialTab);
    }
    // بنتبع التبويب اللي الصفحة اتبعتت بيه بس
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialTab]);
  const [deliveryAreas, setDeliveryAreas] = useState<DeliveryArea[]>(() =>
    readDeliveryAreas()
  );
  const [areaFeedback, setAreaFeedback] = useState("");

  // القايمة بتتحفظ في المتصفح عشان تفضل ظاهرة للمدير، والرقم الرسمي بيتحفظ
  // على السيرفر في delivery_fee_rules، وهو اللي العميل بيدفعه.
  const persistAreas = (next: DeliveryArea[], message: string) => {
    const saved = writeDeliveryAreas(next);
    setDeliveryAreas(saved);
    setAreaFeedback(message);
    void (async () => {
      const results = await Promise.all(
        saved.map(async (area) => {
          const wrote = await setDeliveryFee(area.name, area.fee);
          if (!wrote.ok) return wrote;
          // منطقة ليها رسوم = نشطة؛ منطقة بدون رسوم = متقفلة عشان تختفي من
          // قايمة العميل بدل ما تظهر بدون سعر.
          return setDeliveryAreaActive(area.name, area.fee !== null);
        })
      );
      const failed = results.filter((row) => !row.ok);
      if (failed.length > 0) {
        setAreaFeedback(
          `اتحفظت في المتصفح بس مش على السيرفر (${failed[0].reason || "خطأ"}). الرسوم الرسمية لازم تتسجل على السيرفر عشان العميل يدفعها.`
        );
      } else if (saved.length > 0) {
        setAreaFeedback(`${message} الرسوم الرسمية اتسجلت على السيرفر.`);
      }
    })();
  };

  const addDeliveryArea = () => {
    persistAreas(
      [
        ...deliveryAreas,
        // منطقة جديدة بتبدأ من غير رسوم: الرقم بيتكتب بإيد الإدارة، مش من الكود.
        { id: makeDeliveryAreaId(), name: "منطقة جديدة", fee: null }
      ],
      "تمت إضافة منطقة — غيّر اسمها ورسومها."
    );
  };

  const updateDeliveryArea = (
    id: string,
    patch: Partial<Pick<DeliveryArea, "name" | "fee">>
  ) => {
    persistAreas(
      deliveryAreas.map((area) => (area.id === id ? { ...area, ...patch } : area)),
      "تم الحفظ."
    );
  };

  const removeDeliveryArea = (id: string) => {
    persistAreas(
      deliveryAreas.filter((area) => area.id !== id),
      "تم حذف المنطقة."
    );
  };
  const activeTabRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    activeTabRef.current?.scrollIntoView({
      block: "nearest",
      inline: "center",
    });
  }, [activeTab]);
  const [sections, setSections] = useState<HomeSection[]>(INITIAL_SECTIONS);
  const [categories, setCategories] = useState<CategoryItem[]>(INITIAL_CATEGORIES);
  const [promos, setPromos] = useState<PromoBanner[]>(INITIAL_PROMOS);
  const [orders, setOrders] = useState<OrderRecord[]>([]);

  // ===== الطلبات الحقيقية =====
  // المصدر الوحيد: جدول orders و order_items. النطاق بيتفلتر على السيرفر
  // بمحافظات الحساب، والقراءة نفسها محكومة بـ RLS على قاعدة البيانات.
  const [staffOrders, setStaffOrders] = useState<StaffOrderRow[]>([]);
  const [staffOrderItems, setStaffOrderItems] = useState<
    Record<string, StaffOrderItemRow[]>
  >({});
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState("");
  const [ordersLoadedAt, setOrdersLoadedAt] = useState("");

  const loadStaffOrders = async () => {
    setOrdersLoading(true);
    const result = await fetchStaffOrders(governorateIds);
    setOrdersLoading(false);
    if (result.error) {
      setOrdersError(result.error);
      setStaffOrders([]);
      setStaffOrderItems({});
      setOrders([]);
      return;
    }
    setOrdersError("");
    setStaffOrders(result.orders);
    setStaffOrderItems(result.itemsByOrder);
    setOrdersLoadedAt(new Date().toISOString());
    setOrders(result.orders.map(orderRowToRecord));
  };

  useEffect(() => {
    void loadStaffOrders();
    // النطاق بس هو اللي بيعيد التحميل.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [governorateIds.join(",")]);

  const [partners, setPartners] = useState<PartnerAccount[]>(INITIAL_PARTNERS);
  // التاجر اللي محرّر التغطية مفتوح تحته
  const [coveragePartnerId, setCoveragePartnerId] = useState<string | null>(null);
  const [auditLogs, setAuditLogs] = useState<AuditEntry[]>([
    {
      id: "LOG-1",
      time: "الآن",
      actor: currentUserName,
      role: currentRole,
      action: "تم فتح لوحة الإدارة والمتابعة",
    },
  ]);

  const [newSectionTitle, setNewSectionTitle] = useState("");
  const [newCategoryName, setNewCategoryName] = useState("");
  const [promoBadge, setPromoBadge] = useState("عرض خاص");
  const [marketingDraft, setMarketingDraft] = useState(() => readMarketingSettings());
  const [marketingNote, setMarketingNote] = useState("");
  const [promoTitle, setPromoTitle] = useState("");
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [welcomeMsg, setWelcomeMsg] = useState(
    "مرحباً، أتواصل مع خدمة عملاء TAVILA وأحتاج إلى المساعدة."
  );
  const [showLivePreview, setShowLivePreview] = useState(false);
  const [geo, setGeo] = useState<GeoStore>(() => readGeo());

  // الحساب المربوط بمحافظة (أو أكتر) بيشوف محافظاته بس: مدنها وأحياءها وشركات التوصيل اللي بتشتغل فيها.
  const scopedGeo = useMemo(() => {
    if (governorateIds.length === 0) return geo;
    const cities = geo.cities.filter((city) => governorateIds.includes(city.governorateId));
    const districtIds = new Set(cities.flatMap((city) => city.districts.map((district) => district.id)));
    return {
      governorates: geo.governorates.filter((item) => governorateIds.includes(item.id)),
      cities,
      companies: geo.companies.filter((company) =>
        company.districtIds.some((id) => districtIds.has(id))
      ),
    };
  }, [geo, governorateIds]);

  const scopeName = scopeLabel(governorateIds, geo);

  // كل قائمة أو عدّاد في اللوحة بيقرا من النسخة المقيّدة، مش من كل الصفوف.
  const visibleOrders = useMemo(
    () => scopedRows(orders, governorateIds, (order) => order.governorateId),
    [orders, governorateIds]
  );
  const visiblePartners = useMemo(
    () => scopedRows(partners, governorateIds, (partner) => partner.governorateId),
    [partners, governorateIds]
  );
  const [newGovernorateName, setNewGovernorateName] = useState("");
  const [newCityName, setNewCityName] = useState("");
  const [newCityGovernorateId, setNewCityGovernorateId] = useState("");
  const [newDistrictName, setNewDistrictName] = useState("");
  const [newCompanyName, setNewCompanyName] = useState("");
  const [newCourierName, setNewCourierName] = useState("");

  const updateGeo = (next: GeoStore) => {
    setGeo(next);
    writeGeo(next);
    setSavedNotice("تم حفظ بيانات المدن والتوصيل");
  };
  const [savedNotice, setSavedNotice] = useState("");

  const [platformCommissionRate, setPlatformCommissionRate] = useState(
    () => readPlatformSettings().platformCommissionRate
  );
  const [commissionDraft, setCommissionDraft] = useState(() =>
    String(readPlatformSettings().platformCommissionRate)
  );

  const [catalogOverrides, setCatalogOverrides] = useState<
    Record<string, CatalogOverride>
  >({});
  const [productQuery, setProductQuery] = useState("");
  const [draftEdits, setDraftEdits] = useState<
    Record<string, Record<string, string>>
  >({});

  /* ---- أكواد التفعيل وطلبات واتساب والاشتراكات ---- */
  const [codes, setCodes] = useState<ActivationCodeRecord[]>(() => readCodes());
  const [applications, setApplications] = useState<PartnerApplicationRecord[]>(
    () => readApplications()
  );
  const [partnerSettings, setPartnerSettings] = useState<PartnerProgramSettings>(
    () => readSettings()
  );
  const [whatsappDraft, setWhatsappDraft] = useState<string>(
    () => readSettings().applicationsWhatsApp
  );
  const [codeKind, setCodeKind] = useState<PartnerKind>("merchant");
  const [codeLabel, setCodeLabel] = useState<string>("");
  const [codeValidity, setCodeValidity] = useState<string>(
    () => String(readSettings().defaultValidityDays)
  );
  const [lastGenerated, setLastGenerated] =
    useState<ActivationCodeRecord | null>(null);
  const [lastApproval, setLastApproval] = useState<{
    application: PartnerApplicationRecord;
    code: ActivationCodeRecord;
    account?: PartnerAccountRecord;
  } | null>(null);
  const [codeKindFilter, setCodeKindFilter] = useState<"all" | PartnerKind>(
    "all"
  );

  const refreshPartnerProgram = () => {
    setCodes(readCodes());
    setApplications(readApplications());
    setPartnerSettings(readSettings());
  };

  useEffect(() => {
    if (!roleCfg.allowedTabs.includes(activeTab)) {
      setActiveTab(roleCfg.allowedTabs[0]);
    }
  }, [currentRole, roleCfg.allowedTabs, activeTab]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed.sections) setSections(parsed.sections);
      if (parsed.categories) setCategories(parsed.categories);
      if (parsed.promos) setPromos(parsed.promos);
      // الطلبات والشركاء في اللوحة بيانات فيها أسماء عملاء، فمش بتتخزن على
      // الجهاز: بترجع للبيانات التجريبية كل ما الصفحة تفتح.
      // رقم واتساب الدعم ونص رسالة الترحيب إعدادات عمل مش بيانات عملاء، فبيفضلوا
      // محفوظين بعد إعادة التحميل.
      if (typeof parsed.whatsappNumber === "string")
        setWhatsappNumber(parsed.whatsappNumber);
      if (typeof parsed.welcomeMsg === "string")
        setWelcomeMsg(parsed.welcomeMsg);

      if (typeof parsed.platformCommissionRate === "number") {
        setPlatformCommissionRate(parsed.platformCommissionRate);
        setCommissionDraft(String(parsed.platformCommissionRate));
      }
    } catch {
      // تجاهل أخطاء التخزين المحلي
    }
  }, []);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(CATALOG_OVERRIDES_KEY);
      if (raw) setCatalogOverrides(JSON.parse(raw));
    } catch {
      // تجاهل أخطاء التخزين المحلي
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        CATALOG_OVERRIDES_KEY,
        JSON.stringify(catalogOverrides)
      );
    } catch {
      // تجاهل أخطاء التخزين المحلي
    }
  }, [catalogOverrides]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          sections,
          categories,
          promos,
          whatsappNumber,
          welcomeMsg,
          platformCommissionRate,
        })
      );
    } catch {
      // تجاهل أخطاء التخزين المحلي
    }
  }, [
    sections,
    categories,
    promos,
    whatsappNumber,
    welcomeMsg,
    platformCommissionRate,
  ]);

  const notify = (msg: string) => {
    setSavedNotice(msg);
    window.setTimeout(() => {
      setSavedNotice((prev) => (prev === msg ? "" : prev));
    }, 2600);
  };

  const pushLog = (action: string) => {
    const nowTime = new Date().toLocaleTimeString("ar-EG", {
      hour: "2-digit",
      minute: "2-digit",
    });
    setAuditLogs((prev) => [
      {
        id: `LOG-${Date.now()}`,
        time: nowTime,
        actor: currentUserName,
        role: currentRole,
        action,
      },
      ...prev.slice(0, 29),
    ]);
    notify(action);
  };

  /* ---- أكواد التفعيل: توليد، نسخ، تصدير، ومراجعة طلبات واتساب ---- */
  const pendingApplications = useMemo(
    () => applications.filter((item) => item.status === "pending"),
    [applications]
  );
  const decidedApplications = useMemo(
    () => applications.filter((item) => item.status !== "pending"),
    [applications]
  );
  const visibleCodes = useMemo(
    () =>
      codeKindFilter === "all"
        ? codes
        : codes.filter((item) => item.kind === codeKindFilter),
    [codes, codeKindFilter]
  );
  const accountsByApplication = useMemo(() => {
    const map = new Map<string, PartnerAccountRecord>();
    readAccounts().forEach((account) => map.set(account.applicationId, account));
    return map;
  }, [applications]);
  const activeCodesCount = useMemo(
    () => codes.filter((item) => codeStatus(item) === "active").length,
    [codes]
  );
  const renewalWatch = useMemo(
    () =>
      decidedApplications.filter((item) => {
        const health = subscriptionHealth(
          item.subscription,
          partnerSettings.renewalLeadDays
        );
        return health === "due_soon" || health === "expired";
      }),
    [decidedApplications, partnerSettings.renewalLeadDays]
  );

  const handleSaveWhatsApp = () => {
    const next = saveSettings({
      ...partnerSettings,
      applicationsWhatsApp: whatsappDraft,
      defaultValidityDays:
        Number(codeValidity) > 0
          ? Number(codeValidity)
          : partnerSettings.defaultValidityDays,
    });
    setPartnerSettings(next);
    pushLog(
      next.applicationsWhatsApp
        ? `ضبط رقم واتساب الطلبات: ${next.applicationsWhatsApp}`
        : "مسح رقم واتساب الطلبات"
    );
  };

  const handleGenerateCode = () => {
    const validity = Number(codeValidity);
    const record = createActivationCode({
      kind: codeKind,
      label: codeLabel,
      validityDays: Number.isFinite(validity) && validity > 0 ? validity : undefined,
    });
    setLastGenerated(record);
    setCodeLabel("");
    refreshPartnerProgram();
    pushLog(
      `توليد كود تفعيل ${PARTNER_KIND_LABELS[record.kind]}: ${record.code}`
    );
  };

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      notify("تم النسخ — الصقه في المحادثة أو الرسالة.");
    } catch {
      notify("النسخ التلقائي مش متاح؛ حدد الكود وانسخه يدويًا.");
    }
  };

  const handleExportCodes = () => {
    const stamp = new Date().toISOString().slice(0, 10);
    downloadCsv(`tavila-activation-codes-${stamp}.csv`, codesToCsv(codes));
    pushLog(`تصدير ${codes.length} كود تفعيل إلى ملف`);
  };

  const handleExportApplications = () => {
    const stamp = new Date().toISOString().slice(0, 10);
    downloadCsv(
      `tavila-partner-applications-${stamp}.csv`,
      applicationsToCsv(applications)
    );
    pushLog(`تصدير ${applications.length} طلب انضمام إلى ملف`);
  };

  const handleDecide = (
    applicationId: string,
    decision: "approved" | "rejected"
  ) => {
    const validity = Number(codeValidity);
    const result = decideApplication(applicationId, decision, {
      validityDays: Number.isFinite(validity) && validity > 0 ? validity : undefined,
      plan: "monthly",
    });
    if (result.code) {
      setLastApproval({
        application: result.application,
        code: result.code,
        account: result.account,
      });
      pushLog(
        `موافقة على طلب ${result.application.reference} وتوليد كود ${result.code.code}`
      );
    } else {
      setLastApproval(null);
      pushLog(`رفض طلب ${result.application.reference}`);
    }
    refreshPartnerProgram();
  };

  const approvalLinkFor = (
    application: PartnerApplicationRecord,
    code: ActivationCodeRecord,
    account?: PartnerAccountRecord
  ) =>
    buildWhatsAppLink(
      application.phone || partnerSettings.applicationsWhatsApp,
      approvalWhatsAppMessage(application, code, account)
    );

  const renewalLink = (application: PartnerApplicationRecord) =>
    buildWhatsAppLink(
      application.phone || partnerSettings.applicationsWhatsApp,
      renewalWhatsAppMessage(application)
    );

  const statusChip = (status: ApplicationStatus) =>
    status === "pending"
      ? "bg-tavila-orange-light text-tavila-orange-dark border-tavila-orange-light"
      : status === "approved"
        ? "bg-tavila-green-soft text-tavila-green border-tavila-green-soft"
        : "bg-tavila-bg text-tavila-muted border-tavila-border";

  const statusLabel = (status: ApplicationStatus) =>
    status === "pending"
      ? "قيد المراجعة"
      : status === "approved"
        ? "مقبول"
        : "مرفوض";

  const kpis = useMemo(() => {
    const totalSales = visibleOrders
      .filter((o) => o.status === "تم التسليم")
      .reduce((acc, o) => acc + o.amount, 0);
    const returnsCount = visibleOrders.filter((o) => o.status === "مرتجع").length;
    const deliveredCount = visibleOrders.filter((o) => o.status === "تم التسليم").length;
    const commissionTotal = staffOrders.reduce(
      (acc, row) => acc + Number(row.platform_commission || 0),
      0
    );
    const estimatedProfit = Math.round(commissionTotal);
    const attentionOrders = visibleOrders.filter(
      (o) => o.status === "مرتجع" || o.courier === "غير معيّن"
    );
    return {
      ordersCount: visibleOrders.length,
      deliveredCount,
      returnsCount,
      totalSales,
      estimatedProfit,
      attentionOrders,
    };
  }, [visibleOrders, staffOrders]);

  const gmOverview = useMemo(() => {
    const sales = visibleOrders
      .filter((o) => o.status === "تم التسليم")
      .reduce((acc, o) => acc + o.amount, 0);
    return {
      orders: visibleOrders.length,
      sales,
      profit: Math.round(
        staffOrders.reduce((acc, row) => acc + Number(row.platform_commission || 0), 0)
      ),
      returns: visibleOrders.filter((o) => o.status === "مرتجع").length,
      activeCouriers: visiblePartners.filter((p) => p.kind === "مندوب" && p.active)
        .length,
      merchants: visiblePartners.filter((p) => p.kind === "تاجر" && p.active).length,
    };
  }, [visibleOrders, visiblePartners]);

  const catalogRows = useMemo(() => {
    const merged = tavilaProducts.map((item) => {
      const override = catalogOverrides[item.id];
      const research = priceResearch[item.id];
      return {
        id: item.id,
        name: item.name,
        category: item.category,
        subcategory: item.subcategory,
        price:
          override?.price !== undefined ? override.price : item.retailPrice,
        availability: override?.availability ?? item.availability,
        imageUrl: override?.imageUrl ?? item.imageUrl ?? "",
        overridden: Boolean(override),
        pricePinned: override?.pricePinned === true,
        priceConfidence: override?.priceConfirmed
          ? null
          : research?.confidence ?? null,
        priceSourceUrl: research?.sourceUrl ?? "",
        priceSourceDomain: research?.sourceDomain ?? "",
        pricePackPriced: research?.packPriced ?? "",
        priceNote: research?.note ?? "",
      };
    });
    const query = productQuery.trim();
    const filtered = query
      ? merged.filter(
          (row) => row.name.includes(query) || row.category.includes(query)
        )
      : merged;
    return filtered.slice(0, 30);
  }, [catalogOverrides, productQuery]);

  const catalogOverrideCount = Object.keys(catalogOverrides).length;

  const baselineValuesFor = (row: {
    id: string;
    price: number | null;
    availability: string;
    imageUrl: string;
  }): Record<string, string> => ({
    price: row.price === null ? "" : String(row.price),
    availability: row.availability,
    imageUrl: row.imageUrl,
  });

  const draftValuesFor = (row: {
    id: string;
    price: number | null;
    availability: string;
    imageUrl: string;
  }): Record<string, string> =>
    draftEdits[row.id] ?? baselineValuesFor(row);

  const setDraftValue = (id: string, key: string, value: string) => {
    const row = catalogRows.find((item) => item.id === id);
    if (!row) return;
    setDraftEdits((prev) => ({
      ...prev,
      [id]: { ...(prev[id] ?? baselineValuesFor(row)), [key]: value },
    }));
  };

  const isDraftDirty = (row: {
    id: string;
    price: number | null;
    availability: string;
    imageUrl: string;
  }) => {
    const draft = draftEdits[row.id];
    if (!draft) return false;
    const original = baselineValuesFor(row);
    return (
      (draft.price ?? "") !== original.price ||
      (draft.availability ?? "") !== original.availability ||
      (draft.imageUrl ?? "") !== original.imageUrl
    );
  };

  const saveCatalogRow = (row: {
    id: string;
    name: string;
    price: number | null;
    availability: string;
    imageUrl: string;
  }) => {
    if (!roleCfg.canEditCatalog) return;
    const draft = draftValuesFor(row);
    const priceText = (draft.price ?? "").trim();
    const parsedPrice = priceText === "" ? null : Number(priceText);
    if (parsedPrice !== null && (!Number.isFinite(parsedPrice) || parsedPrice <= 0)) {
      notify("السعر لازم يكون رقماً أكبر من صفر");
      return;
    }
    setCatalogOverrides((prev) => ({
      ...prev,
      [row.id]: {
        price: parsedPrice,
        availability: draft.availability,
        imageUrl: (draft.imageUrl ?? "").trim(),
        updatedAt: new Date().toISOString(),
        // حفظ السعر من المحرر معناه إن المدير العام راجعه، فتتشال علامة التقدير.
        priceConfirmed: true,
        // ولو السعر نفسه اتغيّر، بيتثبّت: ملف الأسعار مش هيغيّره بعد كده.
        pricePinned: parsedPrice !== row.price,
      },
    }));
    setDraftEdits((prev) => {
      const next = { ...prev };
      delete next[row.id];
      return next;
    });
    pushLog(`تعديل منتج: ${row.name}`);
  };

  // إلغاء تثبيت سعر: بيمشي سعر الملف على المنتج فورًا، في المنتج وفي تعديلات
  // اللوحة، عشان العميل يشوف سعر الملف مش سعر قديم متخلف.
  const unpinCatalogRowPrice = (row: {
    id: string;
    name: string;
    price: number | null;
  }) => {
    if (!roleCfg.canEditCatalog) return;
    const filePrices = catalogFilePrices();
    const entry = filePrices[row.id];
    unpinCatalogPrice(row.id, filePrices);
    setCatalogOverrides((prev) => {
      const current = prev[row.id];
      if (!current) return prev;
      return {
        ...prev,
        [row.id]: {
          ...current,
          pricePinned: false,
          ...(entry ? { price: entry.price } : {}),
        },
      };
    });
    pushLog(`إلغاء تثبيت سعر: ${row.name}`);
    notify(
      entry
        ? `اتلغى التثبيت ورجع سعر الملف: ${entry.price} جنيه`
        : "اتلغى التثبيت"
    );
  };

  const confirmEstimatedPrice = (row: { id: string; name: string }) => {
    setCatalogOverrides((prev) => ({
      ...prev,
      [row.id]: {
        ...(prev[row.id] || {}),
        priceConfirmed: true,
        updatedAt: new Date().toISOString(),
      },
    }));
    pushLog(`تأكيد سعر تقديري: ${row.name}`);
  };

  const handlePickedImage = async (id: string, value: string) => {
    if (!value) return;
    if (value.startsWith("data:image/")) {
      const smaller = await downscaleImageDataUrl(value);
      setDraftValue(id, "imageUrl", smaller);
      return;
    }
    setDraftValue(id, "imageUrl", value);
  };

  const resetCatalogRow = (id: string) => {
    setDraftEdits((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  };

  const moveSection = (index: number, dir: -1 | 1) => {
    if (!roleCfg.canEditCatalog) return;
    const target = index + dir;
    if (target < 0 || target >= sections.length) return;
    const copy = [...sections];
    const [item] = copy.splice(index, 1);
    copy.splice(target, 0, item);
    setSections(copy);
    pushLog(`ترحيل عنصر الواجهة: ${item.title}`);
  };

  const toggleSection = (id: string) => {
    if (!roleCfg.canEditCatalog) return;
    setSections((prev) =>
      prev.map((s) => {
        if (s.id !== id) return s;
        const nextVisible = !s.visible;
        pushLog(`${nextVisible ? "إظهار" : "إخفاء"} عنصر الواجهة: ${s.title}`);
        return { ...s, visible: nextVisible };
      })
    );
  };

  const deleteSection = (id: string) => {
    if (!roleCfg.canEditCatalog) return;
    const target = sections.find((s) => s.id === id);
    setSections((prev) => prev.filter((s) => s.id !== id));
    if (target) pushLog(`حذف عنصر الواجهة: ${target.title}`);
  };

  const addSection = () => {
    if (!roleCfg.canEditCatalog || !newSectionTitle.trim()) return;
    const title = newSectionTitle.trim();
    setSections((prev) => [
      ...prev,
      { id: `sec-${Date.now()}`, title, visible: true },
    ]);
    setNewSectionTitle("");
    pushLog(`إضافة عنصر جديد للواجهة: ${title}`);
  };

  const addCategory = () => {
    if (!roleCfg.canEditCatalog || !newCategoryName.trim()) return;
    const name = newCategoryName.trim();
    setCategories((prev) => [
      ...prev,
      { id: `cat-${Date.now()}`, name, subCount: 1 },
    ]);
    setNewCategoryName("");
    pushLog(`إضافة قسم رئيسي: ${name}`);
  };

  const addPromo = () => {
    if (!promoTitle.trim()) return;
    const title = promoTitle.trim();
    setPromos((prev) => [
      { id: `prm-${Date.now()}`, badge: promoBadge, title, active: true },
      ...prev,
    ]);
    setPromoTitle("");
    pushLog(`نشر إعلان/عرض: ${title}`);
  };


  const togglePartnerActive = (partnerId: string) => {
    if (!roleCfg.canManageUsersAndRoles && currentRole !== "ADMIN") return;
    setPartners((prev) =>
      prev.map((p) => {
        if (p.id !== partnerId) return p;
        const nextActive = !p.active;
        pushLog(`${nextActive ? "تفعيل" : "إيقاف"} ${p.kind}: ${p.name}`);
        return { ...p, active: nextActive };
      })
    );
  };

  const statusBadgeClass = (status: OrderRecord["status"]) => {
    switch (status) {
      case "تم التسليم":
        return "bg-tavila-green-soft text-tavila-green border border-tavila-green-soft";
      case "في الطريق":
        return "bg-tavila-green-soft text-tavila-green border border-tavila-green-soft";
      case "قيد التجهيز":
        return "bg-tavila-orange-light text-tavila-text border border-tavila-orange-light";
      case "مرتجع":
        return "bg-tavila-orange-light text-tavila-orange-dark border border-tavila-orange";
      default:
        return "bg-tavila-bg text-tavila-text border border-tavila-border";
    }
  };

  const tabMeta: Record<TabKey, { label: string; hint: string }> = {
    whatsapp: {
      label: "واتس",
      hint: "المحادثات، الأوردرات، الكتالوج، والرد الآلي"
    },
    operations: { label: "التشغيل والطلبات", hint: "الطلبات، المرتجعات، والتواصل" },
    catalog: { label: "الواجهة", hint: "ترتيب عناصر الواجهة والرئيسية" },
    sections: { label: "الأقسام", hint: "شجرة الأقسام والمهن" },
    marketing: { label: "الإعلانات والعروض", hint: "البوسترات والحملات النشطة" },
    finance: { label: "الأرباح والحسابات", hint: "المبيعات وصافي الربح" },
    admin: { label: "الشركاء والصلاحيات", hint: "التجار، المناديب، وسجل الرقابة" },
    codes: {
      label: "أكواد التفعيل والاشتراكات",
      hint: "توليد كود بضغطة، طلبات واتساب، وحالة الاشتراك",
    },
    shop: {
      label: "المتجر والعروض",
      hint: "إعدادات صفحة التسوق، الشرائح، والعروض والخصومات",
    },
    areas: {
      label: "المناطق",
      hint: "مناطق التوصيل ورسوم كل منطقة",
    },
    geo: {
      label: "المدن والتوصيل",
      hint: "المدن والمناطق وشركات التوصيل ومناديبها",
    },
  };

  return (
    <div dir="rtl" className="tavila-panel-v2 min-h-screen bg-tavila-bg text-tavila-text p-3 sm:p-6">
      <div className="max-w-6xl mx-auto space-y-4">
        {/* ترويسة تنفيذية واضحة */}
        <header className="bg-gradient-to-l from-tavila-green via-tavila-green to-tavila-text text-white rounded-2xl p-4 sm:p-5 shadow-tavila">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="bg-tavila-orange text-tavila-text text-xs font-extrabold px-3 py-1 rounded-full whitespace-nowrap">
                  TAVILA V2
                </span>
                <span
                  className={`text-xs font-bold px-3 py-1 rounded-full border whitespace-nowrap ${roleCfg.badgeStyle}`}
                >
                  {roleCfg.label}
                </span>
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-white/10 border border-white/25 whitespace-nowrap">
                  {`نطاق: ${scopeName}`}
                </span>
              </div>
              <h1 className="text-lg sm:text-2xl font-extrabold pt-1">
                {currentUserName}
              </h1>
              <p className="text-xs text-tavila-green-soft/85">
                {tabMeta[activeTab].hint}
              </p>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => setShowLivePreview((prev) => !prev)}
                className="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold bg-tavila-orange hover:bg-tavila-orange text-tavila-text whitespace-nowrap transition"
              >
                {showLivePreview ? "إغلاق المعاينة" : "شاشة معاينة للتعديل"}
              </button>
              {onExit && (
                <button
                  type="button"
                  onClick={onExit}
                  className="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold bg-white/10 hover:bg-white/20 text-white border border-white/20 whitespace-nowrap transition"
                >
                  خروج
                </button>
              )}
            </div>
          </div>
        </header>

        {/* إشعار فوري عند أي حفظ أو تعديل */}
        {savedNotice && (
          <div className="bg-tavila-green-soft border border-tavila-green-soft text-tavila-green px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-between">
            <span>✓ {savedNotice}</span>
            <button
              type="button"
              onClick={() => setSavedNotice("")}
              className="text-xs text-tavila-green"
            >
              إغلاق
            </button>
          </div>
        )}

        {/* شاشة المعاينة الحية عند الطلب فقط */}
        {showLivePreview && (
          <section className="bg-white border-2 border-tavila-orange rounded-2xl p-4 space-y-3 shadow-tavila">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-extrabold text-sm sm:text-base text-tavila-text">
                معاينة ترتيب عناصر الواجهة الحية (الظاهرة للعملاء)
              </h2>
              <button
                type="button"
                onClick={() => setShowLivePreview(false)}
                className="text-xs font-bold px-2.5 py-1 rounded-lg bg-tavila-bg text-tavila-text whitespace-nowrap"
              >
                إخفاء ×
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {sections
                .filter((s) => s.visible)
                .map((s, idx) => (
                  <span
                    key={s.id}
                    className="bg-tavila-green-soft border border-tavila-green-soft text-tavila-green text-xs font-bold px-3 py-1.5 rounded-full whitespace-nowrap"
                  >
                    {idx + 1}. {s.title}
                  </span>
                ))}
            </div>
          </section>
        )}

        {/* مؤشرات الأداء العلوية */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="bg-white border border-tavila-border border-r-4 border-r-tavila-green rounded-2xl p-4">
            <div className="text-xs font-semibold text-tavila-muted">إجمالي الطلبات</div>
            <div className="text-2xl font-extrabold mt-1 text-tavila-text">{kpis.ordersCount}</div>
          </div>
          <div className="bg-white border border-tavila-border border-r-4 border-r-tavila-orange rounded-2xl p-4">
            <div className="text-xs font-semibold text-tavila-muted">تم التسليم / المرتجع</div>
            <div className="text-2xl font-extrabold mt-1 text-tavila-text">
              {kpis.deliveredCount} / {kpis.returnsCount}
            </div>
          </div>
          {roleCfg.canViewFinance && (
            <>
              <div className="bg-white border border-tavila-border border-r-4 border-r-tavila-green rounded-2xl p-4">
                <div className="text-xs font-semibold text-tavila-muted">المبيعات المحصلة</div>
                <div className="text-2xl font-extrabold mt-1 text-tavila-text">
                  {kpis.totalSales} ج
                </div>
              </div>
              <div className="bg-white border border-tavila-border border-r-4 border-r-tavila-green rounded-2xl p-4">
                <div className="text-xs font-semibold text-tavila-muted">صافي الربح التقديري</div>
                <div className="text-2xl font-extrabold mt-1 text-tavila-green">
                  {kpis.estimatedProfit} ج
                </div>
              </div>
            </>
          )}
        </section>

        {/* صندوق المتابعة العاجلة للمدير العام والأدمن */}
        {(currentRole === "GM" || currentRole === "ADMIN") && (
          <section className="bg-white border border-tavila-border rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="text-xs font-extrabold text-tavila-orange-dark">
                نقاط تحتاج متابعة فورية ({kpis.attentionOrders.length})
              </div>
              {kpis.attentionOrders.length > 0 ? (
                <div className="flex flex-wrap gap-2 pt-0.5">
                  {kpis.attentionOrders.map((item) => (
                    <span
                      key={item.id}
                      className="text-xs font-semibold bg-tavila-orange-light border border-tavila-orange-light text-tavila-text px-3 py-1 rounded-full whitespace-nowrap"
                    >
                      {item.id} — {item.customer} ({item.status} / {item.courier})
                    </span>
                  ))}
                </div>
              ) : (
                <div className="text-xs text-tavila-muted">كل الطلبات والمهام منتظمة حالياً.</div>
              )}
            </div>
          </section>
        )}

        {/* شريحة نظرة عامة للمدير العام — فوق التبويبات */}
        <section
          style={{
            background: "#fff",
            border: "1px solid var(--border)",
            borderRadius: 16,
            padding: 12,
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(132px, 1fr))",
            gap: 8,
          }}
        >
          {[
            { label: "الطلبات المسجلة", value: String(gmOverview.orders), accent: "var(--green)" },
            ...(roleCfg.canViewFinance
              ? [
                  { label: "المبيعات المحصلة", value: `${gmOverview.sales} ج`, accent: "var(--green)" },
                  { label: "صافي الربح التقديري", value: `${gmOverview.profit} ج`, accent: "var(--orange-dark)" },
                ]
              : []),
            { label: "المرتجعات", value: String(gmOverview.returns), accent: "var(--orange)" },
            { label: "مناديب نشطون", value: String(gmOverview.activeCouriers), accent: "var(--green)" },
            { label: "تجار نشطون", value: String(gmOverview.merchants), accent: "var(--green)" },
          ].map((card) => (
            <div
              key={card.label}
              style={{
                border: "1px solid var(--border)",
                borderRadius: 12,
                background: "var(--background)",
                padding: "9px 11px",
              }}
            >
              <div style={{ fontSize: 11, fontWeight: 700, color: "#777" }}>
                {card.label}
              </div>
              <div
                style={{
                  fontSize: 19,
                  fontWeight: 900,
                  color: card.accent,
                  marginTop: 2,
                }}
              >
                {card.value}
              </div>
            </div>
          ))}
        </section>

        {/* شريط التبويبات */}
        <nav className="bg-white border border-tavila-border rounded-2xl p-2 flex flex-wrap gap-2">
          {roleCfg.allowedTabs.map((tab) => (
            <button
              key={tab}
              type="button"
              ref={activeTab === tab ? activeTabRef : undefined}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold whitespace-nowrap transition ${
                activeTab === tab
                  ? "bg-tavila-green text-white shadow-tavila"
                  : "bg-tavila-bg text-tavila-text hover:bg-tavila-border"
              }`}
            >
              {tabMeta[tab].label}
            </button>
          ))}
        </nav>

        {/* 1. التشغيل والطلبات */}
        {activeTab === "whatsapp" && <WhatsAppPage />}

        {activeTab === "operations" && (
          <section className="space-y-4">
            <OrdersCard
              rows={staffOrders}
              itemsByOrder={staffOrderItems}
              loading={ordersLoading}
              error={ordersError}
              scopeText={scopeName}
              loadedAt={ordersLoadedAt}
              governorateName={(id) =>
                (id && geo.governorates.find((g) => g.id === id)?.name) || "بدون محافظة"
              }
              canChangeStatus={
                currentRole === "GM" ||
                currentRole === "ADMIN" ||
                currentRole === "CALL_CENTER"
              }
              onRefresh={() => void loadStaffOrders()}
              onStatusChange={(orderId, label) => {
                void (async () => {
                  const result = await updateOrderStatus(orderId, label);
                  if (!result.ok) {
                    setOrdersError(
                      `مش قادر أحفظ حالة الطلب على السيرفر (${result.reason || "خطأ"}). الحالة زي ما هي.`
                    );
                    return;
                  }
                  await loadStaffOrders();
                })();
              }}
            />

            <ServiceRequestsCard />

            {(currentRole === "GM" || currentRole === "ADMIN" || currentRole === "CALL_CENTER") && (
              <div className="bg-white border border-tavila-border rounded-2xl p-4 sm:p-5 space-y-3">
                <h3 className="font-extrabold text-sm sm:text-base">
                  إعدادات التواصل وخدمة العملاء
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-tavila-muted mb-1">
                      رقم واتساب TAVILA
                    </label>
                    <input
                      type="text"
                      value={whatsappNumber}
                      onChange={(e) => setWhatsappNumber(e.target.value)}
                      placeholder="01xxxxxxxxx"
                      className="w-full border border-tavila-border rounded-xl px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-tavila-muted mb-1">
                      رسالة الترحيب التلقائية
                    </label>
                    <input
                      type="text"
                      value={welcomeMsg}
                      onChange={(e) => setWelcomeMsg(e.target.value)}
                      className="w-full border border-tavila-border rounded-xl px-3 py-2 text-sm"
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => pushLog("حفظ إعدادات التواصل وخدمة العملاء")}
                  className="bg-tavila-orange hover:bg-tavila-orange-dark text-white px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition"
                >
                  حفظ إعدادات التواصل
                </button>
              </div>
            )}
          </section>
        )}

        {/* 2. الواجهة والأقسام */}
        {activeTab === "catalog" && roleCfg.canEditCatalog && (
          <section className="space-y-4">
            <div
              style={{
                background: "#fff",
                border: "1px solid var(--border)",
                borderRadius: 16,
                padding: 12,
                display: "grid",
                gap: 10,
              }}
            >
              <div>
                <h2 style={{ margin: 0, fontSize: 15, fontWeight: 900, color: "var(--green)" }}>
                  تعديل المنتجات: السعر والتوفر والصورة
                </h2>
                <p style={{ margin: "3px 0 0", fontSize: 11.5, color: "#777" }}>
                  {tavilaProducts.length} منتج في الكتالوج — {catalogOverrideCount} معدّل يدوياً.
                  ابحث بالاسم أو القسم ثم عدّل واحفظ.
                </p>
                {!hasConfiguredSupabase && (
                  <p
                    style={{
                      margin: "4px 0 0",
                      fontSize: 11,
                      fontWeight: 700,
                      color: "var(--orange-dark)",
                    }}
                  >
                    Supabase غير مربوط بعد: الصور التي تلتقطها أو تختارها تُحفظ على
                    هذا الجهاز فقط. بعد الربط تُرفع تلقائياً إلى مخزن الصور ويُحفظ
                    رابطها العام للعميل.
                  </p>
                )}
              </div>
              <input
                type="text"
                value={productQuery}
                onChange={(e) => setProductQuery(e.target.value)}
                placeholder="ابحث باسم المنتج أو القسم..."
                style={{
                  width: "100%",
                  padding: "8px 10px",
                  border: "1px solid var(--border)",
                  borderRadius: 10,
                  fontSize: 12.5,
                  background: "#fffaf6",
                }}
              />
              <div style={{ display: "grid", gap: 8 }}>
                {catalogRows.length === 0 && (
                  <div style={{ fontSize: 12, color: "#777" }}>
                    لا يوجد منتج مطابق لهذا البحث.
                  </div>
                )}
                {catalogRows.map((row) => {
                  const draft = draftValuesFor(row);
                  return (
                    <RecordEditorCard
                      key={row.id}
                      title={row.name}
                      subtitle={`${row.category} • ${row.subcategory}${
                        row.overridden ? " • معدّل" : ""
                      }`}
                      fields={[
                        {
                          key: "price",
                          label: "سعر البيع (ج.م)",
                          kind: "number",
                          placeholder: "اتركه فارغاً",
                        },
                        {
                          key: "availability",
                          label: "التوفر",
                          kind: "select",
                          options: PRODUCT_AVAILABILITY_OPTIONS,
                        },
                        {
                          key: "imageUrl",
                          label: "رابط صورة المنتج",
                          kind: "text",
                          placeholder: "https://...",
                        },
                      ]}
                      values={{
                        ...draft,
                        imageUrl: (draft.imageUrl ?? "").startsWith("data:")
                          ? ""
                          : draft.imageUrl ?? "",
                      }}
                      onChange={(key, value) => setDraftValue(row.id, key, value)}
                      onSave={() => saveCatalogRow(row)}
                      onReset={() => resetCatalogRow(row.id)}
                      dirty={isDraftDirty(row)}
                      extra={
                        <div style={{ display: "grid", gap: 6 }}>
                          {row.priceConfidence === "category_estimate" && (
                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: 6,
                                flexWrap: "wrap",
                                padding: "7px 8px",
                                borderRadius: 9,
                                background: "#fde9d7",
                                border: "1px solid #f6c99a",
                              }}
                            >
                              <span
                                style={{
                                  fontSize: 11,
                                  fontWeight: 900,
                                  color: "#b45309",
                                  background: "#fff",
                                  border: "1px solid #f6c99a",
                                  borderRadius: 999,
                                  padding: "2px 9px",
                                }}
                              >
                                سعر تقديري
                              </span>
                              <span style={{ fontSize: 10.5, color: "#8a5a12", flex: 1, minWidth: 140 }}>
                                تقدير من فئة القسم مش سعر من صفحة منتج.
                                {row.pricePackPriced
                                  ? ` السعر محسوب على ${row.pricePackPriced}.`
                                  : ""}
                              </span>
                              <button
                                type="button"
                                onClick={() => confirmEstimatedPrice(row)}
                                style={{
                                  fontSize: 10.5,
                                  fontWeight: 800,
                                  color: "#14532d",
                                  background: "#fff",
                                  border: "1px solid #bbf7d0",
                                  borderRadius: 999,
                                  padding: "3px 10px",
                                  cursor: "pointer",
                                }}
                              >
                                تأكيد السعر
                              </button>
                              {row.priceSourceUrl && (
                                <a
                                  href={row.priceSourceUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  style={{
                                    fontSize: 10.5,
                                    fontWeight: 800,
                                    color: "#14532d",
                                    textDecoration: "underline",
                                  }}
                                >
                                  {row.priceSourceDomain || "المصدر"}
                                </a>
                              )}
                            </div>
                          )}
                          {row.pricePinned && (
                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: 6,
                                flexWrap: "wrap",
                                padding: "7px 8px",
                                borderRadius: 9,
                                background: "#dcfce7",
                                border: "1px solid #14532d",
                              }}
                            >
                              <span
                                style={{
                                  fontSize: 10.5,
                                  fontWeight: 800,
                                  color: "#14532d",
                                  flex: 1,
                                  minWidth: 150,
                                }}
                              >
                                السعر ده معدّل بإيدك، فهو مثبّت: التحديث التلقائي
                                من ملف الأسعار مش هيغيّره.
                              </span>
                              <button
                                type="button"
                                onClick={() => unpinCatalogRowPrice(row)}
                                style={{
                                  fontSize: 10.5,
                                  fontWeight: 800,
                                  color: "#14532d",
                                  background: "#fff",
                                  border: "1px solid #14532d",
                                  borderRadius: 999,
                                  padding: "3px 10px",
                                  cursor: "pointer",
                                }}
                              >
                                إلغاء التثبيت (الملف ياخد باله)
                              </button>
                            </div>
                          )}
                          <MobileCameraUploader
                            language="ar"
                            label="صورة المنتج — تصوير أو اختيار ملف"
                            folder="product-images"
                            allowLocalFallback
                            value=""
                            onChange={(value) =>
                              void handlePickedImage(row.id, value)
                            }
                          />
                          {(draft.imageUrl ?? "").startsWith("data:") && (
                            <div
                              style={{
                                fontSize: 10.5,
                                fontWeight: 700,
                                color: "var(--orange-dark)",
                                background: "var(--orange-light)",
                                border: "1px solid var(--orange)",
                                borderRadius: 8,
                                padding: "5px 7px",
                              }}
                            >
                              صورة محفوظة على هذا الجهاز فقط — لا يراها العميل حتى
                              يتم ربط Supabase.
                            </div>
                          )}
                          {draft.imageUrl && (
                            <img
                              src={draft.imageUrl}
                              alt={row.name}
                              style={{
                                width: "100%",
                                maxHeight: 130,
                                objectFit: "contain",
                                background: "var(--background)",
                                border: "1px solid var(--border)",
                                borderRadius: 10,
                              }}
                            />
                          )}
                        </div>
                      }
                    />
                  );
                })}
              </div>
            </div>

            <div className="bg-white border border-tavila-border rounded-2xl p-4 sm:p-5 space-y-3">
              <h2 className="font-extrabold text-base sm:text-lg">
                إدارة قيم الواجهة وترتيب الظهور
              </h2>
              <div className="flex gap-2 flex-wrap">
                <input
                  type="text"
                  value={newSectionTitle}
                  onChange={(e) => setNewSectionTitle(e.target.value)}
                  placeholder="أضف عنصراً أو قسماً جديداً للواجهة..."
                  className="flex-1 min-w-[220px] border border-tavila-border rounded-xl px-3 py-2 text-sm"
                />
                <button
                  type="button"
                  onClick={addSection}
                  className="bg-tavila-orange hover:bg-tavila-orange-dark text-white px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition"
                >
                  + إضافة
                </button>
              </div>

              <div className="space-y-2">
                {sections.map((sec, idx) => (
                  <div
                    key={sec.id}
                    className="border border-tavila-border rounded-xl p-3 flex items-center justify-between gap-2 flex-wrap bg-tavila-bg"
                  >
                    <div className="font-bold text-xs sm:text-sm">
                      <span className="text-tavila-green ml-1.5">#{idx + 1}</span>
                      {sec.title}
                    </div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <button
                        type="button"
                        onClick={() => toggleSection(sec.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap ${
                          sec.visible
                            ? "bg-tavila-green text-white"
                            : "bg-tavila-border text-tavila-text"
                        }`}
                      >
                        {sec.visible ? "ظاهر" : "مخفي"}
                      </button>
                      <button
                        type="button"
                        onClick={() => moveSection(idx, -1)}
                        className="px-2.5 py-1.5 rounded-lg border border-tavila-border bg-white hover:bg-tavila-bg text-xs font-bold whitespace-nowrap"
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        onClick={() => moveSection(idx, 1)}
                        className="px-2.5 py-1.5 rounded-lg border border-tavila-border bg-white hover:bg-tavila-bg text-xs font-bold whitespace-nowrap"
                      >
                        ↓
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteSection(sec.id)}
                        className="px-3 py-1.5 rounded-lg border border-tavila-orange bg-tavila-orange-light hover:bg-tavila-orange-light text-tavila-orange-dark text-xs font-bold whitespace-nowrap"
                      >
                        حذف
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white border border-tavila-border rounded-2xl p-4 sm:p-5 space-y-3">
              <h3 className="font-extrabold text-base">إدارة الأقسام الرئيسية والفرعية</h3>
              <div className="flex gap-2 flex-wrap">
                <input
                  type="text"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  placeholder="اسم القسم الرئيسي الجديد..."
                  className="flex-1 min-w-[220px] border border-tavila-border rounded-xl px-3 py-2 text-sm"
                />
                <button
                  type="button"
                  onClick={addCategory}
                  className="bg-tavila-orange hover:bg-tavila-orange-dark text-white px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition"
                >
                  إنشاء القسم الرئيسي
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {categories.map((cat, idx) => (
                  <div
                    key={cat.id}
                    className="border border-tavila-border rounded-xl p-3 flex items-center justify-between gap-2 bg-tavila-bg/60"
                  >
                    <span className="text-xs sm:text-sm font-bold">
                      #{idx + 1} {cat.name}{" "}
                      <span className="text-tavila-muted font-normal">({cat.subCount} فرعي)</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setCategories((prev) => prev.filter((c) => c.id !== cat.id));
                        pushLog(`حذف القسم: ${cat.name}`);
                      }}
                      className="px-3 py-1 rounded-lg border border-tavila-orange bg-tavila-orange-light hover:bg-tavila-orange-light text-tavila-orange-dark text-xs font-bold whitespace-nowrap"
                    >
                      حذف
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* 3. الإعلانات والعروض */}
        {activeTab === "marketing" && (
          <section className="bg-white border border-tavila-border rounded-2xl p-4 sm:p-5 space-y-4">
            <h2 className="font-extrabold text-base sm:text-lg">
              استوديو الإعلانات والبوسترات والعروض
            </h2>
            <details className="border border-tavila-border rounded-xl p-3">
              <summary className="cursor-pointer text-sm font-extrabold text-tavila-green">
                نص الشريط العلوي ونص المشاركة
              </summary>
              <div className="mt-3 space-y-2">
                <label className="block text-xs font-bold text-tavila-muted">نص الشريط (فاضي = الشريط يقول الحقيقة الافتراضية)</label>
                <input
                  type="text"
                  value={marketingDraft.announcementText}
                  onChange={(e) => setMarketingDraft({ ...marketingDraft, announcementText: e.target.value })}
                  placeholder="مثال: التوصيل لحد باب البيت في بورسعيد"
                  className="w-full border border-tavila-border rounded-xl px-3 py-2 text-sm"
                />
                <label className="block text-xs font-bold text-tavila-muted">نص المشاركة على واتساب</label>
                <textarea
                  value={marketingDraft.shareMessage}
                  onChange={(e) => setMarketingDraft({ ...marketingDraft, shareMessage: e.target.value })}
                  rows={3}
                  className="w-full border border-tavila-border rounded-xl px-3 py-2 text-sm"
                />
                <label className="flex items-center gap-2 text-xs font-bold text-tavila-muted">
                  <input
                    type="checkbox"
                    checked={marketingDraft.announcementEnabled}
                    onChange={(e) => setMarketingDraft({ ...marketingDraft, announcementEnabled: e.target.checked })}
                  />
                  الشريط العلوي ظاهر
                </label>
                <button
                  type="button"
                  onClick={() => {
                    saveMarketingSettings(marketingDraft);
                    setMarketingNote("اتحفظ.");
                  }}
                  className="w-full rounded-xl bg-tavila-orange px-3 py-2 text-sm font-extrabold text-white"
                >
                  حفظ نص الشريط والمشاركة
                </button>
                {marketingNote && <div className="text-xs font-bold text-tavila-green">{marketingNote}</div>}
              </div>
            </details>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <select
                value={promoBadge}
                onChange={(e) => setPromoBadge(e.target.value)}
                className="border border-tavila-border rounded-xl px-3 py-2 text-sm bg-white"
              >
                <option value="عرض خاص">عرض خاص</option>
                <option value="أوكازيون">أوكازيون</option>
                <option value="شراكة جديدة">شراكة جديدة</option>
              </select>
              <input
                type="text"
                value={promoTitle}
                onChange={(e) => setPromoTitle(e.target.value)}
                placeholder="عنوان الإعلان أو العرض..."
                className="sm:col-span-2 border border-tavila-border rounded-xl px-3 py-2 text-sm"
              />
            </div>
            <button
              type="button"
              onClick={addPromo}
              className="bg-tavila-orange hover:bg-tavila-orange-dark text-white px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition"
            >
              نشر الإعلان / العرض في الواجهة
            </button>

            <div className="space-y-2">
              {promos.map((p) => (
                <div
                  key={p.id}
                  className="border border-tavila-border rounded-xl p-3 flex items-center justify-between gap-2 flex-wrap bg-tavila-bg/60"
                >
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="bg-tavila-orange-light text-tavila-text text-xs font-extrabold px-2.5 py-1 rounded-full whitespace-nowrap">
                      {p.badge}
                    </span>
                    <span className="text-xs sm:text-sm font-bold">{p.title}</span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setPromos((prev) =>
                          prev.map((item) =>
                            item.id === p.id ? { ...item, active: !item.active } : item
                          )
                        )
                      }
                      className={`px-3 py-1 rounded-lg text-xs font-bold whitespace-nowrap ${
                        p.active
                          ? "bg-tavila-green text-white"
                          : "bg-tavila-border text-tavila-text"
                      }`}
                    >
                      {p.active ? "نشط" : "متوقف"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setPromos((prev) => prev.filter((item) => item.id !== p.id))}
                      className="px-3 py-1 rounded-lg border border-tavila-orange bg-tavila-orange-light hover:bg-tavila-orange-light text-tavila-orange-dark text-xs font-bold whitespace-nowrap"
                    >
                      حذف
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <PointsAdminPanel canEdit={roleCfg.canViewFinance} />
            <InlineAdsPanel canEdit={roleCfg.canViewFinance} />
          </section>
        )}

        {/* 4. الأرباح والحسابات (للمدير العام فقط) */}
        {activeTab === "sections" && <SectionTreeEditor />}

        {activeTab === "geo" && (
          <section className="bg-white border border-tavila-border rounded-2xl p-4 space-y-4">
            <div>
              <h3 className="text-sm font-extrabold">المحافظات والمدن والمناطق</h3>
              <p className="text-xs text-gray-500 mt-1">
                المحافظة فوق المدينة، والمدينة ليها مناطقها ورسوم التوصيل. العميل
                بيشوف محافظته بس، واللي جواها المدن والمناطق المفعّلة.
              </p>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-extrabold text-gray-600">المحافظات</div>
              <div className="flex flex-wrap gap-1.5">
                {scopedGeo.governorates.map((governorate) => (
                  <button
                    key={governorate.id}
                    type="button"
                    onClick={() =>
                      updateGeo({
                        ...geo,
                        governorates: scopedGeo.governorates.map((item) =>
                          item.id === governorate.id ? { ...item, active: !item.active } : item
                        ),
                      })
                    }
                    className="text-[11px] font-bold px-2.5 py-1 rounded-lg border"
                    style={{
                      borderColor: governorate.active ? "var(--green)" : "var(--border)",
                      background: governorate.active ? "var(--green-soft)" : "#fff",
                      color: governorate.active ? "var(--green)" : "#777",
                    }}
                  >
                    {governorate.name} ·{" "}
                    {arDigits(
                      scopedGeo.cities.filter((city) => city.governorateId === governorate.id).length
                    )}{" "}
                    مدينة ·{" "}
                    {governorate.active ? "مفعّلة" : "موقوفة"}
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  value={newGovernorateName}
                  onChange={(e) => setNewGovernorateName(e.target.value)}
                  placeholder="اسم محافظة جديدة"
                  className="flex-1 border border-tavila-border rounded-lg px-2 py-1.5 text-xs"
                />
                <button
                  type="button"
                  onClick={() => {
                    const name = newGovernorateName.trim();
                    if (!name) return;
                    updateGeo({
                      ...geo,
                      governorates: [
                        ...scopedGeo.governorates,
                        { id: newId("gov"), name, active: false },
                      ],
                    });
                    setNewGovernorateName("");
                  }}
                  className="text-xs font-bold px-3 py-1.5 rounded-lg text-white"
                  style={{ background: "var(--green)" }}
                >
                  إضافة محافظة
                </button>
              </div>
            </div>

            {scopedGeo.cities.map((city) => (
              <div key={city.id} className="border border-tavila-border rounded-xl p-3 space-y-2">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div>
                    <div className="text-sm font-extrabold">{city.name}</div>
                    <div className="text-xs text-gray-500">
                      {findGovernorate(geo, city.governorateId)?.name ?? "بدون محافظة"} ·{" "}
                      {arDigits(city.districts.filter((d) => d.active).length)} منطقة مفعّلة
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      updateGeo({
                        ...geo,
                        cities: scopedGeo.cities.map((item) =>
                          item.id === city.id ? { ...item, active: !item.active } : item
                        ),
                      })
                    }
                    className="text-xs font-bold px-3 py-1.5 rounded-lg border"
                    style={{
                      borderColor: city.active ? "var(--green)" : "var(--border)",
                      background: city.active ? "var(--green-soft)" : "#fff",
                      color: city.active ? "var(--green)" : "#777",
                    }}
                  >
                    {city.active ? "مفعّلة" : "موقوفة"}
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {city.districts.map((district) => (
                    <button
                      key={district.id}
                      type="button"
                      onClick={() =>
                        updateGeo({
                          ...geo,
                          cities: scopedGeo.cities.map((item) =>
                            item.id === city.id
                              ? {
                                  ...item,
                                  districts: item.districts.map((d) =>
                                    d.id === district.id ? { ...d, active: !d.active } : d
                                  ),
                                }
                              : item
                          ),
                        })
                      }
                      className="text-[11px] font-bold px-2.5 py-1 rounded-lg border"
                      style={{
                        borderColor: district.active ? "var(--green-soft)" : "var(--border)",
                        background: district.active ? "var(--green-soft)" : "#fff",
                        color: district.active ? "var(--green)" : "#999",
                      }}
                    >
                      {district.name}
                    </button>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    value={newDistrictName}
                    onChange={(e) => setNewDistrictName(e.target.value)}
                    placeholder="اسم منطقة جديدة"
                    className="flex-1 border border-tavila-border rounded-lg px-2 py-1.5 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const name = newDistrictName.trim();
                      if (!name) return;
                      updateGeo({
                        ...geo,
                        cities: scopedGeo.cities.map((item) =>
                          item.id === city.id
                            ? {
                                ...item,
                                districts: [
                                  ...item.districts,
                                  { id: newId("dist"), name, active: true, deliveryFee: null },
                                ],
                              }
                            : item
                        ),
                      });
                      setNewDistrictName("");
                    }}
                    className="text-xs font-bold px-3 py-1.5 rounded-lg text-white"
                    style={{ background: "var(--green)" }}
                  >
                    إضافة منطقة
                  </button>
                </div>
              </div>
            ))}

            <div className="flex flex-col sm:flex-row gap-2">
              <input
                value={newCityName}
                onChange={(e) => setNewCityName(e.target.value)}
                placeholder="اسم مدينة جديدة"
                className="flex-1 border border-tavila-border rounded-lg px-2 py-1.5 text-xs"
              />
              <select
                value={newCityGovernorateId || scopedGeo.governorates[0]?.id || ""}
                onChange={(e) => setNewCityGovernorateId(e.target.value)}
                className="border border-tavila-border rounded-lg px-2 py-1.5 text-xs"
              >
                {scopedGeo.governorates.map((governorate) => (
                  <option key={governorate.id} value={governorate.id}>
                    {governorate.name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => {
                  const name = newCityName.trim();
                  if (!name) return;
                  const governorateId = newCityGovernorateId || scopedGeo.governorates[0]?.id || "";
                  updateGeo({
                    ...geo,
                    cities: [
                      ...scopedGeo.cities,
                      { id: newId("city"), name, governorateId, active: false, districts: [] },
                    ],
                  });
                  setNewCityName("");
                }}
                className="text-xs font-bold px-3 py-1.5 rounded-lg text-white"
                style={{ background: "var(--green)" }}
              >
                إضافة مدينة
              </button>
            </div>

            <div className="pt-2 border-t border-tavila-border">
              <h3 className="text-sm font-extrabold">شركات التوصيل</h3>
              <p className="text-xs text-gray-500 mt-1">
                كل شركة حساب لوحده، وليها مناديبها ومناطقها.
              </p>
            </div>

            {scopedGeo.companies.map((company) => (
              <div key={company.id} className="border border-tavila-border rounded-xl p-3 space-y-2">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div>
                    <div className="text-sm font-extrabold">{company.name}</div>
                    <div className="text-xs text-gray-500">
                      {arDigits(company.couriers.length)} مندوب ·{" "}
                      {company.districtIds.map((id) => districtLabel(geo, id)).join(" / ") ||
                        "كل المناطق"}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      updateGeo({
                        ...geo,
                        companies: scopedGeo.companies.map((item) =>
                          item.id === company.id ? { ...item, active: !item.active } : item
                        ),
                      })
                    }
                    className="text-xs font-bold px-3 py-1.5 rounded-lg border"
                    style={{
                      borderColor: company.active ? "var(--green)" : "var(--border)",
                      background: company.active ? "var(--green-soft)" : "#fff",
                      color: company.active ? "var(--green)" : "#777",
                    }}
                  >
                    {company.active ? "نشطة" : "موقوفة"}
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {company.couriers.map((courier) => (
                    <span
                      key={courier.id}
                      className="text-[11px] font-bold px-2.5 py-1 rounded-lg"
                      style={{ background: "var(--background)", color: "var(--text)" }}
                    >
                      {courier.name} · {districtLabel(geo, courier.districtId, "كل المدينة")}
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    value={newCourierName}
                    onChange={(e) => setNewCourierName(e.target.value)}
                    placeholder="اسم مندوب جديد"
                    className="flex-1 border border-tavila-border rounded-lg px-2 py-1.5 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const name = newCourierName.trim();
                      if (!name) return;
                      updateGeo({
                        ...geo,
                        companies: scopedGeo.companies.map((item) =>
                          item.id === company.id
                            ? {
                                ...item,
                                couriers: [
                                  ...item.couriers,
                                  {
                                    id: newId("cur"),
                                    name,
                                    phone: "",
                                    districtId: item.districtIds[0] || "",
                                    active: true,
                                  },
                                ],
                              }
                            : item
                        ),
                      });
                      setNewCourierName("");
                    }}
                    className="text-xs font-bold px-3 py-1.5 rounded-lg text-white"
                    style={{ background: "var(--green)" }}
                  >
                    إضافة مندوب
                  </button>
                </div>
              </div>
            ))}

            <div className="flex gap-2">
              <input
                value={newCompanyName}
                onChange={(e) => setNewCompanyName(e.target.value)}
                placeholder="اسم شركة توصيل جديدة"
                className="flex-1 border border-tavila-border rounded-lg px-2 py-1.5 text-xs"
              />
              <button
                type="button"
                onClick={() => {
                  const name = newCompanyName.trim();
                  if (!name) return;
                  updateGeo({
                    ...geo,
                    companies: [
                      ...scopedGeo.companies,
                      {
                        id: newId("comp"),
                        name,
                        phone: "",
                        districtIds: [],
                        active: true,
                        couriers: [],
                      },
                    ],
                  });
                  setNewCompanyName("");
                }}
                className="text-xs font-bold px-3 py-1.5 rounded-lg text-white"
                style={{ background: "var(--green)" }}
              >
                إضافة شركة
              </button>
            </div>
          </section>
        )}

        {activeTab === "finance" && roleCfg.canViewFinance && (
          <section className="bg-white border border-tavila-border rounded-2xl p-4 sm:p-5 space-y-3">
            <h2 className="font-extrabold text-base sm:text-lg">الأرباح والخسائر وكشف الحساب</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
              <div className="border border-tavila-border rounded-xl p-4 bg-tavila-bg">
                <div className="text-xs text-tavila-muted">إجمالي الطلبات المكتملة</div>
                <div className="text-xl font-extrabold mt-1">{kpis.totalSales} ج</div>
              </div>
              <div className="border border-tavila-border rounded-xl p-4 bg-tavila-bg">
                <div className="text-xs text-tavila-muted">عدد المرتجعات</div>
                <div className="text-xl font-extrabold mt-1">{kpis.returnsCount} طلب</div>
              </div>
              <div className="border border-tavila-green-soft rounded-xl p-4 bg-tavila-green-soft">
                <div className="text-xs text-tavila-green">صافي الأرباح التقديرية</div>
                <div className="text-xl font-extrabold mt-1 text-tavila-green">
                  {kpis.estimatedProfit} ج
                </div>
              </div>
            </div>

            <div
              style={{
                border: "1px solid var(--border)",
                borderRadius: 14,
                background: "#fff",
                padding: 12,
                display: "grid",
                gap: 8,
              }}
            >
              <div style={{ fontSize: 13.5, fontWeight: 900, color: "var(--green)" }}>
                عمولة المنصة على الطلبات
              </div>
              <p style={{ margin: 0, fontSize: 11.5, color: "#777", lineHeight: 1.7 }}>
                النسبة الحالية: {platformCommissionRate}% — تُحسب على قيمة المنتجات
                في كل طلب، وتظهر في الفاتورة فقط لو كانت أكبر من صفر. القيمة 0%
                تعني شراء بدون عمولة والتحصيل عبر اشتراك التاجر.
              </p>
              <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                <input
                  type="number"
                  min={0}
                  max={100}
                  step={0.5}
                  value={commissionDraft}
                  onChange={(e) => setCommissionDraft(e.target.value)}
                  style={{
                    width: 110,
                    padding: "7px 9px",
                    border: "1px solid var(--border)",
                    borderRadius: 9,
                    fontSize: 12.5,
                  }}
                />
                <span style={{ fontSize: 12, color: "#777" }}>%</span>
                <button
                  type="button"
                  onClick={() => {
                    const next = normalizeCommissionRate(commissionDraft);
                    setPlatformCommissionRate(next);
                    setCommissionDraft(String(next));
                    pushLog(`تعديل عمولة المنصة إلى ${next}%`);
                  }}
                  style={{
                    padding: "7px 14px",
                    borderRadius: 9,
                    border: "1px solid var(--green)",
                    background: "var(--green)",
                    color: "#fff",
                    fontSize: 12,
                    fontWeight: 800,
                    cursor: "pointer",
                  }}
                >
                  حفظ النسبة
                </button>
              </div>
            </div>
          </section>
        )}

        {/* 6. أكواد التفعيل وطلبات واتساب والاشتراكات */}
        {activeTab === "areas" && (
          <section className="space-y-4">
            <div className="bg-white border border-tavila-border rounded-2xl p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-extrabold text-base sm:text-lg">
                  مناطق التوصيل ورسومها
                </h2>
                <button
                  type="button"
                  onClick={addDeliveryArea}
                  className="px-3 py-2 rounded-xl bg-tavila-green text-white text-xs font-extrabold whitespace-nowrap shrink-0"
                >
                  + إضافة منطقة
                </button>
              </div>
              <p className="text-xs text-tavila-text leading-relaxed">
                رسوم التوصيل هي اللي بتتكتب هنا وبس، بالرقم اللي تحبه. مفيش رقم
                افتراضي ومفيش حد أدنى أو أقصى من الكود. المنطقة اللي من غير رسوم
                مش بتظهر كاختيار في صفحة الطلب لحد ما تحددلها رسوم، والعميل
                بيشوف سطر واضح إن الرسوم لسه متحددتش. العميل بيختار منطقته في
                صفحة الطلب، والرسوم بتتسجل مع الطلب وقتها، فتغيير الرسوم بعد
                كده مش بيغيّر طلب قديم.
              </p>
              {deliveryAreas.length === 0 ? (
                <p className="text-xs font-bold text-tavila-orange-dark">
                  مفيش مناطق لسه. لحد ما تضيف منطقة، صفحة الطلب بتقول للعميل إن
                  الرسوم هتتأكد من الفريق ومش بتحسب رقم من عندها.
                </p>
              ) : (
                <div className="space-y-2">
                  {deliveryAreas.map((area) => (
                    <div
                      key={area.id}
                      className="flex flex-wrap items-center gap-2 border border-tavila-border rounded-xl p-2"
                    >
                      <input
                        value={area.name}
                        onChange={(e) =>
                          updateDeliveryArea(area.id, { name: e.target.value })
                        }
                        className="flex-1 min-w-[140px] px-3 py-2 rounded-lg border border-tavila-border text-xs font-bold"
                        placeholder="اسم المنطقة"
                      />
                      <input
                        type="number"
                        min={0}
                        step={0.5}
                        value={area.fee ?? ""}
                        onChange={(e) =>
                          updateDeliveryArea(area.id, {
                            fee: parseAreaFee(e.target.value)
                          })
                        }
                        placeholder="الرسوم"
                        className="w-24 px-3 py-2 rounded-lg border border-tavila-border text-xs font-bold"
                      />
                      <span className="text-[11px] font-bold text-tavila-text">
                        جنيه
                      </span>
                      {area.fee === null && (
                        <span className="px-2 py-1 rounded-full bg-tavila-orange-light text-tavila-orange-dark text-[10px] font-extrabold">
                          بحاجة لرسوم
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => removeDeliveryArea(area.id)}
                        className="px-3 py-2 rounded-lg border border-red-300 text-red-700 text-[11px] font-extrabold"
                      >
                        حذف
                      </button>
                    </div>
                  ))}
                </div>
              )}
              {areaFeedback && (
                <p className="text-[11px] font-bold text-tavila-green">
                  {areaFeedback}
                </p>
              )}
            </div>
          </section>
        )}

        {activeTab === "shop" && (
          <ShopAdminPanel
            categories={shopCategories}
            merchants={shopMerchants}
          />
        )}

        {activeTab === "codes" && (
          <section className="space-y-4">
            <div className="bg-tavila-orange-light border border-tavila-border rounded-2xl p-3 sm:p-4 space-y-1">
              <div className="text-xs sm:text-sm font-extrabold text-tavila-orange-dark">
                بيانات تجريبية (ديمو)
              </div>
              <p className="text-xs text-tavila-text leading-relaxed">
                الأكواد والطلبات والاشتراكات هنا محفوظة على المتصفح ده بس ومفيش
                سيرفر وراها لسه. الكود اللي بيتولد هنا هو نفسه اللي فورم التسجيل
                في الموقع بيقبله، وبيتعلّم «مستخدم» أول ما حد يستخدمه.
              </p>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
              <div className="bg-white border border-tavila-border border-r-4 border-r-tavila-green rounded-2xl p-3.5">
                <div className="text-xs font-semibold text-tavila-muted">
                  أكواد صالحة
                </div>
                <div className="text-2xl font-extrabold mt-1">{activeCodesCount}</div>
              </div>
              <div className="bg-white border border-tavila-border border-r-4 border-r-tavila-orange rounded-2xl p-3.5">
                <div className="text-xs font-semibold text-tavila-muted">
                  طلبات واتساب قيد المراجعة
                </div>
                <div className="text-2xl font-extrabold mt-1">
                  {pendingApplications.length}
                </div>
              </div>
              <div className="bg-white border border-tavila-border border-r-4 border-r-tavila-orange-dark rounded-2xl p-3.5 col-span-2 lg:col-span-1">
                <div className="text-xs font-semibold text-tavila-muted">
                  اشتراكات محتاجة تجديد
                </div>
                <div className="text-2xl font-extrabold mt-1">{renewalWatch.length}</div>
              </div>
            </div>

            {/* إعدادات واتساب */}
            <div className="bg-white border border-tavila-border rounded-2xl p-4 space-y-3">
              <h2 className="font-extrabold text-sm sm:text-base">
                رقم واتساب طلبات الانضمام
              </h2>
              <p className="text-xs text-tavila-muted leading-relaxed">
                الزر «قدّم على واتساب» في فورم التسجيل بيفتح واتساب على الرقم ده
                برسالة فيها بيانات المتقدم وكود مرجعي. من غير الرقم، الزر هيقول
                إن الرقم لسه متسجلش ومش هيفتح حاجة.
              </p>
              <div className="flex flex-wrap gap-2 items-center">
                <input
                  type="tel"
                  inputMode="tel"
                  value={whatsappDraft}
                  onChange={(e) => setWhatsappDraft(e.target.value)}
                  placeholder="مثال: 01xxxxxxxxx"
                  className="flex-1 min-w-[190px] px-3 py-2.5 rounded-xl border border-tavila-border bg-tavila-bg text-sm"
                  dir="ltr"
                />
                <button
                  type="button"
                  onClick={handleSaveWhatsApp}
                  className="px-4 py-2.5 rounded-xl bg-tavila-green text-white text-xs font-extrabold whitespace-nowrap"
                >
                  حفظ الرقم
                </button>
              </div>
              <div className="flex flex-wrap gap-3 items-center text-xs">
                <label className="flex items-center gap-2 font-bold text-tavila-text">
                  صلاحية الكود الافتراضية
                  <input
                    type="number"
                    min={1}
                    max={365}
                    value={codeValidity}
                    onChange={(e) => setCodeValidity(e.target.value)}
                    className="w-20 px-2 py-1.5 rounded-lg border border-tavila-border text-center"
                  />
                  يوم
                </label>
                <span className="text-tavila-muted">
                  تنبيه التجديد قبل {partnerSettings.renewalLeadDays} يوم
                </span>
              </div>
              {!partnerSettings.applicationsWhatsApp && (
                <div className="text-xs font-bold bg-tavila-bg border border-tavila-border rounded-xl px-3 py-2 text-tavila-orange-dark">
                  الرقم لسه مش متسجل — أزرار واتساب هتشتغل أول ما تحفظه.
                </div>
              )}
            </div>

            {/* توليد كود */}
            <div className="bg-white border-2 border-tavila-green rounded-2xl p-4 space-y-3">
              <h2 className="font-extrabold text-sm sm:text-base">
                توليد كود تفعيل بضغطة
              </h2>
              <div className="flex flex-wrap gap-2">
                {PARTNER_KINDS.map((kind) => (
                  <button
                    key={kind}
                    type="button"
                    onClick={() => setCodeKind(kind)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap border ${
                      codeKind === kind
                        ? "bg-tavila-green text-white border-tavila-green"
                        : "bg-tavila-bg text-tavila-text border-tavila-border"
                    }`}
                  >
                    {PARTNER_KIND_LABELS[kind]}
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={codeLabel}
                onChange={(e) => setCodeLabel(e.target.value)}
                placeholder="لمين الكود؟ (اسم التاجر أو المندوب)"
                className="w-full px-3 py-2.5 rounded-xl border border-tavila-border bg-tavila-bg text-sm"
              />
              <button
                type="button"
                onClick={handleGenerateCode}
                className="w-full min-h-[50px] rounded-xl bg-tavila-orange hover:bg-tavila-orange-dark text-white text-sm font-extrabold shadow-tavila"
              >
                توليد كود {PARTNER_KIND_LABELS[codeKind]} الآن
              </button>

              {lastGenerated && (
                <div className="border border-tavila-green-soft bg-tavila-green-soft/50 rounded-xl p-3 space-y-2">
                  <div className="text-xs font-bold text-tavila-green">
                    الكود الجديد ({PARTNER_KIND_LABELS[lastGenerated.kind]})
                  </div>
                  <div
                    className="text-xl sm:text-2xl font-extrabold text-tavila-green tracking-wider"
                    dir="ltr"
                    style={{ textAlign: "center" }}
                  >
                    {lastGenerated.code}
                  </div>
                  <div className="text-xs text-tavila-text text-center">
                    صالح لحد {formatDateShort(lastGenerated.expiresAt)} —
                    للاستخدام مرة واحدة
                  </div>
                  <div className="flex flex-wrap gap-2 justify-center">
                    <button
                      type="button"
                      onClick={() => handleCopyCode(lastGenerated.code)}
                      className="px-3 py-1.5 rounded-lg bg-white border border-tavila-green text-tavila-green text-xs font-extrabold"
                    >
                      نسخ الكود
                    </button>
                    {buildWhatsAppLink(
                      partnerSettings.applicationsWhatsApp,
                      `كود تفعيل تافيلا TAVILA: ${lastGenerated.code}\nصالح لحد ${formatDateShort(lastGenerated.expiresAt)}\nبيتستخدم مرة واحدة في نموذج التسجيل على الموقع.`
                    ) && (
                      <a
                        href={
                          buildWhatsAppLink(
                            partnerSettings.applicationsWhatsApp,
                            `كود تفعيل تافيلا TAVILA: ${lastGenerated.code}\nصالح لحد ${formatDateShort(lastGenerated.expiresAt)}\nبيتستخدم مرة واحدة في نموذج التسجيل على الموقع.`
                          ) as string
                        }
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 rounded-lg bg-tavila-green text-white text-xs font-extrabold"
                      >
                        إرسال على واتساب
                      </a>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* قائمة الأكواد */}
            <div className="bg-white border border-tavila-border rounded-2xl p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-extrabold text-sm sm:text-base">
                  الأكواد ({visibleCodes.length})
                </h2>
                <button
                  type="button"
                  onClick={handleExportCodes}
                  className="px-3 py-2 rounded-xl border border-tavila-green text-tavila-green text-xs font-extrabold whitespace-nowrap"
                >
                  تصدير الأكواد CSV
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setCodeKindFilter("all")}
                  className={`px-2.5 py-1 rounded-full text-xs font-bold border ${
                    codeKindFilter === "all"
                      ? "bg-tavila-green text-white border-tavila-green"
                      : "bg-tavila-bg text-tavila-text border-tavila-border"
                  }`}
                >
                  الكل
                </button>
                {PARTNER_KINDS.map((kind) => (
                  <button
                    key={kind}
                    type="button"
                    onClick={() => setCodeKindFilter(kind)}
                    className={`px-2.5 py-1 rounded-full text-xs font-bold border ${
                      codeKindFilter === kind
                        ? "bg-tavila-green text-white border-tavila-green"
                        : "bg-tavila-bg text-tavila-text border-tavila-border"
                    }`}
                  >
                    {PARTNER_KIND_LABELS[kind]}
                  </button>
                ))}
              </div>

              {visibleCodes.length === 0 ? (
                <p className="text-xs text-tavila-muted">
                  مفيش أكواد بالنوع ده لسه. ولّد كود من فوق.
                </p>
              ) : (
                <div className="space-y-2">
                  {visibleCodes.map((record) => {
                    const status = codeStatus(record);
                    return (
                      <div
                        key={record.id}
                        className="border border-tavila-border rounded-xl p-3 space-y-1.5 bg-tavila-bg"
                      >
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <span
                            className="text-sm font-extrabold text-tavila-green"
                            dir="ltr"
                          >
                            {record.code}
                          </span>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-xs font-extrabold border whitespace-nowrap ${
                              status === "active"
                                ? "bg-tavila-green-soft text-tavila-green border-tavila-green-soft"
                                : status === "used"
                                  ? "bg-tavila-bg text-tavila-muted border-tavila-border"
                                  : "bg-tavila-orange-light text-tavila-orange-dark border-tavila-orange-light"
                            }`}
                          >
                            {CODE_STATUS_LABELS[status]}
                          </span>
                        </div>
                        <div className="text-xs text-tavila-text">
                          {PARTNER_KIND_LABELS[record.kind]} — {record.label}
                        </div>
                        <div className="text-xs text-tavila-muted">
                          ينتهي {formatDateShort(record.expiresAt)}
                          {record.usedBy
                            ? ` • استخدمه ${record.usedBy} في ${formatDateShort(record.usedAt || "")}`
                            : ""}
                          {record.isDemo ? " • ديمو" : ""}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* طلبات واتساب */}
            <div className="bg-white border border-tavila-border rounded-2xl p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-extrabold text-sm sm:text-base">
                  طلبات انضمام واتساب ({pendingApplications.length} قيد المراجعة)
                </h2>
                <button
                  type="button"
                  onClick={handleExportApplications}
                  className="px-3 py-2 rounded-xl border border-tavila-green text-tavila-green text-xs font-extrabold whitespace-nowrap"
                >
                  تصدير الطلبات CSV
                </button>
              </div>

              {pendingApplications.length === 0 ? (
                <p className="text-xs text-tavila-muted">
                  مفيش طلبات جديدة. الطلبات بتوصل من زر «قدّم على واتساب» في فورم
                  التسجيل.
                </p>
              ) : (
                pendingApplications.map((application) => (
                  <div
                    key={application.id}
                    className="border border-tavila-border rounded-xl p-3 space-y-2 bg-tavila-bg"
                  >
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="text-xs font-extrabold text-tavila-green" dir="ltr">
                        {application.reference}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-extrabold border ${statusChip(application.status)}`}
                      >
                        {statusLabel(application.status)}
                      </span>
                    </div>
                    <div className="text-sm font-extrabold">
                      {application.name} — {PARTNER_KIND_LABELS[application.kind]}
                    </div>
                    <div className="text-xs text-tavila-text">
                      {application.storeName} • {application.address}
                    </div>
                    <div className="text-xs text-tavila-muted" dir="ltr">
                      {application.phone}
                    </div>
                    {application.notes && (
                      <div className="text-xs text-tavila-text">
                        ملاحظات: {application.notes}
                      </div>
                    )}
                    <div className="flex flex-wrap gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => handleDecide(application.id, "approved")}
                        className="px-3 py-2 rounded-xl bg-tavila-green text-white text-xs font-extrabold"
                      >
                        موافقة وتوليد كود
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDecide(application.id, "rejected")}
                        className="px-3 py-2 rounded-xl border border-tavila-border bg-white text-tavila-text text-xs font-extrabold"
                      >
                        رفض
                      </button>
                    </div>
                  </div>
                ))
              )}

              {lastApproval && lastApproval.application.status === "approved" && (
                <div className="border border-tavila-green bg-tavila-green-soft rounded-xl p-3 space-y-2">
                  <div className="text-xs font-extrabold text-tavila-green">
                    اتقبل طلب {lastApproval.application.reference}: الكود والحساب
                    ورابط الدخول جاهزين
                  </div>
                  <div
                    className="text-lg font-extrabold text-tavila-green tracking-wider"
                    dir="ltr"
                    style={{ textAlign: "center" }}
                  >
                    {lastApproval.code.code}
                  </div>
                  <div className="text-xs text-tavila-text text-center">
                    صالح لحد {formatDateShort(lastApproval.code.expiresAt)} —
                    للاستخدام مرة واحدة
                  </div>

                  {lastApproval.account && (
                    <div className="bg-white border border-tavila-green-soft rounded-xl p-2.5 space-y-1.5">
                      <div className="text-xs font-extrabold text-tavila-green">
                        حساب الشريك
                      </div>
                      <div className="text-xs text-tavila-text">
                        اسم المستخدم:{" "}
                        <strong dir="ltr">{lastApproval.account.username}</strong>
                        {" • "}
                        {PARTNER_ACCOUNT_STATUS_LABELS[lastApproval.account.status]}
                      </div>
                      <div className="text-xs text-tavila-muted">
                        مفيش كلمة مرور في الرسالة. الشريك بيفتح الرابط ويحط كلمة
                        المرور بنفسه، والرابط بيتقفل بعد أول استخدام.
                      </div>
                      <div
                        className="text-[11px] text-tavila-green break-all"
                        dir="ltr"
                      >
                        {loginLinkFor(lastApproval.account.loginToken)}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            handleCopyCode(
                              loginLinkFor(lastApproval.account?.loginToken || "")
                            )
                          }
                          className="px-3 py-1.5 rounded-lg border border-tavila-green text-tavila-green text-xs font-extrabold"
                        >
                          نسخ رابط الدخول
                        </button>
                        <a
                          href={loginLinkFor(lastApproval.account.loginToken)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1.5 rounded-lg border border-tavila-border bg-tavila-bg text-tavila-text text-xs font-extrabold"
                        >
                          فتح صفحة تعيين كلمة المرور
                        </a>
                      </div>
                    </div>
                  )}

                  {approvalLinkFor(
                    lastApproval.application,
                    lastApproval.code,
                    lastApproval.account
                  ) ? (
                    <a
                      href={
                        approvalLinkFor(
                          lastApproval.application,
                          lastApproval.code,
                          lastApproval.account
                        ) as string
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block text-center px-3 py-2.5 rounded-xl bg-tavila-green text-white text-xs font-extrabold"
                    >
                      إرسال الكود ورابط الدخول على واتساب
                    </a>
                  ) : (
                    <div className="text-xs font-bold text-tavila-orange-dark">
                      مفيش رقم واتساب للمتقدم — احفظ رقم الواتساب فوق.
                    </div>
                  )}

                  <div className="text-[11px] leading-relaxed text-tavila-orange-dark bg-tavila-orange-light border border-tavila-border rounded-lg px-2.5 py-2">
                    الإرسال التلقائي محتاج رقم واتساب تافيلا الرسمي على WhatsApp
                    Business API. لحد ما الرقم ده يبقى شغال، الإرسال بيتم يدويًا
                    من الرابط الجاهز فوق، والرسالة جاهزة بالكود وصلاحيته والرابط.
                  </div>
                </div>
              )}
            </div>

            {/* الاشتراكات */}
            <div className="bg-white border border-tavila-border rounded-2xl p-4 space-y-3">
              <h2 className="font-extrabold text-sm sm:text-base">
                الاشتراكات وحالة التجديد
              </h2>
              {decidedApplications.length === 0 ? (
                <p className="text-xs text-tavila-muted">
                  مفيش اشتراكات لسه. أول ما توافق على طلب، الاشتراك بيتسجل هنا.
                </p>
              ) : (
                decidedApplications.map((application) => {
                  const health = subscriptionHealth(
                    application.subscription,
                    partnerSettings.renewalLeadDays
                  );
                  const renewLink = renewalLink(application);
                  return (
                    <div
                      key={application.id}
                      className="border border-tavila-border rounded-xl p-3 space-y-1.5 bg-tavila-bg"
                    >
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className="text-sm font-extrabold">
                          {application.name} — {PARTNER_KIND_LABELS[application.kind]}
                        </span>
                        {health && (
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-xs font-extrabold border ${
                              health === "active"
                                ? "bg-tavila-green-soft text-tavila-green border-tavila-green-soft"
                                : health === "due_soon"
                                  ? "bg-tavila-orange-light text-tavila-orange-dark border-tavila-orange-light"
                                  : "bg-tavila-bg text-tavila-muted border-tavila-border"
                            }`}
                          >
                            {SUBSCRIPTION_HEALTH_LABELS[health]}
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-tavila-muted">
                        {application.subscription
                          ? `${SUBSCRIPTION_PLAN_LABELS[application.subscription.plan as SubscriptionPlan]} • يتجدد ${formatDateShort(application.subscription.renewsAt)} (${daysBetween(application.subscription.renewsAt)} يوم)`
                          : "مفيش اشتراك مسجل"}
                      </div>
                      <div className="text-xs text-tavila-muted">
                        الحالة: {statusLabel(application.status)} • الكود:{" "}
                        {application.activationCode || "-"}
                      </div>
                      {(() => {
                        const account =
                          accountsByApplication.get(application.id) ||
                          findAccountByApplication(application.id);
                        if (!account) return null;
                        return (
                          <div className="text-xs text-tavila-text">
                            حساب الشريك:{" "}
                            <strong dir="ltr">{account.username}</strong>
                            {" — "}
                            {PARTNER_ACCOUNT_STATUS_LABELS[account.status]}
                            {account.status === "invited" ? (
                              <span className="text-tavila-orange-dark">
                                {" "}
                                (رابط الدخول لسه ما اتفتحش)
                              </span>
                            ) : null}
                          </div>
                        );
                      })()}
                      {renewLink && (
                        <a
                          href={renewLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-block mt-1 px-3 py-1.5 rounded-lg bg-white border border-tavila-green text-tavila-green text-xs font-extrabold"
                        >
                          تجهيز تذكير التجديد على واتساب
                        </a>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </section>
        )}

        {/* 5. الشركاء والصلاحيات وسجل الرقابة */}
        {activeTab === "admin" && (
          <section className="space-y-4">
            <div className="bg-white border border-tavila-border rounded-2xl p-4 sm:p-5 space-y-3">
              <h2 className="font-extrabold text-base sm:text-lg">إدارة التجار والمناديب</h2>
              {/* على الموبايل الجدول بيتحوّل لكروت مكدّسة، من غير سحب أفقي */}
              <div className="space-y-2 sm:hidden">
                {partners.map((p) => (
                  <div
                    key={p.id}
                    className="border border-tavila-border rounded-xl p-3 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-sm">{p.name}</span>
                      <span
                        className={`px-2.5 py-1 rounded-full text-[11px] font-bold whitespace-nowrap ${
                          p.active
                            ? "bg-tavila-green-soft text-tavila-green"
                            : "bg-tavila-orange-light text-tavila-orange-dark"
                        }`}
                      >
                        {p.active ? "نشط" : "موقوف"}
                      </span>
                    </div>
                    <div className="text-xs text-tavila-muted">
                      {p.kind} · {p.zone}
                    </div>
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-bold">{p.commissionOrFee}</span>
                      <button
                        type="button"
                        onClick={() => togglePartnerActive(p.id)}
                        className="px-3 py-1 rounded-lg border border-tavila-border bg-white hover:bg-tavila-bg text-xs font-bold whitespace-nowrap"
                      >
                        {p.active ? "إيقاف" : "تفعيل"}
                      </button>
                    </div>
                    {p.kind === "تاجر" && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            setCoveragePartnerId(coveragePartnerId === p.id ? null : p.id)
                          }
                          className="w-full text-right px-3 py-1.5 rounded-lg border border-tavila-border bg-white text-[11px] font-bold"
                        >
                          التغطية: {coverageLabel(readCoverageMap(), p.id)}
                        </button>
                        {coveragePartnerId === p.id && (
                          <CoverageEditor merchantId={p.id} merchantName={p.name} />
                        )}
                      </>
                    )}
                  </div>
                ))}
              </div>

              <div className="overflow-x-auto hidden sm:block">
                <table className="w-full text-xs sm:text-sm text-right border-collapse min-w-[580px]">
                  <thead>
                    <tr className="bg-tavila-bg text-tavila-muted border-b border-tavila-border">
                      <th className="p-3">الاسم</th>
                      <th className="p-3">النوع</th>
                      <th className="p-3">المنطقة</th>
                      <th className="p-3">الاشتراك / التوصيل</th>
                      <th className="p-3">الحالة</th>
                      <th className="p-3">إجراء</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visiblePartners.map((p) => (
                      <Fragment key={p.id}>
                      <tr className="border-b border-tavila-bg">
                        <td className="p-3 font-bold">{p.name}</td>
                        <td className="p-3">{p.kind}</td>
                        <td className="p-3">{p.zone}</td>
                        <td className="p-3">{p.commissionOrFee}</td>
                        <td className="p-3">
                          {p.kind === "تاجر" ? (
                            <button
                              type="button"
                              onClick={() =>
                                setCoveragePartnerId(coveragePartnerId === p.id ? null : p.id)
                              }
                              className="px-2.5 py-1 rounded-lg border border-tavila-border bg-white hover:bg-tavila-bg text-[11px] font-bold whitespace-nowrap"
                            >
                              {coverageLabel(readCoverageMap(), p.id)}
                            </button>
                          ) : (
                            <span className="text-tavila-muted text-[11px]">—</span>
                          )}
                        </td>
                        <td className="p-3">
                          <span
                            className={`px-2.5 py-1 rounded-full text-xs font-bold whitespace-nowrap ${
                              p.active
                                ? "bg-tavila-green-soft text-tavila-green"
                                : "bg-tavila-orange-light text-tavila-orange-dark"
                            }`}
                          >
                            {p.active ? "نشط" : "موقوف"}
                          </span>
                        </td>
                        <td className="p-3">
                          <button
                            type="button"
                            onClick={() => togglePartnerActive(p.id)}
                            className="px-3 py-1 rounded-lg border border-tavila-border bg-white hover:bg-tavila-bg text-xs font-bold whitespace-nowrap"
                          >
                            {p.active ? "إيقاف" : "تفعيل"}
                          </button>
                        </td>
                      </tr>
                      {p.kind === "تاجر" && coveragePartnerId === p.id && (
                        <tr>
                          <td colSpan={7} className="p-3">
                            <CoverageEditor merchantId={p.id} merchantName={p.name} />
                          </td>
                        </tr>
                      )}
                      </Fragment>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {currentRole === "GM" && <StaffAccessCard />}

            <div className="bg-white border border-tavila-border rounded-2xl p-4 sm:p-5 space-y-2">
              <h3 className="font-extrabold text-sm sm:text-base">سجل الرقابة والتعديلات الأخيرة</h3>
              <div className="space-y-1.5 max-h-56 overflow-y-auto">
                {auditLogs.map((log) => (
                  <div
                    key={log.id}
                    className="text-xs border-b border-tavila-bg pb-1.5 flex items-center justify-between gap-2"
                  >
                    <span>
                      <strong>{log.actor}</strong> ({ROLE_PERMISSIONS[log.role].label}):{" "}
                      {log.action}
                    </span>
                    <span className="text-tavila-muted whitespace-nowrap">{log.time}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
