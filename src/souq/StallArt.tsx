import { useEffect, useState } from 'react';
import type { SouqProductLike, SouqStallIcon } from './stalls';

/**
 * واجهة الدكان مرسومة بالإيد بالكامل (SVG، مفيش صور جاهزة)، وجوّاها صورة منتج
 * حقيقي من نفس الدكان. الرسم هو اللي بيدي شكل السوق، والصورة بتقول للعميل
 * الدكان بيبيع إيه من أول نظرة.
 *
 * الصورة بتتحط بـ preserveAspectRatio="xMidYMid meet" جوه إطار، فمستحيل تتمط
 * أو تتقص مهما كانت نسبة أبعادها. ولو الدكان ملوش ولا منتج بصورة، الإطار
 * بيفضل فاضي والبضاعة المرسومة هي اللي بتشرح الدكان — مفيش مربع رمادي ولا
 * أيقونة مكسورة.
 */

// الكلمة اللي بتعرّف المنتج الأشهر في كل نوع دكان. بنختار أول منتج عنده صورة
// واسمه فيه الكلمة دي؛ ولو مفيش، أغلى منتج عنده صورة (أغلبها الأهم للعميل).
const KEYWORDS: Record<SouqStallIcon, string[]> = {
  fish: ['سمك', 'بلطي', 'بوري', 'جمبري', 'سالمون', 'فيليه', 'رنجة'],
  meat: ['لحم', 'لحمة', 'فراخ', 'دجاج', 'كفتة', 'سجق', 'بفتيك'],
  dairy: ['جبن', 'جبنة', 'لبن', 'حليب', 'زبادي', 'زبدة', 'قشطة'],
  sweets: ['حلوى', 'حلويات', 'بسكويت', 'كيك', 'شوكولاتة', 'شوكولاته'],
  bakery: ['عيش', 'خبز', 'فينو', 'توست', 'صمول'],
  drinks: ['عصير', 'مياه', 'ميه', 'كولا', 'بيبسي', 'شاي', 'نسكافيه'],
  produce: ['طماطم', 'خيار', 'بطاطس', 'بصل', 'ليمون', 'تفاح', 'موز'],
  cleaning: ['منظف', 'كلور', 'صابون', 'مسحوق', 'سائل', 'معطر'],
  care: ['شامبو', 'كريم', 'معجون', 'فرشاة', 'مزيل'],
  coffee: ['قهوة', 'بن', 'كوفي', 'اسبريسو'],
  frozen: ['مجمد', 'فريز', 'بانيه', 'ناجتس'],
  pizza: ['بيتزا'],
  baby: ['حفاض', 'حفاظ', 'حليب أطفال', 'مناديل'],
  grocery: ['أرز', 'رز', 'سكر', 'زيت', 'مكرونة', 'دقيق', 'ملح'],
  meal: ['وجبة', 'ساندوتش', 'شاورما', 'برجر'],
  other: []
};

export function pickStallPhoto<T extends SouqProductLike>(
  items: T[],
  icon: SouqStallIcon
): string | null {
  const withPhoto = items.filter((item) => item.image && item.image.trim());
  if (withPhoto.length === 0) return null;

  const words = KEYWORDS[icon] || [];
  for (const word of words) {
    const hit = withPhoto.find((item) => item.name.includes(word));
    if (hit) return hit.image as string;
  }

  const byPrice = [...withPhoto].sort((a, b) => (b.price ?? 0) - (a.price ?? 0));
  return (byPrice[0].image as string) || null;
}

/**
 * الصورة ما تتحطش في الرسم غير لما نتأكد إنها بتفتح فعلاً. صور الكتالوج فيها
 * مسارات قديمة مكسورة، و<image> في SVG ما بيعندهاش onError، فكانت بتطلع علامة
 * صورة مكسورة جوّه الشباك. هنا بنجرّب التحميل الأول، ولو فشل بنرجع للبضاعة
 * المرسومة زي ما لو الدكان ملوش صورة.
 */
function usePhotoOk(photo?: string | null): string | null {
  const [ok, setOk] = useState<string | null>(null);
  useEffect(() => {
    if (!photo) {
      setOk(null);
      return;
    }
    let alive = true;
    const probe = new Image();
    probe.onload = () => {
      if (alive) setOk(photo);
    };
    probe.onerror = () => {
      if (alive) setOk(null);
    };
    probe.src = photo;
    return () => {
      alive = false;
    };
  }, [photo]);
  return ok;
}

const GOODS_COLORS: Record<SouqStallIcon, string[]> = {
  fish: ['#9fb8c9', '#7fa3b8', '#c7d7e0'],
  meat: ['#c2564a', '#e0a3a0', '#8f3b34'],
  dairy: ['#fdf3d8', '#f6e0a8', '#ffffff'],
  sweets: ['#f3b6c8', '#e59aa8', '#d98a4f'],
  bakery: ['#d9a05b', '#c98b45', '#e8c08a'],
  drinks: ['#7fb069', '#d9663f', '#e8b64c'],
  produce: ['#5f9b46', '#d9532f', '#e0b23c'],
  cleaning: ['#6fa8dc', '#9fc5e8', '#3d85c6'],
  care: ['#c9a0dc', '#f2c1d1', '#8fb8d9'],
  coffee: ['#6b4a2f', '#8d6242', '#c8a27a'],
  frozen: ['#a8d5e8', '#cfe8f3', '#7fb8d4'],
  pizza: ['#d9622b', '#e8a13c', '#c24b2a'],
  baby: ['#a8d8ea', '#f7c8d8', '#f2e2a8'],
  grocery: ['#c9a227', '#8f6b3a', '#e0c98a'],
  meal: ['#c98a3f', '#8f5a2f', '#e0b877'],
  other: ['#c9b8a3', '#a89478', '#e0d3c0']
};

function goodsDots(icon: SouqStallIcon, x: number, y: number) {
  const colors = GOODS_COLORS[icon] || GOODS_COLORS.other;
  return (
    <g>
      <circle cx={x} cy={y} r="3.2" fill={colors[0]} />
      <circle cx={x + 7} cy={y + 1.5} r="3" fill={colors[1]} />
      <circle cx={x + 3.5} cy={y + 4.5} r="2.8" fill={colors[2]} />
      <circle cx={x + 10.5} cy={y + 4.8} r="2.6" fill={colors[0]} opacity="0.85" />
    </g>
  );
}

type ArtProps = {
  icon: SouqStallIcon;
  photo?: string | null;
  className?: string;
};

/**
 * واجهة الدكان اللي العميل بيشوفها في السوق: مظلة مخططة بحنية وظل، منضدة خشب،
 * أقفاص وخشب فيه بضاعة، إضاءة دافية من جوه، وسبورة صغيرة.
 */
export function StallFacade({ icon, photo, className }: ArtProps) {
  const safePhoto = usePhotoOk(photo);
  return (
    <svg
      viewBox="0 0 120 100"
      role="img"
      aria-hidden="true"
      className={className ? `stall-art ${className}` : 'stall-art'}
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        <linearGradient id="sf-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fdf6ec" />
          <stop offset="100%" stopColor="#f3e2cd" />
        </linearGradient>
        <radialGradient id="sf-glow" cx="50%" cy="55%" r="55%">
          <stop offset="0%" stopColor="#fff4cf" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#fff4cf" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="sf-wood" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#d9a86d" />
          <stop offset="100%" stopColor="#a9743f" />
        </linearGradient>
        <clipPath id="sf-window">
          <rect x="18" y="36" width="60" height="30" rx="4" />
        </clipPath>
      </defs>

      {/* الحيط والسقف */}
      <rect x="0" y="0" width="120" height="100" rx="10" fill="url(#sf-wall)" />
      <rect x="6" y="26" width="108" height="66" rx="7" fill="#fffaf2" />
      <rect x="6" y="26" width="108" height="66" rx="7" fill="url(#sf-glow)" />

      {/* الشباك: صورة منتج حقيقي من نفس الدكان، أو البضاعة المرسومة */}
      <rect
        x="18"
        y="36"
        width="60"
        height="30"
        rx="4"
        fill="#fffdf6"
        stroke="#e2cbb0"
        strokeWidth="1.4"
      />
      {safePhoto ? (
        <image
          href={safePhoto}
          x="19.5"
          y="37.5"
          width="57"
          height="27"
          preserveAspectRatio="xMidYMid meet"
          clipPath="url(#sf-window)"
        />
      ) : (
        <g clipPath="url(#sf-window)">
          <rect x="18" y="36" width="60" height="30" fill="#fffdf6" />
          {goodsDots(icon, 34, 50)}
          {goodsDots(icon, 56, 54)}
          <rect x="18" y="60" width="60" height="6" fill="#f0e2cd" />
        </g>
      )}
      {/* انعكاس خفيف على الزجاج */}
      <path d="M20 64L34 38h10L26 64z" fill="#ffffff" opacity="0.35" />

      {/* المظلة المخططة بحنية وظل تحت الحنية */}
      <g className="stall-awning">
      <path d="M4 22h112v8H4z" fill="#f7ead6" />
      <path
        d="M4 22h8v8H4zM20 22h8v8h-8zM36 22h8v8h-8zM52 22h8v8h-8zM68 22h8v8h-8zM84 22h8v8h-8zM100 22h8v8h-8zM112 22h4v8h-4z"
        fill="#8f2f2f"
      />
      <path
        d="M4 30c4 0 4 4 8 4s4-4 8-4 4 4 8 4 4-4 8-4 4 4 8 4 4-4 8-4 4 4 8 4 4-4 8-4 4 4 8 4 4-4 8-4 4 4 8 4 4-4 8-4v4c-4 0-4 4-8 4s-4-4-8-4-4 4-8 4-4-4-8-4-4 4-8 4-4-4-8-4-4 4-8 4-4-4-8-4-4 4-8 4-4-4-8-4-4 4-8 4-4-4-8-4z"
        fill="#6f2323"
        opacity="0.35"
      />
      <path d="M4 14h112l-6 8H10z" fill="#a63a3a" />
      <path d="M4 14h112v3H4z" fill="#c45555" />
      </g>
      <rect x="6" y="34" width="108" height="2.5" fill="#000" opacity="0.06" />

      {/* السبورة الصغيرة */}
      <g>
        <rect x="86" y="44" width="22" height="16" rx="2" fill="#3f3a34" />
        <rect x="86" y="44" width="22" height="16" rx="2" fill="none" stroke="#a9743f" strokeWidth="1.6" />
        <path d="M90 50h12M90 54h9" stroke="#f7ead6" strokeWidth="1.4" strokeLinecap="round" />
      </g>

      {/* المنضدة الخشب */}
      <rect x="4" y="68" width="112" height="12" rx="3" fill="url(#sf-wood)" />
      <path d="M4 68h112v2.5H4z" fill="#e8c294" opacity="0.8" />
      <path d="M14 70v10M34 70v10M54 70v10M74 70v10M94 70v10" stroke="#8a5a2e" strokeWidth="1" opacity="0.45" />

      {/* أقفاص وخشب البضاعة تحت المنضدة */}
      <rect x="8" y="82" width="26" height="14" rx="3" fill="#b98550" />
      <path d="M8 86h26M8 90h26" stroke="#8a5a2e" strokeWidth="1.2" opacity="0.6" />
      {goodsDots(icon, 14, 84)}
      <rect x="46" y="82" width="30" height="14" rx="3" fill="#a9743f" />
      <path d="M46 86h30M46 90h30" stroke="#7d5124" strokeWidth="1.2" opacity="0.6" />
      {goodsDots(icon, 52, 84)}
      <rect x="86" y="82" width="26" height="14" rx="3" fill="#b98550" />
      <path d="M86 86h26M86 90h26" stroke="#8a5a2e" strokeWidth="1.2" opacity="0.6" />
      {goodsDots(icon, 92, 84)}
    </svg>
  );
}

/**
 * منظر جوّه الدكان: رفوف والبضاعة عليها، لمبة دافية معلقة، وفاترينة في النص
 * فيها المنتج اللي الدكان مشهور بيه. بيتفتح بيه الدكان قبل المنتجات.
 */
export function StallInterior({ icon, photo, className }: ArtProps) {
  const safePhoto = usePhotoOk(photo);
  const colors = GOODS_COLORS[icon] || GOODS_COLORS.other;
  return (
    <svg
      viewBox="0 0 360 150"
      role="img"
      aria-hidden="true"
      className={className ? `stall-art stall-interior ${className}` : 'stall-art stall-interior'}
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <linearGradient id="si-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f6e7d2" />
          <stop offset="100%" stopColor="#efdcc2" />
        </linearGradient>
        <radialGradient id="si-lamp" cx="50%" cy="10%" r="70%">
          <stop offset="0%" stopColor="#fff3c4" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#fff3c4" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="si-wood" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#d9a86d" />
          <stop offset="100%" stopColor="#a9743f" />
        </linearGradient>
        <clipPath id="si-case">
          <rect x="150" y="46" width="76" height="52" rx="5" />
        </clipPath>
      </defs>

      <rect x="0" y="0" width="360" height="150" fill="url(#si-wall)" />
      <rect x="0" y="0" width="360" height="150" fill="url(#si-lamp)" />
      {/* أرضية */}
      <rect x="0" y="120" width="360" height="30" fill="#e3c9a6" />
      <path d="M0 120h360" stroke="#c9a97f" strokeWidth="2" />

      {/* رفوف شمال */}
      <rect x="10" y="34" width="104" height="76" rx="4" fill="#c08a52" />
      <rect x="14" y="38" width="96" height="20" rx="2" fill="#f3e3c9" />
      <rect x="14" y="62" width="96" height="20" rx="2" fill="#f3e3c9" />
      <rect x="14" y="86" width="96" height="20" rx="2" fill="#f3e3c9" />
      {[20, 38, 56, 74, 92].map((x, index) => (
        <g key={x}>
          <rect x={x} y="40" width="12" height="16" rx="2" fill={colors[index % colors.length]} />
          <rect x={x + 2} y="64" width="12" height="16" rx="2" fill={colors[(index + 1) % colors.length]} />
          <rect x={x} y="88" width="12" height="16" rx="2" fill={colors[(index + 2) % colors.length]} />
        </g>
      ))}

      {/* رفوف يمين */}
      <rect x="246" y="34" width="104" height="76" rx="4" fill="#c08a52" />
      <rect x="250" y="38" width="96" height="20" rx="2" fill="#f3e3c9" />
      <rect x="250" y="62" width="96" height="20" rx="2" fill="#f3e3c9" />
      <rect x="250" y="86" width="96" height="20" rx="2" fill="#f3e3c9" />
      {[256, 274, 292, 310, 328].map((x, index) => (
        <g key={x}>
          <rect x={x} y="40" width="12" height="16" rx="2" fill={colors[(index + 2) % colors.length]} />
          <rect x={x + 2} y="64" width="12" height="16" rx="2" fill={colors[index % colors.length]} />
          <rect x={x} y="88" width="12" height="16" rx="2" fill={colors[(index + 1) % colors.length]} />
        </g>
      ))}

      {/* لمبة معلقة */}
      <path d="M180 0v16" stroke="#8a5a2e" strokeWidth="2" />
      <path d="M170 16h20l6 10h-32z" fill="#3f3a34" />
      <ellipse cx="180" cy="30" rx="16" ry="5" fill="#fff3c4" opacity="0.85" />

      {/* الفاترينة في النص: صورة المنتج الأشهر */}
      <rect x="146" y="42" width="84" height="60" rx="6" fill="#fffdf6" stroke="#c08a52" strokeWidth="2" />
      {safePhoto ? (
        <image
          href={safePhoto}
          x="150"
          y="46"
          width="76"
          height="52"
          preserveAspectRatio="xMidYMid meet"
          clipPath="url(#si-case)"
        />
      ) : (
        <g clipPath="url(#si-case)">
          <rect x="150" y="46" width="76" height="52" fill="#fffdf6" />
          <circle cx="176" cy="70" r="10" fill={colors[0]} />
          <circle cx="200" cy="72" r="9" fill={colors[1]} />
          <circle cx="190" cy="86" r="7" fill={colors[2]} />
        </g>
      )}
      <rect x="146" y="96" width="84" height="6" rx="2" fill="#c08a52" />

      {/* منضدة قدام */}
      <rect x="120" y="102" width="120" height="18" rx="4" fill="url(#si-wood)" />
      <path d="M120 102h120v3h-120z" fill="#e8c294" opacity="0.85" />
      <path d="M150 105v15M180 105v15M210 105v15" stroke="#8a5a2e" strokeWidth="1.2" opacity="0.45" />
      <rect x="128" y="106" width="22" height="10" rx="2" fill="#b98550" />
      <rect x="212" y="106" width="22" height="10" rx="2" fill="#a9743f" />
    </svg>
  );
}
