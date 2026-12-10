/**
 * شريط حالة الاتصال: بيظهر بس لما النت يقطع فعلاً، وبينطفي أول ما يرجع.
 * الغرض إن العميل ما يتفاجئش إن الطلب مش هيوصل، من غير ما نقول له إن حاجة
 * اتحفظت وهو مش عارف.
 */
const NOTICE_ID = 'tavila-connection-notice';

/** ارتفاع الشريط السفلي (لو موجود) عشان الشريط ما يغطيهوش. */
const bottomOffset = (): number => {
  const nav = document.querySelector('nav.tavila-bottom-nav');
  if (!nav) return 0;
  const height = nav.getBoundingClientRect().height;
  return height > 0 && height < 140 ? Math.round(height) : 0;
};

const render = (offline: boolean) => {
  if (typeof document === 'undefined') return;
  const existing = document.getElementById(NOTICE_ID);

  if (!offline) {
    existing?.remove();
    return;
  }
  if (existing) {
    existing.style.bottom = `${bottomOffset()}px`;
    return;
  }

  const bar = document.createElement('div');
  bar.id = NOTICE_ID;
  bar.setAttribute('role', 'status');
  bar.setAttribute('dir', 'rtl');
  bar.style.cssText = [
    'position:fixed',
    'left:0',
    'right:0',
    `bottom:${bottomOffset()}px`,
    'z-index:100000',
    'background:#7f1d1d',
    'color:#fff',
    'font-family:inherit',
    'font-size:12px',
    'font-weight:800',
    'line-height:1.7',
    'padding:9px 14px 10px',
    'text-align:center',
    'box-shadow:0 -3px 12px #00000022'
  ].join(';');
  bar.textContent =
    'مفيش اتصال بالنت. اللي في السلة محفوظ على جهازك، والطلب مش هيتبعت غير لما الاتصال يرجع.';
  document.body.appendChild(bar);
};

export const installConnectionNotice = (): void => {
  if (typeof window === 'undefined') return;
  const sync = () => render(window.navigator.onLine === false);
  window.addEventListener('online', sync);
  window.addEventListener('offline', sync);
  window.addEventListener('resize', sync);
  sync();
};
