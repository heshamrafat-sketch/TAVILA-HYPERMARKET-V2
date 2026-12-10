// نطاق الحساب: مجموعة محافظات يشتغل فيها. المجموعة الفاضية = كل المحافظات،
// وده للمدير العام وحده. القاعدة دي هي نفسها اللي هتتنفذ على السيرفر في
// عمود governorate_id مع RLS، فالاسم والمعنى ما يتغيّروش لما ننتقل للسيرفر.
import type { DoorRole } from "./roles";
import type { PanelRole } from "./accounts";
import type { GeoStore } from "../city/geo";

export type GovernorateScope = string[];

export const isGlobalScope = (scope?: string[] | null): boolean =>
  !scope || scope.length === 0;

// الصف اللي مالوش محافظة ما يظهرش لحساب مقيّد: مفيش صف بدون محافظة أصلاً.
export const scopeAllows = (
  scope: string[] | null | undefined,
  governorateId: string | null | undefined
): boolean => {
  if (isGlobalScope(scope)) return true;
  if (!governorateId) return false;
  return (scope as string[]).includes(governorateId);
};

export const scopedRows = <T,>(
  rows: T[],
  scope: string[] | null | undefined,
  pick: (row: T) => string | null | undefined
): T[] => (isGlobalScope(scope) ? rows : rows.filter((row) => scopeAllows(scope, pick(row))));

export const scopeLabel = (
  scope: string[] | null | undefined,
  geo: Pick<GeoStore, "governorates">
): string => {
  if (isGlobalScope(scope)) return "كل المحافظات";
  const names = (scope as string[])
    .map((id) => geo.governorates.find((item) => item.id === id)?.name)
    .filter((name): name is string => Boolean(name));
  return names.length > 0 ? names.join("، ") : "بدون نطاق";
};

// الأدوار اللي المسؤول يقدر ينشئها من شاشة الحسابات.
export interface CreateableRole {
  key: string;
  role: DoorRole;
  panelRole?: PanelRole;
  label: string;
}

export const CREATEABLE_ROLES: CreateableRole[] = [
  { key: "MERCHANT", role: "MERCHANT", label: "تاجر / شريك" },
  { key: "PARTNER", role: "PARTNER", label: "شريك توزيع" },
  { key: "COURIER", role: "COURIER", label: "مندوب توصيل" },
  { key: "SERVICE", role: "SERVICE", label: "مزوّد خدمة" },
  { key: "CALL_CENTER", role: "ADMIN", panelRole: "CALL_CENTER", label: "كول سنتر" },
];

// أدمن المحافظة ينشئ حسابات محافظته بس، ومش ينشئ أدمن تاني. المدير العام وحده
// ينشئ أدمن محافظة.
export const GM_ONLY_ROLES: CreateableRole[] = [
  { key: "ADMIN", role: "ADMIN", label: "أدمن محافظة" },
];

export const rolesCreatorCanMake = (viewerRole: string): CreateableRole[] =>
  viewerRole === "GM" ? [...CREATEABLE_ROLES, ...GM_ONLY_ROLES] : CREATEABLE_ROLES;
