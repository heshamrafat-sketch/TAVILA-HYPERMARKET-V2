/**
 * برنامج شركاء TAVILA: أكواد التفعيل، طلبات الانضمام، والاشتراكات.
 *
 * Every record here lives in localStorage under a versioned key so the admin
 * panel (ControlCenter, /staff) and the storefront signup form (App.tsx) read
 * and write the same registry. Nothing in this file talks to a server yet:
 * codes, applications and subscriptions are demo data until Supabase tables
 * exist, and every record carries isDemo so the UI can say so.
 */

export type PartnerKind = 'merchant' | 'courier' | 'delivery_company';

export const PARTNER_KINDS: PartnerKind[] = [
  'merchant',
  'courier',
  'delivery_company'
];

export const PARTNER_KIND_LABELS: Record<PartnerKind, string> = {
  merchant: 'تاجر / بيّاع',
  courier: 'مندوب',
  delivery_company: 'شركة توصيل'
};

export const PARTNER_KIND_SHORT: Record<PartnerKind, string> = {
  merchant: 'تاجر',
  courier: 'مندوب',
  delivery_company: 'شركة توصيل'
};

export type ActivationCodeStatus = 'active' | 'used' | 'expired';

export type ActivationCodeRecord = {
  id: string;
  code: string;
  kind: PartnerKind;
  label: string;
  createdAt: string;
  expiresAt: string;
  usedAt?: string;
  usedBy?: string;
  usedByPhone?: string;
  source: 'admin' | 'approval' | 'demo';
  isDemo: boolean;
};

export type SubscriptionPlan = 'monthly' | 'quarterly' | 'yearly';

export const SUBSCRIPTION_PLAN_LABELS: Record<SubscriptionPlan, string> = {
  monthly: 'شهري (٣٠ يوم)',
  quarterly: 'ربع سنوي (٩٠ يوم)',
  yearly: 'سنوي (٣٦٥ يوم)'
};

const PLAN_DAYS: Record<SubscriptionPlan, number> = {
  monthly: 30,
  quarterly: 90,
  yearly: 365
};

export type SubscriptionState = {
  plan: SubscriptionPlan;
  startedAt: string;
  renewsAt: string;
};

export type SubscriptionHealth = 'active' | 'due_soon' | 'expired';

export type ApplicationStatus = 'pending' | 'approved' | 'rejected';

export type PartnerApplicationRecord = {
  id: string;
  reference: string;
  kind: PartnerKind;
  name: string;
  storeName: string;
  phone: string;
  email: string;
  address: string;
  vehicleType: string;
  notes: string;
  createdAt: string;
  status: ApplicationStatus;
  decidedAt?: string;
  activationCode?: string;
  subscription?: SubscriptionState;
  isDemo: boolean;
};

export type PartnerProgramSettings = {
  /** رقم واتساب استقبال طلبات الانضمام. فاضي يعني لسه متسجلش. */
  applicationsWhatsApp: string;
  defaultValidityDays: number;
  renewalLeadDays: number;
};

export const CODES_STORAGE_KEY = 'tavila-partner-program-codes-v1';
export const APPLICATIONS_STORAGE_KEY = 'tavila-partner-program-apps-v1';
export const SETTINGS_STORAGE_KEY = 'tavila-partner-program-settings-v1';

const DEFAULT_SETTINGS: PartnerProgramSettings = {
  // رقم واتساب استقبال طلبات الانضمام الذي أعطاه صاحب المتجر؛ يتغير من لوحة الإدارة.
  applicationsWhatsApp: '201096549960',
  defaultValidityDays: 14,
  renewalLeadDays: 7
};

const DAY_MS = 24 * 60 * 60 * 1000;

/** حروف بلا لبس: مفيش I/O/0/1 عشان الكود يتقرأ على التليفون بسهولة. */
const CODE_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

const randomChars = (length: number): string => {
  let out = '';
  const cryptoObj =
    typeof globalThis !== 'undefined'
      ? (globalThis.crypto as Crypto | undefined)
      : undefined;

  for (let index = 0; index < length; index += 1) {
    let value: number;
    if (cryptoObj && typeof cryptoObj.getRandomValues === 'function') {
      const buffer = new Uint32Array(1);
      cryptoObj.getRandomValues(buffer);
      value = buffer[0];
    } else {
      value = Math.floor(Math.random() * 0xffffffff);
    }
    out += CODE_ALPHABET[value % CODE_ALPHABET.length];
  }

  return out;
};

const readJson = <T,>(key: string): T | null => {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
};

const writeJson = (key: string, value: unknown): void => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // التخزين المحلي ممكن يكون مقفول (وضع خاص)؛ الشاشة تفضل شغالة في الذاكرة.
  }
};

export const isoFromNow = (days: number): string =>
  new Date(Date.now() + days * DAY_MS).toISOString();

export const formatDateShort = (iso: string): string => {
  if (!iso) return '-';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '-';
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${day}/${month}/${date.getFullYear()}`;
};

export const daysBetween = (fromIso: string, toMs = Date.now()): number => {
  const from = new Date(fromIso).getTime();
  if (Number.isNaN(from)) return 0;
  return Math.ceil((from - toMs) / DAY_MS);
};

/* ------------------------------ الأكواد ------------------------------ */

const makeCode = (existing: ActivationCodeRecord[]): string => {
  const taken = new Set(existing.map((record) => record.code.toUpperCase()));
  for (let attempt = 0; attempt < 50; attempt += 1) {
    const candidate = `TVL-${randomChars(4)}-${randomChars(4)}`;
    if (!taken.has(candidate)) return candidate;
  }
  return `TVL-${randomChars(4)}-${randomChars(4)}${randomChars(2)}`;
};

export const codeStatus = (
  record: ActivationCodeRecord,
  nowMs = Date.now()
): ActivationCodeStatus => {
  if (record.usedAt) return 'used';
  if (new Date(record.expiresAt).getTime() <= nowMs) return 'expired';
  return 'active';
};

export const CODE_STATUS_LABELS: Record<ActivationCodeStatus, string> = {
  active: 'صالح',
  used: 'مستخدم',
  expired: 'منتهي'
};

const demoCodes = (): ActivationCodeRecord[] => [
  {
    id: 'demo-code-active',
    code: 'TVL-DEMO-4K7Q',
    kind: 'merchant',
    label: 'كود تجريبي لتاجر',
    createdAt: isoFromNow(-2),
    expiresAt: isoFromNow(12),
    source: 'demo',
    isDemo: true
  },
  {
    id: 'demo-code-courier',
    code: 'TVL-DEMO-7HB3',
    kind: 'courier',
    label: 'كود تجريبي لمندوب',
    createdAt: isoFromNow(-1),
    expiresAt: isoFromNow(20),
    source: 'demo',
    isDemo: true
  },
  {
    id: 'demo-code-company',
    code: 'TVL-DEMO-5TN6',
    kind: 'delivery_company',
    label: 'كود تجريبي لشركة توصيل',
    createdAt: isoFromNow(-1),
    expiresAt: isoFromNow(20),
    source: 'demo',
    isDemo: true
  },
  {
    id: 'demo-code-used',
    code: 'TVL-DEMO-9XR2',
    kind: 'courier',
    label: 'كود تجريبي لمندوب (اتستخدم)',
    createdAt: isoFromNow(-9),
    expiresAt: isoFromNow(5),
    usedAt: isoFromNow(-3),
    usedBy: 'كريم سمير',
    usedByPhone: '01000000002',
    source: 'demo',
    isDemo: true
  },
  {
    id: 'demo-code-expired',
    code: 'TVL-DEMO-2MB8',
    kind: 'delivery_company',
    label: 'كود تجريبي لشركة توصيل (منتهي)',
    createdAt: isoFromNow(-30),
    expiresAt: isoFromNow(-2),
    source: 'demo',
    isDemo: true
  }
];

export const readCodes = (): ActivationCodeRecord[] => {
  const stored = readJson<ActivationCodeRecord[]>(CODES_STORAGE_KEY);
  if (!stored || !Array.isArray(stored) || stored.length === 0) {
    const seeded = demoCodes();
    writeJson(CODES_STORAGE_KEY, seeded);
    return seeded;
  }
  return stored;
};

export const writeCodes = (records: ActivationCodeRecord[]): void => {
  writeJson(CODES_STORAGE_KEY, records);
};

export const createActivationCode = (input: {
  kind: PartnerKind;
  label?: string;
  validityDays?: number;
  source?: ActivationCodeRecord['source'];
  isDemo?: boolean;
}): ActivationCodeRecord => {
  const existing = readCodes();
  const validityDays =
    Number.isFinite(input.validityDays) && (input.validityDays as number) > 0
      ? Number(input.validityDays)
      : DEFAULT_SETTINGS.defaultValidityDays;

  const record: ActivationCodeRecord = {
    id: `code-${Date.now().toString(36)}-${randomChars(3).toLowerCase()}`,
    code: makeCode(existing),
    kind: input.kind,
    label: (input.label || '').trim() || PARTNER_KIND_LABELS[input.kind],
    createdAt: new Date().toISOString(),
    expiresAt: isoFromNow(validityDays),
    source: input.source || 'admin',
    isDemo: input.isDemo ?? true
  };

  writeCodes([record, ...existing]);
  return record;
};

export type CodeCheck =
  | { ok: true; record: ActivationCodeRecord }
  | {
      ok: false;
      reason: 'empty' | 'not_found' | 'wrong_kind' | 'used' | 'expired' | 'demo';
    };

const normalizeCode = (raw: string): string =>
  raw.trim().toUpperCase().replace(/\s+/g, '');

export const findCode = (raw: string): ActivationCodeRecord | null => {
  const wanted = normalizeCode(raw);
  if (!wanted) return null;
  return readCodes().find((record) => normalizeCode(record.code) === wanted) || null;
};

export const checkActivationCode = (
  raw: string,
  kind: PartnerKind
): CodeCheck => {
  const wanted = normalizeCode(raw);
  if (!wanted) return { ok: false, reason: 'empty' };

  const record = findCode(raw);
  if (!record) return { ok: false, reason: 'not_found' };
  if (record.kind !== kind) return { ok: false, reason: 'wrong_kind' };
  // الأكواد المعروضة على الشاشة (source: 'demo') للعرض فقط، مش بتعدّي من التسجيل.
  // الأكواد المولّدة من اللوحة أو من الموافقة بتبقى source مختلف وبتشتغل عادي.
  if (record.source === 'demo') return { ok: false, reason: 'demo' };

  const status = codeStatus(record);
  if (status === 'used') return { ok: false, reason: 'used' };
  if (status === 'expired') return { ok: false, reason: 'expired' };

  return { ok: true, record };
};

export const consumeActivationCode = (
  raw: string,
  usedBy: { name: string; phone?: string }
): ActivationCodeRecord | null => {
  const record = findCode(raw);
  if (!record) return null;

  const updated: ActivationCodeRecord = {
    ...record,
    usedAt: new Date().toISOString(),
    usedBy: usedBy.name,
    usedByPhone: usedBy.phone
  };

  writeCodes(
    readCodes().map((item) => (item.id === record.id ? updated : item))
  );

  return updated;
};

export const CODE_CHECK_MESSAGES: Record<
  Extract<CodeCheck, { ok: false }>['reason'],
  string
> = {
  empty:
    'كود التفعيل مطلوب. اكتب الكود اللي وصلك من TAVILA على واتساب بعد الموافقة على طلبك.',
  not_found:
    'الكود ده مش موجود عندنا. راجع الحروف والأرقام أو ابعت طلب انضمام على واتساب.',
  wrong_kind:
    'الكود ده مش للنوع اللي اخترته. اتأكد إنه كود تاجر/مندوب/شركة توصيل مناسب.',
  used: 'الكود ده اتستخدم قبل كده ومينفعش يتستخدم تاني. اطلب كود جديد من الإدارة.',
  expired: 'الكود ده انتهت صلاحيته. اطلب كود جديد من الإدارة.',
  demo: 'الكود ده ديمو للعرض بس ومش بيتقبل في التسجيل. اطلب كود حقيقي من الإدارة بعد الموافقة على طلبك.'
};

/**
 * كود الديمو الوحيد الظاهر على الشاشة. بيرجع كود من صفوف الديمو بس،
 * وبيستخدم في العرض التجريبي فقط؛ مفيش مسار تسجيل حقيقي بيقبله.
 */
export const findDemoCode = (
  kind: PartnerKind
): ActivationCodeRecord | null =>
  readCodes().find(
    (record) =>
      record.kind === kind &&
      record.isDemo &&
      record.source === 'demo' &&
      codeStatus(record) === 'active'
  ) || null;

/* ---------------------------- الطلبات ---------------------------- */

const demoApplications = (): PartnerApplicationRecord[] => [
  {
    id: 'demo-app-pending',
    reference: 'REQ-DEMO-24',
    kind: 'merchant',
    name: 'محمود السيد',
    storeName: 'سوق الضواحي',
    phone: '01000000011',
    email: '',
    address: 'الضواحي - بورسعيد',
    vehicleType: '',
    notes: 'عندي بقالة ومحتاج أبيع على تافيلا',
    createdAt: isoFromNow(-1),
    status: 'pending',
    isDemo: true
  },
  {
    id: 'demo-app-pending-2',
    reference: 'REQ-DEMO-35',
    kind: 'delivery_company',
    name: 'تامر حسن',
    storeName: 'توصيل بورسعيد السريع',
    phone: '01000000012',
    email: '',
    address: 'المناخ - بورسعيد',
    vehicleType: 'فان + ٤ موتوسيكلات',
    notes: '',
    createdAt: isoFromNow(-2),
    status: 'pending',
    isDemo: true
  },
  {
    id: 'demo-app-approved',
    reference: 'REQ-DEMO-07',
    kind: 'courier',
    name: 'كريم سمير',
    storeName: 'الضواحي / العرب',
    phone: '01000000002',
    email: '',
    address: 'الضواحي - بورسعيد',
    vehicleType: 'موتوسيكل',
    notes: '',
    createdAt: isoFromNow(-20),
    status: 'approved',
    decidedAt: isoFromNow(-19),
    activationCode: 'TVL-DEMO-9XR2',
    subscription: {
      plan: 'monthly',
      startedAt: isoFromNow(-19),
      renewsAt: isoFromNow(4)
    },
    isDemo: true
  }
];

export const readApplications = (): PartnerApplicationRecord[] => {
  const stored = readJson<PartnerApplicationRecord[]>(APPLICATIONS_STORAGE_KEY);
  if (!stored || !Array.isArray(stored) || stored.length === 0) {
    const seeded = demoApplications();
    writeJson(APPLICATIONS_STORAGE_KEY, seeded);
    return seeded;
  }
  return stored;
};

export const writeApplications = (
  records: PartnerApplicationRecord[]
): void => {
  writeJson(APPLICATIONS_STORAGE_KEY, records);
};

export const makeReference = (existing: PartnerApplicationRecord[]): string => {
  const taken = new Set(existing.map((record) => record.reference));
  for (let attempt = 0; attempt < 50; attempt += 1) {
    const candidate = `REQ-${randomChars(6)}`;
    if (!taken.has(candidate)) return candidate;
  }
  return `REQ-${randomChars(8)}`;
};

export const createApplication = (input: {
  kind: PartnerKind;
  name: string;
  storeName: string;
  phone: string;
  email?: string;
  address: string;
  vehicleType?: string;
  notes?: string;
}): PartnerApplicationRecord => {
  const existing = readApplications();
  const record: PartnerApplicationRecord = {
    id: `app-${Date.now().toString(36)}`,
    reference: makeReference(existing),
    kind: input.kind,
    name: input.name.trim(),
    storeName: input.storeName.trim(),
    phone: input.phone.trim(),
    email: (input.email || '').trim(),
    address: input.address.trim(),
    vehicleType: (input.vehicleType || '').trim(),
    notes: (input.notes || '').trim(),
    createdAt: new Date().toISOString(),
    status: 'pending',
    isDemo: true
  };

  writeApplications([record, ...existing]);
  return record;
};

export const decideApplication = (
  applicationId: string,
  decision: 'approved' | 'rejected',
  options?: { validityDays?: number; plan?: SubscriptionPlan }
): {
  application: PartnerApplicationRecord;
  code?: ActivationCodeRecord;
  account?: PartnerAccountRecord;
} => {
  const applications = readApplications();
  const target = applications.find((item) => item.id === applicationId);
  if (!target) {
    throw new Error('Application not found');
  }

  let code: ActivationCodeRecord | undefined;
  const decidedAt = new Date().toISOString();

  const updated: PartnerApplicationRecord = {
    ...target,
    status: decision,
    decidedAt
  };

  if (decision === 'approved') {
    code = createActivationCode({
      kind: target.kind,
      label: target.storeName || target.name,
      validityDays: options?.validityDays,
      source: 'approval',
      isDemo: target.isDemo
    });
    updated.activationCode = code.code;
    updated.subscription = {
      plan: options?.plan || 'monthly',
      startedAt: decidedAt,
      renewsAt: isoFromNow(PLAN_DAYS[options?.plan || 'monthly'])
    };
  }

  let account: PartnerAccountRecord | undefined;
  if (decision === 'approved') {
    account =
      findAccountByApplication(applicationId) ||
      createPartnerAccount(updated);
  }

  writeApplications(
    applications.map((item) => (item.id === applicationId ? updated : item))
  );

  return { application: updated, code, account };
};

export const subscriptionHealth = (
  subscription: SubscriptionState | undefined,
  leadDays = 7
): SubscriptionHealth | null => {
  if (!subscription) return null;
  const days = daysBetween(subscription.renewsAt);
  if (days < 0) return 'expired';
  if (days <= leadDays) return 'due_soon';
  return 'active';
};

export const SUBSCRIPTION_HEALTH_LABELS: Record<SubscriptionHealth, string> = {
  active: 'نشط',
  due_soon: 'قرب يجدد',
  expired: 'منتهي'
};

/* ------------------------ حسابات الشركاء ------------------------ */

export type PartnerAccountStatus = 'invited' | 'active';

export type PartnerAccountRecord = {
  id: string;
  applicationId: string;
  reference: string;
  kind: PartnerKind;
  name: string;
  storeName: string;
  phone: string;
  email: string;
  username: string;
  status: PartnerAccountStatus;
  passwordHash?: string;
  passwordSetAt?: string;
  loginToken: string;
  loginTokenExpiresAt: string;
  loginTokenUsedAt?: string;
  createdAt: string;
  isDemo: boolean;
};

export const ACCOUNTS_STORAGE_KEY = 'tavila-partner-accounts-v1';

/** صلاحية رابط الدخول لمرة واحدة. */
export const LOGIN_TOKEN_HOURS = 72;

export const PARTNER_ACCOUNT_STATUS_LABELS: Record<
  PartnerAccountStatus,
  string
> = {
  invited: 'بانتظار تعيين كلمة المرور',
  active: 'حساب نشط'
};

export const readAccounts = (): PartnerAccountRecord[] => {
  const stored = readJson<PartnerAccountRecord[]>(ACCOUNTS_STORAGE_KEY);
  if (!stored || !Array.isArray(stored)) return [];
  return stored;
};

export const writeAccounts = (records: PartnerAccountRecord[]): void => {
  writeJson(ACCOUNTS_STORAGE_KEY, records);
};

const makeToken = (): string =>
  `${randomChars(10)}${randomChars(10)}${randomChars(8)}`.toLowerCase();

const makeUsername = (
  application: PartnerApplicationRecord,
  existing: PartnerAccountRecord[]
): string => {
  const digits = application.phone.replace(/\D/g, '');
  const base = digits ? `p${digits.slice(-8)}` : `p${randomChars(6).toLowerCase()}`;
  const taken = new Set(existing.map((record) => record.username));
  if (!taken.has(base)) return base;
  for (let attempt = 0; attempt < 40; attempt += 1) {
    const candidate = `${base}${randomChars(2).toLowerCase()}`;
    if (!taken.has(candidate)) return candidate;
  }
  return `${base}${Date.now().toString(36)}`;
};

/**
 * حساب الشريك بيتولد مع الموافقة: اسم مستخدم، وحالة «بانتظار تعيين كلمة المرور»،
 * ورابط دخول لمرة واحدة. مفيش كلمة مرور بتتولد ولا بتتبعت في أي رسالة.
 */
export const createPartnerAccount = (
  application: PartnerApplicationRecord,
  options?: { tokenHours?: number }
): PartnerAccountRecord => {
  const existing = readAccounts();
  const tokenHours =
    Number.isFinite(options?.tokenHours) && (options?.tokenHours as number) > 0
      ? Number(options?.tokenHours)
      : LOGIN_TOKEN_HOURS;

  const account: PartnerAccountRecord = {
    id: `acct-${Date.now().toString(36)}-${randomChars(3).toLowerCase()}`,
    applicationId: application.id,
    reference: application.reference,
    kind: application.kind,
    name: application.name,
    storeName: application.storeName,
    phone: application.phone,
    email: application.email,
    username: makeUsername(application, existing),
    status: 'invited',
    loginToken: makeToken(),
    loginTokenExpiresAt: isoFromNow(tokenHours / 24),
    createdAt: new Date().toISOString(),
    isDemo: application.isDemo
  };

  writeAccounts([account, ...existing]);
  return account;
};

export const findAccountByApplication = (
  applicationId: string
): PartnerAccountRecord | null =>
  readAccounts().find((record) => record.applicationId === applicationId) || null;

export const loginLinkFor = (token: string): string => {
  const origin =
    typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : '';
  return `${origin}/partner/login?t=${encodeURIComponent(token)}`;
};

export type LoginTokenCheck =
  | { ok: true; account: PartnerAccountRecord }
  | { ok: false; reason: 'empty' | 'not_found' | 'used' | 'expired' };

export const checkLoginToken = (token: string): LoginTokenCheck => {
  const wanted = (token || '').trim().toLowerCase();
  if (!wanted) return { ok: false, reason: 'empty' };

  const account = readAccounts().find(
    (record) => record.loginToken.toLowerCase() === wanted
  );
  if (!account) return { ok: false, reason: 'not_found' };
  if (account.loginTokenUsedAt) return { ok: false, reason: 'used' };
  if (new Date(account.loginTokenExpiresAt).getTime() <= Date.now()) {
    return { ok: false, reason: 'expired' };
  }
  return { ok: true, account };
};

export const LOGIN_TOKEN_MESSAGES: Record<
  Extract<LoginTokenCheck, { ok: false }>['reason'],
  string
> = {
  empty: 'الرابط ناقص. افتح الرابط اللي وصلك على واتساب كامل.',
  not_found: 'الرابط ده مش معروف عندنا. اطلب رابط جديد من إدارة تافيلا.',
  used: 'الرابط ده اتستخدم قبل كده. لو محتاج تغيّر كلمة المرور، كلّم الإدارة.',
  expired: 'الرابط ده انتهت صلاحيته. اطلب رابط جديد من إدارة تافيلا.'
};

export const hashPassword = async (password: string): Promise<string> => {
  // crypto.subtle بيشتغل على https أو localhost بس. على بريفيو http عادي
  // بنستخدم بديل بسيط (مش تشفير قوي) عشان الصفحة متقعش، والفرق واضح في البادئة.
  if (crypto?.subtle) {
    const bytes = new TextEncoder().encode(password);
    const digest = await crypto.subtle.digest('SHA-256', bytes);
    return (
      'sha256:' +
      Array.from(new Uint8Array(digest))
        .map((byte) => byte.toString(16).padStart(2, '0'))
        .join('')
    );
  }
  let hash = 2166136261;
  for (let index = 0; index < password.length; index += 1) {
    hash ^= password.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return 'weak:' + (hash >>> 0).toString(16);
};

/**
 * تعيين كلمة المرور من رابط الدخول: بيقفل الرابط نهائيًا (مرة واحدة) وبينشّط الحساب.
 */
export const setPartnerPassword = async (
  token: string,
  password: string
): Promise<{ ok: boolean; account?: PartnerAccountRecord }> => {
  const check = checkLoginToken(token);
  if (!check.ok) return { ok: false };

  const passwordHash = await hashPassword(password);
  const updated: PartnerAccountRecord = {
    ...check.account,
    status: 'active',
    passwordHash,
    passwordSetAt: new Date().toISOString(),
    loginTokenUsedAt: new Date().toISOString()
  };

  writeAccounts(
    readAccounts().map((record) =>
      record.id === updated.id ? updated : record
    )
  );

  return { ok: true, account: updated };
};

export const findAccountByUsername = (
  username: string
): PartnerAccountRecord | null => {
  const needle = (username || '').trim().toLowerCase();
  if (!needle) return null;
  return (
    readAccounts().find(
      (record) => record.username.trim().toLowerCase() === needle
    ) || null
  );
};

/** دخول الشريك باسم المستخدم وكلمة المرور اللي حطها بنفسه من رابط الدخول. */
export const loginPartner = async (
  username: string,
  password: string
): Promise<{ ok: boolean; account?: PartnerAccountRecord; message?: string }> => {
  const account = findAccountByUsername(username);
  if (!account) {
    return {
      ok: false,
      message: 'اسم المستخدم أو كلمة المرور مش صح.'
    };
  }
  if (account.status !== 'active' || !account.passwordHash) {
    return {
      ok: false,
      message:
        'الحساب لسه ما اتفعّلش. افتح رابط الدخول اللي وصلك على واتساب وحدّد كلمة المرور الأول.'
    };
  }
  const hash = await hashPassword(password);
  if (hash !== account.passwordHash) {
    return {
      ok: false,
      message: 'اسم المستخدم أو كلمة المرور مش صح.'
    };
  }
  return { ok: true, account };
};

export const PARTNER_SESSION_KEY = 'tavila-partner-session-v1';

export const readPartnerSession = (): PartnerAccountRecord | null => {
  const accountId = readJson<string>(PARTNER_SESSION_KEY);
  if (!accountId) return null;
  return readAccounts().find((record) => record.id === accountId) || null;
};

export const savePartnerSession = (accountId: string): void => {
  writeJson(PARTNER_SESSION_KEY, accountId);
};

export const clearPartnerSession = (): void => {
  try {
    window.localStorage.removeItem(PARTNER_SESSION_KEY);
  } catch {
    /* التخزين مش متاح */
  }
};

/* ---------------------------- الإعدادات ---------------------------- */

export const readSettings = (): PartnerProgramSettings => {
  const stored = readJson<PartnerProgramSettings>(SETTINGS_STORAGE_KEY);
  if (!stored) return { ...DEFAULT_SETTINGS };
  return {
    applicationsWhatsApp:
      typeof stored.applicationsWhatsApp === 'string' &&
      stored.applicationsWhatsApp.trim() !== ''
        ? stored.applicationsWhatsApp
        : DEFAULT_SETTINGS.applicationsWhatsApp,
    defaultValidityDays:
      Number.isFinite(stored.defaultValidityDays) && stored.defaultValidityDays > 0
        ? stored.defaultValidityDays
        : DEFAULT_SETTINGS.defaultValidityDays,
    renewalLeadDays:
      Number.isFinite(stored.renewalLeadDays) && stored.renewalLeadDays >= 0
        ? stored.renewalLeadDays
        : DEFAULT_SETTINGS.renewalLeadDays
  };
};

export const saveSettings = (
  settings: PartnerProgramSettings
): PartnerProgramSettings => {
  writeJson(SETTINGS_STORAGE_KEY, settings);
  return settings;
};

/* ---------------------------- واتساب ---------------------------- */

/**
 * wa.me بتقبل أرقام دولية فقط بدون + أو مسافات. أرقام مصر المحلية بتبدأ بـ 0
 * (01000000011) فلازم تتحول لـ 201000000011، وإلا الرابط بيفتح محادثة غلط.
 */
export const normalizeWhatsAppNumber = (raw: string): string => {
  let digits = (raw || '').replace(/[^\d]/g, '');
  if (digits.startsWith('00')) digits = digits.slice(2);
  if (digits.startsWith('0')) digits = digits.replace(/^0+/, '');
  if (digits.length === 10 && digits.startsWith('1')) return `20${digits}`;
  if (digits.length === 11 && digits.startsWith('20')) return digits;
  return digits;
};

export const buildWhatsAppLink = (
  rawNumber: string,
  message: string
): string | null => {
  const number = normalizeWhatsAppNumber(rawNumber);
  if (!number) return null;
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
};

export const applicationWhatsAppMessage = (
  application: PartnerApplicationRecord
): string => {
  const lines = [
    `طلب انضمام جديد لتافيلا TAVILA — ${PARTNER_KIND_LABELS[application.kind]}`,
    `الرقم المرجعي: ${application.reference}`,
    `الاسم: ${application.name}`
  ];
  if (application.storeName) {
    lines.push(
      application.kind === 'merchant'
        ? `اسم المتجر: ${application.storeName}`
        : application.kind === 'delivery_company'
          ? `اسم الشركة: ${application.storeName}`
          : `منطقة العمل: ${application.storeName}`
    );
  }
  if (application.phone) lines.push(`الهاتف: ${application.phone}`);
  if (application.email) lines.push(`البريد: ${application.email}`);
  if (application.address) lines.push(`العنوان: ${application.address}`);
  if (application.vehicleType) lines.push(`المركبة: ${application.vehicleType}`);
  if (application.notes) lines.push(`ملاحظات: ${application.notes}`);
  lines.push('محتاج كود التفعيل عشان أكمّل التسجيل على الموقع.');
  return lines.join('\n');
};

export const approvalWhatsAppMessage = (
  application: PartnerApplicationRecord,
  code: ActivationCodeRecord,
  account?: PartnerAccountRecord
): string =>
  [
    `أهلاً ${application.name}، طلب انضمامك لتافيلا TAVILA اتقبل.`,
    `الرقم المرجعي: ${application.reference}`,
    `كود التفعيل: ${code.code}`,
    `صالح لحد: ${formatDateShort(code.expiresAt)}`,
    'الكود بيتستخدم مرة واحدة في خانة كود التفعيل في نموذج التسجيل على الموقع.',
    application.subscription
      ? `الاشتراك: ${SUBSCRIPTION_PLAN_LABELS[application.subscription.plan]} — أول تجديد ${formatDateShort(application.subscription.renewsAt)}`
      : '',
    account
      ? `اسم المستخدم: ${account.username}`
      : '',
    account
      ? `رابط دخولك لتعيين كلمة المرور بنفسك (مرة واحدة، صالح لحد ${formatDateShort(account.loginTokenExpiresAt)}):`
      : '',
    account ? loginLinkFor(account.loginToken) : '',
    account
      ? 'مفيش كلمة مرور في الرسالة دي: الرابط هو اللي بيفتح صفحة تعيين كلمة المرور، وبينتهي بعد أول استخدام.'
      : ''
  ]
    .filter(Boolean)
    .join('\n');

export const renewalWhatsAppMessage = (
  application: PartnerApplicationRecord
): string => {
  const renewsAt = application.subscription?.renewsAt;
  return [
    `تذكير تجديد اشتراك تافيلا TAVILA — ${PARTNER_KIND_LABELS[application.kind]}`,
    `الاسم: ${application.name}`,
    application.storeName ? `النشاط: ${application.storeName}` : '',
    `الرقم المرجعي: ${application.reference}`,
    renewsAt ? `الاشتراك بينتهي في: ${formatDateShort(renewsAt)}` : '',
    'لو التجديد اتم، ابعتلنا تأكيد وهنفعّل الاشتراك فورًا.'
  ]
    .filter(Boolean)
    .join('\n');
};

/* ---------------------------- التصدير ---------------------------- */

const csvCell = (value: string | number): string => {
  const text = String(value ?? '');
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

export const codesToCsv = (
  codes: ActivationCodeRecord[],
  nowMs = Date.now()
): string => {
  const header = [
    'الكود',
    'النوع',
    'البيان',
    'تاريخ الإنشاء',
    'تاريخ الانتهاء',
    'الحالة',
    'استخدمه',
    'هاتف المستخدم',
    'تاريخ الاستخدام',
    'ديمو'
  ];

  const rows = codes.map((record) => [
    record.code,
    PARTNER_KIND_LABELS[record.kind],
    record.label,
    formatDateShort(record.createdAt),
    formatDateShort(record.expiresAt),
    CODE_STATUS_LABELS[codeStatus(record, nowMs)],
    record.usedBy || '',
    record.usedByPhone || '',
    record.usedAt ? formatDateShort(record.usedAt) : '',
    record.isDemo ? 'نعم' : 'لا'
  ]);

  return [header, ...rows]
    .map((row) => row.map(csvCell).join(','))
    .join('\r\n');
};

export const applicationsToCsv = (
  applications: PartnerApplicationRecord[]
): string => {
  const header = [
    'الرقم المرجعي',
    'النوع',
    'الاسم',
    'النشاط',
    'الهاتف',
    'العنوان',
    'الحالة',
    'كود التفعيل',
    'الاشتراك',
    'تاريخ الإرسال',
    'ديمو'
  ];

  const statusLabels: Record<ApplicationStatus, string> = {
    pending: 'قيد المراجعة',
    approved: 'مقبول',
    rejected: 'مرفوض'
  };

  const rows = applications.map((application) => [
    application.reference,
    PARTNER_KIND_LABELS[application.kind],
    application.name,
    application.storeName,
    application.phone,
    application.address,
    statusLabels[application.status],
    application.activationCode || '',
    application.subscription
      ? `${SUBSCRIPTION_PLAN_LABELS[application.subscription.plan]} — ${formatDateShort(application.subscription.renewsAt)}`
      : '',
    formatDateShort(application.createdAt),
    application.isDemo ? 'نعم' : 'لا'
  ]);

  return [header, ...rows]
    .map((row) => row.map(csvCell).join(','))
    .join('\r\n');
};

/** تنزيل ملف CSV بترميز BOM عشان الإكسل يقرأ العربي صح. */
export const downloadCsv = (filename: string, csv: string): void => {
  const blob = new Blob([`\uFEFF${csv}`], {
    type: 'text/csv;charset=utf-8;'
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
