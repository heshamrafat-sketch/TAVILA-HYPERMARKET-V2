// src/services/serviceRequests.ts
// طلبات الخدمة («اطلب صنايعي») بين العميل واللوحة.
// القراءة للموظفين بس (Supabase Auth + RLS)، والكتابة مفتوحة للزائر.
import { hasConfiguredSupabase, supabase } from '../lib/supabase';

export type ServiceRequestInput = {
  ref: string;
  trade: string;
  name: string;
  mobile: string;
  address: string;
  // المحافظة اللي الطلب جاي منها، بتتكتب وقت الإرسال ومش بتتغيّر بعد كده.
  governorateId: string;
  preferredTime: string;
  notes?: string;
};

export type ServiceRequestRow = {
  id: string;
  ref: string;
  trade: string;
  customer_name: string;
  mobile: string;
  address: string;
  governorate_id: string;
  preferred_time: string | null;
  notes: string | null;
  status: string;
  created_at: string;
};

export type SendResult = { ok: boolean; reason?: string };

export const isDatabaseConfigured = (): boolean => hasConfiguredSupabase;

export const submitServiceRequest = async (
  input: ServiceRequestInput
): Promise<SendResult> => {
  if (!hasConfiguredSupabase) return { ok: false, reason: 'not_configured' };
  try {
    // السيرفر هو اللي بيحدد المحافظة ويتحقق منها؛ لو مش قادر، الطلب يفشل
    // وما بيتحفظش بمحافظة تخمين.
    const { error } = await supabase.rpc('create_service_request', {
      p_ref: input.ref,
      p_trade: input.trade,
      p_name: input.name,
      p_mobile: input.mobile,
      p_address: input.address,
      p_governorate_id: input.governorateId,
      p_preferred_time: input.preferredTime,
      p_notes: input.notes || '',
    });
    if (error) return { ok: false, reason: error.message };
    return { ok: true };
  } catch (err) {
    return { ok: false, reason: err instanceof Error ? err.message : 'network' };
  }
};

export type ActiveGovernorate = { id: string; name: string };

// المحافظات الشغالة بس، والقراءة عامة عشان الفورم ما يعرضش محافظة السيرفر
// بيرفضها. لو القاعدة مش متاحة، القايمة فاضية والفورم بيرجع لقائمة المتجر.
export const fetchActiveGovernorates = async (): Promise<ActiveGovernorate[]> => {
  if (!hasConfiguredSupabase) return [];
  try {
    const { data, error } = await supabase
      .from('governorates')
      .select('id,name')
      .eq('active', true)
      .order('name');
    if (error) return [];
    return (data || []) as ActiveGovernorate[];
  } catch {
    return [];
  }
};

export type StaffRow = {
  user_id: string;
  email: string | null;
  role: string;
  governorate_ids: string[];
  active: boolean;
};

// قائمة الموظفين للمدير العام بس؛ التحقق جوه الدالة في قاعدة البيانات.
export const listStaff = async (): Promise<{ rows: StaffRow[]; error: string | null }> => {
  if (!hasConfiguredSupabase) return { rows: [], error: 'not_configured' };
  try {
    const { data, error } = await supabase.rpc('list_staff');
    if (error) return { rows: [], error: error.message };
    return { rows: (data || []) as StaffRow[], error: null };
  } catch (err) {
    return { rows: [], error: err instanceof Error ? err.message : 'network' };
  }
};

// الإيقاف/التفعيل: الدالة في قاعدة البيانات بتحدّث staff_profiles.active و
// app_metadata في نفس المعاملة، فالصلاحية ما تفضلش شغالة بعد الإيقاف.
export const setStaffActive = async (
  userId: string,
  active: boolean
): Promise<{ ok: boolean; reason?: string }> => {
  if (!hasConfiguredSupabase) return { ok: false, reason: 'not_configured' };
  try {
    const { error } = await supabase.rpc('set_staff_active', {
      p_user_id: userId,
      p_active: active,
    });
    if (error) return { ok: false, reason: error.message };
    return { ok: true };
  } catch (err) {
    return { ok: false, reason: err instanceof Error ? err.message : 'network' };
  }
};

export const fetchServiceRequests = async (): Promise<{
  rows: ServiceRequestRow[];
  error: string | null;
}> => {
  if (!hasConfiguredSupabase) return { rows: [], error: 'not_configured' };
  try {
    const { data, error } = await supabase
      .from('service_requests')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(200);
    if (error) return { rows: [], error: error.message };
    return { rows: (data || []) as ServiceRequestRow[], error: null };
  } catch (err) {
    return {
      rows: [],
      error: err instanceof Error ? err.message : 'network',
    };
  }
};

export const readStaffEmail = async (): Promise<string | null> => {
  if (!hasConfiguredSupabase) return null;
  try {
    const { data } = await supabase.auth.getSession();
    return data.session?.user?.email ?? null;
  } catch {
    return null;
  }
};

export const sendStaffSignInLink = async (
  email: string,
  redirectTo: string
): Promise<SendResult> => {
  if (!hasConfiguredSupabase) return { ok: false, reason: 'not_configured' };
  try {
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: redirectTo },
    });
    if (error) return { ok: false, reason: error.message };
    return { ok: true };
  } catch (err) {
    return { ok: false, reason: err instanceof Error ? err.message : 'network' };
  }
};

export const staffSignOut = async (): Promise<void> => {
  if (!hasConfiguredSupabase) return;
  try {
    await supabase.auth.signOut();
  } catch {
    // الخروج مش هيوقف حاجة، الجلسة بتنتهي لوحدها
  }
};

// متابعة حالة الدخول: اللوحة بتحدّث نفسها لما اللينك يفتح جلسة جديدة.
export const watchStaffAuth = (
  onChange: (email: string | null) => void
): (() => void) => {
  if (!hasConfiguredSupabase) return () => {};
  try {
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      onChange(session?.user?.email ?? null);
    });
    return () => data.subscription.unsubscribe();
  } catch {
    return () => {};
  }
};
