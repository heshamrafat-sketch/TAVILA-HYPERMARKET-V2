// دليل خدمات ومحلات بورسعيد: الأقسام والعناصر الحقيقية اللي جهزها وكيل الدليل.
// الملف هنا بيانات بس: الشكل من sectionStore، والعرض والبوابات من الصفحات.
import sectionsFile from "./directory/portsaid-sections.json";
import listingsFile from "./directory/portsaid-listings.json";
import type { CityListing, NodeAttrs, SectionNode, SectionNodeRole } from "./sectionStore";

type RawSection = {
  slug: string;
  title: string;
  tagline: string;
  mono: string;
  label: string;
  family: string;
  order: number;
  roles: string[];
  existing: boolean;
  realPlaces: number;
  keepsDemo: boolean;
};

type RawListing = {
  id: string;
  nodeSlug: string;
  nodeId: string;
  districtId: string;
  title: string;
  order: number;
  active: boolean;
  attrs: Record<string, string | number | boolean | null>;
  demo: boolean;
};

// اسم العائلة بالعربي -> جزء من المسار، عشان /city/<family> يبقى مقروء.
const FAMILY_SLUGS: Record<string, string> = {
  "أكل وشرب": "food",
  "صحة": "health",
  "سوق وبيت": "market",
  "مغسلة وتنظيف": "home-services",
  "رياضة وترفيه": "sport",
  "تعليم وأطفال": "education",
  "تقنية وإصلاح": "tech",
  "عربيات ومواصلات": "cars",
  "حيوانات": "animals",
  "فلوس وشحن": "money",
  "لبس وموضة": "fashion",
  "تجميل وعناية": "beauty",
  "أفراح ومناسبات": "events",
  "مهن ومكاتب": "trades",
};

// المدن بالاسم العربي -> معرّف المدينة في geo.ts
const CITY_IDS: Record<string, string> = {
  "بورسعيد": "portsaid",
  "بورفؤاد": "portfouad",
};

// عائلة الخدمات المنزلية: قسم «خدمات المنزل والمهن» القديم بيتحط تحتها بدل ما
// يفضل تايه بره العائلات.
export const SERVICES_FAMILY_ID = "fam-home-services";

export const DIRECTORY_SECTIONS = sectionsFile.sections as RawSection[];
const RAW_LISTINGS = listingsFile.listings as unknown as RawListing[];

export type DirectoryFamily = { id: string; slug: string; title: string; order: number };

export const directoryFamilies = (): DirectoryFamily[] => {
  const seen = new Map<string, DirectoryFamily>();
  DIRECTORY_SECTIONS.forEach((section) => {
    if (seen.has(section.family)) return;
    const slug = FAMILY_SLUGS[section.family] ?? `family-${seen.size + 1}`;
    seen.set(section.family, {
      id: `fam-${slug}`,
      slug,
      title: section.family,
      order: seen.size + 1,
    });
  });
  return [...seen.values()];
};

const familyOf = (section: RawSection): DirectoryFamily =>
  directoryFamilies().find((family) => family.title === section.family) as DirectoryFamily;

export const directorySectionNodes = (now: string): SectionNode[] =>
  DIRECTORY_SECTIONS.map((section) => {
    const family = familyOf(section);
    const attrs: NodeAttrs = {
      tagline: section.tagline,
      monogram: section.mono,
      placeLabel: section.label,
      family: section.family,
    };
    return {
      id: `sec-${section.slug}`,
      parentId: family.id,
      kind: "section",
      slug: section.slug,
      title: section.title,
      order: section.order,
      roles: section.roles as SectionNodeRole[],
      active: true,
      attrs,
      createdAt: now,
      updatedAt: now,
    };
  });

export const directoryFamilyNodes = (now: string): SectionNode[] =>
  directoryFamilies().map((family) => ({
    id: family.id,
    parentId: null,
    kind: "subdivision",
    slug: family.slug,
    title: family.title,
    order: family.order,
    roles: ["city_page"],
    active: true,
    attrs: { family: true, placeLabel: "قسم" },
    createdAt: now,
    updatedAt: now,
  }));

// سطور الدليل: المدينة بتتحول لمعرّف، والحي اللي مش معروف بيفضل فاضي.
export const directoryListings = (): CityListing[] =>
  RAW_LISTINGS.map((row) => {
    const cityName = typeof row.attrs.city === "string" ? row.attrs.city : "";
    return {
      id: row.id,
      nodeId: row.nodeId,
      districtId: row.districtId,
      title: row.title,
      order: row.order,
      active: row.active,
      attrs: {
        ...row.attrs,
        cityId: CITY_IDS[cityName] ?? "",
      },
    };
  });

// أي قسم فيه مكان حقيقي واحد بيشيل سطور العرض التجريبية، إلا الأقسام اللي
// الدليل قال إنها تفضل وفيها عرض تجريبي معلَّم.
export const sectionsWithRealPlaces = (): Set<string> =>
  new Set(
    DIRECTORY_SECTIONS.filter((section) => section.realPlaces >= 1 && !section.keepsDemo).map(
      (section) => `sec-${section.slug}`
    )
  );
