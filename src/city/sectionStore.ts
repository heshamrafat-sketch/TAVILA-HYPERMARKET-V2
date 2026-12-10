// شجرة الأقسام: نفس الشكل ونفس الواجهة اللي اتفقنا عليها مع وكيل الكتالوج.
import { SEED_SECTIONS, SEED_TRADES, type SeedSection } from "./sectionSeed";
import {
  directoryFamilyNodes,
  directoryListings,
  directorySectionNodes,
  sectionsWithRealPlaces,
} from "./directory";
// التخزين محلي دلوقتي لحد ما تُربط قاعدة البيانات؛ التوقيعات نفسها مش هتتغير.

// كل دالة قراءة أو كتابة بترجّع الشجرة كاملة، فاللوحة والصفحة بيقروا من نسخة واحدة.

export type SectionNodeKind =
  | "section"
  | "subdivision"
  | "place"
  | "home_trade"
  | "service";

export type SectionNodeRole =
  | "store"
  | "city_page"
  | "restaurants"
  | "pharmacies"
  | "services"
  | "home_trades";

export type NodeAttrs = Record<string, string | number | boolean | null>;

export type SectionNode = {
  id: string;
  parentId: string | null;
  kind: SectionNodeKind;
  slug: string;
  title: string;
  order: number;
  roles: SectionNodeRole[];
  active: boolean;
  attrs: NodeAttrs;
  createdAt: string;
  updatedAt: string;
};

export type CityListing = {
  id: string;
  nodeId: string;
  districtId: string;
  title: string;
  order: number;
  active: boolean;
  attrs: NodeAttrs;
};

type StoreShape = {
  nodes: SectionNode[];
  listings: CityListing[];
  // إصدار البذرة: بيسمح إننا نضيف أقسام جديدة مرة واحدة للمخزن اللي موجود.
  seedVersion?: number;
};

const CURRENT_SEED_VERSION = 11;

// نصوص البذرة اللي اتغيّرت بعد ما ناس كتير فتحوا المخزن: بتتصلّح مرة واحدة،
// ولو المستخدم عدّلها بنفسه مش بتلمس.
const SEED_TEXT_FIXES: Array<{ attrs: string; from: string; to: string }> = [
  {
    attrs: "tagline",
    from: "أكل جاهز من مطاعم بورسعيد، مع التوصيل أو الاستلام.",
    to: "أكل جاهز من مطاعم المدينة، مع التوصيل أو الاستلام.",
  },
];

// عناوين أقسام كانت بتاخد تلات سطور في شبكة /city، فاتقصّرت لعنوان من سطرين.
// وصف البطاقة لازم يقول حاجة العنوان مش بيقولها؛ اللي كان بيكرر العنوان اتغيّر.
const SEED_SHORT_FIXES: Array<{ from: string; to: string }> = [
  { from: "ديكور وتشطيبات", to: "شوف الشغل الأول" },
  { from: "ستائر وأقمشة", to: "تفصيل وتركيب" },
  { from: "عُدد وأدوات منزلية", to: "سباكة وكهرباء وعُدد" },
  { from: "قطع غيار وورش", to: "جديد واستيراد وورش" },
  { from: "خضار وفاكهة طازة", to: "بالكيلو كل يوم" },
  { from: "لحمة وفراخ بالكيلو", to: "تتقطع على طلبك" },
  { from: "جيم واشتراكات", to: "اشتراكات شهرية" },
  { from: "طوارئ وعيادات", to: "طوارئ ٢٤ ساعة" },
  { from: "تحاليل من البيت", to: "سحب من البيت" },
  { from: "خبز وحلويات طازة", to: "حلويات وفينو" },
  { from: "اسطوانات غاز للبيت", to: "توصيل في نفس اليوم" },
  { from: "غسيل وكوي وتنظيف", to: "استلام وتوصيل" },
  { from: "كشاكيل وأدوات مدرسة", to: "كشاكيل وتصوير" },
  { from: "موبايلات وصيانة", to: "صيانة وشاشات" },
  { from: "أكل ورمل ومستلزمات", to: "أكل قطط وكلاب" },
];

const SEED_TITLE_FIXES: Array<{ from: string; to: string }> = [
  { from: "المكتبات ومستلزمات المدارس", to: "مكتبات ومدارس" },
  { from: "قطع غيار وخدمة السيارات", to: "قطع غيار سيارات" },
  { from: "الأدوات المنزلية والعُدد", to: "أدوات وعُدد" },
  { from: "مستلزمات الحيوانات الأليفة", to: "مستلزمات الحيوانات" },
  { from: "الكافيهات والقهاوي", to: "الكافيهات والقهوة" },
];

const KEY = "tavila_sections_v1";

const nowIso = (): string => new Date().toISOString();

const clone = <T,>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

const stamp = (prefix: string): string =>
  `${prefix}-${Date.now().toString(36)}${Math.floor(Math.random() * 1296).toString(36)}`;

// قسم واحد من البذرة: عقدة قسم رئيسي + عناصرها.
const seedSection = (
  section: SeedSection,
  order: number,
  stampTime: string
): { node: SectionNode; listings: CityListing[] } => {
  const nodeId = `sec-${section.slug}`;
  const node: SectionNode = {
    id: nodeId,
    parentId: null,
    kind: "section",
    slug: section.slug,
    title: section.title,
    order,
    roles: section.pageRole ? ["city_page", section.pageRole] : ["city_page"],
    active: true,
    attrs: {
      tagline: section.tagline,
      short: section.short,
      monogram: section.monogram,
      placeLabel: section.placeLabel,
    },
    createdAt: stampTime,
    updatedAt: stampTime,
  };
  const listings: CityListing[] = section.places.map((place, i) => ({
    id: `lst-${section.slug}-${i + 1}`,
    nodeId,
    districtId: place[1],
    title: place[0],
    order: i + 1,
    active: true,
    attrs: {
      hours: place[2],
      openNow: place[3],
      delivers: place[4],
      phone: place[5],
      ...(place[6] ? { note: place[6] } : {}),
    },
  }));
  return { node, listings };
};

const buildSeed = (): StoreShape => {
  const nodes: SectionNode[] = [];
  const listings: CityListing[] = [];
  const t = nowIso();

  const addNode = (node: Omit<SectionNode, "createdAt" | "updatedAt">): void => {
    nodes.push({ ...node, createdAt: t, updatedAt: t });
  };

  SEED_SECTIONS.forEach((section, index) => {
    const entry = seedSection(section, index + 2, t);
    nodes.push(entry.node);
    listings.push(...entry.listings);
  });

  const servicesId = "sec-services";
  addNode({
    id: servicesId,
    parentId: null,
    kind: "section",
    slug: "services",
    title: "خدمات المنزل والمهن",
    order: 1,
    roles: ["city_page", "services", "home_trades"],
    active: true,
    attrs: {
      tagline:
        "المهن اللي كل بيت في بورسعيد بيحتاجها: سباك، نجار، كهربائي، فني دش، تكييف، نقاش، ألومنيوم، نقل عفش.",
      short: "كهربائي وسباكة وتكييف",
      monogram: "مه",
      placeLabel: "مهنة",
    },
  });
  SEED_TRADES.forEach((trade, index) => {
    const tradeId = `trade-${trade.slug}`;
    addNode({
      id: tradeId,
      parentId: servicesId,
      kind: "home_trade",
      slug: trade.slug,
      title: trade.title,
      order: index + 1,
      roles: ["services", "home_trades"],
      active: true,
      attrs: {
        hint: trade.hint,
        project: Boolean(trade.project),
      },
    });
  });

  return applyDirectory({ nodes, listings });
};

// أقسام اتضافت للبذرة بعد ما المخزن اتعمل: بتتضاف مرة واحدة بس، ولو المستخدم
// حذفها بعد كده مش بترجع تاني.
const applyDirectory = (store: StoreShape): StoreShape => {
  const t = nowIso();
  const nodes = [...store.nodes];
  const have = new Set(nodes.map((node) => node.id));

  directoryFamilyNodes(t).forEach((family) => {
    const index = nodes.findIndex((node) => node.id === family.id);
    if (index < 0) nodes.push(family);
    else if (nodes[index].title !== family.title) {
      // اسم العائلة بيتغير مع الدليل، زي «خدمات منزلية» اللي بقت «مغسلة وتنظيف».
      nodes[index] = { ...nodes[index], title: family.title, updatedAt: t };
    }
  });

  directorySectionNodes(t).forEach((section) => {
    const index = nodes.findIndex((node) => node.id === section.id || node.slug === section.slug);
    if (index < 0) {
      nodes.push(section);
      return;
    }
    const existing = nodes[index];
    const fixedTitle = SEED_TITLE_FIXES.find((fix) => fix.from === existing.title)?.to;
    if (existing.parentId !== section.parentId || fixedTitle) {
      nodes[index] = {
        ...existing,
        parentId: section.parentId,
        ...(fixedTitle ? { title: fixedTitle } : {}),
        updatedAt: t,
      };
    }
  });

  // أي قسم جاي من البذرة ومش موجود في الدليل الحالي بيتشال (مع سطوره)، عشان
  // إصدار جديد يستبدل القديم بدل ما يتكدس فوقه. قسم «خدمات المنزل والمهن» له
  // صفحته الخاصة ومش جزء من الدليل، فبيستثنى.
  const directoryIds = new Set(directorySectionNodes(t).map((node) => node.id));
  const removed = new Set(
    nodes
      .filter(
        (node) =>
          node.kind === "section" &&
          node.id.startsWith("sec-") &&
          node.id !== "sec-services" &&
          !directoryIds.has(node.id)
      )
      .map((node) => node.id)
  );
  const keptNodes = (removed.size === 0 ? nodes : nodes.filter((node) => !removed.has(node.id))).map(
    (node) => {
      if (node.kind !== "home_trade" || !("priceFrom" in node.attrs)) return node;
      // سعر «يبدأ من» لمهنة من غير صنايعي متأكد بيتشال من العقدة.
      const attrs = { ...node.attrs };
      delete attrs.priceFrom;
      return { ...node, attrs, updatedAt: t };
    }
  );

  // مزودو المهن كانوا صنايعية تجريبية بأرقام وأسعار مخترعة: بيتشالوا من المخزن.
  const tradeIds = new Set(keptNodes.filter((node) => node.kind === "home_trade").map((node) => node.id));

  const withRealPlaces = sectionsWithRealPlaces();
  // سطور الدليل بتتستبدل بالكامل في كل إصدار: اللي اتشال من الملف بيختفي من
  // المخزن (زي الصفوف اللي طلعت بره المحافظة)، والجديد بيتضاف.
  const listings = store.listings.filter(
    (listing) =>
      !removed.has(listing.nodeId) &&
      !listing.attrs.verifiedFrom &&
      !withRealPlaces.has(listing.nodeId) &&
      !tradeIds.has(listing.nodeId)
  );
  const listingIds = new Set(listings.map((listing) => listing.id));
  directoryListings().forEach((listing) => {
    if (!listingIds.has(listing.id)) listings.push(listing);
  });

  return { nodes: keptNodes, listings, seedVersion: CURRENT_SEED_VERSION };
};

const applySeedAdditions = (store: StoreShape): StoreShape => {
  const shortBySlug = new Map<string, string>([
    ...SEED_SECTIONS.map((section) => [section.slug, section.short] as [string, string]),
    ["services", "كهربائي وسباكة وتكييف"],
  ]);
  const fixedNodes = store.nodes.map((node) => {
    let attrs = node.attrs;
    SEED_TEXT_FIXES.forEach((fix) => {
      if (attrs[fix.attrs] === fix.from) {
        attrs = { ...attrs, [fix.attrs]: fix.to };
      }
    });
    const shortFix = SEED_SHORT_FIXES.find((fix) => fix.from === attrs.short);
    if (shortFix) {
      attrs = { ...attrs, short: shortFix.to };
    }
    // السطر القصير لبطاقة القسم: بيتحط مرة واحدة لو مش موجود.
    const seedShort = shortBySlug.get(node.slug);
    if (seedShort && !attrs.short) {
      attrs = { ...attrs, short: seedShort };
    }
    const titleFix = SEED_TITLE_FIXES.find((fix) => fix.from === node.title);
    const title = titleFix ? titleFix.to : node.title;
    return attrs === node.attrs && title === node.title ? node : { ...node, attrs, title };
  });
  const existing = new Set(store.nodes.map((node) => node.slug));
  const missing = SEED_SECTIONS.filter((section) => !existing.has(section.slug));
  if (missing.length === 0) {
    return applyDirectory({ ...store, nodes: fixedNodes });
  }
  const nodes = [...fixedNodes];
  const listings = [...store.listings];
  const t = nowIso();
  let order = nodes
    .filter((node) => node.parentId === null)
    .reduce((max, node) => Math.max(max, node.order), 0);
  missing.forEach((section) => {
    order += 1;
    const entry = seedSection(section, order, t);
    nodes.push(entry.node);
    listings.push(...entry.listings);
  });
  return applyDirectory({ nodes, listings });
};

const readStore = (): StoreShape => {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StoreShape>;
      if (parsed && Array.isArray(parsed.nodes) && Array.isArray(parsed.listings)) {
        const store: StoreShape = {
          nodes: parsed.nodes,
          listings: parsed.listings,
          seedVersion: parsed.seedVersion,
        };
        if ((store.seedVersion ?? 1) >= CURRENT_SEED_VERSION) return store;
        return writeStore(applySeedAdditions(store));
      }
    }
  } catch {
    // تخزين غير متاح أو محتوى تالف: نرجع للبذرة
  }
  const seeded = buildSeed();
  writeStore(seeded);
  return seeded;
};

const writeStore = (store: StoreShape): StoreShape => {
  const payload: StoreShape = {
    ...store,
    seedVersion: store.seedVersion ?? CURRENT_SEED_VERSION,
  };
  try {
    localStorage.setItem(KEY, JSON.stringify(payload));
  } catch {
    // لو التخزين مش متاح، التغيير يفضل في الذاكرة للجلسة الحالية
  }
  return payload;
};

const slugify = (title: string): string => {
  const base = title
    .trim()
    .replace(/[\s/\\]+/g, "-")
    .replace(/[^\p{L}\p{N}-]/gu, "")
    .toLowerCase();
  return base || "section";
};

const uniqueSlug = (nodes: SectionNode[], parentId: string | null, wanted: string): string => {
  const siblings = nodes.filter((node) => node.parentId === parentId);
  const taken = new Set(siblings.map((node) => node.slug));
  if (!taken.has(wanted)) return wanted;
  let i = 2;
  while (taken.has(`${wanted}-${i}`)) i += 1;
  return `${wanted}-${i}`;
};

const nextOrder = (nodes: SectionNode[], parentId: string | null): number =>
  nodes.filter((node) => node.parentId === parentId).reduce((max, node) => Math.max(max, node.order), 0) + 1;

const descendantsOf = (nodes: SectionNode[], id: string): string[] => {
  const out: string[] = [id];
  let frontier = [id];
  while (frontier.length > 0) {
    const next = nodes.filter((node) => node.parentId && frontier.includes(node.parentId)).map((node) => node.id);
    const fresh = next.filter((child) => !out.includes(child));
    out.push(...fresh);
    frontier = fresh;
  }
  return out;
};

export const readSectionTree = (): SectionNode[] => readStore().nodes;

export const readCityListings = (): CityListing[] => readStore().listings;

export const writeCityListings = (listings: CityListing[]): CityListing[] => {
  const store = readStore();
  writeStore({ ...store, listings });
  return listings;
};

export const resetSectionTree = (): SectionNode[] => writeStore(buildSeed()).nodes;

export const createSectionNode = (input: {
  parentId: string | null;
  kind: SectionNodeKind;
  title: string;
  slug?: string;
  roles?: SectionNodeRole[];
  attrs?: NodeAttrs;
}): SectionNode[] => {
  const store = readStore();
  const title = input.title.trim();
  if (!title) return store.nodes;
  const parentId = input.parentId;
  const node: SectionNode = {
    id: stamp("node"),
    parentId,
    kind: input.kind,
    slug: uniqueSlug(store.nodes, parentId, input.slug?.trim() || slugify(title)),
    title,
    order: nextOrder(store.nodes, parentId),
    roles: input.roles ?? ["city_page"],
    active: true,
    attrs: input.attrs ?? {},
    createdAt: nowIso(),
    updatedAt: nowIso(),
  };
  return writeStore({ ...store, nodes: [...store.nodes, node] }).nodes;
};

export const renameSectionNode = (id: string, title: string): SectionNode[] => {
  const store = readStore();
  const clean = title.trim();
  if (!clean) return store.nodes;
  return writeStore({
    ...store,
    nodes: store.nodes.map((node) =>
      node.id === id ? { ...node, title: clean, updatedAt: nowIso() } : node
    ),
  }).nodes;
};

export const setSectionNodeRoles = (
  id: string,
  roles: SectionNodeRole[]
): SectionNode[] => {
  const store = readStore();
  return writeStore({
    ...store,
    nodes: store.nodes.map((node) =>
      node.id === id ? { ...node, roles, updatedAt: nowIso() } : node
    ),
  }).nodes;
};

export const setSectionNodeAttrs = (id: string, attrs: NodeAttrs): SectionNode[] => {
  const store = readStore();
  return writeStore({
    ...store,
    nodes: store.nodes.map((node) =>
      node.id === id ? { ...node, attrs: { ...node.attrs, ...attrs }, updatedAt: nowIso() } : node
    ),
  }).nodes;
};

export const setSectionNodeActive = (id: string, active: boolean): SectionNode[] => {
  const store = readStore();
  return writeStore({
    ...store,
    nodes: store.nodes.map((node) =>
      node.id === id ? { ...node, active, updatedAt: nowIso() } : node
    ),
  }).nodes;
};

export const reorderSectionNode = (
  id: string,
  direction: "up" | "down" | "top"
): SectionNode[] => {
  const store = readStore();
  const node = store.nodes.find((item) => item.id === id);
  if (!node) return store.nodes;
  const siblings = store.nodes
    .filter((item) => item.parentId === node.parentId)
    .sort((a, b) => a.order - b.order);
  const index = siblings.findIndex((item) => item.id === id);
  const ordered = [...siblings];
  if (direction === "top") {
    ordered.splice(index, 1);
    ordered.unshift(node);
  } else {
    const target = direction === "up" ? index - 1 : index + 1;
    if (target < 0 || target >= ordered.length) return store.nodes;
    [ordered[index], ordered[target]] = [ordered[target], ordered[index]];
  }
  const orderById = new Map(ordered.map((item, i) => [item.id, i + 1]));
  return writeStore({
    ...store,
    nodes: store.nodes.map((item) =>
      orderById.has(item.id)
        ? { ...item, order: orderById.get(item.id) as number, updatedAt: nowIso() }
        : item
    ),
  }).nodes;
};

export const reassignSectionNode = (
  id: string,
  options: { parentId: string | null; place?: "top" | "end" }
): SectionNode[] => {
  const store = readStore();
  const node = store.nodes.find((item) => item.id === id);
  if (!node) return store.nodes;
  const parentId = options.parentId;
  if (parentId === id) return store.nodes;
  if (parentId && descendantsOf(store.nodes, id).includes(parentId)) return store.nodes;
  const place = options.place ?? "end";
  const siblings = store.nodes
    .filter((item) => item.parentId === parentId && item.id !== id)
    .sort((a, b) => a.order - b.order);
  const orderById = new Map<string, number>();
  if (place === "top") {
    orderById.set(id, 1);
    siblings.forEach((item, i) => orderById.set(item.id, i + 2));
  } else {
    siblings.forEach((item, i) => orderById.set(item.id, i + 1));
    orderById.set(id, siblings.length + 1);
  }
  return writeStore({
    ...store,
    nodes: store.nodes.map((item) => {
      if (item.id === id) {
        return { ...item, parentId, order: orderById.get(id) as number, updatedAt: nowIso() };
      }
      return orderById.has(item.id)
        ? { ...item, order: orderById.get(item.id) as number }
        : item;
    }),
  }).nodes;
};

export const deleteSectionNode = (
  id: string,
  mode: "block" | "move-children" | "cascade"
): { nodes: SectionNode[]; blockedReason?: string; movedProducts: number } => {
  const store = readStore();
  const node = store.nodes.find((item) => item.id === id);
  if (!node) return { nodes: store.nodes, movedProducts: 0 };

  const doomedIds = descendantsOf(store.nodes, id);
  const childIds = doomedIds.filter((child) => child !== id);
  const affected = store.listings.filter((listing) => doomedIds.includes(listing.nodeId));

  if (mode === "block") {
    if (affected.length > 0 || childIds.length > 0) {
      return {
        nodes: store.nodes,
        movedProducts: 0,
        blockedReason:
          "القسم فيه عناصر أو أقسام فرعية. اختار: تنقلهم لقسم تاني، أو تحذفهم مع القسم.",
      };
    }
    return {
      nodes: writeStore({ ...store, nodes: store.nodes.filter((item) => item.id !== id) }).nodes,
      movedProducts: 0,
    };
  }

  if (mode === "move-children") {
    if (!node.parentId) {
      return {
        nodes: store.nodes,
        movedProducts: 0,
        blockedReason: "القسم رئيسي ومفيش قسم أب تنقل له العناصر.",
      };
    }
    const nodes = store.nodes
      .filter((item) => item.id !== id)
      .map((item) =>
        item.parentId === id ? { ...item, parentId: node.parentId, updatedAt: nowIso() } : item
      );
    const listings = store.listings.map((listing) =>
      listing.nodeId === id
        ? { ...listing, nodeId: node.parentId as string }
        : listing
    );
    return {
      nodes: writeStore({ nodes, listings }).nodes,
      movedProducts: store.listings.filter((listing) => listing.nodeId === id).length,
    };
  }

  const nodes = store.nodes.filter((item) => !doomedIds.includes(item.id));
  const listings = store.listings.filter((listing) => !doomedIds.includes(listing.nodeId));
  return {
    nodes: writeStore({ nodes, listings }).nodes,
    movedProducts: affected.length,
  };
};
