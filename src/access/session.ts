// إدارة جلسة الدخول وقفل المحاولات. الجلسة لكل دور على حدة:
// دخول المدير لا يفتح بوابة التجار، والعكس.
import type { AccessAccount, PanelRole } from "./accounts";
import type { DoorRole } from "./roles";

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
export const MAX_ATTEMPTS = 5;
export const LOCK_MS = 60 * 1000; // دقيقة واحدة بعد خمس محاولات خاطئة

const sessionKey = (role: DoorRole) => `tavila_door_session_v1:${role}`;
const attemptsKey = (accountId: string) => `tavila_door_attempts_v1:${accountId}`;

export interface AttemptState {
  count: number;
  lockedUntil: number;
}

const readJson = <T,>(storage: Storage | null, key: string): T | null => {
  if (!storage) return null;
  try {
    const raw = storage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
};

const safeStorage = (kind: "session" | "local"): Storage | null => {
  try {
    return kind === "session" ? window.sessionStorage : window.localStorage;
  } catch {
    return null;
  }
};

export const createSession = (account: AccessAccount): DoorSession => {
  const now = Date.now();
  const session: DoorSession = {
    accountId: account.id,
    name: account.name,
    jobTitle: account.jobTitle,
    role: account.role,
    panelRole: account.panelRole,
    governorateIds: account.governorateIds ?? [],
    issuedAt: now,
    expiresAt: now + SESSION_TTL_MS,
  };
  try {
    safeStorage("session")?.setItem(sessionKey(account.role), JSON.stringify(session));
  } catch {
    // تجاهل أخطاء التخزين
  }
  return session;
};

export const readSession = (role: DoorRole): DoorSession | null => {
  const parsed = readJson<DoorSession>(safeStorage("session"), sessionKey(role));
  if (!parsed) return null;
  if (!Array.isArray(parsed.governorateIds)) parsed.governorateIds = [];
  if (typeof parsed.expiresAt !== "number" || parsed.expiresAt <= Date.now()) {
    clearSession(role);
    return null;
  }
  if (parsed.role !== role) return null;
  return parsed;
};

export const clearSession = (role: DoorRole): void => {
  try {
    safeStorage("session")?.removeItem(sessionKey(role));
  } catch {
    // تجاهل أخطاء التخزين
  }
};

export const readAttempts = (accountId: string): AttemptState => {
  const parsed = readJson<AttemptState>(
    safeStorage("local"),
    attemptsKey(accountId)
  );
  if (!parsed || typeof parsed.count !== "number") {
    return { count: 0, lockedUntil: 0 };
  }
  return { count: parsed.count, lockedUntil: parsed.lockedUntil || 0 };
};

export const registerFailure = (accountId: string): AttemptState => {
  const current = readAttempts(accountId);
  const count = current.count + 1;
  const lockedUntil = count >= MAX_ATTEMPTS ? Date.now() + LOCK_MS : 0;
  const next: AttemptState = {
    count: lockedUntil ? 0 : count,
    lockedUntil,
  };
  try {
    safeStorage("local")?.setItem(attemptsKey(accountId), JSON.stringify(next));
  } catch {
    // تجاهل أخطاء التخزين
  }
  return lockedUntil ? { count, lockedUntil } : next;
};

export const resetAttempts = (accountId: string): void => {
  try {
    safeStorage("local")?.removeItem(attemptsKey(accountId));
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
