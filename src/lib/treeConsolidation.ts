/**
 * توحيد أقسام الألبان تحت عقدة واحدة، وشيل العقد القديمة اللي اتسمّت
 * بالاسم المدمج (زي «الألبان والجبن - الألبان») اللي مفيهاش منتجات حقيقية.
 * المنتجات بتتنقل الأول، وبعدين العقدة بتتشال، فمفيش منتج بيضيع.
 */
import { createSectionNode, deleteSectionNode, readSectionTree } from '../city/sectionStore';
import { readCatalog, writeCatalog } from './catalogStore';
import { readOffers, writeOffers } from './offers';

export const CONSOLIDATION_FLAG = 'tavila-tree-dairy-consolidation-v1';

const MARKET_TITLE = 'الماركت والاحتياجات اليومية';
const DAIRY_TITLE = 'الألبان والأجبان';
const DAIRY_SOURCES = [
  'الألبان',
  'منتجات الألبان',
  'الجبن الأبيض',
  'الجبن المطبوخ'
];
const LEGACY_PREFIXES = ['الألبان والجبن', 'الحلويات والآيس كريم', 'الحلويات'];

const isLegacyDairy = (title: string): boolean => {
  const clean = title.trim();
  return LEGACY_PREFIXES.some((prefix) => clean.startsWith(`${prefix} -`));
};

export const consolidateDairy = (): {
  moved: number;
  removed: number;
  dairyNodeId: string | null;
} => {
  let done = false;
  try {
    done = window.localStorage.getItem(CONSOLIDATION_FLAG) === '1';
  } catch {
    done = false;
  }
  if (done) return { moved: 0, removed: 0, dairyNodeId: null };

  let nodes = readSectionTree();
  const market = nodes.find(
    (node) =>
      node.parentId === null &&
      node.title.trim() === MARKET_TITLE &&
      node.roles.includes('store')
  );
  if (!market) {
    try {
      window.localStorage.setItem(CONSOLIDATION_FLAG, '1');
    } catch {
      /* التخزين مش متاح */
    }
    return { moved: 0, removed: 0, dairyNodeId: null };
  }

  const children = nodes.filter((node) => node.parentId === market.id);
  const sources = children.filter(
    (node) => DAIRY_SOURCES.includes(node.title.trim()) || isLegacyDairy(node.title)
  );
  let dairy =
    children.find((node) => node.title.trim() === DAIRY_TITLE) || undefined;
  if (!dairy) {
    nodes = createSectionNode({
      parentId: market.id,
      kind: 'subdivision',
      title: DAIRY_TITLE,
      slug: 'store-sub-الألبان-والأجبان',
      roles: ['store'],
      attrs: { source: 'consolidation' }
    });
    dairy = nodes.find(
      (node) => node.parentId === market.id && node.title.trim() === DAIRY_TITLE
    );
  }
  if (!dairy) return { moved: 0, removed: 0, dairyNodeId: null };

  const sourceIds = new Set(sources.map((node) => node.id).filter((id) => id !== dairy!.id));
  const records = readCatalog([]);
  let moved = 0;
  const next = records.map((record) => {
    if (!record.sectionId || !sourceIds.has(record.sectionId)) return record;
    moved += 1;
    return {
      ...record,
      sectionId: dairy!.id,
      category: MARKET_TITLE,
      subcategory: DAIRY_TITLE
    };
  });
  if (moved > 0) writeCatalog(next);

  let removed = 0;
  for (const source of sources) {
    if (source.id === dairy.id) continue;
    const fresh = readSectionTree().find((node) => node.id === source.id);
    if (!fresh) continue;
    const hasChildren = readSectionTree().some((node) => node.parentId === source.id);
    deleteSectionNode(source.id, hasChildren ? 'move-children' : 'cascade');
    removed += 1;
  }

  // عرض الألبان يتوجه للعقدة الجديدة نفسها، من غير أبناء.
  const offers = readOffers();
  let offersChanged = false;
  const nextOffers = offers.map((offer) => {
    if (offer.type !== 'category') return offer;
    const haystack = `${offer.label} ${offer.target}`;
    if (!/ألبان|جبن/.test(haystack)) return offer;
    if (offer.targetNodeId === dairy!.id && offer.includeChildren === false) {
      return offer;
    }
    offersChanged = true;
    return {
      ...offer,
      targetNodeId: dairy!.id,
      target: DAIRY_TITLE,
      includeChildren: false
    };
  });
  if (offersChanged) writeOffers(nextOffers);

  try {
    window.localStorage.setItem(CONSOLIDATION_FLAG, '1');
  } catch {
    /* التخزين مش متاح */
  }
  return { moved, removed, dairyNodeId: dairy.id };
};
