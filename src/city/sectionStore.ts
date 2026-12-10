// شجرة الأقسام: نفس الشكل ونفس الواجهة اللي اتفقنا عليها مع وكيل الكتالوج.
import { SEED_SECTIONS, SEED_TRADES } from "./sectionSeed";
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

type StoreShape = { nodes: SectionNode[]; listings: CityListing[] };

const KEY = "tavila_sections_v1";

const nowIso = (): string => new Date().toISOString();

const clone = <T,>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

const stamp = (prefix: string): string =>
  `${prefix}-${Date.now().toString(36)}${Math.floor(Math.random() * 1296).toString(36)}`;

const buildSeed = (): StoreShape => {
  const nodes: SectionNode[] = [];
  const listings: CityListing[] = [];
  const t = nowIso();

  const addNode = (node: Omit<SectionNode, "createdAt" | "updatedAt">): void => {
    nodes.push({ ...node, createdAt: t, updatedAt: t });
  };

  SEED_SECTIONS.forEach((section, index) => {
    const nodeId = `sec-${section.slug}`;
    addNode({
      id: nodeId,
      parentId: null,
      kind: "section",
      slug: section.slug,
      title: section.title,
      order: index + 2,
      roles: section.pageRole ? ["city_page", section.pageRole] : ["city_page"],
      active: true,
      attrs: {
        tagline: section.tagline,
        monogram: section.monogram,
        placeLabel: section.placeLabel,
      },
    });
    section.places.forEach((place, i) => {
      listings.push({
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
      });
    });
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
        priceFrom: trade.priceFrom,
        project: Boolean(trade.project),
      },
    });
    trade.providers.forEach((provider, i) => {
      listings.push({
        id: `lst-${trade.slug}-${i + 1}`,
        nodeId: tradeId,
        districtId: provider[1],
        title: provider[0],
        order: i + 1,
        active: true,
        attrs: { rating: provider[2], jobs: provider[3] },
      });
    });
  });

  return { nodes, listings };
};

const readStore = (): StoreShape => {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StoreShape>;
      if (parsed && Array.isArray(parsed.nodes) && Array.isArray(parsed.listings)) {
        return { nodes: parsed.nodes, listings: parsed.listings };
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
  try {
    localStorage.setItem(KEY, JSON.stringify(store));
  } catch {
    // لو التخزين مش متاح، التغيير يفضل في الذاكرة للجلسة الحالية
  }
  return store;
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
