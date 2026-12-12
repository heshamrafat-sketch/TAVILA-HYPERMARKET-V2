// «آخر الحركة»: رسايل واتساب، أوردرات، وطلبات خدمة في تخطيط واحد يتفتح بسرعة.
// فوق زرار تشغيل الإشعارات عشان الطلبات الجديدة تيجي على شاشة التليفون.
import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabase";
import type { DoorSession } from "../access/session";
import { enablePush, pushState, type PushState } from "../lib/push";

type Item = {
  id: string;
  kind: "whatsapp" | "order" | "service";
  title: string;
  detail: string;
  at: string;
  href?: string;
};

const fmt = (iso: string) => {
  const date = new Date(iso);
  const diff = Date.now() - date.getTime();
  const mins = Math.round(diff / 60000);
  if (mins < 1) return "الآن";
  if (mins < 60) return `قبل ${mins} دقيقة`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `قبل ${hours} ساعة`;
  return date.toLocaleString("ar-EG", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
};

const money = (n: number) =>
  `${Number(n || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} جنيه`;

const KIND_LABEL: Record<Item["kind"], string> = {
  whatsapp: "واتساب",
  order: "أوردر",
  service: "طلب خدمة"
};

const PUSH_TITLE: Record<PushState, string> = {
  granted: "الإشعارات مفعّلة",
  default: "شغّل الإشعارات",
  denied: "الإشعارات مرفوضة من المتصفح",
  needs_install_ios: "على الآيفون: أضف تافيلا للشاشة الرئيسية الأول",
  unsupported_browser: "المتصفح ده مش بيدعم الإشعارات",
  no_key: "الإشعارات مش متظبطة من السيرفر"
};

const PUSH_REASON: Record<PushState, string> = {
  granted: "أي أوردر جديد أو رسالة واتساب هتوصلك على شاشة التليفون حتى لو مقفول.",
  default: "دوس «تشغيل الإشعارات» ووافق على الإذن، وهتوصلك الأوردرات والرسايل أول ما تدخل.",
  denied: "الإذن مرفوض. افتح إعدادات المتصفح ← إعدادات الموقع ← الإشعارات، واسمح لتافيلا، وبعدها ارجع هنا.",
  needs_install_ios:
    "آيفون مش بيدعم الإشعارات من تاب Safari. اضغط زر المشاركة ← «إضافة إلى الشاشة الرئيسية»، وافتح تافيلا من الأيقونة، وبعدها شغّل الإشعارات من هنا (iOS 16.4 أو أحدث).",
  unsupported_browser: "جرّب Chrome على أندرويد، أو Safari على آيفون بعد إضافة الموقع للشاشة الرئيسية.",
  no_key: "مفتاح الإشعارات مش متحمّل في النسخة اللي فاتحة. حدّث الصفحة، ولو فضلت المشكلة قوللي."
};

const KIND_COLOR: Record<Item["kind"], { bg: string; fg: string }> = {
  whatsapp: { bg: "#dcfce7", fg: "#14532d" },
  order: { bg: "#fff0e5", fg: "#9a3412" },
  service: { bg: "#eef2ff", fg: "#3730a3" }
};

export default function ActivityPage({
  session,
  onBack
}: {
  session?: Pick<DoorSession, "role"> | null;
  onBack?: () => void;
}) {
  const [items, setItems] = useState<Item[]>([]);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const [state, setState] = useState<PushState>(() => pushState());
  const [signedIn, setSignedIn] = useState<boolean | null>(null);

  const load = useCallback(async () => {
    setBusy(true);
    const [messages, orders, services] = await Promise.all([
      supabase
        .from("whatsapp_messages")
        .select("id, body, direction, created_at, conversation_id")
        .order("created_at", { ascending: false })
        .limit(20),
      supabase
        .from("orders")
        .select("id, status, customer_name, products_total, created_at")
        .order("created_at", { ascending: false })
        .limit(20),
      supabase
        .from("service_requests")
        .select("id, ref, trade, customer_name, status, created_at")
        .order("created_at", { ascending: false })
        .limit(20)
    ]);

    const merged: Item[] = [];
    for (const row of (messages.data ?? []) as any[]) {
      merged.push({
        id: `wa-${row.id}`,
        kind: "whatsapp",
        title: row.direction === "in" ? "رسالة واتساب واردة" : "رسالة واتساب صادرة",
        detail: String(row.body || "").slice(0, 120),
        at: row.created_at
      });
    }
    for (const row of (orders.data ?? []) as any[]) {
      merged.push({
        id: `or-${row.id}`,
        kind: "order",
        title: `أوردر ${row.customer_name || "عميل"} — ${row.status || ""}`,
        detail: money(Number(row.products_total || 0)),
        at: row.created_at
      });
    }
    for (const row of (services.data ?? []) as any[]) {
      merged.push({
        id: `sv-${row.id}`,
        kind: "service",
        title: `طلب خدمة ${row.ref} — ${row.trade}`,
        detail: `${row.customer_name || ""} · ${row.status || ""}`,
        at: row.created_at
      });
    }
    merged.sort((a, b) => (a.at < b.at ? 1 : -1));
    setItems(merged.slice(0, 40));
    setBusy(false);
  }, []);

  useEffect(() => {
    void load();
    void supabase.auth.getSession().then(({ data }) => setSignedIn(Boolean(data.session)));
  }, [load]);

  const ask = async () => {
    setNote("");
    const result = await enablePush();
    setState(pushState());
    if (result.ok) setNote("الإشعارات شغالة — هتوصلك على التليفون.");
    else if (result.reason === "denied") setNote("الإذن مرفوض من المتصفح — فعّله من إعدادات الموقع.");
    else if (result.reason === "unsupported") setNote("المتصفح ده مش بيدعم الإشعارات.");
    else setNote("مش قادر أشغّل الإشعارات: " + (result.reason || "سبب غير معروف"));
  };

  const counts = useMemo(() => {
    return {
      whatsapp: items.filter((item) => item.kind === "whatsapp").length,
      orders: items.filter((item) => item.kind === "order").length,
      services: items.filter((item) => item.kind === "service").length
    };
  }, [items]);

  return (
    <section dir="rtl" style={{ padding: 16, display: "grid", gap: 12 }}>
      <header style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 18, color: "#111111" }}>آخر الحركة</h2>
          <p style={{ margin: "4px 0 0", fontSize: 12, color: "#777777" }}>
            رسايل وأوردرات وطلبات خدمة في مكان واحد
            {session?.role ? ` — ${session.role}` : ""}
          </p>
        </div>
        {onBack && (
          <button type="button" onClick={onBack} className="tavila-view-all">
            رجوع
          </button>
        )}
      </header>

      <div
        style={{
          display: "grid",
          gap: 8,
          padding: "10px 12px",
          borderRadius: 12,
          border: "1px solid #f1e5dc",
          background: "#fffaf6"
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <strong style={{ fontSize: 12.5, color: state === "granted" ? "#14532d" : "#9a3412" }}>
            {PUSH_TITLE[state]}
          </strong>
          <button
            type="button"
            onClick={() => void ask()}
            style={{
              height: 34,
              padding: "0 14px",
              borderRadius: 10,
              border: state === "granted" ? "1px solid #bbf7d0" : "none",
              background: state === "granted" ? "#dcfce7" : "#ea580c",
              color: state === "granted" ? "#14532d" : "#fff",
              fontSize: 12.5,
              fontWeight: 800,
              fontFamily: "inherit",
              cursor: "pointer",
              whiteSpace: "nowrap"
            }}
          >
            {state === "granted" ? "اختبار" : "تشغيل الإشعارات"}
          </button>
        </div>
        <span style={{ fontSize: 11.5, color: "#777777", lineHeight: 1.7 }}>
          {PUSH_REASON[state]}
        </span>
      </div>

      {note && <div style={{ fontSize: 12.5, color: "#14532d" }}>{note}</div>}

      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
        <span style={{ fontSize: 11.5, padding: "3px 9px", borderRadius: 999, background: "#dcfce7", color: "#14532d", fontWeight: 700 }}>
          واتساب {counts.whatsapp}
        </span>
        <span style={{ fontSize: 11.5, padding: "3px 9px", borderRadius: 999, background: "#fff0e5", color: "#9a3412", fontWeight: 700 }}>
          أوردرات {counts.orders}
        </span>
        <span style={{ fontSize: 11.5, padding: "3px 9px", borderRadius: 999, background: "#eef2ff", color: "#3730a3", fontWeight: 700 }}>
          خدمات {counts.services}
        </span>
        <button
          type="button"
          onClick={() => void load()}
          style={{
            fontSize: 11.5,
            padding: "3px 10px",
            borderRadius: 999,
            border: "1px solid #d9c9bd",
            background: "#fff",
            color: "#14532d",
            fontWeight: 700,
            fontFamily: "inherit",
            cursor: "pointer"
          }}
        >
          تحديث
        </button>
      </div>

      <div style={{ display: "grid", gap: 8 }}>
        {items.length === 0 && (
          <div style={{ padding: 16, borderRadius: 12, border: "1px solid #f1e5dc", background: "#fff", fontSize: 12.5, color: "#777777", textAlign: "center" }}>
            {busy
              ? "بيحمّل…"
              : signedIn === false
                ? "عشان تشوف الحركة هنا، سجّل دخول بحساب الموظف من بوابة الدخول (/enter/admin أو /enter/manager). الإشعارات شغالة من غير تسجيل."
                : "مفيش حركة لسه. أول رسالة أو أوردر هيظهر هنا."}
          </div>
        )}
        {items.map((item) => (
          <div
            key={item.id}
            style={{
              display: "grid",
              gap: 3,
              padding: "10px 12px",
              borderRadius: 12,
              border: "1px solid #f1e5dc",
              background: "#fff"
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "center" }}>
              <span
                style={{
                  fontSize: 10.5,
                  fontWeight: 800,
                  padding: "2px 8px",
                  borderRadius: 999,
                  background: KIND_COLOR[item.kind].bg,
                  color: KIND_COLOR[item.kind].fg
                }}
              >
                {KIND_LABEL[item.kind]}
              </span>
              <span style={{ fontSize: 10.5, color: "#9a9a9a" }}>{fmt(item.at)}</span>
            </div>
            <strong style={{ fontSize: 12.5, color: "#252525" }}>{item.title}</strong>
            <span style={{ fontSize: 11.5, color: "#777777", lineHeight: 1.6 }}>{item.detail}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
