import type { SouqStallIcon } from './stalls';

/**
 * دكان السوق الكبير بمنظور isometric: رسم واحد مشترك (قاعدة، جسم، سقف، مظلة
 * مخططة، باب، شباك جانب، كرتونة، نبات)، وكل دكان بيغيّر عليه حاجتين بس:
 *  • الألوان: شرايط المظلة ولون الباب.
 *  • البضاعة اللي على الرفوف: كراتين ألبان، أقفاص خضار، سمك، لحمة على منضدة،
 *    علب أدوية... عشان العميل يفرّق بين دكانين من غير ما يقرا الاسم.
 *
 * الرسم واحد فبيتحمّل مرة واحدة في الباندل، والـ15 دكان بيفرقوا في الألوان
 * والبضاعة بس.
 */

type Palette = { a: string; b: string; door: string };

const PALETTE: Record<SouqStallIcon, Palette> = {
  dairy: { a: '#14532d', b: '#f97316', door: '#1f6b3e' },
  produce: { a: '#2f7d4f', b: '#e0b23c', door: '#2f7d4f' },
  meat: { a: '#9b2c2c', b: '#e5b3a3', door: '#7f1d1d' },
  fish: { a: '#1f6f8b', b: '#9fd3e0', door: '#155e75' },
  bakery: { a: '#a9743f', b: '#e8c08a', door: '#8a5a2e' },
  sweets: { a: '#c2447a', b: '#f3b6c8', door: '#9d1f5c' },
  drinks: { a: '#14532d', b: '#7fb069', door: '#1f6b3e' },
  cleaning: { a: '#1d6fa5', b: '#9fc5e8', door: '#155e75' },
  care: { a: '#7c4d9e', b: '#d6bce6', door: '#5b2d7a' },
  coffee: { a: '#5b3a24', b: '#c8a27a', door: '#3f2718' },
  frozen: { a: '#2c7fa8', b: '#cfe8f3', door: '#1f6b8b' },
  pizza: { a: '#b23a1f', b: '#e8a13c', door: '#8f2f18' },
  baby: { a: '#3f8fb8', b: '#f7c8d8', door: '#2f7d9b' },
  grocery: { a: '#8a6a1f', b: '#e0c98a', door: '#6b5010' },
  meal: { a: '#8f5a2f', b: '#e0b877', door: '#6b3f1f' },
  other: { a: '#4b5563', b: '#cbd5e1', door: '#374151' }
};

type Glyph = (x: number, y: number, p: Palette, i: number) => React.ReactNode;

const G: Record<string, Glyph> = {
  // كرتونة لبن / علبة: مستطيل أبيض بقبة ملونة
  carton: (x, y, p) => (
    <g>
      <path d={`M${x} ${y - 8} h5.4 v8 h-5.4 Z`} fill="#fffdf6" stroke="#dcc9b0" strokeWidth="0.55" />
      <path d={`M${x} ${y - 8} l2.7 -2 l2.7 2 Z`} fill={p.b} />
    </g>
  ),
  // قرص جبنة
  wheel: (x, y, p) => (
    <g>
      <circle cx={x + 2.6} cy={y - 3} r={3.4} fill="#f8e3a8" stroke="#dcc07a" strokeWidth="0.6" />
      <circle cx={x + 2.6} cy={y - 3} r={1.3} fill={p.b} opacity="0.75" />
    </g>
  ),
  // قفص خضار: صندوق بأربع نقط ملونة
  crate: (x, y, p, i) => (
    <g>
      <path d={`M${x} ${y - 6} h7 v6 h-7 Z`} fill="#b98550" />
      <path d={`M${x} ${y - 6} h7`} stroke="#8a5a2e" strokeWidth="0.6" />
      <circle cx={x + 1.8} cy={y - 7} r={1.9} fill={i % 2 ? '#d9532f' : '#5f9b46'} />
      <circle cx={x + 4} cy={y - 8} r={1.9} fill={i % 2 ? '#e0b23c' : '#2f7d4f'} />
      <circle cx={x + 5.6} cy={y - 6.6} r={1.7} fill={i % 2 ? '#5f9b46' : '#d9532f'} />
    </g>
  ),
  // سمكة
  fish: (x, y, p) => (
    <g>
      <ellipse cx={x + 3} cy={y - 3.4} rx={4} ry={2.4} fill={p.b} stroke="#5b7f92" strokeWidth="0.5" />
      <path d={`M${x + 6.6} ${y - 3.4} l2.4 -2 v4 Z`} fill={p.b} stroke="#5b7f92" strokeWidth="0.5" />
      <circle cx={x + 1.4} cy={y - 4.2} r={0.55} fill="#1f3a45" />
    </g>
  ),
  // لحمة على صينية
  slab: (x, y, p) => (
    <g>
      <rect x={x} y={y - 3.4} width={8.4} height={3.4} rx={1} fill="#f3f4f6" stroke="#d6d3cd" strokeWidth="0.5" />
      <rect x={x + 0.8} y={y - 6} width={6.8} height={2.9} rx={1.2} fill="#c2564a" />
    </g>
  ),
  // عيش / خبز
  bread: (x, y, p) => (
    <g>
      <ellipse cx={x + 3} cy={y - 2.8} rx={3.6} ry={2.8} fill="#d9a05b" stroke="#b9823f" strokeWidth="0.5" />
      <path d={`M${x + 1} ${y - 3.4} l1.4 -1.4 M${x + 3} ${y - 3.2} l1.4 -1.4`} stroke="#8a5a2e" strokeWidth="0.45" />
    </g>
  ),
  // علبة حلويات بشريطة
  sweet: (x, y, p) => (
    <g>
      <rect x={x} y={y - 6} width={6} height={6} rx={0.8} fill={p.b} stroke="#b07a86" strokeWidth="0.45" />
      <path d={`M${x + 3} ${y - 6} v6 M${x} ${y - 3} h6`} stroke="#fff" strokeWidth="0.7" opacity="0.85" />
    </g>
  ),
  // إزازة
  bottle: (x, y, p) => (
    <g>
      <rect x={x + 0.8} y={y - 9} width={4.2} height={9} rx={1.2} fill={p.b} stroke="#9aa8b3" strokeWidth="0.5" />
      <rect x={x + 2.1} y={y - 11} width={1.6} height={2.4} rx={0.6} fill={p.a} />
    </g>
  ),
  // كيس / شيكارة
  bag: (x, y, p) => (
    <g>
      <path d={`M${x} ${y - 7} l5.6 0 l-0.7 7 l-4.2 0 Z`} fill={p.b} stroke="#a08a6a" strokeWidth="0.5" />
      <path d={`M${x + 0.6} ${y - 5} h4.4`} stroke={p.a} strokeWidth="1.1" />
    </g>
  ),
  // علبة / كرتونة مغلقة
  box: (x, y, p) => (
    <g>
      <rect x={x} y={y - 6.4} width={6.2} height={6.4} rx={0.7} fill={p.b} stroke="#9aa8b3" strokeWidth="0.5" />
      <path d={`M${x + 1} ${y - 4.4} h4.2`} stroke="#fff" strokeWidth="0.9" opacity="0.9" />
    </g>
  ),
  // صينية وجبة جاهزة
  tray: (x, y, p) => (
    <g>
      <rect x={x} y={y - 3.6} width={8} height={3.6} rx={0.8} fill="#f3f4f6" stroke="#d6d3cd" strokeWidth="0.5" />
      <path d={`M${x} ${y - 3.6} h8`} stroke={p.a} strokeWidth="1.2" />
      <circle cx={x + 2.4} cy={y - 1.8} r={1} fill={p.b} />
      <circle cx={x + 5.4} cy={y - 1.8} r={1} fill="#d9532f" />
    </g>
  )
};

const SHELVES: Record<SouqStallIcon, [string, string, string]> = {
  dairy: ['carton', 'wheel', 'box'],
  produce: ['crate', 'crate', 'crate'],
  meat: ['slab', 'slab', 'slab'],
  fish: ['fish', 'fish', 'fish'],
  bakery: ['bread', 'bread', 'bread'],
  sweets: ['sweet', 'sweet', 'sweet'],
  drinks: ['bottle', 'bottle', 'bottle'],
  cleaning: ['bottle', 'box', 'bottle'],
  care: ['bottle', 'box', 'bottle'],
  coffee: ['bag', 'bag', 'bag'],
  frozen: ['box', 'box', 'box'],
  pizza: ['box', 'box', 'box'],
  baby: ['box', 'bottle', 'box'],
  grocery: ['bag', 'box', 'bag'],
  meal: ['tray', 'tray', 'tray'],
  other: ['box', 'box', 'box']
};

// نقاط الرف: من أول الرف لآخره، والبضاعة بتترص عليه.
const ROWS: Array<{ x0: number; y0: number; dx: number; dy: number; n: number; k: number }> = [
  { x0: 47, y0: 113, dx: 52, dy: 17, n: 4, k: 0 },
  { x0: 47, y0: 129, dx: 52, dy: 17, n: 4, k: 1 },
  { x0: 50, y0: 145, dx: 44, dy: 14, n: 3, k: 2 },
  { x0: 125, y0: 118, dx: 43, dy: -15, n: 3, k: 0 },
  { x0: 125, y0: 133, dx: 43, dy: -15, n: 3, k: 1 }
];

function Goods({ icon }: { icon: SouqStallIcon }) {
  const p = PALETTE[icon] || PALETTE.other;
  const shelf = SHELVES[icon] || SHELVES.other;
  return (
    <g>
      {ROWS.map((row, ri) =>
        Array.from({ length: row.n }, (_, i) => {
          const t = row.n === 1 ? 0 : i / (row.n - 1);
          const x = row.x0 + row.dx * t;
          const y = row.y0 + row.dy * t;
          const g = G[shelf[row.k]] || G.box;
          return <g key={`${ri}-${i}`}>{g(x, y, p, i)}</g>;
        })
      )}
    </g>
  );
}

// شرايط المظلة: 7 شرايط متساوية على الحرف المائل، وكل شريطة بحنية متدلية تحتها.
const AWN = { x1: 30, y1: 74, x2: 112, y2: 100, n: 7, depth: 13 };

function Awning({ p }: { p: Palette }) {
  const { x1, y1, x2, y2, n, depth } = AWN;
  const dx = (x2 - x1) / n;
  const dy = (y2 - y1) / n;
  const r = dx / 2;
  return (
    <g>
      <path d={`M${x1} ${y1} L${x2} ${y2} L${x2} ${y2 + depth} L${x1} ${y1 + depth} Z`} fill="#f4e7d5" />
      {Array.from({ length: n }, (_, i) => {
        const ax = x1 + dx * i;
        const ay = y1 + dy * i;
        const bx = ax + dx;
        const by = ay + dy;
        const col = i % 2 === 0 ? p.a : p.b;
        return (
          <g key={i}>
            <path d={`M${ax} ${ay} L${bx} ${by} L${bx} ${by + depth} L${ax} ${ay + depth} Z`} fill={col} />
            <path
              d={`M${ax} ${ay + depth} A${r} ${r} 0 0 0 ${bx} ${by + depth} L${bx} ${by + depth + 1} L${ax} ${ay + depth + 1} Z`}
              fill={col}
            />
          </g>
        );
      })}
    </g>
  );
}

export function IsoStall({ icon, className }: { icon: SouqStallIcon; className?: string }) {
  const p = PALETTE[icon] || PALETTE.other;
  return (
    <svg
      viewBox="0 0 210 190"
      role="img"
      aria-hidden="true"
      className={className ? `stall-art iso-stall ${className}` : 'stall-art iso-stall'}
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        <linearGradient id="iso-wallL" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fffdf8" />
          <stop offset="100%" stopColor="#efe3d3" />
        </linearGradient>
        <linearGradient id="iso-wallR" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f3e8da" />
          <stop offset="100%" stopColor="#e3d3bf" />
        </linearGradient>
        <linearGradient id="iso-roof" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fffefb" />
          <stop offset="100%" stopColor="#f0e6d8" />
        </linearGradient>
        <linearGradient id="iso-glass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff6dc" />
          <stop offset="60%" stopColor="#ffe9b8" />
          <stop offset="100%" stopColor="#f7d79a" />
        </linearGradient>
        <radialGradient id="iso-glow" cx="50%" cy="60%" r="60%">
          <stop offset="0%" stopColor="#fff2c4" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#fff2c4" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="iso-slab" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fdf7ee" />
          <stop offset="100%" stopColor="#efe0cb" />
        </linearGradient>
        <filter id="iso-soft" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="3.2" />
        </filter>
        <filter id="iso-soft2" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="1.6" />
        </filter>
      </defs>

      {/* ظل الأرض */}
      <ellipse cx="106" cy="176" rx="86" ry="14" fill="#b99f7d" opacity="0.28" filter="url(#iso-soft)" />

      {/* القاعدة */}
      <path d="M12 150 L106 182 L200 150 L106 118 Z" fill="url(#iso-slab)" />
      <path d="M12 150 L106 182 L200 150 L106 118 Z" fill="none" stroke="#e6d3ba" strokeWidth="1.2" />
      <path d="M12 150 L12 156 L106 188 L200 156 L200 150 L106 182 Z" fill="#e8d7c1" />

      {/* الجسم: واجهة يسار + جنب يمين */}
      <path d="M34 70 L112 96 L112 172 L34 146 Z" fill="url(#iso-wallL)" />
      <path d="M112 96 L178 74 L178 150 L112 172 Z" fill="url(#iso-wallR)" />

      {/* السقف + الحرف */}
      <path d="M30 66 L112 92 L182 70 L100 44 Z" fill="url(#iso-roof)" stroke="#e8d8c4" strokeWidth="1" />
      <path d="M30 66 L112 92 L112 98 L30 72 Z" fill="#e6d4bd" />
      <path d="M112 92 L182 70 L182 76 L112 98 Z" fill="#d9c5ab" />

      {/* زجاج الواجهة + رفوف + البضاعة */}
      <path d="M42 96 L104 117 L104 160 L42 139 Z" fill="url(#iso-glass)" />
      <path d="M42 96 L104 117 L104 160 L42 139 Z" fill="url(#iso-glow)" />
      <path d="M46 112 L100 130 L100 133 L46 115 Z" fill="#c9a06a" opacity="0.9" />
      <path d="M46 128 L100 146 L100 149 L46 131 Z" fill="#c9a06a" opacity="0.9" />

      {/* شباك الجنب + رفوف + البضاعة */}
      <path d="M120 106 L172 88 L172 134 L120 152 Z" fill="url(#iso-glass)" />
      <path d="M120 106 L172 88 L172 134 L120 152 Z" fill="url(#iso-glow)" opacity="0.85" />
      <path d="M124 118 L168 103 L168 106 L124 121 Z" fill="#c9a06a" opacity="0.85" />
      <path d="M124 132 L168 117 L168 120 L124 135 Z" fill="#c9a06a" opacity="0.85" />

      <Goods icon={icon} />

      {/* الباب */}
      <path d="M94 120 L108 125 L108 162 L94 157 Z" fill={p.door} opacity="0.92" />
      <path d="M96 124 L106 128 L106 158 L96 154 Z" fill={p.door} />
      <circle cx="103" cy="142" r="1.5" fill="#f97316" />

      <Awning p={p} />
      <path d="M30 92 L112 118 L112 127 L30 101 Z" fill="#8a6a45" opacity="0.16" filter="url(#iso-soft2)" />

      {/* كرتونة على الرصيف */}
      <g>
        <path d="M40 152 L64 160 L64 172 L40 164 Z" fill="#c08a52" />
        <path d="M40 152 L52 148 L76 156 L64 160 Z" fill="#d9a86d" />
        <path d="M64 160 L76 156 L76 168 L64 172 Z" fill="#a9743f" />
        <circle cx="50" cy="158" r="3" fill={p.b} />
        <circle cx="57" cy="160" r="3" fill={p.a} opacity="0.85" />
        <circle cx="46" cy="161" r="2.6" fill={p.b} opacity="0.9" />
      </g>

      {/* نبات صغير */}
      <g>
        <path d="M176 148 l6 0 l-2 8 l-2 0 Z" fill="#c08a52" />
        <path d="M179 146 c-4-3-5-7-3-9 c3 1 4 5 3 9 Z" fill="#2f7d4f" />
        <path d="M179 146 c4-3 5-7 3-9 c-3 1-4 5-3 9 Z" fill="#3f9b62" />
      </g>
    </svg>
  );
}

export default IsoStall;
