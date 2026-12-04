// src/App.tsx
import React, { useEffect, useMemo, useRef, useState } from 'react';
استيراد {
  سلة التسوق،
  المستخدم،
  الرئيسية،
  بطاقة ائتمان،
  بحث،
  شيفرون أب،
  شيفرون رايت،
  شيفرون يسار،
  بالإضافة إلى ذلك،
  ناقص،
  Trash2,
  X,
  سهم لليسار،
  شاحنة،
  ShieldCheck،
  سماعة رأس،
  عين،
  حزمة،
  تسجيل الخروج،
  ساعة،
  تحرير 3،
  المصافحة،
  تكبير،
  تكبير/تصغير،
  بريق،
  علامة،
  مكبر صوت،
  طبقات،
  TrendingUp,
  دائرة الرسائل،
  مكالمة هاتفية
} من 'lucide-react'؛

استيراد GlobalProductSearch من './GlobalProductSearch';
import { catalog } from './catalog';
import { products as catalogProducts } from './products';
استيراد موقع العميل من './موقع العميل'؛
استورد Checkout من './Checkout'؛
import { translate, translateCategory, formatMoney } from './translations';
استيراد MobileCameraUploader من './MobileCameraUploader'؛
استيراد {
  hasConfiguredSupabase,
  normalizeInternationalPhone,
  سوبرابيس
} من './lib/supabase';

استيراد CallCenterDashboard، {
  سجل نشاط مركز الاتصال،
  سجل شكاوى مركز الاتصال،
  حالة شكوى مركز الاتصال،
  سجل شريك مركز الاتصال،
  أذونات مركز الاتصال
} من './CallCenterDashboard';

نوع اللغة = 'ar' | 'en';

نوع StoreProduct = {
  id: string;
  الاسم: سلسلة نصية؛
  الوصف: سلسلة نصية؛
  السعر: رقم | لا شيء؛
  الفئة: سلسلة نصية؛
  الفئة الفرعية: سلسلة نصية؛
  الصورة: سلسلة نصية | لا شيء؛
  العلامة التجارية: سلسلة نصية؛
  نوع العنصر: سلسلة نصية؛
  حجم الحزمة: سلسلة نصية؛
  التوفر: 'متوفر' | 'غير متوفر' | 'قريباً' | 'السعر معلق'؛
};

نوع حملة واجهة المتجر = 'إعلان' | 'ملصق' | 'عرض خاص' | 'أوكازيون'؛

نوع حملة واجهة المتجر = {
  id: string;
  النوع: StorefrontCampaignType;
  العنوان: سلسلة نصية؛
  العنوان الفرعي: سلسلة نصية؛
  badgeText: string;
  discountLabel?: string;
  imageUrl: سلسلة نصية؛
  targetCategory: string;
  نشط: منطقي؛
  الأولوية: رقم؛
};

نوع ShowcaseValueItem = {
  id: string;
  labelAr: سلسلة نصية؛
  labelEn: string;
  valueText: string;
  sectionKey:
    | 'بانر'
    | 'partner_cta'
    | 'main_cats'
    | 'featured_products'
    | 'interesting_cats'
    | 'opening_soon';
  مرئي: منطقي؛
};

نوع BottomPanel = 'account' | 'payment' | 'partner' | 'call_center_login' | null;
نوع دور الشريك = 'تاجر' | 'مندوب توصيل' | 'شركة توصيل' | 'شريك مركز اتصال'؛
نوع PaymentMethodOption =
  | 'فيزا'
  | ماستركارد
  | 'meeza'
  | 'ewallet'
  | 'instapay'
  | 'أخرى'؛

نوع ActiveWorkspaceRole =
  | 'super_admin'
  | 'إدارة'
  | 'تاجر'
  | 'عميل'
  | 'courier'
  | 'delivery_company'
  | 'call_center'
  | null;

نوع OrderStage =
  | 'approved_with_merchant'
  | 'heading_to_merchant'
  | 'picked_up_from_merchant'
  | 'on_the_way'
  | 'delivered_to_customer'
  | 'cash_collected'
  | 'settled_to_management_net_fee';

نوع سجل طلب التسليم = {
  id: string;
  اسم العميل: سلسلة نصية؛
  customerPhone?: string;
  customerAddress?: string;
  merchantName: string;
  merchantPhone?: string;
  merchantLocation: string;
  اسم شركة الشحن: سلسلة نصية؛
  courierPhone?: string;
  deliveryCompanyName: سلسلة نصية؛
  itemSummary: string;
  التاريخ والوقت: سلسلة نصية؛
  المبلغ: رقم؛
  رسوم التوصيل: رقم؛
  cashCollected: منطقي؛
  تم إيداعه في الإدارة: قيمة منطقية؛
  القيمة المُعادة: منطقية؛
  المرحلة: OrderStage؛
};

نوع مسودة منتج التاجر = {
  id: string;
  الاسم: سلسلة نصية؛
  السعر: سلسلة نصية؛
  الوزن أو الحجم: سلسلة نصية؛
  التفاصيل: سلسلة نصية؛
  stockCount: سلسلة نصية؛
  الفئة: سلسلة نصية؛
  الفئة الفرعية: سلسلة نصية؛
  imageUrl: سلسلة نصية؛
  حالة الموافقة: 'معلق_الموافقة' | 'تمت_الموافقة_من_الإدارة_والمسؤول'؛
  soldLog: {
    saleId: سلسلة نصية؛
    اسم شركة الشحن: سلسلة نصية؛
    التاريخ والوقت: سلسلة نصية؛
    القيمة: رقم؛
    priceReceived: boolean;
  };
};

نوع بيانات اشتراك العميل = {
  الاسم: سلسلة نصية؛
  البريد الإلكتروني: سلسلة نصية؛
  كلمة المرور: سلسلة نصية؛
  العنوان: سلسلة نصية؛
  phone: string;
  رمز التنشيط: سلسلة نصية؛
  تم التحقق: منطقي؛
  isPaid: منطقي؛
  lastVisitedSection: سلسلة نصية؛
};

نوع سجل اشتراك الشريك = {
  id: string;
  الدور: دور الشريك؛
  الاسم: سلسلة نصية؛
  البريد الإلكتروني: سلسلة نصية؛
  كلمة المرور: سلسلة نصية؛
  phone: string;
  whatsapp: string;
  storeName: سلسلة نصية؛
  العنوان: سلسلة نصية؛
  commercialRegisterImage: string;
  idCardImage: string;
  نوع المركبة: سلسلة نصية؛
  driverLicenseImage: string;
  vehicleLicenseImage: string;
  رمز التنشيط: سلسلة نصية؛
  تم التحقق: منطقي؛
  isPaid: منطقي؛
};

const MIN_ORDER_TOTAL = 100;
const MIN_PAGE_ZOOM = 90;
const MAX_PAGE_ZOOM = 125;
const PAGE_ZOOM_STEP = 5;

const BRAND_SLOGAN_AR = 'عبر TAVILA إليك مباشرة';
const BRAND_SLOGAN_EN = 'Directly to You via TAVILA';
const PARTNER_SLOGAN_AR = 'مباشرة من البرامج عبر TAVILA';
const PARTNER_SLOGAN_EN = 'مباشرة من الشركاء عبر TAVILA';

const SUPER_ADMIN_FULL_NAME = 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي';
const SUPER_ADMIN_OWNER_FIRST_NAME = 'هشام';
const SUPER_ADMIN_OWNER_EMAILS = ['hesham.rafat@gmail.com', 'hesham.rafat@gmil.com'];
const SUPER_ADMIN_OWNER_PHONES = ['01272007394', '01224966506', '01096549960'];

const SUPER_ADMIN_DEFAULT_PIN = 'TAVILA-GM-2026';
const SUPER_ADMIN_DEFAULT_GOOGLE_CODE = 'G-774920';

const LOGO_IMAGE = '/IMG_2026129_071758.png?v=3';
const HERO_IMAGE = '/file_000000007f1c81f49c9c06c7c3d3cf9b.png?v=3';
const SPLASH_IMAGE = '/1000252655.png';
const CLEAN_REFERENCE_IMAGE = '/1000252690.jpg';
const SAFE_FALLBACK_IMAGE = '/1000252654.png';
const ATTACHED_BRAND_BANNER = '/1000251233_3.png';

const MERGED_MARKET_SOURCE_CATEGORIES = new Set([
  'الأكلبون والجبن',
  'الحلويات والآيس كريم',
  'الحلويات'
]);

const FRONT_PRIORITY_ORDER = [
  'الماركت',
  'الأمواج',
  'التراسي والمقرمشات والشيبس',
  'المياه الباهرية',
  'المنشورات',
  'المنشورات والمنشورات',
  'الغطاء والجبن',
  'الاستجابة والسفر',
  'البهو والجبن',
  'الأسد والجزر البحري',
  'الخضروات والحلويات',
  'الناية وجه',
  'إلكترونيات',
  'المكياج',
  'إكسسوارات',
  'شنط شمس والسفر',
  'الشنط الحريمي',
  'الضروري',
  'ملابس الأطفال',
  'اللان الآخر',
  'المتاجرة الحريمية',
  'الملابس الرياضية'
];

const MARKET_BEST_SELLER_SCORE: Record<string, number> = {
  العناصر: 990،
  'الناية الشخصية': 945،
  'الملابس الرجالية': 910,
  'المساحة الحريمية': 895،
  العدد: 860,
  'أوراق الأطفال': 835،
  العدد: 810،
  'الشنط الحريمي': 785،
  الجمعة: 760،
  'شنط المدارس والسفر': 735,
  اللان الباهت: 710,
  'المبيعات والمصادر': 690
};

const isFoodOrBeverageCategory = (catName: string): boolean => {
  const normalized = catName.trim();
  const foodKeywords = [
    'الماركت',
    'الأمواج',
    'تج',
    'طعام',
    'شراب',
    'مشروب',
    'جو',
    'مياه',
    'غازية',
    'كافبان',
    'جو',
    'حلويات',
    'آيس كريم',
    'مواردات',
    'بوسات',
    'باس',
    'لخاص',
    '',
    'أسيد',
    'بحرية',
    'بجوة',
    'رد',
    'الخواتم',
    'آيس',
    'تجري',
    'مقرمشات',
    'شيبس',
    'طعام',
    'كافيهات',
    بيتزا،
    'فطائر'
  ];
  return foodKeywords.some((kw) => normalized.includes(kw));
};

const isIsisItem = (...parts: Array<string | null | undefined>): boolean => {
  const combined = parts.filter(Boolean).join(' ').toLowerCase();
  إرجاع (
    combined.includes('إيزيس') ||
    combined.includes('ايزيس') ||
    combined.includes('isis')
  );
};

const normalizeMergedCategory = (catName: string): string => {
  إذا كان (MERGED_MARKET_SOURCE_CATEGORIES.has(catName.trim())) {
    إرجاع 'الماركت'؛
  }
  إرجاع اسم القطة؛
};

const resolveSafeImage = (src: string | null | undefined, fallback = LOGO_IMAGE): string => {
  إذا لم يكن المصدر موجودًا أو لم يتم حذف أي جزء منه، فسيتم إرجاع القيمة الافتراضية.
  const clean = src.trim();
  إذا (
    clean.startsWith('data:image/') ||
    clean.startsWith('blob:') ||
    clean.startsWith('/') ||
    clean.startsWith('https://')
  ) {
    إرجاع نظيف؛
  }
  إرجاع القيمة الافتراضية؛
};

const INITIAL_HIDDEN_INSTAPAY = '01224966506';
const INITIAL_HIDDEN_WALLET = '01096549960';

const sanitizeInput = (val: string): string =>
  قيمة
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<[^>]*>?/gm, '')
    .replace(/javascript:/gi, '');

const normalizeDigits = (val: string): string => val.replace(/\D/g, '').trim();

const normalizeArabicName = (val: string): string =>
  قيمة
    .replace(/[أإآا]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/\s+/g, ' ')
    .trim();

const isOwnerIdentityMatch = (params: {
  الاسم؟: سلسلة نصية؛
  البريد الإلكتروني؟: سلسلة نصية؛
  phone?: string;
}): boolean => {
  const cleanEmail = (params.email || '').trim().toLowerCase();
  const cleanPhone = normalizeDigits(params.phone || '');
  const cleanName = normalizeArabicName(params.name || '');

  const emailMatch = Boolean(cleanEmail && SUPER_ADMIN_OWNER_EMAILS.includes(cleanEmail));
  const phoneMatch = Boolean(
    cleanPhone && SUPER_ADMIN_OWNER_PHONES.some((p) => normalizeDigits(p) === cleanPhone)
  );
  const nameMatch = Boolean(
    cleanName &&
      (cleanName.includes(normalizeArabicName(SUPER_ADMIN_OWNER_FIRST_NAME)) ||
        cleanName.includes('هشام'))
  );

  return emailMatch && phoneMatch && nameMatch;
};

const getFirstNameOnly = (fullName: string): string => {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  أعد الجزء[0] || '';
};

const safeStorageGet = (key: string): string | null => {
  حاول {
    return localStorage.getItem(key);
  } catch {
    إرجاع قيمة فارغة؛
  }
};

const safeStorageSet = (key: string, value: string): void => {
  حاول {
    localStorage.setItem(key, value);
  } catch {
    // تجاهل خطأ التخزين المحلي
  }
};

const safeStorageRemove = (key: string): void => {
  حاول {
    localStorage.removeItem(key);
  } catch {
    //تجاهل خطأ الحذف
  }
};

const normalizeRoutePath = (rawPath: string): string => {
  إذا لم يكن المسار الخام موجودًا أو كان يساوي '/'، فسيتم إرجاع '/'.
  const cleaned = rawPath.replace(/\/+$/, '');
  إعادة تم تنظيفها || '/';
};

const paymentMethodChoices: Array<{ id: PaymentMethodOption; ar: string; en: string }> = [
  { المعرف: 'تأشيرة'، ar: 'فيزا (تأشيرة)'، en: 'تأشيرة' },
  { المعرف: 'mastercard', ar: 'ماستر كارد (Mastercard)', en: 'Mastercard' },
  { المعرف: 'ميزة'، ar: 'ميزة (ميزة)'، en: 'ميزة' },
  { المعرف: 'ewallet', ar: 'محفظة إلكترونية', en: 'E-Wallet' },
  { المعرف: 'instapay', ar: 'إنستاباي (InstaPay)', en: 'InstaPay' },
  { المعرف: 'other', ar: 'خيارات أخرى', en: 'خيارات أخرى' }
];

const initialDeliveryOrders: DeliveryOrderRecord[] = [
  {
    المعرف: 'ORD-101',
    اسم العميل: 'أحمد محمود',
    هاتف العميل: 01011112233
    customerAddress: 'بورسعيد - حي الشرق - شارع طرح البحر',
    اسم التاجر: 'تافيلا ماركت الرئيسي',
    هاتف التاجر: 01211112233
    موقع التاجر: 'بورسعيد - حي الشرق - شارع الجمهورية',
    اسم البريد السريع: 'كابتن كريم حسن',
    هاتف البريد السريع: 01111112233
    DeliveryCompanyName: 'شركة السريع للتوصيل',
    ملخص العنصر: 'عصائر طبيعية + ألبان وحلويات الماركت (3 أصناف)',
    التاريخ والوقت: '2026-12-03 04:15',
    الكمية: 450
    رسوم التوصيل: 35,
    cashCollected: true,
    تم إيداعه في الإدارة: خطأ،
    تم إرجاع: خطأ،
    المرحلة: 'cash_collected'
  },
  {
    المعرف: 'ORD-102',
    اسم العميل: 'منى السيد',
    رقم هاتف العميل: 01022223344
    customerAddress: 'بورسعيد - حي الزهور - مساكن السلام',
    اسم التاجر: 'سوبر ماركت الأمل',
    هاتف التاجر: 01222223344
    موقع التاجر: 'بورسعيد - حي الضواحي',
    courierName: 'كابتن يوسف عادل',
    هاتف البريد السريع: 01122223344
    DeliveryCompanyName: 'شركة الدلتا فاصل',
    ملخص العنصر: 'مخبوزات ومعجنات + مجمدات (4 أصناف)',
    التاريخ والوقت: '2026-12-03 03:40',
    الكمية: 620،
    رسوم التوصيل: 40,
    cashCollected: true,
    تم نقله إلى الإدارة: صحيح،
    تم إرجاع: خطأ،
    المرحلة: 'settled_to_management_net_fee'
  },
  {
    المعرف: 'ORD-103',
    اسم العميل: 'سامح ابراهيم',
    هاتف العميل: 01033334455
    customerAddress: 'بورفؤاد - شارع 23 يوليو',
    اسم التاجر: 'ماركت النور',
    هاتف التاجر: 01233334455
    موقع التاجر: 'بورفؤاد - وسط المدينة',
    اسم البريد السريع: 'كابتن كريم حسن',
    هاتف البريد السريع: 01111112233
    DeliveryCompanyName: 'شركة السريع للتوصيل',
    itemSummary: 'منظفات منزلية (2 صنف)',
    التاريخ والوقت: '2026-12-03 02:50',
    الكمية: 210
    رسوم التوصيل: 30
    cashCollected: false,
    تم إيداعه في الإدارة: خطأ،
    تم إرجاع: صحيح،
    المرحلة: 'approved_with_merchant'
  }
];

const initialMerchantDrafts: MerchantProductDraft[] = [
  {
    المعرف: 'MP-1',
    الاسم: 'دجاج مجمد صافي 1.2 كجم'،
    السعر: 165
    الوزن أو الحجم: '1.2'،
    التفاصيل: 'تبريد و تجميد قياسي - معبأ جاهز للطبخ',
    stockCount: '45',
    الفئة: 'الماركت',
    الفئة الفرعية: 'المشاركات',
    imageUrl: '/1795931586770.jpg',
    حالة الموافقة: 'pending_approval',
    soldLog: {
      معرف البيع: 'SL-901',
      اسم البريد السريع: 'كابتن كريم حسن',
      التاريخ والوقت: '2026-12-03 04:10',
      القيمة: 330،
      تم استلام السعر: صحيح
    }
  }
];

const initialCampaigns: StorefrontCampaign[] = [
  {
    المعرف: 'CMP-1',
    النوع: 'special_offer',
    العنوان: "عرض خاص على العلامة التجارية اليومية"،
    subtitle: 'توصيل سريع مباشرة إلى باب العديد من المميزات',
    نص الشارة: 'عرض خاص',
    DiscountLabel: 'يوفر حتى 15%',
    imageUrl:
      'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=700&q=85',
    targetCategory: 'الماركت',
    نشط: صحيح،
    الأولوية: 1
  },
  {
    المعرف: 'CMP-2',
    النوع: 'okazion',
    العنوان: "أوكازيون الأزياء والإلكترونيات الموسمية"،
    العنوان الفرعي: 'تخفيضات قوية على مختارات مختارة من السوق'،
    badgeText: 'واكازيون',
    DiscountLabel: 'خصم حتى 30%',
    imageUrl:
      'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=700&q=85',
    targetCategory: 'الفئة الحرة',
    نشط: صحيح،
    الأولوية: 2
  }
];

const initialShowcaseValues: ShowcaseValueItem[] = [
  {
    المعرف: 'SV-1',
    labelAr: 'بنر الهوية والشعار الرئيسي',
    labelEn: 'Main Brand Banner',
    valueText: 'قيمة 1 • بعد',
    sectionKey: 'banner',
    مرئي: صحيح
  },
  {
    المعرف: 'SV-2',
    labelAr: 'إعلان الأعضاء الجدد',
    labelEn: "شعار انضمام الشريك"،
    valueText: 'قيمة 2 • مشاركة',
    sectionKey: 'partner_cta',
    مرئي: صحيح
  },
  {
    المعرف: 'SV-3',
    labelAr: 'شبكة الأقسام الرئيسية',
    labelEn: "شبكة الفئات الرئيسية"،
    valueText: 'قيمة 3 • الأقسام',
    sectionKey: 'main_cats',
    مرئي: صحيح
  },
  {
    المعرف: 'SV-4',
    labelAr: 'شريط المنتجات المميزة',
    labelEn: 'قطاع المنتجات المميزة'،
    valueText: 'قيمة 4 • المنتجات'،
    sectionKey: 'featured_products',
    مرئي: صحيح
  },
  {
    المعرف: 'SV-5',
    labelAr: 'تصنيفات تهمك (الأعلى للعرض)',
    labelEn: 'الفئات التي قد تعجبك',
    valueText: 'قيمة 5 • العرض العلوي',
    sectionKey: 'interesting_cats',
    مرئي: صحيح
  },
  {
    المعرف: 'SV-6',
    labelAr: 'بطاقة ترقبوا الافتتاح',
    labelEn: 'بطاقة الافتتاح قريباً',
    valueText: 'قيمة 6 • الافتتاح',
    sectionKey: 'opening_soon',
    مرئي: صحيح
  }
];

const newRequestedCategories = [
  {
    الاسم: 'الأمواج',
    الفئات الفرعية: [
      {
        الاسم: 'وجبات وأطعمة متنوعة'،
        Products: ['وجبة غذائية جاهزة', 'وجبة سريعة التحضير']
      }
    ]
  },
  {
    الاسم: 'الملابس الرجالية',
    الفئات الفرعية: [
      {
        الاسم: 'تيشيرتات وقمصان رجالية'،
        المنتجات: [
          'تيشيرت قطن للرجال',
          'قميص رجالي كم طويل',
          'قميص بولو رجالي عصري'
        ]
      },
      {
        الاسم: 'بنات ناطال وبدل وتريننج للرجال'،
        المنتجات: [
          'بنطلون جينز رجالي',
          'بنطلون قماش رجالي كلاسيك',
          'طقم تريننج رياضي للرجال'
        ]
      }
    ]
  },
  {
    الاسم: 'المتاجر الحريمية',
    الفئات الفرعية: [
      {
        الاسم: 'بلوزات وفساتين حريمي'،
        المنتجات: [
          'بلوزة شيفون حريمي أنيقة',
          'فستان يومي حريمي',
          'واجيجان خفيف حريمي'
        ]
      },
      {
        الاسم: 'بنات ناطحة وعبايات حريمي'،
        المنتجات: [
          'بنطلون واسع حريمي مريح',
          'عباية استقبال حريمي مطرزة',
          'طقم بيتي قطني حريمي'
        ]
      }
    ]
  },
  {
    الاسم: 'اللان الأخضر',
    الفئات الفرعية: [
      {
        الاسم: 'أطقم لانجيري ناعمة',
        المنتجات: ['طقم لانجيري دانتيل ناعم', 'بيبي دول حريري مريح', 'روب لانجيري دانتيل']
      },
      {
        الاسم: 'ملابس داخلية مريحة'،
        المنتجات: ['طقم قطني ناعم يومي', 'بودي لانجيري خفيف']
      }
    ]
  },
  {
    الاسم: 'ملابس الأطفال',
    الفئات الفرعية: [
      {
        الاسم: 'ملابس أولاد وبنات أطفال'،
        المنتجات: [
          'طقم أطفال ولادي قطن',
          'فستان بناتي أطفال ناشئين',
          'قميص أطفال ممتع'
        ]
      },
      {
        الاسم: 'ملابس مواليد وبيبي',
        Products: ['سالوبيت مواليد قطن ناعم', 'طقم بيبي 5 قطع']
      }
    ]
  },
  {
    الاسم: 'الضروري',
    الفئات الفرعية: [
      {
        الاسم: 'حصة حريمي',
        المنتجات: ['حذاء حريمي مريح للمشي', 'سنيكرز حريمي رياضي عصري']
      },
      {
        الاسم: 'واهب أولاد',
        المنتجات: ['حذاء أولادي رياضي عملي', 'حذاء أولادي يومي']
      },
      {
        الاسم: 'حافظ على البيئة',
        المنتجات: ['حذاء جلد رجالي كلاسيك', 'سنيكرز رياضي رياضي رجالي']
      },
      {
        الاسم: 'واحة أطفال',
        المنتجات: ['حذاء أطفال خفيف ومرن', 'سليبر أطفال أسرة مريحة']
      }
    ]
  },
  {
    الاسم: 'الشنط الحريمي',
    الفئات الفرعية: [
      {
        الاسم: 'شنط كروس وتوت حريمي',
        المنتجات: [
          'شنطة كروس بودي حريمي',
          'شنطة توت كبيرة حريمي',
          'شنطة كتف حريمي جلد'
        ]
      }
    ]
  },
  {
    الاسم: شنط المدارس والسفر,
    الفئات الفرعية: [
      {
        الاسم: 'شنط شركات',
        Products: ['حقيبة ظهر مدرسية ملونة', 'شنطة مدرسة بعجل العملية']
      },
      {
        الاسم: 'شنط سفر',
        المنتجات: ['حقيبة سفر بعجل مساعد', 'حقيبة سفر بعجل يدوية']
      }
    ]
  },
  {
    الاسم: 'إكسسوارات',
    الفئات الفرعية: [
      {
        الاسم: 'ساعات ومجوهرات ونظارات',
        المنتجات: ['ساعة يد عصرية كلاسيك', 'طقم إكسسوارات شمسية', 'نظارة حماية من الأشعة فوق البنفسجية']
      }
    ]
  },
  {
    الاسم: 'المكياج',
    الفئات الفرعية: [
      {
        الاسم: "مستحضرات التجميل والمكياج اليومي"،
        المنتجات: [
          ""باليت ظلال العيون""
          'أحمر شفاه ثابت بتركيبة مرطبة',
          'ماسيرا ذهبية للرموش'
        ]
      }
    ]
  },
  {
    الاسم: 'إلكترونيات',
    الفئات الفرعية: [
      {
        الاسم: 'سماعات ذكية وشواحن وواسعة',
        المنتجات: [
          'سماعة بيتزا بي',
          'مُصدّر سريع من النوع C',
          'باور بانك محمول 20000 مللي أمبير'
        ]
      }
    ]
  }
];

const extraEgyptCategories = [
  {
    الاسم: "التسالي والمقرمشات والشيبس"،
    الفئات الفرعية: [
      {
        الاسم: 'الشيبس والمقرمشات',
        المنتجات: [
          'شيبسي عائلي بالملح',
          'شيبسي عائلي بالجبنة المتبلة',
          'شيبسي عائلي بالنشاطات والليمون',
          'شيتوس بالجبنة مقرمش',
          'دوريتوس ناتشوز بالزيوة'
        ]
      },
      {
        الاسم: "المسليات والمكسرات والبلب والسوداني"،
        المنتجات: ['لب سوبر محمص مملح', 'فول سوداني مقشر مملح', 'مكسرات مشكلة محمصة']
      }
    ]
  },
  {
    الاسم: 'المياه الباطلة',
    الفئات الفرعية: [
      {
        الاسم: 'كولا ومياه غازية واسعة النطاق'،
        المنتجات: ['كوكاكولا كانز 330 مل', 'بيبسي كانز 330 مل', 'بيبسي عائلي 2.5 لتر']
      },
      {
        الاسم: 'نكهات فواكه والليمون والجيش الكبير',
        المنتجات: [
          'سبيرو سباتس تفاح 350 مل',
          'سبيرو سباتس ليمون 350 مل',
          'فانتا برتقال كانز 330 مل'
        ]
      }
    ]
  }
];

const categoryImages: Record<string, string> = {
  الماركت:
    'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=700&q=85',
  العناصر:
    'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=700&q=85',
  'الملابس الرجالية':
    'https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&w=700&q=85',
  'المتاجرة الحريمية':
    'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=700&q=85',
  اللان الساخن:
    'https://images.unsplash.com/photo-1582538885592-e70a5d7ab3d3?auto=format&fit=crop&w=700&q=85',
  'ملابس الأطفال':
    'https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=700&q=85',
  عنصر:
    'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=700&q=85',
  'الشنط الحريمي':
    'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=700&q=85',
  'شنط الدراجات والسفر':
    'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=700&q=85',
  هم:
    'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=700&q=85',
  العناصر:
    'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=700&q=85',
  العناصر:
    'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=700&q=85',
  'الخضروات والجبن':
    'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=700&q=85',
  'اللجام والجبن':
    'https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?auto=format&fit=crop&w=700&q=85',
  'الأسد والجزر البحري':
    'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=700&q=85',
  'الأخوبان والجبن':
    'https://images.unsplash.com/photo-1628088062854-d1870b4553da?auto=format&fit=crop&w=700&q=85',
  'البهو والجبن':
    'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=700&q=85',
  'المطاعم والمأكولات':
    'https://images.unsplash.com/photo-1544145945-f9045340c7e?auto=format&fit=crop&w=700&q=85',
  الزودات: '/1795931586770.jpg',
  'الأدوات والأدوات':
    'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=700&q=85',
  'الحلويات والآيس كريم':
    'https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=700&q=85',
  'العمل والمنزل':
    'https://images.unsplash.com/photo-1585421514284-efb74c2b69ba?auto=format&fit=crop&w=700&q=85',
  'الناية وجه':
    'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=700&q=85',
  'التسير والمقرمشات والشبس':
    'https://images.unsplash.com/photo-1621447504864-d8686e12698c?auto=format&fit=crop&w=700&q=85',
  'المياه الباهرة':
    'https://images.unsplash.com/photo-1554866585-cd94860890b7?auto=format&fit=crop&w=700&q=85'
};

const requestedSectionProducts: StoreProduct[] = [
  {
    المعرف: 'mkt-top-1',
    الاسم: "سلة الأساسات التجارية اليومية"،
    description: 'أرز + زيت + سكر + ألبان وحلويات ماركت',
    السعر: 220،
    الفئة: 'الماركت',
    الفئة الفرعية: 'قيادات الماركت',
    صورة:
      'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=700&q=85',
    العلامة التجارية: 'تافيلا سوق',
    البديل: "باقة يومية"
    حجم الحزمة: '5'
    التوافر: 'متاح'
  },
  {
    المعرف: 'men-1',
    الاسم: 'تيشيرت قطن قطن'،
    description: 'قطن 100% مريح للارتداء اليومي',
    السعر: 240،
    الفئة: 'الملابس الرجالية',
    تصنيف فرعي: 'تيشيرتات وقمصان رجالية',
    صورة:
      'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=700&q=85',
    العلامة التجارية: 'تافلا التجارية',
    المتغير: 'قصاصة بريد',
    حجم الحزمة: 'مقاسات M-XXL',
    التوافر: 'متاح'
  },
  {
    المعرف: 'women-1',
    الاسم: "بلوزة حريمي أنيقة"
    description: 'خامة ناعمة وانسيابية للإطلالات اليومية',
    السعر: 360،
    الفئة: 'المتاجرة الحريمية',
    فئة فرعية: 'بلوزات وفساتين حريمي',
    صورة:
      'https://images.unsplash.com/photo-1564257631407-4deb25f9c8e7?auto=format&fit=crop&w=700&q=85',
    العلامة التجارية: 'تافيلا مودا',
    البديل: 'قصة بري',
    حجم الحزمة: 'مقاسات من S إلى XL',
    التوافر: 'متاح'
  },
  {
    المعرف: 'ling-1',
    الاسم: 'طقم لانجيري دانتيل ناعم',
    description: 'خامة جيدة للمشاة بتفاصيل دانتيل راقية',
    السعر: 320
    الفئة: 'اللان الشرقي',
    فئة فرعية: 'أطقم لانجيري ناعمة',
    صورة:
      'https://images.unsplash.com/photo-1582538885592-e70a5d7ab3d3?auto=format&fit=crop&w=700&q=85',
    العلامة التجارية: 'تافلا سوت',
    المتغير: 'دانتيار حامض',
    حجم الحزمة: 'سندات SL',
    التوافر: 'متاح'
  },
  {
    المعرف: 'kids-1',
    الاسم: 'طقم أطفال ولادي قطن'،
    الوصف: 'قطن لطيف على عظام الأطفال ومناسب للحركة',
    السعر: 260،
    الفئة: 'ملابس الأطفال',
    فئة فرعية: 'ملابس أولاد وبنات أطفال',
    صورة:
      'https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=700&q=85',
    العلامة التجارية: 'تافيلا كوز',
    المتغير: 'ورقة جلدية',
    حجم العبوة: 'أعمار 2-10 سنوات',
    التوافر: 'متاح'
  },
  {
    المعرف: 'shoe-w-1',
    الاسم: 'حذاء حريمي مريح للمشي',
    الوصف: "نعل مرن وخفيف كل يوم",
    السعر: 490،
    الفئة: 'الضروري',
    الفئة الفرعية: 'حصة حريمي',
    صورة:
      'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=700&q=85',
    العلامة التجارية: 'تافيلا شوز',
    المتغير: 'بشرمي',
    حجم الحزمة: 'مقاسات 36-41',
    التوافر: 'متاح'
  },
  {
    المعرف: 'wbag-1',
    الاسم: 'شنطة كروس بودي حريمي',
    الوصف: "تصميم عصري للرياضة العسكرية"،
    السعر: 450،
    الفئة: 'الشنط الحريمي',
    تصنيف فرعي: 'شنط كروس وتوت حريمي',
    صورة:
      'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=700&q=85',
    العلامة التجارية: 'تافيلا باجز',
    البديل: 'كروس حريمي',
    حجم العبوة: ' ' ' ',
    التوافر: 'متاح'
  },
  {
    المعرف: 'tbag-1',
    الاسم: 'حقيبة ظهر مدرسية متجددة',
    description: 'سلسلة مبسطة للكتب المدرسية',
    السعر: 380
    الفئة: 'شنط المدارس والسفر',
    الفئة الفرعية: 'شنط دراجات',
    صورة:
      'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=700&q=85',
    العلامة التجارية: 'تافلا تراجور',
    البديل: 'شنطة مدرسة',
    حجم الحزمة: 'الحزمة مدرسي',
    التوافر: 'متاح'
  },
  {
    المعرف: 'acc-1',
    الاسم: 'ساعة يد عصرية كلاسيك',
    description: 'تصميم أنيق للاستخدام اليومي والمناسبات',
    السعر: 590،
    الفئة: 'إكسسوارات',
    تصنيف فرعي: 'ساعات ومجوهرات ونظارات',
    صورة:
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=700&q=85',
    العلامة التجارية: 'تافيلا أكسشوريز',
    البديل: 'حملة بريد',
    حجم الحزمة: 'حجم الحزمة',
    التوافر: 'متاح'
  },
  {
    المعرف: 'mkp-1',
    الاسم: "باليت مكياج للعيون والوجه"،
    description: 'ألوان متنوعة وثابتة لإطلالة الجذب'،
    السعر: 310،
    الفئة: 'المكياج',
    فئة فرعية: 'مستحضرات تجميل ومكياج يومي',
    صورة:
      'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=700&q=85',
    العلامة التجارية: 'تافيلا بيوتي',
    البديل: 'مكياج يومي',
    حجم الحزمة: 'حجم الحزمة',
    التوافر: 'متاح'
  },
  {
    المعرف: 'elec-1',
    الاسم: 'سماعة بلوتوث لاسلكية'،
    description: 'صوت نقي واتصال مستقر للاستماع والمكالمات',
    السعر: 680،
    الفئة: 'أجهزة كمبيوتر',
    فئة فرعية: 'سماعات ذكية وشواحن وواسعة',
    صورة:
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=700&q=85',
    العلامة التجارية: 'تافلا جر',
    المتغير: 'لا أرضية',
    حجم الحزمة: 'حجم الحزمة',
    التوافر: 'متاح'
  }
];

const defaultMarketPriceByCategory: Record<string, number> = {
  الماركت: 55،
  العناصر: 65،
  'الأوراق الصينية': 320,
  'الأوراق الحريمية': 420,
  اللان تور: 290،
  'أوراق الأطفال': 260,
  العدد: 450
  'الشنط الحريمي': 480،
  'شنط المدارس والسفر': 650,
  العدد: 280
  العدد: 290،
  العناصر: 650،
  'الخضروات والسكاكين': 30,
  'اللاذ والجبن': 240,
  'الأسماك والمأكولات البحرية': 185,
  'الأجبان والجبن': 55،
  'البهو والجبن': 40,
  'المطاعم والمأكولات': 25،
  المقاييس: 125
  'المشاريع والمعجنات': 35،
  'الحلويات والآيس كريم': 45,
  'العمل والمنزل': 65,
  'الناية الخارجية': 70,
  "التسالي والمقرمشات والشيبس": 20,
  'المياه الباهرة': 15
};

const foodCategories = مجموعة جديدة([
  'الماركت',
  'الأمواج',
  'الخضروات والحلويات',
  'الغطاء والجبن',
  'الأسد والجزر البحري',
  'الأكلبون والجبن',
  'البهو والجبن',
  'المطاعم والمأكولات',
  'المنشورات',
  'المنشورات والمنشورات',
  'الحلويات والآيس كريم',
  'الطعام والطعام الجاهز',
  'البيتزا به طائر',
  'الكافيهات والجبنة',
  'التراسي والمقرمشات والشيبس',
  'المياه الباهرة'
]);

const normalizeText = (value: string): string =>
  value.trim().replace(/\s+/g, ' ').toLocaleLowerCase('ar');

const generateActivationCode = (): string =>
  String(Math.floor(100000 + Math.random() * 900000));

type CatalogSubcategoryDef = { name: string; products: string[] };
نوع CatalogCategoryDef = { الاسم: سلسلة نصية؛ الفئات الفرعية: CatalogSubcategoryDef[] };

const filteredCatalogBase = catalog.filter(
  (cat) => !isIsisItem(cat.name) && !cat.subcategories.some((s) => isIsisItem(s.name))
);

const rawCombinedCategories = [
  ...newRequestedCategories,
  ...filteredCatalogBase.map((c) => ({
    ...ج،
    الفئات الفرعية: c.subcategories
      .filter((s) => !isIsisItem(s.name))
      .map((s) => ({
        ...,
        المنتجات: s.products.filter((p) => !isIsisItem(p))
      }))
  })),
  ...فئات مصر الإضافية
];

const buildInitialCatalogMap = (): Map<string, CatalogCategoryDef> => {
  const map = new Map<string, CatalogCategoryDef>();

  const ensureCat = (catName: string): CatalogCategoryDef => {
    const targetName = normalizeMergedCategory(catName);
    إذا لم يكن (map.has(targetName)) {
      map.set(targetName, { name: targetName, subcategories: [] });
    }
    return map.get(targetName)!;
  };

  ensureCat('الزورت');

  for (const rawCat of rawCombinedCategories) {
    const targetCat = ensureCat(rawCat.name);
    const wasMergedIntoMarket =
      targetCat.name === 'الماركت' && RawCat.name.trim() !== 'الماركت';

    for (const sub of rawCat.subcategories) {
      const subLabel = wasMergedIntoMarket
        `${rawCat.name} - ${sub.name}`
        : sub.name;
      const existingSub = targetCat.subcategories.find(
        (s) => normalizeText(s.name) === normalizeText(subLabel)
      );
      إذا (كان العنصر الفرعي موجودًا) {
        for (const prodName of sub.products) {
          إذا (
            !existingSub.products.some(
              (ع) => تطبيع النص (ع) === تطبيع النص (اسم المنتج)
            )
          ) {
            existingSub.products.push(prodName);
          }
        }
      } else {
        targetCat.subcategories.push({
          الاسم: subLabel،
          المنتجات: Array.from(new Set(sub.products))
        });
      }
    }
  }

  إرجاع الخريطة؛
};

const initialMergedCatalog: CatalogCategoryDef[] = Array.from(
  buildInitialCatalogMap().values()
);

const detailedProducts: StoreProduct[] = catalogProducts
  .filter(
    (العنصر) =>
      !isIsisItem(
        اسم العنصر،
        item.brand,
        item.category,
        item.subcategory,
        item.variant
      )
  )
  .map((item, idx) => {
    const mappedCategory = normalizeMergedCategory(item.category);
    const mappedSubcategory =
      MappedCategory === 'الماركت' && item.category !== 'الماركت'
        `${item.category} - ${item.subcategory || 'عام'}`
        : item.subcategory;

    إرجاع {
      id: item.id || `detailed-${idx}`,
      الاسم: item.name,
      الوصف: item.variant,
      السعر:
        سعر التجزئة للعنصر ??
        defaultMarketPriceByCategory[mappedCategory] ??
        35،
      الفئة: mappedCategory،
      الفئة الفرعية: mappedSubcategory,
      image: resolveSafeImage(
        item.imageUrl,
        categoryImages[mappedCategory] || LOGO_IMAGE
      ),
      العلامة التجارية: item.brand,
      المتغير: item.variant,
      حجم الحزمة: item.packSize,
      التوافر:
        إذا كانت حالة التوفر تساوي 'price_pending'، فسيتم عرضها على أنها 'available'، وإلا فسيتم عرضها على أنها 'availability'.
    };
  });

const seenProductKeys = new Set<string>();
const seenProductIds = new Set<string>();

const uniqueInitialProducts: StoreProduct[] = [
  ...requestedSectionProducts,
  ...منتجات مفصلة
]
  .map((item) => {
    const mappedCat = normalizeMergedCategory(item.category);
    const mappedSub =
      MappedCat === 'الماركت' && item.category !== 'الماركت'
        `${item.category} - ${item.subcategory || 'عام'}`
        : item.subcategory;
    إرجاع {
      ...عنصر،
      الفئة: mappedCat،
      الفئة الفرعية: mappedSub
    };
  })
  .filter((item) => {
    إذا (
      isIsisItem(
        اسم العنصر،
        item.brand,
        item.category,
        item.subcategory,
        item.description,
        item.variant
      )
    ) {
      إرجاع خطأ؛
    }
    const key = `${item.category}|${normalizeText(item.subcategory)}|${normalizeText(
      اسم العنصر
    )}`;
    إذا كان (seenProductKeys.has(key) || seenProductIds.has(item.id)) إرجاع خطأ؛
    seenProductKeys.add(key);
    seenProductIds.add(item.id);
    إرجاع صحيح؛
  });

const additionalCatalogProducts: StoreProduct[] = initialMergedCatalog.flatMap(
  (category, categoryIndex) =>
    category.subcategories.flatMap((subcategory, subcategoryIndex) =>
      subcategory.products
        .filter(
          (اسم المنتج) =>
            !isIsisItem(productName, category.name, subcategory.name)
        )
        .map((productName, productIndex) => {
          const key = `${category.name}|${normalizeText(
            اسم الفئة الفرعية
          )}|${normalizeText(productName)}`;
          إذا كان المفتاح موجودًا في قائمة مفاتيح المنتجات المرئية، فسيتم إرجاع قيمة فارغة.
          seenProductKeys.add(key);

          let candidateId = `catalog-${categoryIndex}-${subcategoryIndex}-${productIndex}`;
          let suffix = 1;
          بينما (seenProductIds.has(candidateId)) {
            candidateId = `catalog-${categoryIndex}-${subcategoryIndex}-${productIndex}-${suffix++}`;
          }
          seenProductIds.add(candidateId);

          إرجاع {
            id: candidateId,
            الاسم: اسم المنتج،
            الوصف: `${subcategory.name} • ${category.name}`,
            السعر: سعر السوق الافتراضي حسب الفئة[اسم الفئة] ?? 45،
            الفئة: category.name,
            الفئة الفرعية: اسم الفئة الفرعية،
            صورة: resolveSafeImage(categoryImages[category.name], LOGO_IMAGE),
            العلامة التجارية: 'تافلا',
            المتغير: subcategory.name،
            حجم الحزمة: 'متوفر',
            التوافر: 'متاح' كثابت
          };
        })
        .filter((item): item is StoreProduct => item !== null)
    )
);

const baseProducts: StoreProduct[] = [
  ...uniqueInitialProducts,
  ...منتجات إضافية من الكتالوج
];

const canAddToCart = (item: StoreProduct): boolean => {
  إذا كانت حالة التوفر (item.availability) تساوي 'out_of_stock'، فسيتم إرجاع القيمة false.
  return item.availability === 'available' || foodCategories.has(item.category);
};

const getCategoryImage = (name: string): string =>
  resolveSafeImage(categoryImages[name], SAFE_FALLBACK_IMAGE);

دالة ProductCardDetails({
  عنصر،
  اللغة،
  onAdd,
  onDetails
}: {
  العنصر: StoreProduct؛
  اللغة: اللغة؛
  onAdd: (id: string) => void;
  onDetails: (item: StoreProduct) => void;
}) {
  const isAr = language === 'ar';
  const briefSpecs = [item.brand, item.packSize].filter(Boolean).join(' • ');

  إرجاع (
    <div className="tavila-product-square">
      <div className="tavila-promo-badge">
        <Sparkles size={10} />
        <span>{هل ? BRAND_SLOGAN_AR : BRAND_SLOGAN_EN}</span>
      </div>

      <div className="tavila-product-square-column">
        <img
          src={resolveSafeImage(
            item.image || categoryImages[item.category],
            صورة الشعار
          )}
          alt={item.name}
          تحميل "كسول"
          className="tavila-product-top-img"
          onError={(event) => {
            event.currentTarget.src = resolveSafeImage(
              categoryImages[item.category],
              صورة الشعار
            );
          }}
        />
        <div className="tavila-product-horizontal-meta">
          <h3 className="tavila-product-item-title">{item.name}</h3>
          {briefSpecs && (
            <p className="tavila-product-bold-details">{briefSpecs}</p>
          )}
          <strong className="tavila-product-price">
            {item.price === null
              ؟ isAr
                ؟ 'السعر يحدد عند الطلب'
                السعر عند الطلب
              : formatMoney(language, item.price)}
          </strong>
        </div>
      </div>

      <div className="tavila-product-square-actions">
        <زر
          نوع "زر"
          className="tavila-card-btn"
          onClick={() => onDetails(item)}
        >
          {هل؟ 'التفاصيل' : 'التفاصيل'}
        </button>
        <زر
          نوع "زر"
          className="tavila-card-btn orange"
          disabled={!canAddToCart(item)}
          onClick={() => onAdd(item.id)}
        >
          <Plus size={11} style={{ verticalAlign: 'middle' }} />{' '}
          {هل؟ 'أضف للسلة' : 'أضف'}
        </button>
      </div>
    </div>
  );
}

export default function App() {
  const [language, setLanguage] = useState<Language>(() =>
    SafeStorageGet('tavila-language') === 'en' ? 'en' : 'ar'
  );

  const [pageZoom, setPageZoom] = useState<number>(() => {
    const raw = Number(safeStorageGet('tavila-page-zoom'));
    إذا كان (العدد.محدود(القيمة الأصلية) و(القيمة الأصلية >= الحد الأدنى لتكبير الصفحة و(القيمة الأصلية <= الحد الأقصى لتكبير الصفحة) {
      إرجاع الخام؛
    }
    إرجاع 100؛
  });

  const [customerServicePhone, setCustomerServicePhone] = useState<string>(
    () => safeStorageGet('tavila-cs-phone') || ''
  );
  const [whatsappSupportNumber, setWhatsappSupportNumber] = useState<string>(
    () => safeStorageGet('tavila-wa-number') || ''
  );
  const [whatsappWelcomeMessage, setWhatsappWelcomeMessage] = useState<string>(
    () =>
      safeStorageGet('tavila-wa-greeting') ||
      'مرحباً، أتواصل مع خدمة عملاء TAVILA وأحتاج إلى المساعدة.'
  );
  const [csPhoneDraft, setCsPhoneDraft] = useState<string>(
    () => safeStorageGet('tavila-cs-phone') || ''
  );
  const [waNumberDraft, setWaNumberDraft] = useState<string>(
    () => safeStorageGet('tavila-wa-number') || ''
  );
  const [waGreetingDraft, setWaGreetingDraft] = useState<string>(
    () =>
      safeStorageGet('tavila-wa-greeting') ||
      'مرحباً، أتواصل مع خدمة عملاء TAVILA وأحتاج إلى المساعدة.'
  );
  const [showNearbyStoresSection, setShowNearbyStoresSection] = useState<boolean>(
    () => safeStorageGet('tavila-nearby-stores') !== 'false'
  );

  const [callCenterPartners, setCallCenterPartners] = useState<
    CallCenterPartnerRecord[]
  >(() => {
    حاول {
      const raw = safeStorageGet('tavila-cc-partners');
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      إرجاع [];
    }
  });
  const [activeCallCenterAgentId, setActiveCallCenterAgentId] = useState<
    سلسلة نصية | فارغ
  >(null);
  const [ccLoginIdentifier, setCcLoginIdentifier] = useState('');
  const [ccLoginPassword, setCcLoginPassword] = useState('');

  const [callCenterComplaints, setCallCenterComplaints] = useState<
    CallCenterComplaintRecord[]
  >(() => {
    حاول {
      const raw = safeStorageGet('tavila-cc-complaints');
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      إرجاع [];
    }
  });

  const [callCenterActivityLogs, setCallCenterActivityLogs] = useState<
    CallCenterActivityLogRecord[]
  >(() => {
    حاول {
      const raw = safeStorageGet('tavila-cc-logs');
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      إرجاع [];
    }
  });

  const [renamedCategories, setRenamedCategories] = useState<
    سجل<سلسلة، سلسلة>
  >({});
  const [removedCategories, setRemovedCategories] = useState<string[]>([]);
  const [customCategoryImages, setCustomCategoryImages] = useState<
    سجل<سلسلة، سلسلة>
  >({});
  const [customCategoryOrder, setCustomCategoryOrder] = useState<string[]>([]);
  const [displayLayoutMode, setDisplayLayoutMode] = useState<
    الأولوية | الأكثر مبيعًا | الترتيب الأبجدي
  >('priority');
  const [extraSubcategoriesByCat, setExtraSubcategoriesByCat] = useState<
    سجل<سلسلة، سلسلة[]>
  >({});
  const [customCatalogProducts, setCustomCatalogProducts] = useState<
    StoreProduct[]
  >([]);
  const [categorySalesBoost, setCategorySalesBoost] = useState<
    سجل<سلسلة، رقم>
  >({});

  const [showcaseValues, setShowcaseValues] = useState<ShowcaseValueItem[]>(
    initialShowcaseValues
  );
  const [campaigns, setCampaigns] = useState<StorefrontCampaign[]>(
    الحملات الأولية
  );

  const [gmNewCatName, setGmNewCatName] = useState('');
  const [gmNewCatSalesScore, setGmNewCatSalesScore] = useState('750');
  const [gmNewCatImage, setGmNewCatImage] = useState('');
  const [gmSubParentCat, setGmSubParentCat] = useState('إلكترونيات');
  const [gmNewSubName, setGmNewSubName] = useState('');
  const [gmRenameTargetCat, setGmRenameTargetCat] = useState('إلكترونيات');
  const [gmRenameNewLabel, setGmRenameNewLabel] = useState('');

  const [cmpType, setCmpType] = useState<StorefrontCampaignType>('special_offer');
  const [cmpTitle, setCmpTitle] = useState('');
  const [cmpSubtitle, setCmpSubtitle] = useState('');
  const [cmpBadgeText, setCmpBadgeText] = useState('');
  const [cmpDiscountLabel, setCmpDiscountLabel] = useState('');
  const [cmpTargetCategory, setCmpTargetCategory] = useState('السوقت');
  const [cmpImageUrl, setCmpImageUrl] = useState('');

  const [removedProductIds] = useState<string[]>([]);
  const [productOverrides] = useState<
    سجل<
      سلسلة نصية،
      {
        الاسم؟: سلسلة نصية؛
        السعر؟: رقم | لا شيء؛
        الوصف؟: سلسلة نصية؛
        صورة؟: سلسلة نصية؛
        category?: string;
        subcategory?: string;
      }
    >
  >({});

  const [liveClock, setLiveClock] = useState<string>(() =>
    new Date().toLocaleTimeString('ar-EG', {
      الساعة: رقمان،
      دقيقة: 'رقمين'،
      الثاني: 'رقمان'
    })
  );

  useEffect(() => {
    const timer = window.setInterval(() => {
      setLiveClock(
        new Date().toLocaleTimeString(language === 'ar' ? 'ar-EG' : 'en-US', {
          الساعة: رقمان،
          دقيقة: 'رقمين'،
          الثاني: 'رقمان'
        })
      );
    }, 1000);
    return () => window.clearInterval(timer);
  }, [language]);

  useEffect(() => {
    safeStorageSet('tavila-page-zoom', String(pageZoom));
    document.documentElement.style.fontSize = `${(pageZoom / 100) * 16}px`;
    return () => {
      document.documentElement.style.fontSize = '';
    };
  }, [pageZoom]);

  useEffect(() => {
    إذا لم يتم تكوين Supabase، فقم بالإرجاع؛
    let active = true;
    سوبرابيس
      .from('tavila_homepage_settings')
      .select('*')
      .eq('id', 'default')
      .maybeSingle()
      .then(({ data }) => {
        إذا لم يكن هناك نشاط أو بيانات، فقم بالخروج.
        إذا (
          نوع بيانات رقم هاتف خدمة العملاء هو 'نص' &&
          data.customer_service_phone
        ) {
          setCustomerServicePhone(data.customer_service_phone);
          setCsPhoneDraft(data.customer_service_phone);
        }
        إذا كان نوع بيانات رقم واتساب هو سلسلة نصية وكان رقم واتساب موجودًا بالفعل {
          setWhatsappSupportNumber(data.whatsapp_number);
          setWaNumberDraft(data.whatsapp_number);
        }
        إذا (
          نوع بيانات رسالة الترحيب في واتساب هو 'نص' &&
          data.whatsapp_welcome_message
        ) {
          setWhatsappWelcomeMessage(data.whatsapp_welcome_message);
          setWaGreetingDraft(data.whatsapp_welcome_message);
        }
        إذا كان نوع البيانات `data.nearby_stores_visible` يساوي 'boolean'،
          setShowNearbyStoresSection(data.nearby_stores_visible);
        }
      });
    return () => {
      نشط = خطأ؛
    };
  }, []);

  useEffect(() => {
    safeStorageSet('tavila-cs-phone', customerServicePhone);
  }, [customerServicePhone]);

  useEffect(() => {
    safeStorageSet('tavila-wa-number', whatsappSupportNumber);
  }, [whatsappSupportNumber]);

  useEffect(() => {
    safeStorageSet('tavila-wa-greeting', whatsappWelcomeMessage);
  }, [whatsappWelcomeMessage]);

  useEffect(() => {
    safeStorageSet('tavila-nearby-stores', String(showNearbyStoresSection));
  }, [showNearbyStoresSection]);

  useEffect(() => {
    safeStorageSet('tavila-cc-partners', JSON.stringify(callCenterPartners));
  }, [callCenterPartners]);

  useEffect(() => {
    safeStorageSet('tavila-cc-complaints', JSON.stringify(callCenterComplaints));
  }, [callCenterComplaints]);

  useEffect(() => {
    safeStorageSet('tavila-cc-logs', JSON.stringify(callCenterActivityLogs));
  }, [callCenterActivityLogs]);

  const handleZoomIn = () =>
    setPageZoom((z) => Math.min(MAX_PAGE_ZOOM, z + PAGE_ZOOM_STEP));
  const handleZoomOut = () =>
    setPageZoom((z) => Math.max(MIN_PAGE_ZOOM, z - PAGE_ZOOM_STEP));
  const handleZoomReset = () => setPageZoom(100);

  const [showSessionSplash, setShowSessionSplash] = useState<boolean>(() => {
    حاول {
      return sessionStorage.getItem('tavila-session-splash-shown') !== 'true';
    } catch {
      إرجاع خطأ؛
    }
  });

  const dismissSessionSplash = () => {
    setShowSessionSplash(false);
    حاول {
      sessionStorage.setItem('tavila-session-splash-shown', 'true');
    } catch {
      // تجاهل خطأ التخزين
    }
  };

  const [hiddenInstaPayNumber, setHiddenInstaPayNumber] = useState<string>(
    INITIAL_HIDDEN_INSTAPAY
  );
  const [hiddenWalletNumber, setHiddenWalletNumber] = useState<string>(
    محفظة مخفية أولية
  );
  const [newInstaPayDraft, setNewInstaPayDraft] = useState<string>(
    INITIAL_HIDDEN_INSTAPAY
  );
  const [newWalletDraft, setNewWalletDraft] = useState<string>(
    محفظة مخفية أولية
  );
  const [showHiddenChannelsForGM, setShowHiddenChannelsForGM] =
    useState<boolean>(false);

  const [activeAdminPin, setActiveAdminPin] = useState<string>(
    رقم التعريف الشخصي الافتراضي للمشرف الرئيسي
  );
  const [newAdminPinDraft, setNewAdminPinDraft] = useState<string>('');
  const [gmailApprovalChecked, setGmailApprovalChecked] = useState<boolean>(false);

  const [merchantOrderNotificationsActive, setMerchantOrderNotificationsActive] =
    useState<boolean>(true);
  const [courierOrderNotificationsActive, setCourierOrderNotificationsActive] =
    useState<boolean>(true);

  const [freeActivationCode, setFreeActivationCode] = useState<string>(() =>
    generateActivationCode()
  );
  const [codeDeliveryChannel, setCodeDeliveryChannel] = useState<
    'هاتف' | 'واتساب' | 'جيميل'
  >('whatsapp');
  const [codeDeliveryTarget, setCodeDeliveryTarget] = useState<string>('');

  const [orderFinancialAdj, setOrderFinancialAdj] = useState<
    سجل<
      سلسلة نصية،
      { discount: number; bonus: number; steadyToTavila: boolean }
    >
  >({});

  const [securityAlertsLog, setSecurityAlertsLog] = useState<string[]>([
    `المدير العام مؤهل: ${SUPER_ADMIN_FULL_NAME}`
  ]);

  const recordAuditEntry = (entry: string) => {
    setSecurityAlertsLog((prev) => [sanitizeInput(entry), ...prev.slice(0, 24)]);
  };

  const appendCallCenterLog = (
    المدخل: حذف <CallCenterActivityLogRecord, 'id' | 'createdAt'>
  ) => {
    سجل ثابت: CallCenterActivityLogRecord = {
      ...مدخل،
      id: `LOG-${Date.now().toString().slice(-5)}`,
      createdAt: new Date().toISOString().slice(0, 16).replace('T', ' ')
    };
    setCallCenterActivityLogs((prev) => [record, ...prev]);

    إذا (تم تكوين Supabase) {
      سوبرابيس
        .from('call_center_activity_logs')
        .insert({
          اسم_الممثل: record.actorName,
          actor_role: record.actorRole,
          order_id: record.orderId,
          نوع_الإجراء: record.actionType,
          action_result: record.actionResult,
          ملاحظات: record.notes
        })
        .then(() => undefined);
    }
  };

  const miniCatsScrollRef = useRef<HTMLDivElement | null>(null);
  const interestingTwoRowRef = useRef<HTMLDivElement | null>(null);

  const [authenticatedMemberRole, setAuthenticatedMemberRole] =
    useState<ActiveWorkspaceRole>(null);

  const [adminPinInput, setAdminPinInput] = useState('');
  const [adminGoogleCodeInput, setAdminGoogleCodeInput] = useState('');
  const [superAdminUnlocked, setSuperAdminUnlocked] = useState(false);
  const [superAdminTab, setSuperAdminTab] = useState<
    | 'storefront_studio'
    | 'call_center_admin'
    | 'المشتركون'
    | 'orders'
    | 'تم التسليم'
    | 'returned'
    | 'الحسابات'
    | 'ledger'
    | 'pnl'
    | 'products_manager'
  >('storefront_studio');

  const [activeRoleWorkspace, setActiveRoleWorkspace] =
    useState<ActiveWorkspaceRole>(null);

  const [showOwnerRoleConfirmation, setShowOwnerRoleConfirmation] =
    useState(false);
  const [pendingOwnerRoleChoice, setPendingOwnerRoleChoice] =
    useState<ActiveWorkspaceRole>('super_admin');

  const [customerSub, setCustomerSub] = useState<CustomerSubscriptionData>(() => {
    حاول {
      const raw = safeStorageGet('tavila-customer-sub');
      const saved = raw ? JSON.parse(raw) : null;
      إذا كان (saved && typeof saved === 'object') فقم بإرجاع saved؛
    } catch {
      // تجاهل خطأ التحليل
    }
    إرجاع {
      الاسم: '',
      البريد الإلكتروني: '',
      كلمة المرور: '',
      العنوان: '',
      الهاتف: '',
      activationCode: generateActivationCode(),
      تم التحقق منه: خطأ،
      isPaid: false,
      lastVisitedSection: 'الصفحة الرئيسية'
    };
  });
  const [customerCodeInput, setCustomerCodeInput] = useState('');
  const [customerConfirmedWelcome, setCustomerConfirmedWelcome] = useState(false);
  const [welcomeSearchQuery, setWelcomeSearchQuery] = useState('');

  const [partnerRole, setPartnerRole] = useState<PartnerRole>('merchant');
  const [partnerName, setPartnerName] = useState('');
  const [partnerEmail, setPartnerEmail] = useState('');
  const [partnerPassword, setPartnerPassword] = useState('');
  const [partnerPhone, setPartnerPhone] = useState('');
  const [partnerWhatsapp, setPartnerWhatsapp] = useState('');
  const [partnerStoreName, setPartnerStoreName] = useState('');
  const [partnerAddress, setPartnerAddress] = useState('');
  const [commercialRegisterImage, setCommercialRegisterImage] = useState('');
  const [idCardImage, setIdCardImage] = useState('');
  const [callCenterExtraDocImage, setCallCenterExtraDocImage] = useState('');
  const [vehicleType, setVehicleType] = useState('');
  const [driverLicenseImage, setDriverLicenseImage] = useState('');
  const [vehicleLicenseImage, setVehicleLicenseImage] = useState('');
  const [partnerActivationCode, setPartnerActivationCode] = useState<string>(() =>
    generateActivationCode()
  );
  const [partnerCodeInput, setPartnerCodeInput] = useState('');

  const [partnerRecords, setPartnerRecords] = useState<
    PartnerSubscriptionRecord[]
  >(() => {
    حاول {
      const raw = safeStorageGet('tavila-partner-records');
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      إرجاع [];
    }
  });

  const [deliveryOrders, setDeliveryOrders] = useState<DeliveryOrderRecord[]>(
    () => {
      حاول {
        const raw = safeStorageGet('tavila-delivery-orders');
        const saved = raw ? JSON.parse(raw) : null;
        أرجع Array.isArray(saved) && saved.length > 0
          ؟ تم الحفظ
          : initialDeliveryOrders;
      } catch {
        إرجاع أوامر التسليم الأولية؛
      }
    }
  );
  const [highlightedOrderIds, setHighlightedOrderIds] = useState<
    سجل<سلسلة، منطقي>
  >({});
  const [selectedCourierName, setSelectedCourierName] =
    useState('كابتن كريم حسن');
  const [selectedDeliveryCompanyName, setSelectedDeliveryCompanyName] =
    useState('شركة توصيل للتوصيل');

  const [merchantDrafts, setMerchantDrafts] = useState<MerchantProductDraft[]>(
    () => {
      حاول {
        const raw = safeStorageGet('tavila-merchant-drafts');
        const saved = raw ? JSON.parse(raw) : null;
        أرجع Array.isArray(saved) && saved.length > 0
          ؟ تم الحفظ
          : initialMerchantDrafts;
      } catch {
        إرجاع مسودات التاجر الأولية؛
      }
    }
  );
  const [editingDraftId, setEditingDraftId] = useState<string | null>(null);
  const [newProdName, setNewProdName] = useState('');
  const [newProdPrice, setNewProdPrice] = useState('');
  const [newProdWeightOrVolume, setNewProdWeightOrVolume] = useState('');
  const [newProdDetails, setNewProdDetails] = useState('');
  const [newProdStock, setNewProdStock] = useState('10');
  const [newProdCategory, setNewProdCategory] = useState('الماركت');
  const [newProdSubcategory, setNewProdSubcategory] =
    useState(' دييات الماركت');
  const [newProdImage, setNewProdImage] = useState('');

  const [pnlPeriodLabel, setPnlPeriodLabel] = useState(
    'ديسمبر 2026 - الفترة الحالية'
  );
  const [pnlRevenues, setPnlRevenues] = useState(48500);
  const [pnlExpenses, setPnlExpenses] = useState(19200);

  const [selectedPaymentMethod, setSelectedPaymentMethod] =
    useState<PaymentMethodOption>(() => {
      const saved = safeStorageGet(
        'tavila-payment-method'
      ) كخيار طريقة الدفع | لا شيء؛
      return saved || 'visa';
    });
  const [paymentCardNumber, setPaymentCardNumber] = useState<string>(
    () => safeStorageGet('tavila-card-number') || ''
  );
  const [paymentCardExpiry, setPaymentCardExpiry] = useState<string>(
    () => safeStorageGet('tavila-card-expiry') || ''
  );
  const [walletOrInstapayPhone, setWalletOrInstapayPhone] = useState<string>(
    () => safeStorageGet('tavila-wallet-instapay-phone') || ''
  );
  const [otherPaymentOptionText, setOtherPaymentOptionText] = useState<string>(
    () => safeStorageGet('tavila-other-payment-text') || ''
  );
  const [cardEnabledForLater, setCardEnabledForLater] = useState<boolean>(
    () => safeStorageGet('tavila-card-enabled-later') !== 'false'
  );

  const [panelFeedback, setPanelFeedback] = useState('');
  const [cartWarning, setCartWarning] = useState('');

  const [search, setSearch] = useState('');
  const [cart, setCart] = useState<Record<string, number>>(() => {
    safeStorageRemove('tavila-cart');
    إرجاع {};
  });

  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedSubcategory, setSelectedSubcategory] = useState<string | null>(
    لا شيء
  );
  const [selectedProduct, setSelectedProduct] = useState<StoreProduct | null>(
    لا شيء
  );
  const [showCart, setShowCart] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [showSearchIcon, setShowSearchIcon] = useState(false);
  const [bottomPanel, setBottomPanel] = useState<BottomPanel>(null);
  const [currentPath, setCurrentPath] = useState<string>(() =>
    normalizeRoutePath(window.location.pathname)
  );

  const navigateToPath = (targetPath: string) => {
    const normalized = normalizeRoutePath(targetPath);
    حاول {
      إذا لم تكن قيمة normalizeRoutePath(window.location.pathname) تساوي normalized، {
        window.history.pushState({}, '', normalized);
      }
    } catch {
      // تجاهل خطأ PushState
    }
    setCurrentPath(normalized);
  };

  const cartSectionRef = useRef<HTMLElement | null>(null);
  const productScrollPosition = useRef<number | null>(null);

  const isArabic = language === 'ar';
  const direction = isArabic ? 'rtl' : 'ltr';

  const activeCallCenterAgent = useMemo(
    () =>
      callCenterPartners.find((p) => p.id === activeCallCenterAgentId) || null,
    [callCenterPartners, activeCallCenterAgentId]
  );

  const parsedCustomerServicePhone = useMemo(
    () => normalizeInternationalPhone(customerServicePhone),
    [customerServicePhone]
  );

  const parsedWhatsappSupport = useMemo(
    () => normalizeInternationalPhone(whatsappSupportNumber),
    [رقم دعم واتساب]
  );

  const getCategoryMarketScore = (catName: string): number => {
    const normalized = normalizeMergedCategory(catName);
    const baseScore = MARKET_BEST_SELLER_SCORE[normalized] ?? 500;
    const boost = categorySalesBoost[normalized] ?? 0;
    أعد النتيجة الأساسية + التعزيز؛
  };

  const activeCategories = useMemo<CatalogCategoryDef[]>(() => {
    const baseList = initialMergedCatalog.filter(
      (cat) =>
        !removedCategories.includes(cat.name) &&
        !isIsisItem(cat.name) &&
        !MERGED_MARKET_SOURCE_CATEGORIES.has(cat.name)
    );

    const enrichedList: CatalogCategoryDef[] = baseList.map((cat) => {
      const extraSubs = extraSubcategoriesByCat[cat.name] || [];
      const existingNames = new Set(
        cat.subcategories.map((s) => normalizeText(s.name))
      );
      const mergedSubs = [...cat.subcategories];
      for (const extraSubName of extraSubs) {
        إذا لم يكن (existingNames.has(normalizeText(extraSubName))) {
          mergedSubs.push({ name: extraSubName, products: [] });
          existingNames.add(normalizeText(extraSubName));
        }
      }
      إرجاع {
        ...قطة،
        الفئات الفرعية: الفئات الفرعية المدمجة
      };
    });

    إذا كان وضع عرض التخطيط هو "الأكثر مبيعًا" {
      إرجاع [...enrichedList].sort(
        (أ، ب) => getCategoryMarketScore(ب.الاسم) - getCategoryMarketScore(أ.الاسم)
      );
    }

    إذا كان وضع عرض التخطيط هو "أبجدي" {
      أعد ترتيب القائمة المُثرية (a, b) إلى قائمة مُرتبة حسب تفضيلاتك.
        a.name.localeCompare(b.name, 'ar')
      );
    }

    إذا كان طول قائمة ترتيب الفئات المخصصة أكبر من صفر {
      const orderRank = new Map<string, number>(
        customCategoryOrder.map((name, idx) => [name, idx])
      );
      return [...enrichedList].sort((a, b) => {
        const rankA = orderRank.has(a.name) ? orderRank.get(a.name)! : 999;
        const rankB = orderRank.has(b.name) ? orderRank.get(b.name)! : 999;
        إذا كان (rankA !== rankB) فأرجع rankA - rankB؛
        إرجاع 0؛
      });
    }

    const priorityRank = new Map<string, number>(
      FRONT_PRIORITY_ORDER.map((name, idx) => [name, idx])
    );

    return [...enrichedList].sort((a, b) => {
      const rankA = priorityRank.has(a.name) ? priorityRank.get(a.name)! : 500;
      const rankB = priorityRank.has(b.name) ? priorityRank.get(b.name)! : 500;
      إذا كان (rankA !== rankB) فأرجع rankA - rankB؛
      إرجاع 0؛
    });
  }, [
    removedCategories,
    extraSubcategoriesByCat,
    وضع تخطيط العرض،
    customCategoryOrder,
    categorySalesBoost
  ]);

  const interestingMarketBestSellerCategories = useMemo<
    CatalogCategoryDef[]
  >(() => {
    const nonFoodCategories = activeCategories.filter(
      (cat) => !isFoodOrBeverageCategory(cat.name)
    );

    return [...nonFoodCategories].sort(
      (أ، ب) => getCategoryMarketScore(ب.الاسم) - getCategoryMarketScore(أ.الاسم)
    );
  }, [activeCategories, categorySalesBoost]);

  const getDisplayCategoryName = (rawName: string): string => {
    const normalized = normalizeMergedCategory(rawName);
    إذا كانت الفئات المعاد تسميتها[المُعَيَّرة] موجودة، فسيتم إرجاع الفئات المعاد تسميتها[المُعَيَّرة].
    إذا (تطبيع === 'الماركت') {
      إرجاع isArabic
        ؟ 'الماركت (ألبان وجبن وحلويات)'
        : 'سوق (ألبان، جبن وحلويات)'؛
    }
    return translateCategory(language, normalized);
  };

  const getDisplayCategoryPhoto = (rawName: string): string =>
    resolveSafeImage(
      customCategoryImages[normalizeMergedCategory(rawName)] ||
        getCategoryImage(normalizeMergedCategory(rawName)),
      SAFE_FALLBACK_IMAGE
    );

  const products = useMemo<StoreProduct[]>(() => {
    const approvedMerchantItems: StoreProduct[] = merchantDrafts
      .filter(
        (د) =>
          d.approvalStatus === 'approved_by_management_and_admin' &&
          !removedCategories.includes(d.category) &&
          !isIsisItem(d.name, d.details, d.category, d.subcategory)
      )
      .map((d) => {
        const mappedCat = normalizeMergedCategory(d.category);
        const mappedSub =
          MappedCat === 'الماركت' && d.category !== 'الماركت'
            ? `${d.category} - ${d.subcategory || 'عام'}`
            : d.subcategory || 'عام';
        إرجاع {
          id: `merchant-approved-${d.id}`,
          الاسم: d.name,
          الوصف: d.details،
          السعر:
            Number(d.price) > 0
              ؟ رقم (سعر.)
              : سعر السوق الافتراضي حسب الفئة[mappedCat] ?? 35,
          الفئة: mappedCat،
          الفئة الفرعية: mappedSub,
          image: resolveSafeImage(
            d.imageUrl || categoryImages[mappedCat],
            صورة الشعار
          ),
          العلامة التجارية: 'سوق تافلا',
          المتغير: d.details،
          حجم العبوة: الوزن أو الحجم || '',
          التوافر: إذا كان عدد المخزون (d.stockCount) أكبر من صفر، فسيتم عرض "متوفر" أو "غير متوفر".
        };
      });

    return [...customCatalogProducts, ...approvedMerchantItems, ...baseProducts]
      .filter(
        (العنصر) =>
          !removedProductIds.includes(item.id) &&
          !removedCategories.includes(item.category) &&
          !isIsisItem(
            اسم العنصر،
            item.brand,
            item.category,
            item.subcategory,
            item.description,
            item.variant
          )
      )
      .map((item) => {
        const ov = productOverrides[item.id];
        const resolvedCat = normalizeMergedCategory(ov?.category ?? item.category);
        const safeImg = resolveSafeImage(
          ov?.image ??
            item.image ??
            customCategoryImages[resolvedCat] ??
            categoryImages[resolvedCat],
          صورة الشعار
        );
        const resolvedPrice =
          ov?.price !== undefined
            ؟ ov.price
            : سعر العنصر !== فارغ
              ؟ سعر العنصر
              : سعر السوق الافتراضي حسب الفئة[resolvedCat] ?? 35;

        إذا لم يكن ov {
          إرجاع {
            ...عنصر،
            الفئة: resolvedCat،
            السعر: resolvedPrice,
            صورة: safeImg
          };
        }
        إرجاع {
          ...عنصر،
          الاسم: ov.name ?? item.name,
          السعر: resolvedPrice,
          الوصف: ov.description ?? item.description,
          المتغير: ov.description ?? item.variant,
          صورة: safeImg،
          الفئة: resolvedCat،
          الفئة الفرعية: ov.subcategory ?? item.subcategory
        };
      });
  }, [
    customCatalogProducts,
    merchantDrafts,
    removedCategories,
    removedProductIds,
    تجاوزات المنتج،
    customCategoryImages
  ]);

  const isAuthorizedOwner = useMemo(() => {
    const subMatch = isOwnerIdentityMatch({
      الاسم: customerSub.name،
      البريد الإلكتروني: customerSub.email,
      الهاتف: customerSub.phone
    });
    const partnerMatch = partnerRecords.some((rec) =>
      isOwnerIdentityMatch({
        الاسم: rec.name،
        البريد الإلكتروني: rec.email,
        الهاتف: rec.phone
      })
    );
    إرجاع التطابق الفرعي || التطابق الشريك؛
  }, [
    customerSub.name,
    customerSub.email,
    customerSub.phone,
    سجلات الشريك
  ]);

  const headerFirstNameOnly = useMemo(() => {
    إذا لم يتم التحقق من العميل الفرعي أو لم يكن اسمه موجودًا، فسيتم إرجاع سلسلة فارغة.
    إرجاع getFirstNameOnly(customerSub.name);
  }, [customerSub.isVerified, customerSub.name]);

  useEffect(() => {
    safeStorageSet('tavila-language', language);
    document.documentElement.lang = language;
    document.documentElement.dir = direction;
  }, [language, direction]);

  useEffect(() => {
    safeStorageSet('tavila-customer-sub', JSON.stringify(customerSub));
  }, [customerSub]);

  useEffect(() => {
    safeStorageSet('tavila-partner-records', JSON.stringify(partnerRecords));
  }, [partnerRecords]);

  useEffect(() => {
    safeStorageSet('tavila-delivery-orders', JSON.stringify(deliveryOrders));
  }, [deliveryOrders]);

  useEffect(() => {
    safeStorageSet('tavila-merchant-drafts', JSON.stringify(merchantDrafts));
  }, [merchantDrafts]);

  useEffect(() => {
    safeStorageSet('tavila-payment-method', selectedPaymentMethod);
    safeStorageSet('tavila-card-number', paymentCardNumber);
    safeStorageSet('tavila-card-expiry', paymentCardExpiry);
    safeStorageSet('tavila-wallet-instapay-phone', walletOrInstapayPhone);
    safeStorageSet('tavila-other-payment-text', otherPaymentOptionText);
    safeStorageSet('tavila-card-enabled-later', String(cardEnabledForLater));
  }, [
    selectedPaymentMethod,
    رقم بطاقة الدفع،
    تاريخ انتهاء صلاحية بطاقة الدفع،
    walletOrInstapayPhone,
    otherPaymentOptionText,
    cardEnabledForLater
  ]);

  useEffect(() => {
    const onScroll = () => {
      const nextShow = window.scrollY > 110;
      setShowSearchIcon((prev) => (prev === nextShow ? prev : nextShow));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onPopState = () =>
      setCurrentPath(normalizeRoutePath(window.location.pathname));
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    إذا (عرض السلة) {
      cartSectionRef.current?.scrollIntoView({
        السلوك: 'سلس'،
        block: 'start'
      });
    }
  }, [showCart]);

  const selectedCatalogCategory = activeCategories.find(
    (الفئة) =>
      category.name === normalizeMergedCategory(selectedCategory || '')
  );

  const availableSubcategories = useMemo(() => {
    const targetCat = normalizeMergedCategory(selectedCategory || '');
    const productSubcategories = products
      .filter((item) => item.category === targetCat)
      .map((item) => item.subcategory)
      .filter(Boolean);

    const catalogSubcategories = selectedCatalogCategory
      ? selectedCatalogCategory.subcategories.map((item) => item.name)
      : [];

    إرجاع Array.from(
      مجموعة جديدة([...catalogSubcategories, ...productSubcategories])
    );
  }, [selectedCategory, selectedCatalogCategory, products]);

  const merchantSubcategories = useMemo(() => {
    const targetCat = normalizeMergedCategory(newProdCategory);
    إرجاع (
      الفئات النشطة
        .find((cat) => cat.name === targetCat)
        ?.subcategories.map((s) => s.name) || []
    );
  }, [newProdCategory, activeCategories]);

  const filteredCategories = useMemo(() => {
    إرجاع activeCategories.filter((category) =>
      normalizeText(getDisplayCategoryName(category.name)).includes(
        normalizeText(search)
      )
    );
  }, [search, activeCategories, renamedCategories, language]);

  const filteredProducts = useMemo(() => {
    const targetCat = selectedCategory
      ؟ normalizeMergedCategory(selectedCategory)
      : null;
    return products.filter((item) => {
      const matchesCategory = !targetCat || item.category === targetCat;
      const matchesSubcategory =
        !الفئة الفرعية المحددة || الفئة الفرعية للعنصر تساوي الفئة الفرعية المحددة؛
      const searchable = [
        اسم العنصر،
        item.brand,
        item.variant,
        item.packSize,
        item.category,
        item.subcategory,
        وصف العنصر
      ].join(' ');

      إرجاع (
        يطابق الفئة &&
        يطابق الفئة الفرعية &&
        normalizeText(searchable).includes(normalizeText(search))
      );
    });
  }, [search, selectedCategory, selectedSubcategory, products]);

  const cartItems = products.filter((item) => (cart[item.id] || 0) > 0);
  const cartCount = Object.values(cart).reduce(
    (المجموع، العدد) =>
      المجموع +
      (العدد.محدود(العدد(العدد)) && العدد(العدد) > 0
        ؟ رقم (عدد)
        : 0),
    0
  );

  const knownTotal = cartItems.reduce(
    (المجموع، العنصر) => المجموع + (سعر العنصر ?? 0) * سلة التسوق[معرف العنصر]،
    0
  );

  const pendingPriceCount = cartItems
    .filter((item) => item.price === null)
    .reduce((sum, item) => sum + cart[item.id], 0);

  const isCartMinimumMet = knownTotal >= MIN_ORDER_TOTAL;

  const isShowcaseSectionVisible = (
    المفتاح: ShowcaseValueItem['sectionKey']
  ): منطقي => {
    const found = showcaseValues.find((sv) => sv.sectionKey === key);
    أعد ما إذا كان موجودًا؟ إذا كان مرئيًا : صحيح؛
  };

  const handleSaveHomepageContactSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCs = sanitizeInput(csPhoneDraft.trim());
    const cleanWa = sanitizeInput(waNumberDraft.trim());
    const cleanMsg = sanitizeInput(waGreetingDraft.trim());

    إذا كان (cleanCs && !normalizeInternationalPhone(cleanCs).isValid) {
      setPanelFeedback(translate(language, 'invalidPhoneFormat'));
      إرجاع؛
    }
    إذا كان (cleanWa && !normalizeInternationalPhone(cleanWa).isValid) {
      setPanelFeedback(translate(language, 'invalidPhoneFormat'));
      إرجاع؛
    }

    setCustomerServicePhone(cleanCs);
    setWhatsappSupportNumber(cleanWa);
    setWhatsappWelcomeMessage(cleanMsg);

    إذا (تم تكوين Supabase) {
      await supabase.from('tavila_homepage_settings').upsert({
        المعرف: 'افتراضي',
        customer_service_phone: cleanCs,
        whatsapp_number: cleanWa,
        رسالة الترحيب على واتساب: cleanMsg,
        near_stores_visible: showNearbyStoresSection,
        تم التحديث بواسطة: اسم المشرف الكامل،
        updated_at: new Date().toISOString()
      });
    }

    RecordAuditEntry(`تحديث إعدادات التواصل للعملاء وواتساب`);
    setPanelFeedback(
      isArabic
        ؟ 'تم حفظ أرقام خدمة العملاء وواتساب فعالة بشكل فعال.'
        تم حفظ إعدادات خدمة العملاء وواتساب بنجاح.
    );
  };

  const moveShowcaseValue = (index: number, directionStep: -1 | 1) => {
    setShowcaseValues((prev) => {
      const target = index + directionStep;
      إذا كان (الهدف < 0 || الهدف >= طول السابق) فأرجع السابق؛
      const copy = [...prev];
      const temp = copy[index];
      copy[index] = copy[target];
      copy[target] = temp;
      return copy.map((item, idx) => ({
        ...عنصر،
        valueText: `قيمة ${idx + 1}`
      }));
    });
    RecordAuditEntry('إعادة ترتيب القيم السطحية بواسطة المدير العام');
  };

  const toggleShowcaseValueVisibility = (id: string) => {
    setShowcaseValues((prev) =>
      prev.map((item) =>
        إذا كان `item.id` يساوي `id`، فسيتم عرض العنصر `...item`، وإلا فسيتم عرض العنصر `item`.
      )
    );
  };

  const handleAddCampaign = (e: React.FormEvent) => {
    e.preventDefault();
    إذا لم يتم حذف المسافات الزائدة من عنوان المقارنة، فسيتم إرجاعه
    const defaultBadgeByType: Record<StorefrontCampaignType, string> = {
      إعلان: 'إعلان',
      الملصق: 'بوستر',
      special_offer: 'عرض خاص',
      okazion: 'واكازيون'
    };
    const created: StorefrontCampaign = {
      id: `CMP-${Date.now().toString().slice(-4)}`,
      النوع: cmpType،
      العنوان: sanitizeInput(cmpTitle.trim()),
      الترجمة الفرعية: sanitizeInput(cmpSubtitle.trim()) || BRAND_SLOGAN_AR,
      badgeText: sanitizeInput(cmpBadgeText.trim()) || defaultBadgeByType[cmpType],
      discountLabel: sanitizeInput(cmpDiscountLabel.trim()),
      imageUrl: resolveSafeImage(
        cmpImageUrl || categoryImages[cmpTargetCategory],
        صورة الشعار
      ),
      targetCategory: cmpTargetCategory,
      نشط: صحيح،
      الأولوية: طول الحملات + 1
    };
    setCampaigns((prev) => [created, ...prev]);
    setCmpTitle('');
    setCmpSubtitle('');
    setCmpBadgeText('');
    setCmpDiscountLabel('');
    setCmpImageUrl('');
    setPanelFeedback(
      isArabic
        ؟ `تمت إضافة (${created.badgeText}) إلى فعالية فعالة.`
        تمت إضافة ${created.badgeText} إلى واجهة المتجر.
    );
    recordAuditEntry(`اذكر ${created.badgeText}: ${created.title}`);
  };

  const moveCampaignOrder = (index: number, directionStep: -1 | 1) => {
    setCampaigns((prev) => {
      const target = index + directionStep;
      إذا كان (الهدف < 0 || الهدف >= طول السابق) فأرجع السابق؛
      const copy = [...prev];
      const temp = copy[index];
      copy[index] = copy[target];
      copy[target] = temp;
      return copy.map((item, idx) => ({ ...item, priority: idx + 1 }));
    });
  };

  const handleCreateCategoryByGM = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = sanitizeInput(gmNewCatName.trim());
    إذا لم يكن (cleanName) فارجع؛

    const exists = initialMergedCatalog.some(
      (ج) => normalizeText(ج.الاسم) === normalizeText(cleanName)
    );
    إذا لم يكن موجودًا {
      initialMergedCatalog.unshift({
        الاسم: cleanName,
        الفئات الفرعية: [{ الاسم: 'عام', المنتجات: [] }]
      });
    }

    setRemovedCategories((prev) => prev.filter((c) => c !== cleanName));
    setCustomCategoryOrder((prev) => {
      const current =
        prev.length > 0 ? prev : activeCategories.map((c) => c.name);
      return [cleanName, ...current.filter((x) => x !== cleanName)];
    });

    إذا (gmNewCatImage.trim()) {
      setCustomCategoryImages((prev) => ({
        ...السابق،
        [cleanName]: resolveSafeImage(gmNewCatImage, LOGO_IMAGE)
      }));
    }

    const ScoreNum = Number(gmNewCatSalesScore) || 750؛
    setCategorySalesBoost((prev) => ({
      ...السابق،
      [cleanName]: scoreNum - (MARKET_BEST_SELLER_SCORE[cleanName] ?? 500)
    }));

    setGmNewCatName('');
    setGmNewCatImage('');
    setPanelFeedback(
      isArabic
        ؟ `تم إنشاء القسم «${cleanName}» وتحديث ترتيبات العرض.`
        تم إنشاء الفئة "${cleanName}" وتحديث ترتيب العرض.
    );
    RecordAuditEntry(` إنشاء قسم جديد في الواجهة: ${cleanName}`);
  };

  const handleAddSubcategoryByGM = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanSub = sanitizeInput(gmNewSubName.trim());
    إذا لم يتم تنظيف الفرع أو لم يتم تحديد فئة الفرع الأب، فقم بالخروج.
    setExtraSubcategoriesByCat((prev) => {
      const existing = prev[gmSubParentCat] || [];
      إذا (
        existing.some((s) => normalizeText(s) === normalizeText(cleanSub))
      ) {
        إرجاع السابق؛
      }
      إرجاع {
        ...السابق،
        [gmSubParentCat]: [...موجود، cleanSub]
      };
    });
    setGmNewSubName('');
    setPanelFeedback(
      isArabic
        ؟ `تمت إضافة القسم العميق «${cleanSub}» «${getDisplayCategoryName(
            gmSubParentCat
          )}»`
        تمت إضافة الفئة الفرعية "${cleanSub}" ضمن ${gmSubParentCat}.
    );
    RecordAuditEntry(` إضافة قسم فرعي ${cleanSub} إلى ${gmSubParentCat}`);
  };

  const handleRenameCategoryByGM = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanLabel = sanitizeInput(gmRenameNewLabel.trim());
    إذا لم يتم إعادة تسمية الفئة المستهدفة أو لم يتم تنظيف التسمية، فقم بالخروج.
    setRenamedCategories((prev) => ({
      ...السابق،
      [gmRenameTargetCat]: cleanLabel
    }));
    setGmRenameNewLabel('');
    setPanelFeedback(
      عربي ؟ 'تم تعديل الاسم الفعال.' : 'تم تحديث اسم الفئة.'
    );
    recordAuditEntry(
      `تعديل اسم القسم ${gmRenameTargetCat} إلى ${cleanLabel}`
    );
  };

  const moveCategoryInOrder = (catName: string, directionStep: -1 | 1) => {
    setDisplayLayoutMode('priority');
    const currentOrder = activeCategories.map((c) => c.name);
    const idx = currentOrder.indexOf(catName);
    const targetIdx = idx + directionStep;
    إذا كان (idx < 0 || targetIdx < 0 || targetIdx >= currentOrder.length) فقم بالخروج؛
    const nextOrder = [...currentOrder];
    const tmp = nextOrder[idx];
    nextOrder[idx] = nextOrder[targetIdx];
    nextOrder[targetIdx] = tmp;
    setCustomCategoryOrder(nextOrder);
    RecordAuditEntry(`إعادة ترتيب القسم ${catName}`);
  };

  const openPartnerSubscription = () => {
    setActiveRoleWorkspace(null);
    setShowOwnerRoleConfirmation(false);
    setPanelFeedback('');
    setBottomPanel('partner');
  };

  const openProductDetails = (item: StoreProduct) => {
    productScrollPosition.current = window.scrollY;
    setSelectedProduct({
      ...عنصر،
      image: resolveSafeImage(
        item.image || categoryImages[item.category],
        صورة الشعار
      )
    });
    setCustomerSub((prev) => ({
      ...السابق،
      lastVisitedSection: `تفاصيل المنتج: ${item.name}`
    }));
  };

  const closeProductDetails = () => {
    setSelectedProduct(null);
    إذا كان (productScrollPosition.current !== null) {
      window.scrollTo(0, productScrollPosition.current);
      productScrollPosition.current = null;
    }
  };

  const addToCart = (id: string) => {
    const item = products.find((product) => product.id === id);
    إذا لم يكن العنصر موجودًا أو لم يكن بالإمكان إضافته إلى سلة التسوق، فسيتم إنهاء العملية.

    setCartWarning('');
    setCart((old) => ({
      ...قديم،
      [id]: Math.max(0, Number(old[id]) || 0) + 1
    }));
    setCustomerSub((prev) => ({
      ...السابق،
      lastVisitedSection: `أضف للسلة: ${item.name}`
    }));
    setShowCart(true);
  };

  const changeQuantity = (id: string, amount: number) => {
    setCartWarning('');
    setCart((old) => {
      const next = { ...old };
      const quantity = Math.max(0, Number(next[id]) || 0) + amount;
      إذا كانت الكمية أقل من أو تساوي صفرًا، فاحذف العنصر التالي ذي المعرف المحدد.
      وإلا فإن next[id] = quantity;
      إرجاع التالي؛
    });
  };

  const removeFromCart = (id: string) => {
    setCartWarning('');
    setCart((old) => {
      const next = { ...old };
      حذف next[id];
      إرجاع التالي؛
    });
  };

  const clearCartCompletely = () => {
    setCart({});
    setCartWarning('');
    safeStorageRemove('tavila-cart');
  };

  const openCategory = (name: string) => {
    const targetName = normalizeMergedCategory(name);
    إذا كان المسار الحالي لا يساوي '/' {
      navigateToPath('/');
    }
    setActiveRoleWorkspace(null);
    setCustomerConfirmedWelcome(false);
    setBottomPanel(null);
    setSelectedCategory(targetName);
    setSelectedSubcategory(null);
    setSearch('');
    setCustomerSub((prev) => ({
      ...السابق،
      lastVisitedSection: `القسم: ${getDisplayCategoryName(targetName)}`
    }));
  };

  const closeCategory = () => {
    setSelectedCategory(null);
    setSelectedSubcategory(null);
    setSearch('');
  };

  const goToProducts = () => {
    setActiveRoleWorkspace(null);
    setCustomerConfirmedWelcome(false);
    setSelectedCategory(null);
    setSelectedSubcategory(null);
    setSearch('');
    setSelectedProduct(null);
    setShowCart(false);
    setBottomPanel(null);
    navigateToPath('/products');
    setCustomerSub((prev) => ({
      ...السابق،
      lastVisitedSection: 'كل المنتجات'
    }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goToHome = () => {
    navigateToPath('/');
    setActiveRoleWorkspace(null);
    setCustomerConfirmedWelcome(false);
    setSelectedCategory(null);
    setSelectedSubcategory(null);
    setSelectedProduct(null);
    setShowCart(false);
    setBottomPanel(null);
    setSearch('');
    setCustomerSub((prev) => ({
      ...السابق،
      lastVisitedSection: 'الصفحة الرئيسية'
    }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogoutRole = () => {
    setActiveRoleWorkspace(null);
    setAuthenticatedMemberRole(null);
    setActiveCallCenterAgentId(null);
    setShowOwnerRoleConfirmation(false);
    setSuperAdminUnlocked(false);
    setShowHiddenChannelsForGM(false);
    setCustomerConfirmedWelcome(false);
    setPanelFeedback('');
  };

  const handleExitButtonClick = () => {
    handleLogoutRole();
    clearCartCompletely();
    setBottomPanel(null);
    setShowCart(false);
    setShowSearch(false);
    setSelectedProduct(null);
    setSelectedCategory(null);
    setSelectedSubcategory(null);
    setSearch('');
    setCustomerCodeInput('');
    setPartnerCodeInput('');
    setAdminPinInput('');
    setAdminGoogleCodeInput('');
    setEditingDraftId(null);

    const freshSub: CustomerSubscriptionData = {
      الاسم: '',
      البريد الإلكتروني: '',
      كلمة المرور: '',
      العنوان: '',
      الهاتف: '',
      activationCode: generateActivationCode(),
      تم التحقق منه: خطأ،
      isPaid: false,
      lastVisitedSection: 'الصفحة الرئيسية'
    };
    setCustomerSub(freshSub);

    safeStorageRemove('tavila-customer-sub');
    safeStorageRemove('tavila-temp-subscription');
    حاول {
      sessionStorage.removeItem('tavila-temp-subscription');
    } catch {
      // تجاهل خطأ sessionStorage
    }
    navigateToPath('/');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goToCheckout = () => {
    إذا لم يتم استيفاء الحد الأدنى لسلة التسوق {
      setCartWarning(
        isArabic
          ؟ `الحد الأدنى لتأكيد الشراء وتفعيل الأوردر هو ${MIN_ORDER_TOTAL} جنيه.'
          الحد الأدنى لإجمالي الطلب المطلوب هو ${MIN_ORDER_TOTAL}.
      );
      إرجاع؛
    }
    setCartWarning('');
    setShowCart(false);
    setBottomPanel(null);
    navigateToPath('/checkout');
    window.scrollTo(0, 0);
  };

  const selectProductFromSearch = (product: { id: string }) => {
    const item = products.find((productItem) => productItem.id === product.id);
    إذا (العنصر) {
      openProductDetails(item);
      setShowSearch(false);
    }
  };

  const scrollMiniCategories = (delta: number) => {
    miniCatsScrollRef.current?.scrollBy({ left: delta, behavior: 'smooth' });
  };

  const scrollInterestingTwoRow = (delta: number) => {
    interestingTwoRowRef.current?.scrollBy({ left: delta, behavior: 'smooth' });
  };

  const handleCustomerSubscribe = (e: React.FormEvent) => {
    e.preventDefault();

    const enteredCode = customerCodeInput.trim();
    const codeMatches =
      !enteredCode ||
      enterCode === customerSub.activationCode ||
      enteredCode === freeActivationCode;

    إذا لم تتطابق التعليمات البرمجية {
      setPanelFeedback(
        isArabic
          ؟ `كود التفعيل غير مطابق (${customerSub.activationCode})`
          : `عدم تطابق رمز التفعيل (${customerSub.activationCode})`
      );
      إرجاع؛
    }

    const cleanName = sanitizeInput(customerSub.name.trim());
    const cleanEmail = sanitizeInput(customerSub.email.trim());
    const cleanPhone = sanitizeInput(customerSub.phone.trim());
    const cleanAddress = sanitizeInput(customerSub.address.trim());

    setCustomerSub((prev) => ({
      ...السابق،
      الاسم: cleanName,
      البريد الإلكتروني: cleanEmail،
      العنوان: cleanAddress,
      هاتف: cleanPhone،
      تم التحقق منه: صحيح،
      isPaid: false
    }));

    const matchedOwner = isOwnerIdentityMatch({
      الاسم: cleanName,
      البريد الإلكتروني: cleanEmail،
      هاتف: cleanPhone
    });

    إذا (تم مطابقة المالك) {
      setAuthenticatedMemberRole('super_admin');
      setPendingOwnerRoleChoice('super_admin');
      setShowOwnerRoleConfirmation(true);
      setBottomPanel(null);
      setCustomerConfirmedWelcome(false);
      setPanelFeedback('');
      RecordAuditEntry(`دخول صاحب جواز السفر المعتمد: ${cleanName}`);
    } else {
      setAuthenticatedMemberRole('customer');
      setShowOwnerRoleConfirmation(false);
      setWelcomeSearchQuery('');
      setCustomerConfirmedWelcome(true);
      setPanelFeedback('');
      recordAuditEntry(`اشتراك التدقيق: ${cleanName}`);
    }
  };

  const handlePartnerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const entered = partnerCodeInput.trim();
    const isCodeOk =
      !entered ||
      تم إدخال === رمز تفعيل الشريك ||
      تم إدخال === رمز التنشيط المجاني؛

    إذا لم يكن الكود صحيحًا {
      setPanelFeedback(
        isArabic
          ؟ `كود التفعيل غير مطابق (${partnerActivationCode})`
          : `عدم تطابق رمز التفعيل (${partnerActivationCode})`
      );
      إرجاع؛
    }

    const cleanPartnerName = sanitizeInput(partnerName.trim());
    const cleanPartnerEmail = sanitizeInput(partnerEmail.trim());
    const cleanPartnerPhone = sanitizeInput(partnerPhone.trim());
    const cleanPartnerWhatsapp = sanitizeInput(
      partnerWhatsapp.trim() || partnerPhone.trim()
    );
    const cleanPartnerAddress = sanitizeInput(partnerAddress.trim());

    إذا كان (partnerRole === 'call_center_partner') {
      إذا لم تكن صورة بطاقة الهوية {
        setPanelFeedback(
          isArabic
            ؟ 'يرجى رفع أو تصوير البطاقة التالية لسيدة الموبايل الجديدة.'
            يرجى تحميل أو التقاط صورة لبطاقة هويتك أولاً.
        );
        إرجاع؛
      }

      const newCcPartner: CallCenterPartnerRecord = {
        id: `CC-${Date.now().toString().slice(-5)}`,
        الاسم: cleanPartnerName،
        هاتف: cleanPartnerPhone،
        واتساب: cleanPartnerWhatsapp،
        البريد الإلكتروني: cleanPartnerEmail،
        كلمة المرور: partnerPassword,
        العنوان: cleanPartnerAddress،
        idCardImage,
        documentsImages: callCenterExtraDocImage
          ؟ [callCenterExtraDocImage]
          : [],
        الحالة: 'pending_approval',
        الأذونات: {
          can_view_orders: true,
          can_manage_complaints: true,
          can_assign_merchant: true,
          can_assign_courier: true,
          can_edit_customer_contact: false
        },
        createdAt: new Date().toISOString().slice(0, 16).replace('T', ' ')
      };

      setCallCenterPartners((prev) => [newCcPartner, ...prev]);

      إذا (تم تكوين Supabase) {
        await supabase.from('call_center_profiles').insert({
          الاسم الكامل: newCcPartner.name,
          phone: newCcPartner.phone,
          whatsapp: newCcPartner.whatsapp,
          البريد الإلكتروني: newCcPartner.email || null,
          العنوان: newCcPartner.address,
          id_card_url: newCcPartner.idCardImage,
          documents_urls: newCcPartner.documentsImages,
          الحالة: 'pending_approval',
          الأذونات: newCcPartner.permissions
        });
      }

      recordAuditEntry(
        `طلب الشركاء المشاركين كول سنتر (انتظار التعديل): ${newCcPartner.name}`
      );
      appendCallCenterLog({
        اسم الممثل: newCcPartner.name،
        دور الممثل: 'متقدم لوظيفة مركز الاتصال'،
        orderId: '-',
        actionType: 'طلب الشركاء المشاركين كول سنتر',
        actionResult: 'انتظار الإدارة الإدارة',
        ملاحظات: newCcPartner.phone
      });

      setPartnerActivationCode(generateActivationCode());
      setPartnerCodeInput('');
      setPartnerName('');
      setPartnerEmail('');
      setPartnerPassword('');
      setPartnerPhone('');
      setPartnerWhatsapp('');
      setPartnerAddress('');
      setIdCardImage('');
      setCallCenterExtraDocImage('');
      setBottomPanel(null);
      setPanelFeedback(translate(language, 'callCenterPendingNotice'));
      إرجاع؛
    }

    const newRecord: PartnerSubscriptionRecord = {
      id: `PRT-${Date.now().toString().slice(-5)}`,
      الدور: دور الشريك،
      الاسم: cleanPartnerName،
      البريد الإلكتروني: cleanPartnerEmail،
      كلمة المرور: partnerPassword,
      هاتف: cleanPartnerPhone،
      واتساب: cleanPartnerWhatsapp،
      storeName: sanitizeInput(partnerStoreName.trim()),
      العنوان: cleanPartnerAddress،
      commercialRegisterImage,
      idCardImage,
      vehicleType: sanitizeInput(vehicleType.trim()),
      صورة رخصة القيادة،
      vehicleLicenseImage,
      activationCode: partnerActivationCode,
      تم التحقق منه: صحيح،
      isPaid: false
    };

    const matchedOwner = isOwnerIdentityMatch({
      الاسم: cleanPartnerName،
      البريد الإلكتروني: cleanPartnerEmail،
      الهاتف: cleanPartnerPhone
    });

    setPartnerRecords((prev) => [newRecord, ...prev]);

    إذا (تم مطابقة المالك) {
      setAuthenticatedMemberRole('super_admin');
      setPendingOwnerRoleChoice(partnerRole);
      setShowOwnerRoleConfirmation(true);
      setBottomPanel(null);
      recordAuditEntry(
        `دخول صاحب الهوية كشريك معتمد (${partnerRole}): ${newRecord.name}`
      );
    } else {
      setAuthenticatedMemberRole(partnerRole);
      setActiveRoleWorkspace(partnerRole);
      setShowOwnerRoleConfirmation(false);
      setBottomPanel(null);
      RecordAuditEntry(`شريك اشتراك (${partnerRole}): ${newRecord.name}`);
    }

    const nextCode = generateActivationCode();
    setPartnerActivationCode(nextCode);
    setPartnerCodeInput('');
    setPartnerName('');
    setPartnerEmail('');
    setPartnerPassword('');
    setPartnerPhone('');
    setPartnerWhatsapp('');
    setPartnerStoreName('');
    setPartnerAddress('');
    setCommercialRegisterImage('');
    setIdCardImage('');
    setCallCenterExtraDocImage('');
    setVehicleType('');
    setDriverLicenseImage('');
    setVehicleLicenseImage('');
    setPanelFeedback('');
  };

  const handleCallCenterAgentLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanId =
      normalizeDigits(ccLoginIdentifier) ​​||
      ccLoginIdentifier.trim().toLowerCase();
    const found = callCenterPartners.find((p) => {
      const phoneMatch =
        normalizeDigits(p.phone) === cleanId ||
        normalizeDigits(p.whatsapp) === cleanId;
      const emailMatch =
        p.email && p.email.trim().toLowerCase() === cleanId;
      return (phoneMatch || emailMatch) && p.password === ccLoginPassword;
    });

    إذا لم يتم العثور عليه {
      setPanelFeedback(
        isArabic
          ؟ 'بيانات الدخول الصحيحة غير صحيحة.'
          : 'بيانات تسجيل الدخول إلى مركز الاتصال غير صالحة.'
      );
      إرجاع؛
    }

    إذا كانت حالة (found.status) تساوي 'pending_approval' {
      setPanelFeedback(translate(language, 'callCenterPendingNotice'));
      إرجاع؛
    }

    إذا كانت حالة التطبيق تساوي "معلق" أو "مرفوض" {
      setPanelFeedback(translate(language, 'callCenterSuspendedNotice'));
      إرجاع؛
    }

    setActiveCallCenterAgentId(found.id);
    setAuthenticatedMemberRole('call_center');
    setActiveRoleWorkspace('call_center');
    setBottomPanel(null);
    setCcLoginPassword('');
    setPanelFeedback('');
    appendCallCenterLog({
      actorName: found.name,
      دور الممثل: 'مركز الاتصال',
      orderId: '-',
      actionType: 'تسجيل دخول لوحة التحكم المركزية',
      actionResult: 'ناجه',
      ملاحظات: ''
    });
  };

  const handleConfirmOwnerRoleEntry = () => {
    إذا لم يكن المالك مصرحًا به {
      setShowOwnerRoleConfirmation(false);
      إرجاع؛
    }
    setShowOwnerRoleConfirmation(false);
    setAuthenticatedMemberRole('super_admin');
    إذا كان (pendingOwnerRoleChoice === 'super_admin') {
      setSuperAdminUnlocked(true);
    }
    setActiveRoleWorkspace(pendingOwnerRoleChoice);
    setPanelFeedback('');
    recordAuditEntry(
      `تأكيد دخول صاحب الصلاحيات بصفة رسمية: ${pendingOwnerRoleChoice}`
    );
  };

  const handleUnlockSuperAdmin = (e: React.FormEvent) => {
    e.preventDefault();
    إذا لم يكن المالك مصرحًا به {
      setPanelFeedback(
        isArabic
          ؟ "هذه الصفحة مخصصة لصاحب البريد الإلكتروني والتليفون والشخص المختص فقط."
          : 'مقتصر على هوية المالك المصرح له فقط.'
      );
      إرجاع؛
    }

    const validPin = adminPinInput.trim() === activeAdminPin;
    const validGoogle =
      adminGoogleCodeInput.trim() === SUPER_ADMIN_DEFAULT_GOOGLE_CODE;

    إذا كان (الرقم السري صالح وحساب جوجل صالح) {
      setSuperAdminUnlocked(true);
      setAuthenticatedMemberRole('super_admin');
      setActiveRoleWorkspace('super_admin');
      setPanelFeedback('');
      RecordAuditEntry(` دخول المدير العام: ${SUPER_ADMIN_FULL_NAME}`);
    } else {
      setPanelFeedback(
        isArabic
          ؟ "الرقم السري أو كود جوجل الخاص بالمدير العام غير صحيح."
          : 'رمز PIN أو رمز Google غير صالح للمشرف الرئيسي.'
      );
      RecordAuditEntry('محاولة غير صحيحة لصفحة المدير العام');
    }
  };

  const updateOrderStage = (orderId: string, stage: OrderStage) => {
    setDeliveryOrders((prev) =>
      prev.map((ord) => {
        إذا كان (ord.id !== orderId) فقم بإرجاع ord؛
        إرجاع {
          ...ord,
          مرحلة،
          المبلغ المحصل:
            المرحلة === 'تم تحصيل النقد' ||
            المرحلة === 'settled_to_management_net_fee'
              ؟ صحيح
              : ord.cashCollected,
          تم إيداعه لدى الإدارة:
            المرحلة === 'settled_to_management_net_fee'
              ؟ صحيح
              : ord.settledToManagement
        };
      })
    );
    RecordAuditEntry(`تحديث مرحلة الطلب ${orderId} إلى ${stage}`);
  };

  const toggleHighlightOrder = (orderId: string) => {
    setHighlightedOrderIds((prev) => ({
      ...السابق،
      [orderId]: !prev[orderId]
    }));
  };

  const handleStartEditDraft = (draft: MerchantProductDraft) => {
    setEditingDraftId(draft.id);
    setNewProdName(draft.name);
    setNewProdPrice(draft.price);
    setNewProdWeightOrVolume(draft.weightOrVolume || '');
    setNewProdDetails(draft.details);
    setNewProdStock(draft.stockCount);
    setNewProdCategory(normalizeMergedCategory(draft.category));
    setNewProdSubcategory(draft.subcategory);
    setNewProdImage(draft.imageUrl);
  };

  const handleSaveMerchantProductDraft = (e: React.FormEvent) => {
    e.preventDefault();
    إذا لم يكن اسم المنتج الجديد (newProdName.trim()) فارجع؛
    const numericPrice = Number(newProdPrice) || 0;
    const normalizedCat = normalizeMergedCategory(newProdCategory);

    إذا كان (editingDraftId) {
      setMerchantDrafts((prev) =>
        prev.map((d) =>
          d.id === editingDraftId
            ؟ {
                ...د،
                الاسم: sanitizeInput(newProdName.trim()),
                السعر: سعر المنتج الجديد || '0',
                weightOrVolume: sanitizeInput(newProdWeightOrVolume.trim()),
                التفاصيل:
                  sanitizeInput(newProdDetails.trim()) || 'تفاصيل المنتج'،
                stockCount: newProdStock || '0',
                الفئة: normalizedCat،
                الفئة الفرعية: newProdSubcategory,
                imageUrl: resolveSafeImage(
                  newProdImage || d.imageUrl,
                  صورة الشعار
                ),
                soldLog: {
                  ...d.soldLog,
                  القيمة: سعر رقمي
                }
              }
            : د
        )
      );
      setEditingDraftId(null);
      setPanelFeedback(
        isArabic
          ؟ 'تم تحديث بيانات المنتج والوزن/الحجم والسعر والمخزون الفعال.'
          تم تحديث تفاصيل المنتج، والوزن/الحجم، والسعر، والمخزون.
      );
    } else {
      const created: MerchantProductDraft = {
        id: `MP-${Date.now().toString().slice(-4)}`,
        الاسم: sanitizeInput(newProdName.trim()),
        السعر: سعر المنتج الجديد || '0',
        weightOrVolume: sanitizeInput(newProdWeightOrVolume.trim()),
        التفاصيل: sanitizeInput(newProdDetails.trim()) || 'تفاصيل المنتج'،
        stockCount: newProdStock || '1',
        الفئة: normalizedCat،
        الفئة الفرعية: newProdSubcategory,
        imageUrl: resolveSafeImage(newProdImage, LOGO_IMAGE),
        حالة الموافقة:
          activeRoleWorkspace === 'super_admin'
            ؟ 'approved_by_management_and_admin'
            : 'pending_approval',
        soldLog: {
          saleId: `SL-${Date.now().toString().slice(-4)}`,
          اسم شركة الشحن: اسم شركة الشحن المحدد،
          dateTime: new Date().toISOString().slice(0, 16).replace('T', ' '),
          القيمة: سعر رقمي،
          priceReceived: false
        }
      };
      setMerchantDrafts((prev) => [created, ...prev]);

      إذا كان (activeRoleWorkspace === 'super_admin') {
        const directProduct: StoreProduct = {
          id: `gm-prod-${created.id}`,
          الاسم: created.name,
          الوصف: created.details,
          السعر:
            السعر الرقمي > 0
              ؟ سعر رقمي
              : سعر السوق الافتراضي حسب الفئة[الفئة المُعَيَّرة] ?? 45,
          الفئة: normalizedCat،
          الفئة الفرعية: created.subcategory || 'عام',
          image: resolveSafeImage(
            created.imageUrl,
            categoryImages[normalizedCat] || LOGO_IMAGE
          ),
          العلامة التجارية: 'تافلا',
          المتغير: created.details،
          حجم العبوة: الوزن أو الحجم المُنشأ || 'متوفر',
          التوافر:
            إذا كان عدد المخزون المُنشأ أكبر من صفر، فسيتم عرض "متوفر"، وإلا فسيتم عرض "غير متوفر".
        };
        setCustomCatalogProducts((prev) => [directProduct, ...prev]);
      }

      setPanelFeedback(
        activeRoleWorkspace === 'super_admin'
          ؟ isArabic
            ؟ 'تمت إضافة المنتج ونشره مباشرة بواسطة المدير العام.'
            تمت إضافة المنتج ونشره مباشرة من قبل المدير العام.
          : isArabic
            ؟ 'تم إرسال المنتج للنشر؛ لن يتم إرساله إلا بعد موافقة الإدارة والمدير العام.'
            تم إرسال المنتج للنشر؛ وهو بانتظار موافقة الإدارة والمدير العام.
      );
    }

    setNewProdName('');
    setNewProdPrice('');
    setNewProdWeightOrVolume('');
    setNewProdDetails('');
    setNewProdStock('10');
    setNewProdImage('');
  };

  const handleApproveMerchantProduct = (draftId: string) => {
    setMerchantDrafts((prev) =>
      prev.map((d) =>
        d.id === draftId
          ؟ { ...d, approvalStatus: 'approved_by_management_and_admin' }
          : د
      )
    );
  };

  const handleDeleteMerchantDraft = (draftId: string) => {
    setMerchantDrafts((prev) => prev.filter((d) => d.id !== draftId));
    إذا كان (editingDraftId === draftId) {
      setEditingDraftId(null);
    }
  };

  const deliveredOrders = deliveryOrders.filter(
    (o) =>
      !o.returned &&
      (o.stage === 'delivered_to_customer' ||
        o.stage === 'cash_collected' ||
        o.stage === 'settled_to_management_net_fee')
  );
  const returnedOrders = deliveryOrders.filter((o) => o.returned);
  const totalSalesAmount = deliveryOrders.reduce((s, o) => s + o.amount, 0);
  const totalDeliveryFees = deliveryOrders.reduce(
    (s, o) => s + o.deliveryFee,
    0
  );
  const todayDateString = new Date().toISOString().slice(0, 10);

  const renderCallCenterManagementPanel = () => (
    <div
      className="tavila-order-card"
      style={{ background: '#fff', marginTop: 8 }}
    >
      <div
        style={{
          العرض: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          الفجوة: 6،
          flexWrap: 'wrap',
          marginBottom: 6
        }}
      >
        <strong style={{ color: '#14532d', fontSize: 12.5 }}>
          <Headset
            الحجم = {13}
            style={{ verticalAlign: 'middle', color: '#ea580c' }}
          />{' '}
          {isArabic
            ؟ 'إدارة الشركاء سنتر والصلاحيات والمتابعة'
            : 'شركاء مركز الاتصال، الموافقات والتصاريح'}
        </strong>
        <زر
          نوع "زر"
          className="tavila-primary"
          onClick={() => setActiveRoleWorkspace('call_center')}
        >
          {isArabic
            ؟ 'فتح وحدة التحكم في سنتر'
            : 'فتح لوحة معلومات مركز الاتصال'}
        </button>
      </div>

      {callCenterPartners.length === 0 ? (
        <p style={{ color: '#6b7280', margin: 0 }}>
          {isArabic
            ؟ "لا توجد طلبات التسجيل للشركاء مسجلة سنترة بعد."
            لم يتم تسجيل أي طلبات لشركاء مراكز الاتصال حتى الآن.
        </p>
      ) : (
        callCenterPartners.map((cc) => (
          <div className="tavila-order-card" key={cc.id}>
            <div
              style={{
                العرض: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                الفجوة: 6،
                flexWrap: 'wrap'
              }}
            >
              <div>
                <strong>{cc.name}</strong> — {cc.phone} | {cc.whatsapp} |{' '}
                {cc.email || '-'}
                <div style={{ color: '#4b5563' }}>{cc.address}</div>
              </div>
              <span style={{ fontWeight: 900, color: '#14532d' }}>
                {cc.status === 'active'
                  ؟ ترجمة(اللغة، 'callCenterActiveStatus')
                  : cc.status === 'معلق'
                    ؟ ترجمة(اللغة، 'callCenterSuspendedStatus')
                    : translate(language, 'callCenterPendingStatus')}
              </span>
            </div>

            {cc.idCardImage && (
              <div
                style={{
                  marginTop: 4,
                  العرض: 'flex',
                  alignItems: 'center',
                  الفجوة: 8
                }}
              >
                <span style={{ fontSize: 10.5, fontWeight: 700 }}>
                  {عربي؟ 'بطاقة الهوية:' : 'بطاقة الهوية:'}
                </span>
                <img
                  src={cc.idCardImage}
                  alt={cc.name}
                  style={{
                    العرض: 68،
                    الارتفاع: 46،
                    objectFit: 'cover',
                    borderRadius: 6,
                    border: '1px solid #fed7aa'
                  }}
                />
              </div>
            )}

            <div className="tavila-role-row" style={{ marginTop: 6 }}>
              <زر
                نوع "زر"
                className={`tavila-role-chip ${
                  cc.status === 'active' ? 'active' : ''
                }`}
                onClick={() => {
                  setCallCenterPartners((prev) =>
                    prev.map((item) =>
                      إذا كان معرف العنصر يساوي معرف مركز التحكم، فسيتم عرض العنصر وحالته "نشط". وإلا فسيتم عرض العنصر.
                    )
                  );
                  RecordAuditEntry(`اعتماد وتفعيل حساب كول سنتر: ${cc.name}`);
                }}
              >
                {عربي؟ 'قبول وتفعيل' : 'موافقة وتفعيل'}
              </button>
              <زر
                نوع "زر"
                className="tavila-role-chip"
                onClick={() => {
                  setCallCenterPartners((prev) =>
                    prev.map((item) =>
                      item.id === cc.id
                        ؟ { ...العنصر، الحالة: 'معلق' }
                        : عنصر
                    )
                  );
                  RecordAuditEntry(` إيقاف حساب كول سنتر: ${cc.name}`);
                }}
              >
                {عربي؟ ' إيقاف الحساب' : 'تعليق'}
              </button>
              <زر
                نوع "زر"
                className="tavila-role-chip"
                onClick={() => {
                  setCallCenterPartners((prev) =>
                    prev.map((item) =>
                      item.id === cc.id
                        ؟ { ...item, status: 'rejected' }
                        : عنصر
                    )
                  );
                  RecordAuditEntry(`رفض طلب كول سنتر: ${cc.name}`);
                }}
              >
                {عربي؟ 'رفض' : 'رفض'}
              </button>
            </div>

            <div className="tavila-role-row" style={{ marginTop: 4 }}>
              {(
                [
                  [
                    'can_assign_merchant',
                    عربي ؟ 'إسناد للتاجر' : 'تعيين تاجر'
                  ],
                  [
                    'can_assign_courier',
                    عربي ؟ 'إسناد للمندوب' : 'تعيين ساعي'
                  ],
                  [
                    'can_manage_complaints',
                    عربي ؟ 'إدارة الشكاوى' : 'إدارة الشكاوى'
                  ],
                  [
                    'can_edit_customer_contact',
                    عربي ؟ 'تعديل هاتف العميل' : 'تعديل هاتف العميل'
                  ]
                ] كـ Array<[keyof CallCenterPermissions, string]>
              ).map(([permKey, permLabel]) => (
                <زر
                  key={permKey}
                  نوع "زر"
                  className={`tavila-role-chip ${
                    cc.permissions[permKey] ? 'active' : ''
                  }`}
                  onClick={() =>
                    setCallCenterPartners((prev) =>
                      prev.map((item) =>
                        item.id === cc.id
                          ؟ {
                              ...عنصر،
                              الأذونات: {
                                ...item.permissions,
                                [permKey]: !item.permissions[permKey]
                              }
                            }
                          : عنصر
                      )
                    )
                  }
                >
                  {permLabel}: {cc.permissions[permKey] ? '✓' : '✕'}
                </button>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  );

  const renderProductAddEditSection = (panelTitle: string) => (
    <div
      className="tavila-order-card"
      style={{ background: '#fff', marginTop: 8 }}
    >
      <div
        style={{
          العرض: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 6
        }}
      >
        <strong style={{ color: '#14532d', fontSize: 12.5 }}>{panelTitle}</strong>
        {editingDraftId && (
          <زر
            نوع "زر"
            className="tavila-role-chip"
            onClick={() => {
              setEditingDraftId(null);
              setNewProdName('');
              setNewProdPrice('');
              setNewProdWeightOrVolume('');
              setNewProdDetails('');
              setNewProdStock('10');
              setNewProdImage('');
            }}
          >
            {عربي؟ ' إلغاء التحرير' : 'إلغاء التعديل'}
          </button>
        )}
      </div>

      <div
        style={{
          العرض: 'شبكة',
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
          الفجوة: 10
        }}
      >
        <form
          onSubmit={handleSaveMerchantProductDraft}
          style={{ display: 'grid', gap: 6 }}
        >
          <div
            style={{
              العرض: 'شبكة',
              gridTemplateColumns: '1fr 1fr',
              الفجوة: 6
            }}
          >
            <select>
              className="tavila-input"
              القيمة = {فئة المنتج الجديدة}
              onChange={(e) => {
                const nextCat = normalizeMergedCategory(e.target.value);
                setNewProdCategory(nextCat);
                const firstSub =
                  activeCategories.find((c) => c.name === nextCat)
                    ?.subcategories[0]?.name || 'عام';
                setNewProdSubcategory(firstSub);
              }}
            >
              {activeCategories.map((cat) => (
                <option key={cat.name} value={cat.name}>
                  {getDisplayCategoryName(cat.name)}
                </option>
              ))}
            </select>
            <select>
              className="tavila-input"
              القيمة = {newProdSubcategory}
              onChange={(e) => setNewProdSubcategory(e.target.value)}
            >
              {merchantSubcategories.length > 0 ? (
                merchantSubcategories.map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))
              ) : (
                <option value="عام">{isArabic ? 'عام' : 'عام'}</option>
              )}
            </select>
          </div>

          <input
            type="text"
            مطلوب
            className="tavila-input"
            القيمة = {اسم المنتج الجديد}
            onChange={(e) => setNewProdName(e.target.value)}
            العنصر النائب = {هل العربية؟ 'اسم المنتج' : 'اسم المنتج'}
          />

          <div
            style={{
              العرض: 'شبكة',
              gridTemplateColumns: '1fr 1fr 1fr',
              الفجوة: 6
            }}
          >
            <input
              نوع="رقم"
              مطلوب
              className="tavila-input"
              القيمة = {سعر المنتج الجديد}
              onChange={(e) => setNewProdPrice(e.target.value)}
              العنصر النائب = {هل العربية؟ 'السعر' : 'السعر'}
            />
            <input
              type="text"
              className="tavila-input"
              القيمة = {وزن المنتج الجديد أو حجمه}
              onChange={(e) => setNewProdWeightOrVolume(e.target.value)}
              العنصر النائب = {هل العربية؟ 'الوزن أو الحجم' : 'الوزن / الحجم'}
            />
            <input
              نوع="رقم"
              مطلوب
              className="tavila-input"
              القيمة = {newProdStock}
              onChange={(e) => setNewProdStock(e.target.value)}
              العنصر النائب = {هل العربية؟ 'العدد الموجود في المخزن' : 'عدد المخزون'}
            />
          </div>

          <input
            type="text"
            مطلوب
            className="tavila-input"
            القيمة = {تفاصيل المنتج الجديد}
            onChange={(e) => setNewProdDetails(e.target.value)}
            العنصر النائب = {هل العربية؟ 'تفاصيل المنتج' : 'تفاصيل المنتج'}
          />

          <MobileCameraUploader
            اللغة = {اللغة}
            التسمية={العربية؟ 'صورة المنتج' : 'صورة المنتج'}
            folder="products"
            القيمة = {صورة المنتج الجديدة}
            onChange={setNewProdImage}
          />

          <button type="submit" className="tavila-primary">
            {editingDraftId}
              ؟ isArabic
                ؟ 'حفظ تعديل المنتج'
                : 'حفظ تعديل المنتج'
              : isArabic
                ؟ 'إضافة المنتج وحفظه'
                : 'إضافة المنتج وحفظه'}
          </button>
        </form>

        <div
          style={{
            border: '1px solid #f1e5dc',
            borderRadius: 10,
            الحشو: 8،
            الخلفية: '#fffaf5'
          }}
        >
          <div
            style={{
              حجم الخط: 11
              وزن الخط: 800
              اللون: '#14532d',
              marginBottom: 4
            }}
          >
            <عين
              الحجم = {13}
              style={{ verticalAlign: 'middle', color: '#f97316' }}
            />{' '}
            {عربي؟ ' عرض المنتج والتفاصيل' : 'معاينة المنتج'}
          </div>
          <div
            style={{
              العرض: 'flex',
              الفجوة: 8،
              alignItems: 'center',
              الخلفية: '#fff',
              الحشو: 6،
              borderRadius: 8,
              border: '1px solid #f1e5dc'
            }}
          >
            <img
              src={resolveSafeImage(
                newProdImage || categoryImages[newProdCategory],
                صورة الشعار
              )}
              alt={newProdName || 'معاينة'}
              تحميل "كسول"
              onError={(e) => {
                e.currentTarget.src = LOGO_IMAGE;
              }}
              style={{
                العرض: 64،
                الارتفاع: 64،
                objectFit: 'cover',
                borderRadius: 8,
                الخلفية: '#fafafa'
              }}
            />
            <div style={{ textAlign: 'start' }}>
              <strong style={{ fontSize: 12 }}>
                {newProdName || (باللغة العربية ? 'اسم المنتج' : 'اسم المنتج')}
              </strong>
              <div style={{ fontSize: 10.5, color: '#666', marginTop: 1 }}>
                {getDisplayCategoryName(newProdCategory)} • {newProdSubcategory}
              </div>
              <div
                style={{
                  حجم الخط: 12.5،
                  وزن الخط: 900
                  اللون: '#14532d',
                  marginTop: 2
                }}
              >
                {Number(newProdPrice) > 0
                  ؟ formatMoney(language, Number(newProdPrice))
                  : isArabic
                    ؟ 'السعر'
                    : 'السعر'}
              </div>
              <div
                style={{
                  حجم الخط: 10.5،
                  اللون: '#111827',
                  وزن الخط: 800
                  marginTop: 1
                }}
              >
                {عربي؟ 'الوزن/الحجم:' : 'الوزن/المجلد:'}{' '}
                {newProdWeightOrVolume || '-'}
              </div>
              <div
                style={{
                  حجم الخط: 10.5،
                  اللون: '#ea580c',
                  وزن الخط: 700،
                  marginTop: 1
                }}
              >
                <Package size={12} style={{ verticalAlign: 'middle' }} />{' '}
                {isArabic
                  ؟ `العدد المتوفر في المخزن: ${newProdStock || 0}`
                  : `متوفر في المخزون: ${newProdStock || 0}`}
              </div>
            </div>
          </div>
        </div>
      </div>

      {merchantDrafts.map((draft) => (
        <div className="tavila-order-card" key={draft.id}>
          <div
            style={{
              العرض: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              الفجوة: 6،
              flexWrap: 'wrap'
            }}
          >
            <div>
              <strong>{draft.name}</strong> —{' '}
              {getDisplayCategoryName(draft.category)} / {draft.subcategory}
            </div>
            <div style={{ display: 'flex', gap: 5 }}>
              <زر
                نوع "زر"
                className="tavila-role-chip"
                onClick={() => handleStartEditDraft(draft)}
              >
                <Edit3 size={12} style={{ verticalAlign: 'middle' }} />{' '}
                {عربي؟ 'تعديل' : 'تحرير'}
              </button>
              <زر
                نوع "زر"
                className="tavila-role-chip"
                onClick={() => handleDeleteMerchantDraft(draft.id)}
              >
                {عربي؟ "حذف" : "حذف"}
              </button>
            </div>
          </div>
          <div style={{ marginTop: 3 }}>
            {عربي؟ 'السعر:' : 'السعر:'} <strong>{draft.price}</strong> |{' '}
            {عربي؟ 'الوزن/الحجم:' : 'الوزن/المجلد:'}{' '}
            <strong>{draft.weightOrVolume || '-'}</strong> |{' '}
            {عربي؟ 'العدد في المخزن:' : 'المخزون:'}{' '}
            <strong>{draft.stockCount}</strong>
          </div>
          <div style={{ marginTop: 2 }}>
            {عربي؟ 'التفاصيل:' : 'التفاصيل:'} {draft.details}
          </div>
          <div style={{ marginTop: 2 }}>
            {عربي؟ 'حالة النشر:' : 'الحالة:'}{' '}
            {draft.approvalStatus === 'approved_by_management_and_admin'
              ؟ isArabic
                ؟ 'معتمد للنشر بعد موافقة الإدارة والمدير'
                : 'موافق عليه'
              : isArabic
                ؟ 'قيد التعديل — لا يُنشر إلا بموافقة الإدارة والمدير'
                : 'في انتظار الموافقة'}
          </div>
          {draft.approvalStatus !== 'approved_by_management_and_admin' && (
            <زر
              نوع "زر"
              className="tavila-role-chip"
              style={{ marginTop: 5 }}
              onClick={() => handleApproveMerchantProduct(draft.id)}
            >
              {عربي؟ ' اعتماد موافقة الإدارة والمدير' : 'موافقة'}
            </button>
          )}
        </div>
      ))}
    </div>
  );

  إذا كان المسار الحالي هو '/checkout' {
    إرجاع (
      <div className="app tavila-app" dir={direction} lang={language}>
        <Checkout
          items={cartItems.map((item) => ({
            id: item.id,
            الاسم: item.name,
            السعر: item.price,
            الكمية: cart[item.id]
          }))}
          onBackToCart={() => {
            navigateToPath('/');
            setShowCart(true);
          }}
          onSubmitOrder={() => {
            setPanelFeedback(
              isArabic
                ؟ 'تم التحقق من البيانات المحلية، ولم يتم إرسال الطلب فعليًا حتى الآن.'
                تم التحقق من بياناتك محلياً. لم يتم تقديم أي طلب فعلي حتى الآن.
            );
            navigateToPath('/');
            setShowCart(true);
          }}
        />
      </div>
    );
  }

  const showStorefrontHomeBlocks =
    !activeRoleWorkspace &&
    !showOwnerRoleConfirmation &&
    المسار الحالي لا يساوي '/products' &&
    !selectedCategory;

  const showStorefrontCatalogSection =
    !activeRoleWorkspace && !showOwnerRoleConfirmation;

  const activeCampaigns = campaigns.filter((c) => c.active);

  إرجاع (
    <div
      className={`app tavila-app ${selectedCategory ? 'category-open' : ''}`}
      dir={direction}
      lang={language}
      style={{ '--tavila-zoom': pageZoom / 100 } as React.CSSProperties}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800;900&display=swap');
        .tavila-app { --tavila-green: #14532d; --tavila-green-bright: #16a34a; --tavila-orange: #f97316; --tavila-orange-deep: #ea580c; --tavila-pale: #fff7ed; --tavila-border: #fed7aa; --tavila-zoom: 1; background: linear-gradient(180deg, #fffaf5 0%, #ffffff 38%, #fff7ed 100%); color: #252525; padding-bottom: 72px; min-height: 100vh; font-family: 'Cairo', sans-serif; }
        .tavila-app, .tavila-app input, .tavila-app select, .tavila-app button, .tavila-app textarea { box-sizing: border-box; font-family: 'Cairo', sans-serif; }
        .tavila-header { position: sticky; top: 0; z-index: 100; display: flex; align-items: center; justify-content: space-between; gap: 6px; padding: 5px 3%; background: linear-gradient(90deg, rgba(255,247,237,.98) 0%, rgba(255,255,255,.99) 52%, rgba(255,250,245,.98) 100%); border-bottom: 2px solid #fed7aa; backdrop-filter: blur(10px); }
        .tavila-brand { display:flex; align-items:center; gap:6px; min-width:0; }
        .tavila-brand img { width:34px; height:34px; object-fit:contain; border-radius:8px; flex-shrink:0; border:1px solid #fed7aa; background:#fff; }
        .tavila-brand h1 { margin:0; color:var(--tavila-green); font-size:17px; font-weight:900; letter-spacing:.4px; line-height:1.1; }
        .tavila-brand h1span { اللون:var(-tavila-orange); }
        .tavila-header-slogan { display:block; color:var(--tavila-orange-deep); font-size:9px; font-weight:900; line-height:1.2; margin-top:1px; white-space:nowrap; }
        .tavila-owner-name-btn { margin-top:2px; border:1px solid #fed7aa; background:#fff7ed; color:#14532d; border-radius:7px; padding:1px 6px; font-size:10px; font-weight:800; cursor:pointer; }
        .tavila-header-actions { display:flex; align-items:center; justify-content:flex-end; gap:5px; flex-wrap:nowrap; flex-shrink:0; }
        .tavila-live-clock { display:inline-flex; align-items:center; gap:3px; padding:3px 7px; border-radius:8px; background:#fff7ed; border:1px solid var(--tavila-border); color:var(--tavila-green); font-size:10px; font-weight:800; white-space:nowrap; height:32px; }
        .tavila-icon-btn,.tavila-language-btn { position:relative; width:32px; height:32px; border:1px solid var(--tavila-border); border-radius:9px; background:#fff; color:var(--tavila-green); display:inline-flex; align-items:center; justify-content:center; cursor:pointer; flex-shrink:0; }
        .tavila-icon-btn:hover,.tavila-language-btn:hover { background:#fff7ed; border-color:var(--tavila-orange); color:var(--tavila-orange-deep); }
        .tavila-language-btn { width:auto; min-width:34px; padding:0 7px; font-weight:800; font-size:11px; }
        .tavila-exit-subbar { padding:4px 3%; background:#fff7ed; border-bottom:1px solid #fed7aa; display:flex; align-items:center; justify-content:space-between; gap:6px; flex-wrap:wrap; }
        .tavila-zoom-controls { display:inline-flex; align-items:center; gap:3px; background:#fff; border:1px solid #fed7aa; border-radius:999px; padding:1px 5px; }
        .tavila-zoom-btn { width:22px; height:22px; border:0; border-radius:999px; background:#fff7ed; color:var(--tavila-orange-deep); display:inline-flex; align-items:center; justify-content:center; cursor:pointer; font-weight:900; }
        .tavila-zoom-btn:hover { background:var(--tavila-orange); color:#fff; }
        .tavila-zoom-label { border:0; background:transparent; color:var(--tavila-green); font-size:10px; font-weight:900; padding:0 3px; cursor:pointer; }
        .tavila-exit-btn { margin-inline-start:auto; height:23px; padding:0 8px; gap:3px; border:1px solid #fed7aa; border-radius:8px; background:#fff; color:var(--tavila-green); display:inline-flex; align-items:center; font-size:9.5px; font-weight:800; cursor:pointer; }
        .tavila-exit-btn:hover { background:#fffaf5; border-color:var(--tavila-orange); color:var(--tavila-orange); }
        .tavila-location { padding:4px 3%; background:#fffaf5; display:flex; align-items:center; justify-content:space-between; gap:4px; flex-wrap:wrap; }
        .tavila-mini-cats-bar { padding:5px 3%; background:#fff; border-bottom:1px solid #fed7aa; display:flex; align-items:center; justify-content:center; gap:4px; }
        .tavila-mini-cats-scroll { display:flex; justify-content:flex-start; gap:5px; overflow-x:auto; scroll-snap-type:x mandatory; -webkit-overflow-scrolling:touch; flex:1; padding:1px 0; scrollbar-width:none; }
        .tavila-mini-cats-scroll::-webkit-scrollbar { display:none; }
        .tavila-mini-cat-btn { scroll-snap-align:start; border:1px solid var(--tavila-border); background:#fffaf5; color:var(--tavila-green); border-radius:999px; padding:3px 9px; font-size:10px; font-weight:800; cursor:pointer; white-space:nowrap; flex-shrink:0; }
        .tavila-mini-cat-btn.market-priority { background:linear-gradient(135deg,#14532d,#ea580c); color:#fff; border-color:#14532d; box-shadow:0 2px 6px #ea580c33; }
        .tavila-mini-cat-btn:hover { border-color:var(--tavila-orange); اللون: فار (- تافيلا-برتقالي)؛ }
        .tavila-mini-cat-btn.market-priority:hover { color:#fff; border-color:#14532d; }
        .tavila-mini-nav-arrow { width:24px; height:24px; border:1px solid var(--tavila-border); border-radius:7px; background:#fff; color:var(--tavila-green); display:grid; place-items:center; cursor:pointer; flex-shrink:0; }
        .tavila-attached-banner-card { margin:5px 3%; padding:8px; border-radius:11px; background:linear-gradient(125deg,#fff7ed,#fffaf5); border:1px solid var(--tavila-border); box-shadow:0 2px 8px #f9731612; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:6px; }
        .tavila-attached-banner-card img { width:100%; max-width:calc(420px * var(--tavila-zoom)); max-height:calc(126px * var(--tavila-zoom)); object-fit:contain; border-radius:9px; background:#fff; padding:4px; }
        .tavila-banner-slogan-pill { display:inline-flex; align-items:center; gap:5px; padding:3px 12px; border-radius:999px; background:linear-gradient(90deg,#14532d,#ea580c); color:#fff; font-size:11px; font-weight:900; box-shadow:0 2px 6px #ea580c26; }
        .tavila-campaigns-strip { margin:8px 3%; display:grid; grid-template-columns:repeat(auto-fit,minmax(250px,1fr)); gap:8px; }
        .tavila-campaign-card { border:1.5px solid var(--tavila-border); border-radius:13px; background:#fff; padding:8px; display:flex; align-items:center; gap:9px; box-shadow:0 3px 10px #f9731614; text-align:start; }
        .tavila-campaign-card img { width:68px; height:68px; border-radius:9px; object-fit:cover; flex-shrink:0; border:1px solid #fed7aa; }
        .tavila-campaign-badge { display:inline-flex; align-items:center; gap:3px; padding:1px 8px; border-radius:999px; font-size:9px; font-weight:900; background:#fff7ed; color:#ea580c; border:1px solid #fed7aa; }
        .tavila-campaign-discount { display:inline-block; margin-inline-start:5px; padding:1px 7px; border-radius:999px; font-size:9px; font-weight:900; background:#14532d; color:#fff; }
        .tavila-partner-ad-banner { margin:8px 3%; padding:10px 12px; border-radius:14px; background:linear-gradient(120deg,#14532d 0%,#166534 52%,#f97316 100%); color:#fff; border:1px solid #fed7aa; box-shadow:0 4px 14px #ea580c29; cursor:pointer; display:flex; align-items:center; justify-content:space-between; gap:10px; text-align:start; width:calc(100% - 6%); }
        .tavila-partner-ad-banner:hover { filter:brightness(1.03); }
        .tavila-partner-ad-badge { display:inline-flex; align-items:center; gap:4px; background:#fff7ed; color:#14532d; font-size:9.5px; font-weight:900; padding:2px 8px; border-radius:999px; }
        .tavila-partner-ad-title { margin:4px 0 2px; font-size:14px; font-weight:900; color:#fff; line-height:1.25; }
        .tavila-partner-ad-sub { margin:0; font-size:10.5px; font-weight:700; color:#ffed5; line-height:1.35; }
        .tavila-partner-ad-cta { background:#fff; color:#ea580c; border-radius:10px; padding:7px 11px; font-size:11px; font-weight:900; white-space:nowrap; flex-shrink:0; box-shadow:0 2px 6px #0002; }
        .tavila-opening-soon-card { margin:10px 3%; padding:14px 14px; border-radius:15px; background:linear-gradient(125deg,#14532d 0%,#166534 58%,#ea580c 100%); color:#fff; border:1.5px solid #fed7aa; box-shadow:0 6px 18px #14532d2b; display:flex; align-items:center; justify-content:space-between; gap:12px; text-align:start; }
        .tavila-opening-tag { display:inline-flex; align-items:center; gap:4px; background:#fff7ed; color:#ea580c; padding:2px 9px; border-radius:999px; font-size:10px; font-weight:900; }
        .tavila-opening-heading { margin:5px 0 3px; font-size:16px; font-weight:900; color:#fff; line-height:1.25; }
        .tavila-opening-line { margin:0; font-size:12px; font-weight:800; color:#ffed5; line-height:1.4; }
        .tavila-opening-subline { margin:2px 0 0; font-size:10.5px; font-weight:700; color:#dcfce7; }
        .tavila-opening-btn { border:0; border-radius:11px; padding:8px 13px; background:#fff; color:#14532d; font-size:11px; font-weight:900; cursor:pointer; white-space:nowrap; flex-shrink:0; box-shadow:0 3px 8px #0003; }
        .tavila-opening-btn:hover { background:#fff7ed; color:#ea580c; }
        .tavila-workspace-box { margin:7px 3%; padding:10px; border-radius:12px; background:#fff; border:1px solid var(--tavila-border); box-shadow:0 3px 12px #00000007; text-align:center; }
        .tavila-order-card { border:1px solid var(--tavila-border); border-radius:10px; padding:8px; margin-top:6px; background:#fffaf5; font-size:11px; text-align:start; }
        .tavila-order-card.highlighted { background:#fef3c7; border-color:#f59e0b; }
        .tavila-primary { display:inline-flex; align-items:center; justify-content:center; gap:5px; border:0; border-radius:9px; padding:8px 12px; color:#fff; background:linear-gradient(135deg,#f97316,#ea580c); font-weight:800; font-size:12px; cursor:pointer; box-shadow:0 2px 8px #f9731630; }
        .tavila-primary:hover { filter:brightness(1.04); }
        .tavila-section { margin:8px 3%; }
        .tavila-section-head { display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:5px; text-align:center; }
        .tavila-section-head h2 { color:var(--tavila-green); font-size:14.5px; margin:0; }
        .tavila-section-head p { color:#888; font-size:9.5px; margin:1px 0 0; }
        .tavila-view-all { border:0; background:transparent; color:var(--tavila-orange); font-size:10.5px; font-weight:800; cursor:pointer; white-space:nowrap; }
        .tavila-category-grid-3x3 { display:grid; grid-template-rows:repeat(3,minmax(0,1fr)); grid-auto-flow:column; grid-auto-columns:calc((100% - 10px) / 3); gap:5px; overflow-x:auto; padding:1px 1px 5px; scroll-snap-type:x mandatory; -webkit-overflow-scrolling:touch; }
        .tavila-interesting-two-row-card { background:#fffaf5; border:1.5px solid var(--tavila-border); border-radius:13px; padding:8px; box-shadow:0 3px 10px #f9731610; }
        .tavila-interesting-two-row-wrap { display:flex; align-items:center; gap:4px; }
        .tavila-interesting-grid-2x { display:grid; grid-template-rows:repeat(2,minmax(0,1fr)); grid-auto-flow:column; grid-auto-columns:calc((100% - 10px) / 3); gap:6px; overflow-x:auto; flex:1; padding:1px 1px 5px; scroll-snap-type:x mandatory; -webkit-overflow-scrolling:touch; scrollbar-width:none; }
        .tavila-interesting-grid-2x::-webkit-scrollbar { display:none; }
        .tavila-category-tile { scroll-snap-align:start; border:1px solid var(--tavila-border); border-radius:9px; background:#fff; padding:4px; text-align:center; cursor:pointer; display:flex; flex-direction:column; align-items:center; justify-content:center; }
        .tavila-category-tile.market-center-tile { border-color:#14532d; background:linear-gradient(180deg,#f0fdf4,#fff7ed); }
        .tavila-category-tile:hover { border-color:var(--tavila-orange); }
        .tavila-category-tile img { width:100%; height:calc(44px * var(--tavila-zoom)); border-radius:6px; object-fit:cover; }
        .tavila-category-tile strong { display:block; color:#252525; font-size:9.5px; line-height:1.25; margin-top:3px; text-align:center; }
        .tavila-category-tile small { display:block; color:#ea580c; font-weight:700; font-size:7.5px; margin-top:1px; line-height:1.15; text-align:center; }
        .tavila-featured-strip { display:flex; gap:7px; overflow-x:auto; padding:2px 1px 6px; scroll-snap-type:x mandatory; -webkit-overflow-scrolling:touch; }
        .tavila-product-square { position:relative; flex:0 0 calc(204px * var(--tavila-zoom)); width:calc(204px * var(--tavila-zoom)); border:1px solid var(--tavila-border); border-radius:11px; background:#fff; padding:6px; scroll-snap-align:start; display:flex; flex-direction:column; justify-content:space-between; gap:5px; }
        .tavila-promo-badge { display:inline-flex; align-items:center; justify-content:center; gap:3px; background:#fff7ed; color:#ea580c; border:1px solid #fed7aa; border-radius:999px; padding:1px 7px; font-size:8.5px; font-weight:900; align-self:flex-start; }
        .tavila-product-square-column { display:flex; flex-direction:column; gap:5px; text-align:start; }
        .tavila-product-top-img { width:100%; height:calc(94px * var(--tavila-zoom)); border-radius:8px; object-fit:cover; background:#fafafa; border:1px solid #fed7aa; }
        .tavila-product-horizontal-meta { display:flex; flex-direction:column; gap:2px; padding:2px 2px 0; }
        .tavila-product-item-title { margin:0; font-size:11.5px; font-weight:900; color:#14532d; line-height:1.25; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
        .tavila-product-bold-details { margin:0; font-size:9.5px; font-weight:800; color:#4b5563; line-height:1.25; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
        .tavila-product-price { display:block; color:var(--tavila-orange-deep); font-size:11.5px; line-height:1.25; font-weight:900; }
        .tavila-product-square-actions { display:grid; grid-template-columns:1fr 1fr; gap:5px; }
        .tavila-card-btn { width:100%; border:0; border-radius:7px; padding:5px 4px; background:var(--tavila-green); color:#fff; font-size:10px; font-weight:800; cursor:pointer; }
        .tavila-card-btn.orange { الخلفية:var(--tavila-orange); }
        .tavila-card-btn:disabled { background:#aaa; cursor:not-allowed; }
        .tavila-search-box { margin:6px 3%; text-align:center; }
        .tavila-search-box h2 { color:var(--tavila-green); font-size:13.5px; margin:0 0 4px; }
        .tavila-product-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:7px; }
        .tavila-product-grid .tavila-product-square { width:auto; min-width:0; }
        .tavila-top-cta-wrap { margin:6px 3% 8px; display:flex; justify-content:center; }
        .tavila-top-cta-btn { width:100%; max-width:420px; padding:8px 14px; border-radius:10px; font-size:12.5px; }
        .tavila-bottom-nav { position:fixed; bottom:0; inset-inline:0; z-index:10020; display:grid; grid-template-columns:repeat(4,1fr); gap:2px; padding:4px 4px calc(4px + env(safe-area-inset-bottom)); background:linear-gradient(90deg,#fffaf5 0%,#ffffff 50%,#fff7ed 100%); border-top:2px solid #fed7aa; box-shadow:0 -3px 12px #00000008; }
        .tavila-nav-item { position:relative; border:0; background:transparent; color:#777; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:2px; min-height:42px; font-size:9.5px; font-weight:700; cursor:pointer; }
        .tavila-nav-item.active { color:var(--tavila-green); }
        .tavila-nav-item.cart-nav svg { اللون:var(--tavila-orange); }
        .tavila-floating-search,.tavila-top-btn { position:fixed; right:10px; z-index:10010; width:36px; height:36px; border:1px solid #fed7aa; border-radius:10px; background:#fff; color:var(--tavila-orange); box-shadow:0 3px 12px #0002; display:grid; place-items:center; cursor:pointer; }
        .tavila-floating-search { top:64px; }
        .tavila-top-btn { bottom:58px; }
        .tavila-floating-search-panel { position:fixed; top:106px; right:10px; left:10px; z-index:10011; background:#fff; padding:7px; border-radius:11px; box-shadow:0 4px 16px #0002; }
        .tavila-panel-backdrop { position:fixed; inset:0; z-index:10030; background:#0006; display:flex; align-items:flex-end; }
        .tavila-panel { width:100%; max-height:88vh; overflow:auto; background:#fff; border-radius:18px 18px 0 0; padding:14px 14px 22px; text-align:center; }
        .tavila-panel h2 { color:var(--tavila-green); font-size:16px; margin:0 0 10px; }
        .tavila-panel-row { display:flex; align-items:center; gap:8px; padding:8px 4px; border-bottom:1px solid #eee; color:#333; font-size:12.5px; }
        .tavila-panel-row button { border:0; background:transparent; color:inherit; font:inherit; width:100%; text-align:start; cursor:pointer; }
        .tavila-input { width:100%; padding:7px 9px; border:1px solid var(--tavila-border); border-radius:9px; font-size:11.5px; margin-top:2px; background:#fff; text-align:center; }
        .tavila-code-banner { display:flex; align-items:center; justify-content:space-between; gap:6px; padding:6px 8px; border-radius:9px; background:#f2f9f0; border:1px solid #bbf7d0; font-size:10.5px; font-weight:700; color:#14532d; }
        .tavila-role-row { display:flex; gap:5px; flex-wrap:wrap; margin:4px 0; justify-content:center; }
        .tavila-role-chip { padding:5px 8px; border-radius:8px; font-size:10.5px; font-weight:700; background:#fff7ed; color:#ea580c; border:1px solid #fed7aa; cursor:pointer; }
        .tavila-role-chip.active { background:#14532d; color:#fff; border-color:#14532d; }
        .tavila-payment-choice { display:flex; align-items:center; justify-content:space-between; gap:6px; padding:7px 9px; border-radius:9px; border:1px solid var(--tavila-border); background:#fffaf5; font-size:11.5px; font-weight:700; cursor:pointer; }
        .tavila-payment-choice.selected { border-color:#14532d; background:#f2f9f0; color:#14532d; }
        .tavila-welcome-card { text-align:center; padding:10px; border-radius:12px; background:#fffaf5; border:1px solid var(--tavila-border); display:grid; gap:8px; }
        .tavila-cart-section,.tavila-category-panel { margin:10px 3%; padding:10px; border:1px solid var(--tavila-border); border-radius:12px; background:#fff; box-shadow:0 3px 12px #00000007; }
        .tavila-cart-line { display:flex; align-items:center; justify-content:space-between; gap:6px; padding:7px 0; border-bottom:1px solid #eee; }
        .tavila-quantity { display:flex; align-items:center; gap:6px; }
        زر .tavila-quantity { العرض: 26 بكسل؛ الارتفاع: 26 بكسل؛ الحد: 1 بكسل صلب #eee؛ نصف قطر الحد: 7 بكسل؛ الخلفية: #fff؛ اللون: var(--tavila-green)؛ }
        .tavila-benefits { display:grid; grid-template-columns:repeat(auto-fit,minmax(105px,1fr)); gap:6px; margin:10px 3%; align-items:stretch; }
        .tavila-benefits > div, .tavila-benefits > a { text-align:center; color:var(--tavila-green); font-size:9.5px; background:#fff; border:1px solid var(--tavila-border); border-radius:11px; padding:7px 5px; display:flex; flex-direction:column; align-items:center; justify-content:center; text-decoration:none; }
        .tavila-benefits p { color:#888; margin:2px 0 0; }
        .tavila-whatsapp-tile { background:linear-gradient(180deg,#f0fdf4,#dcfce7) !important; border-color:#86efac !important; color:#14532d !important; font-weight:800; }
        .tavila-footer { text-align:center; padding:10px 8px; color:#888; font-size:10.5px; background:linear-gradient(90deg,#fff7ed 0%,#fffaf5 100%); border-top:1px solid #fed7aa; }
        @media(max-width:650px) { .tavila-live-clock { display:none; } .tavila-opening-soon-card { flex-direction:column; align-items:flex-start; } }
        @media(min-width:700px) { .tavila-product-grid { grid-template-columns:repeat(3,minmax(0,1fr)); } .tavila-attached-banner-card,.tavila-workspace-box,.tavila-partner-ad-banner,.tavila-opening-soon-card,.tavila-campaigns-strip { max-width:1040px; margin:7px auto; } .tavila-section,.tavila-search-box { max-width:1140px; margin:10px auto; } }
      `}</style>

      {showSessionSplash && (
        <div
          style={{
            الموضع: 'ثابت'،
            inset: 0,
            zIndex: 10060,
            الخلفية: '#0008',
            العرض: 'شبكة',
            placeItems: 'center',
            الحشو: 14
          }}
        >
          <div
            style={{
              العرض: '100%',
              الحد الأقصى للعرض: 360،
              الخلفية: '#fff',
              borderRadius: 16,
              الحشو: 14،
              textAlign: 'center',
              العرض: 'شبكة',
              الفجوة: 8
            }}
          >
            <img
              src={resolveSafeImage(SPLASH_IMAGE, LOGO_IMAGE)}
              alt="TAVILA"
              تحميل "كسول"
              onError={(e) => {
                e.currentTarget.src = LOGO_IMAGE;
              }}
              style={{
                العرض: '100%',
                الحد الأقصى للارتفاع: 200،
                objectFit: 'contain',
                borderRadius: 10
              }}
            />
            <strong style={{ color: '#14532d', fontSize: 15 }}>TAVILA</strong>
            <span style={{ color: '#ea580c', fontSize: 12, fontWeight: 900 }}>
              {عربي؟ BRAND_SLOGAN_AR : BRAND_SLOGAN_EN}
            </span>
            <زر
              نوع "زر"
              className="tavila-primary"
              onClick={dismissSessionSplash}
            >
              {عربي؟ 'ابدأ التصفح' : 'ابدأ التصفح'}
            </button>
          </div>
        </div>
      )}

      <header className="tavila-header">
        <div className="tavila-brand">
          <img
            src={resolveSafeImage(LOGO_IMAGE, SAFE_FALLBACK_IMAGE)}
            alt="TAVILA"
            تحميل "كسول"
            onError={(e) => {
              e.currentTarget.src = SAFE_FALLBACK_IMAGE;
            }}
          />
          <div>
            <h1>
              تا<span>فيلا</span>
            </h1>
            <span className="tavila-header-slogan">
              {عربي؟ BRAND_SLOGAN_AR : BRAND_SLOGAN_EN}
            </span>
            {headerFirstNameOnly && (
              <div>
                <زر
                  نوع "زر"
                  className="tavila-owner-name-btn"
                  onClick={() => {
                    إذا كان (isAuthorizedOwner) {
                      setPendingOwnerRoleChoice('super_admin');
                      setShowOwnerRoleConfirmation(true);
                    } else {
                      setBottomPanel('account');
                    }
                  }}
                >
                  {headerFirstNameOnly}
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="tavila-header-actions">
          <span className="tavila-live-clock" aria-label="الوقت الحالي">
            <Clock size={11} style={{ color: '#ea580c' }} />
            <span>{liveClock}</span>
          </span>

          <زر
            نوع "زر"
            className="tavila-language-btn"
            onClick={() => setLanguage(isArabic ? 'en' : 'ar')}
            aria-label={isArabic ? 'Switch to English' : 'التبديل إلى العربية'}
            عنوان={عربي؟ 'Switch to English' : 'التبديل إلى العربية'}
          >
            {isArabic ? 'EN' : 'AR'}
          </button>

          <زر
            نوع "زر"
            className="tavila-icon-btn"
            onClick={() => {
              setBottomPanel('call_center_login');
              setPanelFeedback('');
            }}
            aria-label={translate(language, 'callCenterPartner')}
            title={translate(language, 'callCenterPartner')}
          >
            <Headset size={17} />
          </button>

          <زر
            نوع "زر"
            className="tavila-icon-btn"
            onClick={() => {
              إذا كان (isAuthorizedOwner && customerSub.isVerified) {
                setPendingOwnerRoleChoice('super_admin');
                setShowOwnerRoleConfirmation(true);
                إرجاع؛
              }
              إذا (
                authenticatedMemberRole &&
                authenticatedMemberRole !== 'customer'
              ) {
                setActiveRoleWorkspace(authenticatedMemberRole);
                إرجاع؛
              }
              setPanelFeedback('');
              setBottomPanel('account');
            }}
            aria-label={translate(language, 'myAccount')}
            title={translate(language, 'myAccount')}
          >
            <User size={17} />
          </button>

          <زر
            نوع "زر"
            className="tavila-icon-btn"
            onClick={() => setShowCart((open) => !open)}
            aria-label={translate(language, 'shoppingCart')}
            title={translate(language, 'shoppingCart')}
          >
            <ShoppingCart size={17} />
            {cartCount > 0 && (
              <span
                style={{
                  الموضع: 'مطلق'،
                  أعلى: -4،
                  يمين: -4،
                  الحد الأدنى للعرض: 16،
                  الارتفاع: 16،
                  الحشو: '0 4 بكسل'،
                  borderRadius: 99,
                  الخلفية: '#f97316',
                  اللون: '#fff',
                  حجم الخط: 9،
                  وزن الخط: 700،
                  العرض: 'شبكة',
                  placeItems: 'center'
                }}
              >
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </header>

      <div className="tavila-exit-subbar">
        <div
          className="tavila-zoom-controls"
          role="group"
          aria-label={isArabic ? 'تكبير وتصغير الصفحة' : 'عناصر التحكم في تكبير الصفحة'}
        >
          <زر
            نوع "زر"
            className="tavila-zoom-btn"
            onClick={handleZoomOut}
            disabled={pageZoom <= MIN_PAGE_ZOOM}
            عنوان={عربي؟ 'تصغير العرض' : 'تصغير'}
            aria-label={isArabic ? 'تصغير العرض' : 'تصغير'}
          >
            <ZoomOut size={12} />
          </button>
          <زر
            نوع "زر"
            className="tavila-zoom-label"
            onClick={handleZoomReset}
            title={
              isArabic
                ؟ 'إعادة ضبط الحجم إلى 100%'
                : 'إعادة ضبط التكبير إلى 100%'
            }
          >
            {pageZoom}%
          </button>
          <زر
            نوع "زر"
            className="tavila-zoom-btn"
            onClick={handleZoomIn}
            disabled={pageZoom >= MAX_PAGE_ZOOM}
            عنوان={عربي؟ 'تكبير العرض' : 'تكبير'}
            aria-label={isArabic ? 'تكبير العرض' : 'تكبير'}
          >
            <ZoomIn size={12} />
          </button>
        </div>

        <زر
          نوع "زر"
          className="tavila-exit-btn"
          onClick={handleExitButtonClick}
          aria-label={isArabic ? 'خروج وإغلاق الجلسة' : 'الخروج ومسح الجلسة'}
          title={
            isArabic
              ؟ 'خروج وإلغاء الاشتراك المؤقت والاشتراكية'
              : 'الخروج ومسح الجلسة'
          }
        >
          <LogOut size={11} />
          <span>{العربية؟ 'خروج' : 'خروج'</span>
        </button>
      </div>

      <div className="tavila-mini-cats-bar" aria-label="شريط جميع الفئات">
        <زر
          نوع "زر"
          className="tavila-mini-nav-arrow"
          onClick={() => scrollMiniCategories(isArabic ? 180 : -180)}
          aria-label="تصفح الفئات"
        >
          {isArabic ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </button>

        <div className="tavila-mini-cats-scroll" ref={miniCatsScrollRef}>
          {activeCategories.map((cat) => (
            <زر
              نوع "زر"
              key={cat.name}
              className={`tavila-mini-cat-btn ${
                اسم القط === 'الماركت' ؟ "أولوية السوق": ''
              }`}
              onClick={() => openCategory(cat.name)}
            >
              {getDisplayCategoryName(cat.name)}
            </button>
          ))}
        </div>

        <زر
          نوع "زر"
          className="tavila-mini-nav-arrow"
          onClick={() => scrollMiniCategories(isArabic ? -180 : 180)}
          aria-label="تصفح الفئات التالية"
        >
          {isArabic ? <ChevronLeft size={14} /> : <ChevronRight size={14} />}
        </button>
      </div>

      {showNearbyStoresSection && (
        <div className="tavila-location">
          <CustomerLocation />
        </div>
      )}

      {showOwnerRoleConfirmation && isAuthorizedOwner && (
        <section
          className="tavila-workspace-box"
          style={{ borderColor: '#14532d' }}
        >
          <h2 style={{ color: '#14532d', fontSize: 15, margin: '0 0 6px' }}>
            {isArabic
              ؟ '"شهادة الدخول معتمدة"'
              : 'تأكيد دور الوصول المصرح به'}
          </h2>
          <p style={{ fontSize: 11.5, color: '#444', margin: '0 0 8px' }}>
            {isArabic
              ؟ `مرحباً أستاذ ${SUPER_ADMIN_OWNER_FIRST_NAME}، يرجى اختيار وتأكيد الصفة التي ترغب في فتحها الآن:`
              مرحباً بك ${SUPER_ADMIN_OWNER_FIRST_NAME}، يرجى اختيار وتأكيد الدور الذي ترغب في الانضمام إليه:
          </p>

          <div className="tavila-role-row">
            <زر
              نوع "زر"
              className={`tavila-role-chip ${
                إذا كان اختيار دور المالك المعلق يساوي 'super_admin'، فسيتم تعيينه إلى 'active'، وإلا فسيتم تعيينه إلى ''.
              }`}
              onClick={() => setPendingOwnerRoleChoice('super_admin')}
            >
              {isArabic
                ؟ 'المدير العام (صلاحية كاملة)'
                : 'مدير عام (صلاحيات كاملة)'}
            </button>
            <زر
              نوع "زر"
              className={`tavila-role-chip ${
                إذا كان اختيار دور المالك المعلق يساوي 'management'، فسيتم اختيار 'active'، وإلا فسيتم اختيار ''.
              }`}
              onClick={() => setPendingOwnerRoleChoice('management')}
            >
              {عربي؟ 'الإدارة والمتابعة' : 'الإدارة'}
            </button>
            <زر
              نوع "زر"
              className={`tavila-role-chip ${
                إذا كان اختيار دور المالك المعلق يساوي 'مركز الاتصال'، فسيتم تعيينه إلى 'نشط'، وإلا فسيتم تعيينه إلى ''.
              }`}
              onClick={() => setPendingOwnerRoleChoice('call_center')}
            >
              {عربي؟ 'لوحة تحكم سنتر' : 'Call Center Dashboard'}
            </button>
            <زر
              نوع "زر"
              className={`tavila-role-chip ${
                إذا كان اختيار دور المالك المعلق يساوي 'تاجر'، فسيتم اعتباره 'نشط'، وإلا فسيتم اعتباره ''
              }`}
              onClick={() => setPendingOwnerRoleChoice('merchant')}
            >
              {عربي؟ 'التاجر' : 'التاجر'}
            </button>
            <زر
              نوع "زر"
              className={`tavila-role-chip ${
                إذا كان اختيار دور المالك المعلق يساوي 'courier'، فسيتم تعيينه إلى 'active'، وإلا فسيتم تعيينه إلى ''.
              }`}
              onClick={() => setPendingOwnerRoleChoice('courier')}
            >
              {عربي؟ 'المندوب' : 'ساعي'}
            </button>
            <زر
              نوع "زر"
              className={`tavila-role-chip ${
                إذا كان pendingOwnerRoleChoice يساوي 'delivery_company'، فسيتم تعيينه إلى 'active'، وإلا فسيتم تعيينه إلى ''.
              }`}
              onClick={() => setPendingOwnerRoleChoice('delivery_company')}
            >
              {عربي؟ 'شركة التوصيل' : 'شركة التوصيل'}
            </button>
          </div>

          <div
            style={{
              العرض: 'flex',
              الفجوة: 6،
              justifyContent: 'center',
              marginTop: 8
            }}
          >
            <زر
              نوع "زر"
              className="tavila-primary"
              onClick={handleConfirmOwnerRoleEntry}
            >
              {عربي؟ 'تأكيد الدخول' : 'تأكيد الدخول'}
            </button>
            <زر
              نوع "زر"
              className="tavila-role-chip"
              onClick={() => setShowOwnerRoleConfirmation(false)}
            >
              {عربي؟ '' إلغاء : 'إلغاء'}
            </button>
          </div>
        </section>
      )}

      {activeRoleWorkspace === 'call_center' && (
        <CallCenterDashboard
          اللغة = {اللغة}
          currentAgent={activeCallCenterAgent}
          isAdminViewer={
            isAuthorizedOwner ||
            authenticatedMemberRole === 'super_admin' ||
            authenticatedMemberRole === 'management'
          }
          orders={deliveryOrders}
          availableMerchants={[
            {
              الاسم: 'تافيلا ماركت الرئيسي',
              الهاتف: 01211112233
              اسم المتجر: 'تافيلا ماركت الرئيسي'
            },
            ...partnerRecords
              .filter((p) => p.role === 'merchant')
              .map((m) => ({
                الاسم: m.name,
                هاتف: m.phone،
                اسم المتجر: m.storeName || م.اسم
              }))
          ]}
          شركات التوصيل المتاحة = {[
            { الاسم: 'كابتن كريم حسن'، هاتف: '01111112233'، الدور: 'ساعي' },
            { الاسم: 'كابتن يوسف عادل'، هاتف: '01122223344'، الدور: 'ساعي' },
            {
              الاسم: 'شركة سريع للتوصيل',
              الهاتف: 01133334455
              الدور: 'شركة_التوصيل'
            },
            ...partnerRecords
              .filter(
                (p) => p.role === 'courier' || p.role === 'delivery_company'
              )
              .map((c) => ({
                الاسم: c.storeName || c.name,
                الهاتف: c.phone,
                الدور: c.role
              }))
          ]}
          complaints={callCenterComplaints}
          activityLogs={callCenterActivityLogs}
          onAddComplaint={(newCmp) => {
            تم إنشاء ثابت: CallCenterComplaintRecord = {
              ...newCmp,
              id: `CMP-${Date.now().toString().slice(-5)}`,
              createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
              تم التحديث في: new Date().toISOString().slice(0, 16).replace('T', ' ')
            };
            setCallCenterComplaints((prev) => [created, ...prev]);
            appendCallCenterLog({
              actorName: newCmp.handledBy,
              دور الممثل: 'مركز الاتصال',
              orderId: newCmp.orderId,
              actionType: `تسجيل التجارة (${newCmp.complaintType})`,
              actionResult: 'جديدة',
              ملاحظات: newCmp.details
            });
          }}
          onUpdateComplaintStatus={(
            complaintId: سلسلة نصية،
            الحالة: حالة شكوى مركز الاتصال،
            ملاحظات: سلسلة نصية
          ) => {
            setCallCenterComplaints((prev) =>
              prev.map((cmp) =>
                cmp.id === complaintId
                  ؟ {
                      ...cmp,
                      الحالة،
                      ملاحظات،
                      updatedAt: new Date()
                        .toISOString()
                        .slice(0, 16)
                        .replace('T', ' ')
                    }
                  : cmp
              )
            );
            appendCallCenterLog({
              اسم الممثل:
                activeCallCenterAgent?.name || SUPER_ADMIN_OWNER_FIRST_NAME,
              دور الممثل: وكيل مركز الاتصال النشط
                ؟ 'call_center'
                : 'management_admin',
              معرف الطلب: معرف الشكوى،
              actionType: 'تحديث حالة المعاملات',
              actionResult: status,
              ملاحظات
            });
          }}
          onAssignOrderToMerchant={({
            معرف الطلب،
            اسم التاجر،
            merchantPhone,
            قناة،
            النتيجة،
            ملاحظات
          }) => {
            setDeliveryOrders((prev) =>
              prev.map((ord) =>
                ord.id === orderId
                  ؟ {
                      ...ord,
                      اسم التاجر،
                      merchantPhone,
                      المرحلة: 'approved_with_merchant'
                    }
                  : ord
              )
            );
            appendCallCenterLog({
              اسم الممثل:
                activeCallCenterAgent?.name || SUPER_ADMIN_OWNER_FIRST_NAME,
              دور الممثل: وكيل مركز الاتصال النشط
                ؟ 'call_center'
                : 'management_admin',
              معرف الطلب،
              actionType: `إسناد الطلب للتاجر (${merchantName})`,
              نتيجة الإجراء: `${channel} - ${result}`,
              ملاحظات
            });
          }}
          onAssignOrderToCourier={({
            معرف الطلب،
            اسم شركة الشحن،
            هاتف ساعي البريد،
            قناة،
            النتيجة،
            ملاحظات
          }) => {
            setDeliveryOrders((prev) =>
              prev.map((ord) =>
                ord.id === orderId
                  ؟ {
                      ...ord,
                      اسم شركة الشحن،
                      هاتف ساعي البريد،
                      المرحلة: 'heading_to_merchant'
                    }
                  : ord
              )
            );
            appendCallCenterLog({
              اسم الممثل:
                activeCallCenterAgent?.name || SUPER_ADMIN_OWNER_FIRST_NAME,
              دور الممثل: وكيل مركز الاتصال النشط
                ؟ 'call_center'
                : 'management_admin',
              معرف الطلب،
              actionType: `إسناد والتنسيق مع المندوب (${courierName})`,
              نتيجة الإجراء: `${channel} - ${result}`,
              ملاحظات
            });
          }}
          onUpdateCustomerOrderPhone={(orderId, newPhone) => {
            setDeliveryOrders((prev) =>
              prev.map((ord) =>
                إذا كان ord.id يساوي orderId، فسيتم تعيين { ...ord, customerPhone: newPhone } : ord
              )
            );
          }}
          onRecordActivity={appendCallCenterLog}
          onLogout={handleLogoutRole}
          onClose={() => setActiveRoleWorkspace(null)}
        />
      )}

      {activeRoleWorkspace === 'super_admin' && (
        <section className="tavila-workspace-box">
          <div className="tavila-section-head">
            <div>
              <h2>
                {isArabic
                  ؟ `صفحة المدير العام (${SUPER_ADMIN_FULL_NAME})`
                  : `المدير العام (${SUPER_ADMIN_FULL_NAME})`}
              </h2>
              <p>
                {isArabic
                  ؟ 'التحكم الشامل في الكتالوج والأقسام والعروض والتقارير وأشار إلى سنتر'
                  : 'تحكم كامل في واجهة المتجر، والفئات، والحملات، ومركز الاتصال، والمحاسبة'}
              </p>
            </div>
            <div style={{ display: 'flex', gap: 5 }}>
              <زر
                نوع "زر"
                className="tavila-view-all"
                onClick={handleLogoutRole}
              >
                {عربي؟ 'تسجيل الخروج' : 'تسجيل الخروج'}
              </button>
              <زر
                نوع "زر"
                className="tavila-view-all"
                onClick={() => setActiveRoleWorkspace(null)}
              >
                {translate(language, 'close')} <X size={13} />
              </button>
            </div>
          </div>

          {!isAuthorizedOwner ? (
            <p style={{ color: '#b91c1c', fontWeight: 700, fontSize: 12 }}>
              {isArabic
                ؟ 'تم رفض الوصول: هذه الصفحة مخصصة لصاحب البريد الإلكتروني والتليفون والاسم المحدد فقط.'
                : 'تم رفض الوصول: الوصول مقتصر على المالك المصرح له فقط.'}
            </p>
          ) : !تم فتح حساب المدير الفائق ؟ (
            <form
              onSubmit={handleUnlockSuperAdmin}
              style={{ display: 'grid', gap: 6, marginTop: 6 }}
            >
              <input
                type="password"
                مطلوب
                className="tavila-input"
                القيمة = {adminPinInput}
                onChange={(e) => setAdminPinInput(e.target.value)}
                placeholder={
                  isArabic
                    ؟ 'الرقم السري الخاص بالمدير العام'
                    : 'رقم التعريف الشخصي للمشرف الرئيسي'
                }
              />
              <input
                type="text"
                مطلوب
                className="tavila-input"
                القيمة = {adminGoogleCodeInput}
                onChange={(e) => setAdminGoogleCodeInput(e.target.value)}
                placeholder={
                  isArabic
                    ؟ 'كود جوجل الشامل (G-774920)'
                    : 'رمز التحقق من جوجل (G-774920)'
                }
              />
              <button type="submit" className="tavila-primary">
                {isArabic
                  ؟ 'فتح صفحة المدير العام'
                  : 'فتح مدير عام'}
              </button>
            </form>
          ) : (
            <>
              <div className="tavila-role-row">
                <زر
                  نوع "زر"
                  className={`tavila-role-chip ${
                    إذا كانت علامة تبويب المسؤول الرئيسي تساوي 'storefront_studio'، فسيتم تفعيلها، وإلا فسيتم تعطيلها.
                  }`}
                  onClick={() => setSuperAdminTab('storefront_studio')}
                >
                  {isArabic
                    ؟ "الإدارة الرئيسية"
                    : إدارة الصفحة الرئيسية}
                </button>
                <زر
                  نوع "زر"
                  className={`tavila-role-chip ${
                    إذا كانت علامة تبويب المسؤول الرئيسي تساوي 'call_center_admin'، فسيتم تعيينها إلى 'active'، وإلا فسيتم تعيينها إلى ''.
                  }`}
                  onClick={() => setSuperAdminTab('call_center_admin')}
                >
                  {isArabic
                    ؟ `الكول سنتر (${callCenterPartners.length})`
                    : `مركز الاتصال (${callCenterPartners.length})`}
                </button>
                <زر
                  نوع "زر"
                  className={`tavila-role-chip ${
                    إذا كانت علامة تبويب المسؤول الرئيسي تساوي 'products_manager'، فسيتم تعيينها إلى 'active'، وإلا فسيتم تعيينها إلى ''.
                  }`}
                  onClick={() => setSuperAdminTab('products_manager')}
                >
                  {عربي؟ 'إضافة/تعديل المنتج' : 'إضافة/تعديل المنتج'}
                </button>
                <زر
                  نوع "زر"
                  className={`tavila-role-chip ${
                    إذا كانت علامة تبويب المشرف الرئيسي تساوي 'المشتركون'، فسيتم عرض 'نشط'، وإلا فسيتم عرض ''.
                  }`}
                  onClick={() => setSuperAdminTab('subscribers')}
                >
                  {عربي؟ 'المشتركين' : 'المشتركون'} (
                  {partnerRecords.length + (customerSub.name ? 1 : 0)})
                </button>
                <زر
                  نوع "زر"
                  className={`tavila-role-chip ${
                    إذا كانت علامة تبويب المشرف الرئيسي تساوي 'orders'، فسيتم عرض 'active'، وإلا فسيتم عرض ''.
                  }`}
                  onClick={() => setSuperAdminTab('orders')}
                >
                  {عربي؟ 'الطلبات' : 'الطلبات'} ({deliveryOrders.length})
                </button>
                <زر
                  نوع "زر"
                  className={`tavila-role-chip ${
                    إذا كانت علامة تبويب المسؤول الرئيسي هي "تم تسليمها"؟ "نشطة" : ''
                  }`}
                  onClick={() => setSuperAdminTab('delivered')}
                >
                  {عربي؟ 'تم تسليم' : 'تم التسليم'} (
                  {deliveredOrders.length})
                </button>
                <زر
                  نوع "زر"
                  className={`tavila-role-chip ${
                    إذا كانت علامة تبويب المسؤول الرئيسي مُعادة، فسيتم اعتبارها نشطة، وإلا فسيتم اعتبارها فارغة.
                  }`}
                  onClick={() => setSuperAdminTab('returned')}
                >
                  {isArabic ? 'المرتجع' : 'Returned'} ({returnedOrders.length})
                </button>
                <زر
                  نوع "زر"
                  className={`tavila-role-chip ${
                    إذا كانت علامة تبويب المسؤول الرئيسي تساوي 'accounts'، فسيتم عرض 'active'، وإلا فسيتم عرض ''.
                  }`}
                  onClick={() => setSuperAdminTab('accounts')}
                >
                  {عربي؟ 'الحسابات والأمان' : 'الحسابات والأمان'}
                </button>
                <زر
                  نوع "زر"
                  className={`tavila-role-chip ${
                    إذا كانت علامة تبويب المسؤول الرئيسي تساوي 'ledger'، فسيتم عرض 'active'، وإلا فسيتم عرض ''.
                  }`}
                  onClick={() => setSuperAdminTab('ledger')}
                >
                  {عربي؟ 'كشف الحساب' : 'دفتر الأستاذ'}
                </button>
                <زر
                  نوع "زر"
                  className={`tavila-role-chip ${
                    إذا كانت قيمة superAdminTab تساوي 'pnl'، فسيتم تعيينها إلى 'active'، وإلا فسيتم تعيينها إلى ''.
                  }`}
                  onClick={() => setSuperAdminTab('pnl')}
                >
                  {عربي؟ 'الأرباح والخسائر' : 'P&L'}
                </button>
              </div>

              {superAdminTab === 'call_center_admin' &&
                renderCallCenterManagementPanel()}

              {superAdminTab === 'storefront_studio' && (
                <div style={{ display: 'grid', gap: 10, marginTop: 8 }}>
                  <div
                    className="tavila-order-card"
                    style={{ background: '#f0fdf4', borderColor: '#86efac' }}
                  >
                    <strong style={{ color: '#14532d', fontSize: 12.5 }}>
                      <MessageCircle
                        الحجم = {13}
                        style={{ verticalAlign: 'middle', color: '#16a34a' }}
                      />{' '}
                      {translate(language, 'contactSettingsTitle')}
                    </strong>
                    <form
                      onSubmit={handleSaveHomepageContactSettings}
                      style={{ display: 'grid', gap: 6, marginTop: 6 }}
                    >
                      <div
                        style={{
                          العرض: 'شبكة',
                          gridTemplateColumns: '1fr 1fr',
                          الفجوة: 6
                        }}
                      >
                        <div>
                          <label>
                            style={{
                              حجم الخط: 10.5،
                              وزن الخط: 800
                              اللون: '#14532d'
                            }}
                          >
                            {translate(language, 'customerServicePhoneLabel')}
                          </label>
                          <input
                            type="tel"
                            className="tavila-input"
                            القيمة = {csPhoneDraft}
                            onChange={(e) => setCsPhoneDraft(e.target.value)}
                            placeholder="01000000000 / +201000000000"
                          />
                        </div>
                        <div>
                          <label>
                            style={{
                              حجم الخط: 10.5،
                              وزن الخط: 800
                              اللون: '#14532d'
                            }}
                          >
                            {translate(language, 'whatsappNumberLabel')}
                          </label>
                          <input
                            type="tel"
                            className="tavila-input"
                            القيمة = {waNumberDraft}
                            onChange={(e) => setWaNumberDraft(e.target.value)}
                            placeholder="+201000000000"
                          />
                        </div>
                      </div>

                      <div>
                        <label>
                          style={{
                            حجم الخط: 10.5،
                            وزن الخط: 800
                            اللون: '#14532d'
                          }}
                        >
                          {translate(language, 'whatsappMessageLabel')}
                        </label>
                        <input
                          type="text"
                          className="tavila-input"
                          القيمة = {waGreetingDraft}
                          onChange={(e) => setWaGreetingDraft(e.target.value)}
                          placeholder={translate(
                            اللغة،
                            'whatsappDefaultGreeting'
                          )}
                        />
                      </div>

                      <div className="tavila-role-row">
                        <زر
                          نوع "زر"
                          className={`tavila-role-chip ${
                            عرض قسم المتاجر القريبة؟ 'نشط' : ''
                          }`}
                          onClick={() => setShowNearbyStoresSection((v) => !v)}
                        >
                          {translate(language, 'nearbyStoresLabel')}:{' '}
                          {إظهار قسم المتاجر القريبة؟ 'مفعّل' : 'مخفي'}
                        </button>
                      </div>

                      <button type="submit" className="tavila-primary">
                        {translate(language, 'saveContactSettings')}
                      </button>
                    </form>
                  </div>

                  <div
                    className="tavila-order-card"
                    style={{ background: '#fff' }}
                  >
                    <strong style={{ color: '#14532d', fontSize: 12.5 }}>
                      <طبقات
                        الحجم = {13}
                        style={{ verticalAlign: 'middle', color: '#ea580c' }}
                      />{' '}
                      {isArabic
                        ؟ '1) إدارة قيم الواجهة الرئيسية وشكل الأزياء (القيمة 1 إلى القيمة 6)'
                        1) قيم عرض واجهة المتجر وترتيب الأقسام
                    </strong>
                    <div style={{ display: 'grid', gap: 5, marginTop: 6 }}>
                      {showcaseValues.map((sv, idx) => (
                        <div
                          key={sv.id}
                          style={{
                            العرض: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            الفجوة: 6،
                            الحشو: '5 بكسل 8 بكسل'،
                            borderRadius: 8,
                            border: '1px solid #fed7aa',
                            الخلفية: sv.visible ؟ '#fffaf5' : '#f3f4f6'
                          }}
                        >
                          <div>
                            <strong style={{ color: '#ea580c' }}>
                              {isArabic
                                ؟ `الرقم ${idx + 1}: `
                                : `القيمة ${idx + 1}: `}
                            </strong>
                            <span>{العربية؟ sv.labelAr : sv.labelEn</span>
                          </div>
                          <div style={{ display: 'flex', gap: 4 }}>
                            <زر
                              نوع "زر"
                              className="tavila-role-chip"
                              onClick={() => moveShowcaseValue(idx, -1)}
                              disabled={idx === 0}
                            >
                              ↑
                            </button>
                            <زر
                              نوع "زر"
                              className="tavila-role-chip"
                              onClick={() => moveShowcaseValue(idx, 1)}
                              disabled={idx === showcaseValues.length - 1}
                            >
                              ↓
                            </button>
                            <زر
                              نوع "زر"
                              className={`tavila-role-chip ${
                                sv.visible ? 'active' : ''
                              }`}
                              onClick={() =>
                                toggleShowcaseValueVisibility(sv.id)
                              }
                            >
                              {sv.visible
                                ؟ isArabic
                                  ؟ 'صار'
                                  : 'مرئي'
                                : isArabic
                                  ؟ 'معجزة'
                                  : 'مخفي'}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div
                    className="tavila-order-card"
                    style={{ background: '#fff' }}
                  >
                    <strong style={{ color: '#14532d', fontSize: 12.5 }}>
                      <مكبر صوت
                        الحجم = {13}
                        style={{ verticalAlign: 'middle', color: '#ea580c' }}
                      />{' '}
                      {isArabic
                        ؟ '2) إعلانات المتجر والبوسترات والعروض الخاصة والأوكازيون'
                        2) الإعلانات والملصقات والعروض الخاصة واستوديو أوكازيون
                    </strong>

                    <form
                      onSubmit={handleAddCampaign}
                      style={{ display: 'grid', gap: 6, marginTop: 6 }}
                    >
                      <div
                        style={{
                          العرض: 'شبكة',
                          gridTemplateColumns: '1fr 1fr',
                          الفجوة: 6
                        }}
                      >
                        <select>
                          className="tavila-input"
                          القيمة = {cmpType}
                          onChange={(e) =>
                            setCmpType(e.target.value as StorefrontCampaignType)
                          }
                        >
                          <option value="ad">
                            {عربي؟ 'إعلان (إعلان)' : 'إعلان'}
                          </option>
                          <option value="poster">
                            {عربي؟ 'بوستر (ملصق)' : 'ملصق'}
                          </option>
                          <option value="special_offer">
                            {isArabic
                              ؟ 'عرض خاص (عرض خاص)'
                              : 'عرض خاص'}
                          </option>
                          <option value="okazion">
                            {عربي؟ 'أوكازيون (أوكازيون)' : 'تخفيضات أوكازيون'}
                          </option>
                        </select>

                        <select>
                          className="tavila-input"
                          القيمة = {cmpTargetCategory}
                          onChange={(e) => setCmpTargetCategory(e.target.value)}
                        >
                          {activeCategories.map((cat) => (
                            <option key={cat.name} value={cat.name}>
                              {getDisplayCategoryName(cat.name)}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div
                        style={{
                          العرض: 'شبكة',
                          gridTemplateColumns: '1fr 1fr',
                          الفجوة: 6
                        }}
                      >
                        <input
                          type="text"
                          مطلوب
                          className="tavila-input"
                          القيمة = {cmpTitle}
                          onChange={(e) => setCmpTitle(e.target.value)}
                          placeholder={
                            isArabic
                              ؟ 'عنوان الإعلان أو العرض أو الأوكازيون'
                              : 'عنوان الحملة'
                          }
                        />
                        <input
                          type="text"
                          className="tavila-input"
                          القيمة = {cmpDiscountLabel}
                          onChange={(e) => setCmpDiscountLabel(e.target.value)}
                          placeholder={
                            isArabic
                              ؟ 'نسبة الخصم (مثال: خصم 25%)'
                              : 'علامة الخصم (مثلاً خصم 25%)'
                          }
                        />
                      </div>

                      <div
                        style={{
                          العرض: 'شبكة',
                          gridTemplateColumns: '1fr 1fr',
                          الفجوة: 6
                        }}
                      >
                        <input
                          type="text"
                          className="tavila-input"
                          القيمة = {cmpSubtitle}
                          onChange={(e) => setCmpSubtitle(e.target.value)}
                          placeholder={
                            isArabic
                              ؟ 'وصف مختصر للبوستر أو العرض'
                              : 'وصف مختصر'
                          }
                        />
                        <input
                          type="text"
                          className="tavila-input"
                          القيمة = {cmpBadgeText}
                          onChange={(e) => setCmpBadgeText(e.target.value)}
                          placeholder={
                            isArabic
                              ؟ 'نص الشارة (مثال: عرض خاص / أوكازيون)'
                              : نص الشارة
                          }
                        />
                      </div>

                      <MobileCameraUploader
                        اللغة = {اللغة}
                        label={
                          isArabic
                            ؟ "رفع أو تصوير بوستر / إعلان"
                            : 'تحميل أو التقاط صورة بانر'
                        }
                        folder="campaigns"
                        القيمة = {cmpImageUrl}
                        onChange={setCmpImageUrl}
                      />

                      <button type="submit" className="tavila-primary">
                        {isArabic
                          ؟ 'نشر الإعلان / العرض على الواجهة'
                          : 'نشر الحملة على واجهة المتجر'}
                      </button>
                    </form>

                    {campaigns.map((cmp, idx) => (
                      <div className="tavila-order-card" key={cmp.id}>
                        <div
                          style={{
                            العرض: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            الفجوة: 6،
                            flexWrap: 'wrap'
                          }}
                        >
                          <div>
                            <span className="tavila-campaign-badge">
                              {cmp.badgeText}
                            </span>{' '}
                            <strong>{cmp.title}</strong>
                            {cmp.discountLabel ? ` (${cmp.discountLabel})` : ''}
                          </div>
                          <div style={{ display: 'flex', gap: 4 }}>
                            <زر
                              نوع "زر"
                              className="tavila-role-chip"
                              onClick={() => moveCampaignOrder(idx, -1)}
                              disabled={idx === 0}
                            >
                              ↑
                            </button>
                            <زر
                              نوع "زر"
                              className="tavila-role-chip"
                              onClick={() => moveCampaignOrder(idx, 1)}
                              disabled={idx === campaigns.length - 1}
                            >
                              ↓
                            </button>
                            <زر
                              نوع "زر"
                              className={`tavila-role-chip ${
                                cmp.active ? 'active' : ''
                              }`}
                              onClick={() =>
                                setCampaigns((prev) =>
                                  prev.map((item) =>
                                    item.id === cmp.id
                                      ؟ { ...العنصر، نشط: !العنصر.نشط }
                                      : عنصر
                                  )
                                )
                              }
                            >
                              {cmp.active
                                ؟ isArabic
                                  ؟ 'متوفر'
                                  : 'نشط'
                                : isArabic
                                  ؟ 'مصور'
                                  : 'متوقف مؤقتًا'}
                            </button>
                            <زر
                              نوع "زر"
                              className="tavila-role-chip"
                              onClick={() =>
                                setCampaigns((prev) =>
                                  prev.filter((item) => item.id !== cmp.id)
                                )
                              }
                            >
                              {عربي؟ "حذف" : "حذف"}
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div
                    className="tavila-order-card"
                    style={{ background: '#fff' }}
                  >
                    <strong style={{ color: '#14532d', fontSize: 12.5 }}>
                      <TrendingUp
                        الحجم = {13}
                        style={{ verticalAlign: 'middle', color: '#ea580c' }}
                      />{' '}
                      {isArabic
                        ؟ '3) إدارة الأقسام والأقسام التوجه و العرض والأعلى للسوقً'
                        3) الفئات والفئات الفرعية وترتيب الأكثر مبيعًا
                    </strong>

                    <div className="tavila-role-row" style={{ marginTop: 6 }}>
                      <زر
                        نوع "زر"
                        className={`tavila-role-chip ${
                          إذا كان وضع عرض التخطيط يساوي 'priority'، فسيتم تفعيله، وإلا فسيتم تركه فارغًا.
                        }`}
                        onClick={() => setDisplayLayoutMode('priority')}
                      >
                        {isArabic
                          ؟ 'النظام المخصص والإدارة'
                          : 'طلب أولوية مخصص'}
                      </button>
                      <زر
                        نوع "زر"
                        className={`tavila-role-chip ${
                          displayLayoutMode === 'best_selling' ? 'active' : ''
                        }`}
                        onClick={() => setDisplayLayoutMode('best_selling')}
                      >
                        {isArabic
                          ؟ 'الأعلى عرضاً في السوق'
                          : 'الأكثر مبيعًا في السوق'}
                      </button>
                      <زر
                        نوع "زر"
                        className={`tavila-role-chip ${
                          إذا كان وضع عرض التخطيط يساوي 'alphabetical'، فسيتم عرضه كـ 'active'، وإلا فسيتم عرضه كـ ''.
                        }`}
                        onClick={() => setDisplayLayoutMode('alphabetical')}
                      >
                        {عربي؟ 'أبجدي' : 'أبجدي'}
                      </button>
                    </div>

                    <form
                      onSubmit={handleCreateCategoryByGM}
                      style={{ display: 'grid', gap: 6, marginTop: 6 }}
                    >
                      <div
                        style={{
                          العرض: 'شبكة',
                          gridTemplateColumns: '1fr 110px',
                          الفجوة: 6
                        }}
                      >
                        <input
                          type="text"
                          مطلوب
                          className="tavila-input"
                          القيمة = {gmNewCatName}
                          onChange={(e) => setGmNewCatName(e.target.value)}
                          placeholder={
                            isArabic
                              ؟ "اسم القسم الرئيسي الجديد"
                              : 'اسم الفئة الرئيسية الجديد'
                          }
                        />
                        <input
                          نوع="رقم"
                          className="tavila-input"
                          القيمة = {gmNewCatSalesScore}
                          onChange={(e) =>
                            setGmNewCatSalesScore(e.target.value)
                          }
                          placeholder={
                            عربي ؟ ' مؤشر المبيعات' : 'نقاط المبيعات'
                          }
                        />
                      </div>
                      <MobileCameraUploader
                        اللغة = {اللغة}
                        label={
                          عربي ؟ 'صورة القسم الجديد' : 'صورة فئة جديدة'
                        }
                        folder="categories"
                        القيمة = {gmNewCatImage}
                        onChange={setGmNewCatImage}
                      />
                      <button type="submit" className="tavila-primary">
                        {isArabic
                          ؟ 'إنشاء القسم الرئيسي'
                          : 'إنشاء فئة رئيسية'}
                      </button>
                    </form>

                    <form
                      onSubmit={handleAddSubcategoryByGM}
                      style={{ display: 'grid', gap: 6, marginTop: 8 }}
                    >
                      <div
                        style={{
                          العرض: 'شبكة',
                          gridTemplateColumns: '1fr 1fr',
                          الفجوة: 6
                        }}
                      >
                        <select>
                          className="tavila-input"
                          القيمة = {gmSubParentCat}
                          onChange={(e) => setGmSubParentCat(e.target.value)}
                        >
                          {activeCategories.map((cat) => (
                            <option key={cat.name} value={cat.name}>
                              {getDisplayCategoryName(cat.name)}
                            </option>
                          ))}
                        </select>
                        <input
                          type="text"
                          مطلوب
                          className="tavila-input"
                          القيمة = {gmNewSubName}
                          onChange={(e) => setGmNewSubName(e.target.value)}
                          placeholder={
                            isArabic
                              ؟ "اسم القسم العميق الجديد"
                              : 'اسم الفئة الفرعية الجديدة'
                          }
                        />
                      </div>
                      <button type="submit" className="tavila-role-chip active">
                        {عربي؟ 'إضافة قسم فرعي' : 'أضف فئة فرعية'}
                      </button>
                    </form>

                    <form
                      onSubmit={handleRenameCategoryByGM}
                      style={{ display: 'grid', gap: 6, marginTop: 8 }}
                    >
                      <div
                        style={{
                          العرض: 'شبكة',
                          gridTemplateColumns: '1fr 1fr',
                          الفجوة: 6
                        }}
                      >
                        <select>
                          className="tavila-input"
                          القيمة = {gmRenameTargetCat}
                          onChange={(e) => setGmRenameTargetCat(e.target.value)}
                        >
                          {activeCategories.map((cat) => (
                            <option key={cat.name} value={cat.name}>
                              {getDisplayCategoryName(cat.name)}
                            </option>
                          ))}
                        </select>
                        <input
                          type="text"
                          مطلوب
                          className="tavila-input"
                          القيمة = {gmRenameNewLabel}
                          onChange={(e) => setGmRenameNewLabel(e.target.value)}
                          placeholder={
                            isArabic
                              ؟ 'الاسم المعدل للقسم'
                              : 'عنوان الفئة المعاد تسميتها'
                          }
                        />
                      </div>
                      <button type="submit" className="tavila-role-chip">
                        {عربي؟ 'تعديل اسم القسم' : 'إعادة تسمية الفئة'}
                      </button>
                    </form>

                    <div style={{ marginTop: 8, display: 'grid', gap: 4 }}>
                      {activeCategories.map((cat, idx) => (
                        <div
                          key={cat.name}
                          style={{
                            العرض: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            الفجوة: 6،
                            الحشو: '4 بكسل 7 بكسل'،
                            borderRadius: 7,
                            border: '1px solid #fed7aa',
                            الخلفية: '#fffaf5'
                          }}
                        >
                          <span>
                            <strong>#{idx + 1}</strong>{' '}
                            {getDisplayCategoryName(cat.name)} (
                            {cat.subcategories.length}{' '}
                            {عربي؟ 'فرعي' : 'sub'})
                          </span>
                          <div style={{ display: 'flex', gap: 4 }}>
                            <زر
                              نوع "زر"
                              className="tavila-role-chip"
                              onClick={() => moveCategoryInOrder(cat.name, -1)}
                              disabled={idx === 0}
                            >
                              ↑
                            </button>
                            <زر
                              نوع "زر"
                              className="tavila-role-chip"
                              onClick={() => moveCategoryInOrder(cat.name, 1)}
                              disabled={idx === activeCategories.length - 1}
                            >
                              ↓
                            </button>
                            {cat.name !== 'الماركت' && (
                              <زر
                                نوع "زر"
                                className="tavila-role-chip"
                                onClick={() =>
                                  setRemovedCategories((prev) =>
                                    prev.includes(cat.name)
                                      ؟ السابق
                                      : [...السابق، اسم القطة]
                                  )
                                }
                              >
                                {عربي؟ 'إخفاء' : 'إخفاء'}
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {superAdminTab === 'products_manager' &&
                renderProductAddEditSection(
                  isArabic
                    ؟ 'إضافة وتعديل المنتجات والصور والأسعار والوزن والمخزون بواسطة المدير العام'
                    : 'إضافة وتعديل المنتجات بواسطة المدير العام'
                )}

              {superAdminTab === 'subscribers' && (
                <div>
                  {customerSub.name && (
                    <div className="tavila-order-card">
                      <strong>{العربية؟ 'عميل:' : 'العميل:'}</strong>{' '}
                      {customerSub.name} | {customerSub.phone} |{' '}
                      {customerSub.email} | {customerSub.address}
                    </div>
                  )}
                  {partnerRecords.map((p) => (
                    <div className="tavila-order-card" key={p.id}>
                      <strong>{p.role}:</strong> {p.name} ({p.storeName || '-'})
                      | {p.phone} | {p.address}
                    </div>
                  ))}
                </div>
              )}

              {superAdminTab === 'orders' &&
                deliveryOrders.map((ord) => {
                  const adj = orderFinancialAdj[ord.id] || {
                    الخصم: 0,
                    مكافأة: 0,
                    تم توطينه في تافيلا: ord.settledToManagement
                  };
                  const netAfterAdj =
                    مبلغ الطلب - رسوم توصيل الطلب - الخصم المعدل + المكافأة المعدلة؛

                  إرجاع (
                    <div
                      key={ord.id}
                      className={`tavila-order-card ${
                        highlightOrderIds[ord.id] ? 'highlighted' : ''
                      }`}
                    >
                      <strong>
                        {ord.id} — {ord.customerName}
                      </strong>{' '}
                      ({ord.dateTime})
                      <div>
                        {ord.merchantName} → {ord.courierName} (
                        {ord.deliveryCompanyName})
                      </div>
                      <div>
                        {عربي؟ 'المبلغ:' : 'المبلغ:'}{' '}
                        <strong>{ord.amount}</strong> |{' '}
                        {عربي؟ 'الشحن:' : 'الرسوم:'}{' '}
                        <strong>{ord.deliveryFee}</strong> |{' '}
                        {isArabic
                          ؟ 'الصافي بعد الخصم والمكافأة:'
                          : 'Net:'}{' '}
                        <strong>{netAfterAdj}</strong>
                      </div>
                      <div
                        style={{
                          العرض: 'flex',
                          الفجوة: 5،
                          marginTop: 5,
                          flexWrap: 'wrap'
                        }}
                      >
                        <input
                          نوع="رقم"
                          className="tavila-input"
                          style={{ maxWidth: 110 }}
                          القيمة = {adj.discount}
                          onChange={(e) =>
                            setOrderFinancialAdj((prev) => ({
                              ...السابق،
                              [ord.id]: {
                                ...صفة،
                                الخصم: Number(e.target.value) || 0
                              }
                            }))
                          }
                          placeholder={isArabic ? ' خصم' : 'Discount'}
                        />
                        <input
                          نوع="رقم"
                          className="tavila-input"
                          style={{ maxWidth: 110 }}
                          القيمة = {adj.bonus}
                          onChange={(e) =>
                            setOrderFinancialAdj((prev) => ({
                              ...السابق،
                              [ord.id]: {
                                ...صفة،
                                مكافأة: Number(e.target.value) || 0
                              }
                            }))
                          }
                          العنصر النائب = {هل العربية؟ 'مكافأة' : 'مكافأة'}
                        />
                        <زر
                          نوع "زر"
                          className="tavila-role-chip"
                          onClick={() => toggleHighlightOrder(ord.id)}
                        >
                          {عربي؟ 'تظليل' : 'تمييز'}
                        </button>
                        <زر
                          نوع "زر"
                          className={`tavila-role-chip ${
                            adj.settledToTavila ? 'active' : ''
                          }`}
                          onClick={() =>
                            setOrderFinancialAdj((prev) => ({
                              ...السابق،
                              [ord.id]: {
                                ...صفة،
                                stableToTavila: !adj.settledToTavila
                              }
                            }))
                          }
                        >
                          {adj.settledToTavila
                            ؟ isArabic
                              ؟ 'تم توريد القهوة لـ TAVILA'
                              استقرت في تافيلا.
                            : isArabic
                              ؟ '‏تأكيد توريد كافٍ لـ TAVILA'
                              : 'تأكيد التسوية'}
                        </button>
                      </div>
                    </div>
                  );
                })}

              {superAdminTab === 'delivered' &&
                deliveredOrders.map((ord) => (
                  <div className="tavila-order-card" key={ord.id}>
                    <strong>{ord.id}</strong> — {ord.customerName} |{' '}
                    {ord.amount} | {ord.dateTime}
                  </div>
                ))}

              {superAdminTab === 'returned' &&
                returnedOrders.map((ord) => (
                  <div className="tavila-order-card" key={ord.id}>
                    <strong>{ord.id}</strong> — {ord.customerName} |{' '}
                    {ord.itemSummary} | {ord.dateTime}
                  </div>
                ))}

              {superAdminTab === 'accounts' && (
                <div className="tavila-order-card">
                  <strong>
                    {isArabic
                      ؟ 'البيانات المالية السرية (خاصة بالمدير العام فقط)'
                      : 'قنوات مالية سرية (للمدير العام فقط)'}
                  </strong>

                  <div style={{ marginTop: 6 }}>
                    <زر
                      نوع "زر"
                      className="tavila-role-chip"
                      onClick={() => setShowHiddenChannelsForGM((v) => !v)}
                    >
                      {showHiddenChannelsForGM}
                        ؟ isArabic
                          ؟ 'إخفاء الأرقام السرية'
                          : 'إخفاء الأرقام'
                        : isArabic
                          ؟ ' حذف الأرقام السرية للمدير العام'
                          : 'عرض الأرقام للمدير العام'}
                    </button>
                  </div>

                  {showHiddenChannelsForGM && (
                    <div
                      style={{
                        marginTop: 6,
                        اللون: '#14532d',
                        وزن الخط: 700
                      }}
                    >
                      إنستاباي: {hiddenInstaPayNumber} | المحفظة الإلكترونية:{' '}
                      {hiddenWalletNumber}
                    </div>
                  )}

                  <div style={{ display: 'grid', gap: 5, marginTop: 8 }}>
                    <input
                      type="text"
                      className="tavila-input"
                      القيمة = {newInstaPayDraft}
                      onChange={(e) => setNewInstaPayDraft(e.target.value)}
                      placeholder="تعديل رقم إنستا باي السري"
                    />
                    <input
                      type="text"
                      className="tavila-input"
                      القيمة = {newWalletDraft}
                      onChange={(e) => setNewWalletDraft(e.target.value)}
                      placeholder="تعديل رقم الهاتف السري الإلكتروني"
                    />
                    <زر
                      نوع "زر"
                      className="tavila-role-chip"
                      onClick={() => {
                        setHiddenInstaPayNumber(
                          sanitizeInput(newInstaPayDraft.trim())
                        );
                        setHiddenWalletNumber(
                          sanitizeInput(newWalletDraft.trim())
                        );
                        recordAuditEntry(
                          'تحديث الأرقام الرقمية السرية بواسطة المدير العام'
                        );
                      }}
                    >
                      {عربي؟ 'حفظ الأرقام السرية' : 'حفظ الأرقام المخفية'}
                    </button>
                  </div>

                  <div style={{ display: 'grid', gap: 5, marginTop: 10 }}>
                    <input
                      type="password"
                      className="tavila-input"
                      القيمة = {newAdminPinDraft}
                      onChange={(e) => setNewAdminPinDraft(e.target.value)}
                      placeholder={
                        isArabic
                          ؟ 'الرقم السري الجديد للمدير العام'
                          رقم التعريف الشخصي الجديد لجنرال موتورز
                      }
                    />
                    <label style={{ fontSize: 11 }}>
                      <input
                        نوع="مربع اختيار"
                        checked={gmailApprovalChecked}
                        onChange={(e) =>
                          setGmailApprovalChecked(e.target.checked)
                        }
                      />{' '}
                      {isArabic
                        ؟ 'موافقة رسالة جيميل الموثقة لتغيير الرقم السري'
                        : 'تم التحقق من تأكيد Gmail لتغيير رمز PIN'}
                    </label>
                    <زر
                      نوع "زر"
                      className="tavila-role-chip"
                      onClick={() => {
                        إذا لم يتم التحقق من موافقة Gmail أو لم يتم حذف المسودة الجديدة للمسؤول، {
                          إرجاع؛
                        }
                        setActiveAdminPin(newAdminPinDraft.trim());
                        setNewAdminPinDraft('');
                        setGmailApprovalChecked(false);
                        recordAuditEntry(
                          'تم تغيير الرقم السري للمدير العام بعد الموافقة على Gmail'
                        );
                      }}
                    >
                      {عربي؟ 'تغيير الرقم السري' : 'تغيير الرقم السري لجنرال موتورز'}
                    </button>
                  </div>

                  <div style={{ display: 'grid', gap: 5, marginTop: 10 }}>
                    <strong>
                      {isArabic
                        ؟ 'كود اشتراك مجاني:'
                        : 'رمز التفعيل المجاني:'}
                    </strong>
                    <div className="tavila-code-banner">
                      <span>{freeActivationCode}</span>
                      <زر
                        نوع "زر"
                        className="tavila-role-chip"
                        onClick={() =>
                          setFreeActivationCode(generateActivationCode())
                        }
                      >
                        {عربي؟ 'توليد كود جديد' : 'كود جديد'}
                      </button>
                    </div>
                    <div className="tavila-role-row">
                      {(['phone', 'whatsapp', 'gmail'] as const).map((ch) => (
                        <زر
                          key={ch}
                          نوع "زر"
                          className={`tavila-role-chip ${
                            إذا كان رمز القناة يساوي ch، فسيتم تفعيله، وإلا فسيتم وضع علامة "'" فارغة.
                          }`}
                          onClick={() => setCodeDeliveryChannel(ch)}
                        >
                          {ch}
                        </button>
                      ))}
                    </div>
                    <input
                      type="text"
                      className="tavila-input"
                      القيمة = {codeDeliveryTarget}
                      onChange={(e) => setCodeDeliveryTarget(e.target.value)}
                      placeholder={
                        isArabic
                          ؟ 'رقم التليفون أو الواتساب أو الجيميل'
                          : 'الهاتف، أو واتساب، أو جيميل'
                      }
                    />
                    <زر
                      نوع "زر"
                      className="tavila-role-chip"
                      onClick={() => {
                        إذا لم يتم حذف أي جزء من كود التسليم المستهدف، فقم بالإرجاع
                        recordAuditEntry(
                          `إرسال رمز التفعيل المجاني (${freeActivationCode}) عبر ${codeDeliveryChannel} إلى ${codeDeliveryTarget}`
                        );
                      }}
                    >
                      {عربي؟ 'إرسال الكود' : 'إرسال الرمز'}
                    </button>
                  </div>

                  <div style={{ marginTop: 10 }}>
                    <strong>
                      {isArabic
                        ؟ 'سجل الأمان:'
                        : 'سجل تدقيق الأمان:'}
                    </strong>
                    {securityAlertsLog.map((item, idx) => (
                      <div
                        key={idx}
                        style={{ fontSize: 10.5, color: '#333', marginTop: 2 }}
                      >
                        • {item}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {superAdminTab === 'ledger' && (
                <div className="tavila-order-card">
                  <div>
                    {عربي؟ 'إجمالي المبيعات:' : 'إجمالي المبيعات:'}{' '}
                    <strong>{formatMoney(language, totalSalesAmount)}</strong>
                  </div>
                  <div>
                    {عربي؟ 'إجمالي رسوم التوصيل:' : 'إجمالي رسوم التوصيل:'}{' '}
                    <strong>{formatMoney(language, totalDeliveryFees)}</strong>
                  </div>
                  <div>
                    {isArabic
                      ؟ 'صافي المستحق لـ TAVILA:'
                      المبلغ الصافي المستحق لشركة تافيلا:
                    <strong>
                      {formatMoney(
                        اللغة،
                        إجمالي مبلغ المبيعات - إجمالي رسوم التوصيل
                      )}
                    </strong>
                  </div>
                </div>
              )}

              {superAdminTab === 'pnl' && (
                <div className="tavila-order-card">
                  <input
                    type="text"
                    className="tavila-input"
                    القيمة = {pnlPeriodLabel}
                    onChange={(e) => setPnlPeriodLabel(e.target.value)}
                  />
                  <div
                    style={{
                      العرض: 'شبكة',
                      gridTemplateColumns: '1fr 1fr',
                      الفجوة: 6،
                      marginTop: 6
                    }}
                  >
                    <input
                      نوع="رقم"
                      className="tavila-input"
                      القيمة = {إيرادات pnl}
                      onChange={(e) =>
                        setPnlRevenues(Number(e.target.value) || 0)
                      }
                    />
                    <input
                      نوع="رقم"
                      className="tavila-input"
                      القيمة = {pnlExpenses}
                      onChange={(e) =>
                        setPnlExpenses(Number(e.target.value) || 0)
                      }
                    />
                  </div>
                  <div style={{ marginTop: 6 }}>
                    {pnlPeriodLabel} —{' '}
                    <strong>
                      {pnlRevenues - pnlExpenses >= 0
                        ؟ `${
                            عربي ؟ 'صافي إختيار:' : 'صافي الربح:'
                          } ${formatMoney(language, pnlRevenues - pnlExpenses)}`
                        : `${
                            عربي ؟ 'صافي خسارة:' : 'صافي الخسارة:'
                          } ${formatMoney(
                            اللغة،
                            Math.abs(pnlRevenues - pnlExpenses)
                          )}`}
                    </strong>
                  </div>
                </div>
              )}
            </>
          )}
        </section>
      )}

      {activeRoleWorkspace === 'management' && (
        <section className="tavila-workspace-box">
          <div className="tavila-section-head">
            <div>
              <h2>
                {isArabic
                  ؟ 'صفحة الإدارة والمتابعة اليومية'
                  : 'الإدارة والمتابعة اليومية'}
              </h2>
              <p>
                {isArabic
                  ؟ `متابعة اليوم: ${todayDateString} | السكرتارية والحسابات والتنبيهات`
                  : `اليوم: ${todayDateString}`}
              </p>
            </div>
            <div style={{ display: 'flex', gap: 5 }}>
              <زر
                نوع "زر"
                className="tavila-view-all"
                onClick={handleLogoutRole}
              >
                {عربي؟ 'تسجيل الخروج' : 'تسجيل الخروج'}
              </button>
              <زر
                نوع "زر"
                className="tavila-view-all"
                onClick={() => setActiveRoleWorkspace(null)}
              >
                {translate(language, 'close')} <X size={13} />
              </button>
            </div>
          </div>

          <div className="tavila-role-row">
            <زر
              نوع "زر"
              className={`tavila-role-chip ${
                merchantOrderNotificationsActive ? 'active' : ''
              }`}
              onClick={() => setMerchantOrderNotificationsActive((v) => !v)}
            >
              {عربي؟ 'تنبيه التاجر بالطلب:' : 'تنبيه التاجر:'}{' '}
              {merchantOrderNotificationsActive ? 'تشغيل' : 'إيقاف'}
            </button>
            <زر
              نوع "زر"
              className={`tavila-role-chip ${
                courierOrderNotificationsActive ? 'active' : ''
              }`}
              onClick={() => setCourierOrderNotificationsActive((v) => !v)}
            >
              {عربي؟ 'تنبيه المندوب بالطلب:' : 'Courier Alert:'}{' '}
              {courierOrderNotificationsActive ? 'تشغيل' : 'إيقاف'}
            </button>
          </div>

          <div className="tavila-order-card">
            <strong>
              {isArabic
                ؟ 'متابعة المناديب والتجاره التجريبيه:'
                : 'التتبع:'}
            </strong>
            {deliveryOrders.map((ord) => (
              <div key={ord.id} style={{ marginTop: 4 }}>
                {ord.id} | {ord.customerName} | {ord.merchantName} |{' '}
                {ord.courierName} | <strong>{ord.stage}</strong>
              </div>
            ))}
          </div>

          {renderCallCenterManagementPanel()}

          {renderProductAddEditSection(
            isArabic
              ؟ 'إضافة وتعديل المنتجات والأسعار والوزن والوزن بواسطة الإدارة'
              : 'إضافة وتعديل المنتجات من قِبل الإدارة'
          )}
        </section>
      )}

      {activeRoleWorkspace === 'merchant' && (
        <section className="tavila-workspace-box">
          <div className="tavila-section-head">
            <div>
              <h2>{عربي ؟ "صفحة التاجر" : "مساحة عمل التاجر"</h2>
              <p>
                {isArabic
                  ؟ "بيانات التاجر، المخزون، المنتجات، والمبيعات اليومية"
                  ملف تعريف التاجر، والمخزون، والمبيعات
              </p>
            </div>
            <div style={{ display: 'flex', gap: 5 }}>
              <زر
                نوع "زر"
                className="tavila-view-all"
                onClick={handleLogoutRole}
              >
                {عربي؟ 'تسجيل الخروج' : 'تسجيل الخروج'}
              </button>
              <زر
                نوع "زر"
                className="tavila-view-all"
                onClick={() => setActiveRoleWorkspace(null)}
              >
                {translate(language, 'close')} <X size={13} />
              </button>
            </div>
          </div>

          <div className="tavila-order-card">
            <strong>
              {عربي؟ 'تنبيهات طلبات للتاجر:' : 'تنبيهات طلبات التاجر:'}
            </strong>{' '}
            {deliveryOrders}
              .map((o) => `${o.id} (${o.itemSummary})`)
              .join(' • ')}
          </div>

          {renderProductAddEditSection(
            isArabic
              ؟ 'إضافة وتعديل المنتجات التجارية (الاسم - السعر - الوزن/الحجم - التفاصيل - العدد في المخزون)'
              : 'إضافة وتعديل منتجات التاجر'
          )}

          {merchantDrafts.map((draft) => (
            <div className="tavila-order-card" key={`sale-${draft.id}`}>
              <div>
                <strong>
                  {عربي؟ 'سجل مبيعات المنتج:' : 'سجل مبيعات المنتج:'}
                </strong>{' '}
                {draft.name} ({draft.weightOrVolume || '-'}) |{' '}
                {عربي؟ 'رقم البيع:' : 'معرف البيع:'} {draft.soldLog.saleId} |{' '}
                {عربي؟ 'المندوب:' : 'Courier:'} {draft.soldLog.courierName}{' '}
                | {عربي؟ 'الوقت:' : 'الوقت:'} {draft.soldLog.dateTime} |{' '}
                {عربي؟ 'القيمة:' : 'القيمة:'} {draft.soldLog.value}
              </div>
            </div>
          ))}
        </section>
      )}

      {activeRoleWorkspace === 'courier' && (
        <section className="tavila-workspace-box">
          <div className="tavila-section-head">
            <div>
              <h2>{عربي ؟ ' المنصفحةدوب' : 'مساحة عمل البريد السريع'}</h2>
              <p>
                {isArabic
                  ؟ '"مراحل، عنوان العميل ومكان التاجر، وحساب اليومية"'
                  مراحل التسليم والأرباح اليومية
              </p>
            </div>
            <div style={{ display: 'flex', gap: 5 }}>
              <زر
                نوع "زر"
                className="tavila-view-all"
                onClick={handleLogoutRole}
              >
                {عربي؟ 'تسجيل الخروج' : 'تسجيل الخروج'}
              </button>
              <زر
                نوع "زر"
                className="tavila-view-all"
                onClick={() => setActiveRoleWorkspace(null)}
              >
                {translate(language, 'close')} <X size={13} />
              </button>
            </div>
          </div>

          <div className="tavila-order-card">
            <strong>
              {isArabic
                ؟ `يومية المندوب (${todayDateString}): `
                : `ملخص خدمة البريد السريع اليومي (${todayDateString}): `}
            </strong>
            {formatMoney(
              اللغة،
              طلبات التوصيل
                .filter(
                  (o) => o.courierName === selectedCourierName && !o.returned
                )
                .reduce((s, o) => s + o.deliveryFee, 0)
            )}
          </div>

          {deliveryOrders.map((ord) => (
            <div className="tavila-order-card" key={ord.id}>
              <strong>
                {ord.id} — {ord.customerName}
              </strong>
              <div>
                {عربي؟ 'عنوان التاجر:' : 'موقع التاجر:'}{' '}
                {ord.merchantName} ({ord.merchantLocation})
              </div>
              <div>
                {عربي؟ 'قيمة الأوردر:' : 'مبلغ الطلب:'} {ord.amount} |{' '}
                {عربي؟ 'رسوم التوصيل:' : 'الرسوم:'} {ord.deliveryFee} |{' '}
                {عربي؟ 'صافي التوريد:' : 'الشبكة للإدارة:'}{' '}
                <strong>{ord.amount - ord.deliveryFee}</strong>
              </div>
              <div className="tavila-role-row" style={{ marginTop: 5 }}>
                {(
                  [
                    ['approved_with_merchant', 'الموافقة على الموافقة مع التاجر'],
                    ['heading_to_merchant', 'مقبول للتاجر'],
                    ['picked_up_from_merchant', 'تم الاستلام من التاجر'],
                    ['on_the_way', 'في الطريق المرسل'],
                    ['delivered_to_customer', 'تم التسليم للضيوف'],
                    ['cash_collected', 'تحصيل قيمة الأوردر'],
                    [
                      'settled_to_management_net_fee',
                      'تسليم لإدارة مخصوم التوصيل'
                    ]
                  ] كـ Array<[OrderStage, string]>
                ).map(([st, label]) => (
                  <زر
                    key={st}
                    نوع "زر"
                    className={`tavila-role-chip ${
                      إذا كانت قيمة ord.stage تساوي st، فسيتم اعتبارها 'active'، وإلا فسيتم اعتبارها ''.
                    }`}
                    onClick={() => updateOrderStage(ord.id, st)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </section>
      )}

      {activeRoleWorkspace === 'delivery_company' && (
        <section className="tavila-workspace-box">
          <div className="tavila-section-head">
            <div>
              <h2>
                {isArabic
                  ؟ 'صفحة شركة توصيل'
                  مساحة عمل شركة التوصيل
              </h2>
              <p>
                {isArabic
                  ؟ 'بيانات الشركة والمناديب، حالة الشحن، والحساب الشامل'
                  خدمات التوصيل والشحن والتسوية للشركات
              </p>
            </div>
            <div style={{ display: 'flex', gap: 5 }}>
              <زر
                نوع "زر"
                className="tavila-view-all"
                onClick={handleLogoutRole}
              >
                {عربي؟ 'تسجيل الخروج' : 'تسجيل الخروج'}
              </button>
              <زر
                نوع "زر"
                className="tavila-view-all"
                onClick={() => setActiveRoleWorkspace(null)}
              >
                {translate(language, 'close')} <X size={13} />
              </button>
            </div>
          </div>

          <div className="tavila-order-card">
            <div
              style={{
                العرض: 'شبكة',
                gridTemplateColumns: '1fr 1fr',
                الفجوة: 6
              }}
            >
              <input
                type="text"
                className="tavila-input"
                القيمة = {اسم شركة التوصيل المحددة}
                onChange={(e) => setSelectedDeliveryCompanyName(e.target.value)}
                العنصر النائب = {هل العربية؟ 'اسم توصيل شركة' : 'اسم الشركة'}
              />
              <input
                type="text"
                className="tavila-input"
                القيمة = {اسم المرسل المحدد}
                onChange={(e) => setSelectedCourierName(e.target.value)}
                placeholder={
                  عربي ؟ 'المندوبيات للشركة' : 'البريد السريع المعين'
                }
              />
            </div>
            <div style={{ marginTop: 6 }}>
              {isArabic
                ؟ 'حساب الشركة النهائية (رسوم التوصيل):'
                رسوم توصيل الشركة:
              <strong>
                {formatMoney(
                  اللغة،
                  طلبات التوصيل
                    .filter(
                      (o) =>
                        o.deliveryCompanyName === selectedDeliveryCompanyName
                    )
                    .reduce((s, o) => s + o.deliveryFee, 0)
                )}
              </strong>
            </div>
          </div>

          {deliveryOrders.map((ord) => (
            <div className="tavila-order-card" key={ord.id}>
              <strong>
                {ord.id} — {ord.courierName}
              </strong>{' '}
              | {أورد.المرحلة} | {عربي؟ 'المبلغ:' : 'المبلغ:'} {ord.amount}{' '}
              | {عربي؟ 'الشحن:' : 'الرسوم:'} {ord.deliveryFee}
            </div>
          ))}
        </section>
      )}

      {showStorefrontHomeBlocks && (
        <>
          {isShowcaseSectionVisible('banner') && (
            <div className="tavila-attached-banner-card">
              <img
                src={resolveSafeImage(ATTACHED_BRAND_BANNER, HERO_IMAGE)}
                alt="TAVILA"
                تحميل "كسول"
                onError={(e) => {
                  e.currentTarget.src = HERO_IMAGE;
                }}
              />
              <span className="tavila-banner-slogan-pill">
                <Sparkles size={13} />
                <span>{العربية؟ BRAND_SLOGAN_AR : BRAND_SLOGAN_EN}</span>
              </span>
            </div>
          )}

          {activeCampaigns.length > 0 && (
            <div
              className="tavila-campaigns-strip"
              aria-label="العروض الخاصة والحملات"
            >
              {activeCampaigns.map((cmp) => (
                <زر
                  key={cmp.id}
                  نوع "زر"
                  className="tavila-campaign-card"
                  onClick={() => openCategory(cmp.targetCategory)}
                  style={{ cursor: 'pointer' }}
                >
                  <img
                    src={resolveSafeImage(cmp.imageUrl, LOGO_IMAGE)}
                    alt={cmp.title}
                    تحميل "كسول"
                    onError={(e) => {
                      e.currentTarget.src = LOGO_IMAGE;
                    }}
                  />
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div>
                      <span className="tavila-campaign-badge">
                        <Tag size={10} /> {cmp.badgeText}
                      </span>
                      {cmp.discountLabel && (
                        <span className="tavila-campaign-discount">
                          {cmp.discountLabel}
                        </span>
                      )}
                    </div>
                    <strong>
                      style={{
                        العرض: 'block',
                        اللون: '#14532d',
                        حجم الخط: 12.5،
                        marginTop: 4,
                        ارتفاع السطر: 1.25
                      }}
                    >
                      {cmp.title}
                    </strong>
                    <span
                      style={{
                        العرض: 'block',
                        اللون: '#666',
                        حجم الخط: 10.5،
                        marginTop: 2,
                        ارتفاع السطر: 1.3
                      }}
                    >
                      {cmp.subtitle}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}

          {isShowcaseSectionVisible('partner_cta') && (
            <زر
              نوع "زر"
              className="tavila-partner-ad-banner"
              onClick={openPartnerSubscription}
              aria-label={
                isArabic
                  ؟ 'انضم كشريك النجاح في TAVILA'
                  انضم إلى تافيلا كشريك
              }
            >
              <div>
                <span className="tavila-partner-ad-badge">
                  <Handshake size={12} />{' '}
                  {عربي؟ PARTNER_SLOGAN_AR : PARTNER_SLOGAN_EN}
                </span>
                <h2 className="tavila-partner-ad-title">
                  {isArabic
                    ؟ 'انضم كشريك النجاح في TAVILA (تاجر • مندوب • شركة توصيل • كول سنتر)'
                    انضم إلى تافيلا كشريك (تاجر • ساعي بريد • توصيل • مركز اتصال)
                </h2>
                <p className="tavila-partner-ad-sub">
                  {isArabic
                    ؟ 'سجل بياناتك الآن وابدأ استقبال الطلبات والتشغيل مباشرة عبر TAVILA'
                    سجل عملك أو خدمة التوصيل أو مركز الاتصال الخاص بك وابدأ عبر TAVILA
                </p>
              </div>
              <span className="tavila-partner-ad-cta">
                {عربي؟ 'سجل كشريك الآن ←' : 'انضم الآن →'}
              </span>
            </button>
          )}
        </>
      )}

      {showCart && (
        <section
          ref={cartSectionRef}
          className="tavila-cart-section"
          aria-live="polite"
        >
          <div className="tavila-section-head">
            <h2>{translate(language, 'cartTitle')}</h2>
            <زر
              نوع "زر"
              className="tavila-view-all"
              onClick={() => setShowCart(false)}
            >
              {translate(language, 'close')} <X size={13} />
            </button>
          </div>
          {cartItems.length === 0 ? (
            <p style={{ color: '#666', fontSize: 11.5 }}>
              {translate(language, 'emptyCart')}
            </p>
          ) : (
            <>
              {cartItems.map((item) => (
                <div className="tavila-cart-line" key={item.id}>
                  <div>
                    <strong style={{ fontSize: 12 }}>{item.name}</strong>
                    <span
                      style={{
                        العرض: 'block',
                        حجم الخط: 10.5،
                        اللون: '#666'
                      }}
                    >
                      {item.price === null
                        ؟ ترجمة(اللغة، 'priceOnRequest')
                        : formatMoney(language, item.price)}
                    </span>
                  </div>
                  <div className="tavila-quantity">
                    <زر
                      نوع "زر"
                      onClick={() => changeQuantity(item.id, -1)}
                      aria-label={translate(language, 'decreaseQuantity')}
                    >
                      <Minus size={12} />
                    </button>
                    <strong>{cart[item.id]}</strong>
                    <زر
                      نوع "زر"
                      onClick={() => changeQuantity(item.id, 1)}
                      aria-label={translate(language, 'increaseQuantity')}
                    >
                      <Plus size={12} />
                    </button>
                    <زر
                      نوع "زر"
                      onClick={() => removeFromCart(item.id)}
                      aria-label={translate(language, 'removeProduct')}
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              ))}
              <p style={{ color: '#14532d', fontSize: 12.5 }}>
                {translate(language, 'knownPriceTotal')}{' '}
                <strong>{formatMoney(language, knownTotal)}</strong>
              </p>
              {!isCartMinimumMet && (
                <p style={{ color: '#b91c1c', fontSize: 11, fontWeight: 700 }}>
                  {isArabic
                    ؟ `الحد الأدنى لقيمة السلة وتفعيل الأوردر ${MIN_ORDER_TOTAL} جنيه.`
                    الحد الأدنى لإجمالي الطلب المطلوب هو ${MIN_ORDER_TOTAL}.
                </p>
              )}
              {cartWarning && (
                <p style={{ color: '#b91c1c', fontSize: 11, fontWeight: 700 }}>
                  {cartWarning}
                </p>
              )}
              {pendingPriceCount > 0 && (
                <p style={{ color: '#f97316', fontSize: 11 }}>
                  {translate(language, 'pendingPriceNotice').replace(
                    '{count}',
                    String(pendingPriceCount)
                  )}
                </p>
              )}
              <زر
                نوع "زر"
                className="tavila-primary"
                disabled={!isCartMinimumMet}
                onClick={goToCheckout}
              >
                {translate(language, 'proceedToCheckout')}
              </button>
            </>
          )}
        </section>
      )}

      {showStorefrontCatalogSection && (
        <>
          {currentPath === '/products' ? (
            <section className="tavila-section">
              <div className="tavila-section-head">
                <div>
                  <h2>
                    {isArabic
                      ؟ `كل منتجات TAVILA (${BRAND_SLOGAN_AR})`
                      : `جميع منتجات TAVILA (${BRAND_SLOGAN_EN})`}
                  </h2>
                  <p>
                    {isArabic
                      ؟ 'ابحث وتصفح جميع المنتجات المتاحة عبر TAVILA إليك مباشرة'
                      ابحث وتصفح جميع المنتجات مباشرة عبر TAVILA
                  </p>
                </div>
                <زر
                  نوع "زر"
                  className="tavila-view-all"
                  onClick={goToHome}
                >
                  {translate(language, 'home')}
                </button>
              </div>
              <input
                type="search"
                className="tavila-input"
                القيمة = {بحث}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={translate(language, 'searchAllProducts')}
                style={{ marginBottom: 8 }}
              />
              {filteredProducts.length === 0 ? (
                <p style={{ color: '#666', fontSize: 11.5 }}>
                  {translate(language, 'noMatchingProducts')}
                </p>
              ) : (
                <div className="tavila-product-grid">
                  {filteredProducts.map((item) => (
                    <ProductCardDetails
                      key={item.id}
                      item={item}
                      اللغة = {اللغة}
                      onAdd={addToCart}
                      onDetails={openProductDetails}
                    />
                  ))}
                </div>
              )}
            </section>
          ) : الفئة المختارة ؟ (
            <section className="tavila-category-panel">
              <div className="tavila-section-head">
                <div>
                  <h2>{getDisplayCategoryName(selectedCategory)}</h2>
                  <p>{translate(language, 'chooseSubcategory')}</p>
                </div>
                <زر
                  نوع "زر"
                  className="tavila-view-all"
                  onClick={closeCategory}
                >
                  <ArrowLeft size={13} /> {translate(language, 'back')}
                </button>
              </div>

              <div className="tavila-role-row">
                <زر
                  نوع "زر"
                  className={`tavila-role-chip ${
                    إذا كانت قيمة selectedSubcategory تساوي null، فسيتم تعيينها إلى 'active'، وإلا فسيتم تعيينها إلى ''.
                  }`}
                  onClick={() => setSelectedSubcategory(null)}
                >
                  {translate(language, 'allCategoryProducts')}
                </button>
                {availableSubcategories.map((subcategoryName) => (
                  <زر
                    نوع "زر"
                    key={subcategoryName}
                    className={`tavila-role-chip ${
                      إذا كانت الفئة الفرعية المختارة تساوي اسم الفئة الفرعية، فسيتم تفعيلها، وإلا فسيتم استبعادها.
                    }`}
                    onClick={() => setSelectedSubcategory(subcategoryName)}
                  >
                    {اسم الفئة الفرعية}
                  </button>
                ))}
              </div>

              <input
                type="search"
                className="tavila-input"
                القيمة = {بحث}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={`${
                  عربي ؟ 'ابحث في الداخل' : 'ابحث في الداخل'
                } ${getDisplayCategoryName(selectedCategory)}`}
                style={{ marginTop: 6 }}
              />

              {filteredProducts.length === 0 ? (
                <p style={{ color: '#666', fontSize: 11.5, marginTop: 8 }}>
                  {translate(language, 'noMatchingProducts')}
                </p>
              ) : (
                <div className="tavila-product-grid" style={{ marginTop: 8 }}>
                  {filteredProducts.map((item) => (
                    <ProductCardDetails
                      key={item.id}
                      item={item}
                      اللغة = {اللغة}
                      onAdd={addToCart}
                      onDetails={openProductDetails}
                    />
                  ))}
                </div>
              )}
            </section>
          ) : (
            <>
              <section className="tavila-search-box">
                <h2>{translate(language, 'searchTitle')}</h2>
                <GlobalProductSearch
                  products={products}
                  اللغة = {اللغة}
                  onSelectProduct={selectProductFromSearch}
                />
              </section>

              <div className="tavila-top-cta-wrap">
                <زر
                  نوع "زر"
                  className="tavila-primary tavila-top-cta-btn"
                  onClick={goToProducts}
                >
                  {translate(language, 'startShopping')} —{' '}
                  {عربي؟ BRAND_SLOGAN_AR : BRAND_SLOGAN_EN}
                </button>
              </div>

              {isShowcaseSectionVisible('main_cats') && (
                <section className="tavila-section">
                  <div className="tavila-section-head">
                    <div>
                      <h2>{translate(language, 'mainCategories')}</h2>
                      <p>
                        {isArabic
                          ؟ 'الماركت في متناول ويجمع الأكلات والجبن والحلويات، يتبعه الأطعمة وباقي الأقسام'
                          : 'يتصدر السوق منتجات الألبان والجبن والحلويات، تليها المواد الغذائية وجميع الفئات'}
                      </p>
                    </div>
                    <زر
                      نوع "زر"
                      className="tavila-view-all"
                      onClick={goToProducts}
                    >
                      {translate(language, 'browseProducts')}
                    </button>
                  </div>
                  {filteredCategories.length === 0 ? (
                    <p style={{ color: '#666', fontSize: 11.5 }}>
                      {translate(language, 'noMatchingCategories')}
                    </p>
                  ) : (
                    <div className="tavila-category-grid-3x3">
                      {filteredCategories.map((category) => (
                        <زر
                          نوع "زر"
                          className={`tavila-category-tile ${
                            category.name === 'الماركت'
                              ؟ 'market-center-tile'
                              : ''
                          }`}
                          key={category.name}
                          onClick={() => openCategory(category.name)}
                        >
                          <img
                            src={getDisplayCategoryPhoto(category.name)}
                            alt={getDisplayCategoryName(category.name)}
                            تحميل "كسول"
                            onError={(event) => {
                              event.currentTarget.src = SAFE_FALLBACK_IMAGE;
                            }}
                          />
                          <strong>{getDisplayCategoryName(category.name)}</strong>
                          <small>
                            {category.subcategories.length}{' '}
                            {عربي؟ 'قسم فرعي' : 'الفئات الفرعية'}
                          </small>
                        </button>
                      ))}
                    </div>
                  )}
                </section>
              )}

              {isShowcaseSectionVisible('featured_products') && (
                <section className="tavila-section">
                  <div className="tavila-section-head">
                    <div>
                      <h2>
                        {isArabic
                          ؟ `علامات (${BRAND_SLOGAN_AR})`
                          : `المنتجات (${BRAND_SLOGAN_EN})`}
                      </h2>
                      <p>
                        {isArabic
                          ؟ 'اضغط على أي منتج لعرض التفاصيل كاملة بالصورة'
                          انقر على أي منتج لعرض التفاصيل الكاملة والصورة.
                      </p>
                    </div>
                    <زر
                      نوع "زر"
                      className="tavila-view-all"
                      onClick={goToProducts}
                    >
                      {translate(language, 'browseProducts')}
                    </button>
                  </div>
                  <div className="tavila-featured-strip">
                    {products.slice(0, 14).map((item) => (
                      <ProductCardDetails
                        key={item.id}
                        item={item}
                        اللغة = {اللغة}
                        onAdd={addToCart}
                        onDetails={openProductDetails}
                      />
                    ))}
                  </div>
                </section>
              )}

              {isShowcaseSectionVisible('interesting_cats') && (
                <section className="tavila-section">
                  <div className="tavila-interesting-two-row-card">
                    <div className="tavila-section-head">
                      <div>
                        <h2>
                          {isArabic
                            ؟ 'أدواتك'
                            : 'الفئات التي قد تعجبك'}
                        </h2>
                        <p>
                          {isArabic
                            ؟ 'الأقسام غير الغذائية مرتبة حسب الارتفاع في السوق (صفّان 2×3 قابلة للتمرير)'
                            : 'فئات غير غذائية مرتبة حسب المنتجات الأكثر مبيعًا في السوق (شبكة قابلة للتمرير من صفين)'}
                        </p>
                      </div>
                      <زر
                        نوع "زر"
                        className="tavila-view-all"
                        onClick={goToProducts}
                      >
                        {translate(language, 'allCategories')}
                      </button>
                    </div>
                    <div className="tavila-interesting-two-row-wrap">
                      <زر
                        نوع "زر"
                        className="tavila-mini-nav-arrow"
                        onClick={() =>
                          scrollInterestingTwoRow(isArabic ? 240 : -240)
                        }
                        aria-label={isArabic ? 'تمرير يمين' : 'التمرير إلى السابق'}
                      >
                        {isArabic ? (
                          <ChevronRight size={14} />
                        ) : (
                          <ChevronLeft size={14} />
                        )}
                      </button>
                      <div
                        className="tavila-interesting-grid-2x"
                        ref={interestingTwoRowRef}
                      >
                        {interestingMarketBestSellerCategories.map((cat) => (
                          <زر
                            نوع "زر"
                            className="tavila-category-tile"
                            key={`interest-2row-${cat.name}`}
                            onClick={() => openCategory(cat.name)}
                          >
                            <img
                              src={getDisplayCategoryPhoto(cat.name)}
                              alt={getDisplayCategoryName(cat.name)}
                              تحميل "كسول"
                              onError={(event) => {
                                event.currentTarget.src = SAFE_FALLBACK_IMAGE;
                              }}
                            />
                            <strong>{getDisplayCategoryName(cat.name)}</strong>
                            <small>
                              {عربي؟ 'الأعلى عرضاً • ' : 'الأكثر مبيعاً • '}
                              {cat.subcategories.length}
                            </small>
                          </button>
                        ))}
                      </div>
                      <زر
                        نوع "زر"
                        className="tavila-mini-nav-arrow"
                        onClick={() =>
                          scrollInterestingTwoRow(isArabic ? -240 : 240)
                        }
                        aria-label={isArabic ? 'تمرير يسار' : 'التمرير التالي'}
                      >
                        {isArabic ? (
                          <ChevronLeft size={14} />
                        ) : (
                          <ChevronRight size={14} />
                        )}
                      </button>
                    </div>
                  </div>
                </section>
              )}

              <section className="tavila-benefits">
                <div>
                  <Truck size={15} style={{ color: '#f97316' }} />
                  <strong>{translate(language, 'easyDelivery')}</strong>
                  <p>{translate(language, 'toYourAddress')}</p>
                </div>
                <div>
                  <ShieldCheck size={15} style={{ color: '#f97316' }} />
                  <strong>{translate(language, 'shopWithConfidence')}</strong>
                  <p>{translate(language, 'safeExperience')}</p>
                </div>

                {parsedCustomerServicePhone.isValid ? (
                  <a href={parsedCustomerServicePhone.telHref}>
                    <PhoneCall size={15} style={{ color: '#f97316' }} />
                    <strong>{translate(language, 'customerService')}</strong>
                    <p>{customerServicePhone}</p>
                  </a>
                ) : (
                  <div>
                    <Headset size={15} style={{ color: '#f97316' }} />
                    <strong>{translate(language, 'customerService')}</strong>
                    <p>{translate(language, 'supportAndHelp')}</p>
                  </div>
                )}

                {parsedWhatsappSupport.isValid && (
                  <a
                    href={parsedWhatsappSupport.whatsappHref(
                      رسالة ترحيب واتساب
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    اسم الفئة="tavila-whatsapp-tile"
                    aria-label={translate(language, 'whatsappButtonLabel')}
                  >
                    <MessageCircle size={16} style={{ color: '#16a34a' }} />
                    <strong>{translate(language, 'whatsappButtonLabel')}</strong>
                    <p>{translate(language, 'whatsappSubLabel')}</p>
                  </a>
                )}
              </section>

              {isShowcaseSectionVisible('opening_soon') && (
                <section
                  className="tavila-opening-soon-card"
                  aria-label="إعلان الافتتاح قريبًا"
                >
                  <div>
                    <span className="tavila-opening-tag">
                      <Sparkles size={11} />{' '}
                      {عربي؟ 'إطلاق منصة TAVILA' : 'إطلاق TAVILA'}
                    </span>
                    <h2 className="tavila-opening-heading">
                      {isArabic
                        ؟ 'توصيوا'
                        ترقبوا الافتتاح الكبير!
                    </h2>
                    <p className="tavila-opening-line">
                      {isArabic
                        ؟ 'كل اللي بتحتاجه بيتك عبر TAVILA إليك مباشرة'
                        كل ما تحتاجه يصل إلى باب منزلك - مباشرة إليك عبر تافيلا
                    </p>
                    <p className="tavila-opening-subline">
                      {isArabic
                        ؟ 'ماركت • أغذية • أزياء • إلكترونيات • توصيل سريع لباب بيتك'
                        : 'سوق • طعام • أزياء • إلكترونيات • توصيل سريع إلى باب المنزل'}
                    </p>
                  </div>
                  <زر
                    نوع "زر"
                    className="tavila-opening-btn"
                    onClick={goToProducts}
                  >
                    {عربي؟ 'استكشاف الأقسام' : 'استكشف الآن'}
                  </button>
                </section>
              )}
            </>
          )}
        </>
      )}

      {selectedProduct && (
        <div
          style={{
            الموضع: 'ثابت'،
            inset: 0,
            zIndex: 10050,
            الخلفية: '#0008',
            العرض: 'شبكة',
            placeItems: 'center',
            الحشو: 12
          }}
        >
          <div
            style={{
              العرض: '100%',
              الحد الأقصى للعرض: 380،
              الخلفية: '#fff',
              borderRadius: 16,
              الحشو: 14،
              textAlign: 'center',
              العرض: 'شبكة',
              الفجوة: 7
            }}
          >
            <img
              src={resolveSafeImage(
                selectedProduct.image || categoryImages[selectedProduct.category],
                صورة الشعار
              )}
              alt={selectedProduct.name}
              تحميل "كسول"
              style={{
                العرض: '100%',
                الحد الأقصى للارتفاع: 200،
                objectFit: 'contain',
                borderRadius: 10,
                الخلفية: '#fafafa',
                border: '1px solid #fed7aa'
              }}
              onError={(event) => {
                event.currentTarget.src = resolveSafeImage(
                  categoryImages[selectedProduct.category],
                  صورة الشعار
                );
              }}
            />
            <span
              className="tavila-banner-slogan-pill"
              style={{ justifySelf: 'center' }}
            >
              <Sparkles size={11} />
              <span>{العربية؟ BRAND_SLOGAN_AR : BRAND_SLOGAN_EN}</span>
            </span>
            <h3 style={{ color: '#14532d', fontSize: 15, margin: 0 }}>
              {selectedProduct.name}
            </h3>
            <p style={{ fontSize: 11.5, color: '#555', margin: 0 }}>
              {selectedProduct.description || selectedProduct.variant}
            </p>
            <div
              style={{
                حجم الخط: 11
                اللون: '#444',
                الخلفية: '#fffaf5',
                borderRadius: 8,
                الحشو: 7،
                border: '1px solid #fed7aa',
                textAlign: 'start'
              }}
            >
              <div>
                <strong>{العربية؟ 'القسم:' : 'الفئة:'}</strong>{' '}
                {getDisplayCategoryName(selectedProduct.category)}
              </div>
              {selectedProduct.subcategory && (
                <div>
                  <strong>{العربية؟ 'الفرعي:' : 'الفئة الفرعية:'}</strong>{' '}
                  {selectedProduct.subcategory}
                </div>
              )}
              {selectedProduct.brand && (
                <div>
                  <strong>{العربية؟ 'العلامة:' : 'العلامة التجارية:'}</strong>{' '}
                  {selectedProduct.brand}
                </div>
              )}
              {selectedProduct.packSize && (
                <div>
                  <strong>{العربية؟ 'الحجم/العبوة:' : 'الحزمة:'}</strong>{' '}
                  {selectedProduct.packSize}
                </div>
              )}
            </div>
            <strong style={{ color: '#ea580c', fontSize: 15 }}>
              {selectedProduct.price === null
                ؟ ترجمة(اللغة، 'priceOnRequest')
                : formatMoney(language, selectedProduct.price)}
            </strong>
            <div style={{ display: 'flex', gap: 6, marginTop: 4 }}>
              <زر
                نوع "زر"
                className="tavila-primary"
                style={{ flex: 1 }}
                disabled={!canAddToCart(selectedProduct)}
                onClick={() => {
                  addToCart(selectedProduct.id);
                  closeProductDetails();
                }}
              >
                <Plus size={13} /> {translate(language, 'addToCart')}
              </button>
              <زر
                نوع "زر"
                className="tavila-role-chip"
                onClick={closeProductDetails}
              >
                {translate(language, 'close')}
              </button>
            </div>
          </div>
        </div>
      )}

      {panelFeedback && (
        <div
          style={{
            margin: '8px 3%',
            الحشو: '8 بكسل 12 بكسل'،
            borderRadius: 10,
            الخلفية: '#f0fdf4',
            border: '1px solid #86efac',
            اللون: '#14532d',
            حجم الخط: 12
            وزن الخط: 800
            textAlign: 'center'
          }}
        >
          {panelFeedback}
        </div>
      )}

      {bottomPanel && (
        <div
          className="tavila-panel-backdrop"
          onClick={() => setBottomPanel(null)}
        >
          <div
            className="tavila-panel"
            onClick={(event) => event.stopPropagation()}
          >
            {bottomPanel === 'call_center_login' && (
              <>
                <h2>{translate(language, 'callCenterPartner')}</h2>
                <p style={{ fontSize: 11.5, color: '#555', margin: '0 0 8px' }}>
                  {isArabic
                    ؟ 'دخول الشركاء ليصبحوا مؤهلين أو تقدم المساهمين الجدد'
                    : 'تسجيل الدخول لشركاء مركز الاتصال المعتمدين أو تقديم طلب شراكة جديد'}
                </p>

                <form
                  onSubmit={handleCallCenterAgentLogin}
                  style={{ display: 'grid', gap: 7 }}
                >
                  <input
                    type="text"
                    مطلوب
                    className="tavila-input"
                    القيمة = {ccLoginIdentifier}
                    onChange={(e) => setCcLoginIdentifier(e.target.value)}
                    placeholder={
                      isArabic
                        ؟ 'رقم الموبايل أو البريد الإلكتروني'
                        : 'رقم الهاتف أو البريد الإلكتروني'
                    }
                  />
                  <input
                    type="password"
                    مطلوب
                    className="tavila-input"
                    القيمة = {ccLoginPassword}
                    onChange={(e) => setCcLoginPassword(e.target.value)}
                    العنصر النائب = {هل العربية؟ 'كلمة المرور' : 'Password'}
                  />
                  <button type="submit" className="tavila-primary">
                    {isArabic
                      ؟ 'دخول لوحة التحكم سنتر'
                      : 'ادخل إلى لوحة تحكم مركز الاتصال'}
                  </button>
                </form>

                <div style={{ marginTop: 10 }}>
                  <زر
                    نوع "زر"
                    className="tavila-role-chip"
                    onClick={() => {
                      setPartnerRole('call_center_partner');
                      setBottomPanel('partner');
                    }}
                  >
                    {isArabic
                      ؟ 'طلب الشريك المشارك كول سنتر جديد (يطلب منك)'
                      : 'التقديم كشريك جديد في مركز الاتصال (الهوية مطلوبة)'}
                  </button>
                </div>
              </>
            )}

            {bottomPanel === 'account' && (
              <>
                <h2>{translate(language, 'myAccount')}</h2>

                {customerConfirmedWelcome && customerSub.isVerified ? (
                  <div className="tavila-welcome-card">
                    <strong style={{ color: '#14532d', fontSize: 14 }}>
                      {isArabic
                        ؟ `أهلاً بك ${customerSub.name} (${BRAND_SLOGAN_AR})`
                        : `مرحباً ${customerSub.name} (${BRAND_SLOGAN_EN})`}
                    </strong>
                    <span style={{ fontSize: 11.5, color: '#555' }}>
                      {isArabic
                        ؟ 'تم تأكيد اشتراكك الفعال. تصفح المنتجات أو ابحث عن ما تحتاجه:'
                        تم تأكيد اشتراكك. تصفح أو ابحث عن المنتجات.
                    </span>
                    <input
                      type="search"
                      className="tavila-input"
                      القيمة = {welcomeSearchQuery}
                      onChange={(e) => setWelcomeSearchQuery(e.target.value)}
                      placeholder={
                        isArabic
                          ؟ 'ابحث عن منتج أو قسم...'
                          ابحث عن المنتج أو الفئة...
                      }
                    />
                    <div
                      style={{
                        العرض: 'flex',
                        الفجوة: 6،
                        justifyContent: 'center',
                        flexWrap: 'wrap'
                      }}
                    >
                      <زر
                        نوع "زر"
                        className="tavila-primary"
                        onClick={() => {
                          setCustomerConfirmedWelcome(false);
                          setBottomPanel(null);
                          setSearch(welcomeSearchQuery);
                          goToProducts();
                        }}
                      >
                        {عربي؟ 'تصفح المنتجات' : 'تصفح المنتجات'}
                      </button>
                      <زر
                        نوع "زر"
                        className="tavila-role-chip"
                        onClick={() => {
                          setCustomerConfirmedWelcome(false);
                          setBottomPanel(null);
                        }}
                      >
                        {translate(language, 'close')}
                      </button>
                    </div>
                  </div>
                ) : (
                  <form
                    onSubmit={handleCustomerSubscribe}
                    style={{ display: 'grid', gap: 6 }}
                  >
                    <input
                      type="text"
                      مطلوب
                      className="tavila-input"
                      القيمة = {customerSub.name}
                      onChange={(e) =>
                        setCustomerSub({ ...customerSub, name: e.target.value })
                      }
                      العنصر النائب = {هل العربية؟ 'الاسم الكامل' : 'الاسم الكامل'}
                    />
                    <input
                      type="email"
                      مطلوب
                      className="tavila-input"
                      القيمة = {customerSub.email}
                      onChange={(e) =>
                        setCustomerSub({ ...customerSub, email: e.target.value })
                      }
                      placeholder={
                        عربي ؟ 'البريد الإلكتروني' : 'عنوان البريد الإلكتروني'
                      }
                    />
                    <input
                      type="password"
                      مطلوب
                      className="tavila-input"
                      القيمة = {customerSub.password}
                      onChange={(e) =>
                        setCustomerSub({
                          ...customerSub,
                          كلمة المرور: e.target.value
                        })
                      }
                      العنصر النائب = {هل العربية؟ 'كلمة المرور' : 'Password'}
                    />
                    <input
                      type="text"
                      مطلوب
                      className="tavila-input"
                      القيمة = {customerSub.address}
                      onChange={(e) =>
                        setCustomerSub({
                          ...customerSub,
                          العنوان: e.target.value
                        })
                      }
                      placeholder={
                        عربي ؟ 'العنوان المكاني' : 'العنوان التفصيلي'
                      }
                    />
                    <input
                      type="tel"
                      مطلوب
                      className="tavila-input"
                      القيمة = {customerSub.phone}
                      onChange={(e) =>
                        setCustomerSub({ ...customerSub, phone: e.target.value })
                      }
                      placeholder={
                        عربي ؟ 'رقم التليفون' : 'رقم الهاتف'
                      }
                    />

                    <div className="tavila-code-banner">
                      <span>
                        {isArabic
                          ؟ `كود التفعيل المرسل: ${customerSub.activationCode}`
                          : `رمز التفعيل: ${customerSub.activationCode}`}
                      </span>
                      <زر
                        نوع "زر"
                        className="tavila-role-chip"
                        onClick={() =>
                          setCustomerSub((prev) => ({
                            ...السابق،
                            activationCode: generateActivationCode()
                          }))
                        }
                      >
                        {عربي؟ 'تجديد الكود' : 'الرمز الجديد'}
                      </button>
                    </div>

                    <input
                      type="text"
                      className="tavila-input"
                      القيمة = {customerCodeInput}
                      onChange={(e) => setCustomerCodeInput(e.target.value)}
                      placeholder={
                        isArabic
                          ؟ 'أدخل رمز التفعيل للتأكيد'
                          أدخل رمز التفعيل
                      }
                    />

                    <button type="submit" className="tavila-primary">
                      {عربي؟ 'تأكيد الاشتراك' : 'تأكيد الاشتراك'}
                    </button>
                  </form>
                )}

                <div style={{ marginTop: 10 }}>
                  <زر
                    نوع "زر"
                    className="tavila-role-chip"
                    onClick={openPartnerSubscription}
                  >
                    {isArabic
                      ؟ 'اشتراك تجاري (تاجر • مندوب • شركة توصيل • كول سنتر)'
                      : 'اشتراك الشريك (تاجر • شركة توصيل • خدمة توصيل • مركز اتصال)'}
                  </button>
                </div>
              </>
            )}

            {bottomPanel === 'partner' && (
              <>
                <h2>
                  {isArabic
                    ؟ `اشتراك تجاري (${PARTNER_SLOGAN_AR})`
                    : `اشتراك الشريك (${PARTNER_SLOGAN_EN})`}
                </h2>
                <div className="tavila-role-row">
                  <زر
                    نوع "زر"
                    className={`tavila-role-chip ${
                      إذا كان دور الشريك يساوي 'تاجر'، فسيتم اعتباره 'نشط'، وإلا فسيتم اعتباره ''
                    }`}
                    onClick={() => setPartnerRole('merchant')}
                  >
                    {عربي؟ 'تاجر' : 'تاجر'}
                  </button>
                  <زر
                    نوع "زر"
                    className={`tavila-role-chip ${
                      إذا كان دور الشريك يساوي 'مندوب توصيل'، فسيتم تعيينه إلى 'نشط'، وإلا فسيتم تعيينه إلى ''.
                    }`}
                    onClick={() => setPartnerRole('courier')}
                  >
                    {عربي؟ 'مندوب توصيل' : 'Curier'}
                  </button>
                  <زر
                    نوع "زر"
                    className={`tavila-role-chip ${
                      إذا كان دور الشريك يساوي 'delivery_company'، فسيتم اعتباره 'نشطًا'، وإلا فسيتم اعتباره ''
                    }`}
                    onClick={() => setPartnerRole('delivery_company')}
                  >
                    {عربي؟ 'شركة توصيل' : 'شركة التوصيل'}
                  </button>
                  <زر
                    نوع "زر"
                    className={`tavila-role-chip ${
                      إذا كان دور الشريك يساوي 'call_center_partner'، فسيتم تعيينه إلى 'active'، وإلا فسيتم تعيينه إلى ''.
                    }`}
                    onClick={() => setPartnerRole('call_center_partner')}
                  >
                    {translate(language, 'callCenterPartner')}
                  </button>
                </div>

                <form
                  onSubmit={handlePartnerSubmit}
                  style={{ display: 'grid', gap: 6, marginTop: 6 }}
                >
                  <input
                    type="text"
                    مطلوب
                    className="tavila-input"
                    القيمة = {اسم الشريك}
                    onChange={(e) => setPartnerName(e.target.value)}
                    العنصر النائب = {هل العربية؟ 'الاسم الكامل' : 'الاسم الكامل'}
                  />
                  <input
                    type="email"
                    مطلوب={partnerRole !== 'call_center_partner'}
                    className="tavila-input"
                    القيمة = {partnerEmail}
                    onChange={(e) => setPartnerEmail(e.target.value)}
                    placeholder={
                      isArabic
                        ? partnerRole === 'call_center_partner'
                          ؟ 'البريد الإلكتروني (اختياري)'
                          : 'البريد الإلكتروني'
                        : 'عنوان البريد الإلكتروني'
                    }
                  />
                  <input
                    type="password"
                    مطلوب
                    className="tavila-input"
                    القيمة = {كلمة مرور الشريك}
                    onChange={(e) => setPartnerPassword(e.target.value)}
                    العنصر النائب = {هل العربية؟ 'كلمة المرور' : 'Password'}
                  />
                  <input
                    type="tel"
                    مطلوب
                    className="tavila-input"
                    القيمة = {partnerPhone}
                    onChange={(e) => setPartnerPhone(e.target.value)}
                    العنصر النائب = {هل العربية؟ 'رقم التليفون' : 'رقم الهاتف'}
                  />
                  <input
                    type="tel"
                    مطلوب
                    className="tavila-input"
                    القيمة = {partnerWhatsapp}
                    onChange={(e) => setPartnerWhatsapp(e.target.value)}
                    العنصر النائب = {هل العربية؟ 'رقم الواتساب' : 'رقم الواتساب'}
                  />

                  {partnerRole === 'call_center_partner' ? (
                    <>
                      <input
                        type="text"
                        مطلوب
                        className="tavila-input"
                        القيمة = {partnerAddress}
                        onChange={(e) => setPartnerAddress(e.target.value)}
                        placeholder={
                          عربي ؟ 'العنوان التفاصيل' : 'العنوان التفصيلي'
                        }
                      />
                      <MobileCameraUploader
                        اللغة = {اللغة}
                        label={
                          isArabic
                            ؟ 'صورة بطاقة الهوية (إجباري)'
                            صورة بطاقة الهوية (مطلوبة)
                        }
                        folder="call-center-id"
                        القيمة = {idCardImage}
                        onChange={setIdCardImage}
                      />
                      <MobileCameraUploader
                        اللغة = {اللغة}
                        label={
                          isArabic
                            ؟ 'المستندات الإضافية (اختياري)'
                            : 'مستندات إضافية (اختيارية)'
                        }
                        folder="call-center-docs"
                        القيمة = {callCenterExtraDocImage}
                        onChange={setCallCenterExtraDocImage}
                      />
                    </>
                  ) : (
                    <>
                      <input
                        type="text"
                        مطلوب
                        className="tavila-input"
                        القيمة = {partnerStoreName}
                        onChange={(e) => setPartnerStoreName(e.target.value)}
                        placeholder={
                          isArabic
                            ؟ 'اسم النشاط / المتجر / الشركة'
                            اسم المتجر / اسم الشركة
                        }
                      />
                      <input
                        type="text"
                        مطلوب
                        className="tavila-input"
                        القيمة = {partnerAddress}
                        onChange={(e) => setPartnerAddress(e.target.value)}
                        العنصر النائب = {هل العربية؟ 'العنوان' : 'العنوان'}
                      />
                      <MobileCameraUploader
                        اللغة = {اللغة}
                        label={
                          isArabic
                            ؟ "صورة السجل التجاري"
                            : 'صورة مسجلة تجارياً'
                        }
                        folder="commercial-register"
                        القيمة = {صورة السجل التجاري}
                        onChange={setCommercialRegisterImage}
                      />
                      <MobileCameraUploader
                        اللغة = {اللغة}
                        التسمية={العربية؟ 'صورة البطاقة' : 'صورة بطاقة الهوية'}
                        folder="id-card"
                        القيمة = {idCardImage}
                        onChange={setIdCardImage}
                      />

                      {(partnerRole === 'courier' ||
                        partnerRole === 'delivery_company') && (
                        <>
                          <input
                            type="text"
                            مطلوب
                            className="tavila-input"
                            القيمة = {vehicleType}
                            onChange={(e) => setVehicleType(e.target.value)}
                            placeholder={
                              isArabic
                                ؟ 'نوع الوسيلة (موتوسيكل، سيارة، تروسكل، نقل)'
                                : 'نوع المركبة'
                            }
                          />
                          <MobileCameraUploader
                            اللغة = {اللغة}
                            label={
                              isArabic
                                ؟ 'صورة رخصة القيادة'
                                صورة رخصة القيادة:
                            }
                            folder="driver-license"
                            القيمة = {driverLicenseImage}
                            onChange={setDriverLicenseImage}
                          />
                          <MobileCameraUploader
                            اللغة = {اللغة}
                            label={
                              isArabic
                                ؟ 'صورة رخصة السيارة / السيارة'
                                صورة رخصة المركبة
                            }
                            folder="vehicle-license"
                            القيمة = {vehicleLicenseImage}
                            onChange={setVehicleLicenseImage}
                          />
                        </>
                      )}
                    </>
                  )}

                  <div className="tavila-code-banner">
                    <span>
                      {isArabic
                        ؟ `كود التفعيل المرسل: ${partnerActivationCode}`
                        : `رمز التفعيل: ${partnerActivationCode}`}
                    </span>
                    <زر
                      نوع "زر"
                      className="tavila-role-chip"
                      onClick={() =>
                        setPartnerActivationCode(generateActivationCode())
                      }
                    >
                      {عربي؟ 'تجديد الكود' : 'الرمز الجديد'}
                    </button>
                  </div>

                  <input
                    type="text"
                    className="tavila-input"
                    القيمة = {partnerCodeInput}
                    onChange={(e) => setPartnerCodeInput(e.target.value)}
                    placeholder={
                      isArabic
                        ؟ 'أدخل رمز التفعيل لتأكيد الاشتراك'
                        أدخل رمز التفعيل
                    }
                  />

                  <button type="submit" className="tavila-primary">
                    {partnerRole === 'call_center_partner'
                      ؟ isArabic
                        ؟ 'إرسال طلب للانضمام للمراجعة'
                        : 'تقديم طلب الشراكة للمراجعة'
                      : isArabic
                        ؟ 'تأكيد الاشتراك الشريك'
                        : 'تأكيد اشتراك الشريك'}
                  </button>
                </form>
              </>
            )}

            {bottomPanel === 'payment' && (
              <>
                <h2>
                  {عربي؟ 'وسائل الدفع المتاحة' : 'طرق الدفع المتاحة'}
                </h2>
                <div style={{ display: 'grid', gap: 6 }}>
                  {paymentMethodChoices.map((opt) => (
                    <زر
                      key={opt.id}
                      نوع "زر"
                      className={`tavila-payment-choice ${
                        إذا كانت قيمة selectedPaymentMethod تساوي قيمة opt.id، فسيتم اختيار 'selected'، وإلا فسيتم اختيار ''.
                      }`}
                      onClick={() => setSelectedPaymentMethod(opt.id)}
                    >
                      <span>{العربية؟ opt.ar : opt.en}</span>
                      <span>
                        {selectedPaymentMethod === opt.id ? '✓ مختار' : ''}
                      </span>
                    </button>
                  ))}
                </div>

                {(selectedPaymentMethod === 'visa' ||
                  selectedPaymentMethod === 'mastercard' ||
                  selectedPaymentMethod === 'meeza') && (
                  <div style={{ display: 'grid', gap: 6, marginTop: 8 }}>
                    <input
                      type="text"
                      className="tavila-input"
                      القيمة = {رقم بطاقة الدفع}
                      onChange={(e) => setPaymentCardNumber(e.target.value)}
                      العنصر النائب = {هل العربية؟ 'رقم البطاقة' : 'رقم البطاقة'}
                    />
                    <input
                      type="text"
                      className="tavila-input"
                      القيمة = {paymentCardExpiry}
                      onChange={(e) => setPaymentCardExpiry(e.target.value)}
                      placeholder={
                        isArabic
                          ؟ 'التاريخ انتهى (شهر/سنة)'
                          : تاريخ الانتهاء (شهر/سنة)
                      }
                    />
                  </div>
                )}

                {(selectedPaymentMethod === 'ewallet' ||
                  selectedPaymentMethod === 'instapay') && (
                  <input
                    type="tel"
                    className="tavila-input"
                    style={{ marginTop: 8 }}
                    القيمة = {walletOrInstapayPhone}
                    onChange={(e) => setWalletOrInstapayPhone(e.target.value)}
                    placeholder={
                      isArabic
                        ؟ 'رقم البنك أو إنستا باي'
                        : رقم المحفظة أو رقم الدفع الفوري
                    }
                  />
                )}

                {selectedPaymentMethod === 'other' && (
                  <input
                    type="text"
                    className="tavila-input"
                    style={{ marginTop: 8 }}
                    القيمة = {otherPaymentOptionText}
                    onChange={(e) => setOtherPaymentOptionText(e.target.value)}
                    placeholder={
                      isArabic
                        ؟ 'اكتب اللعبة الأخرى'
                        حدد خيار دفع آخر.
                    }
                  />
                )}

                <label>
                  style={{
                    العرض: 'block',
                    marginTop: 8,
                    حجم الخط: 11.5
                  }}
                >
                  <input
                    نوع="مربع اختيار"
                    checked={cardEnabledForLater}
                    onChange={(e) => setCardEnabledForLater(e.target.checked)}
                  />{' '}
                  {isArabic
                    ؟ 'حفظ وتفعيل طريقة الدفع لطلبات لاحقة'
                    : 'حفظ وتفعيل طريقة الدفع للطلبات اللاحقة'}
                </label>

                <زر
                  نوع "زر"
                  className="tavila-primary"
                  style={{ marginTop: 10 }}
                  onClick={() => setBottomPanel(null)}
                >
                  {isArabic
                    ؟ "حفظ وسيلة الدفع"
                    : 'حفظ طريقة الدفع'}
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {showSearchIcon && (
        <زر
          نوع "زر"
          className="tavila-floating-search"
          onClick={() => setShowSearch((open) => !open)}
          aria-label={translate(language, 'search')}
        >
          <Search size={17} />
        </button>
      )}

      {showSearch && (
        <div className="tavila-floating-search-panel">
          <GlobalProductSearch
            products={products}
            اللغة = {اللغة}
            onSelectProduct={selectProductFromSearch}
          />
        </div>
      )}

      <زر
        نوع "زر"
        className="tavila-top-btn"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label={translate(language, 'top')}
      >
        <ChevronUp size={18} />
      </button>

      <footer className="tavila-footer">
        <strong>TAVILA</strong> —{' '}
        {عربي؟ BRAND_SLOGAN_AR : BRAND_SLOGAN_EN}
        <div>
          {isArabic
            ؟ 'جميع الحقوق محفوظة لـ TAVILA ©'
            جميع الحقوق محفوظة لشركة TAVILA ©
        </div>
      </footer>

      <nav className="tavila-bottom-nav" aria-label="التنقل السفلي">
        <زر
          نوع "زر"
          className="tavila-nav-item active"
          onClick={goToHome}
        >
          <Home size={18} />
          <span>{translate(language, 'home')}</span>
        </button>

        <زر
          نوع "زر"
          className="tavila-nav-item"
          onClick={() => {
            setPanelFeedback('');
            setBottomPanel('payment');
          }}
        >
          <CreditCard size={18} />
          <span>{translate(language, 'payment')}</span>
        </button>

        <زر
          نوع "زر"
          className="tavila-nav-item"
          onClick={() => {
            إذا كان (isAuthorizedOwner && customerSub.isVerified) {
              setPendingOwnerRoleChoice('super_admin');
              setShowOwnerRoleConfirmation(true);
              إرجاع؛
            }
            إذا (
              authenticatedMemberRole &&
              authenticatedMemberRole !== 'customer'
            ) {
              setActiveRoleWorkspace(authenticatedMemberRole);
              إرجاع؛
            }
            setPanelFeedback('');
            setBottomPanel('account');
          }}
        >
          <User size={18} />
          <span>{translate(language, 'account')}</span>
        </button>

        <زر
          نوع "زر"
          className="tavila-nav-item cart-nav"
          onClick={() => setShowCart((open) => !open)}
        >
          <ShoppingCart size={18} />
          <span>
            {translate(language, 'cart')}
            {cartCount > 0 ? ` (${cartCount})` : ''}
          </span>
        </button>
      </nav>
    </div>
  );
}
