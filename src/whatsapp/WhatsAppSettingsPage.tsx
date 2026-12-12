// إعدادات واتساب (Cloud API من ميتا).
// الصفحة دي بتخزن بيانات الاتصال وبتختبره. مفيش أي اتصال حقيقي غير لما الحقول
// تتملى، والشريط فوق بيقول الحقيقة: مش مربوط / مربوط.
import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabase";
import { SUPABASE_PUBLIC_URL_FALLBACK } from "../lib/supabasePublicConfig";
import type { DoorSession } from "../access/session";

type Settings = {
  id: string;
  phone_number_id: string | null;
  waba_id: string | null;
  access_token: string | null;
  app_secret: string | null;
  verify_token: string | null;
  display_number: string | null;
  connected_at: string | null;
  enabled: boolean;
};

const TEMPLATES = [
  {
    name: "order_confirmed",
    label: "تأكيد أوردر",
    body:
      "أهلًا {{1}}، أوردرك رقم {{2}} اتأكد وبنجهزه. هنكلمك لما يخرج للتوصيل.\n— تافيلا"
  },
  {
    name: "order_shipped",
    label: "تم الشحن / خرج للتوصيل",
    body: "أوردرك رقم {{1}} خرج للتوصيل ومعاه المندوب {{2}}.\n— تافيلا"
  },
  {
    name: "order_delivered",
    label: "أوردر وصل",
    body: "أوردرك رقم {{1}} وصل. شكرًا إنك بتشتري من تافيلا."
  },
  {
    name: "inquiry_reply",
    label: "رد على استفسار",
    body: "أهلًا {{1}}، وصلنا استفسارك وبنجاوبك حالًا.\n— تافيلا"
  },
  {
    name: "service_request_received",
    label: "استلام طلب خدمة",
    body:
      "طلب الخدمة {{1}} اتسجل. الفني هيكلمك على {{2}} في أقرب وقت.\n— تافيلا"
  }
];

const field: React.CSSProperties = {
  height: 38,
  borderRadius: 10,
  border: "1px solid #e7d8cc",
  padding: "0 10px",
  fontSize: 13,
  fontFamily: "inherit",
  background: "#fff",
  color: "#252525",
  width: "100%",
  minWidth: 0
};
const label: React.CSSProperties = { display: "grid", gap: 4, fontSize: 11.5, color: "#777777" };

export default function WhatsAppSettingsPage({
  session,
  onBack
}: {
  session?: Pick<DoorSession, "role"> | null;
  onBack?: () => void;
}) {
  const [row, setRow] = useState<Settings | null>(null);
  const [form, setForm] = useState({
    display_number: "",
    phone_number_id: "",
    waba_id: "",
    verify_token: "",
    access_token: "",
    app_secret: ""
  });
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [testResult, setTestResult] = useState<string>("");
  const [copied, setCopied] = useState("");
  const [sendingEnabled, setSendingEnabled] = useState(false);

  const load = useCallback(async () => {
    setBusy(true);
    const { data, error } = await supabase
      .from("whatsapp_settings")
      .select("*")
      .eq("id", "default")
      .maybeSingle();
    if (error) setNote("الإعدادات ماتقريتش: " + error.message);
    const settings = (data ?? null) as Settings | null;
    setRow(settings);
    setSendingEnabled(Boolean(settings?.enabled));
    setForm({
      display_number: settings?.display_number ?? "",
      phone_number_id: settings?.phone_number_id ?? "",
      waba_id: settings?.waba_id ?? "",
      verify_token: settings?.verify_token ?? "",
      // التوكن والسر مش بيتعرضوا تاني بعد الحفظ — بنبعتهم بس لو اتكتبوا من جديد.
      access_token: "",
      app_secret: ""
    });
    setBusy(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const connected = useMemo(
    () => Boolean(row?.phone_number_id && row?.access_token),
    [row]
  );

  const webhookUrl = useMemo(() => {
    const base =
      (import.meta as any)?.env?.VITE_SUPABASE_URL ||
      (import.meta as any)?.env?.VITE_PUBLIC_SUPABASE_URL ||
      SUPABASE_PUBLIC_URL_FALLBACK;
    return `${base}/functions/v1/whatsapp-webhook`;
  }, []);

  const save = async () => {
    setBusy(true);
    setNote("");
    const payload = {
      id: "default",
      display_number: form.display_number.trim() || null,
      phone_number_id: form.phone_number_id.trim() || null,
      waba_id: form.waba_id.trim() || null,
      verify_token: form.verify_token.trim() || null,
      access_token: form.access_token.trim() || row?.access_token || null,
      app_secret: form.app_secret.trim() || row?.app_secret || null,
      updated_at: new Date().toISOString()
    };
    const { error } = await supabase.from("whatsapp_settings").upsert(payload, { onConflict: "id" });
    if (error) {
      setNote("الحفظ فشل: " + error.message);
      setBusy(false);
      return;
    }
    setNote("الإعدادات اتحفظت.");
    await load();
    setBusy(false);
  };

  const test = async () => {
    setTestResult("");
    setNote("");
    const { data, error } = await supabase.functions.invoke("whatsapp-send", {
      body: { kind: "test" }
    });
    if (error) {
      // الدالة بترجع 503 لما الإعدادات ناقصة — بنقولها بالمصري بدل نص الخطأ الإنجليزي.
      let detail = "";
      try {
        const context = (error as any)?.context;
        if (context && typeof context.json === "function") {
          const payload = await context.json();
          detail = payload?.error || payload?.message || "";
        }
      } catch {
        /* مفيش تفاصيل إضافية */
      }
      if (detail === "not_configured") {
        setTestResult("لسه مفيش إعدادات — املى Phone number ID وAccess token واحفظ الأول.");
      } else {
        setTestResult("الاختبار مافيش: " + (detail || error.message));
      }
      return;
    }
    if (!data || !data.ok) {
      const message = data?.message || data?.error || "فشل غير معروف";
      const code = data?.code ? ` (كود ${data.code})` : "";
      setTestResult(`ميتا رفضت الاتصال: ${message}${code}`);
      return;
    }
    setTestResult(
      `الاتصال شغال — الرقم ${data.display_phone_number || "؟"} باسم ${data.verified_name || "؟"}` +
        (data.quality_rating ? ` · جودة ${data.quality_rating}` : "")
    );
  };

  const toggleSending = async () => {
    setNote("");
    const next = !sendingEnabled;
    const { error } = await supabase
      .from("whatsapp_settings")
      .update({ enabled: next, updated_at: new Date().toISOString() })
      .eq("id", "default");
    if (error) {
      setNote("التغيير ماحصلش: " + error.message);
      return;
    }
    setSendingEnabled(next);
    setNote(next ? "إرسال واتساب من السيرفر اتفعّل." : "الإرسال اتقفل — مفيش رسالة هتتبعت من السيرفر.");
    await load();
  };

  const copy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      setTimeout(() => setCopied(""), 1500);
    } catch {
      setCopied("");
    }
  };

  return (
    <section dir="rtl" style={{ padding: 16, display: "grid", gap: 14 }}>
      <header style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 18, color: "#111111" }}>إعدادات واتساب</h2>
          <p style={{ margin: "4px 0 0", fontSize: 12, color: "#777777" }}>
            Cloud API من ميتا{session?.role ? ` — ${session.role}` : ""}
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
          padding: "10px 12px",
          borderRadius: 12,
          fontSize: 12.5,
          fontWeight: 700,
          background: connected ? "#dcfce7" : "#fff0e5",
          color: connected ? "#14532d" : "#9a3412",
          border: `1px solid ${connected ? "#bbf7d0" : "#fdba74"}`
        }}
      >
        {connected
          ? "الإعدادات متملية — الوارد بيستقبل والصادر بيتبعت من الرقم ده."
          : "مش مربوط — لوحة المحادثات شغالة بوضع تجربة لحد ما الحقول تحت تتملى."}
      </div>

      <div
        style={{
          display: "grid",
          gap: 6,
          padding: "10px 12px",
          borderRadius: 12,
          border: "1px solid #f1e5dc",
          background: "#fff"
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <strong style={{ fontSize: 13, color: "#14532d" }}>تشغيل إرسال واتساب من السيرفر</strong>
          <button
            type="button"
            onClick={() => void toggleSending()}
            aria-pressed={sendingEnabled}
            style={{
              width: 46,
              height: 26,
              borderRadius: 999,
              border: "none",
              cursor: "pointer",
              background: sendingEnabled ? "#14532d" : "#e5e7eb",
              position: "relative",
              padding: 0
            }}
          >
            <span
              style={{
                position: "absolute",
                top: 3,
                [sendingEnabled ? "left" : "right"]: 3,
                width: 20,
                height: 20,
                borderRadius: "50%",
                background: "#fff",
                boxShadow: "0 1px 3px #0003"
              }}
            />
          </button>
        </div>
        <span style={{ fontSize: 11.5, color: "#777777", lineHeight: 1.8 }}>
          {sendingEnabled
            ? "مفعّل: الرسايل بتتبعت من السيرفر بالبيانات اللي تحت."
            : "مقفول: حتى لو البيانات متسجلة، مفيش أي رسالة بتتبعت من السيرفر. التفعيل قرارك لوحدك."}
        </span>
        <span style={{ fontSize: 11.5, color: "#9a3412", lineHeight: 1.8 }}>
          التفعيل محتاج كارت مسجل على حساب ميتا (حتى لو الاستخدام مجاني)، وأول ١٠٠٠ محادثة خدمة في الشهر مجانية بعدها بيتحسب.
        </span>
      </div>

      <div
        style={{
          display: "grid",
          gap: 10,
          padding: 12,
          borderRadius: 12,
          border: "1px solid #f1e5dc",
          background: "#fffaf6"
        }}
      >
        <strong style={{ fontSize: 13, color: "#14532d" }}>بيانات الاتصال</strong>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: 8 }}>
          <label style={label}>
            رقم المتجر الظاهر
            <input
              style={field}
              value={form.display_number}
              onChange={(event) => setForm({ ...form, display_number: event.target.value })}
              placeholder="01275763040"
              inputMode="tel"
            />
          </label>
          <label style={label}>
            Phone number ID
            <input
              style={field}
              value={form.phone_number_id}
              onChange={(event) => setForm({ ...form, phone_number_id: event.target.value })}
              placeholder="من لوحة ميتا"
            />
          </label>
          <label style={label}>
            WABA ID
            <input
              style={field}
              value={form.waba_id}
              onChange={(event) => setForm({ ...form, waba_id: event.target.value })}
              placeholder="WhatsApp Business Account ID"
            />
          </label>
          <label style={label}>
            Verify token (اللي هنحطه في ميتا)
            <input
              style={field}
              value={form.verify_token}
              onChange={(event) => setForm({ ...form, verify_token: event.target.value })}
              placeholder="نص سري من اختيارك"
            />
          </label>
          <label style={label}>
            Access token
            <input
              style={field}
              type="password"
              value={form.access_token}
              onChange={(event) => setForm({ ...form, access_token: event.target.value })}
              placeholder={row?.access_token ? "محفوظ — اكتب واحد جديد لو عايز تغيّره" : "لسه مش متسجل"}
            />
          </label>
          <label style={label}>
            App secret
            <input
              style={field}
              type="password"
              value={form.app_secret}
              onChange={(event) => setForm({ ...form, app_secret: event.target.value })}
              placeholder={row?.app_secret ? "محفوظ — اكتب واحد جديد لو عايز تغيّره" : "لسه مش متسجل"}
            />
          </label>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button
            type="button"
            onClick={() => void save()}
            disabled={busy}
            style={{
              height: 38,
              padding: "0 16px",
              borderRadius: 10,
              border: "none",
              background: busy ? "#f9a97a" : "#ea580c",
              color: "#fff",
              fontSize: 13,
              fontWeight: 800,
              fontFamily: "inherit",
              cursor: busy ? "default" : "pointer"
            }}
          >
            حفظ
          </button>
          <button
            type="button"
            onClick={() => void test()}
            style={{
              height: 38,
              padding: "0 16px",
              borderRadius: 10,
              border: "1px solid #d9c9bd",
              background: "#fff",
              color: "#14532d",
              fontSize: 13,
              fontWeight: 700,
              fontFamily: "inherit",
              cursor: "pointer"
            }}
          >
            اختبر الاتصال
          </button>
        </div>
        {note && <div style={{ fontSize: 12.5, color: "#14532d" }}>{note}</div>}
        {testResult && <div style={{ fontSize: 12.5, color: "#252525" }}>{testResult}</div>}
      </div>

      <div style={{ display: "grid", gap: 6, padding: 12, borderRadius: 12, border: "1px solid #f1e5dc", background: "#fff" }}>
        <strong style={{ fontSize: 13, color: "#14532d" }}>رابط الـWebhook اللي هيتحط في ميتا</strong>
        <code style={{ fontSize: 11.5, color: "#252525", direction: "ltr", wordBreak: "break-all" }}>
          {webhookUrl}
        </code>
        <div>
          <button
            type="button"
            onClick={() => void copy(webhookUrl, "hook")}
            style={{
              height: 32,
              padding: "0 12px",
              borderRadius: 9,
              border: "1px solid #d9c9bd",
              background: "#fff",
              color: "#14532d",
              fontSize: 12,
              fontWeight: 700,
              fontFamily: "inherit",
              cursor: "pointer"
            }}
          >
            {copied === "hook" ? "اتنسخ" : "انسخ الرابط"}
          </button>
        </div>
        <span style={{ fontSize: 11.5, color: "#777777", lineHeight: 1.7 }}>
          في ميتا: اضغط Verify and save بعد ما تحط نفس الـverify token اللي فوق، وبعدها اشترك في حدث
          <span style={{ direction: "ltr" }}> messages </span>
          عشان الرسايل توصل.
        </span>
      </div>

      <div style={{ display: "grid", gap: 8, padding: 12, borderRadius: 12, border: "1px solid #f1e5dc", background: "#fffaf6" }}>
        <strong style={{ fontSize: 13, color: "#14532d" }}>تمبليتس مقترحة للاعتماد (UTILITY · عربي)</strong>
        {TEMPLATES.map((template) => (
          <div
            key={template.name}
            style={{
              display: "grid",
              gap: 4,
              padding: "8px 10px",
              borderRadius: 10,
              background: "#fff",
              border: "1px solid #f1e5dc"
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "center" }}>
              <strong style={{ fontSize: 12.5, color: "#252525" }}>{template.label}</strong>
              <button
                type="button"
                onClick={() => void copy(template.body, template.name)}
                style={{
                  height: 28,
                  padding: "0 10px",
                  borderRadius: 8,
                  border: "1px solid #d9c9bd",
                  background: "#fff",
                  color: "#14532d",
                  fontSize: 11.5,
                  fontWeight: 700,
                  fontFamily: "inherit",
                  cursor: "pointer"
                }}
              >
                {copied === template.name ? "اتنسخ" : "انسخ"}
              </button>
            </div>
            <code style={{ fontSize: 11, color: "#777777", direction: "ltr" }}>{template.name}</code>
            <span style={{ fontSize: 12, color: "#252525", whiteSpace: "pre-wrap", lineHeight: 1.7 }}>
              {template.body}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
