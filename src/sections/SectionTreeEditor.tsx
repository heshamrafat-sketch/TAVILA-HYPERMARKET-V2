// محرّر شجرة الأقسام: مكان واحد بس في المنصة بيتعدّل منه الشجرة.
// بيستخدم نفس واجهة المخزن اللي الصفحات بتقرأ منها، فأي تعديل هنا يظهر في
// صفحات المدينة فوراً من غير نسخة تانية.
import React, { useMemo, useState } from "react";
import { arDigits } from "../lib/digits";
import {
  createSectionNode,
  deleteSectionNode,
  readCityListings,
  readSectionTree,
  reassignSectionNode,
  renameSectionNode,
  reorderSectionNode,
  setSectionNodeActive,
  setSectionNodeRoles,
  type SectionNode,
  type SectionNodeKind,
  type SectionNodeRole,
} from "../city/sectionStore";

const KIND_LABEL: Record<SectionNodeKind, string> = {
  section: "قسم",
  subdivision: "قسم فرعي",
  place: "مكان",
  home_trade: "مهنة منزلية",
  service: "خدمة",
};

const ROLE_LABEL: Record<SectionNodeRole, string> = {
  store: "المتجر",
  city_page: "صفحة مدينة",
  restaurants: "مطاعم",
  pharmacies: "صيدليات",
  services: "بوابة الخدمات",
  home_trades: "المهن المنزلية",
};

const ALL_KINDS: SectionNodeKind[] = ["section", "subdivision", "home_trade", "service", "place"];
const ALL_ROLES: SectionNodeRole[] = [
  "city_page",
  "store",
  "restaurants",
  "pharmacies",
  "services",
  "home_trades",
];

type Notice = { kind: "ok" | "warn"; text: string };

export default function SectionTreeEditor() {
  const [nodes, setNodes] = useState<SectionNode[]>(() => readSectionTree());
  const [listings, setListings] = useState(() => readCityListings());
  const [notice, setNotice] = useState<Notice | null>(null);
  const [editing, setEditing] = useState<{ id: string; title: string; roles: SectionNodeRole[] } | null>(
    null
  );
  const [moving, setMoving] = useState<{ id: string; parentId: string; place: "top" | "end" } | null>(
    null
  );
  const [deletingId, setDeletingId] = useState("");
  const [form, setForm] = useState<{
    title: string;
    tagline: string;
    monogram: string;
    kind: SectionNodeKind;
    parentId: string;
    roles: SectionNodeRole[];
  }>({ title: "", tagline: "", monogram: "", kind: "section", parentId: "", roles: ["city_page"] });

  const refresh = (): void => {
    setNodes(readSectionTree());
    setListings(readCityListings());
  };

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    listings.forEach((listing) => {
      map.set(listing.nodeId, (map.get(listing.nodeId) ?? 0) + 1);
    });
    return map;
  }, [listings]);

  const byParent = useMemo(() => {
    const map = new Map<string, SectionNode[]>();
    nodes
      .slice()
      .sort((a, b) => a.order - b.order)
      .forEach((node) => {
        const key = node.parentId ?? "";
        map.set(key, [...(map.get(key) ?? []), node]);
      });
    return map;
  }, [nodes]);

  const addNode = (): void => {
    const title = form.title.trim();
    if (!title) {
      setNotice({ kind: "warn", text: "اكتب اسم القسم الأول." });
      return;
    }
    createSectionNode({
      parentId: form.parentId || null,
      kind: form.kind,
      title,
      roles: form.roles,
      attrs: {
        ...(form.tagline.trim() ? { tagline: form.tagline.trim() } : {}),
        ...(form.monogram.trim() ? { monogram: form.monogram.trim() } : {}),
      },
    });
    refresh();
    setForm({ ...form, title: "", tagline: "", monogram: "" });
    setNotice({ kind: "ok", text: `تمت إضافة «${title}».` });
  };

  const saveEdit = (): void => {
    if (!editing) return;
    if (editing.title.trim()) renameSectionNode(editing.id, editing.title);
    setSectionNodeRoles(editing.id, editing.roles);
    refresh();
    setNotice({ kind: "ok", text: "تم حفظ الاسم والأدوار." });
    setEditing(null);
  };

  const saveMove = (): void => {
    if (!moving) return;
    reassignSectionNode(moving.id, {
      parentId: moving.parentId || null,
      place: moving.place,
    });
    refresh();
    setNotice({ kind: "ok", text: "تم نقل القسم." });
    setMoving(null);
  };

  const runDelete = (id: string, mode: "block" | "move-children" | "cascade"): void => {
    const result = deleteSectionNode(id, mode);
    refresh();
    if (result.blockedReason) {
      setNotice({ kind: "warn", text: result.blockedReason });
      return;
    }
    setDeletingId("");
    setNotice({
      kind: "ok",
      text:
        mode === "move-children"
          ? `تم حذف القسم ونقل ${result.movedProducts} عنصر للقسم الأب.`
          : `تم حذف القسم${result.movedProducts ? ` مع ${result.movedProducts} عنصر` : ""}.`,
    });
  };

  const move = (id: string, direction: "up" | "down" | "top"): void => {
    reorderSectionNode(id, direction);
    refresh();
  };

  const toggleRole = (roles: SectionNodeRole[], role: SectionNodeRole): SectionNodeRole[] =>
    roles.includes(role) ? roles.filter((item) => item !== role) : [...roles, role];

  const chip = (text: string, tone: "role" | "kind" | "muted" = "role"): React.ReactNode => (
    <span
      key={text}
      className="text-[10px] font-bold px-2 py-0.5 rounded-md"
      style={{
        background: tone === "kind" ? "var(--orange-light, #fff0e5)" : tone === "muted" ? "#f3f4f6" : "var(--green-soft, #dcfce7)",
        color: tone === "kind" ? "#9a3412" : tone === "muted" ? "#4b5563" : "#14532d",
      }}
    >
      {text}
    </span>
  );

  const smallButton = (
    label: string,
    onClick: () => void,
    tone: "plain" | "primary" | "danger" = "plain"
  ): React.ReactNode => (
    <button
      key={label}
      type="button"
      onClick={onClick}
      className="text-[11px] font-extrabold px-2.5 py-1.5 rounded-lg border"
      style={{
        borderColor: tone === "danger" ? "#fecaca" : "var(--border, #f1e5dc)",
        background: tone === "primary" ? "var(--green, #14532d)" : tone === "danger" ? "#fef2f2" : "#fff",
        color: tone === "primary" ? "#fff" : tone === "danger" ? "#b91c1c" : "var(--text, #252525)",
      }}
    >
      {label}
    </button>
  );

  const renderNode = (node: SectionNode, depth: number): React.ReactNode => {
    const kids = byParent.get(node.id) ?? [];
    const count = counts.get(node.id) ?? 0;
    const isEditing = editing?.id === node.id;
    const isMoving = moving?.id === node.id;
    const isDeleting = deletingId === node.id;
    return (
      <div
        key={node.id}
        className="space-y-2"
        style={{
          marginInlineStart: depth === 0 ? 0 : 14,
          borderInlineStart: depth === 0 ? "none" : "3px solid #e8ddd2",
          paddingInlineStart: depth === 0 ? 0 : 8,
        }}
      >
        <div
          data-node-title={node.title}
          data-node-id={node.id}
          className="border rounded-xl p-2.5 space-y-2"
          style={{
            borderColor: "var(--border, #f1e5dc)",
            background: node.active ? "#fff" : "#fafafa",
          }}
        >
          <div className="space-y-1">
            <div className="text-sm font-extrabold flex items-center gap-1.5 flex-wrap">
              <span>{node.title}</span>
              {chip(KIND_LABEL[node.kind], "kind")}
              {node.active ? null : chip("موقوف", "muted")}
            </div>
            <div className="text-[11px] text-gray-500">
              /{node.slug} ·{" "}
              {count === 0 ? "بدون عناصر" : count === 1 ? "عنصر واحد" : `${arDigits(count)} عناصر`}{" "}
              · ترتيب {arDigits(node.order)}
            </div>
            <div className="flex flex-wrap gap-1">
              {node.roles.length === 0
                ? chip("بدون أدوار", "muted")
                : node.roles.map((role) => chip(ROLE_LABEL[role]))}
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {smallButton("أعلى", () => move(node.id, "top"))}
            {smallButton("فوق", () => move(node.id, "up"))}
            {smallButton("تحت", () => move(node.id, "down"))}
            {smallButton("تعديل", () =>
              setEditing({ id: node.id, title: node.title, roles: node.roles })
            )}
            {smallButton("نقل", () => {
              const firstParent =
                nodes.find((item) => item.parentId !== node.id && item.id !== node.id)?.id ?? "";
              setMoving({ id: node.id, parentId: node.parentId ?? firstParent, place: "end" });
            })}
            {smallButton("حذف", () => setDeletingId(isDeleting ? "" : node.id), "danger")}
            {smallButton(node.active ? "إيقاف" : "تفعيل", () => {
              setSectionNodeActive(node.id, !node.active);
              refresh();
              setNotice({ kind: "ok", text: node.active ? "تم إيقاف القسم." : "تم تفعيل القسم." });
            })}
          </div>

          {isEditing ? (
            <div className="space-y-2 border-t pt-2" style={{ borderColor: "var(--border, #f1e5dc)" }}>
              <input
                value={editing.title}
                onChange={(event) => setEditing({ ...editing, title: event.target.value })}
                className="w-full border rounded-lg px-2 py-1.5 text-xs"
                style={{ borderColor: "var(--border, #f1e5dc)" }}
                placeholder="اسم القسم"
              />
              <div className="text-[11px] font-bold text-gray-600">الأدوار (تحدد فين القسم بيظهر):</div>
              <div className="flex flex-wrap gap-1.5">
                {ALL_ROLES.map((role) => {
                  const on = editing.roles.includes(role);
                  return (
                    <button
                      key={role}
                      type="button"
                      onClick={() => setEditing({ ...editing, roles: toggleRole(editing.roles, role) })}
                      className="text-[11px] font-bold px-2.5 py-1 rounded-lg border"
                      style={{
                        borderColor: on ? "var(--green, #14532d)" : "var(--border, #f1e5dc)",
                        background: on ? "var(--green-soft, #dcfce7)" : "#fff",
                        color: on ? "#14532d" : "#4b5563",
                      }}
                    >
                      {on ? "✓ " : ""}
                      {ROLE_LABEL[role]}
                    </button>
                  );
                })}
              </div>
              <div className="flex gap-1.5">
                {smallButton("حفظ", saveEdit, "primary")}
                {smallButton("إلغاء", () => setEditing(null))}
              </div>
            </div>
          ) : null}

          {isMoving ? (
            <div className="space-y-2 border-t pt-2" style={{ borderColor: "var(--border, #f1e5dc)" }}>
              <div className="text-[11px] font-bold text-gray-600">انقل القسم تحت:</div>
              <select
                value={moving.parentId}
                onChange={(event) => setMoving({ ...moving, parentId: event.target.value })}
                className="w-full border rounded-lg px-2 py-1.5 text-xs"
                style={{ borderColor: "var(--border, #f1e5dc)" }}
              >
                <option value="">بدون أب (قسم رئيسي)</option>
                {nodes
                  .filter((item) => item.id !== node.id)
                  .map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.title} — {KIND_LABEL[item.kind]}
                    </option>
                  ))}
              </select>
              <select
                value={moving.place}
                onChange={(event) =>
                  setMoving({ ...moving, place: event.target.value === "top" ? "top" : "end" })
                }
                className="w-full border rounded-lg px-2 py-1.5 text-xs"
                style={{ borderColor: "var(--border, #f1e5dc)" }}
              >
                <option value="end">في آخر القائمة</option>
                <option value="top">في أول القائمة</option>
              </select>
              <div className="flex gap-1.5">
                {smallButton("نفّذ النقل", saveMove, "primary")}
                {smallButton("إلغاء", () => setMoving(null))}
              </div>
            </div>
          ) : null}

          {isDeleting ? (
            <div className="space-y-2 border-t pt-2" style={{ borderColor: "var(--border, #f1e5dc)" }}>
              <div className="text-[11px] font-bold text-gray-600">
                حذف «{node.title}» — فيه{" "}
                {count === 0 ? "بدون عناصر" : count === 1 ? "عنصر واحد" : `${arDigits(count)} عناصر`} و
                {kids.length === 0
                  ? "بدون أقسام فرعية"
                  : kids.length === 1
                  ? "قسم فرعي واحد"
                  : `${arDigits(kids.length)} أقسام فرعية`}
                . اختار:
              </div>
              <div className="flex flex-wrap gap-1.5">
                {smallButton("حذف لو فاضي بس", () => runDelete(node.id, "block"), "danger")}
                {smallButton("انقل العناصر للأب", () => runDelete(node.id, "move-children"), "danger")}
                {smallButton("احذف الكل", () => runDelete(node.id, "cascade"), "danger")}
                {smallButton("إلغاء", () => setDeletingId(""))}
              </div>
            </div>
          ) : null}
        </div>
        {kids.map((child) => renderNode(child, depth + 1))}
      </div>
    );
  };

  const roots = byParent.get("") ?? [];

  return (
    <section className="space-y-3">
      <div className="bg-white border border-tavila-border rounded-2xl p-4 space-y-2">
        <h2 className="font-extrabold text-base">شجرة الأقسام</h2>
        <p className="text-xs text-gray-600">
          مكان واحد لتعديل الأقسام: إضافة، تسمية، ترتيب، نقل تحت قسم تاني، وأدوار كل قسم.
          أي تعديل هنا يظهر في صفحات المدينة على طول. المحتوى محفوظ على الجهاز لحد ربط قاعدة البيانات.
        </p>
        <p className="text-[11px] text-gray-500">
          الأدوار: «صفحة مدينة» تظهر في أقسام المدينة، و«المتجر» في واجهة المتجر،
          و«بوابة الخدمات» و«المهن المنزلية» في بوابة الخدمات.
        </p>
      </div>

      {notice ? (
        <div
          data-notice={notice.kind}
          className="rounded-xl p-3 text-xs font-bold"
          style={{
            background: notice.kind === "warn" ? "#fef2f2" : "var(--green-soft, #dcfce7)",
            color: notice.kind === "warn" ? "#b91c1c" : "#14532d",
            border: `1px solid ${notice.kind === "warn" ? "#fecaca" : "#bbf7d0"}`,
          }}
        >
          {notice.text}
        </div>
      ) : null}

      <div className="bg-white border border-tavila-border rounded-2xl p-4 space-y-2">
        <h3 className="font-extrabold text-sm">إضافة قسم جديد</h3>
        <input
          value={form.title}
          onChange={(event) => setForm({ ...form, title: event.target.value })}
          placeholder="اسم القسم (مثال: ورش وحدادة)"
          className="w-full border rounded-lg px-2 py-2 text-xs"
          style={{ borderColor: "var(--border, #f1e5dc)" }}
        />
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            value={form.tagline}
            onChange={(event) => setForm({ ...form, tagline: event.target.value })}
            placeholder="سطر وصف قصير (اختياري)"
            className="flex-1 border rounded-lg px-2 py-2 text-xs"
            style={{ borderColor: "var(--border, #f1e5dc)" }}
          />
          <input
            value={form.monogram}
            onChange={(event) => setForm({ ...form, monogram: event.target.value })}
            placeholder="حرفان للشعار (اختياري)"
            className="w-32 border rounded-lg px-2 py-2 text-xs"
            style={{ borderColor: "var(--border, #f1e5dc)" }}
            maxLength={2}
          />
        </div>
        <div className="flex flex-col sm:flex-row gap-2">
          <select
            value={form.kind}
            onChange={(event) => setForm({ ...form, kind: event.target.value as SectionNodeKind })}
            className="flex-1 border rounded-lg px-2 py-2 text-xs"
            style={{ borderColor: "var(--border, #f1e5dc)" }}
          >
            {ALL_KINDS.map((kind) => (
              <option key={kind} value={kind}>
                {KIND_LABEL[kind]}
              </option>
            ))}
          </select>
          <select
            value={form.parentId}
            onChange={(event) => setForm({ ...form, parentId: event.target.value })}
            className="flex-1 border rounded-lg px-2 py-2 text-xs"
            style={{ borderColor: "var(--border, #f1e5dc)" }}
          >
            <option value="">بدون أب (قسم رئيسي)</option>
            {nodes.map((node) => (
              <option key={node.id} value={node.id}>
                {node.title} — {KIND_LABEL[node.kind]}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {ALL_ROLES.map((role) => {
            const on = form.roles.includes(role);
            return (
              <button
                key={role}
                type="button"
                onClick={() => setForm({ ...form, roles: toggleRole(form.roles, role) })}
                className="text-[11px] font-bold px-2.5 py-1 rounded-lg border"
                style={{
                  borderColor: on ? "var(--green, #14532d)" : "var(--border, #f1e5dc)",
                  background: on ? "var(--green-soft, #dcfce7)" : "#fff",
                  color: on ? "#14532d" : "#4b5563",
                }}
              >
                {on ? "✓ " : ""}
                {ROLE_LABEL[role]}
              </button>
            );
          })}
        </div>
        {smallButton("إضافة القسم", addNode, "primary")}
      </div>

      <div className="space-y-2">
        {roots.length === 0 ? (
          <div className="bg-white border border-tavila-border rounded-2xl p-4 text-xs text-gray-600">
            مفيش أقسام في الشجرة. ضيف أول قسم من الفورم فوق.
          </div>
        ) : (
          roots.map((node) => renderNode(node, 0))
        )}
      </div>
    </section>
  );
}
