// حسابات الدخول لكل دور. رمز الدخول لا يُخزَّن كنص صريح: نخزّن بصمة
// SHA-256 مأخوذة من (معرّف الحساب + رمز الدخول)، ويتم التحقق في المتصفح.
import type { DoorRole } from "./roles";

// دور جوه اللوحة مختلف عن دور البوابة: حساب الكول سنتر بيدخل من باب الأدمن
// بكوده، لكن جوه اللوحة بيشوف التشغيل والطلبات بس.
export type PanelRole = "CALL_CENTER";

export interface AccessAccount {
  id: string;
  name: string;
  role: DoorRole;
  jobTitle: string;
  codeHash: string;
  panelRole?: PanelRole;
  // نطاق الحساب: محافظات الحساب. فاضي = كل المحافظات، للمدير العام وحده.
  governorateIds?: string[];
}

export const ACCESS_ACCOUNTS: AccessAccount[] = [
  { id: "gm-1", name: "هشام رأفت", role: "GM", jobTitle: "المدير العام", codeHash: "0e584796b6b3be19b972166ba785064f4ec8464786fc55f18af2dc4be7cd7f78" },
  { id: "adm-1", name: "أدمن التشغيل", role: "ADMIN", jobTitle: "مسؤول النظام والتشغيل", codeHash: "132dea0aa81c2b080d9f6917291f12e8a3569b8ca008b037375ba91a6d48548f", governorateIds: ["gov-portsaid"] },
  { id: "adm-2", name: "أدمن الإسماعيلية", role: "ADMIN", jobTitle: "مسؤول تشغيل الإسماعيلية", codeHash: "0de972040b7ddb26e1aadc84e61abf348ad47c2bad9c6d51552f5e6e18345451", governorateIds: ["gov-ismailia"] },
  { id: "cc-1", name: "سارة حسن", role: "ADMIN", panelRole: "CALL_CENTER", jobTitle: "الكول سنتر وخدمة العملاء", codeHash: "f873c8625681f7d4577f4d62540003a5d1b1be42777b072beec4f1bd0796bb0c", governorateIds: ["gov-portsaid"] },
  { governorateIds: ["gov-portsaid"], id: "mrc-1", name: "سوق الضواحي", role: "MERCHANT", jobTitle: "تاجر / شريك", codeHash: "d55230ab887d507ba79fe06556344f412ee7f0f28d9b8f1b5fe2d9778c9545cf" },
  { governorateIds: ["gov-portsaid"], id: "mrc-2", name: "ماركت بورفؤاد", role: "MERCHANT", jobTitle: "تاجر / شريك", codeHash: "30a0da4ef696ea72c65905433101314c857ed80bfaff8d55c4ea546f68ceaca0" },
  { governorateIds: ["gov-portsaid"], id: "prt-1", name: "شركة النيل للتوزيع", role: "PARTNER", jobTitle: "شريك توزيع", codeHash: "81a91f25687e46523f5a567b0a5e570cfda33170c86ff8c073808c2df914b487" },
  { governorateIds: ["gov-portsaid"], id: "cur-1", name: "كريم سمير", role: "COURIER", jobTitle: "مندوب توصيل", codeHash: "8c8fabecc4d86aa8e08503649762369886c34bf283cdb62dd78c53d52a25f5ac" },
  { governorateIds: ["gov-portsaid"], id: "cur-2", name: "تامر حسن", role: "COURIER", jobTitle: "مندوب توصيل", codeHash: "683edb2db754cbf66ad6dce1bfcdcbe95ec5fef6ed07794fd6a6ce41b77fcfb0" },
  { governorateIds: ["gov-portsaid"], id: "srv-1", name: "مركز طفيلة للخدمات", role: "SERVICE", jobTitle: "مزوّد خدمة", codeHash: "bd3610e8cf793b086c56cbf66e564a6ff314627980a640c703957f3041bc694a" },
  { id: "cus-1", name: "أحمد محمود", role: "CUSTOMER", jobTitle: "عميل", codeHash: "9130d05f905583e70b175c2add060d05f4ab0e425cb7bb800b49dd30151837f7" },
];

// الحسابات اللي بتتعمل من شاشة «المستخدمون والحسابات» بتتخزن هنا (بالبصمة بس،
// من غير رمز الدخول نفسه). الحسابات المبدئية فوق تفضل زي ما هي.
const CREATED_KEY = "tavila_access_accounts_v1";

export const readCreatedAccounts = (): AccessAccount[] => {
  try {
    const raw = localStorage.getItem(CREATED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as AccessAccount[];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item) => item && typeof item.id === "string" && typeof item.codeHash === "string");
  } catch {
    return [];
  }
};

// الحساب المعدّل (كود جديد مثلاً) بياخد الأولوية على نسخته المبدئية.
export const allAccounts = (): AccessAccount[] => {
  const created = readCreatedAccounts();
  const byId = new Map<string, AccessAccount>();
  ACCESS_ACCOUNTS.forEach((account) => byId.set(account.id, account));
  created.forEach((account) => byId.set(account.id, account));
  return [...byId.values()];
};

export const saveCreatedAccount = (account: AccessAccount): void => {
  try {
    const list = readCreatedAccounts().filter((item) => item.id !== account.id);
    list.push(account);
    localStorage.setItem(CREATED_KEY, JSON.stringify(list));
  } catch {
    // لو التخزين مش متاح، الحساب يفضل في الشاشة بس
  }
};

export const accountsForRole = (role: DoorRole): AccessAccount[] =>
  allAccounts().filter((account) => account.role === role);

export const normalizeCode = (raw: string): string =>
  raw.replace(/\s+/g, "").toUpperCase();

const fallbackHash = (value: string): string => {
  // بديل بسيط فقط عندما لا يتوفر Web Crypto (سياق غير آمن).
  // لا يُستخدم للتحقق الفعلي؛ البصمات المخزنة أعلاه SHA-256.
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let i = 0; i < value.length; i += 1) {
    const c = value.charCodeAt(i);
    h1 = (h1 ^ c) * 16777619;
    h2 = (h2 + c * (i + 7)) >>> 0;
    h1 >>>= 0;
  }
  return `fnv${h1.toString(16)}${h2.toString(16)}`;
};

export const sha256Hex = async (value: string): Promise<string> => {
  const subtle = globalThis.crypto?.subtle;
  if (!subtle) return fallbackHash(value);
  const bytes = new TextEncoder().encode(value);
  const digest = await subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
};

export const verifyAccessCode = async (
  account: AccessAccount,
  rawCode: string
): Promise<boolean> => {
  const code = normalizeCode(rawCode);
  if (!code) return false;
  const digest = await sha256Hex(`${account.id}:${code}`);
  if (digest.length !== account.codeHash.length) return false;
  // مقارنة بزمن ثابت لتقليل أثر فروق التوقيت.
  let diff = 0;
  for (let i = 0; i < digest.length; i += 1) {
    diff |= digest.charCodeAt(i) ^ account.codeHash.charCodeAt(i);
  }
  return diff === 0;
};
