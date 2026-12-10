// دخول الطاقم بحساب حقيقي على Supabase. مفيش أي كود أو بصمة في الصفحة:
// الدور والمحافظة بيتقروا من staff_profiles بعد الدخول، والصلاحية الحقيقية
// في RLS على السيرفر.
import { hasConfiguredSupabase, supabase } from "../lib/supabase";

export type StaffRole = "GM" | "ADMIN" | "CALL_CENTER" | "MERCHANT" | "PARTNER" | "COURIER" | "SERVICE";

export interface StaffProfile {
  userId: string;
  email: string;
  role: StaffRole;
  governorateIds: string[];
  active: boolean;
}

export const isStaffAuthConfigured = (): boolean => hasConfiguredSupabase;

export const signInStaff = async (
  email: string,
  password: string
): Promise<{ ok: boolean; reason?: string }> => {
  if (!hasConfiguredSupabase) return { ok: false, reason: "not_configured" };
  try {
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) return { ok: false, reason: error.message };
    return { ok: true };
  } catch (err) {
    return { ok: false, reason: err instanceof Error ? err.message : "network" };
  }
};

// ملف الموظف: الدور والنطاق وحالة التفعيل. مفيش صف = الحساب مش حساب طاقم.
export const readStaffProfile = async (): Promise<StaffProfile | null> => {
  if (!hasConfiguredSupabase) return null;
  try {
    const { data: sessionData } = await supabase.auth.getSession();
    const user = sessionData?.session?.user;
    if (!user) return null;
    const { data, error } = await supabase
      .from("staff_profiles")
      .select("user_id, role, governorate_ids, active")
      .eq("user_id", user.id)
      .maybeSingle();
    if (error || !data) return null;
    const row = data as {
      user_id: string;
      role: string;
      governorate_ids: string[] | null;
      active: boolean;
    };
    return {
      userId: row.user_id,
      email: user.email ?? "",
      role: row.role as StaffRole,
      governorateIds: row.governorate_ids ?? [],
      active: Boolean(row.active),
    };
  } catch {
    return null;
  }
};

export const signOutStaff = async (): Promise<void> => {
  if (!hasConfiguredSupabase) return;
  try {
    await supabase.auth.signOut();
  } catch {
    // الخروج فشل شبكةً: الجلسة المحلية بتتمسح على أي حال
  }
};

// قائمة الموظفين: الدالة على السيرفر مسموحة للمدير العام بس، وبترجع
// user_id/email/role/governorate_ids/active.
export interface StaffRow {
  userId: string;
  email: string;
  role: string;
  governorateIds: string[];
  active: boolean;
}

export const listStaff = async (): Promise<{ rows: StaffRow[]; reason?: string }> => {
  if (!hasConfiguredSupabase) return { rows: [], reason: "not_configured" };
  try {
    const { data, error } = await supabase.rpc("list_staff");
    if (error) return { rows: [], reason: error.message };
    const rows = ((data ?? []) as Array<{
      user_id: string;
      email: string;
      role: string;
      governorate_ids: string[] | null;
      active: boolean;
    }>).map((row) => ({
      userId: row.user_id,
      email: row.email,
      role: row.role,
      governorateIds: row.governorate_ids ?? [],
      active: Boolean(row.active),
    }));
    return { rows };
  } catch (err) {
    return { rows: [], reason: err instanceof Error ? err.message : "network" };
  }
};

export const setStaffActive = async (
  userId: string,
  active: boolean
): Promise<{ ok: boolean; reason?: string }> => {
  if (!hasConfiguredSupabase) return { ok: false, reason: "not_configured" };
  try {
    const { error } = await supabase.rpc("set_staff_active", {
      p_user_id: userId,
      p_active: active,
    });
    if (error) return { ok: false, reason: error.message };
    return { ok: true };
  } catch (err) {
    return { ok: false, reason: err instanceof Error ? err.message : "network" };
  }
};
