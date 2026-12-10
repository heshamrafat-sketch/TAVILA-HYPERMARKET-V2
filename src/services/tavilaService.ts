// src/services/tavilaService.ts
import {
  hasConfiguredSupabase,
  normalizeInternationalPhone,
  supabase
} from '../lib/supabase';
import type {
  CallCenterActivityLogRecord,
  CallCenterPartnerRecord
} from '../CallCenterDashboard';

export const SUPER_ADMIN_FULL_NAME =
  'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي';
export const SUPER_ADMIN_OWNER_FIRST_NAME = 'هشام';
export const SUPER_ADMIN_OWNER_EMAILS = [
  'hesham.rafat@gmail.com',
  'hesham.rafat@gmil.com'
];
export const SUPER_ADMIN_OWNER_PHONES = [
  '01272007394',
  '01224966506',
  '01096549960'
];

export const SUPER_ADMIN_DEFAULT_PIN = 'TAVILA-GM-2026';
export const SUPER_ADMIN_DEFAULT_GOOGLE_CODE = 'G-774920';

export type HomepageContactSettings = {
  customerServicePhone: string;
  whatsappSupportNumber: string;
  whatsappWelcomeMessage: string;
  showNearbyStoresSection: boolean;
};

// الرسالة الافتراضية بتتحدد وقت العرض بلغة الزائر (translations.ts)،
// فالمخزون بيفضل فاضي لحد ما هشام يكتب رسالة بنفسه.
export const DEFAULT_HOMEPAGE_CONTACT_SETTINGS: HomepageContactSettings = {
  customerServicePhone: '',
  whatsappSupportNumber: '',
  whatsappWelcomeMessage: '',
  showNearbyStoresSection: true
};

// رقم شكلي (مثال +201000000000) مينفعش يبقى رقم حقيقي للتواصل.
// بنعتبره غير مضبوط لحد ما هشام يحط رقم الشغل الفعلي.
export const isPlaceholderPhoneNumber = (val: string): boolean => {
  const digits = (val || '').replace(/\D/g, '');
  if (!digits) return true;
  const national = digits.replace(/^00/, '').replace(/^20/, '');
  return /^0*$/.test(national) || /0{6,}/.test(national);
};

export const sanitizeInput = (val: string): string =>
  val
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<[^>]*>?/gm, '')
    .replace(/javascript:/gi, '');

export const normalizeDigits = (val: string): string =>
  val.replace(/\D/g, '').trim();

export const normalizeArabicName = (val: string): string =>
  val
    .replace(/[أإآا]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/\s+/g, ' ')
    .trim();

export const isOwnerIdentityMatch = (params: {
  name?: string;
  email?: string;
  phone?: string;
}): boolean => {
  const cleanEmail = (params.email || '').trim().toLowerCase();
  const cleanPhone = normalizeDigits(params.phone || '');
  const cleanName = normalizeArabicName(params.name || '');

  const emailMatch = Boolean(
    cleanEmail && SUPER_ADMIN_OWNER_EMAILS.includes(cleanEmail)
  );
  const phoneMatch = Boolean(
    cleanPhone &&
      SUPER_ADMIN_OWNER_PHONES.some((p) => normalizeDigits(p) === cleanPhone)
  );
  const nameMatch = Boolean(
    cleanName &&
      (cleanName.includes(normalizeArabicName(SUPER_ADMIN_OWNER_FIRST_NAME)) ||
        cleanName.includes('هشام'))
  );

  return emailMatch && phoneMatch && nameMatch;
};

export const getFirstNameOnly = (fullName: string): string => {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  return parts[0] || '';
};

export const generateActivationCode = (): string =>
  String(Math.floor(100000 + Math.random() * 900000));

export const normalizeRoutePath = (rawPath: string): string => {
  if (!rawPath || rawPath === '/') return '/';
  const cleaned = rawPath.replace(/\/+$/, '');
  return cleaned || '/';
};

export const safeStorageGet = (key: string): string | null => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};

export const safeStorageSet = (key: string, value: string): void => {
  try {
    localStorage.setItem(key, value);
  } catch {
    // تجاهل خطأ التخزين المحلي
  }
};

export const safeStorageRemove = (key: string): void => {
  try {
    localStorage.removeItem(key);
  } catch {
    // تجاهل خطأ الحذف
  }
};

export const safeSessionGet = (key: string): string | null => {
  try {
    return sessionStorage.getItem(key);
  } catch {
    return null;
  }
};

export const safeSessionSet = (key: string, value: string): void => {
  try {
    sessionStorage.setItem(key, value);
  } catch {
    // تجاهل خطأ sessionStorage
  }
};

export const safeSessionRemove = (key: string): void => {
  try {
    sessionStorage.removeItem(key);
  } catch {
    // تجاهل خطأ حذف sessionStorage
  }
};

export const loadLocalHomepageSettings = (): HomepageContactSettings => ({
  customerServicePhone: safeStorageGet('tavila-cs-phone') || '',
  whatsappSupportNumber: safeStorageGet('tavila-wa-number') || '',
  whatsappWelcomeMessage:
    safeStorageGet('tavila-wa-greeting') ||
    DEFAULT_HOMEPAGE_CONTACT_SETTINGS.whatsappWelcomeMessage,
  showNearbyStoresSection: safeStorageGet('tavila-nearby-stores') !== 'false'
});

export const persistLocalHomepageSettings = (
  settings: HomepageContactSettings
): void => {
  safeStorageSet('tavila-cs-phone', settings.customerServicePhone);
  safeStorageSet('tavila-wa-number', settings.whatsappSupportNumber);
  safeStorageSet('tavila-wa-greeting', settings.whatsappWelcomeMessage);
  safeStorageSet(
    'tavila-nearby-stores',
    String(settings.showNearbyStoresSection)
  );
};

export const fetchRemoteHomepageSettings = async (
  current: HomepageContactSettings
): Promise<HomepageContactSettings | null> => {
  if (!hasConfiguredSupabase) return null;

  const { data, error } = await supabase
    .from('tavila_homepage_settings')
    .select('*')
    .eq('id', 'default')
    .maybeSingle();

  if (error || !data) return null;

  return {
    customerServicePhone:
      typeof data.customer_service_phone === 'string'
        ? data.customer_service_phone
        : current.customerServicePhone,
    whatsappSupportNumber:
      typeof data.whatsapp_number === 'string' && data.whatsapp_number
        ? data.whatsapp_number
        : current.whatsappSupportNumber,
    whatsappWelcomeMessage:
      typeof data.whatsapp_welcome_message === 'string' &&
      data.whatsapp_welcome_message
        ? data.whatsapp_welcome_message
        : current.whatsappWelcomeMessage,
    showNearbyStoresSection:
      typeof data.nearby_stores_visible === 'boolean'
        ? data.nearby_stores_visible
        : current.showNearbyStoresSection
  };
};

export const saveHomepageSettingsEverywhere = async (
  settings: HomepageContactSettings
): Promise<{ ok: boolean; invalidPhone?: boolean }> => {
  const cleanCs = sanitizeInput(settings.customerServicePhone.trim());
  const cleanWa = sanitizeInput(settings.whatsappSupportNumber.trim());
  const cleanMsg = sanitizeInput(settings.whatsappWelcomeMessage.trim());

  if (cleanCs && !normalizeInternationalPhone(cleanCs).isValid) {
    return { ok: false, invalidPhone: true };
  }
  if (cleanWa && !normalizeInternationalPhone(cleanWa).isValid) {
    return { ok: false, invalidPhone: true };
  }

  const normalized: HomepageContactSettings = {
    customerServicePhone: cleanCs,
    whatsappSupportNumber: cleanWa,
    whatsappWelcomeMessage: cleanMsg,
    showNearbyStoresSection: settings.showNearbyStoresSection
  };

  persistLocalHomepageSettings(normalized);

  if (hasConfiguredSupabase) {
    await supabase.from('tavila_homepage_settings').upsert({
      id: 'default',
      customer_service_phone: normalized.customerServicePhone,
      whatsapp_number: normalized.whatsappSupportNumber,
      whatsapp_welcome_message: normalized.whatsappWelcomeMessage,
      nearby_stores_visible: normalized.showNearbyStoresSection,
      updated_by: SUPER_ADMIN_FULL_NAME,
      updated_at: new Date().toISOString()
    });
  }

  return { ok: true };
};

export const syncCallCenterPartnerApplication = async (
  partner: CallCenterPartnerRecord
): Promise<void> => {
  if (!hasConfiguredSupabase) return;

  await supabase.from('call_center_profiles').insert({
    full_name: partner.name,
    phone: partner.phone,
    whatsapp: partner.whatsapp,
    email: partner.email || null,
    address: partner.address,
    id_card_url: partner.idCardImage,
    documents_urls: partner.documentsImages,
    status: partner.status,
    permissions: partner.permissions
  });
};

export const syncCallCenterActivityLog = async (
  record: CallCenterActivityLogRecord
): Promise<void> => {
  if (!hasConfiguredSupabase) return;

  await supabase.from('call_center_activity_logs').insert({
    actor_name: record.actorName,
    actor_role: record.actorRole,
    order_id: record.orderId,
    action_type: record.actionType,
    action_result: record.actionResult,
    notes: record.notes
  });
};
