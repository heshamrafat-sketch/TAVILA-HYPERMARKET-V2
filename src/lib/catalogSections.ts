/**
 * ربط الكتالوج بشجرة الأقسام الواحدة اللي بيديرها البانل («الأقسام»).
 * الكتالوج مابيعملش شجرة تانية: بيسجّل أقسامه وتقسيماته كعقد فيها مرة واحدة،
 * وبعد كده كل منتج بيشاور على عقدته بالـ id.
 */
import { createSectionNode, readSectionTree } from '../city/sectionStore';
import { categoryMergeMap } from '../catalog';
import { readCatalog, writeCatalog } from './catalogStore';
import type { CatalogRecord } from './catalogStore';
import type { SectionNode } from '../city/sectionStore';

/** نفس دمج الأقسام اللي المتجر بيعرضه، عشان العقدة والعرض يتكلموا بنفس الاسم. */
export const normalizeCatalogCategory = (name: string): string => {
  const clean = (name || '').trim();
  if (clean === 'الماركت') return 'الماركت والاحتياجات اليومية';
  return categoryMergeMap[clean] ?? clean;
};

export type CatalogSectionOption = {
  id: string;
  title: string;
  subs: { id: string; title: string }[];
};

const slugFor = (title: string, prefix: string): string => {
  const clean = title
    .trim()
    .replace(/[\s/\\]+/g, '-')
    .replace(/[^\p{L}\p{N}-]/gu, '')
    .toLowerCase()
    .slice(0, 48);
  return `${prefix}-${clean || 'x'}`;
};

const findChild = (
  nodes: SectionNode[],
  parentId: string | null,
  title: string
): SectionNode | undefined =>
  nodes.find(
    (node) =>
      node.parentId === parentId &&
      node.title.trim() === title.trim() &&
      node.roles.includes('store')
  );

/**
 * بتتأكد إن كل قسم وتقسيم موجود في الكتالوج ليه عقدة في الشجرة،
 * وبترجّع الأقسام اللي المتجر بيعرضها (بالترتيب المحفوظ في الشجرة).
 */
export const catalogSectionOptions = (
  records: { category?: string | null; subcategory?: string | null }[]
): CatalogSectionOption[] => {
  const categories = Array.from(
    new Set(
      records
        .map((item) => normalizeCatalogCategory(item.category || ''))
        .filter(Boolean)
    )
  );

  let nodes = readSectionTree();

  for (const category of categories) {
    let root = findChild(nodes, null, category);
    if (!root) {
      nodes = createSectionNode({
        parentId: null,
        kind: 'section',
        title: category,
        slug: slugFor(category, 'store'),
        roles: ['store'],
        attrs: { source: 'catalog' }
      });
      root = findChild(nodes, null, category);
    }
    if (!root) continue;
    const subs = Array.from(
      new Set(
        records
          .filter((item) => normalizeCatalogCategory(item.category || '') === category)
          .map((item) => (item.subcategory || 'عام').trim())
          .filter(Boolean)
      )
    );
    for (const sub of subs) {
      if (!findChild(nodes, root.id, sub)) {
        nodes = createSectionNode({
          parentId: root.id,
          kind: 'subdivision',
          title: sub,
          slug: slugFor(sub, 'store-sub'),
          roles: ['store'],
          attrs: { source: 'catalog' }
        });
      }
    }
  }

  const roots = nodes
    .filter((node) => node.parentId === null && node.roles.includes('store'))
    .sort((a, b) => a.order - b.order);

  return roots.map((root) => ({
    id: root.id,
    title: root.title,
    subs: nodes
      .filter((node) => node.parentId === root.id && node.roles.includes('store'))
      .sort((a, b) => a.order - b.order)
      .map((node) => ({ id: node.id, title: node.title }))
  }));
};

export const leafIdFor = (
  options: CatalogSectionOption[],
  category: string,
  subcategory: string
): string | undefined => {
  const section = options.find(
    (item) => item.title.trim() === (category || '').trim()
  );
  if (!section) return undefined;
  const wanted = (subcategory || 'عام').trim();
  return (
    section.subs.find((sub) => sub.title.trim() === wanted)?.id ||
    section.subs[0]?.id
  );
};

export const sectionPathOf = (
  options: CatalogSectionOption[],
  sectionId: string,
  subId: string
): { category: string; subcategory: string } | undefined => {
  const section = options.find((item) => item.id === sectionId);
  if (!section) return undefined;
  const sub = section.subs.find((item) => item.id === subId) || section.subs[0];
  if (!sub) return undefined;
  return { category: section.title, subcategory: sub.title };
};

/** sectionId → اسم القسم والتقسيم، عشان المتجر يقرا الاسم من الشجرة نفسها. */
export const catalogNodePaths = (): Map<
  string,
  { category: string; subcategory: string }
> => {
  const nodes = readSectionTree();
  const byId = new Map(nodes.map((node) => [node.id, node]));
  const paths = new Map<string, { category: string; subcategory: string }>();
  for (const node of nodes) {
    if (node.kind !== 'subdivision' && node.kind !== 'section') continue;
    const parent = node.parentId ? byId.get(node.parentId) : undefined;
    if (node.kind === 'subdivision' && parent) {
      paths.set(node.id, { category: parent.title, subcategory: node.title });
    }
    if (node.kind === 'section') {
      paths.set(node.id, { category: node.title, subcategory: 'عام' });
    }
  }
  return paths;
};

/** سلسلة العقد من العقدة نفسها لحد الجذر. */
export const nodeChainIds = (sectionId?: string | null): string[] => {
  if (!sectionId) return [];
  const nodes = readSectionTree();
  const byId = new Map(nodes.map((node) => [node.id, node]));
  const chain: string[] = [];
  let current = byId.get(sectionId);
  let guard = 0;
  while (current && guard < 12) {
    chain.push(current.id);
    current = current.parentId ? byId.get(current.parentId) : undefined;
    guard += 1;
  }
  return chain;
};

/**
 * بتربط كل منتج في الكتالوج بعقدة في الشجرة (لو لسه من غيرها)،
 * وبترجّع المنتجات بعد ما الـ sectionId يتكتب عليها.
 */
export const ensureCatalogAssignments = (
  records: CatalogRecord[]
): CatalogRecord[] => {
  const options = catalogSectionOptions(records);
  const nodes = readSectionTree();
  const known = new Set(nodes.map((node) => node.id));
  let changed = false;
  const next = records.map((item) => {
    if (item.sectionId && known.has(item.sectionId)) return item;
    const leaf = leafIdFor(
      options,
      normalizeCatalogCategory(item.category || ''),
      item.subcategory
    );
    if (!leaf) return item;
    changed = true;
    return { ...item, sectionId: leaf };
  });
  return changed ? writeCatalog(next) : records;
};

/** كل الأقسام اللي المتجر بيعرضها من الشجرة (من غير إنشاء حاجة). */
export const storeSectionOptions = (): CatalogSectionOption[] => {
  const nodes = readSectionTree();
  const roots = nodes
    .filter((node) => node.parentId === null && node.roles.includes('store'))
    .sort((a, b) => a.order - b.order);
  return roots.map((root) => ({
    id: root.id,
    title: root.title,
    subs: nodes
      .filter((node) => node.parentId === root.id && node.roles.includes('store'))
      .sort((a, b) => a.order - b.order)
      .map((node) => ({ id: node.id, title: node.title }))
  }));
};
