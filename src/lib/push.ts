// إشعارات الموبايل (Web Push): تسجيل الـservice worker، طلب الإذن، وحفظ الاشتراك
// في push_subscriptions عشان دالة push-send تبعت عليه.
import { supabase } from "./supabase";

export const VAPID_PUBLIC_KEY = 'BLcKa_7okNM7orw_DseqageGUiuKVNJm9c3iyYYv5iobDmuxp2R5Xkv3alKdjsfsPiH6Yh8DbxeDWZ3a5sHyoYk';

const b64uToBytes = (value: string): Uint8Array => {
  const pad = value.length % 4 === 0 ? '' : '='.repeat(4 - (value.length % 4));
  const raw = atob((value + pad).replace(/-/g, '+').replace(/_/g, '/'));
  return new Uint8Array([...raw].map((c) => c.charCodeAt(0)));
};

export const pushSupported = (): boolean =>
  typeof window !== 'undefined' &&
  'serviceWorker' in navigator &&
  'PushManager' in window &&
  'Notification' in window;

export const pushPermission = (): NotificationPermission | 'unsupported' => {
  try {
    return pushSupported() ? Notification.permission : 'unsupported';
  } catch {
    return 'unsupported';
  }
};

// الحالة بالتفصيل: عشان الشاشة تقول السبب بالعربي بدل ما تخفي الزرار.
export type PushState =
  | 'granted'
  | 'default'
  | 'denied'
  | 'needs_install_ios'
  | 'unsupported_browser'
  | 'no_key';

export const isIos = (): boolean =>
  typeof navigator !== 'undefined' &&
  /iPad|iPhone|iPod/.test(navigator.userAgent) &&
  !(window as any).MSStream;

// على iOS مفيش Web Push غير في وضع التطبيق المثبت على الشاشة الرئيسية.
export const isStandalone = (): boolean => {
  if (typeof window === 'undefined') return false;
  const iosStandalone = (navigator as any).standalone === true;
  const displayMode =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(display-mode: standalone)').matches;
  return Boolean(iosStandalone || displayMode);
};

export const pushState = (): PushState => {
  if (!pushSupported()) {
    return isIos() && !isStandalone() ? 'needs_install_ios' : 'unsupported_browser';
  }
  if (!VAPID_PUBLIC_KEY) return 'no_key';
  const permission = pushPermission();
  if (permission === 'granted') return 'granted';
  if (permission === 'denied') return 'denied';
  return 'default';
};

export const enablePush = async (): Promise<{ ok: boolean; reason?: string }> => {
  if (!pushSupported()) return { ok: false, reason: 'unsupported' };
  if (!VAPID_PUBLIC_KEY) return { ok: false, reason: 'no_key' };

  const permission = await Notification.requestPermission();
  if (permission !== 'granted') return { ok: false, reason: 'denied' };

  const registration = await navigator.serviceWorker.ready;
  let subscription = await registration.pushManager.getSubscription();
  if (!subscription) {
    subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: b64uToBytes(VAPID_PUBLIC_KEY)
    });
  }

  const json = subscription.toJSON();
  const keys = json.keys || {};
  const { data: session } = await supabase.auth.getSession();
  const userId = session.session?.user?.id ?? null;

  const { error } = await supabase.from('push_subscriptions').upsert(
    {
      user_id: userId,
      endpoint: subscription.endpoint,
      p256dh: keys.p256dh,
      auth: keys.auth,
      user_agent: navigator.userAgent.slice(0, 200),
      last_seen_at: new Date().toISOString()
    },
    { onConflict: 'endpoint' }
  );
  if (error) return { ok: false, reason: error.message };
  return { ok: true };
};

export const disablePush = async (): Promise<void> => {
  if (!pushSupported()) return;
  const registration = await navigator.serviceWorker.ready;
  const subscription = await registration.pushManager.getSubscription();
  if (!subscription) return;
  await supabase.from('push_subscriptions').delete().eq('endpoint', subscription.endpoint);
  await subscription.unsubscribe();
};
