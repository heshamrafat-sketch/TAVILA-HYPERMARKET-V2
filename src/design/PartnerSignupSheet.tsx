// نموذج اشتراك الشريك ودخول الشريك — عرض فقط.
// المكوّن ده مابيقراش ومابيكتبش أي بيانات بنفسه: كل القيم بتجيله من App وكل
// تغيير بيرجع لـ App. التصميم محصور في partnerUi.css، فمفيش أثر على المتجر.
import React from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  Bike,
  Check,
  Headset,
  KeyRound,
  LogIn,
  MessageCircle,
  ShieldCheck,
  Store,
  Truck,
  Wrench
} from 'lucide-react';
import MobileCameraUploader from '../MobileCameraUploader';
import type { Language } from '../translations';
import { HOME_SERVICE_TRADES } from '../lib/homeServiceTrades';
import './partnerUi.css';

export type PartnerSignupRole =
  | 'merchant'
  | 'courier'
  | 'delivery_company'
  | 'call_center_partner'
  | 'home_services';

type Copy = {
  brandSub: string;
  eyebrow: string;
  title: string;
  intro: string;
  step1: string;
  step1Sub: string;
  step2: string;
  step2Sub: string;
  step3: string;
  step3Sub: string;
  step4: string;
  step4Sub: string;
  step5: string;
  step5Sub: string;
  haveAccount: string;
  noLoginNote: string;
  types: Record<PartnerSignupRole, { label: string; hint: string }>;
  name: string;
  phone: string;
  email: string;
  password: string;
  storeNameMerchant: string;
  storeNameCourier: string;
  storeNameDelivery: string;
  address: string;
  vehicleType: string;
  whatsapp: string;
  docRegister: string;
  docId: string;
  docIdRequired: string;
  docExtra: string;
  docDriver: string;
  docVehicle: string;
  code: string;
  codePlaceholder: string;
  codeDemo: string;
  codeDemoReal: string;
  codeFootnote: string;
  waTitle: string;
  waBody: string;
  waButton: string;
  refLabel: string;
  underReview: string;
  statusPlaceholder: string;
  statusButton: string;
  submit: string;
  submitCc: string;
  footerNote: string;
  back: string;
  loginTitle: string;
  loginIntro: string;
  loginId: string;
  loginPassword: string;
  loginSubmit: string;
  loginBusy: string;
  loginJoin: string;
};

const COPY: Record<'ar' | 'en', Copy> = {
  ar: {
    brandSub: 'TAVILA PARTNER',
    eyebrow: 'شراكة تافيلا',
    title: 'اشتراك شريك',
    intro:
      'اختار نوع الشراكة وابعت بياناتك مرة واحدة. بعد المراجعة بيوصلك كود التفعيل على واتساب.',
    step1: 'نوع الشريك',
    step1Sub: 'اختار واحد من {n}.',
    step2: 'بياناتك',
    step2Sub: 'الاسم ورقم التواصل اللي هنكلمك عليه.',
    step3: 'بيانات النشاط',
    step3Sub: 'الاسم والعنوان اللي هيظهر للعميل.',
    step4: 'المستندات',
    step4Sub: 'صور من الموبايل مباشرة، وبتتحفظ على السيرفر مش على جهازك.',
    step5: 'كود التفعيل',
    step5Sub: 'الكود بييجي من الإدارة على واتساب بعد الموافقة.',
    haveAccount: 'عندك حساب شريك بالفعل؟ تسجيل الدخول',
    noLoginNote:
      'مفيش دخول للشركاء من هنا. لو طلبك اتقبل، بيوصلك كود ولينك خاصين بك على واتساب، وهما اللي بيفتحوا صفحتك.',
    types: {
      merchant: { label: 'تاجر / بيّاع', hint: 'تبيع منتجاتك على تافيلا' },
      courier: { label: 'مندوب', hint: 'توصّل طلبات وتكسب على كل طلب' },
      delivery_company: { label: 'شركة توصيل', hint: 'فريق مناديب وتغطية مناطق' },
      call_center_partner: { label: 'شريك خدمة عملاء', hint: 'متابعة الطلبات والعملاء' },
      home_services: { label: 'خدمات منزلية وصيانة', hint: 'المهن اللي الناس بتطلبها يومياً' },
    },
    name: 'الاسم الكامل',
    phone: 'رقم الهاتف',
    email: 'البريد الإلكتروني',
    password: 'كلمة المرور',
    storeNameMerchant: 'اسم النشاط أو المتجر',
    storeNameCourier: 'المدينة / منطقة العمل',
    storeNameDelivery: 'اسم شركة التوصيل',
    address: 'العنوان بالتفصيل',
    vehicleType: 'نوع المركبة',
    whatsapp: 'رقم الواتساب',
    docRegister: 'السجل التجاري (اختياري)',
    docId: 'بطاقة الهوية (اختياري)',
    docIdRequired: 'بطاقة الهوية (مطلوبة - تصوير بالكاميرا أو رفع)',
    docExtra: 'مستندات داعمة إضافية (اختياري)',
    docDriver: 'رخصة القيادة (اختياري)',
    docVehicle: 'رخصة المركبة (اختياري)',
    code: 'كود التفعيل (لو معاك)',
    codePlaceholder: 'TVL-XXXX-XXXX',
    codeDemo: 'كود ديمو للعرض فقط (مش للاستخدام الحقيقي):',
    codeDemoReal:
      'من غير كود الفورم بيبعت طلب انضمام لسه ما بيدّيش أي صلاحية، وبياخد رقم مرجعي. الكود نفسه بييجي من الإدارة على واتساب بعد الموافقة.',
    codeFootnote:
      'صور المستندات بتروح للتخزين على السيرفر، وعمرها ما بتتخزن على جهازك. بيانات التسجيل (الاسم والرقم والعنوان والباسورد) بتفضل للجلسة دي بس لحد ما يبقى فيه حساب شريك على السيرفر، فلو قفلت الصفحة هتحتاج تعيد التسجيل.',
    waTitle: 'أو قدّم على واتساب',
    waBody:
      'بياناتك بتروح للإدارة على واتساب برقم مرجعي، وبعد الموافقة بيوصلك كود التفعيل على نفس المحادثة، وتقدر تتابع حالة الطلب بالرقم المرجعي من هنا.',
    waButton: 'قدّم على واتساب',
    refLabel: 'الرقم المرجعي:',
    underReview: 'قيد المراجعة',
    statusPlaceholder: 'الرقم المرجعي (REQ-...) لمتابعة الطلب',
    statusButton: 'حالة الطلب',
    submit: 'تأكيد اشتراك الشريك',
    submitCc: 'إرسال طلب الانضمام لخدمة العملاء',
    footerNote: 'بياناتك بتتبعت لفريق تافيلا لمراجعة الطلب.',
    back: 'رجوع',
    loginTitle: 'دخول حساب التاجر',
    loginIntro: 'أدخل رقم هاتفك أو بريدك الإلكتروني وكلمة المرور المعتمدة.',
    loginId: 'رقم الهاتف أو البريد الإلكتروني',
    loginPassword: 'كلمة المرور',
    loginSubmit: 'دخول حساب التاجر',
    loginBusy: 'بندخل...',
    loginJoin: 'ليس لديك حساب؟ انضم كتاجر',
  },
  en: {
    brandSub: 'TAVILA PARTNER',
    eyebrow: 'TAVILA partnership',
    title: 'Partner subscription',
    intro:
      'Choose the partnership type and send your details once. After review the activation code arrives on WhatsApp.',
    step1: 'Partner type',
    step1Sub: 'Pick one of {n}.',
    step2: 'Your details',
    step2Sub: 'The name and number we will contact you on.',
    step3: 'Business details',
    step3Sub: 'The name and address customers will see.',
    step4: 'Documents',
    step4Sub: 'Photos straight from the phone, stored on the server, not on your device.',
    step5: 'Activation code',
    step5Sub: 'The code comes from the admin team on WhatsApp after approval.',
    haveAccount: 'Already a partner? Sign in',
    noLoginNote:
      'No partner login here. If your request is accepted, your own code and link arrive on WhatsApp, and those open your page.',
    types: {
      merchant: { label: 'Merchant', hint: 'Sell your products on TAVILA' },
      courier: { label: 'Courier', hint: 'Deliver orders and earn per order' },
      delivery_company: { label: 'Delivery company', hint: 'A fleet and area coverage' },
      call_center_partner: { label: 'Call center partner', hint: 'Orders and customer follow-up' },
      home_services: { label: 'Home services & maintenance', hint: 'Trades people ask for every day' },
    },
    name: 'Full name',
    phone: 'Phone number',
    email: 'Email',
    password: 'Password',
    storeNameMerchant: 'Store name',
    storeNameCourier: 'City / work area',
    storeNameDelivery: 'Delivery company name',
    address: 'Full address',
    vehicleType: 'Vehicle type',
    whatsapp: 'WhatsApp number',
    docRegister: 'Commercial register (optional)',
    docId: 'ID card (optional)',
    docIdRequired: 'ID card (required - camera or upload)',
    docExtra: 'Supporting documents (optional)',
    docDriver: 'Driver license (optional)',
    docVehicle: 'Vehicle license (optional)',
    code: 'Activation code (if you have one)',
    codePlaceholder: 'TVL-XXXX-XXXX',
    codeDemo: 'Demo-only code (not for real use):',
    codeDemoReal:
      'Without a code the form sends a join request that grants nothing and returns a reference. The code itself comes from the admin team on WhatsApp after approval.',
    codeFootnote:
      'Document photos go to server storage and are never saved on your device. The registration details (name, phone, address, password) are kept for this session only until partner accounts exist on the server, so closing the page means registering again.',
    waTitle: 'Or apply on WhatsApp',
    waBody:
      'Your details go to the admin team on WhatsApp with a reference code. Once approved, the activation code comes back on the same chat, and you can check the status here.',
    waButton: 'Apply on WhatsApp',
    refLabel: 'Reference:',
    underReview: 'Under review',
    statusPlaceholder: 'Reference code (REQ-...)',
    statusButton: 'Status',
    submit: 'Confirm partner subscription',
    submitCc: 'Submit call center application',
    footerNote: 'Your details go to the TAVILA team for review.',
    back: 'Back',
    loginTitle: 'Merchant account login',
    loginIntro: 'Enter your approved phone number or email and password.',
    loginId: 'Phone number or email',
    loginPassword: 'Password',
    loginSubmit: 'Login to merchant account',
    loginBusy: 'Signing in...',
    loginJoin: 'No account? Join as a merchant',
  },
};

// العدد جوه جملة عربية بيتكتب بالكلام («الخمسة») مش رقم؛ الأرقام اللاتينية
// تفضل للأعداد والأسعار بس. فوق العشرة بنرجع لصيغة «أنواع».
const AR_COUNT_WORD: Record<number, string> = {
  1: 'واحد',
  2: 'الاتنين',
  3: 'التلاتة',
  4: 'الأربعة',
  5: 'الخمسة',
  6: 'الستة',
  7: 'السبعة',
  8: 'التمانية',
  9: 'التسعة',
  10: 'العشرة'
};
const EN_COUNT_WORD: Record<number, string> = {
  1: 'one',
  2: 'two',
  3: 'three',
  4: 'four',
  5: 'five',
  6: 'six',
  7: 'seven',
  8: 'eight',
  9: 'nine',
  10: 'ten'
};
const countWord = (count: number, language: Language): string => {
  const table = language === 'ar' ? AR_COUNT_WORD : EN_COUNT_WORD;
  return table[count] || String(count);
};

const TYPE_ORDER: PartnerSignupRole[] = [
  'merchant',
  'courier',
  'delivery_company',
  'call_center_partner',
  'home_services',
];

const TYPE_ICONS: Record<PartnerSignupRole, React.ComponentType<{ size?: number }>> = {
  merchant: Store,
  courier: Bike,
  delivery_company: Truck,
  call_center_partner: Headset,
  home_services: Wrench,
};

const Req = () => (
  <span className="tv-req" aria-hidden="true">
    *
  </span>
);

export interface PartnerSignupSheetProps {
  language: Language;
  role: PartnerSignupRole;
  onRoleChange: (role: PartnerSignupRole) => void;
  name: string;
  onNameChange: (value: string) => void;
  email: string;
  onEmailChange: (value: string) => void;
  password: string;
  onPasswordChange: (value: string) => void;
  phone: string;
  onPhoneChange: (value: string) => void;
  whatsapp: string;
  onWhatsappChange: (value: string) => void;
  storeName: string;
  onStoreNameChange: (value: string) => void;
  address: string;
  onAddressChange: (value: string) => void;
  vehicleType: string;
  onVehicleTypeChange: (value: string) => void;
  code: string;
  onCodeChange: (value: string) => void;
  serviceTrade?: string;
  onServiceTradeChange?: (value: string) => void;
  feedback: string;
  /** لون التنبيه: أحمر للخطأ، أخضر للطلب اللي اتسجل بنجاح. */
  feedbackTone?: 'error' | 'success';
  demoCode?: string;
  idCardImage: string;
  onIdCardChange: (value: string) => void;
  extraDocImage: string;
  onExtraDocChange: (value: string) => void;
  commercialRegisterImage: string;
  onCommercialRegisterChange: (value: string) => void;
  driverLicenseImage: string;
  onDriverLicenseChange: (value: string) => void;
  vehicleLicenseImage: string;
  onVehicleLicenseChange: (value: string) => void;
  applicationReference?: string;
  statusLookupInput: string;
  onStatusLookupInputChange: (value: string) => void;
  statusLookupResult: string;
  onStatusLookup: () => void;
  onApplyWhatsApp: () => void;
  onSubmit: (event: React.FormEvent) => void;
  onClose: () => void;
  onOpenLogin: () => void;
}

export function PartnerSignupSheet(props: PartnerSignupSheetProps) {
  const isArabic = props.language === 'ar';
  const copy = COPY[isArabic ? 'ar' : 'en'];
  const { role } = props;
  const isCallCenter = role === 'call_center_partner';
  const needsVehicle = role === 'courier' || role === 'delivery_company';

  const storeNameLabel =
    role === 'merchant'
      ? copy.storeNameMerchant
      : role === 'delivery_company'
        ? copy.storeNameDelivery
        : copy.storeNameCourier;

  return (
    <div className="tv-screen" dir={isArabic ? 'rtl' : 'ltr'} lang={isArabic ? 'ar' : 'en'}>
      <header className="tv-top">
        <button type="button" className="tv-back" onClick={props.onClose} aria-label={copy.back}>
          <ArrowRight size={19} />
        </button>
        <div className="tv-top-brand">
          <span className="tv-top-mark">{isArabic ? 'تافيلا' : 'TAVILA'}</span>
          <span className="tv-top-sub">{copy.brandSub}</span>
        </div>
        <span className="tv-top-spacer" />
      </header>

      <div className="tv-body">
        <div className="tv-wrap">
          <section className="tv-hero">
            <span className="tv-eyebrow">{copy.eyebrow}</span>
            <h1>{copy.title}</h1>
            <p>{copy.intro}</p>
          </section>

          {props.feedback ? (
            <div
              className={
                props.feedbackTone === 'success' ? 'tv-alert tv-alert--ok' : 'tv-alert'
              }
              role="alert"
            >
              {props.feedbackTone === 'success' ? (
                <CheckCircle2 size={17} style={{ flex: '0 0 auto', marginTop: 2 }} />
              ) : (
                <AlertCircle size={17} style={{ flex: '0 0 auto', marginTop: 2 }} />
              )}
              <span>{props.feedback}</span>
            </div>
          ) : null}

          <form id="tv-partner-form" onSubmit={props.onSubmit} className="tv-form">
          <section className="tv-card">
            <div className="tv-card-head">
              <span className="tv-card-num">1</span>
              <div className="tv-card-heading">
                <span className="tv-card-title">{copy.step1}</span>
                <span className="tv-card-sub">
                  {copy.step1Sub.replace(
                    '{n}',
                    countWord(TYPE_ORDER.length, props.language)
                  )}
                </span>
              </div>
            </div>

            <div className="tv-types" role="radiogroup" aria-label={copy.step1}>
              {TYPE_ORDER.map((type) => {
                const Icon = TYPE_ICONS[type];
                const active = role === type;
                return (
                  <button
                    key={type}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    className={`tv-type${active ? ' is-on' : ''}`}
                    onClick={() => props.onRoleChange(type)}
                  >
                    <span className="tv-type-icon">
                      <Icon size={17} />
                    </span>
                    <span className="tv-type-label">{copy.types[type].label}</span>
                    <span className="tv-type-hint">{copy.types[type].hint}</span>
                    {active ? (
                      <span className="tv-type-check">
                        <Check size={12} />
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>

            {role === 'home_services' && (
              <div style={{ marginTop: 10 }}>
                <p className="tv-hint" style={{ marginBottom: 6, fontWeight: 800 }}>
                  {isArabic ? 'اختار المهنة اللي هتشتغل فيها' : 'Pick your trade'}
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {HOME_SERVICE_TRADES.map((trade) => {
                    const active = (props.serviceTrade || '') === trade.id;
                    return (
                      <button
                        key={trade.id}
                        type="button"
                        onClick={() => props.onServiceTradeChange?.(trade.id)}
                        aria-pressed={active}
                        style={{
                          border: active ? '2px solid #f97316' : '1px solid #e5e7eb',
                          background: active ? '#fff7ed' : '#fff',
                          color: active ? '#9a3412' : '#252525',
                          borderRadius: 999,
                          padding: '5px 11px',
                          fontSize: 12,
                          fontWeight: 800,
                          cursor: 'pointer'
                        }}
                      >
                        {isArabic ? trade.nameAr : trade.nameEn}
                      </button>
                    );
                  })}
                </div>
                <p className="tv-hint" style={{ marginTop: 6 }}>
                  {isArabic
                    ? 'المهنة بتتسجل مع طلبك، والاشتراك بيبدأ من اختيارها.'
                    : 'Your trade is saved with the request, and the subscription starts from it.'}
                </p>
              </div>
            )}

            <p className="tv-hint" style={{ marginTop: 10 }}>
              {copy.noLoginNote}
            </p>
          </section>

          <section className="tv-card">
            <div className="tv-card-head">
              <span className="tv-card-num">2</span>
              <div className="tv-card-heading">
                <span className="tv-card-title">{copy.step2}</span>
                <span className="tv-card-sub">{copy.step2Sub}</span>
              </div>
            </div>

            <div className="tv-fields tv-fields--two">
              <label className="tv-field tv-field--wide">
                <span className="tv-label">
                  {copy.name} <Req />
                </span>
                <input
                  className="tv-input"
                  type="text"
                  required
                  value={props.name}
                  onChange={(event) => props.onNameChange(event.target.value)}
                  placeholder={isArabic ? 'الاسم زي البطاقة' : 'As on your ID'}
                  autoComplete="name"
                />
              </label>

              <label className="tv-field">
                <span className="tv-label">
                  {copy.phone} <Req />
                </span>
                <input
                  className="tv-input tv-input--ltr"
                  type="tel"
                  required
                  value={props.phone}
                  onChange={(event) => props.onPhoneChange(event.target.value)}
                  placeholder="01xxxxxxxxx"
                  autoComplete="tel"
                  inputMode="tel"
                />
              </label>

              <label className="tv-field">
                <span className="tv-label">
                  {copy.email} {isCallCenter ? null : <Req />}
                </span>
                <input
                  className="tv-input tv-input--ltr"
                  type="email"
                  required={!isCallCenter}
                  value={props.email}
                  onChange={(event) => props.onEmailChange(event.target.value)}
                  placeholder="name@example.com"
                  autoComplete="email"
                  inputMode="email"
                />
              </label>


            </div>
          </section>

          <section className="tv-card">
            <div className="tv-card-head">
              <span className="tv-card-num">3</span>
              <div className="tv-card-heading">
                <span className="tv-card-title">{copy.step3}</span>
                <span className="tv-card-sub">{copy.step3Sub}</span>
              </div>
            </div>

            <div className="tv-fields tv-fields--two">
              {isCallCenter ? (
                <label className="tv-field tv-field--wide">
                  <span className="tv-label">
                    {copy.whatsapp} <Req />
                  </span>
                  <input
                    className="tv-input tv-input--ltr"
                    type="tel"
                    required
                    value={props.whatsapp}
                    onChange={(event) => props.onWhatsappChange(event.target.value)}
                    placeholder="01xxxxxxxxx"
                    inputMode="tel"
                  />
                </label>
              ) : (
                <label className="tv-field tv-field--wide">
                  <span className="tv-label">
                    {storeNameLabel} <Req />
                  </span>
                  <input
                    className="tv-input"
                    type="text"
                    required
                    value={props.storeName}
                    onChange={(event) => props.onStoreNameChange(event.target.value)}
                  />
                </label>
              )}

              <label className="tv-field tv-field--wide">
                <span className="tv-label">
                  {copy.address} <Req />
                </span>
                <input
                  className="tv-input"
                  type="text"
                  required
                  value={props.address}
                  onChange={(event) => props.onAddressChange(event.target.value)}
                  placeholder={isArabic ? 'المحافظة - المدينة - الشارع - رقم العقار' : 'Governorate - city - street - building'}
                />
              </label>

              {needsVehicle ? (
                <label className="tv-field tv-field--wide">
                  <span className="tv-label">
                    {copy.vehicleType} <Req />
                  </span>
                  <input
                    className="tv-input"
                    type="text"
                    required
                    value={props.vehicleType}
                    onChange={(event) => props.onVehicleTypeChange(event.target.value)}
                    placeholder={isArabic ? 'موتوسيكل / سيارة / فان' : 'Motorcycle / car / van'}
                  />
                </label>
              ) : null}
            </div>
          </section>

          <section className="tv-card">
            <div className="tv-card-head">
              <span className="tv-card-num">4</span>
              <div className="tv-card-heading">
                <span className="tv-card-title">{copy.step4}</span>
                <span className="tv-card-sub">{copy.step4Sub}</span>
              </div>
            </div>

            <div className="tv-fields">
              {isCallCenter ? (
                <>
                  <MobileCameraUploader
                    language={props.language}
                    label={copy.docIdRequired}
                    folder="call-center-id"
                    privateDoc
                    kind="call-center-id"
                    value={props.idCardImage}
                    onChange={props.onIdCardChange}
                  />
                  <MobileCameraUploader
                    language={props.language}
                    label={copy.docExtra}
                    folder="call-center-docs"
                    privateDoc
                    kind="call-center-docs"
                    value={props.extraDocImage}
                    onChange={props.onExtraDocChange}
                  />
                </>
              ) : role === 'merchant' ? (
                <>
                  <MobileCameraUploader
                    language={props.language}
                    label={copy.docRegister}
                    folder="commercial-register"
                    privateDoc
                    kind="commercial-register"
                    value={props.commercialRegisterImage}
                    onChange={props.onCommercialRegisterChange}
                  />
                  <MobileCameraUploader
                    language={props.language}
                    label={copy.docId}
                    folder="id-card"
                    privateDoc
                    kind="id-card"
                    value={props.idCardImage}
                    onChange={props.onIdCardChange}
                  />
                </>
              ) : (
                <>
                  <MobileCameraUploader
                    language={props.language}
                    label={copy.docDriver}
                    folder="driver-license"
                    privateDoc
                    kind="driver-license"
                    value={props.driverLicenseImage}
                    onChange={props.onDriverLicenseChange}
                  />
                  <MobileCameraUploader
                    language={props.language}
                    label={copy.docVehicle}
                    folder="vehicle-license"
                    privateDoc
                    kind="vehicle-license"
                    value={props.vehicleLicenseImage}
                    onChange={props.onVehicleLicenseChange}
                  />
                </>
              )}
            </div>
          </section>

          <section className="tv-card">
            <div className="tv-card-head">
              <span className="tv-card-num">5</span>
              <div className="tv-card-heading">
                <span className="tv-card-title">{copy.step5}</span>
                <span className="tv-card-sub">{copy.step5Sub}</span>
              </div>
            </div>

            <label className="tv-field">
              <span className="tv-label">
                <KeyRound size={13} style={{ color: '#ea580c' }} />
                {copy.code}
              </span>
              <input
                className="tv-input tv-code"
                type="text"
                value={props.code}
                onChange={(event) => props.onCodeChange(event.target.value)}
                placeholder={copy.codePlaceholder}
                dir="ltr"
                autoCapitalize="characters"
                autoComplete="off"
                spellCheck={false}
              />
            </label>

            <p className="tv-footnote">
              {copy.codeDemo}{' '}
              <span dir="ltr">{isCallCenter ? '—' : props.demoCode || '—'}</span>
              <br />
              {copy.codeDemoReal}
            </p>

            <p className="tv-footnote">{copy.codeFootnote}</p>
          </section>

          <section className="tv-wa">
            <div className="tv-card-head">
              <span className="tv-card-num" style={{ background: '#dcfce7', color: '#128c4a' }}>
                <MessageCircle size={13} />
              </span>
              <div className="tv-card-heading">
                <span className="tv-card-title">{copy.waTitle}</span>
              </div>
            </div>
            <p className="tv-card-sub">{copy.waBody}</p>

            <button type="button" className="tv-btn tv-btn--wa" onClick={props.onApplyWhatsApp}>
              <MessageCircle size={16} />
              {copy.waButton}
            </button>

            {props.applicationReference ? (
              <div className="tv-ref">
                <span>
                  {copy.refLabel} <span dir="ltr">{props.applicationReference}</span>
                </span>
                <span style={{ color: '#7a6a5d', fontWeight: 700 }}>{copy.underReview}</span>
              </div>
            ) : null}

            <div className="tv-row">
              <input
                className="tv-input"
                type="text"
                value={props.statusLookupInput}
                onChange={(event) => props.onStatusLookupInputChange(event.target.value)}
                placeholder={copy.statusPlaceholder}
              />
              <button type="button" className="tv-btn" onClick={props.onStatusLookup}>
                {copy.statusButton}
              </button>
            </div>

            {props.statusLookupResult ? (
              <div className="tv-note tv-note--ok">{props.statusLookupResult}</div>
            ) : null}
          </section>
          </form>
        </div>
      </div>

      <footer className="tv-footer">
        <div className="tv-footer-inner">
          <button type="submit" form="tv-partner-form" className="tv-cta">
            <ShieldCheck size={18} />
            {isCallCenter ? copy.submitCc : copy.submit}
          </button>
          <span className="tv-footer-note">{copy.footerNote}</span>
        </div>
      </footer>
    </div>
  );
}

export interface PartnerLoginSheetProps {
  language: Language;
  identifier: string;
  onIdentifierChange: (value: string) => void;
  password: string;
  onPasswordChange: (value: string) => void;
  onSubmit: (event: React.FormEvent) => void;
  busy?: boolean;
  error?: string;
  onClose: () => void;
  onJoin: () => void;
}

export function PartnerLoginSheet(props: PartnerLoginSheetProps) {
  const isArabic = props.language === 'ar';
  const copy = COPY[isArabic ? 'ar' : 'en'];

  return (
    <div className="tv-screen" dir={isArabic ? 'rtl' : 'ltr'} lang={isArabic ? 'ar' : 'en'}>
      <header className="tv-top">
        <button type="button" className="tv-back" onClick={props.onClose} aria-label={copy.back}>
          <ArrowRight size={19} />
        </button>
        <div className="tv-top-brand">
          <span className="tv-top-mark">{isArabic ? 'تافيلا' : 'TAVILA'}</span>
          <span className="tv-top-sub">{copy.brandSub}</span>
        </div>
        <span className="tv-top-spacer" />
      </header>

      <div className="tv-body">
        <div className="tv-wrap">
          <section className="tv-hero">
            <span className="tv-eyebrow">{copy.eyebrow}</span>
            <h1>{copy.loginTitle}</h1>
            <p>{copy.loginIntro}</p>
          </section>

          <form className="tv-card" onSubmit={props.onSubmit}>
            {props.error ? (
              <div className="tv-alert" role="alert">
                <AlertCircle size={17} style={{ flex: '0 0 auto', marginTop: 2 }} />
                <span>{props.error}</span>
              </div>
            ) : null}

            <div className="tv-fields">
              <label className="tv-field">
                <span className="tv-label">
                  {copy.loginId} <Req />
                </span>
                <input
                  className="tv-input tv-input--ltr"
                  type="text"
                  required
                  value={props.identifier}
                  onChange={(event) => props.onIdentifierChange(event.target.value)}
                  autoComplete="username"
                  disabled={props.busy}
                />
              </label>

              <label className="tv-field">
                <span className="tv-label">
                  {copy.loginPassword} <Req />
                </span>
                <input
                  className="tv-input"
                  type="password"
                  required
                  value={props.password}
                  onChange={(event) => props.onPasswordChange(event.target.value)}
                  autoComplete="current-password"
                  disabled={props.busy}
                />
              </label>
            </div>

            <button type="submit" className="tv-cta" disabled={props.busy}>
              <LogIn size={17} />
              {props.busy ? copy.loginBusy : copy.loginSubmit}
            </button>

            <button type="button" className="tv-link" onClick={props.onJoin}>
              {copy.loginJoin}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
