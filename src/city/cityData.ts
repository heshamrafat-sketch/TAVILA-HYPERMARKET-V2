// طبقة رقيقة فوق شجرة الأقسام: بتحوّل عُقد SectionNode وسطور CityListing
// لشكل الشاشات بس. مفيش أي بيانات مثبّتة هنا، ومفيش أنواع بذرة تانية.
// المصدر الوحيد هو sectionStore (اللي بيطبّق واجهة المخزن المتفق عليها مع وكيل الكتالوج).
import type { DoorRole } from "../access/roles";
import { SERVICES_FAMILY_ID } from "./directory";
import {
  readCityListings,
  readSectionTree,
  type CityListing,
  type NodeAttrs,
  type SectionNode,
} from "./sectionStore";

export type CityPlaceView = {
  id: string;
  nodeId: string;
  name: string;
  districtId: string;
  // المدينة بتتحدد من المنطقة، ولو العنصر بيغطي المدينة كلها بتتقرأ من هنا.
  cityId: string;
  hours: string;
  openNow: boolean;
  delivers: boolean;
  phone: string;
  // بيانات المحل الحقيقية جاية من خرائط جوجل، والسطور اللي مش موجودة بتتشال
  // من الكارت بدل ما تطلع فاضية أو مزيّفة.
  rating: string;
  reviews: string;
  // تقييم صفر أو فاضي مش بيتعرض: نجمة بـ ٠٫٠ مش معلومة.
  rated: boolean;
  mapsUrl: string;
  demo: boolean;
  note?: string;
};

export type CitySectionView = {
  nodeId: string;
  slug: string;
  title: string;
  tagline: string;
  // سطر واحد لبطاقة القسم في الشبكة؛ فاضي = من غير وصف خالص بدل ما يتقص.
  short: string;
  monogram: string;
  placeLabel: string;
  roles: DoorRole[];
};

export type TradeProviderView = {
  id: string;
  name: string;
  districtId: string;
  rating: string;
  jobs: string;
};

export type HomeTradeView = {
  nodeId: string;
  slug: string;
  title: string;
  hint: string;
  priceFrom: string;
  project: boolean;
  providers: TradeProviderView[];
};

// أرقام الواجهة العربية كلها هندية (١٢٣)، والفاصلة العشرية ٫ والآلاف ٬.
const AR_DIGITS = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];

export const arDigits = (value: string | number): string =>
  String(value).replace(/[0-9]/g, (digit) => AR_DIGITS[Number(digit)]);

const arDecimal = (value: string): string => {
  const num = Number(value);
  if (!Number.isFinite(num)) return arDigits(value);
  return arDigits(num.toFixed(1)).replace(".", "٫");
};

const arCount = (value: string): string => {
  const num = Number(value);
  if (!Number.isFinite(num)) return arDigits(value);
  return arDigits(num.toLocaleString("en-US")).replace(/,/g, "٬");
};

// العربية: واحد «قسم واحد»، اتنين «قسمين»، ٣–١٠ «أقسام»، وأكتر «قسم».
export const sectionsLabel = (count: number): string => {
  if (count === 1) return "قسم واحد";
  if (count === 2) return "قسمين";
  if (count >= 3 && count <= 10) return `${arDigits(count)} أقسام`;
  return `${arDigits(count)} قسم`;
};

const text = (attrs: NodeAttrs, key: string, fallback = ""): string => {
  const value = attrs[key];
  return typeof value === "string" ? value : value === null || value === undefined ? fallback : String(value);
};

const flag = (attrs: NodeAttrs, key: string): boolean => attrs[key] === true;

// الأدوار بتتقرا من أدوار العقدة نفسها: أي قسم خدمات بيظهر كمان لبوابة الخدمات.
const rolesFor = (node: SectionNode): DoorRole[] => {
  const roles: DoorRole[] = ["CUSTOMER"];
  if (node.roles.includes("services") || node.roles.includes("home_trades")) {
    roles.push("SERVICE");
  }
  return roles;
};

const toSection = (node: SectionNode): CitySectionView => ({
  nodeId: node.id,
  slug: node.slug,
  title: node.title,
  tagline: text(node.attrs, "tagline"),
  short: text(node.attrs, "short"),
  monogram: text(node.attrs, "monogram", node.title.slice(0, 2)),
  placeLabel: text(node.attrs, "placeLabel", "مكان"),
  roles: rolesFor(node),
});

const toPlace = (listing: CityListing): CityPlaceView => {
  const note = text(listing.attrs, "note");
  const verified = text(listing.attrs, "verifiedFrom");
  const rawRating = text(listing.attrs, "rating");
  return {
    id: listing.id,
    nodeId: listing.nodeId,
    name: listing.title,
    districtId: listing.districtId,
    cityId: text(listing.attrs, "cityId"),
    hours: text(listing.attrs, "hours"),
    openNow: flag(listing.attrs, "openNow"),
    delivers: flag(listing.attrs, "delivers"),
    phone: text(listing.attrs, "phone"),
    rating: arDecimal(rawRating),
    reviews: arCount(text(listing.attrs, "reviews")),
    rated: Number(rawRating) > 0,
    mapsUrl: text(listing.attrs, "mapsUrl"),
    demo: !verified,
    ...(note ? { note } : {}),
  };
};

const byOrder = <T extends { order: number }>(a: T, b: T): number => a.order - b.order;

const activeNodes = (): SectionNode[] =>
  readSectionTree()
    .filter((node) => node.active)
    .sort(byOrder);

export const servicesNode = (): SectionNode | undefined =>
  activeNodes().find((node) => node.slug === "services" && node.kind === "section");

// أقسام المدينة: كل عقدة قسم مفعّلة وليها دور صفحة مدينة، ما عدا عقدة الخدمات.
export const citySections = (): CitySectionView[] =>
  activeNodes()
    .filter((node) => node.kind === "section" && node.roles.includes("city_page") && node.slug !== "services")
    .map(toSection);

export const sectionBySlug = (slug: string): CitySectionView | undefined =>
  citySections().find((section) => section.slug === slug);

// العائلات: المستوى الأول في /city. الأقسام بتتجمع تحتها، ومفيش شبكة مسطّحة.
export type CityFamilyView = {
  nodeId: string;
  slug: string;
  title: string;
  monogram: string;
  count: number;
};

const sectionNodesIn = (parentId: string): SectionNode[] => {
  const nodes = activeNodes().filter(
    (node) =>
      node.kind === "section" && node.parentId === parentId && node.roles.includes("city_page")
  );
  // قسم «خدمات المنزل والمهن» بيظهر تحت عائلة الخدمات المنزلية حتى لو لسه
  // مستقل في الشجرة، عشان مفيش قسم يفضل بره العائلات.
  if (parentId === SERVICES_FAMILY_ID) {
    const services = servicesNode();
    if (services && !nodes.some((node) => node.id === services.id)) nodes.push(services);
  }
  return nodes;
};

export const cityFamilies = (): CityFamilyView[] =>
  activeNodes()
    .filter((node) => node.kind === "subdivision" && node.attrs.family === true)
    .map((node) => ({
      nodeId: node.id,
      slug: node.slug,
      title: node.title,
      monogram: text(node.attrs, "monogram", node.title.slice(0, 2)),
      count: sectionNodesIn(node.id).length,
    }))
    .filter((family) => family.count > 0);

export const familyBySlug = (slug: string): CityFamilyView | undefined =>
  cityFamilies().find((family) => family.slug === slug);

export const sectionsInFamily = (familyId: string): CitySectionView[] =>
  sectionNodesIn(familyId).sort(byOrder).map(toSection);

export const familyOfSection = (nodeId: string): CityFamilyView | undefined => {
  const node = activeNodes().find((item) => item.id === nodeId);
  if (!node || !node.parentId) return undefined;
  return cityFamilies().find((family) => family.nodeId === node.parentId);
};

// أي عقدة قسم ليها دور صفحة مدينة، بما فيها عقدة الخدمات نفسها.
export const cityPageBySlug = (slug: string): CitySectionView | undefined =>
  activeNodes()
    .filter((node) => node.kind === "section" && node.roles.includes("city_page"))
    .map(toSection)
    .find((section) => section.slug === slug);

export const cityPlaces = (nodeId: string): CityPlaceView[] =>
  readCityListings()
    .filter((listing) => listing.nodeId === nodeId && listing.active)
    .sort(byOrder)
    .map(toPlace);

// المهن المنزلية بقت عُقد من نوع home_trade، مش نوع تاني موازي.
export const homeTrades = (parentId?: string): HomeTradeView[] => {
  const nodes = activeNodes().filter((node) => node.kind === "home_trade");
  const scoped = parentId ? nodes.filter((node) => node.parentId === parentId) : nodes;
  return scoped.map((node) => ({
    nodeId: node.id,
    slug: node.slug,
    title: node.title,
    hint: text(node.attrs, "hint"),
    priceFrom: text(node.attrs, "priceFrom"),
    project: flag(node.attrs, "project"),
    providers: readCityListings()
      .filter((listing) => listing.nodeId === node.id && listing.active)
      .sort(byOrder)
      .map((listing) => ({
        id: listing.id,
        name: listing.title,
        districtId: listing.districtId,
        rating: text(listing.attrs, "rating"),
        jobs: text(listing.attrs, "jobs"),
      })),
  }));
};

export const homeTradeBySlug = (slug: string): HomeTradeView | undefined =>
  homeTrades().find((trade) => trade.slug === slug);
