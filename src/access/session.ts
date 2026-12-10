// جلسة الدخول: بتتبني من حساب Supabase الحقيقي بعد الدخول، ومفيش أي كود أو
// بصمة محفوظة في المتصفح. لو الجلسة انتهت، أو الحساب اتوقف، أو دوره اتغيّر،
// البوابة بترجع تطلب الدخول.
import type { DoorRole, PanelRole } from "./roles";
import type { StaffProfile, StaffRole } from "./staffAuth";

export interface DoorSession {
  accountId: string;
  name: string;
  jobTitle: string;
  role: DoorRole;
  panelRole?: PanelRole;
  governorateIds: string[];
  issuedAt: number;
  expiresAt: number;
}

export const SESSION_TTL_MS = 8 * 60 * 60 * 1000; // 8 ساعات

const sessionKey = (role: DoorRole) => `tavila_door_session_v2:${role}`;

const safeStorage = (kind: "session" | "local"): Storage | null => {
  try {
    return kind === "session" ? window.sessionStorage : window.localStorage;
  } catch {
    return null;
  }
};

// دور الحساب على السيرفر ← دور البوابة + الدور اللي بيشوفه جوه اللوحة.
export const mapStaffRole = (
  role: StaffRole
): { role: DoorRole; panelRole?: PanelRole; jobTitle: string } | null => {
  switch (role) {
    case "GM":
      return { role: "GM", jobTitle: "المدير العام" };
    case "ADMIN":
      return { role: "ADMIN", jobTitle: "أدمن محافظة" };
    case "CALL_CENTER":
      return { role: "ADMIN", panelRole: "CALL_CENTER", jobTitle: "الكول سنتر وخدمة العملاء" };
    case "MERCHANT":
      return { role: "MERCHANT", jobTitle: "تاجر / شريك" };
    case "PARTNER":
      return { role: "PARTNER", jobTitle: "شريك توزيع" };
    case "COURIER":
      return { role: "COURIER", jobTitle: "مندوب توصيل" };
    case "SERVICE":
      return { role: "SERVICE", jobTitle: "مزوّد خدمة" };
    default:
      return null;
  }
};

export const createSessionFromProfile = (
  profile: StaffProfile,
  jobTitle: string
): DoorSession | null => {
  const mapped = mapStaffRole(profile.role);
  if (!mapped) return null;
  const now = Date.now();
  const session: DoorSession = {
    accountId: profile.userId,
    name: profile.email,
    jobTitle,
    role: mapped.role,
    panelRole: mapped.panelRole,
    governorateIds: profile.governorateIds ?? [],
    issuedAt: now,
    expiresAt: now + SESSION_TTL_MS,
  };
  try {
    safeStorage("session")?.setItem(sessionKey(mapped.role), JSON.stringify(session));
  } catch {
    // التخزين مش متاح: الجلسة تكمل في الذاكرة بس
  }
  return session;
};

export const readSession = (role: DoorRole): DoorSession | null => {
  try {
    const raw = safeStorage("session")?.getItem(sessionKey(role));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as DoorSession;
    if (!parsed || typeof parsed.expiresAt !== "number" || parsed.expiresAt <= Date.now()) {
      clearSession(role);
      return null;
    }
    if (parsed.role !== role) return null;
    if (!Array.isArray(parsed.governorateIds)) parsed.governorateIds = [];
    return parsed;
  } catch {
    return null;
  }
};

export const clearSession = (role: DoorRole): void => {
  try {
    safeStorage("session")?.removeItem(sessionKey(role));
  } catch {
    // تجاهل أخطاء التخزين
  }
};

export const formatRemaining = (expiresAt: number): string => {
  const ms = Math.max(0, expiresAt - Date.now());
  const hours = Math.floor(ms / 3600000);
  const minutes = Math.floor((ms % 3600000) / 60000);
  if (hours <= 0) return `${minutes} دقيقة`;
  const hourWord = hours === 1 ? "ساعة" : "ساعات";
  if (minutes === 0) return `${hours} ${hourWord}`;
  return `${hours} ${hourWord} و${minutes} دقيقة`;
};
