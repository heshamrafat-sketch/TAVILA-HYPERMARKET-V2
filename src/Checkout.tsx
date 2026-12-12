import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  MapPin,
  ShoppingBag,
  User,
  Truck,
  AlertTriangle,
  CheckCircle2,
  Home,
  Map,
  Building2,
  Zap
} from 'lucide-react';
import {
  profileAddressLine,
  readSavedProfile,
  saveProfile
} from './lib/savedProfile';
import {
  feeForAreaName,
  isAreaExcluded,
  normalizeAreaName,
  readDeliveryAreaRules,
  type DeliveryAreaRule
} from './lib/deliveryFeeRules';
import { formatDigits, formatMoneyDigits } from './lib/digits';
import { hasConfiguredSupabase, supabase } from './lib/supabase';
import type { DeliveryArea } from './lib/deliveryAreas';
import { checkCoupon } from './lib/offers';
import type { OfferRecord } from './lib/offers';
import type { SavedDeliveryProfile } from './lib/savedProfile';
import { matchGovernorateByName, readGeo, writeCustomerGeo } from './city/geo';
import { sessionOnlyGet } from './lib/sessionOnlyStorage';
import { readCustomerArea } from './location/customerArea';


export type CheckoutItem = {
  id: string;
  name: string;
  price: number | null;
  quantity: number;
  category?: string;
  commissionRate?: number;
  maxQuantity?: number;
  offerId?: string;
  merchantId?: string;
  merchantDraftId?: string;
  catalogProductId?: string;
};

export type CustomerLocation = {
  address: string;
  latitude: number | null;
  longitude: number | null;
  method: 'gps' | 'manual';
};

export type CheckoutSubmissionData = {
  customerName: string;
  phone: string;
  address: string;
  location: CustomerLocation | null;
  items: CheckoutItem[];
  subtotal: number;
  commissionTotal: number;
  serviceFee: number;
  deliveryFee: number;
  deliveryAreaId?: string;
  deliveryAreaName?: string | null;
  discount?: number;
  couponCode?: string;
  total: number;
};

export type CheckoutOrderResult = {
  ok: boolean;
  orderId?: string;
  message?: string;
};

type CheckoutProps = {
  items: CheckoutItem[];
  deliveryFee?: number | null;
  onBackToCart: () => void;
  onSubmitOrder: (
    data: CheckoutSubmissionData
  ) => Promise<CheckoutOrderResult | void> | CheckoutOrderResult | void;
};

// السعر دايمًا منزلتين، عشان ٩٩٫٩ ما تظهرش مكان ٩٩٫٩٠.
const money = (value: number) => `${formatMoneyDigits(value)} جنيه`;

const isValidPositivePrice = (price: number | null): price is number =>
  typeof price === 'number' && Number.isFinite(price) && price > 0;

const isValidPositiveQuantity = (qty: number): boolean =>
  typeof qty === 'number' && Number.isSafeInteger(qty) && qty > 0;

type AddressParts = {
  governorate: string;
  city: string;
  district: string;
  street: string;
  building: string;
  landmark: string;
};

const emptyAddress: AddressParts = {
  governorate: '',
  city: '',
  district: '',
  street: '',
  building: '',
  landmark: ''
};

export default function Checkout({
  items,
  deliveryFee: deliveryFeeOverride = null,
  onBackToCart,
  onSubmitOrder
}: CheckoutProps) {
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [addressParts, setAddressParts] = useState<AddressParts>(emptyAddress);
  // منطقة التوصيل بتبدأ من المكان اللي العميل اختاره من الشريط، لو موجود.
  const [areaId, setAreaId] = useState<string>(() => {
    const chosen = readCustomerArea();
    if (!chosen) return '';
    const geo = readGeo();
    const city = geo.cities.find((item) => item.id === chosen.cityId);
    const district = city?.districts.find((item) => item.id === chosen.districtId);
    // اسم المنطقة مؤقتاً: بيتحوّل لمعرّف منطقة توصيل أول ما القايمة تتحمّل.
    return district ? `name:${district.name}` : '';
  });
  const [location, setLocation] = useState<CustomerLocation | null>(null);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedOrderId, setConfirmedOrderId] = useState<string | null>(null);
  const [savedProfile, setSavedProfile] = useState<SavedDeliveryProfile | null>(
    null
  );
  const [editingDetails, setEditingDetails] = useState(true);
  const [rememberDetails, setRememberDetails] = useState(true);
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{
    offer: OfferRecord;
    discount: number;
  } | null>(null);
  const [couponNote, setCouponNote] = useState('');

  useEffect(() => {
    const profile = readSavedProfile();
    if (profile) {
      setSavedProfile(profile);
      setCustomerName(profile.name);
      setPhone(profile.phone);
      setAddressParts({
        governorate: profile.governorate,
        city: profile.city,
        district: profile.district,
        street: profile.street,
        building: profile.building,
        landmark: profile.landmark
      });
      // عنوان محفوظ بمنطقة موجودة في القائمة: نختارها لوحدنا بدل ما نطلب منه يعيد الاختيار.
      // بس منطقة رسومها متحددة: منطقة من غير رسوم مش بتتختار لوحدها.
      // بنسيب الاختيار يتحدد من قواعد السيرفر بعد ما تتحمّل (شوف الـeffect تحت).
      if (profile.district.trim()) setAreaId(`name:${profile.district.trim()}`);
      if (profile.latitude !== null && profile.longitude !== null) {
        setLocation({
          address: profileAddressLine(profile),
          latitude: profile.latitude,
          longitude: profile.longitude,
          method: 'gps'
        });
      }
      // العميل اللي عنده عنوان محفوظ يبدأ على الملخص: خطوة واحدة للاعتماد.
      setEditingDetails(false);
    }
  }, []);

  useEffect(() => {
    // إحداثيات العميل في الذاكرة للجلسة دي بس، مش على الجهاز.
    try {
      const saved = sessionOnlyGet('tavila-customer-location');
      if (saved) {
        const parsed = JSON.parse(saved) as CustomerLocation;
        setLocation((current) => current ?? parsed);
        // Preserve the saved location coordinates. The customer can enter
        // the address into the separate fields below without mislabeling it.
      }
    } catch {
      setLocation((current) => current);
    }
  }, []);

  const updateAddress = (field: keyof AddressParts, value: string) => {
    setAddressParts((current) => ({ ...current, [field]: value }));
    if (error) setError('');
  };

  const cleanAddress = useMemo(
    () =>
      [
        addressParts.governorate && `المحافظة: ${addressParts.governorate.trim()}`,
        addressParts.city && `المدينة: ${addressParts.city.trim()}`,
        addressParts.district && `الحي/المنطقة: ${addressParts.district.trim()}`,
        addressParts.street && `الشارع: ${addressParts.street.trim()}`,
        addressParts.building && `رقم العقار: ${addressParts.building.trim()}`,
        addressParts.landmark && `علامة مميزة: ${addressParts.landmark.trim()}`
      ]
        .filter(Boolean)
        .join('، '),
    [addressParts]
  );

  const hasInvalidItem = useMemo(() => {
    if (!Array.isArray(items) || items.length === 0) return true;
    return items.some((item) => {
      if (!isValidPositiveQuantity(item.quantity)) return true;
      return (
        typeof item.maxQuantity === 'number' &&
        Number.isFinite(item.maxQuantity) &&
        item.quantity > item.maxQuantity
      );
    });
  }, [items]);

  const pendingItems = useMemo(
    () => items.filter((item) => !isValidPositivePrice(item.price)),
    [items]
  );
  const hasPendingOrInvalidPrices = pendingItems.length > 0;

    const subtotal = useMemo(() => {
    if (hasPendingOrInvalidPrices) return null;

    return items.reduce(
      (sum, item) =>
        sum + (item.price as number) * item.quantity,
      0
    );
  }, [items, hasPendingOrInvalidPrices]);

  const commissionTotal = useMemo(() => {
    if (subtotal === null) return null;

    return Number(
      items
        .reduce((sum, item) => {
          const itemValue = (item.price as number) * item.quantity;
          const rate = item.commissionRate ?? 0;
          const itemCommission = (itemValue * rate) / 100;

          return sum + Number(itemCommission.toFixed(2));
        }, 0)
        .toFixed(2)
    );
  }, [items, subtotal]);

  // رسوم الخدمة بتتحسب على السيرفر بنفس دالة الطلب (١٠ جنيه لكل وحدة سعرها
  // أكتر من ١٠٠)، فالرقم اللي بيظهر هنا هو نفسه اللي بيتسجل في الطلب.
  const [serviceFee, setServiceFee] = useState<number | null>(null);
  const [serviceFeeUnits, setServiceFeeUnits] = useState(0);
  const [serviceFeePerUnit, setServiceFeePerUnit] = useState(10);
  // مفتاح ثابت للسلة: لو الكميات والأسعار ما اتغيرتش، مفيش نداء جديد للسيرفر
  // حتى لو المصفوفة نفسها اتعملت من جديد في كل رسمة.
  const itemsKey = useMemo(
    () =>
      items
        .map((item) => `${item.id}:${item.quantity}:${typeof item.price === 'number' ? item.price : 'x'}`)
        .join('|'),
    [items]
  );
  const itemsRef = useRef(items);
  itemsRef.current = items;
  useEffect(() => {
    if (!hasConfiguredSupabase) {
      setServiceFee(0);
      return;
    }
    let alive = true;
    const payload = itemsRef.current.map((item) => ({
      unit_price: typeof item.price === 'number' ? item.price : 0,
      quantity: item.quantity
    }));
    void supabase
      .rpc('service_fee_preview', { p_items: payload })
      .then(({ data, error }) => {
        if (!alive) return;
        if (error || !data) {
          setServiceFee(null);
          return;
        }
        const row = data as { service_fee?: number; units?: number; per_unit?: number };
        setServiceFee(Number(row.service_fee ?? 0));
        setServiceFeeUnits(Number(row.units ?? 0));
        setServiceFeePerUnit(Number(row.per_unit ?? 10));
      });
    return () => {
      alive = false;
    };
  }, [itemsKey]);

  const couponDiscount = appliedCoupon ? appliedCoupon.discount : 0;

  // الرسوم الرسمية من السيرفر: هي اللي بتتخصم، مش الرقم المكتوب في المتصفح.
  const [feeRules, setFeeRules] = useState<DeliveryAreaRule[]>([]);
  const [feeRulesLoaded, setFeeRulesLoaded] = useState(false);
  useEffect(() => {
    let alive = true;
    void readDeliveryAreaRules().then((result) => {
      if (!alive) return;
      setFeeRules(result.rules);
      setFeeRulesLoaded(true);
    });
    return () => {
      alive = false;
    };
  }, []);

  // الرسوم بتيجي من منطقة التوصيل اللي العميل اختارها، أو مجاناً فوق الحد.
  // لو الاختيار جاي من شريط المكان، بنطابق اسم المنطقة مع منطقة توصيل حقيقية
  // مرة واحدة بعد ما القايمة تتحمّل، وبعدها المعرّف هو اللي بيمشي.
  useEffect(() => {
    if (!areaId.startsWith('name:')) return;
    // نفس التنضيف اللي في القواعد: «حي الضواحي» و«مدينة بورفؤاد» بيوصلوا
    // لـ«الضواحي» و«بورفؤاد». المطابقة بعد كده بالاسم الكامل بالظبط.
    const wanted = normalizeAreaName(areaId.slice(5));
    const pool = feeRules
      .filter((rule) => rule.areaName !== null)
      .map((rule) => ({ id: `rule:${rule.areaName}`, name: rule.areaName as string }));
    // مطابقة بالاسم بالظبط بس. مفيش «يحتوي على» هنا: «شرق بورسعيد» ممنوعة من
    // التوصيل و«الشرق» بـ35، فأي تسامح بينهم بياخد فلوس من العميل غلط.
    const match = pool.find((area) => normalizeAreaName(area.name) === wanted);
    // مفيش قاعدة للمنطقة: بنسيب الاختيار فاضي بدل ما نفترض منطقة أو سعر.
    setAreaId(match ? match.id : '');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [feeRules]);

  // قايمة الاختيار بتيجي من قواعد السيرفر، والمتصفح بديل وقت التحميل بس.
  const serverAreaChoices = feeRules
    .filter((rule) => rule.areaName !== null)
    .map((rule) => ({
      id: `rule:${rule.areaName}`,
      name: rule.areaName as string,
      fee: rule.flatFee
    }));
  // القايمة بتيجي من قواعد السيرفر بس (list_delivery_areas). قايمة المدينة في
  // geo.ts بتفضل لخريطة العنوان والمندوب، ومش بتغذّي اختيار المنطقة هنا،
  // عشان بورفؤاد ما تظهرش مرتين (مدينة ومنطقة).
  const areaChoices: { id: string; name: string; fee: number | null }[] =
    serverAreaChoices;

  const selectedArea = areaChoices.find((area) => area.id === areaId) ?? null;
  // الرسوم بقت لكل منطقة لوحدها: مفيش رقم افتراضي، ومفيش منطقة ممنوعة
  // بتتختار. منطقة بدون قاعدة = مفيش سعر، والطلب بيترفض.
  const ruleFee = selectedArea
    ? feeForAreaName(feeRules, selectedArea.name)
    : null;
  const selectedIsExcluded = selectedArea
    ? isAreaExcluded(feeRules, selectedArea.name)
    : false;
  const deliveryFee =
    typeof deliveryFeeOverride === 'number' ? deliveryFeeOverride : ruleFee;

  const hasValidDeliveryFee =
    typeof deliveryFee === 'number' &&
    Number.isFinite(deliveryFee) &&
    deliveryFee >= 0;

  // مفيش حد أدنى للطلب: السلة الفاضية بس هي اللي بتمنع الإتمام.
  const isBelowMinimumOrder = subtotal === null;

  const finalTotal =
    subtotal !== null &&
    commissionTotal !== null &&
    serviceFee !== null &&
    hasValidDeliveryFee
      ? Math.max(
          0,
          subtotal + commissionTotal + (serviceFee as number) + deliveryFee - couponDiscount
        )
      : null;
    const canSubmitOrder =
    !isSubmitting &&
    items.length > 0 &&
    !hasInvalidItem &&
    !hasPendingOrInvalidPrices &&
    !isBelowMinimumOrder &&
    feeRulesLoaded &&
    hasValidDeliveryFee &&
    finalTotal !== null;

  const handleSubmit = async () => {
    if (isSubmitting) return;
    // مفيش إرسال لمنطقة ممنوعة أو بدون سعر، حتى لو الاختيار وصل بالكود.
    if (!selectedArea || selectedIsExcluded || ruleFee === null) {
      setError(
        selectedIsExcluded
          ? 'مفيش توصيل للمنطقة دي. اختار منطقة تانية.'
          : 'اختر منطقة توصيل متاحة قبل تأكيد الطلب.'
      );
      return;
    }
    setError('');
    setConfirmedOrderId(null);

    if (items.length === 0) {
      setError('سلة التسوق فارغة. أضف منتجات صالحة قبل إتمام الطلب.');
      return;
    }
    if (hasInvalidItem) {
      setError('توجد كميات غير صالحة أو تتجاوز المخزون المتاح. يرجى مراجعة السلة.');
      return;
    }
    if (hasPendingOrInvalidPrices) {
      setError('لا يمكن تأكيد الطلب لوجود منتجات بسعر معلق أو غير محدد نهائيًا.');
      return;
    }
    if (subtotal === null) {
      setError('مفيش منتجات بسعر معروف في السلة، فمش ممكن نحسب الطلب.');
      return;
    }
    if (!hasValidDeliveryFee || finalTotal === null) {
      setError(
        areaChoices.length === 0
          ? 'لسه مفيش مناطق توصيل متسجلة في اللوحة، فمش ممكن نحسب رسوم التوصيل. تواصل مع الإدارة.'
          : selectedArea && selectedArea.fee === null
            ? 'الإدارة لسه ما حددتش رسوم التوصيل للمنطقة دي، فمش ممكن نأكد الطلب عليها.'
            : 'اختر منطقة التوصيل عشان نحسب رسوم التوصيل قبل تأكيد الطلب.'
      );
      return;
    }

    const cleanName = customerName.trim();
    const cleanPhone = phone.trim();

    if (!cleanName) {
      setError('من فضلك اكتب اسم المستلم.');
      return;
    }
    if (!/^01[0125][0-9]{8}$/.test(cleanPhone)) {
      setError('من فضلك اكتب رقم هاتف مصري صحيح مكونًا من ١١ رقمًا.');
      return;
    }
    if (!addressParts.city.trim() || !addressParts.street.trim() ||
        !addressParts.building.trim()) {
      setError('يرجى استكمال المدينة والشارع ورقم العقار على الأقل.');
      return;
    }
    if (!selectedArea) {
      setError(
        areaChoices.length === 0
          ? 'لسه مفيش مناطق توصيل متسجلة في اللوحة، فمش ممكن نحسب رسوم التوصيل. تواصل مع الإدارة.'
          : 'اختر منطقة التوصيل عشان نحسب رسوم التوصيل.'
      );
      return;
    }

    setIsSubmitting(true);

    if (rememberDetails) {
      const stored = saveProfile({
        name: cleanName,
        phone: cleanPhone,
        governorate: addressParts.governorate.trim(),
        city: addressParts.city.trim(),
        district: selectedArea ? selectedArea.name : addressParts.district.trim(),
        street: addressParts.street.trim(),
        building: addressParts.building.trim(),
        landmark: addressParts.landmark.trim(),
        latitude: location?.latitude ?? null,
        longitude: location?.longitude ?? null
      });
      if (stored) setSavedProfile(stored);
    }

    try {
          const result = await onSubmitOrder({
        customerName: cleanName,
        phone: cleanPhone,
        address: cleanAddress,
        location,
        items,
        subtotal,
        commissionTotal: commissionTotal as number,
        serviceFee: serviceFee as number,
        deliveryFee,
        deliveryAreaId: selectedArea ? selectedArea.id : '',
        deliveryAreaName: selectedArea ? selectedArea.name : null,
        discount: couponDiscount,
        couponCode: appliedCoupon ? appliedCoupon.offer.code : '',
        total: finalTotal
      });

      if (result && result.ok === false) {
        setError(result.message || 'تعذر تأكيد تسجيل الطلب. يرجى المحاولة مرة أخرى.');
        return;
      }
      if (result && result.orderId) setConfirmedOrderId(result.orderId);
    } catch {
      setError('حدث خطأ أثناء إرسال الطلب. لم يتم تأكيد الطلب قبل نجاح الحفظ.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const fieldStyle: React.CSSProperties = {
    width: '100%',
    minWidth: 0,
    boxSizing: 'border-box',
    padding: '13px 14px',
    border: '1px solid #e5e7eb',
    borderRadius: 12,
    background: '#fff',
    color: '#202820',
    fontSize: 15,
    lineHeight: 1.5,
    outlineColor: '#14532d'
  };

  const labelStyle: React.CSSProperties = {
    display: 'block',
    color: '#374151',
    fontSize: 14,
    fontWeight: 700,
    marginTop: 13
  };

  const sectionStyle: React.CSSProperties = {
    background: '#fff',
    border: '1px solid #edf0eb',
    borderRadius: 18,
    padding: '18px 16px',
    marginBottom: 15,
    boxShadow: '0 5px 18px rgba(20, 83, 45, 0.045)'
  };

  const sectionTitleStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    gap: 9,
    color: '#183f2b',
    fontSize: 19,
    fontWeight: 800,
    margin: '0 0 8px'
  };

  // المحافظة والمدينة مش حقول كتابة: بييجوا من اختيار المكان نفسه، عشان ما
  // يتعارضوش مع منطقة التوصيل اللي تحتهم.
  const areaChoice = readCustomerArea();
  const areaGeo = readGeo();
  const areaCity = areaChoice ? areaGeo.cities.find((item) => item.id === areaChoice.cityId) : null;
  const areaGovernorate = areaChoice
    ? areaGeo.governorates.find((item) => item.id === areaChoice.governorateId)
    : null;

  const derivedField = (label: string, value: string, icon?: React.ReactNode) => (
    <label style={labelStyle}>
      <span style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 7 }}>
        {icon}
        {label}
      </span>
      <input
        value={value}
        readOnly
        disabled
        style={{ ...fieldStyle, background: '#f8f5f1', color: '#57534e' }}
      />
    </label>
  );

  // نفس الاختيار بيملأ بيانات العنوان اللي الطلب بيتسجل بيها، فالتحقق ما يفشلش
  // بسبب حقل بقى مش للكتابة.
  useEffect(() => {
    if (!areaChoice) return;
    const govName = areaGovernorate?.name ?? '';
    const cityName = areaCity?.name ?? '';
    if (govName && addressParts.governorate !== govName) updateAddress('governorate', govName);
    if (cityName && addressParts.city !== cityName) updateAddress('city', cityName);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [areaChoice?.governorateId, areaChoice?.cityId, areaGovernorate?.name, areaCity?.name]);

  const addressField = (
    field: keyof AddressParts,
    label: string,
    placeholder: string,
    icon?: React.ReactNode
  ) => (
    <label style={labelStyle}>
      <span style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 7 }}>
        {icon}
        {label}
      </span>
      <input
        value={addressParts[field]}
        onChange={(e) => updateAddress(field, e.target.value)}
        placeholder={placeholder}
        disabled={isSubmitting}
        autoComplete="off"
        style={fieldStyle}
      />
    </label>
  );

  return (
    <main
      id="checkout"
      dir="rtl"
      style={{
        width: '100%',
        maxWidth: 760,
        boxSizing: 'border-box',
        margin: '0 auto',
        padding: '18px 14px 34px',
        color: '#242824',
        background: '#fffaf5',
        minHeight: '100%'
      }}
    >
      <div style={{ display: 'flex', gap: 9, marginBottom: 18 }}>
        <button
          type="button"
          onClick={onBackToCart}
          disabled={isSubmitting}
          style={{
            flex: 1,
            minHeight: 46,
            border: '1px solid #14532d',
            borderRadius: 12,
            color: '#14532d',
            background: '#fff',
            fontWeight: 800,
            fontSize: 14,
            cursor: isSubmitting ? 'not-allowed' : 'pointer'
          }}
        >
          <ArrowRight size={16} style={{ verticalAlign: 'middle' }} /> العودة للسلة
        </button>
        <button
          type="button"
          disabled={isSubmitting}
          onClick={() => {
            window.history.pushState({}, '', '/');
            window.dispatchEvent(new PopStateEvent('popstate'));
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          style={{
            flex: 1,
            minHeight: 46,
            border: '1px solid #fed7aa',
            borderRadius: 12,
            color: '#c2410c',
            background: '#fff7ed',
            fontWeight: 800,
            fontSize: 14,
            cursor: isSubmitting ? 'not-allowed' : 'pointer'
          }}
        >
          القائمة الرئيسية
        </button>
      </div>

      <header style={{ margin: '8px 2px 20px' }}>
        <div style={{ color: '#c2410c', fontSize: 12, fontWeight: 800, marginBottom: 7 }}>
          TAVILA
        </div>
        <h1 style={{ color: '#14532d', fontSize: 'clamp(23px, 6vw, 32px)', lineHeight: 1.35, margin: 0, fontWeight: 900 }}>
          إتمام الطلب
        </h1>
        <p style={{ color: '#737373', fontSize: 14, lineHeight: 1.8, margin: '7px 0 0' }}>
          راجع المنتجات وأكمل بيانات الاستلام قبل اعتماد الطلب.
        </p>
        <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginTop: 15 }}>
          <span style={{ width: 26, height: 5, borderRadius: 8, background: '#f97316' }} />
          <span
            style={{
              flex: 1,
              height: 5,
              borderRadius: 8,
              background: editingDetails ? '#e5e7eb' : '#f97316'
            }}
          />
          <span
            style={{
              flex: 1,
              height: 5,
              borderRadius: 8,
              background: editingDetails ? '#e5e7eb' : '#f97316'
            }}
          />
          <small style={{ color: '#777', whiteSpace: 'nowrap' }}>
            {editingDetails ? 'مراجعة البيانات' : 'خطوة واحدة للاعتماد'}
          </small>
        </div>
      </header>

      {editingDetails ? (
        <>
      <section style={sectionStyle}>
        <h2 style={sectionTitleStyle}><User size={21} color="#14532d" /> بيانات المستلم</h2>
        <label style={labelStyle}>
          الاسم بالكامل
          <input
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="اكتب اسم المستلم"
            autoComplete="name"
            disabled={isSubmitting}
            style={{ ...fieldStyle, marginTop: 7 }}
          />
        </label>
        <label style={labelStyle}>
          رقم الهاتف
          <input
            type="tel"
            inputMode="numeric"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="01xxxxxxxxx"
            autoComplete="tel"
            disabled={isSubmitting}
            style={{ ...fieldStyle, marginTop: 7, direction: 'ltr', textAlign: 'right' }}
          />
        </label>
      </section>

      <section style={sectionStyle}>
        <h2 style={sectionTitleStyle}><MapPin size={21} color="#14532d" /> عنوان التوصيل</h2>
        <p style={{ color: '#777', fontSize: 13, lineHeight: 1.7, margin: '0 0 7px' }}>
          أدخل تفاصيل العنوان لتسهيل وصول الطلب إليك.
        </p>
        {areaChoice ? (
          <>
            {derivedField('المحافظة', areaGovernorate?.name ?? '', <MapPin size={15} color="#66806d" />)}
            {derivedField('المدينة أو المركز', areaCity?.name ?? '', <Building2 size={15} color="#66806d" />)}
          </>
        ) : (
          <>
            {addressField('governorate', 'المحافظة', 'مثال: بورسعيد', <MapPin size={15} color="#66806d" />)}
            {addressField('city', 'المدينة أو المركز', 'مثال: مدينة بورسعيد', <Building2 size={15} color="#66806d" />)}
          </>
        )}
        <label style={labelStyle}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 7 }}>
            <MapPin size={15} color="#66806d" />
            منطقة التوصيل
          </span>
          <select
            value={areaId}
            onChange={(e) => {
              const nextId = e.target.value;
              setAreaId(nextId);
              const area = areaChoices.find((row) => row.id === nextId) || null;
              updateAddress('district', area ? area.name : '');
            }}
            disabled={isSubmitting || areaChoices.length === 0}
            style={fieldStyle}
          >
            <option value="">
              {areaChoices.length === 0 ? 'لسه مفيش مناطق متسجلة' : 'اختر منطقتك'}
            </option>
            {areaChoices.map((area) => {
              const optionFee = feeForAreaName(feeRules, area.name);
              const excluded = isAreaExcluded(feeRules, area.name);
              return (
                <option
                  key={area.id}
                  value={area.id}
                  disabled={optionFee === null || excluded}
                >
                  {excluded
                    ? `${area.name} — مفيش توصيل`
                    : optionFee === null
                      ? `${area.name} — الرسوم لسه متحددتش`
                      : `${area.name} — ${money(optionFee)}`}
                </option>
              );
            })}
          </select>
          <span style={{ display: 'block', marginTop: 6, fontSize: 12, lineHeight: 1.7, color: '#8a6a3f' }}>
            {areaChoices.length === 0
              ? 'الإدارة لسه مضافتش مناطق التوصيل، فمش ممكن نحسب الرسوم دلوقتي.'
              : selectedArea &&
                  feeForAreaName(feeRules, selectedArea.name) === null
                ? 'الإدارة لسه ما حددتش رسوم التوصيل للمنطقة دي، فمش ممكن نأكد الطلب عليها. اختار منطقة تانية أو كلّم الإدارة.'
                : selectedArea
                  ? `رسوم التوصيل ${money(deliveryFee as number)}.`
                  : 'الرسوم بتتحدد من المنطقة، عشان كده لازم تختارها قبل التأكيد.'}
            {areaChoices.length > 0 && !selectedArea
              ? ' لو منطقتك مش موجودة، اكتب اسمها في علامة مميزة والفريق هيتواصل معاك.'
              : ''}
          </span>
        </label>
        {addressField('street', 'اسم الشارع', 'اسم الشارع')}
        {addressField('building', 'رقم العقار / العمارة', 'رقم العقار أو اسم العمارة', <Home size={15} color="#66806d" />)}
        {addressField('landmark', 'علامة مميزة (اختياري)', 'بجوار مسجد أو مدرسة أو محل معروف')}
        <label
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: 8,
            marginTop: 13,
            padding: '10px 11px',
            borderRadius: 10,
            background: '#f0fdf4',
            border: '1px solid #bbf7d0',
            color: '#14532d',
            fontSize: 13,
            fontWeight: 700,
            lineHeight: 1.7,
            cursor: 'pointer'
          }}
        >
          <input
            type="checkbox"
            checked={rememberDetails}
            onChange={(event) => setRememberDetails(event.target.checked)}
            disabled={isSubmitting}
            style={{ marginTop: 3, accentColor: '#14532d' }}
          />
          <span>
            احفظ الاسم والرقم والعنوان للطلب القادم (الطلب الجاي هيبقى بضغطة).
          </span>
        </label>
        {location?.latitude !== null &&
        location?.latitude !== undefined &&
        location?.longitude !== null &&
        location?.longitude !== undefined ? (
          <p style={{ color: '#166534', background: '#f0fdf4', padding: 11, borderRadius: 10, fontSize: 13, lineHeight: 1.7, margin: '14px 0 0' }}>
            <MapPin size={15} style={{ verticalAlign: 'middle' }} /> تم حفظ إحداثيات موقع التوصيل.
          </p>
        ) : (
          <p style={{ color: '#9a3412', background: '#fff7ed', padding: 11, borderRadius: 10, fontSize: 13, lineHeight: 1.7, margin: '14px 0 0' }}>
            لم يتم حفظ إحداثيات الموقع بعد. يمكنك إكمال العنوان يدويًا.
          </p>
        )}
      </section>

        </>
      ) : (
        <section
          style={{
            ...sectionStyle,
            borderColor: '#bbf7d0',
            background: '#f7fdf9'
          }}
        >
          <h2 style={sectionTitleStyle}>
            <Zap size={20} color="#ea580c" /> طلب في خطوة واحدة
          </h2>
          <div
            style={{
              display: 'flex',
              gap: 10,
              alignItems: 'flex-start',
              marginTop: 6
            }}
          >
            <MapPin size={17} color="#14532d" style={{ flexShrink: 0, marginTop: 3 }} />
            <div style={{ minWidth: 0 }}>
              <strong style={{ display: 'block', fontSize: 14.5, lineHeight: 1.7 }}>
                {customerName}
                {phone ? ` • ${phone}` : ''}
              </strong>
              <span style={{ color: '#6b7280', fontSize: 12.5, lineHeight: 1.8 }}>
                {cleanAddress || 'العنوان المحفوظ'}
              </span>
            </div>
          </div>
          <p style={{ color: '#6b7280', fontSize: 12, lineHeight: 1.8, margin: '10px 0 0' }}>
            دي بياناتك المحفوظة من طلب سابق على المتصفح ده. راجع المنتجات
            والإجمالي تحت واضغط اعتماد الطلب، أو عدّل البيانات الأول.
          </p>
          <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => setEditingDetails(true)}
              style={{
                flex: 1,
                minWidth: 140,
                minHeight: 42,
                border: '1px solid #14532d',
                borderRadius: 11,
                background: '#fff',
                color: '#14532d',
                fontWeight: 800,
                fontSize: 13.5
              }}
            >
              تعديل الاسم أو العنوان
            </button>
            <button
              type="button"
              onClick={() => {
                setEditingDetails(true);
                setRememberDetails(false);
              }}
              style={{
                flex: 1,
                minWidth: 140,
                minHeight: 42,
                border: '1px solid #fed7aa',
                borderRadius: 11,
                background: '#fff7ed',
                color: '#c2410c',
                fontWeight: 800,
                fontSize: 13.5
              }}
            >
              عنوان جديد لمرة واحدة
            </button>
          </div>
        </section>
      )}

      <section style={sectionStyle}>
        <h2 style={sectionTitleStyle}><ShoppingBag size={21} color="#14532d" /> تفاصيل المنتجات</h2>
        {items.length === 0 ? (
          <p style={{ color: '#777', fontSize: 14 }}>لا توجد منتجات في السلة حاليًا.</p>
        ) : (
          items.map((item) => {
            const validPrice = isValidPositivePrice(item.price);
            const exceedsStock =
              typeof item.maxQuantity === 'number' &&
              Number.isFinite(item.maxQuantity) &&
              item.quantity > item.maxQuantity;
            return (
              <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, padding: '13px 0', borderBottom: '1px solid #f0f0f0' }}>
                <div style={{ minWidth: 0 }}>
                  <strong style={{ display: 'block', fontSize: 15, lineHeight: 1.6 }}>{item.name}</strong>
                  <span style={{ color: '#777', fontSize: 12 }}>
                    الكمية: {item.quantity}
                    {exceedsStock && typeof item.maxQuantity === 'number'
                      ? ` (المتاح: ${item.maxQuantity})`
                      : ''}
                  </span>
                </div>
                <strong style={{ color: '#14532d', fontSize: 14, whiteSpace: 'nowrap' }}>
                  {!validPrice ? 'حسب سعر اليوم' : money((item.price as number) * item.quantity)}
                </strong>
              </div>
            );
          })
        )}
     </section>
      <section style={sectionStyle}>
        <h2 style={sectionTitleStyle}>ملخص الفاتورة</h2>

        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, marginTop: 14, fontSize: 14 }}>
          <span>قيمة المنتجات</span>
          <strong>{subtotal === null ? 'غير محدد' : money(subtotal)}</strong>
        </div>

        <p
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 5,
            margin: '7px 0 0',
            fontSize: 11.5,
            fontWeight: 700,
            lineHeight: 1.7,
            color: isBelowMinimumOrder ? '#9a3412' : '#166534'
          }}
        >
          {isBelowMinimumOrder ? (
            <AlertTriangle size={13} />
          ) : (
            <CheckCircle2 size={13} />
          )}
          {isBelowMinimumOrder
            ? 'السلة فاضية أو من غير سعر معروف، فمش ممكن نحسب الطلب.'
            : 'مفيش حد أدنى للطلب، والسلة جاهزة للإتمام.'}
        </p>

        {commissionTotal !== 0 && (
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, marginTop: 14, fontSize: 14 }}>
            <span>عمولة TAVILA حسب فئات المنتجات</span>
            <strong>
              {commissionTotal === null
                ? 'غير محدد'
                : money(commissionTotal)}
            </strong>
          </div>
        )}

        {hasPendingOrInvalidPrices && (
          <p style={{ color: '#9a3412', background: '#fff7ed', padding: 11, borderRadius: 10, lineHeight: 1.7, marginTop: 13, fontSize: 13 }}>
            <AlertTriangle size={16} style={{ verticalAlign: 'middle' }} /> توجد منتجات لم يحدد سعرها نهائيًا. لا يمكن تأكيد الطلب قبل تحديد السعر.
          </p>
        )}

        <div
          style={{
            marginTop: 14,
            border: '1px dashed #f1e5dc',
            borderRadius: 12,
            padding: '10px 11px',
            background: '#fffdfb'
          }}
        >
          <div style={{ fontSize: 12.5, fontWeight: 900, color: '#14532d' }}>
            كوبون خصم
          </div>
          <div style={{ display: 'flex', gap: 6, marginTop: 7 }}>
            <input
              type="text"
              value={couponInput}
              onChange={(event) => setCouponInput(event.target.value)}
              placeholder="اكتب كود الكوبون"
              dir="ltr"
              style={{
                flex: 1,
                minWidth: 0,
                padding: '11px 12px',
                borderRadius: 11,
                border: '1px solid #e5e7eb',
                background: '#fff',
                color: '#252525',
                fontSize: 13.5,
                fontWeight: 800
              }}
            />
            <button
              type="button"
              onClick={() => {
                if (subtotal === null) {
                  setCouponNote('لازم أسعار المنتجات تتحدد الأول.');
                  return;
                }
                const result = checkCoupon(couponInput, subtotal);
                if (!result.ok) {
                  setAppliedCoupon(null);
                  setCouponNote(result.message);
                  return;
                }
                setAppliedCoupon({
                  offer: result.offer,
                  discount: result.discount
                });
                setCouponNote(
                  `تم تطبيق ${result.offer.label} — خصم ${money(result.discount)}`
                );
              }}
              style={{
                padding: '11px 14px',
                borderRadius: 11,
                border: 'none',
                background: '#14532d',
                color: '#fff',
                fontSize: 12.5,
                fontWeight: 900
              }}
            >
              تطبيق
            </button>
          </div>
          {appliedCoupon && (
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 8,
                marginTop: 8,
                fontSize: 11.5,
                fontWeight: 800,
                color: '#166534'
              }}
            >
              <span dir="ltr">{appliedCoupon.offer.code}</span>
              <button
                type="button"
                onClick={() => {
                  setAppliedCoupon(null);
                  setCouponInput('');
                  setCouponNote('تم إلغاء الكوبون.');
                }}
                style={{
                  padding: '5px 9px',
                  borderRadius: 9,
                  border: '1px solid #fca5a5',
                  background: '#fef2f2',
                  color: '#b91c1c',
                  fontSize: 11,
                  fontWeight: 800
                }}
              >
                إلغاء الكوبون
              </button>
            </div>
          )}
          {couponNote && (
            <p
              role={appliedCoupon ? undefined : 'alert'}
              style={{
                margin: '7px 0 0',
                fontSize: 11.5,
                lineHeight: 1.7,
                color: appliedCoupon ? '#166534' : '#b91c1c',
                fontWeight: 700
              }}
            >
              {couponNote}
            </p>
          )}
        </div>

        {couponDiscount > 0 && (
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              gap: 10,
              marginTop: 14,
              fontSize: 14,
              color: '#166534'
            }}
          >
            <span>
              خصم الكوبون
              {appliedCoupon ? ` (${appliedCoupon.offer.code})` : ''}
            </span>
            <strong>- {money(couponDiscount)}</strong>
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, marginTop: 14, fontSize: 14 }}>
          <span>رسوم الخدمة</span>
          <strong>{serviceFee === null ? 'غير محدد' : money(serviceFee)}</strong>
        </div>
        <p style={{ margin: '4px 0 0', fontSize: 11, color: '#777', lineHeight: 1.7 }}>
          {serviceFeeUnits > 0
            ? `${formatMoneyDigits(serviceFeePerUnit)} جنيه عن كل وحدة سعرها أكتر من 100 جنيه (${formatDigits(serviceFeeUnits, 'ar')} وحدة في السلة).`
            : `مفيش رسوم خدمة على السلة دي. بقت ${formatMoneyDigits(serviceFeePerUnit)} جنيه عن كل وحدة سعرها أكتر من 100 جنيه.`}
        </p>

        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, marginTop: 14, fontSize: 14 }}>
          <span><Truck size={16} style={{ verticalAlign: 'middle' }} /> رسوم التوصيل</span>
          <strong style={{ textAlign: 'left', maxWidth: '60%' }}>
            {hasValidDeliveryFee
              ? money(deliveryFee as number)
              : areaChoices.length === 0
                ? 'هتتأكد من الفريق — لسه مفيش مناطق متسجلة'
                : selectedIsExcluded
                  ? 'مفيش توصيل للمنطقة دي'
                  : selectedArea &&
                      feeForAreaName(feeRules, selectedArea.name) === null
                    ? 'لسه متحددتش للمنطقة دي'
                  : 'اختر منطقة التوصيل'}
          </strong>
        </div>

        <div style={{ borderTop: '1px solid #e5e7eb', marginTop: 16, paddingTop: 15, display: 'flex', justifyContent: 'space-between', gap: 10, color: '#14532d', fontSize: 16, fontWeight: 900 }}>
          <span>الإجمالي النهائي</span>
          <strong style={{ textAlign: 'left', maxWidth: '62%' }}>
            {finalTotal !== null ? money(finalTotal) : 'غير متاح حاليًا'}
          </strong>
        </div>
      </section>

      {confirmedOrderId && (
        <p style={{ color: '#166534', background: '#f0fdf4', padding: 12, borderRadius: 10, marginBottom: 14, fontSize: 14 }}>
          <CheckCircle2 size={17} style={{ verticalAlign: 'middle' }} /> تم تسجيل الطلب بنجاح. رقم الطلب: {confirmedOrderId}
        </p>
      )}
      {error && (
        <p role="alert" style={{ color: '#b91c1c', background: '#fef2f2', padding: 12, borderRadius: 10, marginBottom: 14, fontSize: 13, lineHeight: 1.7 }}>
          {error}
        </p>
      )}

      <button
        type="button"
        onClick={handleSubmit}
        disabled={!canSubmitOrder}
        style={{
          width: '100%',
          minHeight: 54,
          padding: '14px 16px',
          border: 0,
          borderRadius: 14,
          background: !canSubmitOrder ? '#b8b8b8' : 'linear-gradient(135deg, #f97316, #ea580c)',
          color: '#fff',
          fontSize: 16,
          fontWeight: 900,
          cursor: !canSubmitOrder ? 'not-allowed' : 'pointer',
          boxShadow: canSubmitOrder ? '0 5px 14px rgba(234, 88, 12, .2)' : 'none'
        }}
      >
        {isSubmitting ? 'جاري إرسال الطلب...' : 'اعتماد وإرسال الطلب'}
      </button>
      {!canSubmitOrder && (
        <p style={{ color: '#777', textAlign: 'center', fontSize: 12, lineHeight: 1.8, margin: '9px 4px 0' }}>
          يتاح اعتماد الطلب بعد استكمال البيانات وتحديد الأسعار ورسوم التوصيل المعتمدة.
        </p>
      )}
      <p style={{ color: '#888', fontSize: 12, textAlign: 'center', lineHeight: 1.8, marginTop: 13 }}>
        لن يتم تأكيد الطلب إلا بعد التحقق من البيانات والأسعار ورسوم التوصيل وتسجيل الطلب بنجاح.
      </p>
    </main>
  );
}
