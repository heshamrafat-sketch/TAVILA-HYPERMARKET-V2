// «العمولات والتسعير» جوه لوحة المدير والإدارة:
// نسبة كل فئة، سعر كل منتج وتفاصيله وصورته، ورسوم التوصيل.
// القراءة من الجداول بالصلاحيات، والكتابة كلها عبر دوال السيرفر اللي
// بتتحقق من صلاحية المدير/الإدارة وبتسجّل كل تعديل في سجل.
import { useCallback, useEffect, useMemo, useState } from 'react';
import { supabase } from '../lib/supabase';
import { formatDigits, formatMoneyDigits } from '../lib/digits';

type Category = {
  id: string;
  name_ar: string;
  name_en: string;
  percent: number;
  is_active: boolean;
  effective_from: string;
};
type Product = {
  id: string;
  name: string;
  section: string | null;
  price: number;
  image: string | null;
  brand: string | null;
  size: string | null;
  description: string | null;
};
type FeeRule = { id: string; area_name: string; flat_fee: number; is_active: boolean };
type AuditRow = {
  id: number;
  kind: string;
  target: string;
  old_value: number | null;
  new_value: number | null;
  note: string | null;
  changed_at: string;
};

const GREEN = '#14532d';
const GREEN_SOFT = '#dcfce7';
const ORANGE = '#ea580c';
const ORANGE_SOFT = '#fff0e5';
const MUTED = '#777';
const BORDER = '#f1e5dc';
const RED = '#b91c1c';

// الخانة بتعرض القيمة الحقيقية من القاعدة إلا لو المستخدم كتب حاجة بنفسه.
const draftValue = (draft: string | undefined, fallback: number): string =>
  draft === undefined || draft === '' ? String(fallback) : draft;

// أسماء المدن بتيجي من المصدر مختلطة (عربي + إنجليزي). بنعرض العربي بس،
// ولو السطر كله إنجليزي بنترجمه من الجدول ده.
const CITY_AR: Record<string, string> = {
  'cairo': 'القاهرة', 'giza': 'الجيزة', 'alexandria': 'الإسكندرية', 'port said': 'بورسعيد',
  'ismailia': 'الإسماعيلية', 'suez': 'السويس', 'beni suef': 'بني سويف', 'sohag': 'سوهاج',
  'tanta': 'طنطا', 'marsa matruh': 'مرسى مطروح', 'benha': 'بنها', 'damanhour': 'دمنهور',
  'mansoura': 'المنصورة', 'zagazig': 'الزقازيق', 'asyut': 'أسيوط', 'minya': 'المنيا',
  'luxor': 'الأقصر', 'aswan': 'أسوان', 'hurghada': 'الغردقة', 'sharm el sheikh': 'شرم الشيخ',
  'damietta': 'دمياط', 'kafr el sheikh': 'كفر الشيخ', 'bani mazar': 'بني مزار',
  'sixth of october': 'السادس من أكتوبر', 'sheikh zayed': 'الشيخ زايد', 'new cairo': 'القاهرة الجديدة'
};

const arabicOnly = (text: string | null | undefined): string => {
  if (!text) return '';
  const parts = String(text)
    .split(/[،,]/)
    .map((part) => part.trim())
    .filter(Boolean);
  const arabic = parts.filter((part) => /[\u0600-\u06FF]/.test(part));
  if (arabic.length) return arabic.join('، ');
  return parts
    .map((part) => CITY_AR[part.toLowerCase()] || part)
    .join('، ');
};

const cleanName = (name: string): string => name.replace(/_/g, ' ').replace(/\s+/g, ' ').trim();

// كل مبلغ بيتكتب بمنزلتين عشريتين، حتى الصفر: 0.00 مش 0.
const money = (value: number | null | undefined) =>
  typeof value === 'number' && Number.isFinite(value)
    ? formatMoneyDigits(value)
    : '—';

export default function ManagerPricingCenter() {
  const [tab, setTab] = useState<
    | 'categories'
    | 'merchants'
    | 'companies'
    | 'couriers'
    | 'providers'
    | 'shop_prices'
    | 'products'
    | 'delivery'
    | 'money'
    | 'channels'
    | 'log'
  >('categories');
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [fees, setFees] = useState<FeeRule[]>([]);
  const [log, setLog] = useState<AuditRow[]>([]);
  const [summary, setSummary] = useState<
    {
      party_type: string;
      party_id: string;
      accrued: number;
      reversed: number;
      collected: number;
      balance: number;
      last_movement_at: string | null;
    }[]
  >([]);
  const [movements, setMovements] = useState<
    {
      id: number;
      party_type: string;
      party_id: string;
      entry_type: string;
      amount: number;
      balance_after: number | null;
      order_id: string | null;
      note: string | null;
      created_at: string;
      payment_method: string | null;
    }[]
  >([]);
  const [moneyParty, setMoneyParty] = useState<'all' | 'merchant' | 'courier' | 'company' | 'provider'>('all');
  const [moneyEntry, setMoneyEntry] = useState<'all' | 'charge' | 'reversal' | 'collection'>('all');
  const [moneyFrom, setMoneyFrom] = useState('');
  const [moneyTo, setMoneyTo] = useState('');
  const [channels, setChannels] = useState<
    {
      id: string;
      code: string;
      name_ar: string;
      account_label: string | null;
      is_active: boolean;
      sort_order: number;
      channel_type: string | null;
      bank_name: string | null;
      payment_link: string | null;
      ussd_code: string | null;
      updated_at: string | null;
    }[]
  >([]);
  const [transfers, setTransfers] = useState<
    {
      id: string;
      party_type: string;
      party_id: string;
      amount: number;
      channel_code: string | null;
      channel_name: string | null;
      reference: string | null;
      proof_path: string;
      note: string | null;
      status: string;
      submitted_at: string;
      receiver_kind: string | null;
      receiver_name: string | null;
      reject_reason: string | null;
    }[]
  >([]);
  const [transferStatus, setTransferStatus] = useState<'pending' | 'approved' | 'rejected' | 'all'>('pending');
  const [transferChannel, setTransferChannel] = useState<string>('all');
  const [rejectDraft, setRejectDraft] = useState<Record<string, string>>({});
  const [channelForm, setChannelForm] = useState({
    name_ar: '',
    channel_type: 'instapay',
    account_label: '',
    bank_name: '',
    payment_link: '',
    ussd_code: '',
    sort_order: '100'
  });
  const [channelDraft, setChannelDraft] = useState<
    Record<
      string,
      {
        name_ar: string;
        channel_type: string;
        account_label: string;
        bank_name: string;
        payment_link: string;
        ussd_code: string;
        sort_order: string;
      }
    >
  >({});
  const [collectForm, setCollectForm] = useState({
    party_type: 'merchant',
    party_id: '',
    amount: '',
    payment_method: 'cash',
    note: ''
  });
  const [search, setSearch] = useState('');
  const [busy, setBusy] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [percentDraft, setPercentDraft] = useState<Record<string, string>>({});
  const [priceDraft, setPriceDraft] = useState<Record<string, string>>({});
  const [feeDraft, setFeeDraft] = useState<Record<string, string>>({});
  const [preview, setPreview] = useState<Record<string, any>>({});
  const [editing, setEditing] = useState<Product | null>(null);
  const [newCat, setNewCat] = useState({ id: '', ar: '', en: '', percent: '10' });
  const [merchants, setMerchants] = useState<{ id: string; store_name: string; commission_percent: number }[]>([]);
  const [merchantDraft, setMerchantDraft] = useState<Record<string, string>>({});
  const [couriers, setCouriers] = useState<
    { user_id: string; label: string; commission_percent: number; delivery_fee: number }[]
  >([]);
  const [providers, setProviders] = useState<{ id: string; label: string; commission_percent: number }[]>([]);
  const [govNames, setGovNames] = useState<Record<string, string>>({});
  const [shopOffers, setShopOffers] = useState<
    {
      id: string;
      store_id: string;
      name: string;
      price: number;
      source_type: string;
      source_ref: string | null;
      unit: string | null;
      captured_at: string | null;
      effective_status: string;
      age_days: number | null;
      usable_for_order: boolean;
    }[]
  >([]);
  const [shopFilter, setShopFilter] = useState<'all' | 'missing' | 'pending' | 'stale'>('all');
  const [editingOffer, setEditingOffer] = useState<string | null>(null);
  const [offerForm, setOfferForm] = useState({
    store_id: '',
    name: '',
    unit: '',
    price: '',
    source_type: 'shop_page',
    source_ref: '',
    captured_at: new Date().toISOString().slice(0, 10),
    note: ''
  });
  const [storeNames, setStoreNames] = useState<Record<string, string>>({});
  const [companies, setCompanies] = useState<
    {
      id: string;
      name: string;
      governorate_id: string | null;
      city: string | null;
      is_active: boolean;
      commission_percent: number;
      company_type: string | null;
      verification_status: string | null;
      phone: string | null;
      delivery_fee: number;
    }[]
  >([]);

  const flash = (text: string, isError = false) => {
    if (isError) {
      setError(text);
      setMessage('');
    } else {
      setMessage(text);
      setError('');
    }
    window.setTimeout(() => {
      setMessage('');
      setError('');
    }, 4000);
  };

  const loadCategories = useCallback(async () => {
    const { data } = await supabase
      .from('commission_categories')
      .select('id,name_ar,name_en,percent,is_active,effective_from')
      .order('sort_order');
    setCategories(((data as Category[]) || []).map((c) => ({ ...c, percent: Number(c.percent) })));
  }, []);

  const loadProducts = useCallback(async (term: string) => {
    let query = supabase
      .from('catalog_products')
      .select('id,name,section,price,image,brand,size,description')
      .eq('status', 'active')
      .order('name')
      .limit(25);
    if (term.trim()) query = query.ilike('name', `%${term.trim()}%`);
    const { data } = await query;
    setProducts(((data as Product[]) || []).map((p) => ({ ...p, price: Number(p.price) })));
  }, []);

  const loadFees = useCallback(async () => {
    const { data } = await supabase
      .from('delivery_fee_rules')
      .select('id,area_name,flat_fee,is_active')
      .eq('is_active', true)
      .order('flat_fee');
    setFees(((data as FeeRule[]) || []).map((f) => ({ ...f, flat_fee: Number(f.flat_fee) })));
  }, []);

  const loadSummary = useCallback(async () => {
    const { data } = await supabase
      .from('party_commission_summary')
      .select('party_type,party_id,accrued,reversed,collected,balance,last_movement_at')
      .order('balance', { ascending: false })
      .limit(200);
    setSummary(
      ((data as any[]) || []).map((row) => ({
        ...row,
        accrued: Number(row.accrued || 0),
        reversed: Number(row.reversed || 0),
        collected: Number(row.collected || 0),
        balance: Number(row.balance || 0)
      }))
    );
  }, []);

  const loadChannels = useCallback(async () => {
    const { data } = await supabase
      .from('payment_channels')
      .select('id,code,name_ar,account_label,is_active,sort_order,channel_type,bank_name,payment_link,ussd_code,updated_at')
      .order('sort_order');
    setChannels((data as any[]) || []);
  }, []);

  const loadTransfers = useCallback(async () => {
    let query = supabase
      .from('commission_transfer_proofs_view')
      .select(
        'id,party_type,party_id,amount,channel_code,channel_name,reference,proof_path,note,status,submitted_at,receiver_kind,receiver_name,reject_reason'
      )
      .order('submitted_at', { ascending: false })
      .limit(100);
    if (transferStatus !== 'all') query = query.eq('status', transferStatus);
    if (transferChannel !== 'all') query = query.eq('channel_code', transferChannel);
    const { data, error } = await query;
    if (error) {
      flash('مش قادر أقرأ التحويلات: ' + error.message, true);
      return;
    }
    setTransfers(((data as any[]) || []).map((row) => ({ ...row, amount: Number(row.amount || 0) })));
  }, [transferStatus, transferChannel]);

  const openProof = useCallback(async (path: string) => {
    const { data, error } = await supabase.storage
      .from('commission-proofs')
      .createSignedUrl(path, 600);
    if (error || !data?.signedUrl) {
      flash('صورة التحويل مش موجودة على التخزين.', true);
      return;
    }
    window.open(data.signedUrl, '_blank', 'noopener');
  }, []);

  const loadMovements = useCallback(async () => {
    let query = supabase
      .from('commission_ledger')
      .select('id,party_type,party_id,entry_type,amount,balance_after,order_id,note,created_at,payment_method')
      .order('created_at', { ascending: false })
      .limit(200);
    if (moneyParty !== 'all') query = query.eq('party_type', moneyParty);
    if (moneyEntry !== 'all') query = query.eq('entry_type', moneyEntry);
    if (moneyFrom) query = query.gte('created_at', `${moneyFrom}T00:00:00`);
    if (moneyTo) query = query.lte('created_at', `${moneyTo}T23:59:59`);
    const { data, error } = await query;
    if (error) {
      flash('مش قادر أقرأ الحركات المالية: ' + error.message, true);
      return;
    }
    setMovements(
      ((data as any[]) || []).map((row) => ({
        ...row,
        amount: Number(row.amount || 0),
        balance_after: row.balance_after === null ? null : Number(row.balance_after)
      }))
    );
  }, [moneyParty, moneyEntry, moneyFrom, moneyTo]);

  const partyLabel = useCallback(
    (type: string, id: string): string => {
      if (type === 'merchant') {
        const found = merchants.find((m) => m.id === id);
        return found ? found.store_name : id.slice(0, 8);
      }
      if (type === 'courier') {
        const found = couriers.find((c) => c.user_id === id);
        return found ? found.label : id.slice(0, 8);
      }
      if (type === 'company') {
        const found = companies.find((c) => c.id === id);
        return found ? found.name : id.slice(0, 8);
      }
      if (type === 'provider') {
        const found = providers.find((c) => c.id === id);
        return found ? found.label : id.slice(0, 8);
      }
      return id.slice(0, 8);
    },
    [merchants, couriers, companies, providers]
  );

  // قايمة الطرف بأسمائه: اللي بيتشاف على الشاشة اسم، والمعرّف بيفضل في الكود.
  const partyOptions = useCallback(
    (type: string): { id: string; name: string }[] => {
      if (type === 'merchant') {
        return merchants.map((m) => ({ id: m.id, name: m.store_name }));
      }
      if (type === 'courier') {
        return couriers.map((c) => ({ id: c.user_id, name: c.label }));
      }
      if (type === 'company') {
        return companies.map((c) => ({ id: c.id, name: c.name }));
      }
      if (type === 'provider') {
        return providers.map((c) => ({ id: c.id, name: c.label }));
      }
      return [];
    },
    [merchants, couriers, companies, providers]
  );

  const partyTypeLabel = (type: string): string =>
    type === 'merchant'
      ? 'تاجر'
      : type === 'courier'
        ? 'مندوب'
        : type === 'company'
          ? 'شركة توصيل'
          : type === 'provider'
            ? 'شريك فني'
            : type;

  const entryTypeLabel = (type: string): string =>
    type === 'charge' ? 'استحقاق' : type === 'reversal' ? 'عكس' : type === 'collection' ? 'تحصيل' : type;

  const exportCsv = () => {
    const header = ['النوع', 'الطرف', 'المعرّف', 'الحركة', 'المبلغ', 'الرصيد بعدها', 'طريقة التحصيل', 'الطلب', 'ملاحظة', 'التاريخ'];
    const lines = [header.join(',')];
    movements.forEach((row) => {
      const cells = [
        partyTypeLabel(row.party_type),
        partyLabel(row.party_type, row.party_id),
        row.party_id,
        entryTypeLabel(row.entry_type),
        row.amount.toFixed(2),
        row.balance_after === null ? '' : row.balance_after.toFixed(2),
        row.payment_method || '',
        row.order_id || '',
        (row.note || '').replace(/[\r\n]+/g, ' '),
        row.created_at
      ];
      lines.push(cells.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','));
    });
    const blob = new Blob(['\ufeff' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `tavila-commission-movements-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const loadLog = useCallback(async () => {
    const { data } = await supabase
      .from('pricing_audit')
      .select('id,kind,target,old_value,new_value,note,changed_at')
      .order('changed_at', { ascending: false })
      .limit(40);
    setLog((data as AuditRow[]) || []);
  }, []);

  const loadMerchants = useCallback(async () => {
    const { data } = await supabase
      .from('merchant_stores')
      .select('id,store_name,commission_percent')
      .order('store_name');
    setMerchants(
      ((data as any[]) || []).map((m) => ({ ...m, commission_percent: Number(m.commission_percent || 0) }))
    );
  }, []);

  const loadCouriers = useCallback(async () => {
    const { data } = await supabase
      .from('courier_profiles')
      .select('user_id,commission_percent,vehicle_type,delivery_fee');
    setCouriers(
      ((data as any[]) || []).map((c) => ({
        user_id: c.user_id,
        label: c.vehicle_type ? `مندوب — ${c.vehicle_type}` : 'مندوب',
        commission_percent: Number(c.commission_percent || 0),
        delivery_fee: Number(c.delivery_fee || 0)
      }))
    );
  }, []);

  const loadProviders = useCallback(async () => {
    const { data } = await supabase
      .from('service_providers')
      .select('id,name,commission_percent');
    setProviders(
      ((data as any[]) || []).map((p) => ({
        id: p.id,
        label: p.name || 'شريك فني',
        commission_percent: Number(p.commission_percent || 0)
      }))
    );
  }, []);

  const loadShopOffers = useCallback(async () => {
    const { data } = await supabase
      .from('merchant_price_offers_view')
      .select('id,store_id,name,price,source_type,source_ref,unit,captured_at,effective_status,age_days,usable_for_order')
      .order('updated_at', { ascending: false })
      .limit(100);
    setShopOffers(
      ((data as any[]) || []).map((o) => ({ ...o, price: Number(o.price || 0) }))
    );
  }, []);

  const loadStoreNames = useCallback(async () => {
    const { data } = await supabase.from('merchant_stores').select('id,store_name');
    const map: Record<string, string> = {};
    ((data as any[]) || []).forEach((s) => {
      map[s.id] = s.store_name;
    });
    setStoreNames(map);
  }, []);

  const loadGovNames = useCallback(async () => {
    const { data } = await supabase.from('governorates').select('id,name');
    const map: Record<string, string> = {};
    ((data as any[]) || []).forEach((g) => {
      map[g.id] = g.name;
    });
    setGovNames(map);
  }, []);

  const loadCompanies = useCallback(async () => {
    const { data } = await supabase
      .from('delivery_companies')
      .select('id,name,governorate_id,city,is_active,commission_percent,company_type,verification_status,phone,delivery_fee')
      .order('name');
    setCompanies(
      ((data as any[]) || []).map((c) => ({
        ...c,
        commission_percent: Number(c.commission_percent || 0),
        delivery_fee: Number(c.delivery_fee || 0)
      }))
    );
  }, []);

  useEffect(() => {
    void loadCategories();
    void loadFees();
    void loadMerchants();
    void loadCouriers();
    void loadProviders();
    void loadCompanies();
    void loadGovNames();
    void loadShopOffers();
    void loadStoreNames();
    void loadSummary();
    void loadMovements();
    void loadChannels();
    void loadTransfers();
  }, [
    loadCategories,
    loadFees,
    loadMerchants,
    loadCouriers,
    loadProviders,
    loadCompanies,
    loadGovNames,
    loadShopOffers,
    loadStoreNames,
    loadSummary,
    loadMovements,
    loadChannels,
    loadTransfers
  ]);

  useEffect(() => {
    if (tab === 'products') void loadProducts(search);
    if (tab === 'log') void loadLog();
    if (tab === 'money') {
      void loadSummary();
      void loadMovements();
      void loadChannels();
      void loadTransfers();
    }
  }, [tab, search, loadProducts, loadLog, loadSummary, loadMovements, loadChannels, loadTransfers]);

  const rpc = async (fn: string, args: Record<string, unknown>) => {
    const { data, error: rpcError } = await supabase.rpc(fn, args);
    if (rpcError) {
      const text = rpcError.message || '';
      if (text.includes('forbidden')) flash('مش من صلاحيتك. الشاشة دي للمدير العام والإدارة بس.', true);
      else flash(text, true);
      return null;
    }
    return data;
  };

  const savePercent = async (category: Category) => {
    const draft = percentDraft[category.id];
    const value = Number(draft ?? category.percent);
    if (!Number.isFinite(value) || value < 0 || value > 100) {
      flash('النسبة لازم تكون بين 0 و100.', true);
      return;
    }
    setBusy(category.id);
    const result = await rpc('set_commission_percent', {
      p_category_id: category.id,
      p_percent: value,
      p_effective_from: new Date().toISOString(),
      p_note: 'تعديل من شاشة العمولات والتسعير'
    });
    setBusy('');
    if (result) {
      flash(`اتحفظت: ${category.name_ar} بقت ${value}%`);
      setPercentDraft((prev) => ({ ...prev, [category.id]: '' }));
      await loadCategories();
    }
  };

  const toggleCategory = async (category: Category) => {
    setBusy(category.id);
    const result = await rpc('set_commission_category_active', {
      p_category_id: category.id,
      p_active: !category.is_active
    });
    setBusy('');
    if (result) {
      flash(`${category.name_ar}: ${!category.is_active ? 'مفعّلة' : 'موقوفة'}`);
      await loadCategories();
    }
  };

  const runPreview = async (category: Category) => {
    const draft = percentDraft[category.id];
    const value = Number(draft ?? category.percent);
    setBusy(category.id);
    const result = await rpc('commission_impact_preview', {
      p_category_id: category.id,
      p_percent: Number.isFinite(value) ? value : category.percent
    });
    setBusy('');
    if (result) setPreview((prev) => ({ ...prev, [category.id]: result }));
  };

  const addCategory = async () => {
    if (!newCat.id.trim() || !newCat.ar.trim()) {
      flash('اكتب معرف الفئة واسمها بالعربي.', true);
      return;
    }
    const result = await rpc('add_commission_category', {
      p_id: newCat.id.trim(),
      p_name_ar: newCat.ar.trim(),
      p_name_en: newCat.en.trim(),
      p_percent: Number(newCat.percent)
    });
    if (result) {
      flash('اتضافت الفئة. اربطها بتصنيف من تبويب المنتجات.');
      setNewCat({ id: '', ar: '', en: '', percent: '10' });
      await loadCategories();
    }
  };

  const savePrice = async (product: Product) => {
    const draft = priceDraft[product.id];
    const value = Number(draft ?? product.price);
    if (!Number.isFinite(value) || value <= 0) {
      flash('السعر لازم يكون أكبر من صفر.', true);
      return;
    }
    setBusy(product.id);
    const result = await rpc('set_product_price', {
      p_product_id: product.id,
      p_price: value,
      p_note: 'تعديل سعر من شاشة العمولات والتسعير'
    });
    setBusy('');
    if (result) {
      flash(`سعر «${product.name}» بقى ${money(value)} ج.م`);
      setPriceDraft((prev) => ({ ...prev, [product.id]: '' }));
      await loadProducts(search);
    }
  };

  const uploadImage = async (product: Product, file: File) => {
    setBusy(product.id);
    try {
      const ext = (file.name.split('.').pop() || 'jpg').toLowerCase();
      const path = `products/${product.id}-${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from('product-images')
        .upload(path, file, { upsert: true, contentType: file.type || 'image/jpeg' });
      if (uploadError) {
        flash(uploadError.message, true);
        return;
      }
      const { data: publicUrl } = supabase.storage.from('product-images').getPublicUrl(path);
      const result = await rpc('set_product_image', {
        p_product_id: product.id,
        p_url: publicUrl.publicUrl
      });
      if (result) {
        flash('الصورة اتغيّرت وظهرت على الموقع.');
        await loadProducts(search);
      }
    } finally {
      setBusy('');
    }
  };

  const saveDetails = async (product: Product, form: { name: string; description: string }) => {
    setBusy(product.id);
    const result = await rpc('set_product_details', {
      p_product_id: product.id,
      p_name: form.name,
      p_description: form.description
    });
    setBusy('');
    if (result) {
      flash('التفاصيل اتحفظت.');
      setEditing(null);
      await loadProducts(search);
    }
  };

  const saveMerchant = async (store: { id: string; store_name: string; commission_percent: number }) => {
    const draft = merchantDraft[store.id];
    const value = Number(draft ?? store.commission_percent);
    if (!Number.isFinite(value) || value < 0 || value > 100) {
      flash('النسبة لازم تكون بين 0 و100.', true);
      return;
    }
    setBusy(store.id);
    const result = await rpc('set_merchant_commission', {
      p_store_id: store.id,
      p_percent: value,
      p_note: 'تعديل عمولة تاجر من شاشة العمولات والتسعير'
    });
    setBusy('');
    if (result) {
      flash(`عمولة «${store.store_name}» بقت ${value}%`);
      setMerchantDraft((prev) => ({ ...prev, [store.id]: '' }));
      await loadMerchants();
    }
  };

  const saveParty = async (
    kind: 'courier' | 'provider',
    id: string,
    label: string,
    current: number,
    draft?: string
  ) => {
    const value = Number(draft ?? current);
    if (!Number.isFinite(value) || value < 0 || value > 100) {
      flash('النسبة لازم تكون بين 0 و100.', true);
      return;
    }
    setBusy(id);
    const result =
      kind === 'courier'
        ? await rpc('set_courier_commission', { p_user_id: id, p_percent: value })
        : await rpc('set_service_provider_commission', { p_provider_id: id, p_percent: value });
    setBusy('');
    if (result) {
      flash(`عمولة «${label}» بقت ${value}%`);
      await (kind === 'courier' ? loadCouriers() : loadProviders());
    }
  };

  const saveFee = async (rule: FeeRule) => {
    const draft = feeDraft[rule.id];
    const value = Number(draft ?? rule.flat_fee);
    if (!Number.isFinite(value) || value <= 0) {
      flash('الرسوم لازم تكون أكبر من صفر.', true);
      return;
    }
    setBusy(rule.id);
    const result = await rpc('set_delivery_fee', {
      p_rule_id: rule.id,
      p_fee: value,
      p_note: 'تعديل رسوم توصيل'
    });
    setBusy('');
    if (result) {
      flash(`رسوم ${rule.area_name} بقت ${money(value)} ج.م`);
      setFeeDraft((prev) => ({ ...prev, [rule.id]: '' }));
      await loadFees();
    }
  };

  const tabs = useMemo(
    () => [
      { key: 'categories' as const, label: 'عمولة البيع — الفئات' },
      { key: 'merchants' as const, label: 'التجار' },
      { key: 'companies' as const, label: 'شركات التوصيل' },
      { key: 'couriers' as const, label: 'المندوبين' },
      { key: 'providers' as const, label: 'شركاء الفنيين' },
      { key: 'shop_prices' as const, label: 'أسعار المحلات' },
      { key: 'money' as const, label: 'الحركات المالية' },
      { key: 'channels' as const, label: 'وسائل الدفع' },
      { key: 'products' as const, label: 'المنتجات' },
      { key: 'delivery' as const, label: 'التوصيل' },
      { key: 'log' as const, label: 'السجل' }
    ],
    []
  );

  const card: React.CSSProperties = {
    background: '#fff',
    border: `1px solid ${BORDER}`,
    borderRadius: 14,
    padding: 10,
    display: 'grid',
    gap: 6
  };
  const input: React.CSSProperties = {
    border: `1px solid ${BORDER}`,
    borderRadius: 8,
    padding: '7px 9px',
    fontSize: 12,
    fontFamily: 'inherit',
    width: '100%',
    boxSizing: 'border-box',
    outline: 'none',
    background: '#fff'
  };
  const btn = (bg: string, color: string): React.CSSProperties => ({
    background: bg,
    color,
    border: 0,
    borderRadius: 8,
    padding: '7px 10px',
    fontSize: 11,
    fontWeight: 800,
    cursor: 'pointer',
    fontFamily: 'inherit'
  });

  return (
    <div style={{ display: 'grid', gap: 8, marginTop: 8 }}>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        {tabs.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setTab(item.key)}
            style={btn(tab === item.key ? GREEN : '#fff', tab === item.key ? '#fff' : GREEN)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {message && (
        <p style={{ margin: 0, fontSize: 12, color: GREEN, fontWeight: 800, background: GREEN_SOFT, padding: 8, borderRadius: 8 }}>
          {message}
        </p>
      )}
      {error && (
        <p style={{ margin: 0, fontSize: 12, color: RED, fontWeight: 800, background: '#fee2e2', padding: 8, borderRadius: 8 }}>
          {error}
        </p>
      )}

      {tab === 'categories' && (
        <div style={{ display: 'grid', gap: 8 }}>
          {categories.length > 0 && categories.every((c) => !c.is_active) && (
            <p
              style={{
                margin: 0,
                fontSize: 12,
                lineHeight: 1.7,
                background: ORANGE_SOFT,
                color: ORANGE,
                fontWeight: 800,
                padding: 10,
                borderRadius: 10
              }}
            >
              كل الفئات موقوفة دلوقتي، ومفيش أي عمولة بيع بتتخصم من أي تاجر. أول ما تحدد نسبة
              وتفعّل الفئة، عمولة البيع تبدأ تشتغل على الطلبات الجديدة بس. رسوم الخدمة
              (١٠ جنيه على كل منتج فوق ١٠٠) حاجة تانية خالص، وهي على العميل.
            </p>
          )}
          {categories.map((category) => (
            <section key={category.id} style={card}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                <strong style={{ fontSize: 12, color: GREEN }}>{category.name_ar}</strong>
                <span
                  style={{
                    fontSize: 10,
                    fontWeight: 800,
                    padding: '2px 8px',
                    borderRadius: 999,
                    background: category.is_active ? GREEN_SOFT : ORANGE_SOFT,
                    color: category.is_active ? GREEN : ORANGE
                  }}
                >
                  {category.is_active ? 'عمولة البيع شغالة' : 'عمولة البيع موقوفة'}
                </span>
              </div>
              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                <input
                  style={{ ...input, width: 80 }}
                  inputMode="decimal"
                  value={draftValue(percentDraft[category.id], category.percent)}
                  onChange={(e) =>
                    setPercentDraft((prev) => ({ ...prev, [category.id]: e.target.value }))
                  }
                />
                <span style={{ fontSize: 11, color: MUTED }}>%</span>
                <button type="button" style={btn(GREEN, '#fff')} onClick={() => void savePercent(category)} disabled={busy === category.id}>
                  حفظ
                </button>
                <button type="button" style={btn(ORANGE_SOFT, ORANGE)} onClick={() => void toggleCategory(category)} disabled={busy === category.id}>
                  {category.is_active ? 'إيقاف' : 'تفعيل'}
                </button>
                <button type="button" style={btn('#fff', GREEN)} onClick={() => void runPreview(category)} disabled={busy === category.id}>
                  معاينة
                </button>
              </div>
              {preview[category.id] && (
                <div style={{ background: '#f9fafb', borderRadius: 8, padding: 8, display: 'grid', gap: 3 }}>
                  <span style={{ fontSize: 11, color: MUTED }}>
                    معاينة على نسبة {preview[category.id].proposed_percent}% (الحالية {preview[category.id].current_percent}%):
                  </span>
                  {(preview[category.id].samples || []).slice(0, 3).map((sample: any) => (
                    <span key={sample.id} style={{ fontSize: 11 }}>
                      {sample.name}: {money(sample.price)} ج.م → عمولة {money(sample.commission_now)} بقت {money(sample.commission_after)}
                    </span>
                  ))}
                  <span style={{ fontSize: 11, color: MUTED }}>
                    آخر 30 يوم: قيمة منتجات {money(preview[category.id].last_30_days_products_value)} ج.م — العمولة {money(preview[category.id].commission_now)} بقت {money(preview[category.id].commission_after)}
                  </span>
                </div>
              )}
            </section>
          ))}

          <section style={card}>
            <strong style={{ fontSize: 12, color: GREEN }}>إضافة فئة</strong>
            <input style={input} placeholder="المعرف (إنجليزي بدون مسافات)" value={newCat.id} onChange={(e) => setNewCat({ ...newCat, id: e.target.value })} />
            <input style={input} placeholder="الاسم بالعربي" value={newCat.ar} onChange={(e) => setNewCat({ ...newCat, ar: e.target.value })} />
            <input style={input} placeholder="الاسم بالإنجليزي" value={newCat.en} onChange={(e) => setNewCat({ ...newCat, en: e.target.value })} />
            <input style={input} inputMode="decimal" placeholder="النسبة %" value={newCat.percent} onChange={(e) => setNewCat({ ...newCat, percent: e.target.value })} />
            <button type="button" style={btn(GREEN, '#fff')} onClick={() => void addCategory()}>إضافة</button>
          </section>
        </div>
      )}

      {tab === 'merchants' && (
        <div style={{ display: 'grid', gap: 8 }}>
          <p style={{ margin: 0, fontSize: 11, color: MUTED, lineHeight: 1.7 }}>
            عمولة البيع للتاجر لو أكبر من صفر بتغلب نسبة الفئة. طول ما هي صفر، مفيش أي خصم على التاجر.
          </p>
          {merchants.map((store) => (
            <section key={store.id} style={card}>
              <strong style={{ fontSize: 12 }}>{store.store_name}</strong>
              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                <input
                  style={{ ...input, width: 80 }}
                  inputMode="decimal"
                  value={draftValue(merchantDraft[store.id], store.commission_percent)}
                  onChange={(e) => setMerchantDraft((prev) => ({ ...prev, [store.id]: e.target.value }))}
                />
                <span style={{ fontSize: 11, color: MUTED }}>%</span>
                <button type="button" style={btn(GREEN, '#fff')} onClick={() => void saveMerchant(store)} disabled={busy === store.id}>
                  حفظ
                </button>
              </div>
            </section>
          ))}
          {!merchants.length && (
            <p style={{ fontSize: 12, color: MUTED }}>مفيش تجار مسجّلين لسه.</p>
          )}
        </div>
      )}

      {tab === 'companies' && (
        <div style={{ display: 'grid', gap: 8 }}>
          <p style={{ margin: 0, fontSize: 11, color: MUTED, lineHeight: 1.7 }}>
            شركات التوصيل كيان منفصل عن المندوبين الأفراد. عمولة البيع بتتخصم من مستحقات الشركة،
            وملهاش علاقة برسوم التوصيل اللي العميل بيدفعها. الصفر يعني مفيش خصم.
          </p>
          {companies.map((company) => (
            <section key={company.id} style={card}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                <strong style={{ fontSize: 12 }}>{cleanName(company.name)}</strong>
                <span
                  style={{
                    fontSize: 10,
                    fontWeight: 800,
                    padding: '2px 8px',
                    borderRadius: 999,
                    background: company.is_active ? GREEN_SOFT : ORANGE_SOFT,
                    color: company.is_active ? GREEN : ORANGE
                  }}
                >
                  {company.is_active ? 'شغالة' : 'موقوفة'}
                </span>
              </div>
              <span style={{ fontSize: 10, color: MUTED, lineHeight: 1.8 }}>
                {[
                  company.company_type === 'local_delivery'
                    ? 'توصيل محلي'
                    : company.company_type === 'national_courier'
                      ? 'شحن وطني'
                      : company.company_type === 'intercity_courier'
                        ? 'بين المحافظات'
                        : company.company_type === 'postal'
                          ? 'بريد'
                          : 'منصة',
                  company.verification_status === 'verified' ? 'متحقق' : 'غير متحقق',
                  [govNames[company.governorate_id || ''] || '', arabicOnly(company.city)]
                    .filter(Boolean)
                    .join(' — '),
                  company.phone || 'من غير رقم'
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </span>
              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                <input
                  style={{ ...input, width: 80 }}
                  inputMode="decimal"
                  value={draftValue(merchantDraft[company.id], company.commission_percent)}
                  onChange={(e) => setMerchantDraft((prev) => ({ ...prev, [company.id]: e.target.value }))}
                />
                <span style={{ fontSize: 11, color: MUTED }}>%</span>
                <button
                  type="button"
                  style={btn(GREEN, '#fff')}
                  onClick={async () => {
                    const value = Number(merchantDraft[company.id] ?? company.commission_percent);
                    if (!Number.isFinite(value) || value < 0 || value > 100) {
                      flash('النسبة لازم تكون بين 0 و100.', true);
                      return;
                    }
                    setBusy(company.id);
                    const result = await rpc('set_delivery_company_commission', {
                      p_company_id: company.id,
                      p_percent: value
                    });
                    setBusy('');
                    if (result) {
                      flash(`عمولة بيع «${company.name}» بقت ${value}%`);
                      setMerchantDraft((prev) => ({ ...prev, [company.id]: '' }));
                      await loadCompanies();
                    }
                  }}
                  disabled={busy === company.id}
                >
                  حفظ
                </button>
              </div>
              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                <span style={{ fontSize: 10, color: MUTED, minWidth: 74 }}>سعر التوصيل</span>
                <input
                  style={{ ...input, width: 80 }}
                  inputMode="decimal"
                  value={draftValue(merchantDraft['fee:' + company.id], company.delivery_fee)}
                  onChange={(e) =>
                    setMerchantDraft((prev) => ({ ...prev, ['fee:' + company.id]: e.target.value }))
                  }
                />
                <span style={{ fontSize: 11, color: MUTED }}>ج.م</span>
                <button
                  type="button"
                  style={btn('#fff', GREEN)}
                  onClick={async () => {
                    const value = Number(
                      merchantDraft['fee:' + company.id] ?? company.delivery_fee
                    );
                    if (!Number.isFinite(value) || value < 0) {
                      flash('سعر التوصيل لازم يكون صفر أو أكثر.', true);
                      return;
                    }
                    setBusy(company.id);
                    const result = await rpc('set_delivery_company_fee', {
                      p_company_id: company.id,
                      p_fee: value
                    });
                    setBusy('');
                    if (result) {
                      flash(`سعر توصيل «${company.name}» بقى ${value} ج.م`);
                      setMerchantDraft((prev) => ({ ...prev, ['fee:' + company.id]: '' }));
                      await loadCompanies();
                    }
                  }}
                  disabled={busy === company.id}
                >
                  حفظ
                </button>
              </div>
              <span style={{ fontSize: 10, color: MUTED }}>
                صفر = زي رسوم التوصيل العامة.
              </span>
            </section>
          ))}
          {!companies.length && (
            <p style={{ fontSize: 12, color: MUTED }}>
              مفيش شركات توصيل مسجّلة لسه. الجدول جاهز، والبيانات بتيجي من وكيل البيانات.
            </p>
          )}
        </div>
      )}

      {tab === 'couriers' && (
        <div style={{ display: 'grid', gap: 8 }}>
          <p style={{ margin: 0, fontSize: 11, color: MUTED, lineHeight: 1.7 }}>
            عمولة البيع للمندوب بتتخصم من مستحقاته هو، وملهاش علاقة برسوم التوصيل اللي العميل بيدفعها.
            الصفر يعني مفيش خصم.
          </p>
          {couriers.map((c) => (
            <section key={c.user_id} style={card}>
              <strong style={{ fontSize: 12 }}>{c.label}</strong>
              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                <input
                  style={{ ...input, width: 80 }}
                  inputMode="decimal"
                  value={draftValue(merchantDraft[c.user_id], c.commission_percent)}
                  onChange={(e) => setMerchantDraft((prev) => ({ ...prev, [c.user_id]: e.target.value }))}
                />
                <span style={{ fontSize: 11, color: MUTED }}>%</span>
                <button
                  type="button"
                  style={btn(GREEN, '#fff')}
                  onClick={() => void saveParty('courier', c.user_id, c.label, c.commission_percent, merchantDraft[c.user_id])}
                  disabled={busy === c.user_id}
                >
                  حفظ
                </button>
              </div>
              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                <span style={{ fontSize: 10, color: MUTED, minWidth: 74 }}>سعر التوصيل</span>
                <input
                  style={{ ...input, width: 80 }}
                  inputMode="decimal"
                  value={draftValue(merchantDraft['fee:' + c.user_id], c.delivery_fee)}
                  onChange={(e) => setMerchantDraft((prev) => ({ ...prev, ['fee:' + c.user_id]: e.target.value }))}
                />
                <span style={{ fontSize: 11, color: MUTED }}>ج.م</span>
                <button
                  type="button"
                  style={btn('#fff', GREEN)}
                  onClick={async () => {
                    const value = Number(merchantDraft['fee:' + c.user_id] ?? c.delivery_fee);
                    if (!Number.isFinite(value) || value < 0) {
                      flash('سعر التوصيل لازم يكون صفر أو أكثر.', true);
                      return;
                    }
                    setBusy(c.user_id);
                    const result = await rpc('set_courier_fee', { p_user_id: c.user_id, p_fee: value });
                    setBusy('');
                    if (result) {
                      flash(`سعر توصيل «${c.label}» بقى ${value} ج.م`);
                      setMerchantDraft((prev) => ({ ...prev, ['fee:' + c.user_id]: '' }));
                      await loadCouriers();
                    }
                  }}
                  disabled={busy === c.user_id}
                >
                  حفظ
                </button>
              </div>
            </section>
          ))}
          {!couriers.length && <p style={{ fontSize: 12, color: MUTED }}>مفيش مندوبين مسجّلين لسه.</p>}
        </div>
      )}

      {tab === 'providers' && (
        <div style={{ display: 'grid', gap: 8 }}>
          <p style={{ margin: 0, fontSize: 11, color: MUTED, lineHeight: 1.7 }}>
            عمولة البيع للشريك الفني بتتخصم من مستحقاته هو مقابل الخدمة، وملهاش علاقة برسوم التوصيل.
          </p>
          {providers.map((p) => (
            <section key={p.id} style={card}>
              <strong style={{ fontSize: 12 }}>{p.label}</strong>
              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                <input
                  style={{ ...input, width: 80 }}
                  inputMode="decimal"
                  value={draftValue(merchantDraft[p.id], p.commission_percent)}
                  onChange={(e) => setMerchantDraft((prev) => ({ ...prev, [p.id]: e.target.value }))}
                />
                <span style={{ fontSize: 11, color: MUTED }}>%</span>
                <button
                  type="button"
                  style={btn(GREEN, '#fff')}
                  onClick={() => void saveParty('provider', p.id, p.label, p.commission_percent, merchantDraft[p.id])}
                  disabled={busy === p.id}
                >
                  حفظ
                </button>
              </div>
            </section>
          ))}
          {!providers.length && <p style={{ fontSize: 12, color: MUTED }}>مفيش شركاء فنيين مسجّلين لسه.</p>}
        </div>
      )}

      {tab === 'shop_prices' && (
        <div style={{ display: 'grid', gap: 8 }}>
          <p style={{ margin: 0, fontSize: 11, color: MUTED, lineHeight: 1.7 }}>
            أسعار المحلات نظام منفصل عن أسعار كتالوج تافيلا. كل سعر لازم يكون له مصدر وتاريخ،
            والسعر اللي من غير مصدر أو أقدم من ٣٠ يوم ميتحسبش في طلب جديد.
          </p>
          <section style={card}>
            <strong style={{ fontSize: 12, color: GREEN }}>تسجيل سعر محل</strong>
            <select
              value={offerForm.store_id}
              onChange={(event) => setOfferForm((prev) => ({ ...prev, store_id: event.target.value }))}
              style={input}
            >
              <option value="">اختار المحل</option>
              {merchants.map((store) => (
                <option key={store.id} value={store.id}>
                  {store.store_name}
                </option>
              ))}
            </select>
            <input
              value={offerForm.name}
              onChange={(event) => setOfferForm((prev) => ({ ...prev, name: event.target.value }))}
              placeholder="اسم المنتج عند المحل"
              style={input}
            />
            <div style={{ display: 'flex', gap: 6 }}>
              <input
                value={offerForm.price}
                onChange={(event) => setOfferForm((prev) => ({ ...prev, price: event.target.value }))}
                placeholder="السعر"
                inputMode="decimal"
                dir="ltr"
                style={{ ...input, flex: 1, minWidth: 0, textAlign: 'left' }}
              />
              <input
                value={offerForm.unit}
                onChange={(event) => setOfferForm((prev) => ({ ...prev, unit: event.target.value }))}
                placeholder="الوحدة"
                style={{ ...input, flex: 1, minWidth: 0 }}
              />
            </div>
            <select
              value={offerForm.source_type}
              onChange={(event) => setOfferForm((prev) => ({ ...prev, source_type: event.target.value }))}
              style={input}
            >
              <option value="shop_page">صفحة المحل</option>
              <option value="shop_website">موقع المحل</option>
              <option value="price_list">قايمة أسعار</option>
              <option value="phone_call">مكالمة تليفون</option>
              <option value="visit">زيارة</option>
              <option value="other">تاني</option>
            </select>
            <input
              value={offerForm.source_ref}
              onChange={(event) => setOfferForm((prev) => ({ ...prev, source_ref: event.target.value }))}
              placeholder="الرابط أو مرجع المصدر"
              dir="ltr"
              style={{ ...input, textAlign: 'left' }}
            />
            <input
              type="date"
              value={offerForm.captured_at}
              onChange={(event) => setOfferForm((prev) => ({ ...prev, captured_at: event.target.value }))}
              style={input}
            />
            <input
              value={offerForm.note}
              onChange={(event) => setOfferForm((prev) => ({ ...prev, note: event.target.value }))}
              placeholder="ملاحظة (اختياري)"
              style={input}
            />
            <button
              type="button"
              style={btn(GREEN, '#fff')}
              disabled={busy === 'offer'}
              onClick={async () => {
                const price = Number(offerForm.price);
                if (!offerForm.store_id || !offerForm.name.trim() || !Number.isFinite(price) || price <= 0) {
                  flash('لازم المحل واسم المنتج وسعر أكبر من صفر.', true);
                  return;
                }
                setBusy('offer');
                const saved = await rpc('save_merchant_price_offer', {
                  p_offer_id: editingOffer,
                  p_store_id: offerForm.store_id,
                  p_name: offerForm.name.trim(),
                  p_price: price,
                  p_source_type: offerForm.source_type,
                  p_source_ref: offerForm.source_ref.trim() || null,
                  p_captured_at: offerForm.captured_at ? `${offerForm.captured_at}T00:00:00` : null,
                  p_unit: offerForm.unit.trim() || null,
                  p_note: offerForm.note.trim() || null
                });
                setBusy('');
                if (saved) {
                  flash(
                    editingOffer
                      ? 'السعر اتحدّث بتاريخ النهاردة. لسه محتاج تأكيد المصدر.'
                      : 'السعر اتسجل. لسه محتاج تأكيد المصدر عشان يبقى صالح للطلب.'
                  );
                  setEditingOffer(null);
                  setOfferForm((prev) => ({ ...prev, name: '', price: '', source_ref: '', note: '' }));
                  await loadShopOffers();
                }
              }}
            >
              سجّل السعر
            </button>
          </section>

          <div style={{ display: 'flex', gap: 6 }}>
            {[
              { key: 'all' as const, label: 'الكل' },
              { key: 'missing' as const, label: 'من غير مصدر' },
              { key: 'pending' as const, label: 'مصدره مش متأكد' },
              { key: 'stale' as const, label: 'قديم' }
            ].map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setShopFilter(item.key)}
                style={btn(shopFilter === item.key ? GREEN : '#fff', shopFilter === item.key ? '#fff' : GREEN)}
              >
                {item.label}
              </button>
            ))}
          </div>
          {shopOffers
            .filter((offer) =>
              shopFilter === 'all'
                ? true
                : shopFilter === 'missing'
                  ? offer.effective_status === 'unverified' && !offer.source_ref
                  : shopFilter === 'pending'
                    ? offer.effective_status === 'unverified' && Boolean(offer.source_ref)
                    : offer.effective_status === 'stale'
            )
            .map((offer) => {
              const statusLabel =
                offer.effective_status === 'verified'
                  ? 'متحقق'
                  : offer.effective_status === 'stale'
                    ? 'قديم'
                    : offer.source_ref
                      ? 'مصدره مش متأكد'
                      : 'من غير مصدر';
              const statusColor =
                offer.effective_status === 'verified' ? GREEN : RED;
              return (
                <section key={offer.id} style={card}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 6 }}>
                    <strong style={{ fontSize: 12 }}>{offer.name}</strong>
                    <span style={{ fontSize: 10, fontWeight: 800, color: statusColor }}>
                      {statusLabel}
                      {offer.age_days !== null ? ` · ${formatDigits(offer.age_days, 'ar')} يوم` : ''}
                    </span>
                  </div>
                  <span style={{ fontSize: 10, color: MUTED }}>
                    {storeNames[offer.store_id] || 'محل غير معروف'} · {money(offer.price)} ج.م
                  </span>
                  <span style={{ fontSize: 10, color: MUTED, direction: 'ltr', textAlign: 'left', wordBreak: 'break-all' }}>
                    {offer.source_ref || 'مفيش مرجع مصدر'}
                  </span>
                  {!offer.usable_for_order && (
                    <span style={{ fontSize: 10.5, color: RED, fontWeight: 700 }}>
                      السعر ده مش صالح لطلب جديد لحد ما يتحقق مصدره.
                    </span>
                  )}
                  {offer.effective_status === 'stale' ? (
                    <button
                      type="button"
                      style={btn('#fff', ORANGE)}
                      onClick={() => {
                        setEditingOffer(offer.id);
                        setOfferForm({
                          store_id: offer.store_id,
                          name: offer.name,
                          unit: offer.unit || '',
                          price: String(offer.price),
                          source_type: offer.source_type,
                          source_ref: offer.source_ref || '',
                          captured_at: new Date().toISOString().slice(0, 10),
                          note: ''
                        });
                        flash('السعر اتفتح في الفورم فوق — راجع السعر والمصدر وسجّله بتاريخ النهاردة.');
                      }}
                    >
                      حدّث السعر
                    </button>
                  ) : offer.effective_status === 'unverified' ? (
                    <button
                      type="button"
                      style={btn('#fff', GREEN)}
                      onClick={async () => {
                        setBusy(offer.id);
                        const result = await rpc('verify_merchant_price_offer', {
                          p_offer_id: offer.id,
                          p_note: 'اتأكد من المصدر'
                        });
                        setBusy('');
                        if (result) {
                          flash('السعر اتأكد ومصدره متسجل.');
                          await loadShopOffers();
                        }
                      }}
                      disabled={busy === offer.id || !offer.source_ref}
                    >
                      {offer.source_ref ? 'تأكيد المصدر' : 'محتاج مصدر الأول'}
                    </button>
                  ) : null}
                </section>
              );
            })}
          {!shopOffers.length && (
            <p style={{ fontSize: 12, color: MUTED }}>مفيش أسعار محلات مسجّلة لسه.</p>
          )}
        </div>
      )}

      {tab === 'products' && (
        <div style={{ display: 'grid', gap: 8 }}>
          <input
            style={input}
            placeholder="ابحث باسم المنتج"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {products.map((product) => (
            <section key={product.id} style={card}>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                {product.image ? (
                  <img src={product.image} alt="" style={{ width: 44, height: 44, objectFit: 'cover', borderRadius: 8, border: `1px solid ${BORDER}` }} />
                ) : (
                  <div style={{ width: 44, height: 44, borderRadius: 8, background: ORANGE_SOFT }} />
                )}
                <div style={{ display: 'grid', gap: 2, flex: 1 }}>
                  <strong style={{ fontSize: 12 }}>{product.name}</strong>
                  <span style={{ fontSize: 10, color: MUTED }}>{product.section || 'من غير تصنيف'}</span>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                <input
                  style={{ ...input, width: 90 }}
                  inputMode="decimal"
                  value={draftValue(priceDraft[product.id], product.price)}
                  onChange={(e) => setPriceDraft((prev) => ({ ...prev, [product.id]: e.target.value }))}
                />
                <span style={{ fontSize: 11, color: MUTED }}>ج.م</span>
                <button type="button" style={btn(GREEN, '#fff')} onClick={() => void savePrice(product)} disabled={busy === product.id}>
                  حفظ السعر
                </button>
                <button type="button" style={btn('#fff', GREEN)} onClick={() => setEditing(product)}>
                  التفاصيل
                </button>
              </div>
              <label
                style={{
                  ...btn('#fff', GREEN),
                  border: `1px solid ${GREEN}`,
                  textAlign: 'center',
                  display: 'block',
                  padding: '8px 10px'
                }}
              >
                {busy === product.id ? 'بيتحفظ…' : 'تغيير الصورة'}
                <input
                  type="file"
                  accept="image/*"
                  style={{ display: 'none' }}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) void uploadImage(product, file);
                  }}
                />
              </label>
              {editing?.id === product.id && (
                <div style={{ display: 'grid', gap: 6, background: '#f9fafb', borderRadius: 8, padding: 8 }}>
                  <input
                    style={input}
                    defaultValue={product.name}
                    onChange={(e) => setEditing({ ...product, name: e.target.value })}
                  />
                  <textarea
                    style={{ ...input, minHeight: 60 }}
                    defaultValue={product.description || ''}
                    placeholder="الوصف"
                    onChange={(e) => setEditing({ ...product, description: e.target.value })}
                  />
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button
                      type="button"
                      style={btn(GREEN, '#fff')}
                      onClick={() =>
                        void saveDetails(product, {
                          name: editing.name,
                          description: editing.description || ''
                        })
                      }
                    >
                      حفظ التفاصيل
                    </button>
                    <button type="button" style={btn('#fff', MUTED)} onClick={() => setEditing(null)}>
                      إلغاء
                    </button>
                  </div>
                </div>
              )}
            </section>
          ))}
        </div>
      )}

      {tab === 'delivery' && (
        <div style={{ display: 'grid', gap: 8 }}>
          {fees.map((rule) => (
            <section key={rule.id} style={card}>
              <strong style={{ fontSize: 12 }}>{rule.area_name}</strong>
              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                <input
                  style={{ ...input, width: 90 }}
                  inputMode="decimal"
                  value={draftValue(feeDraft[rule.id], rule.flat_fee)}
                  onChange={(e) => setFeeDraft((prev) => ({ ...prev, [rule.id]: e.target.value }))}
                />
                <span style={{ fontSize: 11, color: MUTED }}>ج.م</span>
                <button type="button" style={btn(GREEN, '#fff')} onClick={() => void saveFee(rule)} disabled={busy === rule.id}>
                  حفظ
                </button>
              </div>
            </section>
          ))}
        </div>
      )}

      {tab === 'channels' && (
        <div style={{ display: 'grid', gap: 10 }}>
          <p style={{ margin: 0, fontSize: 11, color: MUTED, lineHeight: 1.7 }}>
            دي الوسائل اللي الطرف بيشوفها في صفحته وقت ما يرفع إثبات تحويل. المخفية مش بتظهرله
            خالص، لكن بتفضل في السجل والتحويلات القديمة اللي اتدفعت بيها زي ما هي.
          </p>

          {channels.map((channel) => {
            const draft =
              channelDraft[channel.id] || {
                name_ar: channel.name_ar,
                channel_type: channel.channel_type || 'other',
                account_label: channel.account_label || '',
                bank_name: channel.bank_name || '',
                payment_link: channel.payment_link || '',
                ussd_code: channel.ussd_code || '',
                sort_order: String(channel.sort_order)
              };
            const setDraft = (patch: Partial<typeof draft>) =>
              setChannelDraft((prev) => ({ ...prev, [channel.id]: { ...draft, ...patch } }));
            return (
              <section key={channel.id} style={card}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 6 }}>
                  <strong style={{ fontSize: 12 }}>
                    {channel.channel_type === 'instapay'
                      ? 'إنستاباي'
                      : channel.channel_type === 'wallet'
                        ? 'محفظة إلكترونية'
                        : channel.channel_type === 'cash'
                          ? 'كاش'
                          : channel.channel_type === 'bank'
                            ? 'تحويل بنكي'
                            : 'وسيلة دفع'}
                    {channel.bank_name ? ` · ${channel.bank_name}` : ''}
                  </strong>
                  <span style={{ fontSize: 10, fontWeight: 800, color: channel.is_active ? GREEN : MUTED }}>
                    {channel.is_active ? 'ظاهر للطرف' : 'مخفي'}
                    {channel.payment_link ? ' · بيفتح لينك' : ' · بينسخ الرقم'}
                  </span>
                </div>
                <input
                  value={draft.name_ar}
                  onChange={(event) => setDraft({ name_ar: event.target.value })}
                  placeholder="الاسم الظاهر للناس"
                  style={input}
                />
                <select
                  value={draft.channel_type}
                  onChange={(event) => setDraft({ channel_type: event.target.value })}
                  style={input}
                >
                  <option value="instapay">إنستاباي</option>
                  <option value="wallet">محفظة إلكترونية</option>
                  <option value="cash">كاش</option>
                  <option value="bank">بنك</option>
                  <option value="other">تاني</option>
                </select>
                <input
                  value={draft.account_label}
                  onChange={(event) => setDraft({ account_label: event.target.value })}
                  placeholder="الرقم أو المعرّف"
                  dir="ltr"
                  style={{ ...input, textAlign: 'left' }}
                />
                <input
                  value={draft.bank_name}
                  onChange={(event) => setDraft({ bank_name: event.target.value })}
                  placeholder="اسم البنك (لو فيه)"
                  style={input}
                />
                <input
                  value={draft.payment_link}
                  onChange={(event) => setDraft({ payment_link: event.target.value })}
                  placeholder="رابط الدفع (اختياري، https://…)"
                  dir="ltr"
                  style={{ ...input, textAlign: 'left' }}
                />
                <input
                  value={draft.ussd_code}
                  onChange={(event) => setDraft({ ussd_code: event.target.value })}
                  placeholder="كود المحفظة (مثال: *9*7*{number}*{amount}#)"
                  dir="ltr"
                  style={{ ...input, textAlign: 'left' }}
                />
                <div style={{ display: 'flex', gap: 6 }}>
                  <input
                    value={draft.sort_order}
                    onChange={(event) => setDraft({ sort_order: event.target.value })}
                    placeholder="ترتيب العرض"
                    inputMode="numeric"
                    dir="ltr"
                    style={{ ...input, flex: 1, minWidth: 0, textAlign: 'left' }}
                  />
                  <button
                    type="button"
                    style={btn('#fff', GREEN)}
                    disabled={busy === channel.id}
                    onClick={async () => {
                      setBusy(channel.id);
                      const result = await rpc('set_payment_channel', {
                        p_id: channel.id,
                        p_code: channel.code,
                        p_name_ar: draft.name_ar,
                        p_account_label: draft.account_label.trim() || null,
                        p_account_name: null,
                        p_is_active: channel.is_active,
                        p_sort_order: Number(draft.sort_order) || channel.sort_order,
                        p_channel_type: draft.channel_type,
                        p_bank_name: draft.bank_name.trim() || null,
                        p_payment_link: draft.payment_link.trim() || null,
                        p_ussd_code: draft.ussd_code.trim() || null
                      });
                      setBusy('');
                      if (result) {
                        flash('الوسيلة اتحدثت.');
                        await loadChannels();
                      }
                    }}
                  >
                    حفظ
                  </button>
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    type="button"
                    style={btn(channel.is_active ? '#fff' : GREEN_SOFT, channel.is_active ? ORANGE : GREEN)}
                    disabled={busy === channel.id}
                    onClick={async () => {
                      setBusy(channel.id);
                      const result = await rpc('set_payment_channel', {
                        p_id: channel.id,
                        p_code: channel.code,
                        p_name_ar: draft.name_ar,
                        p_account_label: draft.account_label.trim() || null,
                        p_account_name: null,
                        p_is_active: !channel.is_active,
                        p_sort_order: Number(draft.sort_order) || channel.sort_order,
                        p_channel_type: draft.channel_type,
                        p_bank_name: draft.bank_name.trim() || null,
                        p_payment_link: draft.payment_link.trim() || null,
                        p_ussd_code: draft.ussd_code.trim() || null
                      });
                      setBusy('');
                      if (result) {
                        flash(channel.is_active ? 'الوسيلة اتخفت.' : 'الوسيلة بقت ظاهرة للطرف.');
                        await loadChannels();
                      }
                    }}
                  >
                    {channel.is_active ? 'اخفيها' : 'اظهرها'}
                  </button>
                  <span style={{ fontSize: 10, color: MUTED, alignSelf: 'center' }}>
                    {channel.updated_at
                      ? `آخر تعديل ${new Date(channel.updated_at).toLocaleString('ar-EG')}`
                      : 'لسه ماتعدلتش'}
                  </span>
                </div>
              </section>
            );
          })}

          <section style={card}>
            <strong style={{ fontSize: 12, color: GREEN }}>ضيف وسيلة</strong>
            <input
              value={channelForm.name_ar}
              onChange={(event) => setChannelForm((prev) => ({ ...prev, name_ar: event.target.value }))}
              placeholder="الاسم الظاهر للناس"
              style={input}
            />
            <select
              value={channelForm.channel_type}
              onChange={(event) => setChannelForm((prev) => ({ ...prev, channel_type: event.target.value }))}
              style={input}
            >
              <option value="instapay">إنستاباي</option>
              <option value="wallet">محفظة إلكترونية</option>
              <option value="cash">كاش</option>
              <option value="bank">بنك</option>
              <option value="other">تاني</option>
            </select>
            <input
              value={channelForm.account_label}
              onChange={(event) => setChannelForm((prev) => ({ ...prev, account_label: event.target.value }))}
              placeholder="الرقم أو المعرّف"
              dir="ltr"
              style={{ ...input, textAlign: 'left' }}
            />
            <input
              value={channelForm.bank_name}
              onChange={(event) => setChannelForm((prev) => ({ ...prev, bank_name: event.target.value }))}
              placeholder="اسم البنك (لو فيه)"
              style={input}
            />
            <input
              value={channelForm.payment_link}
              onChange={(event) => setChannelForm((prev) => ({ ...prev, payment_link: event.target.value }))}
              placeholder="رابط الدفع (اختياري، https://…)"
              dir="ltr"
              style={{ ...input, textAlign: 'left' }}
            />
            <input
              value={channelForm.ussd_code}
              onChange={(event) => setChannelForm((prev) => ({ ...prev, ussd_code: event.target.value }))}
              placeholder="كود المحفظة (مثال: *9*7*{number}*{amount}#)"
              dir="ltr"
              style={{ ...input, textAlign: 'left' }}
            />
            <button
              type="button"
              style={btn(GREEN, '#fff')}
              disabled={busy === 'channel'}
              onClick={async () => {
                if (!channelForm.name_ar.trim()) {
                  flash('اكتب اسم الوسيلة.', true);
                  return;
                }
                setBusy('channel');
                const result = await rpc('set_payment_channel', {
                  p_id: null,
                  p_code: channelForm.name_ar.trim().toLowerCase().replace(/\s+/g, '_'),
                  p_name_ar: channelForm.name_ar.trim(),
                  p_account_label: channelForm.account_label.trim() || null,
                  p_account_name: null,
                  p_is_active: true,
                  p_sort_order: Number(channelForm.sort_order) || 100,
                  p_channel_type: channelForm.channel_type,
                  p_bank_name: channelForm.bank_name.trim() || null,
                  p_payment_link: channelForm.payment_link.trim() || null,
                  p_ussd_code: channelForm.ussd_code.trim() || null
                });
                setBusy('');
                if (result) {
                  flash('الوسيلة اتضافت.');
                  setChannelForm({
                    name_ar: '',
                    channel_type: 'instapay',
                    account_label: '',
                    bank_name: '',
                    payment_link: '',
                    ussd_code: '',
                    sort_order: '100'
                  });
                  await loadChannels();
                }
              }}
            >
              ضيف وسيلة
            </button>
          </section>
        </div>
      )}

      {tab === 'money' && (
        <div style={{ display: 'grid', gap: 10 }}>
          <p style={{ margin: 0, fontSize: 11, color: MUTED, lineHeight: 1.7 }}>
            كل حركة عمولة بتتسجل هنا: استحقاق وقت الطلب، عكس لو الطلب اتلغى، وتحصيل لما الفلوس
            تدخل. الرصيد = المستحق − المعكوس − المتحصّل.
          </p>

          <section style={card}>
            <strong style={{ fontSize: 12, color: GREEN }}>تحويلات بانتظار المراجعة</strong>
            <span style={{ fontSize: 10, color: MUTED, lineHeight: 1.6 }}>
              الطرف بيرفع الإثبات من صفحته، والاعتماد من هنا. الاعتماد بيسجل التحصيل في الدفتر
              وبيربطه بصورة التحويل، والرفض بيسجل السبب ومش بيلمس الرصيد.
            </span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {[
                { key: 'pending' as const, label: 'بانتظار المراجعة' },
                { key: 'approved' as const, label: 'معتمدة' },
                { key: 'rejected' as const, label: 'مرفوضة' },
                { key: 'all' as const, label: 'الكل' }
              ].map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setTransferStatus(item.key)}
                  style={btn(transferStatus === item.key ? GREEN : '#fff', transferStatus === item.key ? '#fff' : GREEN)}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <select
              value={transferChannel}
              onChange={(event) => setTransferChannel(event.target.value)}
              style={input}
            >
              <option value="all">كل الوسائل</option>
              {channels.map((channel) => (
                <option key={channel.id} value={channel.code}>
                  {channel.name_ar}
                </option>
              ))}
            </select>
            {transfers.map((row) => (
              <div
                key={row.id}
                style={{ display: 'grid', gap: 4, borderTop: `1px solid ${BORDER}`, paddingTop: 7 }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 6 }}>
                  <strong style={{ fontSize: 11.5 }}>
                    {partyLabel(row.party_type, row.party_id)} · {money(row.amount)} ج.م
                  </strong>
                  <span
                    style={{
                      fontSize: 10,
                      fontWeight: 800,
                      color: row.status === 'approved' ? GREEN : row.status === 'rejected' ? RED : ORANGE
                    }}
                  >
                    {row.status === 'approved' ? 'معتمدة' : row.status === 'rejected' ? 'مرفوضة' : 'بانتظار المراجعة'}
                  </span>
                </div>
                <span style={{ fontSize: 10, color: MUTED }}>
                  {row.channel_name || 'وسيلة مش معروفة'}
                  {row.reference ? ` · ${row.reference}` : ''}
                  {row.receiver_name ? ` · استلمها ${row.receiver_name}` : ''}
                  {' · '}
                  {new Date(row.submitted_at).toLocaleString('ar-EG')}
                </span>
                {row.note ? <span style={{ fontSize: 10, color: MUTED }}>{row.note}</span> : null}
                {row.reject_reason ? (
                  <span style={{ fontSize: 10, color: RED }}>سبب الرفض: {row.reject_reason}</span>
                ) : null}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  <button type="button" style={btn('#fff', GREEN)} onClick={() => void openProof(row.proof_path)}>
                    شوف صورة التحويل
                  </button>
                  {row.status === 'pending' && (
                    <>
                      <button
                        type="button"
                        style={btn(GREEN, '#fff')}
                        disabled={busy === row.id}
                        onClick={async () => {
                          setBusy(row.id);
                          const result = await rpc('review_commission_transfer', {
                            p_id: row.id,
                            p_approve: true,
                            p_note: null
                          });
                          setBusy('');
                          if (result) {
                            flash('التحويل اتاعتمد واتسجل في الدفتر.');
                            await Promise.all([loadTransfers(), loadSummary(), loadMovements()]);
                          }
                        }}
                      >
                        اعتماد
                      </button>
                      <input
                        value={rejectDraft[row.id] || ''}
                        onChange={(event) =>
                          setRejectDraft((prev) => ({ ...prev, [row.id]: event.target.value }))
                        }
                        placeholder="سبب الرفض"
                        style={{ ...input, flex: 1, minWidth: 0 }}
                      />
                      <button
                        type="button"
                        style={btn('#fff', RED)}
                        disabled={busy === row.id}
                        onClick={async () => {
                          const reason = (rejectDraft[row.id] || '').trim();
                          if (!reason) {
                            flash('اكتب سبب الرفض الأول.', true);
                            return;
                          }
                          setBusy(row.id);
                          const result = await rpc('review_commission_transfer', {
                            p_id: row.id,
                            p_approve: false,
                            p_note: reason
                          });
                          setBusy('');
                          if (result) {
                            flash('التحويل اترفض والسبب اتسجل.');
                            await loadTransfers();
                          }
                        }}
                      >
                        رفض
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
            {!transfers.length && (
              <p style={{ fontSize: 12, color: MUTED }}>مفيش تحويلات بالفلتر ده.</p>
            )}
          </section>

          <section style={card}>
            <strong style={{ fontSize: 12, color: GREEN }}>الأرصدة حسب الطرف</strong>
            {summary.length === 0 && (
              <span style={{ fontSize: 11, color: MUTED }}>مفيش أرصدة عمولات لسه.</span>
            )}
            {summary.map((row) => (
              <div
                key={`${row.party_type}-${row.party_id}`}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: 8,
                  borderTop: `1px solid ${BORDER}`,
                  paddingTop: 6
                }}
              >
                <div style={{ display: 'grid', gap: 2 }}>
                  <strong style={{ fontSize: 11.5 }}>{partyLabel(row.party_type, row.party_id)}</strong>
                  <span style={{ fontSize: 10, color: MUTED }}>
                    {partyTypeLabel(row.party_type)} · استحق {money(row.accrued)} · عكس{' '}
                    {money(row.reversed)} · تحصّل {money(row.collected)}
                  </span>
                </div>
                <div style={{ display: 'grid', gap: 2, justifyItems: 'end' }}>
                  <strong style={{ fontSize: 12, color: row.balance > 0 ? ORANGE : GREEN }}>
                    {money(row.balance)} ج.م
                  </strong>
                  <button
                    type="button"
                    style={btn('#fff', GREEN)}
                    onClick={() =>
                      setCollectForm((prev) => ({
                        ...prev,
                        party_type: row.party_type,
                        party_id: row.party_id,
                        amount: row.balance > 0 ? row.balance.toFixed(2) : ''
                      }))
                    }
                  >
                    تحصيل
                  </button>
                </div>
              </div>
            ))}
          </section>

          <section style={card}>
            <strong style={{ fontSize: 12, color: GREEN }}>تسجيل تحصيل</strong>
            <div style={{ display: 'grid', gap: 6 }}>
              <select
                value={collectForm.party_type}
                onChange={(event) =>
                  setCollectForm((prev) => ({ ...prev, party_type: event.target.value }))
                }
                style={input}
              >
                <option value="merchant">تاجر</option>
                <option value="courier">مندوب</option>
                <option value="company">شركة توصيل</option>
                <option value="provider">شريك فني</option>
              </select>
              <select
                value={collectForm.party_id}
                onChange={(event) =>
                  setCollectForm((prev) => ({ ...prev, party_id: event.target.value }))
                }
                style={input}
              >
                <option value="">اختار الطرف</option>
                {partyOptions(collectForm.party_type).map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.name}
                  </option>
                ))}
                {collectForm.party_id &&
                  !partyOptions(collectForm.party_type).some(
                    (option) => option.id === collectForm.party_id
                  ) && (
                    <option value={collectForm.party_id}>
                      {partyLabel(collectForm.party_type, collectForm.party_id)}
                    </option>
                  )}
              </select>
              <input
                value={collectForm.amount}
                onChange={(event) =>
                  setCollectForm((prev) => ({ ...prev, amount: event.target.value }))
                }
                placeholder="المبلغ المحصّل"
                inputMode="decimal"
                dir="ltr"
                style={{ ...input, textAlign: 'left' }}
              />
              <select
                value={collectForm.payment_method}
                onChange={(event) =>
                  setCollectForm((prev) => ({ ...prev, payment_method: event.target.value }))
                }
                style={input}
              >
                <option value="cash">كاش</option>
                <option value="bank_transfer">تحويل بنكي</option>
                <option value="settlement_deduction">خصم من التسوية</option>
                <option value="other">تاني</option>
              </select>
              <input
                value={collectForm.note}
                onChange={(event) =>
                  setCollectForm((prev) => ({ ...prev, note: event.target.value }))
                }
                placeholder="ملاحظة (اختياري)"
                style={input}
              />
              <button
                type="button"
                style={btn(GREEN, '#fff')}
                disabled={busy === 'collect'}
                onClick={async () => {
                  const amount = Number(collectForm.amount);
                  if (!collectForm.party_id.trim() || !Number.isFinite(amount) || amount <= 0) {
                    flash('لازم معرّف الطرف ومبلغ أكبر من صفر.', true);
                    return;
                  }
                  setBusy('collect');
                  const result = await rpc('post_commission_collection', {
                    p_party_type: collectForm.party_type,
                    p_party_id: collectForm.party_id.trim(),
                    p_amount: amount,
                    p_payment_method: collectForm.payment_method,
                    p_note: collectForm.note.trim() || null
                  });
                  setBusy('');
                  if (result) {
                    flash('التحصيل اتسجل في الحركات.');
                    setCollectForm((prev) => ({ ...prev, amount: '', note: '' }));
                    await loadSummary();
                    await loadMovements();
                  }
                }}
              >
                سجّل التحصيل
              </button>
            </div>
          </section>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {[
              { key: 'all' as const, label: 'الكل' },
              { key: 'merchant' as const, label: 'تجار' },
              { key: 'courier' as const, label: 'مناديب' },
              { key: 'company' as const, label: 'شركات' },
              { key: 'provider' as const, label: 'شركاء' }
            ].map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setMoneyParty(item.key)}
                style={btn(moneyParty === item.key ? GREEN : '#fff', moneyParty === item.key ? '#fff' : GREEN)}
              >
                {item.label}
              </button>
            ))}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {[
              { key: 'all' as const, label: 'كل الحركات' },
              { key: 'charge' as const, label: 'استحقاق' },
              { key: 'reversal' as const, label: 'عكس' },
              { key: 'collection' as const, label: 'تحصيل' }
            ].map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setMoneyEntry(item.key)}
                style={btn(moneyEntry === item.key ? ORANGE : '#fff', moneyEntry === item.key ? '#fff' : ORANGE)}
              >
                {item.label}
              </button>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            <input
              type="date"
              value={moneyFrom}
              onChange={(event) => setMoneyFrom(event.target.value)}
              style={{ ...input, flex: 1, minWidth: 0 }}
            />
            <input
              type="date"
              value={moneyTo}
              onChange={(event) => setMoneyTo(event.target.value)}
              style={{ ...input, flex: 1, minWidth: 0 }}
            />
          </div>
          <button type="button" style={btn('#fff', GREEN)} onClick={exportCsv}>
            تنزيل CSV للحركات المعروضة
          </button>

          {movements.map((row) => (
            <section key={row.id} style={{ ...card, gap: 3 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 6 }}>
                <strong style={{ fontSize: 11.5, color: row.entry_type === 'collection' ? GREEN : ORANGE }}>
                  {entryTypeLabel(row.entry_type)} · {partyLabel(row.party_type, row.party_id)}
                </strong>
                <strong style={{ fontSize: 11.5 }}>
                  {money(row.entry_type === 'collection' ? Math.abs(row.amount) : row.amount)} ج.م
                </strong>
              </div>
              <span style={{ fontSize: 10, color: MUTED }}>
                {partyTypeLabel(row.party_type)}
                {row.balance_after !== null ? ` · الرصيد بعدها ${money(row.balance_after)}` : ''}
                {row.payment_method ? ` · ${row.payment_method}` : ''}
                {row.order_id ? ` · طلب ${row.order_id.slice(0, 8)}` : ''}
              </span>
              <span style={{ fontSize: 10, color: MUTED }}>
                {new Date(row.created_at).toLocaleString('ar-EG')}
                {row.note ? ` · ${row.note}` : ''}
              </span>
            </section>
          ))}
          {!movements.length && (
            <p style={{ fontSize: 12, color: MUTED }}>مفيش حركات مالية بالفلتر ده.</p>
          )}
        </div>
      )}

      {tab === 'log' && (
        <div style={{ display: 'grid', gap: 6 }}>
          {log.map((row) => (
            <section key={row.id} style={{ ...card, gap: 3 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <strong style={{ fontSize: 11, color: GREEN }}>
                  {row.kind === 'commission'
                    ? 'نسبة عمولة'
                    : row.kind === 'commission_toggle'
                      ? 'تفعيل/إيقاف فئة'
                      : row.kind === 'commission_add'
                        ? 'فئة جديدة'
                        : row.kind === 'override'
                          ? 'استثناء منتج'
                          : row.kind === 'delivery_fee'
                            ? 'رسوم توصيل'
                            : row.kind === 'product_price'
                              ? 'سعر/تفاصيل منتج'
                              : 'عكس عمولة'}
                </strong>
                <span style={{ fontSize: 10, color: MUTED }}>
                  {new Date(row.changed_at).toLocaleString('ar-EG')}
                </span>
              </div>
              <span style={{ fontSize: 11, direction: 'ltr', textAlign: 'left' }}>{row.target}</span>
              <span style={{ fontSize: 11, color: MUTED }}>
                {row.old_value !== null ? `${money(Number(row.old_value))} → ` : ''}
                {row.new_value !== null ? money(Number(row.new_value)) : ''}
                {row.note ? ` · ${row.note}` : ''}
              </span>
            </section>
          ))}
          {!log.length && <p style={{ fontSize: 12, color: MUTED }}>مفيش تعديلات مسجّلة لسه.</p>}
        </div>
      )}
    </div>
  );
}
