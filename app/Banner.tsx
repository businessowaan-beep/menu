"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";

export function Banner({
  desktopImages,
  mobileImages = [],
  images = [],
  name,
  children,
  intervalSeconds = 5,
}: {
  desktopImages?: string[];
  mobileImages?: string[];
  images?: string[];
  name: string;
  children: ReactNode;
  intervalSeconds?: number;
}) {
  const [index, select] = useState(0);
  const [broken, fail] = useState<string[]>([]);
  const start = useRef<[number, number] | null>(null);
  const desktopUrls = (desktopImages?.length ? desktopImages : images).filter(
    (src) => src && !broken.includes(src),
  );
  const configuredMobile = mobileImages.filter((src) => src && !broken.includes(src));
  const mobileUrls = configuredMobile.length ? configuredMobile : desktopUrls;
  const count = Math.max(desktopUrls.length, mobileUrls.length);
  const active = count ? index % count : 0;
  const desktopSrc = desktopUrls.length ? desktopUrls[active % desktopUrls.length] : "";
  const mobileSrc = mobileUrls.length ? mobileUrls[active % mobileUrls.length] : desktopSrc;

  useEffect(() => {
    if (count < 2) return;
    const seconds = Number.isFinite(intervalSeconds)
      ? Math.max(2, Math.min(60, Math.round(intervalSeconds)))
      : 5;
    const timer = setInterval(() => {
      if (!document.hidden) select((i) => (i + 1) % count);
    }, seconds * 1000);
    return () => clearInterval(timer);
  }, [count, intervalSeconds]);

  return (
    <section
      className="signature-hero"
      aria-label="واجهة المتجر"
      data-slide-interval={Math.max(2, Math.min(60, Math.round(intervalSeconds || 5)))}
      onTouchStart={(e) => {
        const t = e.touches[0];
        start.current = [t.clientX, t.clientY];
      }}
      onTouchEnd={(e) => {
        const t = e.changedTouches[0],
          from = start.current;
        start.current = null;
        if (count < 2 || !from) return;
        const dx = t.clientX - from[0];
        if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(t.clientY - from[1]))
          select((active + (dx < 0 ? 1 : -1) + count) % count);
      }}
    >
      {(desktopSrc || mobileSrc) && (
        <picture>
          {mobileSrc && mobileSrc !== desktopSrc && (
            <source media="(max-width: 760px)" srcSet={mobileSrc} />
          )}
          <img
            key={desktopSrc + "|" + mobileSrc}
            src={desktopSrc || mobileSrc}
            alt={name}
            className="signature-hero-image"
            onError={() => {
              const failed =
                window.matchMedia("(max-width: 760px)").matches && mobileSrc !== desktopSrc
                  ? mobileSrc
                  : desktopSrc;
              fail((prev) => prev.includes(failed) ? prev : [...prev, failed]);
            }}
          />
        </picture>
      )}
      {children}
      {count > 1 && (
        <div className="slide-controls">
          <div role="group" aria-label="التنقل بين صور البانر">
            {Array.from({ length: count }, (_, i) => (
              <button
                key={i}
                aria-label={"صورة " + (i + 1)}
                aria-pressed={i === active}
                onClick={() => select(i)}
              />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
