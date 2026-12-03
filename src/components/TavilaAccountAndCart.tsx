import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { TavilaLang } from '../i18n/tavilaI18n';

export interface CartDisplayItem {
  id: string;
  productId: string;
  nameAr: string;
  nameEn: string;
  imageUrl: string;
  unitPrice: number;
  quantity: number;
}

interface TavilaAccountAndCartProps {
  lang: TavilaLang;
  activeView: 'account' | 'cart' | 'payment';
  onBackHome: () => void;
  onCartCountChange?: (count: number) => void;
}

export const TavilaAccountAndCart: React.FC<TavilaAccountAndCartProps> = ({
  lang,
  activeView,
  onBackHome,
  onCartCountChange,
}) => {
  const isAr = lang === 'ar';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [authMessage, setAuthMessage] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const [cartItems, setCartItems] = useState<CartDisplayItem[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'card' | 'instapay'>('cod');
  const [orderStatus, setOrderStatus] = useState<string>('');

  useEffect(() => {
    let active = true;

    async function loadUserAndCart() {
      const { data } = await supabase.auth.getSession();
      const sessionUser = data.session?.user ?? null;

      if (!active) return;

      if (sessionUser) {
        setUserId(sessionUser.id);
        setUserEmail(sessionUser.email ?? null);

        const { data: profile } = await supabase
          .from('profiles')
          .select('full_name, phone, address')
          .eq('id', sessionUser.id)
          .maybeSingle();

        if (profile && active) {
          setFullName(String(profile.full_name ?? ''));
          setPhone(String(profile.phone ?? ''));
          setAddress(String(profile.address ?? ''));
        }

        const { data: rows } = await supabase
          .from('cart_items')
          .select(
            'id, product_id, unit_price, quantity, products(name_ar, name_en, image_url)'
          )
          .eq('user_id', sessionUser.id);

        if (Array.isArray(rows) && active) {
          const mapped: CartDisplayItem[] = rows.map((r: Record<string, unknown>, i: number) => {
            const prod = (r.products as Record<string, unknown> | null) ?? {};
            return {
              id: String(r.id ?? `ci-${i}`),
              productId: String(r.product_id ?? ''),
              nameAr: String(prod.name_ar ?? 'منتج'),
              nameEn: String(prod.name_en ?? 'Product'),
              imageUrl: String(
                prod.image_url ??
                  'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80'
              ),
              unitPrice: Number(r.unit_price ?? 0),
              quantity: Number(r.quantity ?? 1),
            };
          });
          setCartItems(mapped);
          const totalQty = mapped.reduce((acc, item) => acc + item.quantity, 0);
          onCartCountChange?.(totalQty);
        }
      }
    }

    loadUserAndCart();
    return () => {
      active = false;
    };
  }, [onCartCountChange]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setAuthMessage('');

    try {
      if (isSignUp) {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
        });
        if (error) throw error;
        if (data.user) {
          await supabase.from('profiles').upsert({
            id: data.user.id,
            full_name: fullName.trim(),
            phone: phone.trim(),
            address: address.trim(),
          });
          setUserId(data.user.id);
          setUserEmail(data.user.email ?? email.trim());
        }
        setAuthMessage(
          isAr ? 'تم إنشاء الحساب وربطه بنجاح.' : 'Account created and linked successfully.'
        );
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) throw error;
        setUserId(data.user.id);
        setUserEmail(data.user.email ?? null);
        setAuthMessage(isAr ? 'تم تسجيل الدخول بنجاح.' : 'Signed in successfully.');
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setAuthMessage(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveProfile = async () => {
    if (!userId) return;
    setLoading(true);
    setAuthMessage('');
    try {
      const { error } = await supabase.from('profiles').upsert({
        id: userId,
        full_name: fullName.trim(),
        phone: phone.trim(),
        address: address.trim(),
      });
      if (error) throw error;
      setAuthMessage(isAr ? 'تم حفظ بيانات الحساب الشخصي.' : 'Profile saved.');
    } catch (err: unknown) {
      setAuthMessage(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setUserId(null);
    setUserEmail(null);
    setCartItems([]);
    onCartCountChange?.(0);
    setAuthMessage(isAr ? 'تم تسجيل الخروج.' : 'Signed out.');
  };

  const totalAmount = cartItems.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );

  const handleConfirmOrder = async () => {
    setLoading(true);
    setOrderStatus('');
    try {
      if (userId && cartItems.length > 0) {
        await supabase.from('orders').insert({
          user_id: userId,
          total_amount: totalAmount,
          payment_method: paymentMethod,
          status: 'confirmed',
        });
        await supabase.from('cart_items').delete().eq('user_id', userId);
        setCartItems([]);
        onCartCountChange?.(0);
      }
      setOrderStatus(
        isAr
          ? 'تم تأكيد الطلب وربطه بحسابك بنجاح.'
          : 'Order confirmed and linked to your account.'
      );
    } catch (err: unknown) {
      setOrderStatus(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="categories">
      <div className="section-heading">
        <h2>
          {activeView === 'account'
            ? isAr
              ? 'حسابي الشخصي'
              : 'My Account'
            : activeView === 'cart'
            ? isAr
              ? 'سلة المشتريات'
              : 'Shopping Cart'
            : isAr
            ? 'طرق الدفع وإتمام الطلب'
            : 'Payment & Checkout'}
        </h2>
        <button type="button" className="view-all" onClick={onBackHome}>
          {isAr ? 'العودة للرئيسية' : 'Back Home'}
        </button>
      </div>

      {activeView === 'account' && (
        <div className="nearby-stores-card">
          {userId ? (
            <div style={{ display: 'grid', gap: '10px' }}>
              <p style={{ fontWeight: 700, color: 'var(--green)' }}>
                {isAr ? `الحساب المتصل: ${userEmail}` : `Connected: ${userEmail}`}
              </p>
              <input
                className="search-box"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder={isAr ? 'الاسم الكامل' : 'Full Name'}
              />
              <input
                className="search-box"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder={isAr ? 'رقم الهاتف' : 'Phone Number'}
              />
              <input
                className="search-box"
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder={isAr ? 'عنوان التوصيل' : 'Delivery Address'}
              />
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="add-to-cart-btn"
                  style={{ maxWidth: '180px' }}
                  onClick={handleSaveProfile}
                  disabled={loading}
                >
                  {isAr ? 'حفظ البيانات' : 'Save Profile'}
                </button>
                <button
                  type="button"
                  className="view-all"
                  onClick={handleSignOut}
                >
                  {isAr ? 'تسجيل الخروج' : 'Sign Out'}
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleAuthSubmit} style={{ display: 'grid', gap: '10px' }}>
              {isSignUp && (
                <>
                  <input
                    className="search-box"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={isAr ? 'الاسم الكامل' : 'Full Name'}
                  />
                  <input
                    className="search-box"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder={isAr ? 'رقم الهاتف' : 'Phone Number'}
                  />
                </>
              )}
              <input
                className="search-box"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={isAr ? 'البريد الإلكتروني' : 'Email Address'}
              />
              <input
                className="search-box"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={isAr ? 'كلمة المرور' : 'Password'}
              />
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <button
                  type="submit"
                  className="add-to-cart-btn"
                  style={{ maxWidth: '180px' }}
                  disabled={loading}
                >
                  {isSignUp
                    ? isAr
                      ? 'إنشاء حساب'
                      : 'Sign Up'
                    : isAr
                    ? 'تسجيل الدخول'
                    : 'Sign In'}
                </button>
                <button
                  type="button"
                  className="view-all"
                  onClick={() => setIsSignUp((prev) => !prev)}
                >
                  {isSignUp
                    ? isAr
                      ? 'لدي حساب بالفعل'
                      : 'Already have an account'
                    : isAr
                    ? 'حساب جديد'
                    : 'Create Account'}
                </button>
              </div>
            </form>
          )}
          {authMessage && (
            <p style={{ marginTop: '10px', fontSize: '12px', color: 'var(--orange-dark)' }}>
              {authMessage}
            </p>
          )}
        </div>
      )}

      {(activeView === 'cart' || activeView === 'payment') && (
        <div className="nearby-stores-card" style={{ display: 'grid', gap: '12px' }}>
          {cartItems.length === 0 ? (
            <p style={{ fontSize: '13px', color: 'var(--muted)' }}>
              {isAr
                ? 'السلة جاهزة لاستقبال المنتجات المضافة من الصفحة الرئيسية.'
                : 'Cart is ready for items added from the home page.'}
            </p>
          ) : (
            cartItems.map((item) => (
              <div
                key={item.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '10px',
                  borderBottom: '1px solid var(--border)',
                  paddingBottom: '8px',
                }}
              >
                <img
                  src={item.imageUrl}
                  alt={isAr ? item.nameAr : item.nameEn}
                  style={{ width: '48px', height: '48px', borderRadius: '8px', objectFit: 'cover' }}
                />
                <div style={{ flex: 1 }}>
                  <div className="product-title">{isAr ? item.nameAr : item.nameEn}</div>
                  <div className="product-live-price">
                    {item.unitPrice} × {item.quantity} {isAr ? 'ج.م' : 'EGP'}
                  </div>
                </div>
              </div>
            ))
          )}

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="view-all"
              onClick={() => setPaymentMethod('cod')}
            >
              {isAr ? 'الدفع عند الاستلام' : 'Cash on Delivery'}
            </button>
            <button
              type="button"
              className="view-all"
              onClick={() => setPaymentMethod('instapay')}
            >
              InstaPay
            </button>
            <button
              type="button"
              className="view-all"
              onClick={() => setPaymentMethod('card')}
            >
              {isAr ? 'بطاقة بنكية' : 'Bank Card'}
            </button>
          </div>

          <div className="product-live-price">
            {isAr ? `الإجمالي: ${totalAmount} ج.م` : `Total: ${totalAmount} EGP`}
          </div>

          <button
            type="button"
            className="shop-button"
            onClick={handleConfirmOrder}
            disabled={loading}
          >
            {isAr ? 'تأكيد الطلب الآن' : 'Confirm Order'}
          </button>

          {orderStatus && (
            <p style={{ fontSize: '12px', color: 'var(--green)', fontWeight: 700 }}>
              {orderStatus}
            </p>
          )}
        </div>
      )}
    </section>
  );
};
