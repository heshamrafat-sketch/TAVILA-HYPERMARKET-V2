// src/App.tsx import React, { useEffect, useMemo, useRef, useState } from 'react'; import { ShoppingCart, User, Home, CreditCard, Search, MapPin, ChevronUp, Plus, Minus, Trash2, X, ArrowLeft, Store, Truck, ShieldCheck, Headset, Sparkles, Upload, Eye, Package, LogOut } from 'lucide-react';

import GlobalProductSearch from './GlobalProductSearch'; import { catalog } from './catalog'; import { products as catalogProducts } from './products'; import CustomerLocation from './CustomerLocation'; import Checkout from './Checkout'; import { translateCategory, formatMoney } from './translations';

type Language = 'ar' | 'en';

type StoreProduct = { id: string; name: string; description: string; price: number | null; category: string; subcategory: string; image: string | null; brand: string; variant: string; packSize: string; availability: 'available' | 'out_of_stock' | 'coming_soon' | 'price_pending'; };

type NearbyStoreItem = { id: string; nameAr: string; nameEn: string; isActive: boolean; isSubscribed: boolean; };

type BottomPanel = 'account' | 'payment' | 'partner' | null; type PartnerRole = 'merchant' | 'courier' | 'delivery_company'; type PaymentMethodOption = | 'visa' | 'mastercard' | 'meeza' | 'ewallet' | 'instapay' | 'other';

type ActiveWorkspaceRole = | 'super_admin' | 'management' | 'merchant' | 'customer' | 'courier' | 'delivery_company' | null;

type OrderStage = | 'approved_with_merchant' | 'heading_to_merchant' | 'picked_up_from_merchant' | 'on_the_way' | 'delivered_to_customer' | 'cash_collected' | 'settled_to_management_net_fee';

type DeliveryOrderRecord = { id: string; customerName: string; merchantName: string; merchantLocation: string; courierName: string; deliveryCompanyName: string; itemSummary: string; dateTime: string; amount: number; deliveryFee: number; cashCollected: boolean; settledToManagement: boolean; returned: boolean; stage: OrderStage; };

type MerchantProductDraft = { id: string; name: string; price: string; details: string; stockCount: string; category: string; subcategory: string; imageUrl: string; approvalStatus: 'pending_approval' | 'approved_by_management_and_admin'; soldLog: { saleId: string; courierName: string; dateTime: string; value: number; priceReceived: boolean; }; };

type CustomerSubscriptionData = { name: string; email: string; password: string; address: string; phone: string; activationCode: string; isVerified: boolean; isPaid: boolean; lastVisitedSection: string; };

type PartnerSubscriptionRecord = { id: string; role: PartnerRole; name: string; email: string; password: string; phone: string; whatsapp: string; storeName: string; address: string; commercialRegisterImage: string; idCardImage: string; vehicleType: string; driverLicenseImage: string; vehicleLicenseImage: string; activationCode: string; isVerified: boolean; isPaid: boolean; };

const SUPER_ADMIN_FULL_NAME = 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي'; const SUPER_ADMIN_OWNER_FIRST_NAME = 'هشام'; const SUPER_ADMIN_OWNER_EMAILS = ['hesham.rafat@gmail.com']; const SUPER_ADMIN_OWNER_PHONES = ['01272007394', '01224966506', '01096549960'];

const SUPER_ADMIN_DEFAULT_PIN = 'TAVILA-GM-2026'; const SUPER_ADMIN_DEFAULT_GOOGLE_CODE = 'G-774920';

const LOGO_IMAGE = '/IMG_٢٠٢٦١١٢٩_٠٧١٧٥٨.png?v=3'; const HERO_IMAGE = '/file_000000007f1c81f49c9c06c7c3d3cf9b.png?v=3'; const SPLASH_IMAGE = '/1000252655.png'; const CLEAN_REFERENCE_IMAGE = '/1000252690.jpg';

const INITIAL_HIDDEN_INSTAPAY = '01224966506'; const INITIAL_HIDDEN_WALLET = '01096549960';

const EMPTY_CUSTOMER_SUB: CustomerSubscriptionData = { name: '', email: '', password: '', address: '', phone: '', activationCode: '', isVerified: false, isPaid: false, lastVisitedSection: 'الصفحة الرئيسية' };

const sanitizeInput = (val: string): string => val .replace(/<script\b[^<](?:(?!</script>)<[^<])</script>/gi, '') .replace(/<[^>]>?/gm, '') .replace(/javascript:/gi, '');

const normalizeDigits = (val: string): string => val.replace(/\D/g, '').trim();

const isOwnerIdentityMatch = (params: { name?: string; email?: string; phone?: string; }): boolean => { const cleanEmail = (params.email || '').trim().toLowerCase(); const cleanPhone = normalizeDigits(params.phone || ''); const cleanName = (params.name || '').trim();

const emailMatch = Boolean( cleanEmail && SUPER_ADMIN_OWNER_EMAILS.includes(cleanEmail) ); const phoneMatch = Boolean( cleanPhone && SUPER_ADMIN_OWNER_PHONES.some(p => normalizeDigits(p) === cleanPhone) ); const nameMatch = Boolean( cleanName && (cleanName.includes(SUPER_ADMIN_OWNER_FIRST_NAME) || cleanName.includes('هشام')) );

return emailMatch && phoneMatch && nameMatch; };

const getFirstNameOnly = (fullName: string): string => { const parts = fullName.trim().split(/\s+/).filter(Boolean); return parts[0] || ''; };

const paymentMethodChoices: Array<{ id: PaymentMethodOption; ar: string; en: string; }> = [ { id: 'visa', ar: 'فيزا (Visa)', en: 'Visa' }, { id: 'mastercard', ar: 'ماستر كارد (Mastercard)', en: 'Mastercard' }, { id: 'meeza', ar: 'ميزة (Meeza)', en: 'Meeza' }, { id: 'ewallet', ar: 'محفظة إلكترونية', en: 'E-Wallet' }, { id: 'instapay', ar: 'إنستا باي (InstaPay)', en: 'InstaPay' }, { id: 'other', ar: 'خيارات أخرى', en: 'Other Options' } ];

const defaultNearbyStores: NearbyStoreItem[] = [ { id: 'st-1', nameAr: 'تافيلا ماركت الرئيسي', nameEn: 'TAVILA Main Market', isActive: true, isSubscribed: true }, { id: 'st-2', nameAr: 'سوبر ماركت الأمل', nameEn: 'Al-Amal Supermarket', isActive: true, isSubscribed: true }, { id: 'st-3', nameAr: 'ماركت النور', nameEn: 'Al-Noor Market', isActive: true, isSubscribed: false }, { id: 'st-4', nameAr: 'هايبر السعادة', nameEn: 'Al-Saada Hyper', isActive: false, isSubscribed: false } ];

const initialDeliveryOrders: DeliveryOrderRecord[] = [ { id: 'ORD-101', customerName: 'أحمد محمود', merchantName: 'تافيلا ماركت الرئيسي', merchantLocation: 'بورسعيد - حي الشرق - شارع الجمهورية', courierName: 'كابتن كريم حسن', deliveryCompanyName: 'شركة السريع للتوصيل', itemSummary: 'عصائر طبيعية + ألبان طازجة (3 أصناف)', dateTime: '2026-12-03 04:15', amount: 450, deliveryFee: 35, cashCollected: true, settledToManagement: false, returned: false, stage: 'cash_collected' }, { id: 'ORD-102', customerName: 'منى السيد', merchantName: 'سوبر ماركت الأمل', merchantLocation: 'بورسعيد - حي الضواحي', courierName: 'كابتن يوسف عادل', deliveryCompanyName: 'شركة الدلتا اللوجستية', itemSummary: 'مخبوزات ومعجنات + مجمدات (4 أصناف)', dateTime: '2026-12-03 03:40', amount: 620, deliveryFee: 40, cashCollected: true, settledToManagement: true, returned: false, stage: 'settled_to_management_net_fee' }, { id: 'ORD-103', customerName: 'سامح إبراهيم', merchantName: 'ماركت النور', merchantLocation: 'بورفؤاد - وسط المدينة', courierName: 'كابتن كريم حسن', deliveryCompanyName: 'شركة السريع للتوصيل', itemSummary: 'منظفات منزلية (2 صنف)', dateTime: '2026-12-03 02:50', amount: 210, deliveryFee: 30, cashCollected: false, settledToManagement: false, returned: true, stage: 'approved_with_merchant' } ];

const initialMerchantDrafts: MerchantProductDraft[] = [ { id: 'MP-1', name: 'دجاج مجمد صافي 1.2 كجم', price: '165', details: 'تبريد وتجميد قياسي - معبأ جاهز للطهي', stockCount: '45', category: 'المجمدات', subcategory: 'دواجن مجمدة', imageUrl: '/1795931586770.jpg', approvalStatus: 'pending_approval', soldLog: { saleId: 'SL-901', courierName: 'كابتن كريم حسن', dateTime: '2026-12-03 04:10', value: 330, priceReceived: true } } ];

const categoryImages: Record<string, string> = { 'الخضروات والفاكهة': 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=700&q=85', 'اللحوم والدواجن': 'https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?auto=format&fit=crop&w=700&q=85', 'الأسماك والمأكولات البحرية': 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=700&q=85', 'الألبان والجبن': 'https://images.unsplash.com/photo-1628088062854-d1870b4553da?auto=format&fit=crop&w=700&q=85', 'البقالة والحبوب': 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=700&q=85', 'المشروبات والعصائر': 'https://images.unsplash.com/photo-1544145945-f9045340c7e?auto=format&fit=crop&w=700&q=85', 'المجمدات': '/1795931586770.jpg', 'المخبوزات والمعجنات': 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=700&q=85', 'الحلويات والآيس كريم': 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=700&q=85', 'المطاعم والوجبات الجاهزة': 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=700&q=85', 'البيتزا والفطائر': 'https://images.unsplash.com/photo-1579751626657-72bc17010498?auto=format&fit=crop&w=700&q=85', 'الكافيهات والمشروبات الساخنة': 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=700&q=85', 'المنظفات والمنزل': 'https://images.unsplash.com/photo-1585421514284-efb74c2b69ba?auto=format&fit=crop&w=700&q=85', 'العناية الشخصية': 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=700&q=85', 'مستحضرات التجميل والعناية بالبشرة': 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=700&q=85' };

const categorySubtitles: Record<string, { ar: string; en: string }> = { 'الخضروات والفاكهة': { ar: 'طازجة كل يوم', en: 'Fresh every day' }, 'اللحوم والدواجن': { ar: 'جودة تختارها', en: 'Quality you can choose' }, 'الأسماك والمأكولات البحرية': { ar: 'اختيارات بحرية طازجة', en: 'Fresh seafood choices' }, 'الألبان والجبن': { ar: 'منتجات يومية', en: 'Daily essentials' }, 'البقالة والحبوب': { ar: 'كل أساسيات البيت', en: 'Everyday essentials' }, 'المشروبات والعصائر': { ar: 'انتعاش في كل وقت', en: 'Refreshments for every moment' }, 'المجمدات': { ar: 'سهولة وسرعة التحضير', en: 'Easy and quick preparation' }, 'المخبوزات والمعجنات': { ar: 'طازجة وشهية', en: 'Fresh and delicious' }, 'الحلويات والآيس كريم': { ar: 'حلاوة كل يوم', en: 'A little sweetness every day' } };

const foodCategories = new Set([ 'الخضروات والفاكهة', 'اللحوم والدواجن', 'الأسماك والمأكولات البحرية', 'الألبان والجبن', 'البقالة والحبوب', 'المشروبات والعصائر', 'المجمدات', 'المخبوزات والمعجنات', 'الحلويات والآيس كريم', 'المطاعم والوجبات الجاهزة', 'البيتزا والفطائر', 'الكافيهات والمشروبات الساخنة' ]);

const normalizeText = (value: string): string => value.trim().replace(/\s+/g, ' ').toLocaleLowerCase('ar');

const generateActivationCode = (): string => String(Math.floor(100000 + Math.random() * 900000));

const readFileAsDataUrl = (file: File): Promise=> new Promise((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(String(reader.result || '')); reader.onerror = () => reject(reader.error); reader.readAsDataURL(file); });

const detailedProducts: StoreProduct[] = catalogProducts.map(item => ({ id: item.id, name: item.name, description: item.variant, price: item.retailPrice, category: item.category, subcategory: item.subcategory, image: item.imageUrl, brand: item.brand, variant: item.variant, packSize: item.packSize, availability: item.availability }));

const existingProductKeys = new Set( detailedProducts.map( item => ${item.category}|${normalizeText(item.subcategory)}|${normalizeText(item.name)} ) );

const additionalCatalogProducts: StoreProduct[] = catalog.flatMap((category, categoryIndex) => category.subcategories.flatMap((subcategory, subcategoryIndex) => subcategory.products .map((productName, productIndex) => { const key = ${category.name}|${normalizeText(subcategory.name)}|${normalizeText(productName)}; if (existingProductKeys.has(key)) return null; existingProductKeys.add(key);

    return {
      id: `catalog-${categoryIndex}-${subcategoryIndex}-${productIndex}`,
      name: productName,
      description: 'صنف من كتالوج تافيلا',
      price: null,
      category: category.name,
      subcategory: subcategory.name,
      image: null,
      brand: '',
      variant: productName,
      packSize: '',
      availability: 'price_pending' as const
    };
  })
  .filter((item): item is StoreProduct => item !== null)

) );

const products: StoreProduct[] = [...detailedProducts, ...additionalCatalogProducts];

const isFoodOrDrink = (item: StoreProduct): boolean => foodCategories.has(item.category);

const canAddToCart = (item: StoreProduct): boolean => { if (item.availability === 'out_of_stock') return false; if (isFoodOrDrink(item)) return true; return item.availability === 'available' && item.price !== null; };

const getCategoryImage = (name: string): string => categoryImages[name] || 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=700&q=85';

function ProductPrice({ item, language }: { item: StoreProduct; language: Language }) { if (isFoodOrDrink(item)) { return ( {item.price === null ? language === 'ar' ? 'السعر يحدد عند الطلب' : 'Price on request' : formatMoney(language, item.price)}  ); }

return ( <> {item.price !== null && {formatMoney(language, item.price)}} {language === 'ar' ? 'قريبًا' : 'Coming soon'} </> ); }

const TAVILA_NEW_FONT_CSS = ` @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800;900&display=swap');

.tavila-app.tavila-modern-font, .tavila-app.tavila-modern-font * { font-family: 'Cairo', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif !important; }

.tavila-app.tavila-modern-font h1, .tavila-app.tavila-modern-font h2, .tavila-app.tavila-modern-font h3, .tavila-app.tavila-modern-font strong { letter-spacing: -0.015em; }

.tavila-app.tavila-modern-font p, .tavila-app.tavila-modern-font span, .tavila-app.tavila-modern-font button, .tavila-app.tavila-modern-font input, .tavila-app.tavila-modern-font select { line-height: 1.55; } `;

export default function App() { const [language, setLanguage] = useState(() => { try { return localStorage.getItem('tavila-language') === 'en' ? 'en' : 'ar'; } catch { return 'ar'; } });

const [showSessionSplash, setShowSessionSplash] = useState(() => { try { return sessionStorage.getItem('tavila-session-splash-shown') !== 'true'; } catch { return false; } });

const dismissSessionSplash = () => { setShowSessionSplash(false); try { sessionStorage.setItem('tavila-session-splash-shown', 'true'); } catch { // تجاهل خطأ التخزين } };

const [hiddenInstaPayNumber, setHiddenInstaPayNumber] = useState(INITIAL_HIDDEN_INSTAPAY); const [hiddenWalletNumber, setHiddenWalletNumber] = useState(INITIAL_HIDDEN_WALLET); const [newInstaPayDraft, setNewInstaPayDraft] = useState(INITIAL_HIDDEN_INSTAPAY); const [newWalletDraft, setNewWalletDraft] = useState(INITIAL_HIDDEN_WALLET); const [showHiddenChannelsForGM, setShowHiddenChannelsForGM] = useState(false);

const [activeAdminPin, setActiveAdminPin] = useState(() => { try { return localStorage.getItem('tavila-super-admin-pin') || SUPER_ADMIN_DEFAULT_PIN; } catch { return SUPER_ADMIN_DEFAULT_PIN; } }); const [newAdminPinDraft, setNewAdminPinDraft] = useState(''); const [gmailApprovalChecked, setGmailApprovalChecked] = useState(false);

const [merchantOrderNotificationsActive, setMerchantOrderNotificationsActive] = useState(true); const [courierOrderNotificationsActive, setCourierOrderNotificationsActive] = useState(true);

const [freeActivationCode, setFreeActivationCode] = useState(() => generateActivationCode()); const [codeDeliveryChannel, setCodeDeliveryChannel] = useState<'phone' | 'whatsapp' | 'gmail'>('whatsapp'); const [codeDeliveryTarget, setCodeDeliveryTarget] = useState('');

const [orderFinancialAdj, setOrderFinancialAdj] = useState< Record<string, { discount: number; bonus: number; settledToTavila: boolean }>

({});

const [securityAlertsLog, setSecurityAlertsLog] = useState<string[]>([ المدير العام المعتمد: ${SUPER_ADMIN_FULL_NAME} ]); const lastActionTimeRef = useRef(0);

const recordAuditEntry = (entry: string) => { setSecurityAlertsLog(prev => [sanitizeInput(entry), ...prev.slice(0, 24)]); };

const [nearbyStores] = useState<NearbyStoreItem[]>(defaultNearbyStores); const [isRefreshingStores, setIsRefreshingStores] = useState(false);

const [authenticatedMemberRole, setAuthenticatedMemberRole] = useState(null);

const [adminPinInput, setAdminPinInput] = useState(''); const [adminGoogleCodeInput, setAdminGoogleCodeInput] = useState(''); const [superAdminUnlocked, setSuperAdminUnlocked] = useState(false); const [superAdminTab, setSuperAdminTab] = useState< 'subscribers' | 'orders' | 'delivered' | 'returned' | 'accounts' | 'ledger' | 'pnl'

('subscribers');

const [activeRoleWorkspace, setActiveRoleWorkspace] = useState(null);

const [showOwnerRoleConfirmation, setShowOwnerRoleConfirmation] = useState(false); const [pendingOwnerRoleChoice, setPendingOwnerRoleChoice] = useState<Exclude<ActiveWorkspaceRole, null>>('super_admin');

const [customerSub, setCustomerSub] = useState(() => { try { const saved = JSON.parse(localStorage.getItem('tavila-customer-sub') || 'null'); if (saved && typeof saved === 'object') { return { ...EMPTY_CUSTOMER_SUB, ...saved, activationCode: saved.activationCode || generateActivationCode() }; } } catch { // تجاهل خطأ التخزين } return { ...EMPTY_CUSTOMER_SUB, activationCode: generateActivationCode() }; });

const [customerCodeInput, setCustomerCodeInput] = useState(''); const [customerConfirmedWelcome, setCustomerConfirmedWelcome] = useState(false); const [welcomeSearchQuery, setWelcomeSearchQuery] = useState('');

const [partnerRole, setPartnerRole] = useState('merchant'); const [partnerName, setPartnerName] = useState(''); const [partnerEmail, setPartnerEmail] = useState(''); const [partnerPassword, setPartnerPassword] = useState(''); const [partnerPhone, setPartnerPhone] = useState(''); const [partnerWhatsapp, setPartnerWhatsapp] = useState(''); const [partnerStoreName, setPartnerStoreName] = useState(''); const [partnerAddress, setPartnerAddress] = useState(''); const [commercialRegisterImage, setCommercialRegisterImage] = useState(''); const [idCardImage, setIdCardImage] = useState(''); const [vehicleType, setVehicleType] = useState(''); const [driverLicenseImage, setDriverLicenseImage] = useState(''); const [vehicleLicenseImage, setVehicleLicenseImage] = useState(''); const [partnerActivationCode, setPartnerActivationCode] = useState(() => generateActivationCode()); const [partnerCodeInput, setPartnerCodeInput] = useState('');

const [partnerRecords, setPartnerRecords] = useState<PartnerSubscriptionRecord[]>(() => { try { return JSON.parse(localStorage.getItem('tavila-partner-records') || '[]'); } catch { return []; } });

const [deliveryOrders, setDeliveryOrders] = useState<DeliveryOrderRecord[]>(() => { try { const saved = JSON.parse(localStorage.getItem('tavila-delivery-orders') || 'null'); return Array.isArray(saved) && saved.length > 0 ? saved : initialDeliveryOrders; } catch { return initialDeliveryOrders; } }); const [highlightedOrderIds, setHighlightedOrderIds] = useState<Record<string, boolean>>({}); const [selectedCourierName, setSelectedCourierName] = useState('كابتن كريم حسن'); const [selectedDeliveryCompanyName, setSelectedDeliveryCompanyName] = useState('شركة السريع للتوصيل');

const [merchantDrafts, setMerchantDrafts] = useState<MerchantProductDraft[]>(() => { try { const saved = JSON.parse(localStorage.getItem('tavila-merchant-drafts') || 'null'); return Array.isArray(saved) && saved.length > 0 ? saved : initialMerchantDrafts; } catch { return initialMerchantDrafts; } }); const [newProdName, setNewProdName] = useState(''); const [newProdPrice, setNewProdPrice] = useState(''); const [newProdDetails, setNewProdDetails] = useState(''); const [newProdStock, setNewProdStock] = useState('10'); const [newProdCategory, setNewProdCategory] = useState(catalog[0]?.name || 'البقالة والحبوب'); const [newProdSubcategory, setNewProdSubcategory] = useState( catalog[0]?.subcategories[0]?.name || 'أساسيات' ); const [newProdImage, setNewProdImage] = useState('');

const [pnlPeriodLabel, setPnlPeriodLabel] = useState('ديسمبر 2026 - الفترة الحالية'); const [pnlRevenues, setPnlRevenues] = useState(48500); const [pnlExpenses, setPnlExpenses] = useState(19200);

const [selectedPaymentMethod, setSelectedPaymentMethod] = useState(() => { try { const saved = localStorage.getItem('tavila-payment-method') as PaymentMethodOption | null; return saved || 'visa'; } catch { return 'visa'; } }); const [paymentCardNumber, setPaymentCardNumber] = useState(() => { try { return localStorage.getItem('tavila-card-number') || ''; } catch { return ''; } }); const [paymentCardExpiry, setPaymentCardExpiry] = useState(() => { try { return localStorage.getItem('tavila-card-expiry') || ''; } catch { return ''; } }); const [walletOrInstapayPhone, setWalletOrInstapayPhone] = useState(() => { try { return localStorage.getItem('tavila-wallet-instapay-phone') || ''; } catch { return ''; } }); const [otherPaymentOptionText, setOtherPaymentOptionText] = useState(() => { try { return localStorage.getItem('tavila-other-payment-text') || ''; } catch { return ''; } }); const [cardEnabledForLater, setCardEnabledForLater] = useState(() => { try { return localStorage.getItem('tavila-card-enabled-later') !== 'false'; } catch { return true; } }); const [panelFeedback, setPanelFeedback] = useState('');

const [search, setSearch] = useState(''); const [cart, setCart] = useState<Record<string, number>>(() => { try { return JSON.parse(localStorage.getItem('tavila-cart') || '{}'); } catch { return {}; } });

const [selectedCategory, setSelectedCategory] = useState<string | null>(null); const [selectedSubcategory, setSelectedSubcategory] = useState<string | null>(null); const [selectedProduct, setSelectedProduct] = useState<StoreProduct | null>(null); const [showCart, setShowCart] = useState(false); const [showSearch, setShowSearch] = useState(false); const [showSearchIcon, setShowSearchIcon] = useState(false); const [bottomPanel, setBottomPanel] = useState(null); const [currentPath, setCurrentPath] = useState(window.location.pathname);

const cartSectionRef = useRef<HTMLElement | null>(null); const productScrollPosition = useRef<number | null>(null);

const isArabic = language === 'ar'; const direction = isArabic ? 'rtl' : 'ltr';

const isAuthorizedOwner = useMemo(() => { const subMatch = isOwnerIdentityMatch({ name: customerSub.name, email: customerSub.email, phone: customerSub.phone }); const partnerMatch = partnerRecords.some(rec => isOwnerIdentityMatch({ name: rec.name, email: rec.email, phone: rec.phone }) ); return subMatch || partnerMatch; }, [customerSub.name, customerSub.email, customerSub.phone, partnerRecords]);

const hasActiveSession = Boolean( authenticatedMemberRole || activeRoleWorkspace || customerSub.isVerified || customerConfirmedWelcome );

const headerFirstNameOnly = useMemo(() => { if (!customerSub.isVerified || !customerSub.name) return ''; return getFirstNameOnly(customerSub.name); }, [customerSub.isVerified, customerSub.name]);

useEffect(() => { try { localStorage.setItem('tavila-language', language); localStorage.setItem('tavila-cart', JSON.stringify(cart)); localStorage.setItem('tavila-customer-sub', JSON.stringify(customerSub)); localStorage.setItem('tavila-partner-records', JSON.stringify(partnerRecords)); localStorage.setItem('tavila-delivery-orders', JSON.stringify(deliveryOrders)); localStorage.setItem('tavila-merchant-drafts', JSON.stringify(merchantDrafts)); localStorage.setItem('tavila-super-admin-pin', activeAdminPin); localStorage.setItem('tavila-payment-method', selectedPaymentMethod); localStorage.setItem('tavila-card-number', paymentCardNumber); localStorage.setItem('tavila-card-expiry', paymentCardExpiry); localStorage.setItem('tavila-wallet-instapay-phone', walletOrInstapayPhone); localStorage.setItem('tavila-other-payment-text', otherPaymentOptionText); localStorage.setItem('tavila-card-enabled-later', String(cardEnabledForLater)); } catch { // استمرار عمل التطبيق عند تعذر التخزين المحلي }

document.documentElement.lang = language;
document.documentElement.dir = direction;

}, [ language, cart, direction, customerSub, partnerRecords, deliveryOrders, merchantDrafts, activeAdminPin, selectedPaymentMethod, paymentCardNumber, paymentCardExpiry, walletOrInstapayPhone, otherPaymentOptionText, cardEnabledForLater ]);

useEffect(() => { const onScroll = () => setShowSearchIcon(window.scrollY > 120); window.addEventListener('scroll', onScroll, { passive: true }); onScroll(); return () => window.removeEventListener('scroll', onScroll); }, []);

useEffect(() => { const onPopState = () => setCurrentPath(window.location.pathname); window.addEventListener('popstate', onPopState); return () => window.removeEventListener('popstate', onPopState); }, []);

useEffect(() => { if (showCart) { cartSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }); } }, [showCart]);

const selectedCatalogCategory = catalog.find(category => category.name === selectedCategory);

const availableSubcategories = useMemo(() => { const productSubcategories = products .filter(item => item.category === selectedCategory) .map(item => item.subcategory) .filter(Boolean);

const catalogSubcategories = selectedCatalogCategory
  ? selectedCatalogCategory.subcategories.map(item => item.name)
  : [];

return Array.from(new Set([...catalogSubcategories, ...productSubcategories]));

}, [selectedCategory, selectedCatalogCategory]);

const merchantSubcategories = useMemo(() => { return ( catalog.find(cat => cat.name === newProdCategory)?.subcategories.map(s => s.name) || [] ); }, [newProdCategory]);

const filteredCategories = useMemo(() => { return catalog.filter(category => normalizeText(category.name).includes(normalizeText(search)) ); }, [search]);

const filteredProducts = useMemo(() => { return products.filter(item => { const matchesCategory = !selectedCategory || item.category === selectedCategory; const matchesSubcategory = !selectedSubcategory || item.subcategory === selectedSubcategory;

  const searchable = [
    item.name,
    item.brand,
    item.variant,
    item.packSize,
    item.category,
    item.subcategory,
    item.description
  ].join(' ');

  return (
    matchesCategory &&
    matchesSubcategory &&
    normalizeText(searchable).includes(normalizeText(search))
  );
});

}, [search, selectedCategory, selectedSubcategory]);

const cartItems = products.filter(item => (cart[item.id] || 0) > 0); const cartCount = Object.values(cart).reduce((sum, count) => sum + count, 0);

const knownTotal = cartItems.reduce( (sum, item) => sum + (item.price ?? 0) * cart[item.id], 0 );

const pendingPriceCount = cartItems .filter(item => item.price === null) .reduce((sum, item) => sum + cart[item.id], 0);

const openProductDetails = (item: StoreProduct) => { productScrollPosition.current = window.scrollY; setSelectedProduct(item); setCustomerSub(prev => ({ ...prev, lastVisitedSection: تفاصيل منتج: ${item.name} })); };

const closeProductDetails = () => { setSelectedProduct(null); if (productScrollPosition.current !== null) { window.scrollTo(0, productScrollPosition.current); productScrollPosition.current = null; } };

const addToCart = (id: string) => { const item = products.find(product => product.id === id); if (!item || !canAddToCart(item)) return;

setCart(old => ({ ...old, [id]: (old[id] || 0) + 1 }));
setCustomerSub(prev => ({
  ...prev,
  lastVisitedSection: `أضاف للسلة: ${item.name}`
}));
setShowCart(true);

};

const changeQuantity = (id: string, amount: number) => { setCart(old => { const next = { ...old }; const quantity = (next[id] || 0) + amount; if (quantity <= 0) delete next[id]; else next[id] = quantity; return next; }); };

const removeFromCart = (id: string) => { setCart(old => { const next = { ...old }; delete next[id]; return next; }); };

const openCategory = (name: string) => { setSelectedCategory(name); setSelectedSubcategory(null); setSearch(''); setCustomerSub(prev => ({ ...prev, lastVisitedSection: قسم: ${name} })); };

const closeCategory = () => { setSelectedCategory(null); setSelectedSubcategory(null); setSearch(''); };

const goToProducts = () => { setActiveRoleWorkspace(null); setCustomerConfirmedWelcome(false); setSelectedCategory(null); setSelectedSubcategory(null); setSearch(''); setSelectedProduct(null); setShowCart(false); if (window.location.pathname !== '/products') { window.history.pushState({}, '', '/products'); } setCurrentPath('/products'); setCustomerSub(prev => ({ ...prev, lastVisitedSection: 'كل المنتجات' })); window.scrollTo({ top: 0, behavior: 'smooth' }); };

const goToHome = () => { if (window.location.pathname !== '/') { window.history.pushState({}, '', '/'); } setCurrentPath('/'); setActiveRoleWorkspace(null); setCustomerConfirmedWelcome(false); setSelectedCategory(null); setSelectedSubcategory(null); setSelectedProduct(null); setShowCart(false); setBottomPanel(null); setSearch(''); setCustomerSub(prev => ({ ...prev, lastVisitedSection: 'الصفحة الرئيسية' })); window.scrollTo({ top: 0, behavior: 'smooth' }); };

const goToCheckout = () => { window.history.pushState({}, '', '/checkout'); setCurrentPath('/checkout'); setShowCart(false); window.scrollTo(0, 0); };

const selectProductFromSearch = (product: { id: string }) => { const item = products.find(productItem => productItem.id === product.id); if (item) { openProductDetails(item); setShowSearch(false); } };

const handleRefreshNearbyStores = () => { setIsRefreshingStores(true); setTimeout(() => { setIsRefreshingStores(false); }, 350); };

const handleCustomerSubscribe = (e: React.FormEvent) => { e.preventDefault(); const now = Date.now(); if (now - lastActionTimeRef.current < 300) return; lastActionTimeRef.current = now;

const enteredCode = customerCodeInput.trim();
const codeMatches =
  !enteredCode ||
  enteredCode === customerSub.activationCode ||
  enteredCode === freeActivationCode;

if (!codeMatches) {
  setPanelFeedback(
    isArabic
      ? `كود التفعيل غير مطابق (${customerSub.activationCode})`
      : `Activation code mismatch (${customerSub.activationCode})`
  );
  return;
}

const cleanName = sanitizeInput(customerSub.name.trim());
const cleanEmail = sanitizeInput(customerSub.email.trim());
const cleanPhone = sanitizeInput(customerSub.phone.trim());
const cleanAddress = sanitizeInput(customerSub.address.trim());

setCustomerSub(prev => ({
  ...prev,
  name: cleanName,
  email: cleanEmail,
  address: cleanAddress,
  phone: cleanPhone,
  isVerified: true,
  isPaid: false
}));

const matchedOwner = isOwnerIdentityMatch({
  name: cleanName,
  email: cleanEmail,
  phone: cleanPhone
});

if (matchedOwner) {
  setAuthenticatedMemberRole('super_admin');
  setPendingOwnerRoleChoice('super_admin');
  setSuperAdminUnlocked(false);
  setShowOwnerRoleConfirmation(true);
  setBottomPanel(null);
  setCustomerConfirmedWelcome(false);
  setPanelFeedback('');
  recordAuditEntry(`دخول صاحب الهوية المعتمدة: ${cleanName}`);
} else {
  setAuthenticatedMemberRole('customer');
  setShowOwnerRoleConfirmation(false);
  setWelcomeSearchQuery('');
  setCustomerConfirmedWelcome(true);
  setPanelFeedback('');
  recordAuditEntry(`اشتراك عميل: ${cleanName}`);
}

};

const handleImageUpload = async ( file: File | undefined, setter: (dataUrl: string) => void ) => { if (!file) return; try { const dataUrl = await readFileAsDataUrl(file); setter(dataUrl); } catch { // تجاهل خطأ القراءة } };

const handlePartnerSubmit = (e: React.FormEvent) => { e.preventDefault(); const entered = partnerCodeInput.trim(); const isCodeOk = !entered || entered === partnerActivationCode || entered === freeActivationCode;

if (!isCodeOk) {
  setPanelFeedback(
    isArabic
      ? `كود التفعيل غير مطابق (${partnerActivationCode})`
      : `Activation code mismatch (${partnerActivationCode})`
  );
  return;
}

const cleanPartnerName = sanitizeInput(partnerName.trim());
const cleanPartnerEmail = sanitizeInput(partnerEmail.trim());
const cleanPartnerPhone = sanitizeInput(partnerPhone.trim());

const newRecord: PartnerSubscriptionRecord = {
  id: `PRT-${Date.now().toString().slice(-5)}`,
  role: partnerRole,
  name: cleanPartnerName,
  email: cleanPartnerEmail,
  password: partnerPassword,
  phone: cleanPartnerPhone,
  whatsapp: sanitizeInput(partnerWhatsapp.trim() || partnerPhone.trim()),
  storeName: sanitizeInput(partnerStoreName.trim()),
  address: sanitizeInput(partnerAddress.trim()),
  commercialRegisterImage,
  idCardImage,
  vehicleType: sanitizeInput(vehicleType.trim()),
  driverLicenseImage,
  vehicleLicenseImage,
  activationCode: partnerActivationCode,
  isVerified: true,
  isPaid: false
};

const matchedOwner = isOwnerIdentityMatch({
  name: cleanPartnerName,
  email: cleanPartnerEmail,
  phone: cleanPartnerPhone
});

setPartnerRecords(prev => [newRecord, ...prev]);

if (matchedOwner) {
  setAuthenticatedMemberRole('super_admin');
  setPendingOwnerRoleChoice(partnerRole);
  setSuperAdminUnlocked(false);
  setShowOwnerRoleConfirmation(true);
  setBottomPanel(null);
  recordAuditEntry(`دخول صاحب الهوية المعتمدة كشريك (${partnerRole}): ${newRecord.name}`);
} else {
  setAuthenticatedMemberRole(partnerRole);
  setActiveRoleWorkspace(partnerRole);
  setShowOwnerRoleConfirmation(false);
  setBottomPanel(null);
  recordAuditEntry(`اشتراك شريك (${partnerRole}): ${newRecord.name}`);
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
setVehicleType('');
setDriverLicenseImage('');
setVehicleLicenseImage('');
setPanelFeedback('');

};

const handleConfirmOwnerRoleEntry = () => { if (!isAuthorizedOwner) { setShowOwnerRoleConfirmation(false); return; } setShowOwnerRoleConfirmation(false); setAuthenticatedMemberRole('super_admin'); if (pendingOwnerRoleChoice === 'super_admin') { setSuperAdminUnlocked(false); setAdminPinInput(''); setAdminGoogleCodeInput(''); } setActiveRoleWorkspace(pendingOwnerRoleChoice); setPanelFeedback(''); recordAuditEntry(تأكيد دخول صاحب الصلاحيات بصفة: ${pendingOwnerRoleChoice}); };

const handleUnlockSuperAdmin = (e: React.FormEvent) => { e.preventDefault(); if (!isAuthorizedOwner) { setPanelFeedback( isArabic ? 'هذه الصفحة مخصصة لصاحب الإيميل والتليفون والاسم المعتمد فقط.' : 'Restricted to the authorized owner identity only.' ); return; }

const validPin = adminPinInput.trim() === activeAdminPin;
const validGoogle = adminGoogleCodeInput.trim() === SUPER_ADMIN_DEFAULT_GOOGLE_CODE;

if (validPin && validGoogle) {
  setSuperAdminUnlocked(true);
  setAuthenticatedMemberRole('super_admin');
  setActiveRoleWorkspace('super_admin');
  setPanelFeedback('');
  recordAuditEntry(`دخول المدير العام: ${SUPER_ADMIN_FULL_NAME}`);
} else {
  setPanelFeedback(
    isArabic
      ? 'الرقم السري أو كود جوجل الخاص بالمدير العام غير صحيح.'
      : 'Invalid Super Admin PIN or Google code.'
  );
  recordAuditEntry('محاولة دخول غير صحيحة لصفحة المدير العام');
}

};

const handleLogoutRole = () => { const loggedOutRole = authenticatedMemberRole || activeRoleWorkspace || 'account'; setActiveRoleWorkspace(null); setAuthenticatedMemberRole(null); setShowOwnerRoleConfirmation(false); setSuperAdminUnlocked(false); setShowHiddenChannelsForGM(false); setCustomerConfirmedWelcome(false); setWelcomeSearchQuery(''); setCustomerCodeInput(''); setAdminPinInput(''); setAdminGoogleCodeInput(''); setNewAdminPinDraft(''); setGmailApprovalChecked(false); setCustomerSub({ ...EMPTY_CUSTOMER_SUB, activationCode: generateActivationCode() }); setPartnerRecords([]); try { localStorage.removeItem('tavila-customer-sub'); localStorage.removeItem('tavila-partner-records'); } catch { // تجاهل خطأ التخزين } setPanelFeedback( isArabic ? 'تم تسجيل الخروج من الحساب بنجاح.' : 'Logged out of your account successfully.' ); recordAuditEntry(تسجيل خروج من الحساب (${loggedOutRole})); };

const updateOrderStage = (orderId: string, stage: OrderStage) => { setDeliveryOrders(prev => prev.map(ord => { if (ord.id !== orderId) return ord; return { ...ord, stage, cashCollected: stage === 'cash_collected' || stage === 'settled_to_management_net_fee' ? true : ord.cashCollected, settledToManagement: stage === 'settled_to_management_net_fee' ? true : ord.settledToManagement }; }) ); recordAuditEntry(تحديث مرحلة الطلب ${orderId} إلى ${stage}); };

const toggleHighlightOrder = (orderId: string) => { setHighlightedOrderIds(prev => ({ ...prev, [orderId]: !prev[orderId] })); };

const handleCreateMerchantProductDraft = (e: React.FormEvent) => { e.preventDefault(); if (!newProdName.trim()) return; const numericPrice = Number(newProdPrice) || 0; const created: MerchantProductDraft = { id: MP-${Date.now().toString().slice(-4)}, name: sanitizeInput(newProdName.trim()), price: newProdPrice || '0', details: sanitizeInput(newProdDetails.trim()) || 'تفاصيل المنتج للعميل', stockCount: newProdStock || '1', category: newProdCategory, subcategory: newProdSubcategory, imageUrl: newProdImage || LOGO_IMAGE, approvalStatus: 'pending_approval', soldLog: { saleId: SL-${Date.now().toString().slice(-4)}, courierName: selectedCourierName, dateTime: new Date().toISOString().slice(0, 16).replace('T', ' '), value: numericPrice, priceReceived: false } }; setMerchantDrafts(prev => [created, ...prev]); setNewProdName(''); setNewProdPrice(''); setNewProdDetails(''); setNewProdStock('10'); setNewProdImage(''); setPanelFeedback( isArabic ? 'تم إرسال المنتج للنشر؛ لن يتم نشره للعميل إلا بعد موافقة الإدارة والمدير العام.' : 'Product sent for publication; awaits Management & General Manager approval.' ); };

const handleApproveMerchantProduct = (draftId: string) => { setMerchantDrafts(prev => prev.map(d => d.id === draftId ? { ...d, approvalStatus: 'approved_by_management_and_admin' } : d ) ); };

const deliveredOrders = deliveryOrders.filter( o => !o.returned && (o.stage === 'delivered_to_customer' || o.stage === 'cash_collected' || o.stage === 'settled_to_management_net_fee') ); const returnedOrders = deliveryOrders.filter(o => o.returned); const totalSalesAmount = deliveryOrders.reduce((s, o) => s + o.amount, 0); const totalDeliveryFees = deliveryOrders.reduce((s, o) => s + o.deliveryFee, 0); const todayDateString = new Date().toISOString().slice(0, 10);

if (currentPath === '/checkout') { return ( <Checkout language={language} items={cartItems.map(item => ({ id: item.id, name: item.name, price: item.price, quantity: cart[item.id] }))} onBackToCart={() => { window.history.pushState({}, '', '/'); setCurrentPath('/'); setShowCart(true); }} onSubmitOrder={() => { window.alert( isArabic ? 'تم التحقق من البيانات محليًا، لكن لم يتم إرسال طلب فعلي حتى الآن.' : 'Your details were checked locally. No real order has been submitted yet.' ); }} /> ); }

return ( <div className={app tavila-app tavila-modern-font ${selectedCategory ? 'category-open' : ''}} dir={direction} lang={language} > 

  {showSessionSplash && (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 10060,
        background: '#0008',
        display: 'grid',
        placeItems: 'center',
        padding: 16
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 380,
          background: '#fff',
          borderRadius: 18,
          padding: 16,
          textAlign: 'center',
          display: 'grid',
          gap: 10
        }}
      >
        <img
          src={SPLASH_IMAGE}
          alt="TAVILA"
          loading="lazy"
          onError={e => {
            e.currentTarget.src = LOGO_IMAGE;
          }}
          style={{ width: '100%', maxHeight: 220, objectFit: 'contain', borderRadius: 12 }}
        />
        <strong style={{ color: '#14532d', fontSize: 16 }}>TAVILA</strong>
        <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
          <button type="button" className="tavila-primary" onClick={dismissSessionSplash}>
            {isArabic ? 'دخول' : 'Enter'}
          </button>
          <button type="button" className="tavila-role-chip" onClick={dismissSessionSplash}>
            {isArabic ? 'إغلاق' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  )}

  <header className="tavila-header">
    <div className="tavila-brand">
      <img
        src={LOGO_IMAGE}
        alt="TAVILA"
        loading="lazy"
        onError={e => {
          e.currentTarget.src = CLEAN_REFERENCE_IMAGE;
        }}
      />
      <div>
        <h1>TAVILA</h1>
        {headerFirstNameOnly ? (
          <button
            type="button"
            className="tavila-owner-name-btn"
            onClick={() => {
              if (isAuthorizedOwner) {
                setPendingOwnerRoleChoice(activeRoleWorkspace || 'super_admin');
                setShowOwnerRoleConfirmation(true);
              } else {
                setActiveRoleWorkspace('customer');
              }
            }}
            title={isArabic ? 'فتح صفحتك' : 'Open your page'}
          >
            {headerFirstNameOnly}
          </button>
        ) : (
          <p>{isArabic ? 'كل احتياجاتك في مكان واحد' : 'Everything in one place'}</p>
        )}
      </div>
    </div>

    <div className="tavila-header-actions">
      <button
        type="button"
        className="tavila-language-btn"
        onClick={() => setLanguage(value => (value === 'ar' ? 'en' : 'ar'))}
        aria-label={isArabic ? 'Switch to English' : 'التبديل إلى العربية'}
      >
        {isArabic ? 'EN' : 'ع'}
      </button>
      <button
        type="button"
        className="tavila-icon-btn"
        onClick={() => setShowCart(value => !value)}
        aria-label={isArabic ? 'السلة' : 'Cart'}
      >
        <ShoppingCart size={19} />
        {cartCount > 0 && <span className="tavila-count">{cartCount}</span>}
      </button>
      <button
        type="button"
        className="tavila-icon-btn"
        onClick={() => {
          setPanelFeedback('');
          setBottomPanel('account');
        }}
        aria-label={isArabic ? 'حسابي' : 'My account'}
      >
        <User size={19} />
      </button>
    </div>
  </header>

  <div className="tavila-mini-cats-bar" aria-label={isArabic ? 'الأقسام المصغرة' : 'Mini categories'}>
    {catalog.slice(0, 6).map(cat => (
      <button
        key={cat.name}
        type="button"
        className="tavila-mini-cat-btn"
        onClick={() => openCategory(cat.name)}
      >
        {translateCategory(language, cat.name)}
      </button>
    ))}
  </div>

  <div className="tavila-location">
    <CustomerLocation />
  </div>

  {showOwnerRoleConfirmation && isAuthorizedOwner && (
    <section className="tavila-workspace-box" style={{ borderColor: '#f59e0b', background: '#fffdf7' }}>
      <div className="tavila-section-head">
        <div>
          <h2>
            {isArabic
              ? `تأكيد صفة الدخول — ${SUPER_ADMIN_OWNER_FIRST_NAME}`
              : `Confirm Role Entry — ${SUPER_ADMIN_OWNER_FIRST_NAME}`}
          </h2>
          <p>
            {isArabic
              ? 'تم التحقق من الاسم والإيميل ورقم الهاتف؛ اختر الصفة وأكد الدخول إلى صفحتك'
              : 'Identity verified; choose your role and confirm entry to your page'}
          </p>
        </div>
        <button
          type="button"
          className="tavila-view-all"
          onClick={() => setShowOwnerRoleConfirmation(false)}
        >
          {isArabic ? 'إغلاق' : 'Close'} <X size={14} />
        </button>
      </div>

      <div className="tavila-role-row">
        <button
          type="button"
          className={`tavila-role-chip ${pendingOwnerRoleChoice === 'super_admin' ? 'active' : ''}`}
          onClick={() => setPendingOwnerRoleChoice('super_admin')}
        >
          {isArabic ? 'المدير العام' : 'General Manager'}
        </button>
        <button
          type="button"
          className={`tavila-role-chip ${pendingOwnerRoleChoice === 'management' ? 'active' : ''}`}
          onClick={() => setPendingOwnerRoleChoice('management')}
        >
          {isArabic ? 'الإدارة' : 'Management'}
        </button>
        <button
          type="button"
          className={`tavila-role-chip ${pendingOwnerRoleChoice === 'merchant' ? 'active' : ''}`}
          onClick={() => setPendingOwnerRoleChoice('merchant')}
        >
          {isArabic ? 'التاجر' : 'Merchant'}
        </button>
        <button
          type="button"
          className={`tavila-role-chip ${pendingOwnerRoleChoice === 'courier' ? 'active' : ''}`}
          onClick={() => setPendingOwnerRoleChoice('courier')}
        >
          {isArabic ? 'التوصيل (مندوب)' : 'Courier'}
        </button>
        <button
          type="button"
          className={`tavila-role-chip ${pendingOwnerRoleChoice === 'delivery_company' ? 'active' : ''}`}
          onClick={() => setPendingOwnerRoleChoice('delivery_company')}
        >
          {isArabic ? 'شركات التوصيل' : 'Delivery Companies'}
        </button>
      </div>

      <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 10, flexWrap: 'wrap' }}>
        <button type="button" className="tavila-primary" onClick={handleConfirmOwnerRoleEntry}>
          {isArabic ? 'تأكيد الدخول إلى صفحتي' : 'Confirm Entry to My Page'}
        </button>
        <button type="button" className="tavila-role-chip" onClick={handleLogoutRole}>
          <LogOut size={13} style={{ verticalAlign: 'middle' }} />{' '}
          {isArabic ? 'تسجيل خروج من الحساب' : 'Logout from Account'}
        </button>
      </div>
    </section>
  )}

  {activeRoleWorkspace === 'super_admin' && isAuthorizedOwner && (
    <section className="tavila-workspace-box">
      <div className="tavila-section-head">
        <div>
          <h2>
            {isArabic
              ? `صفحة المدير العام — ${SUPER_ADMIN_OWNER_FIRST_NAME}`
              : `General Manager Page — ${SUPER_ADMIN_OWNER_FIRST_NAME}`}
          </h2>
          <p>
            {isArabic ? 'صفحة المدير العام الخاصة' : 'Private General Manager Page'}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button type="button" className="tavila-view-all" onClick={handleLogoutRole}>
            {isArabic ? 'تسجيل خروج من الحساب' : 'Logout from Account'}
          </button>
          <button type="button" className="tavila-view-all" onClick={() => setActiveRoleWorkspace(null)}>
            {isArabic ? 'إغلاق' : 'Close'} <X size={14} />
          </button>
        </div>
      </div>

      {!superAdminUnlocked ? (
        <form onSubmit={handleUnlockSuperAdmin} style={{ display: 'grid', gap: 8 }}>
          <input
            type="password"
            autoComplete="current-password"
            required
            className="tavila-input"
            value={adminPinInput}
            onChange={e => setAdminPinInput(e.target.value)}
            placeholder={isArabic ? 'الرقم السري للمدير العام' : 'Super Admin PIN'}
          />
          <input
            type="text"
            required
            className="tavila-input"
            value={adminGoogleCodeInput}
            onChange={e => setAdminGoogleCodeInput(e.target.value)}
            placeholder={isArabic ? 'كود جوجل للفتح' : 'Google unlock code'}
          />
          <button type="submit" className="tavila-primary">
            {isArabic ? 'فتح صفحة المدير العام' : 'Unlock General Manager Page'}
          </button>
          {panelFeedback && (
            <p style={{ margin: 0, fontSize: 12, fontWeight: 700, color: '#991b1b' }}>
              {panelFeedback}
            </p>
          )}
        </form>
      ) : (
        <>
          <div className="tavila-role-row">
            <button
              type="button"
              className={`tavila-role-chip ${superAdminTab === 'subscribers' ? 'active' : ''}`}
              onClick={() => setSuperAdminTab('subscribers')}
            >
              {isArabic ? 'المشتركون (تجار/عملاء/مناديب/شركات)' : 'Subscribers'}
            </button>
            <button
              type="button"
              className={`tavila-role-chip ${superAdminTab === 'orders' ? 'active' : ''}`}
              onClick={() => setSuperAdminTab('orders')}
            >
              {isArabic ? 'الطلبات' : 'Orders'}
            </button>
            <button
              type="button"
              className={`tavila-role-chip ${superAdminTab === 'delivered' ? 'active' : ''}`}
              onClick={() => setSuperAdminTab('delivered')}
            >
              {isArabic ? 'ما تم تسليمه' : 'Delivered'}
            </button>
            <button
              type="button"
              className={`tavila-role-chip ${superAdminTab === 'returned' ? 'active' : ''}`}
              onClick={() => setSuperAdminTab('returned')}
            >
              {isArabic ? 'ما تم إرجاعه' : 'Returned'}
            </button>
            <button
              type="button"
              className={`tavila-role-chip ${superAdminTab === 'accounts' ? 'active' : ''}`}
              onClick={() => setSuperAdminTab('accounts')}
            >
              {isArabic ? 'الحسابات والتقرير والرسم البياني' : 'Accounts & Chart'}
            </button>
            <button
              type="button"
              className={`tavila-role-chip ${superAdminTab === 'ledger' ? 'active' : ''}`}
              onClick={() => setSuperAdminTab('ledger')}
            >
              {isArabic ? 'دفتر الأستاذ اليومي والعام' : 'Daily & General Ledger'}
            </button>
            <button
              type="button"
              className={`tavila-role-chip ${superAdminTab === 'pnl' ? 'active' : ''}`}
              onClick={() => setSuperAdminTab('pnl')}
            >
              {isArabic ? 'الفترة والمكسب والخسارة' : 'Period P&L'}
            </button>
          </div>

          <div className="tavila-order-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <strong>{isArabic ? 'قنوات الاستلام المخفية (إنستا / المحفظة)' : 'Hidden Payment Channels'}</strong>
              <button
                type="button"
                className="tavila-role-chip"
                onClick={() => setShowHiddenChannelsForGM(v => !v)}
              >
                {showHiddenChannelsForGM ? (isArabic ? 'إخفاء' : 'Hide') : (isArabic ? 'إظهار' : 'Show')}
              </button>
            </div>
            {showHiddenChannelsForGM && (
              <p style={{ margin: '6px 0' }}>
                InstaPay: <strong>{hiddenInstaPayNumber}</strong> | Wallet: <strong>{hiddenWalletNumber}</strong>
              </p>
            )}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 6, marginTop: 6 }}>
              <input
                type="tel"
                className="tavila-input"
                value={newInstaPayDraft}
                onChange={e => setNewInstaPayDraft(sanitizeInput(e.target.value))}
                placeholder={isArabic ? 'رقم إنستا' : 'InstaPay'}
              />
              <input
                type="tel"
                className="tavila-input"
                value={newWalletDraft}
                onChange={e => setNewWalletDraft(sanitizeInput(e.target.value))}
                placeholder={isArabic ? 'رقم المحفظة' : 'Wallet'}
              />
              <button
                type="button"
                className="tavila-role-chip active"
                onClick={() => {
                  setHiddenInstaPayNumber(newInstaPayDraft);
                  setHiddenWalletNumber(newWalletDraft);
                  setPanelFeedback(isArabic ? 'تم تحديث أرقام إنستا والمحفظة.' : 'Payment numbers updated.');
                  recordAuditEntry('تحديث أرقام إنستا والمحفظة بواسطة المدير العام');
                }}
              >
                {isArabic ? 'تحديث' : 'Update'}
              </button>
            </div>

            <div style={{ display: 'grid', gap: 6, marginTop: 10, paddingTop: 8, borderTop: '1px solid #f1e5dc' }}>
              <input
                type="text"
                className="tavila-input"
                value={newAdminPinDraft}
                onChange={e => setNewAdminPinDraft(sanitizeInput(e.target.value))}
                placeholder={isArabic ? 'كود دخول الإدارة الجديد' : 'New admin PIN'}
              />
              <label style={{ fontSize: 11, fontWeight: 700 }}>
                <input
                  type="checkbox"
                  checked={gmailApprovalChecked}
                  onChange={e => setGmailApprovalChecked(e.target.checked)}
                />{' '}
                {isArabic ? 'تأكيد الموافقة من بريد Gmail' : 'Confirm Gmail approval'}
              </label>
              <button
                type="button"
                className="tavila-role-chip"
                onClick={() => {
                  if (!gmailApprovalChecked) {
                    setPanelFeedback(
                      isArabic
                        ? 'يرجى تأكيد الموافقة من بريد Gmail أولاً.'
                        : 'Please confirm Gmail approval first.'
                    );
                    return;
                  }
                  if (newAdminPinDraft.trim().length < 4) {
                    setPanelFeedback(
                      isArabic
                        ? 'يجب أن يتكون كود دخول الإدارة الجديد من 4 أحرف أو أكثر.'
                        : 'New admin PIN must be at least 4 characters.'
                    );
                    return;
                  }
                  const updatedPin = newAdminPinDraft.trim();
                  setActiveAdminPin(updatedPin);
                  setAdminPinInput(updatedPin);
                  setNewAdminPinDraft('');
                  setGmailApprovalChecked(false);
                  setPanelFeedback(
                    isArabic
                      ? 'تم حفظ كود دخول الإدارة الجديد بنجاح.'
                      : 'New admin PIN saved successfully.'
                  );
                  recordAuditEntry('تغيير كود دخول الإدارة بتأكيد Gmail');
                }}
              >
                {isArabic ? 'حفظ كود الإدارة الجديد' : 'Save New Admin PIN'}
              </button>
              {panelFeedback && (
                <p style={{ margin: 0, fontSize: 12, fontWeight: 700, color: '#14532d' }}>
                  {panelFeedback}
                </p>
              )}
            </div>
          </div>

          {superAdminTab === 'subscribers' && (
            <div style={{ fontSize: 12 }}>
              <p>
                <strong>{isArabic ? 'العميل المسجل:' : 'Customer:'}</strong>{' '}
                {customerSub.name || '-'} | {customerSub.phone || '-'} | {customerSub.email || '-'}
              </p>
              {partnerRecords.map(p => (
                <div className="tavila-order-card" key={p.id}>
                  <strong>{p.role}</strong> — {p.name} | {p.phone} | {p.whatsapp || '-'} | {p.email || '-'}
                </div>
              ))}
              {partnerRecords.length === 0 && (
                <p style={{ color: '#777' }}>{isArabic ? 'لا توجد سجلات شركاء مضافة بعد.' : 'No partner records yet.'}</p>
              )}
            </div>
          )}

          {superAdminTab === 'orders' &&
            deliveryOrders.map(ord => {
              const adj = orderFinancialAdj[ord.id] || {
                discount: 0,
                bonus: 0,
                settledToTavila: ord.settledToManagement
              };
              const netAmount = ord.amount - adj.discount + adj.bonus;
              return (
                <div className="tavila-order-card" key={ord.id}>
                  <strong>{ord.id}</strong> — {ord.customerName} | {ord.itemSummary} | {formatMoney(language, netAmount)} | {isArabic ? 'المندوب:' : 'Courier:'} {ord.courierName}
                  <div className="tavila-role-row">
                    <button
                      type="button"
                      className="tavila-role-chip"
                      onClick={() =>
                        setOrderFinancialAdj(prev => ({
                          ...prev,
                          [ord.id]: { ...adj, discount: adj.discount + 10 }
                        }))
                      }
                    >
                      {isArabic ? 'خصم 10' : 'Discount 10'}
                    </button>
                    <button
                      type="button"
                      className="tavila-role-chip"
                      onClick={() =>
                        setOrderFinancialAdj(prev => ({
                          ...prev,
                          [ord.id]: { ...adj, bonus: adj.bonus + 10 }
                        }))
                      }
                    >
                      {isArabic ? 'إضافة 10' : 'Bonus 10'}
                    </button>
                    <button
                      type="button"
                      className={`tavila-role-chip ${adj.settledToTavila ? 'active' : ''}`}
                      onClick={() =>
                        setOrderFinancialAdj(prev => ({
                          ...prev,
                          [ord.id]: { ...adj, settledToTavila: !adj.settledToTavila }
                        }))
                      }
                    >
                      {isArabic ? 'اعتماد التسوية' : 'Approve Settlement'}
                    </button>
                  </div>
                </div>
              );
            })}

          {superAdminTab === 'delivered' &&
            deliveredOrders.map(ord => (
              <div className="tavila-order-card" key={ord.id}>
                <strong>{ord.id}</strong> — {ord.customerName} | {isArabic ? 'تم التسليم بواسطة:' : 'Delivered by:'} {ord.courierName} | {formatMoney(language, ord.amount)}
              </div>
            ))}

          {superAdminTab === 'returned' &&
            returnedOrders.map(ord => (
              <div className="tavila-order-card" key={ord.id}>
                <strong>{ord.id}</strong> — {ord.customerName} | {isArabic ? 'مرتجع من:' : 'From:'} {ord.merchantName} | {formatMoney(language, ord.amount)}
              </div>
            ))}

          {superAdminTab === 'accounts' && (
            <div style={{ fontSize: 12 }}>
              <p>
                {isArabic
                  ? `إجمالي المبيعات والتحصيل: ${formatMoney(language, totalSalesAmount)} | رسوم التوصيل: ${formatMoney(language, totalDeliveryFees)}`
                  : `Total sales: ${formatMoney(language, totalSalesAmount)} | Delivery fees: ${formatMoney(language, totalDeliveryFees)}`}
              </p>
              {deliveryOrders.map(ord => (
                <div className="tavila-order-card" key={ord.id}>
                  <div>
                    <strong>{ord.id}</strong> — {isArabic ? 'العميل:' : 'Customer:'} {ord.customerName} | {isArabic ? 'التاجر:' : 'Merchant:'} {ord.merchantName} | {isArabic ? 'المندوب:' : 'Courier:'} {ord.courierName}
                  </div>
                  <div>
                    {isArabic ? 'القيمة:' : 'Amount:'} {formatMoney(language, ord.amount)} | {isArabic ? 'رسوم التوصيل:' : 'Fee:'} {formatMoney(language, ord.deliveryFee)} | {isArabic ? 'البضائع المستلمة:' : 'Received goods:'} {ord.itemSummary}
                  </div>
                </div>
              ))}
              <div style={{ marginTop: 10, padding: 10, borderRadius: 10, background: '#f2f9f0', border: '1px solid #bbf7d0' }}>
                <strong>{isArabic ? 'رسم بياني لكل العمليات:' : 'Operations Chart:'}</strong>
                {deliveryOrders.map(ord => {
                  const pct = Math.min(100, Math.max(15, Math.round((ord.amount / 700) * 100)));
                  return (
                    <div key={ord.id} style={{ marginTop: 6 }}>
                      <span style={{ fontSize: 11 }}>{ord.id} ({ord.amount})</span>
                      <div style={{ width: '100%', height: 8, background: '#e5e7eb', borderRadius: 6, overflow: 'hidden' }}>
                        <div style={{ width: `${pct}%`, height: '100%', background: '#14532d' }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {superAdminTab === 'ledger' && (
            <div style={{ fontSize: 12 }}>
              <p>
                <strong>{isArabic ? `دفتر الأستاذ اليومي والعام بتاريخ اليوم (${todayDateString}):` : `Daily & General Ledger (${todayDateString}):`}</strong>
              </p>
              {deliveryOrders.map(ord => (
                <div className="tavila-order-card" key={ord.id}>
                  {todayDateString} — {ord.id} | {isArabic ? 'مدين (العميل/التحصيل):' : 'Debit:'} {formatMoney(language, ord.amount)} | {isArabic ? 'دائن (التاجر والعمولة):' : 'Credit:'} {formatMoney(language, ord.amount - ord.deliveryFee)}
                </div>
              ))}
              {securityAlertsLog.map((logItem, idx) => (
                <div className="tavila-order-card" key={`log-${idx}`}>
                  {logItem}
                </div>
              ))}
            </div>
          )}

          {superAdminTab === 'pnl' && (
            <div style={{ display: 'grid', gap: 8, fontSize: 12 }}>
              <p style={{ color: '#14532d', fontWeight: 700, margin: 0 }}>
                {isArabic
                  ? 'لا يجوز التعديل أو الإضافة في الفترة والمكسب والخسارة إلا للمدير العام فقط.'
                  : 'Period P&L editing/addition is restricted strictly to General Manager.'}
              </p>
              <input
                type="text"
                className="tavila-input"
                value={pnlPeriodLabel}
                onChange={e => setPnlPeriodLabel(e.target.value)}
                placeholder={isArabic ? 'الفترة المالية' : 'Period'}
              />
              <input
                type="number"
                className="tavila-input"
                value={pnlRevenues}
                onChange={e => setPnlRevenues(Number(e.target.value) || 0)}
                placeholder={isArabic ? 'الإيرادات' : 'Revenues'}
              />
              <input
                type="number"
                className="tavila-input"
                value={pnlExpenses}
                onChange={e => setPnlExpenses(Number(e.target.value) || 0)}
                placeholder={isArabic ? 'المصروفات' : 'Expenses'}
              />
              <div className="tavila-code-banner">
                <span>
                  {pnlRevenues >= pnlExpenses
                    ? `${isArabic ? 'صافي المكسب:' : 'Net Profit:'} ${formatMoney(language, pnlRevenues - pnlExpenses)}`
                    : `${isArabic ? 'صافي الخسارة:' : 'Net Loss:'} ${formatMoney(language, pnlExpenses - pnlRevenues)}`}
                </span>
              </div>
            </div>
          )}
        </>
      )}
    </section>
  )}

  {activeRoleWorkspace === 'management' && (authenticatedMemberRole === 'management' || isAuthorizedOwner) && (
    <section className="tavila-workspace-box">
      <div className="tavila-section-head">
        <div>
          <h2>{isArabic ? 'صفحة الإدارة (متابعة تشغيلية مع تقليص الصلاحيات المالية)' : 'Management Page (Reduced Financial Permissions)'}</h2>
          <p>{isArabic ? 'متابعة الطلبات والمنتجات والتسليم بدون تعديل مالي مباشر' : 'Operational tracking without direct financial ledger editing'}</p>
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button type="button" className="tavila-view-all" onClick={handleLogoutRole}>
            {isArabic ? 'تسجيل خروج من الحساب' : 'Logout from Account'}
          </button>
          <button type="button" className="tavila-view-all" onClick={() => setActiveRoleWorkspace(null)}>
            {isArabic ? 'إغلاق' : 'Close'} <X size={14} />
          </button>
        </div>
      </div>
      {deliveryOrders.map(ord => (
        <div className="tavila-order-card" key={ord.id}>
          <strong>{ord.id}</strong> — {ord.customerName} | {ord.merchantName} | {ord.courierName} | {ord.stage}
        </div>
      ))}
    </section>
  )}

  {activeRoleWorkspace === 'merchant' && (authenticatedMemberRole === 'merchant' || isAuthorizedOwner) && (
    <section className="tavila-workspace-box">
      <div className="tavila-section-head">
        <div>
          <h2>{isArabic ? 'الصفحة الأولى للتاجر — إضافة منتج للعميل' : 'Merchant First Page — Add Customer Product'}</h2>
          <p>{isArabic ? 'إضافة منتج وسعر وتفاصيل وتوفر المخزون بالعدد والصورة؛ لا يُنشر إلا بموافقة الإدارة والمدير' : 'Add product, price, stock count & image; publishes only with Management & GM approval'}</p>
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button type="button" className="tavila-view-all" onClick={handleLogoutRole}>
            {isArabic ? 'تسجيل خروج من الحساب' : 'Logout from Account'}
          </button>
          <button type="button" className="tavila-view-all" onClick={() => setActiveRoleWorkspace(null)}>
            {isArabic ? 'إغلاق' : 'Close'} <X size={14} />
          </button>
        </div>
      </div>

      <div className="tavila-order-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
        <div>
          <strong>{isArabic ? 'إشعارات الطلبات على الأرقام المعتمدة للتاجر' : 'Merchant Order Notifications'}</strong>
          <div>{partnerWhatsapp || partnerPhone || '-'}</div>
        </div>
        <button
          type="button"
          className={`tavila-role-chip ${merchantOrderNotificationsActive ? 'active' : ''}`}
          onClick={() => setMerchantOrderNotificationsActive(v => !v)}
        >
          {merchantOrderNotificationsActive
            ? (isArabic ? 'مفعّل' : 'Enabled')
            : (isArabic ? 'متوقف' : 'Disabled')}
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 14, marginTop: 10 }}>
        <form onSubmit={handleCreateMerchantProductDraft} style={{ display: 'grid', gap: 8 }}>
          <input
            type="text"
            required
            className="tavila-input"
            value={newProdName}
            onChange={e => setNewProdName(e.target.value)}
            placeholder={isArabic ? 'اسم المنتج للعميل' : 'Product name for customer'}
          />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <input
              type="number"
              required
              className="tavila-input"
              value={newProdPrice}
              onChange={e => setNewProdPrice(e.target.value)}
              placeholder={isArabic ? 'السعر' : 'Price'}
            />
            <input
              type="number"
              required
              className="tavila-input"
              value={newProdStock}
              onChange={e => setNewProdStock(e.target.value)}
              placeholder={isArabic ? 'توفر المخزون بالعدد' : 'Stock count'}
            />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <select
              className="tavila-input"
              value={newProdCategory}
              onChange={e => {
                const nextCat = e.target.value;
                setNewProdCategory(nextCat);
                const firstSub = catalog.find(c => c.name === nextCat)?.subcategories[0]?.name || '';
                setNewProdSubcategory(firstSub);
              }}
            >
              {catalog.map(cat => (
                <option key={cat.name} value={cat.name}>
                  {translateCategory(language, cat.name)}
                </option>
              ))}
            </select>
            <select
              className="tavila-input"
              value={newProdSubcategory}
              onChange={e => setNewProdSubcategory(e.target.value)}
            >
              {merchantSubcategories.map(sub => (
                <option key={sub} value={sub}>{sub}</option>
              ))}
            </select>
          </div>
          <input
            type="text"
            required
            className="tavila-input"
            value={newProdDetails}
            onChange={e => setNewProdDetails(e.target.value)}
            placeholder={isArabic ? 'تفاصيل المنتج' : 'Product details'}
          />
          <label className="tavila-upload-box">
            <span><Upload size={13} /> {isArabic ? 'صورة المنتج (تظهر جانب السعر للعميل)' : 'Product image'}</span>
            <input type="file" accept="image/*" onChange={e => handleImageUpload(e.target.files?.[0], setNewProdImage)} />
          </label>
          <button type="submit" className="tavila-primary">
            {isArabic ? 'إرسال للنشر (لا يُنشر إلا بموافقة الإدارة والمدير)' : 'Submit for Approval'}
          </button>
        </form>

        <div style={{ border: '1px solid #f1e5dc', borderRadius: 12, padding: 10, background: '#fffaf5' }}>
          <div style={{ fontSize: 11.5, fontWeight: 800, color: '#14532d', marginBottom: 6 }}>
            <Eye size={13} style={{ verticalAlign: 'middle', color: '#f97316' }} />{' '}
            {isArabic ? 'معاينة المنتج جانب السعر للعميل' : 'Customer Preview'}
          </div>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', background: '#fff', padding: 8, borderRadius: 10, border: '1px solid #f1e5dc' }}>
            <img
              src={newProdImage || LOGO_IMAGE}
              alt={newProdName || 'Preview'}
              loading="lazy"
              style={{ width: 72, height: 72, objectFit: 'contain', borderRadius: 8, background: '#fafafa' }}
            />
            <div>
              <strong style={{ fontSize: 12.5 }}>{newProdName || (isArabic ? 'اسم المنتج' : 'Product name')}</strong>
              <div style={{ fontSize: 13, fontWeight: 900, color: '#14532d', marginTop: 3 }}>
                {Number(newProdPrice) > 0 ? formatMoney(language, Number(newProdPrice)) : (isArabic ? 'السعر' : 'Price')}
              </div>
              <div style={{ fontSize: 11, color: '#ea580c', fontWeight: 700, marginTop: 2 }}>
                <Package size={12} style={{ verticalAlign: 'middle' }} />{' '}
                {isArabic ? `المخزون بالعدد: ${newProdStock || 0}` : `Stock: ${newProdStock || 0}`}
              </div>
            </div>
          </div>
        </div>
      </div>

      {merchantDrafts.map(draft => (
        <div className="tavila-order-card" key={draft.id}>
          <div>
            <strong>{draft.name}</strong> — {isArabic ? 'السعر:' : 'Price:'} {draft.price} | {isArabic ? 'المخزون:' : 'Stock:'} {draft.stockCount}
          </div>
          <div>
            {isArabic ? 'حالة النشر:' : 'Status:'}{' '}
            {draft.approvalStatus === 'approved_by_management_and_admin'
              ? (isArabic ? 'معتمد للنشر بعد موافقة الإدارة والمدير' : 'Approved')
              : (isArabic ? 'قيد المراجعة — لا يُنشر إلا بموافقة الإدارة والمدير' : 'Pending approval')}
          </div>
          <div style={{ marginTop: 4 }}>
            {isArabic ? 'حركة البيع:' : 'Sale log:'} {draft.soldLog.saleId} | {isArabic ? 'المندوب:' : 'Courier:'} {draft.soldLog.courierName} | {draft.soldLog.dateTime} | {isArabic ? 'القيمة:' : 'Value:'} {draft.soldLog.value} | {isArabic ? 'استلام السعر:' : 'Price received:'} {draft.soldLog.priceReceived ? (isArabic ? 'تم الاستلام' : 'Received') : (isArabic ? 'لم يتم الاستلام' : 'Not received')}
          </div>
          {draft.approvalStatus !== 'approved_by_management_and_admin' && (
            <button
              type="button"
              className="tavila-role-chip"
              style={{ marginTop: 6 }}
              onClick={() => handleApproveMerchantProduct(draft.id)}
            >
              {isArabic ? 'اعتماد موافقة الإدارة والمدير' : 'Approve'}
            </button>
          )}
        </div>
      ))}
    </section>
  )}

  {activeRoleWorkspace === 'customer' && (
    <section className="tavila-workspace-box">
      <div className="tavila-section-head">
        <div>
          <h2>{isArabic ? 'صفحة العميل / المتسوق' : 'Customer / Shopper Page'}</h2>
          <p>
            {isArabic
              ? `أهلاً بك ${headerFirstNameOnly || customerSub.name || 'متسوق تافيلا'} — نتمنى لك تسوقاً سهلاً وسريعاً.`
              : `Welcome ${headerFirstNameOnly || customerSub.name || 'TAVILA Shopper'} — have a smooth shopping experience.`}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button type="button" className="tavila-view-all" onClick={handleLogoutRole}>
            {isArabic ? 'تسجيل خروج من الحساب' : 'Logout from Account'}
          </button>
          <button type="button" className="tavila-view-all" onClick={() => setActiveRoleWorkspace(null)}>
            {isArabic ? 'إغلاق' : 'Close'} <X size={14} />
          </button>
        </div>
      </div>
      <p style={{ fontSize: 12 }}>
        {isArabic ? 'البيانات:' : 'Details:'} {customerSub.name || '-'} | {customerSub.phone || '-'} | {customerSub.email || '-'} | {customerSub.address || '-'}
      </p>
      <p style={{ fontSize: 12 }}>
        {isArabic ? 'آخر ما توقفت عنده:' : 'Last position:'} <strong>{customerSub.lastVisitedSection}</strong>
      </p>
      {deliveryOrders.slice(0, 2).map(ord => (
        <div className="tavila-order-card" key={ord.id}>
          <strong>{ord.id}</strong> — {ord.itemSummary} | {formatMoney(language, ord.amount)} | {isArabic ? 'المندوب:' : 'Courier:'} {ord.courierName} | {ord.stage}
        </div>
      ))}
      <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
        <button type="button" className="tavila-primary" onClick={goToProducts}>
          {isArabic ? 'رجوع للتسوق' : 'Back to shopping'}
        </button>
        <button type="button" className="tavila-role-chip" onClick={goToHome}>
          {isArabic ? 'الصفحة الرئيسية' : 'Home page'}
        </button>
      </div>
    </section>
  )}

  {(activeRoleWorkspace === 'courier' || activeRoleWorkspace === 'delivery_company') &&
    (authenticatedMemberRole === activeRoleWorkspace || isAuthorizedOwner) && (
    <section className="tavila-workspace-box">
      <div className="tavila-section-head">
        <div>
          <h2>
            {activeRoleWorkspace === 'courier'
              ? (isArabic ? 'صفحة مندوب التوصيل الخاصة' : 'Courier Private Page')
              : (isArabic ? 'صفحة شركة التوصيل الخاصة' : 'Delivery Company Private Page')}
          </h2>
          <p>
            {activeRoleWorkspace === 'courier'
              ? (isArabic ? `المندوب: ${selectedCourierName}` : `Courier: ${selectedCourierName}`)
              : (isArabic ? `الشركة: ${selectedDeliveryCompanyName}` : `Company: ${selectedDeliveryCompanyName}`)}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button type="button" className="tavila-view-all" onClick={handleLogoutRole}>
            {isArabic ? 'تسجيل خروج من الحساب' : 'Logout from Account'}
          </button>
          <button type="button" className="tavila-view-all" onClick={() => setActiveRoleWorkspace(null)}>
            {isArabic ? 'إغلاق' : 'Close'} <X size={14} />
          </button>
        </div>
      </div>

      <div className="tavila-order-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
        <div>
          <strong>{isArabic ? 'إشعارات الطلبات على الأرقام المعتمدة للمندوب' : 'Courier Order Notifications'}</strong>
          <div>{partnerWhatsapp || partnerPhone || '-'}</div>
        </div>
        <button
          type="button"
          className={`tavila-role-chip ${courierOrderNotificationsActive ? 'active' : ''}`}
          onClick={() => setCourierOrderNotificationsActive(v => !v)}
        >
          {courierOrderNotificationsActive
            ? (isArabic ? 'مفعّل' : 'Enabled')
            : (isArabic ? 'متوقف' : 'Disabled')}
        </button>
      </div>

      {activeRoleWorkspace === 'courier' ? (
        <select className="tavila-input" value={selectedCourierName} onChange={e => setSelectedCourierName(e.target.value)}>
          <option value="كابتن كريم حسن">كابتن كريم حسن</option>
          <option value="كابتن يوسف عادل">كابتن يوسف عادل</option>
        </select>
      ) : (
        <select className="tavila-input" value={selectedDeliveryCompanyName} onChange={e => setSelectedDeliveryCompanyName(e.target.value)}>
          <option value="شركة السريع للتوصيل">شركة السريع للتوصيل</option>
          <option value="شركة الدلتا اللوجستية">شركة الدلتا اللوجستية</option>
        </select>
      )}

      {deliveryOrders
        .filter(o =>
          activeRoleWorkspace === 'courier'
            ? o.courierName === selectedCourierName
            : o.deliveryCompanyName === selectedDeliveryCompanyName
        )
        .map(ord => {
          const netToManagement = ord.amount - ord.deliveryFee;
          return (
            <div
              key={ord.id}
              className={`tavila-order-card ${highlightedOrderIds[ord.id] ? 'highlighted' : ''}`}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <strong>{ord.id} — {ord.customerName}</strong>
                <label style={{ fontSize: 11, fontWeight: 700 }}>
                  <input
                    type="checkbox"
                    checked={Boolean(highlightedOrderIds[ord.id])}
                    onChange={() => toggleHighlightOrder(ord.id)}
                  />{' '}
                  {isArabic ? 'تظليل العملية' : 'Highlight'}
                </label>
              </div>
              <div>
                {isArabic ? 'التاجر وموقعه:' : 'Merchant & location:'} {ord.merchantName} ({ord.merchantLocation})
              </div>
              <div>
                {isArabic ? 'القيمة:' : 'Amount:'} {formatMoney(language, ord.amount)} | {isArabic ? 'رسوم التوصيل:' : 'Fee:'} {formatMoney(language, ord.deliveryFee)} | {isArabic ? 'الصافي للإدارة بعد خصم الرسوم:' : 'Net to management:'} {formatMoney(language, netToManagement)}
              </div>
              <div className="tavila-role-row">
                <button type="button" className={`tavila-role-chip ${ord.stage === 'approved_with_merchant' ? 'active' : ''}`} onClick={() => updateOrderStage(ord.id, 'approved_with_merchant')}>
                  {isArabic ? 'الموافقة على الأوردر ببياناته ومكان التاجر وموقعه' : 'Approve order'}
                </button>
                <button type="button" className={`tavila-role-chip ${ord.stage === 'heading_to_merchant' ? 'active' : ''}`} onClick={() => updateOrderStage(ord.id, 'heading_to_merchant')}>
                  {isArabic ? 'الذهاب لاستلامه من التاجر' : 'Heading to merchant'}
                </button>
                <button type="button" className={`tavila-role-chip ${ord.stage === 'picked_up_from_merchant' ? 'active' : ''}`} onClick={() => updateOrderStage(ord.id, 'picked_up_from_merchant')}>
                  {isArabic ? 'استلامه من التاجر' : 'Picked up'}
                </button>
                <button type="button" className={`tavila-role-chip ${ord.stage === 'on_the_way' ? 'active' : ''}`} onClick={() => updateOrderStage(ord.id, 'on_the_way')}>
                  {isArabic ? 'في الطريق' : 'On the way'}
                </button>
                <button type="button" className={`tavila-role-chip ${ord.stage === 'delivered_to_customer' ? 'active' : ''}`} onClick={() => updateOrderStage(ord.id, 'delivered_to_customer')}>
                  {isArabic ? 'تسليمه للعميل' : 'Delivered'}
                </button>
                <button type="button" className={`tavila-role-chip ${ord.stage === 'cash_collected' ? 'active' : ''}`} onClick={() => updateOrderStage(ord.id, 'cash_collected')}>
                  {isArabic ? `تحصيل الأموال (${formatMoney(language, ord.amount)})` : 'Collect cash'}
                </button>
                <button type="button" className={`tavila-role-chip ${ord.stage === 'settled_to_management_net_fee' ? 'active' : ''}`} onClick={() => updateOrderStage(ord.id, 'settled_to_management_net_fee')}>
                  {isArabic ? `تسليمها للإدارة مخصوماً منها رسوم التوصيل (${formatMoney(language, netToManagement)})` : 'Settle net'}
                </button>
              </div>
            </div>
          );
        })}
    </section>
  )}

  {!activeRoleWorkspace && !showOwnerRoleConfirmation && currentPath !== '/products' && !selectedCategory && (
    <section className="tavila-compact-hero" aria-label="TAVILA">
      <div className="tavila-compact-hero-left">
        <img
          src={HERO_IMAGE}
          alt="TAVILA"
          loading="lazy"
          onError={e => {
            e.currentTarget.src = CLEAN_REFERENCE_IMAGE;
          }}
        />
        <div>
          <h2>
            <Sparkles size={13} style={{ verticalAlign: 'middle', color: '#f97316' }} />{' '}
            TAVILA
          </h2>
          <p>{isArabic ? 'كل احتياجاتك في مكان واحد' : 'Everything in one place'}</p>
        </div>
      </div>
    </section>
  )}

  {!activeRoleWorkspace && !showOwnerRoleConfirmation && currentPath !== '/products' && !selectedCategory && (
    <section className="tavila-nearby-compact" aria-label={isArabic ? 'متاجر قريبة منك' : 'Nearby stores'}>
      <div className="tavila-nearby-compact-head">
        <strong>
          <MapPin size={12} style={{ verticalAlign: 'middle', color: '#f97316' }} />{' '}
          {isArabic ? 'متاجر قريبة منك' : 'Nearby stores'}
        </strong>
        <button type="button" className="tavila-view-all" onClick={handleRefreshNearbyStores}>
          {isRefreshingStores
            ? (isArabic ? 'جارٍ التحديث...' : 'Updating...')
            : (isArabic ? 'تحديث' : 'Refresh')}
        </button>
      </div>
      <div className="tavila-nearby-compact-grid">
        {nearbyStores.map(store => (
          <div className="tavila-store-mini-card" key={store.id}>
            <div className="tavila-store-mini-name">
              {isArabic ? store.nameAr : store.nameEn}
            </div>
            <div className="tavila-store-mini-tags">
              <span className={`tavila-mini-tag ${store.isActive ? 'active' : 'inactive'}`}>
                {store.isActive
                  ? (isArabic ? 'نشط' : 'Active')
                  : (isArabic ? 'غير نشط' : 'Inactive')}
              </span>
              <span className={`tavila-mini-tag ${store.isSubscribed ? 'sub' : 'inactive'}`}>
                {store.isSubscribed
                  ? (isArabic ? 'مشترك' : 'Subscribed')
                  : (isArabic ? 'غير مشترك' : 'Unsubscribed')}
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  )}

  {!activeRoleWorkspace && !showOwnerRoleConfirmation && currentPath !== '/products' && (
    <section className="tavila-search-box">
      <h2>{isArabic ? 'ابحث عن أي منتج في تافيلا' : 'Search TAVILA products'}</h2>
      <GlobalProductSearch
        products={products}
        value={search}
        onChange={setSearch}
        onSelect={selectProductFromSearch}
        placeholder={isArabic ? 'اكتب اسم المنتج أو العلامة التجارية...' : 'Product name or brand...'}
      />
    </section>
  )}

  {!activeRoleWorkspace && !showOwnerRoleConfirmation && currentPath !== '/products' && !selectedCategory && (
    <section className="tavila-section">
      <div className="tavila-section-head">
        <div>
          <h2>{isArabic ? 'كل الأقسام الرئيسية' : 'Main Categories'}</h2>
          <p>{isArabic ? 'شبكة 3×3 مع تمرير جانبي لكل الأقسام' : '3×3 grid with horizontal scroll'}</p>
        </div>
        <button type="button" className="tavila-view-all" onClick={() => setSearch('')}>
          {isArabic ? 'عرض الكل' : 'View all'}
        </button>
      </div>

      <div className="tavila-category-grid-3x3">
        {filteredCategories.map(category => {
          const subtitle = categorySubtitles[category.name];
          return (
            <button
              type="button"
              className="tavila-category-tile"
              key={category.name}
              onClick={() => openCategory(category.name)}
            >
              <img
                src={getCategoryImage(category.name)}
                alt={category.name}
                loading="lazy"
                onError={e => {
                  e.currentTarget.src = LOGO_IMAGE;
                }}
              />
              <strong>{translateCategory(language, category.name)}</strong>
              <small>
                {subtitle
                  ? subtitle[language]
                  : (isArabic ? 'اكتشف المنتجات' : 'Explore products')}
              </small>
            </button>
          );
        })}
      </div>
    </section>
  )}

  {!activeRoleWorkspace && !showOwnerRoleConfirmation && selectedCategory && (
    <section className="tavila-category-panel">
      <div className="tavila-section-head">
        <div>
          <h2>{translateCategory(language, selectedCategory)}</h2>
          <p>{isArabic ? 'اختر القسم الفرعي أو تصفح كل المنتجات' : 'Choose a subcategory or browse all products'}</p>
        </div>
        <button type="button" className="tavila-view-all" onClick={closeCategory}>
          {isArabic ? 'إغلاق' : 'Close'} <X size={14} />
        </button>
      </div>

      <div style={{ display: 'flex', gap: 8, overflowX: 'auto', padding: '5px 0 12px', justifyContent: 'center' }}>
        <button
          type="button"
          className="tavila-primary"
          style={{
            background: selectedSubcategory ? '#fff7ed' : '#14532d',
            color: selectedSubcategory ? '#14532d' : '#fff',
            whiteSpace: 'nowrap'
          }}
          onClick={() => setSelectedSubcategory(null)}
        >
          {isArabic ? 'كل منتجات القسم' : 'All products'}
        </button>
        {availableSubcategories.map(subcategory => (
          <button
            type="button"
            key={subcategory}
            className="tavila-primary"
            style={{
              background: selectedSubcategory === subcategory ? '#14532d' : '#fff7ed',
              color: selectedSubcategory === subcategory ? '#fff' : '#14532d',
              whiteSpace: 'nowrap'
            }}
            onClick={() => setSelectedSubcategory(subcategory)}
          >
            {subcategory}
          </button>
        ))}
      </div>

      <GlobalProductSearch
        products={products}
        value={search}
        onChange={setSearch}
        onSelect={selectProductFromSearch}
        placeholder={isArabic ? 'ابحث في منتجات تافيلا...' : 'Search TAVILA products...'}
      />
    </section>
  )}

  {!activeRoleWorkspace && !showOwnerRoleConfirmation && (
    <section className="tavila-section" id="products">
      <div className="tavila-section-head">
        <div>
          <h2>
            {currentPath === '/products'
              ? (isArabic ? 'كل منتجات تافيلا' : 'All TAVILA Products')
              : selectedSubcategory || (selectedCategory
                ? (isArabic ? `منتجات ${selectedCategory}` : selectedCategory)
                : (isArabic ? 'منتجات تهمك' : 'Products for you'))}
          </h2>
          <p>
            {filteredProducts.length.toLocaleString(isArabic ? 'ar-EG' : 'en-US')}{' '}
            {isArabic ? 'منتج في الكتالوج' : 'catalog products'}
          </p>
        </div>
        {currentPath === '/products' ? (
          <button type="button" className="tavila-view-all" onClick={goToHome}>
            {isArabic ? 'الرئيسية' : 'Home'}
          </button>
        ) : (
          <button type="button" className="tavila-view-all" onClick={goToProducts}>
            {isArabic ? 'عرض الكل' : 'View all'} <ArrowLeft size={14} />
          </button>
        )}
      </div>

      {currentPath !== '/products' && !selectedCategory && !search && (
        <div className="tavila-featured-strip">
          {filteredProducts.slice(0, 12).map(item => (
            <article className="tavila-product-card" key={`featured-${item.id}`}>
              <img
                src={item.image || LOGO_IMAGE}
                alt={item.name}
                loading="lazy"
                onError={event => { event.currentTarget.src = LOGO_IMAGE; }}
              />
              <div className="tavila-product-card-body">
                <h3>{item.name}</h3>
                <ProductPrice item={item} language={language} />
                <button
                  type="button"
                  className="tavila-card-btn orange"
                  disabled={!canAddToCart(item)}
                  onClick={() => addToCart(item.id)}
                >
                  <Plus size={13} style={{ verticalAlign: 'middle' }} />{' '}
                  {canAddToCart(item)
                    ? (isArabic ? 'أضف للسلة' : 'Add to cart')
                    : (isArabic ? 'غير متاح' : 'Unavailable')}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {(currentPath === '/products' || selectedCategory || search) && (
        <div className="tavila-product-grid">
          {filteredProducts.map(item => (
            <article className="tavila-product-card" key={item.id}>
              <img
                src={item.image || LOGO_IMAGE}
                alt={item.name}
                loading="lazy"
                onError={event => { event.currentTarget.src = LOGO_IMAGE; }}
              />
              <div className="tavila-product-card-body">
                <h3>{item.name}</h3>
                <p style={{ color: '#888', fontSize: 10, margin: '3px 0' }}>
                  {[item.brand, item.packSize].filter(Boolean).join(' • ')}
                </p>
                <ProductPrice item={item} language={language} />
                <button
                  type="button"
                  className="tavila-card-btn"
                  onClick={() => openProductDetails(item)}
                >
                  {isArabic ? 'تفاصيل المنتج' : 'Product details'}
                </button>
                <button
                  type="button"
                  className="tavila-card-btn orange"
                  disabled={!canAddToCart(item)}
                  onClick={() => addToCart(item.id)}
                >
                  <Plus size={13} style={{ verticalAlign: 'middle' }} />{' '}
                  {canAddToCart(item)
                    ? (isArabic ? 'أضف للسلة' : 'Add to cart')
                    : (item.availability === 'out_of_stock'
                      ? (isArabic ? 'غير متاح حاليًا' : 'Out of stock')
                      : (isArabic ? 'قريبًا' : 'Coming soon'))}
                </button>
              </div>
            </article>
          ))}
          {filteredProducts.length === 0 && (
            <p style={{ gridColumn: '1/-1', color: '#888', textAlign: 'center', padding: 20 }}>
              {isArabic ? 'لا توجد منتجات مطابقة للبحث الحالي.' : 'No products match your search.'}
            </p>
          )}
        </div>
      )}
    </section>
  )}

  {!activeRoleWorkspace && !showOwnerRoleConfirmation && currentPath !== '/products' && (
    <div className="tavila-bottom-cta-wrap">
      <button
        type="button"
        className="tavila-primary tavila-bottom-cta-btn"
        onClick={goToProducts}
      >
        {isArabic ? 'ابدأ التسوق' : 'Start Shopping'} <ArrowLeft size={16} />
      </button>
    </div>
  )}

  {selectedProduct && (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isArabic ? 'تفاصيل المنتج' : 'Product details'}
      onClick={event => {
        if (event.target === event.currentTarget) closeProductDetails();
      }}
      style={{
        position: 'fixed', inset: 0, zIndex: 10040,
        background: '#0008', display: 'grid', placeItems: 'center', padding: 16
      }}
    >
      <div style={{
        width: '100%', maxWidth: 430, maxHeight: '88vh', overflowY: 'auto',
        background: '#fff', borderRadius: 18, padding: 18, textAlign: 'center'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ color: '#14532d', fontSize: 19 }}>
            {isArabic ? 'تفاصيل المنتج' : 'Product details'}
          </h2>
          <button type="button" onClick={closeProductDetails} aria-label={isArabic ? 'إغلاق' : 'Close'}>
            <X />
          </button>
        </div>
        <img
          src={selectedProduct.image || LOGO_IMAGE}
          alt={selectedProduct.name}
          loading="lazy"
          onError={event => { event.currentTarget.src = LOGO_IMAGE; }}
          style={{ width: '100%', height: 190, objectFit: 'contain', background: '#fafafa', borderRadius: 12 }}
        />
        <h3 style={{ marginTop: 13 }}>{selectedProduct.name}</h3>
        <p style={{ color: '#777', lineHeight: 1.9, fontSize: 13 }}>
          {isArabic ? 'القسم: ' : 'Category: '}{translateCategory(language, selectedProduct.category)}
          <br />
          {isArabic ? 'القسم الفرعي: ' : 'Subcategory: '}{selectedProduct.subcategory || (isArabic ? 'غير محدد' : 'Not specified')}
          <br />
          {isArabic ? 'العلامة التجارية: ' : 'Brand: '}{selectedProduct.brand || (isArabic ? 'غير محددة' : 'Not specified')}
          <br />
          {isArabic ? 'العبوة / الوزن: ' : 'Pack / Weight: '}{selectedProduct.packSize || (isArabic ? 'غير محدد' : 'Not specified')}
        </p>
        <ProductPrice item={selectedProduct} language={language} />
        <button
          type="button"
          className="tavila-primary"
          style={{ width: '100%', marginTop: 15 }}
          disabled={!canAddToCart(selectedProduct)}
          onClick={() => {
            addToCart(selectedProduct.id);
            closeProductDetails();
          }}
        >
          <Plus size={16} /> {canAddToCart(selectedProduct)
            ? (isArabic ? 'أضف للسلة' : 'Add to cart')
            : (isArabic ? 'غير متاح حاليًا' : 'Currently unavailable')}
        </button>
      </div>
    </div>
  )}

  {showCart && (
    <section className="tavila-cart-section" ref={cartSectionRef} id="cart">
      <div className="tavila-section-head">
        <h2>{isArabic ? 'سلة مشترياتك' : 'Your cart'}</h2>
        <button type="button" className="tavila-view-all" onClick={() => setShowCart(false)}>
          {isArabic ? 'إغلاق' : 'Close'} <X size={14} />
        </button>
      </div>

      {cartItems.length === 0 ? (
        <p style={{ color: '#777' }}>
          {isArabic ? 'السلة فارغة حاليًا. أضف بعض المنتجات لتبدأ التسوق.' : 'Your cart is empty. Add products to start shopping.'}
        </p>
      ) : (
        <>
          {cartItems.map(item => (
            <div className="tavila-cart-line" key={item.id}>
              <div style={{ minWidth: 0 }}>
                <strong style={{ fontSize: 13 }}>{item.name}</strong>
                <p style={{ color: '#14532d', fontSize: 12, margin: '5px 0' }}>
                  {item.price === null
                    ? (isArabic ? 'السعر يحدد عند الطلب' : 'Price on request')
                    : formatMoney(language, item.price * cart[item.id])}
                </p>
              </div>
              <div className="tavila-quantity">
                <button type="button" onClick={() => changeQuantity(item.id, -1)} aria-label={isArabic ? 'تقليل' : 'Decrease'}>
                  <Minus size={14} />
                </button>
                <strong>{cart[item.id]}</strong>
                <button type="button" onClick={() => changeQuantity(item.id, 1)} aria-label={isArabic ? 'زيادة' : 'Increase'}>
                  <Plus size={14} />
                </button>
                <button type="button" onClick={() => removeFromCart(item.id)} aria-label={isArabic ? 'حذف' : 'Remove'} style={{ border: 0, color: '#dc2626', background: 'transparent' }}>
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}

          <h3 style={{ color: '#14532d', marginTop: 16, fontSize: 15 }}>
            {isArabic ? 'إجمالي المنتجات محددة السعر: ' : 'Priced products total: '}
            {formatMoney(language, knownTotal)}
          </h3>

          {pendingPriceCount > 0 && (
            <p style={{ color: '#9a3412', background: '#fff0e5', padding: 11, borderRadius: 10, fontSize: 12, lineHeight: 1.8 }}>
              {isArabic
                ? `يوجد ${pendingPriceCount} قطعة بانتظار تحديد السعر. الإجمالي النهائي غير محسوب بعد.`
                : `${pendingPriceCount} item(s) are awaiting price confirmation. The final total is not calculated yet.`}
            </p>
          )}

          <button type="button" className="tavila-primary" style={{ width: '100%', marginTop: 12 }} onClick={goToCheckout}>
            {isArabic ? 'استكمال بيانات الطلب' : 'Continue to checkout'} <ArrowLeft size={16} />
          </button>
        </>
      )}
    </section>
  )}

  <section className="tavila-benefits">
    <div><Truck size={20} /><strong>{isArabic ? 'توصيل سهل' : 'Easy delivery'}</strong><p>{isArabic ? 'إلى عنوانك' : 'To your address'}</p></div>
    <div><ShieldCheck size={20} /><strong>{isArabic ? 'تسوق بثقة' : 'Shop with confidence'}</strong><p>{isArabic ? 'اختيارات متنوعة' : 'More choices'}</p></div>
    <div><Headset size={20} /><strong>{isArabic ? 'خدمة العملاء' : 'Customer care'}</strong><p>{isArabic ? 'دعم ومساعدة' : 'Help and support'}</p></div>
  </section>

  <footer className="tavila-footer">
    <strong style={{ color: '#14532d', fontSize: 15 }}>TAVILA | تافيلا</strong>
    <p>{isArabic ? 'كل احتياجاتك في مكان واحد' : 'Everything you need in one place'}</p>
    <p>© TAVILA</p>
  </footer>

  {showSearchIcon && (
    <button
      type="button"
      className="tavila-floating-search"
      aria-label={isArabic ? 'فتح البحث' : 'Open search'}
      aria-expanded={showSearch}
      onClick={() => setShowSearch(value => !value)}
    >
      <Search size={20} />
    </button>
  )}

  {showSearch && showSearchIcon && (
    <div className="tavila-floating-search-panel">
      <GlobalProductSearch
        products={products}
        value={search}
        onChange={setSearch}
        onSelect={selectProductFromSearch}
        compact
        placeholder={isArabic ? 'ابحث عن منتج...' : 'Search products...'}
      />
    </div>
  )}

  <button
    type="button"
    className="tavila-top-btn"
    onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
    aria-label={isArabic ? 'العودة لأعلى الصفحة' : 'Back to top'}
  >
    <ChevronUp size={21} />
  </button>

  <nav className="tavila-bottom-nav" aria-label={isArabic ? 'التنقل الرئيسي' : 'Main navigation'}>
    <button type="button" className={`tavila-nav-item ${currentPath === '/' && !showCart ? 'active' : ''}`} onClick={goToHome}>
      <Home size={20} />
      <span>{isArabic ? 'الرئيسية' : 'Home'}</span>
    </button>
    <button
      type="button"
      className="tavila-nav-item"
      onClick={() => {
        setPanelFeedback('');
        setBottomPanel('payment');
      }}
    >
      <CreditCard size={20} />
      <span>{isArabic ? 'طرق الدفع' : 'Payment'}</span>
    </button>
    <button type="button" className="tavila-nav-item cart-nav" onClick={() => setShowCart(value => !value)}>
      <ShoppingCart size={21} />
      {cartCount > 0 && <span className="tavila-count">{cartCount}</span>}
      <span>{isArabic ? 'السلة' : 'Cart'}</span>
    </button>
    <button
      type="button"
      className="tavila-nav-item"
      onClick={() => {
        setPanelFeedback('');
        setBottomPanel('account');
      }}
    >
      <User size={20} />
      <span>{isArabic ? 'حسابي' : 'Account'}</span>
    </button>
  </nav>

  {bottomPanel && (
    <div className="tavila-panel-backdrop" onClick={() => setBottomPanel(null)}>
      <div className="tavila-panel" dir={direction} onClick={event => event.stopPropagation()}>
        <div className="tavila-section-head">
          <h2>
            {bottomPanel === 'account'
              ? (isArabic ? 'اشتراك العميل' : 'Customer Subscription')
              : bottomPanel === 'payment'
                ? (isArabic ? 'طرق الدفع والبطاقة' : 'Payment & Card')
                : (isArabic ? 'اشتراك الشريك' : 'Partner Subscription')}
          </h2>
          <button type="button" className="tavila-view-all" onClick={() => setBottomPanel(null)}>
            <X size={18} />
          </button>
        </div>

        {bottomPanel === 'account' && (
          <>
            {customerConfirmedWelcome ? (
              <div className="tavila-welcome-card">
                <img
                  src={LOGO_IMAGE}
                  alt="TAVILA"
                  loading="lazy"
                  style={{ width: 64, height: 64, objectFit: 'contain', margin: '0 auto', borderRadius: 12 }}
                />
                <h3 style={{ margin: 0, color: '#14532d', fontSize: 18 }}>
                  {isArabic ? 'أهلاً بك في تافيلا' : 'Welcome to TAVILA'}
                </h3>

                <input
                  type="text"
                  className="tavila-input"
                  style={{ maxWidth: 280, margin: '0 auto', padding: '7px 10px', fontSize: 12 }}
                  value={welcomeSearchQuery}
                  onChange={e => setWelcomeSearchQuery(e.target.value)}
                  placeholder={isArabic ? 'بتدور على إيه' : 'What are you looking for'}
                />

                {welcomeSearchQuery.trim() && (
                  <div style={{ textAlign: 'start', display: 'grid', gap: 6, maxWidth: 340, margin: '0 auto', width: '100%' }}>
                    {products
                      .filter(p => normalizeText(p.name).includes(normalizeText(welcomeSearchQuery)))
                      .slice(0, 5)
                      .map(match => (
                        <button
                          key={match.id}
                          type="button"
                          className="tavila-payment-choice"
                          onClick={() => {
                            setCustomerConfirmedWelcome(false);
                            setBottomPanel(null);
                            openProductDetails(match);
                          }}
                        >
                          <span>{match.name}</span>
                          <span>{match.price !== null ? formatMoney(language, match.price) : ''}</span>
                        </button>
                      ))}
                  </div>
                )}

                <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap', marginTop: 4 }}>
                  <button
                    type="button"
                    className="tavila-primary"
                    onClick={() => {
                      setCustomerConfirmedWelcome(false);
                      goToHome();
                    }}
                  >
                    {isArabic ? 'الصفحة الرئيسية' : 'Home Page'}
                  </button>
                  <button
                    type="button"
                    className="tavila-role-chip"
                    onClick={() => {
                      handleLogoutRole();
                      setBottomPanel(null);
                    }}
                  >
                    {isArabic ? 'تسجيل خروج من الحساب' : 'Logout from Account'}
                  </button>
                </div>
              </div>
            ) : (
              <>
                <form onSubmit={handleCustomerSubscribe} style={{ display: 'grid', gap: 8 }}>
                  <input
                    type="text"
                    required
                    className="tavila-input"
                    value={customerSub.name}
                    onChange={e => setCustomerSub(prev => ({ ...prev, name: e.target.value }))}
                    placeholder={isArabic ? 'الاسم' : 'Name'}
                  />
                  <input
                    type="email"
                    className="tavila-input"
                    value={customerSub.email}
                    onChange={e => setCustomerSub(prev => ({ ...prev, email: e.target.value }))}
                    placeholder={isArabic ? 'البريد الإلكتروني (اختياري)' : 'Email (optional)'}
                  />
                  <input
                    type="password"
                    autoComplete="new-password"
                    required
                    className="tavila-input"
                    value={customerSub.password}
                    onChange={e => setCustomerSub(prev => ({ ...prev, password: e.target.value }))}
                    placeholder={isArabic ? 'الرقم السري' : 'Password'}
                  />
                  <input
                    type="text"
                    required
                    className="tavila-input"
                    value={customerSub.address}
                    onChange={e => setCustomerSub(prev => ({ ...prev, address: e.target.value }))}
                    placeholder={isArabic ? 'العنوان' : 'Address'}
                  />
                  <input
                    type="tel"
                    required
                    className="tavila-input"
                    value={customerSub.phone}
                    onChange={e => setCustomerSub(prev => ({ ...prev, phone: e.target.value }))}
                    placeholder={isArabic ? 'رقم الهاتف' : 'Phone number'}
                  />

                  <input
                    type="text"
                    className="tavila-input"
                    value={customerCodeInput}
                    onChange={e => setCustomerCodeInput(e.target.value)}
                    placeholder={isArabic ? 'كود التفعيل' : 'Activation code'}
                  />

                  <div className="tavila-code-banner">
                    <span>{freeActivationCode}</span>
                    <button
                      type="button"
                      className="tavila-role-chip"
                      onClick={() => {
                        const nextFree = generateActivationCode();
                        setFreeActivationCode(nextFree);
                        setCustomerCodeInput(nextFree);
                      }}
                    >
                      {isArabic ? 'كود مجاني' : 'Free code'}
                    </button>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 6 }}>
                    <input
                      type="text"
                      className="tavila-input"
                      value={codeDeliveryTarget}
                      onChange={e => setCodeDeliveryTarget(sanitizeInput(e.target.value))}
                      placeholder={isArabic ? 'الهاتف / الواتساب / Gmail' : 'Phone / WhatsApp / Gmail'}
                    />
                    <select
                      className="tavila-input"
                      style={{ width: 'auto' }}
                      value={codeDeliveryChannel}
                      onChange={e =>
                        setCodeDeliveryChannel(
                          e.target.value as 'phone' | 'whatsapp' | 'gmail'
                        )
                      }
                    >
                      <option value="phone">{isArabic ? 'هاتف' : 'Phone'}</option>
                      <option value="whatsapp">{isArabic ? 'واتساب' : 'WhatsApp'}</option>
                      <option value="gmail">Gmail</option>
                    </select>
                  </div>

                  <button
                    type="button"
                    className="tavila-role-chip"
                    onClick={() => {
                      setCustomerCodeInput(freeActivationCode);
                      setPanelFeedback(
                        isArabic
                          ? `تم تجهيز كود التفعيل (${freeActivationCode}) عبر ${codeDeliveryChannel}`
                          : `Activation code (${freeActivationCode}) prepared via ${codeDeliveryChannel}`
                      );
                    }}
                  >
                    {isArabic ? 'إرسال كود التفعيل' : 'Send activation code'}
                  </button>

                  <button type="submit" className="tavila-primary">
                    {isArabic ? 'تأكيد' : 'Confirm'}
                  </button>

                  {hasActiveSession && (
                    <button
                      type="button"
                      className="tavila-role-chip"
                      onClick={() => {
                        handleLogoutRole();
                        setBottomPanel(null);
                      }}
                    >
                      {isArabic ? 'تسجيل خروج من الحساب' : 'Logout from Account'}
                    </button>
                  )}
                </form>

                <div className="tavila-panel-row" style={{ marginTop: 10 }}>
                  <Store size={17} color="#f97316" />
                  <button
                    type="button"
                    onClick={() => {
                      setPanelFeedback('');
                      setBottomPanel('partner');
                    }}
                  >
                    {isArabic ? 'اشتراك شريك (تاجر / مندوب توصيل / شركة توصيل)' : 'Partner Subscription (Merchant / Courier / Delivery Company)'}
                  </button>
                </div>
              </>
            )}
          </>
        )}

        {bottomPanel === 'payment' && (
          <div style={{ display: 'grid', gap: 8 }}>
            <p style={{ color: '#666', lineHeight: 1.7, fontSize: 12, margin: 0 }}>
              {isArabic
                ? 'اختر وسيلة الدفع المناسبة، مع إمكانية تفعيل التعامل بالبطاقة فيما بعد:'
                : 'Choose a payment method, with optional card activation later:'}
            </p>

            {paymentMethodChoices.map(choice => (
              <button
                type="button"
                key={choice.id}
                className={`tavila-payment-choice ${selectedPaymentMethod === choice.id ? 'selected' : ''}`}
                onClick={() => setSelectedPaymentMethod(choice.id)}
              >
                <span>{isArabic ? choice.ar : choice.en}</span>
                <span>{selectedPaymentMethod === choice.id ? '✓' : ''}</span>
              </button>
            ))}

            {(selectedPaymentMethod === 'visa' ||
              selectedPaymentMethod === 'mastercard' ||
              selectedPaymentMethod === 'meeza') && (
              <>
                <input
                  type="text"
                  inputMode="numeric"
                  className="tavila-input"
                  value={paymentCardNumber}
                  onChange={e => setPaymentCardNumber(e.target.value)}
                  placeholder={isArabic ? 'رقم بطاقة الدفع' : 'Payment card number'}
                />
                <input
                  type="text"
                  className="tavila-input"
                  value={paymentCardExpiry}
                  onChange={e => setPaymentCardExpiry(e.target.value)}
                  placeholder={isArabic ? 'الشهر والسنة (MM/YY)' : 'Month and Year (MM/YY)'}
                />
              </>
            )}

            {selectedPaymentMethod === 'ewallet' && (
              <input
                type="tel"
                className="tavila-input"
                value={walletOrInstapayPhone}
                onChange={e => setWalletOrInstapayPhone(e.target.value)}
                placeholder={isArabic ? 'رقم المحفظة' : 'Wallet number'}
              />
            )}

            {selectedPaymentMethod === 'instapay' && (
              <input
                type="tel"
                className="tavila-input"
                value={walletOrInstapayPhone}
                onChange={e => setWalletOrInstapayPhone(e.target.value)}
                placeholder={isArabic ? 'رقم إنستا' : 'InstaPay number'}
              />
            )}

            {selectedPaymentMethod === 'other' && (
              <input
                type="text"
                className="tavila-input"
                value={otherPaymentOptionText}
                onChange={e => setOtherPaymentOptionText(e.target.value)}
                placeholder={isArabic ? 'اكتب تفاصيل خيار الدفع الآخر' : 'Enter other payment option details'}
              />
            )}

            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, fontWeight: 700, marginTop: 2, justifyContent: 'center' }}>
              <input
                type="checkbox"
                checked={cardEnabledForLater}
                onChange={e => setCardEnabledForLater(e.target.checked)}
              />
              {isArabic
                ? 'تفعيل التعامل بالبطاقة فيما بعد'
                : 'Enable card payment for later'}
            </label>

            <button
              type="button"
              className="tavila-primary"
              onClick={() =>
                setPanelFeedback(
                  isArabic
                    ? 'تم حفظ بيانات واختيار الدفع بنجاح.'
                    : 'Payment method and details saved.'
                )
              }
            >
              {isArabic ? 'حفظ خيار الدفع' : 'Save Payment Selection'}
            </button>
          </div>
        )}

        {bottomPanel === 'partner' && (
          <form onSubmit={handlePartnerSubmit} style={{ display: 'grid', gap: 8 }}>
            <div className="tavila-role-row">
              <button
                type="button"
                className={`tavila-role-chip ${partnerRole === 'merchant' ? 'active' : ''}`}
                onClick={() => setPartnerRole('merchant')}
              >
                {isArabic ? 'تاجر' : 'Merchant'}
              </button>
              <button
                type="button"
                className={`tavila-role-chip ${partnerRole === 'courier' ? 'active' : ''}`}
                onClick={() => setPartnerRole('courier')}
              >
                {isArabic ? 'مندوب توصيل' : 'Courier'}
              </button>
              <button
                type="button"
                className={`tavila-role-chip ${partnerRole === 'delivery_company' ? 'active' : ''}`}
                onClick={() => setPartnerRole('delivery_company')}
              >
                {isArabic ? 'شركة توصيل' : 'Delivery company'}
              </button>
            </div>

            {partnerRole === 'merchant' ? (
              <>
                <input
                  type="text"
                  required
                  className="tavila-input"
                  value={partnerName}
                  onChange={e => setPartnerName(e.target.value)}
                  placeholder={isArabic ? 'الاسم' : 'Name'}
                />
                <input
                  type="email"
                  className="tavila-input"
                  value={partnerEmail}
                  onChange={e => setPartnerEmail(e.target.value)}
                  placeholder={isArabic ? 'البريد الإلكتروني (اختياري)' : 'Email (optional)'}
                />
                <input
                  type="password"
                  autoComplete="new-password"
                  required
                  className="tavila-input"
                  value={partnerPassword}
                  onChange={e => setPartnerPassword(e.target.value)}
                  placeholder={isArabic ? 'الرقم السري' : 'Password'}
                />
                <input
                  type="tel"
                  required
                  className="tavila-input"
                  value={partnerPhone}
                  onChange={e => setPartnerPhone(e.target.value)}
                  placeholder={isArabic ? 'رقم الهاتف' : 'Phone number'}
                />
                <input
                  type="text"
                  required
                  className="tavila-input"
                  value={partnerStoreName}
                  onChange={e => setPartnerStoreName(e.target.value)}
                  placeholder={isArabic ? 'اسم المتجر' : 'Store name'}
                />
                <input
                  type="text"
                  required
                  className="tavila-input"
                  value={partnerAddress}
                  onChange={e => setPartnerAddress(e.target.value)}
                  placeholder={isArabic ? 'عنوانه' : 'Store address'}
                />

                <label className="tavila-upload-box">
                  <span>
                    <Upload size={13} style={{ verticalAlign: 'middle' }} />{' '}
                    {isArabic ? 'صورة السجل التجاري (اختياري)' : 'Commercial register image (optional)'}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={e => handleImageUpload(e.target.files?.[0], setCommercialRegisterImage)}
                  />
                </label>

                <label className="tavila-upload-box">
                  <span>
                    <Upload size={13} style={{ verticalAlign: 'middle' }} />{' '}
                    {isArabic ? 'صورة البطاقة' : 'ID card image'}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    required
                    onChange={e => handleImageUpload(e.target.files?.[0], setIdCardImage)}
                  />
                </label>
              </>
            ) : (
              <>
                <input
                  type="text"
                  required
                  className="tavila-input"
                  value={partnerName}
                  onChange={e => setPartnerName(e.target.value)}
                  placeholder={
                    isArabic
                      ? 'اسم الشركة أو الكابتن (المندوب)'
                      : 'Company or Captain (Courier) Name'
                  }
                />
                <input
                  type="email"
                  className="tavila-input"
                  value={partnerEmail}
                  onChange={e => setPartnerEmail(e.target.value)}
                  placeholder={isArabic ? 'البريد الإلكتروني (اختياري)' : 'Email (optional)'}
                />
                <input
                  type="password"
                  autoComplete="new-password"
                  required
                  className="tavila-input"
                  value={partnerPassword}
                  onChange={e => setPartnerPassword(e.target.value)}
                  placeholder={isArabic ? 'الرقم السري' : 'Password'}
                />
                <input
                  type="tel"
                  required
                  className="tavila-input"
                  value={partnerPhone}
                  onChange={e => setPartnerPhone(e.target.value)}
                  placeholder={isArabic ? 'رقم الهاتف' : 'Phone number'}
                />
                <input
                  type="tel"
                  required
                  className="tavila-input"
                  value={partnerWhatsapp}
                  onChange={e => setPartnerWhatsapp(e.target.value)}
                  placeholder={isArabic ? 'رقم واتس اب' : 'WhatsApp number'}
                />
                <input
                  type="text"
                  required
                  className="tavila-input"
                  value={partnerAddress}
                  onChange={e => setPartnerAddress(e.target.value)}
                  placeholder={isArabic ? 'العنوان' : 'Address'}
                />

                <label className="tavila-upload-box">
                  <span>
                    <Upload size={13} style={{ verticalAlign: 'middle' }} />{' '}
                    {isArabic ? 'رفع / صورة البطاقة' : 'Upload / ID card image'}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    required
                    onChange={e => handleImageUpload(e.target.files?.[0], setIdCardImage)}
                  />
                </label>

                <input
                  type="text"
                  required
                  className="tavila-input"
                  value={vehicleType}
                  onChange={e => setVehicleType(e.target.value)}
                  placeholder={isArabic ? 'نوع المركبة' : 'Vehicle type'}
                />

                <label className="tavila-upload-box">
                  <span>
                    <Upload size={13} style={{ verticalAlign: 'middle' }} />{' '}
                    {isArabic ? 'رفع صورة رخصة القيادة' : 'Upload driver license image'}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    required
                    onChange={e => handleImageUpload(e.target.files?.[0], setDriverLicenseImage)}
                  />
                </label>

                <label className="tavila-upload-box">
                  <span>
                    <Upload size={13} style={{ verticalAlign: 'middle' }} />{' '}
                    {isArabic ? 'رفع رخصة المركبة' : 'Upload vehicle license'}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    required
                    onChange={e => handleImageUpload(e.target.files?.[0], setVehicleLicenseImage)}
                  />
                </label>
              </>
            )}

            <input
              type="text"
              className="tavila-input"
              value={partnerCodeInput}
              onChange={e => setPartnerCodeInput(e.target.value)}
              placeholder={isArabic ? 'كود التفعيل' : 'Activation code'}
            />

            <button type="submit" className="tavila-primary">
              {isArabic ? 'تأكيد' : 'Confirm'}
            </button>
          </form>
        )}

        {panelFeedback && (
          <p style={{ marginTop: 10, fontSize: 12, fontWeight: 700, color: '#14532d' }}>
            {panelFeedback}
          </p>
        )}
      </div>
    </div>
  )}
</div>

); }
