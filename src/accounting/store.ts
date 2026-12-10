// حفظ إقفال أيام المناديب محليًا حتى تُبنى جداول Supabase.
// يقابل جدول courier_day_settlements: نفس الحقول بنفس الأسماء.

import type { CourierDayClosure } from "./types";

const STORAGE_KEY = "tavila_accounting_closures_v1";

export type ClosureMap = Record<string, CourierDayClosure>;

const closureKey = (courierName: string, date: string): string =>
  `${courierName}__${date}`;

export const closureIdFor = closureKey;

export const readClosures = (): ClosureMap => {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as ClosureMap;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
};

export const readClosure = (
  courierName: string,
  date: string
): CourierDayClosure | null => {
  const all = readClosures();
  return all[closureKey(courierName, date)] ?? null;
};

export const saveClosure = (closure: CourierDayClosure): ClosureMap => {
  const all = readClosures();
  const next: ClosureMap = {
    ...all,
    [closureKey(closure.courierName, closure.date)]: closure,
  };
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // لو التخزين متقفل، الشاشة تفضل شغالة في الجلسة الحالية
  }
  return next;
};
