import { useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabase";
import { productImageUrl } from "../lib/supabase";
import type {
  WaAutoRule,
  WaConversation,
  WaCustomerSummary,
  WaMessage,
  WaQuickReply,
  WaRuleKind
} from "./whatsappTypes";

/**
 * صفحة واتس في اللوحة.
 *
 * الحقيقة المهمة: مفيش ربط بواتساب بزنس API لحد دلوقتي. الصفحة شغالة في
 * «وضع تجربة» — محادثات ورسائل محاكاة، وكل حاجة بتتكتب في جداول
 * whatsapp_* في الداتابيز. الشريط الأعلى بيقول ده صريح، ومش بيدّعي اتصال.
 *
 * اللي شغال فعلاً:
 *  - المحادثات والرسائل بتتقرا من whatsapp_conversations / whatsapp_messages.
 *  - الردود الجاهزة وقواعد الرد الآلي بيتضافوا ويتعدّلوا ويتوقفوا (محفوظين في الداتابيز).
 *  - البحث في الكتالوج الحقيقي وإرسال المنتج ككارت جوه المحادثة.
 *  - ملخص العميل (عدد أوردراته وقيمتها) من جدول orders بالرقم.
 *
 * اللي لسه محتاج توصيل: إرسال الرسائل فعليًا على واتساب، واستقبال الوارد.
 */

const DEMO_PHONE_A = "01000000001";
const DEMO_PHONE_B = "01000000002";

const demoConversations: WaConversation[] = [
  {
    id: "wa-demo-1",
    customerPhone: DEMO_PHONE_A,
    customerName: "عميل تجربة أ",
    lastMessage: "عايز أعرف سعر الزيت النهاردة",
    lastMessageAt: new Date(Date.now() - 6 * 60000).toISOString(),
    unreadCount: 2
  },
  {
    id: "wa-demo-2",
    customerPhone: DEMO_PHONE_B,
    customerName: "عميل تجربة ب",
    lastMessage: "الأوردر وصل، شكرًا",
    lastMessageAt: new Date(Date.now() - 95 * 60000).toISOString(),
    unreadCount: 0
  }
];

const demoMessages: WaMessage[] = [
  {
    id: "wa-msg-1",
    conversationId: "wa-demo-1",
    direction: "in",
    body: "مساء الخير، عايز أعرف سعر الزيت النهاردة",
    at: new Date(Date.now() - 8 * 60000).toISOString()
  },
  {
    id: "wa-msg-2",
    conversationId: "wa-demo-1",
    direction: "out",
    body: "أهلًا بيك. سعر اليوم بيتأكد من الفرع قبل التجهيز، وبعتلك المنتج هنا.",
    at: new Date(Date.now() - 6 * 60000).toISOString()
  },
  {
    id: "wa-msg-3",
    conversationId: "wa-demo-2",
    direction: "in",
    body: "الأوردر وصل، شكرًا",
    at: new Date(Date.now() - 95 * 60000).toISOString()
  }
];

const demoQuickReplies: WaQuickReply[] = [
  { id: "qr-1", title: "ترحيب", body: "أهلًا بيك في تافيلا 👋 تحب نساعدك في إيه؟", active: true },
  { id: "qr-2", title: "التوصيل", body: "التوصيل بيبدأ من 15 جنيه حسب المنطقة، ووقت التجهيز من ساعة لساعتين.", active: true },
  { id: "qr-3", title: "تأكيد أوردر", body: "تمام، أوردرك اتسجل. هنكلمك لتأكيد العنوان قبل الخروج.", active: true }
];

const demoRules: WaAutoRule[] = [
  { id: "rule-1", kind: "welcome", keyword: "", reply: "أهلًا بيك في تافيلا 👋 اكتب اللي محتاجه وأول ما نوصل نرد عليك.", active: true },
  { id: "rule-2", kind: "off_hours", keyword: "", reply: "إحنا بره ساعات العمل دلوقتي (9ص–11م). هنرد عليك أول ما نفتح.", active: true },
  { id: "rule-3", kind: "keyword", keyword: "سعر", reply: "الأسعار المعروضة على الموقع هي أسعار اليوم، وبتتأكد من الفرع قبل التجهيز.", active: true },
  { id: "rule-4", kind: "keyword", keyword: "توصيل", reply: "التوصيل حسب المنطقة، وبيظهرلك الرسم قبل تأكيد الأوردر.", active: true },
  { id: "rule-5", kind: "keyword", keyword: "شكوى", reply: "آسفين على التجربة. اكتبلنا رقم الأوردر وهنحول الشكوى للمسؤول حالًا.", active: true }
];

const ruleKindLabel: Record<WaRuleKind, string> = {
  welcome: "أول رسالة",
  off_hours: "خارج ساعات العمل",
  keyword: "كلمة مفتاحية"
};

const money = (value: number): string => `${value.toFixed(2)} جنيه`;

const timeOf = (iso: string): string => {
  const date = new Date(iso);
  return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
};

type CatalogHit = { id: string; name: string; size: string; price: number; image: string };

export default function WhatsAppPage() {
  const [conversations, setConversations] = useState<WaConversation[]>(demoConversations);
  const [messages, setMessages] = useState<WaMessage[]>(demoMessages);
  const [quickReplies, setQuickReplies] = useState<WaQuickReply[]>(demoQuickReplies);
  const [rules, setRules] = useState<WaAutoRule[]>(demoRules);
  const [activeId, setActiveId] = useState<string>(demoConversations[0].id);
  const [draft, setDraft] = useState("");
  const [search, setSearch] = useState("");
  const [hits, setHits] = useState<CatalogHit[]>([]);
  const [customer, setCustomer] = useState<WaCustomerSummary | null>(null);
  const [newReply, setNewReply] = useState({ title: "", body: "" });
  const [newRule, setNewRule] = useState<{ kind: WaRuleKind; keyword: string; reply: string }>({
    kind: "keyword",
    keyword: "",
    reply: ""
  });
  const [showRules, setShowRules] = useState(false);
  const [dbNote, setDbNote] = useState<string>("");

  const active = conversations.find((row) => row.id === activeId) || conversations[0];
  const activeMessages = useMemo(
    () => messages.filter((row) => row.conversationId === active?.id),
    [messages, active?.id]
  );

  /* ── تحميل من الداتابيز (لو الجداول فيها بيانات) ── */
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const [conv, msgs, qr, rl] = await Promise.all([
          supabase.from("whatsapp_conversations").select("*").order("last_message_at", { ascending: false }).limit(50),
          supabase.from("whatsapp_messages").select("*").order("created_at", { ascending: true }).limit(500),
          supabase.from("whatsapp_quick_replies").select("*").order("sort_order", { ascending: true }).limit(50),
          supabase.from("whatsapp_auto_rules").select("*").order("sort_order", { ascending: true }).limit(50)
        ]);
        if (!alive) return;
        if (conv.data?.length) {
          setConversations(
            conv.data.map((row: any) => ({
              id: String(row.id),
              customerPhone: String(row.customer_phone || ""),
              customerName: String(row.customer_name || "عميل"),
              lastMessage: String(row.last_message || ""),
              lastMessageAt: String(row.last_message_at || new Date().toISOString()),
              unreadCount: Number(row.unread_count || 0)
            }))
          );
          setActiveId(String(conv.data[0].id));
        }
        if (msgs.data?.length) {
          setMessages(
            msgs.data.map((row: any) => ({
              id: String(row.id),
              conversationId: String(row.conversation_id),
              direction: row.direction === "out" ? "out" : "in",
              body: String(row.body || ""),
              at: String(row.created_at || new Date().toISOString())
            }))
          );
        }
        if (qr.data?.length) {
          setQuickReplies(
            qr.data.map((row: any) => ({
              id: String(row.id),
              title: String(row.title || ""),
              body: String(row.body || ""),
              active: row.active !== false
            }))
          );
        }
        if (rl.data?.length) {
          setRules(
            rl.data.map((row: any) => ({
              id: String(row.id),
              kind: (row.rule_type as WaRuleKind) || "keyword",
              keyword: String(row.keyword || ""),
              reply: String(row.reply || ""),
              active: row.active !== false
            }))
          );
        }
        setDbNote(conv.data?.length ? "البيانات من الداتابيز" : "مفيش محادثات محفوظة — الوضع تجريبي");
      } catch {
        if (alive) setDbNote("تعذر قراءة الجداول — الوضع تجريبي");
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  /* ── ملخص العميل وأوردراته بالرقم ── */
  useEffect(() => {
    let alive = true;
    const phone = active?.customerPhone;
    if (!phone) return;
    (async () => {
      try {
        const { data } = await supabase
          .from("orders")
          .select("id,customer_name,customer_phone,products_total,created_at")
          .eq("customer_phone", phone)
          .order("created_at", { ascending: false })
          .limit(20);
        if (!alive) return;
        const rows = data || [];
        setCustomer({
          name: active?.customerName || rows[0]?.customer_name || "عميل",
          phone,
          ordersCount: rows.length,
          ordersValue: rows.reduce((sum: number, row: any) => sum + Number(row.products_total || 0), 0),
          lastOrderId: rows[0]?.id ? String(rows[0].id) : ""
        });
      } catch {
        if (alive)
          setCustomer({
            name: active?.customerName || "عميل",
            phone,
            ordersCount: 0,
            ordersValue: 0,
            lastOrderId: ""
          });
      }
    })();
    return () => {
      alive = false;
    };
  }, [active?.customerPhone, active?.customerName]);

  /* ── بحث الكتالوج ── */
  useEffect(() => {
    const term = search.trim();
    if (term.length < 2) {
      setHits([]);
      return;
    }
    let alive = true;
    const timer = window.setTimeout(async () => {
      try {
        const { data } = await supabase
          .from("catalog_products")
          .select("id,name,size,price,image")
          .ilike("name", `%${term}%`)
          .gt("price", 0)
          .limit(8);
        if (!alive) return;
        setHits(
          (data || []).map((row: any) => ({
            id: String(row.id),
            name: String(row.name || ""),
            size: String(row.size || ""),
            price: Number(row.price || 0),
            image: productImageUrl(row.image) || ""
          }))
        );
      } catch {
        if (alive) setHits([]);
      }
    }, 350);
    return () => {
      alive = false;
      window.clearTimeout(timer);
    };
  }, [search]);

  const pushMessage = (message: WaMessage) => {
    setMessages((prev) => [...prev, message]);
    setConversations((prev) =>
      prev.map((row) =>
        row.id === message.conversationId
          ? { ...row, lastMessage: message.body || "منتج", lastMessageAt: message.at, unreadCount: 0 }
          : row
      )
    );
  };

  const sendText = () => {
    const body = draft.trim();
    if (!body || !active) return;
    pushMessage({
      id: `local-${Date.now()}`,
      conversationId: active.id,
      direction: "out",
      body,
      at: new Date().toISOString()
    });
    setDraft("");
  };

  const sendProduct = (hit: CatalogHit) => {
    if (!active) return;
    pushMessage({
      id: `local-${Date.now()}`,
      conversationId: active.id,
      direction: "out",
      body: hit.name,
      product: { id: hit.id, name: hit.name, size: hit.size, price: hit.price, image: hit.image },
      at: new Date().toISOString()
    });
    setSearch("");
    setHits([]);
  };

  const addQuickReply = async () => {
    const title = newReply.title.trim();
    const body = newReply.body.trim();
    if (!title || !body) return;
    const id = `qr-${Date.now()}`;
    setQuickReplies((prev) => [...prev, { id, title, body, active: true }]);
    setNewReply({ title: "", body: "" });
    try {
      await supabase.from("whatsapp_quick_replies").insert({ id, title, body, active: true });
    } catch {
      setDbNote("الرد اتضاف في الصفحة، لكن حفظه في الداتابيز فشل");
    }
  };

  const toggleQuickReply = async (id: string) => {
    setQuickReplies((prev) =>
      prev.map((row) => (row.id === id ? { ...row, active: !row.active } : row))
    );
    const next = quickReplies.find((row) => row.id === id);
    if (next) {
      try {
        await supabase.from("whatsapp_quick_replies").update({ active: !next.active }).eq("id", id);
      } catch {
        setDbNote("تغيير حالة الرد ما اتحفظش في الداتابيز");
      }
    }
  };

  const addRule = async () => {
    const reply = newRule.reply.trim();
    if (!reply) return;
    if (newRule.kind === "keyword" && !newRule.keyword.trim()) return;
    const id = `rule-${Date.now()}`;
    const rule: WaAutoRule = {
      id,
      kind: newRule.kind,
      keyword: newRule.keyword.trim(),
      reply,
      active: true
    };
    setRules((prev) => [...prev, rule]);
    setNewRule({ kind: "keyword", keyword: "", reply: "" });
    try {
      await supabase.from("whatsapp_auto_rules").insert({
        id,
        rule_type: rule.kind,
        keyword: rule.keyword,
        reply: rule.reply,
        active: true
      });
    } catch {
      setDbNote("القاعدة اتضافت في الصفحة، لكن حفظها في الداتابيز فشل");
    }
  };

  const toggleRule = async (id: string) => {
    const rule = rules.find((row) => row.id === id);
    setRules((prev) => prev.map((row) => (row.id === id ? { ...row, active: !row.active } : row)));
    if (rule) {
      try {
        await supabase.from("whatsapp_auto_rules").update({ active: !rule.active }).eq("id", id);
      } catch {
        setDbNote("تغيير حالة القاعدة ما اتحفظش في الداتابيز");
      }
    }
  };

  const draftOrderValue = activeMessages
    .filter((row) => row.product)
    .reduce((sum, row) => sum + (row.product?.price || 0), 0);

  return (
    <section dir="rtl" className="space-y-3">
      {/* شريط الحالة: مش متصل */}
      <div className="rounded-2xl border border-tavila-orange bg-tavila-orange-light p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <strong className="block text-sm font-black text-tavila-text">
              مش متصل — اربط رقم المتجر
            </strong>
            <p className="text-[11px] text-tavila-text/80 mt-0.5">
              الصفحة شغالة في وضع تجربة. مفيش رسائل بتخرج على واتساب لحد ما رقم المتجر يتوصل بـWhatsApp Business API.
            </p>
          </div>
          <button
            type="button"
            disabled
            className="text-[11px] font-black px-3 py-2 rounded-xl bg-white border border-tavila-orange text-tavila-orange-dark opacity-70 cursor-not-allowed"
          >
            اربط الرقم (قريبًا)
          </button>
        </div>
        {dbNote && <p className="text-[10px] text-tavila-text/60 mt-1">{dbNote}</p>}
      </div>

      <div className="grid gap-3 lg:grid-cols-[300px_1fr]">
        {/* قايمة المحادثات */}
        <div className="bg-white border border-tavila-border rounded-2xl overflow-hidden">
          <div className="px-3 py-2 border-b border-tavila-border flex items-center justify-between">
            <strong className="text-xs font-black">المحادثات</strong>
            <span className="text-[10px] text-tavila-text/60">{conversations.length}</span>
          </div>
          <ul className="divide-y divide-tavila-border max-h-[520px] overflow-y-auto">
            {conversations.map((row) => (
              <li key={row.id}>
                <button
                  type="button"
                  onClick={() => setActiveId(row.id)}
                  className={`w-full text-right px-3 py-2.5 flex items-start gap-2 ${
                    row.id === active?.id ? "bg-tavila-orange-light" : "bg-white"
                  }`}
                >
                  <span className="flex-1 min-w-0">
                    <span className="flex items-center gap-1.5">
                      <strong className="text-[12px] font-black truncate">{row.customerName}</strong>
                      {row.unreadCount > 0 && (
                        <span className="text-[9px] font-black bg-tavila-orange text-white rounded-full px-1.5 py-0.5">
                          {row.unreadCount}
                        </span>
                      )}
                    </span>
                    <span className="block text-[11px] text-tavila-text/70 truncate mt-0.5">
                      {row.lastMessage}
                    </span>
                    <span className="block text-[9px] text-tavila-text/45 mt-0.5" dir="ltr">
                      {timeOf(row.lastMessageAt)} · {row.customerPhone}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* المحادثة */}
        <div className="bg-white border border-tavila-border rounded-2xl flex flex-col min-h-[520px]">
          <div className="px-3 py-2 border-b border-tavila-border flex flex-wrap items-center justify-between gap-2">
            <div>
              <strong className="text-sm font-black">{customer?.name || active?.customerName}</strong>
              <span className="block text-[10px] text-tavila-text/60" dir="ltr">
                {active?.customerPhone}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold text-tavila-text/70">
                {customer ? `${customer.ordersCount} أوردر · ${money(customer.ordersValue)}` : "—"}
              </span>
              <button
                type="button"
                disabled={!customer?.lastOrderId}
                className={`text-[10px] font-black px-2.5 py-1.5 rounded-lg border ${
                  customer?.lastOrderId
                    ? "border-tavila-green text-tavila-green bg-tavila-green-soft"
                    : "border-tavila-border text-tavila-text/40 bg-tavila-bg cursor-not-allowed"
                }`}
              >
                فتح آخر أوردر
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-3 py-3 space-y-2 bg-tavila-bg/40 max-h-[360px]">
            {activeMessages.map((row) => (
              <div key={row.id} className={`flex ${row.direction === "out" ? "justify-start" : "justify-end"}`}>
                <div
                  className={`max-w-[85%] rounded-2xl px-3 py-2 text-[12px] leading-relaxed border ${
                    row.direction === "out"
                      ? "bg-tavila-green-soft border-tavila-green-soft"
                      : "bg-white border-tavila-border"
                  }`}
                >
                  {row.product ? (
                    <div className="flex items-center gap-2">
                      {row.product.image ? (
                        <img
                          src={row.product.image}
                          alt={row.product.name}
                          className="w-12 h-12 rounded-lg object-contain bg-white border border-tavila-border"
                        />
                      ) : null}
                      <span>
                        <strong className="block text-[12px] font-black">{row.product.name}</strong>
                        <span className="block text-[10px] text-tavila-text/60">{row.product.size}</span>
                        <span className="block text-[12px] font-black text-tavila-green">
                          {money(row.product.price)}
                        </span>
                      </span>
                    </div>
                  ) : (
                    row.body
                  )}
                  <span className="block text-[9px] text-tavila-text/40 mt-1" dir="ltr">
                    {timeOf(row.at)}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* أدوات: بحث الكتالوج + الردود الجاهزة + الأوردر */}
          <div className="border-t border-tavila-border p-2 space-y-2">
            <div className="flex gap-2">
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="ابحث في الكتالوج وابعت المنتج ككارت…"
                className="flex-1 text-[12px] px-3 py-2 rounded-xl border border-tavila-border bg-white"
              />
              <button
                type="button"
                disabled={draftOrderValue <= 0}
                className={`text-[11px] font-black px-3 py-2 rounded-xl border ${
                  draftOrderValue > 0
                    ? "border-tavila-green text-tavila-green bg-tavila-green-soft"
                    : "border-tavila-border text-tavila-text/40 bg-tavila-bg cursor-not-allowed"
                }`}
                title="يبني أوردر من المنتجات اللي اتبعتت في المحادثة"
              >
                إنشاء أوردر ({money(draftOrderValue)})
              </button>
            </div>

            {hits.length > 0 && (
              <div className="border border-tavila-border rounded-xl divide-y divide-tavila-border max-h-40 overflow-y-auto bg-white">
                {hits.map((hit) => (
                  <button
                    key={hit.id}
                    type="button"
                    onClick={() => sendProduct(hit)}
                    className="w-full flex items-center gap-2 px-2 py-1.5 text-right hover:bg-tavila-orange-light"
                  >
                    {hit.image ? (
                      <img src={hit.image} alt={hit.name} className="w-8 h-8 object-contain rounded" />
                    ) : null}
                    <span className="flex-1 min-w-0">
                      <span className="block text-[11px] font-bold truncate">{hit.name}</span>
                      <span className="block text-[9px] text-tavila-text/60">
                        {hit.size} · {money(hit.price)}
                      </span>
                    </span>
                    <span className="text-[10px] font-black text-tavila-orange">ابعت</span>
                  </button>
                ))}
              </div>
            )}

            <div className="flex flex-wrap gap-1.5">
              {quickReplies
                .filter((row) => row.active)
                .map((row) => (
                  <button
                    key={row.id}
                    type="button"
                    onClick={() => setDraft(row.body)}
                    className="text-[10px] font-bold px-2 py-1 rounded-full border border-tavila-border bg-white text-tavila-text/80"
                  >
                    {row.title}
                  </button>
                ))}
            </div>

            <div className="flex gap-2">
              <input
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") sendText();
                }}
                placeholder="اكتب رسالة…"
                className="flex-1 text-[12px] px-3 py-2 rounded-xl border border-tavila-border bg-white"
              />
              <button
                type="button"
                onClick={sendText}
                className="text-[12px] font-black px-4 py-2 rounded-xl bg-tavila-green text-white"
              >
                إرسال
              </button>
            </div>
            <p className="text-[9px] text-tavila-text/50">
              الإرسال بيظهر في المحادثة هنا فقط — مفيش رسالة بتخرج على واتساب لحد ما الرقم يتوصل.
            </p>
          </div>
        </div>
      </div>

      {/* الردود الجاهزة وقواعد الرد الآلي */}
      <div className="grid gap-3 lg:grid-cols-2">
        <div className="bg-white border border-tavila-border rounded-2xl p-3">
          <strong className="block text-xs font-black mb-2">الردود الجاهزة</strong>
          <ul className="space-y-1.5 mb-2">
            {quickReplies.map((row) => (
              <li key={row.id} className="flex items-start gap-2 border border-tavila-border rounded-xl px-2 py-1.5">
                <span className="flex-1 min-w-0">
                  <strong className="block text-[11px] font-black">{row.title}</strong>
                  <span className="block text-[10px] text-tavila-text/70">{row.body}</span>
                </span>
                <button
                  type="button"
                  onClick={() => toggleQuickReply(row.id)}
                  className={`text-[9px] font-black px-2 py-1 rounded-lg border ${
                    row.active
                      ? "border-tavila-green text-tavila-green bg-tavila-green-soft"
                      : "border-tavila-border text-tavila-text/50 bg-tavila-bg"
                  }`}
                >
                  {row.active ? "مفعّل" : "متوقف"}
                </button>
              </li>
            ))}
          </ul>
          <div className="grid gap-1.5">
            <input
              value={newReply.title}
              onChange={(event) => setNewReply((prev) => ({ ...prev, title: event.target.value }))}
              placeholder="عنوان الرد"
              className="text-[11px] px-2 py-1.5 rounded-lg border border-tavila-border"
            />
            <textarea
              value={newReply.body}
              onChange={(event) => setNewReply((prev) => ({ ...prev, body: event.target.value }))}
              placeholder="نص الرد"
              rows={2}
              className="text-[11px] px-2 py-1.5 rounded-lg border border-tavila-border"
            />
            <button
              type="button"
              onClick={addQuickReply}
              className="text-[11px] font-black px-3 py-1.5 rounded-lg bg-tavila-orange text-white"
            >
              إضافة رد
            </button>
          </div>
        </div>

        <div className="bg-white border border-tavila-border rounded-2xl p-3">
          <div className="flex items-center justify-between mb-2">
            <strong className="text-xs font-black">الرد الآلي</strong>
            <button
              type="button"
              onClick={() => setShowRules((prev) => !prev)}
              className="text-[10px] font-bold px-2 py-1 rounded-lg border border-tavila-border"
            >
              {showRules ? "إخفاء القواعد" : "إدارة القواعد"}
            </button>
          </div>
          <ul className="space-y-1.5">
            {rules.map((row) => (
              <li key={row.id} className="flex items-start gap-2 border border-tavila-border rounded-xl px-2 py-1.5">
                <span className="flex-1 min-w-0">
                  <strong className="block text-[11px] font-black">
                    {ruleKindLabel[row.kind]}
                    {row.kind === "keyword" && row.keyword ? ` · «${row.keyword}»` : ""}
                  </strong>
                  <span className="block text-[10px] text-tavila-text/70">{row.reply}</span>
                </span>
                <button
                  type="button"
                  onClick={() => toggleRule(row.id)}
                  className={`text-[9px] font-black px-2 py-1 rounded-lg border ${
                    row.active
                      ? "border-tavila-green text-tavila-green bg-tavila-green-soft"
                      : "border-tavila-border text-tavila-text/50 bg-tavila-bg"
                  }`}
                >
                  {row.active ? "مفعّل" : "متوقف"}
                </button>
              </li>
            ))}
          </ul>

          {showRules && (
            <div className="grid gap-1.5 mt-2 border-t border-tavila-border pt-2">
              <select
                value={newRule.kind}
                onChange={(event) =>
                  setNewRule((prev) => ({ ...prev, kind: event.target.value as WaRuleKind }))
                }
                className="text-[11px] px-2 py-1.5 rounded-lg border border-tavila-border"
              >
                <option value="welcome">أول رسالة</option>
                <option value="off_hours">خارج ساعات العمل</option>
                <option value="keyword">كلمة مفتاحية</option>
              </select>
              {newRule.kind === "keyword" && (
                <input
                  value={newRule.keyword}
                  onChange={(event) => setNewRule((prev) => ({ ...prev, keyword: event.target.value }))}
                  placeholder="الكلمة (سعر، أوردر، توصيل، شكوى…)"
                  className="text-[11px] px-2 py-1.5 rounded-lg border border-tavila-border"
                />
              )}
              <textarea
                value={newRule.reply}
                onChange={(event) => setNewRule((prev) => ({ ...prev, reply: event.target.value }))}
                placeholder="نص الرد الآلي"
                rows={2}
                className="text-[11px] px-2 py-1.5 rounded-lg border border-tavila-border"
              />
              <button
                type="button"
                onClick={addRule}
                className="text-[11px] font-black px-3 py-1.5 rounded-lg bg-tavila-green text-white"
              >
                إضافة قاعدة
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
