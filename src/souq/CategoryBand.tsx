import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import './categoryBand.css';

export type CategoryBandSlide = {
  id: string;
  name: string;
  from: number | null;
  art: ReactNode;
  /** إعلان مرفوع من اللوحة بياخد مكانه في نفس الدورة لو ليه وجهة */
  adImage?: string | null;
  onOpen: () => void;
};

const money = (value: number): string => `${value.toFixed(2)} جنيه`;

/**
 * شريط إعلانات الأقسام المتحرك: كل شريحة قسم بلوحته واسمه و«يبدأ من».
 *
 * القواعد اللي بيمشي عليها عشان الحركة ما تبقاش عبء:
 * - بيتحرك بس لما يكون ظاهر على الشاشة (IntersectionObserver) والتاب مفتوح.
 * - بيقف أول ما العميل يلمسه أو يحوم عليه، ويرجع لوحده بعد 8 ثواني سكون.
 * - السحب بالإيد شغال (لمس أفقي)، والنقط بتوريك مكانك.
 * - لو الجهاز طالب حركة أقل (prefers-reduced-motion) مفيش تقدّم تلقائي خالص،
 *   والتنقل بالنقط أو السحب بس.
 * - الحركة كلها transform/opacity على مسار الـ compositor، ومفيش أي قياس
 *   أو تغيير في العرض/الطول أثناء الحركة.
 */
export default function CategoryBand({
  slides,
  intervalMs = 5000
}: {
  slides: CategoryBandSlide[];
  intervalMs?: number;
}) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(true);
  const [reduced, setReduced] = useState(false);
  const hostRef = useRef<HTMLDivElement | null>(null);
  const resumeTimer = useRef<number | null>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  const count = slides.length;
  const go = useCallback(
    (next: number) => {
      if (count === 0) return;
      setIndex(((next % count) + count) % count);
    },
    [count]
  );

  // احترام إعداد الجهاز: حركة أقل = مفيش تبديل تلقائي
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(media.matches);
    sync();
    media.addEventListener('change', sync);
    return () => media.removeEventListener('change', sync);
  }, []);

  // ما يتحركش وهو برّه الشاشة
  useEffect(() => {
    const node = hostRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => setInView(entries[0]?.isIntersecting ?? true),
      { threshold: 0.15 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // التقدّم التلقائي: بيتوقف مع اللمس، ومع التاب في الخلفية، ومع حركة أقل
  useEffect(() => {
    if (reduced || paused || !inView || count < 2) return;
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      setIndex((current) => (current + 1) % count);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [reduced, paused, inView, count, intervalMs]);

  const pauseFor = useCallback(() => {
    setPaused(true);
    if (resumeTimer.current) window.clearTimeout(resumeTimer.current);
    resumeTimer.current = window.setTimeout(() => setPaused(false), 8000);
  }, []);

  useEffect(
    () => () => {
      if (resumeTimer.current) window.clearTimeout(resumeTimer.current);
    },
    []
  );

  // في RTL الشرايط ماشية من اليمين للشمال، فإشارة الإزاحة بتنعكس.
  const [rtl, setRtl] = useState(true);
  useEffect(() => {
    const node = hostRef.current;
    if (!node) return;
    setRtl(window.getComputedStyle(node).direction === 'rtl');
  }, []);

  const trackStyle = useMemo(
    () => ({
      transform: `translate3d(${(rtl ? 1 : -1) * index * 100}%, 0, 0)`
    }),
    [index, rtl]
  );

  if (count === 0) return null;

  return (
    <div
      ref={hostRef}
      className={`cat-band${reduced ? ' cat-band-static' : ''}`}
      onPointerDown={pauseFor}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onTouchStart={(event) => {
        const touch = event.touches[0];
        touchStart.current = { x: touch.clientX, y: touch.clientY };
        pauseFor();
      }}
      onTouchEnd={(event) => {
        const start = touchStart.current;
        touchStart.current = null;
        if (!start) return;
        const touch = event.changedTouches[0];
        const dx = touch.clientX - start.x;
        const dy = touch.clientY - start.y;
        // سحب أفقي واضح بس؛ السحب الرأسي يفضل تمرير عادي للصفحة
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
          go(dx > 0 ? index - 1 : index + 1);
        }
      }}
    >
      <div className="cat-band-viewport">
        <div className="cat-band-track" style={trackStyle}>
          {slides.map((slide, slideIndex) => (
            <button
              type="button"
              key={slide.id}
              className="cat-band-slide"
              tabIndex={slideIndex === index ? 0 : -1}
              aria-hidden={slideIndex !== index}
              onClick={slide.onOpen}
            >
              <span className="cat-band-art" aria-hidden="true">
                {slide.adImage ? (
                  <img src={slide.adImage} alt="" loading="lazy" />
                ) : (
                  slide.art
                )}
              </span>
              <span className="cat-band-text">
                <strong>{slide.name}</strong>
                {slide.from !== null && (
                  <span className="cat-band-from">يبدأ من {money(slide.from)}</span>
                )}
                <span className="cat-band-cta">شوف الدكان ›</span>
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="cat-band-dots" role="tablist" aria-label="شرائح الأقسام">
        {slides.map((slide, dotIndex) => (
          <button
            type="button"
            key={slide.id}
            role="tab"
            aria-selected={dotIndex === index}
            aria-label={slide.name}
            className={`cat-band-dot${dotIndex === index ? ' is-on' : ''}`}
            onClick={() => {
              pauseFor();
              go(dotIndex);
            }}
          />
        ))}
      </div>
    </div>
  );
}
