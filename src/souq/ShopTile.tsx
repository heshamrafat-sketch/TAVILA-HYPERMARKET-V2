import { useState } from 'react';
import type { ReactNode } from 'react';

export type ShopTileProps = {
  name: string;
  count: number;
  fromPrice: number | null;
  image?: string | null;
  icon?: ReactNode;
  selected?: boolean;
  onClick: () => void;
  onImageError?: (event: React.SyntheticEvent<HTMLImageElement>) => void;
};

const money = (value: number): string => `${value.toFixed(2)} جنيه`;

/** عدّاد الأصناف بالعربي الصح: صنف واحد / صنفين / ٥ أصناف / ١٥ صنف */
export const itemsLabel = (count: number): string => {
  if (count === 1) return 'صنف واحد';
  if (count === 2) return 'صنفين';
  if (count >= 3 && count <= 10) return `${count} أصناف`;
  return `${count} صنف`;
};

/**
 * بلاطة واحدة بتمثل دكان في «السوق الكبير» أو تقسيم فرعي في صفحة القسم.
 * نفس الشكل في المكانين، والفرق بس عدد الأعمدة في الشبكة اللي حوالين البلاطة.
 */
export default function ShopTile({
  name,
  count,
  fromPrice,
  image,
  icon,
  selected = false,
  onClick,
  onImageError
}: ShopTileProps) {
  // الرسمة بتختفي لما الصورة الحقيقية تخلص تحميل، فمفيش شرايط باينة من وراها.
  const [artLoaded, setArtLoaded] = useState(false);
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`shop-tile${selected ? ' shop-tile-selected' : ''}`}
    >
      <span className={`shop-tile-media${artLoaded ? ' is-loaded' : ''}`}>
        {/* الرسمة بتحت طول الوقت، والصورة الحقيقية بتظهر فوقها لما تتحمّل —
            فمافيش خانة فاضية ولا صورة مكسورة. */}
        {icon && !artLoaded ? <span className="shop-tile-fallback">{icon}</span> : null}
        {image ? (
          <img
            src={image}
            alt={name}
            loading="lazy"
            decoding="async"
            onLoad={() => setArtLoaded(true)}
            onError={onImageError}
          />
        ) : null}
      </span>
      <strong className="shop-tile-name">{name}</strong>
      <span className="shop-tile-meta">
        {itemsLabel(count)}
        {fromPrice !== null && <> • يبدأ من {money(fromPrice)}</>}
      </span>
    </button>
  );
}
