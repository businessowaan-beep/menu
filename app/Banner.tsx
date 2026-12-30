"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";

export function Banner({
  images,
  name,
  children,
  intervalSeconds = 5,
}: {
  images: string[];
  name: string;
  children: ReactNode;
  intervalSeconds?: number;
}) {
  const [index, select] = useState(0);
  const [broken, fail] = useState<string[]>([]);
  const start = useRef<[number, number] | null>(null);
  const urls = images.filter((src) => src && !broken.includes(src));
  const n = urls.length;
  const active = index % n || 0;
  useEffect(() => {
    if (n < 2) return;
    const seconds = Number.isFinite(intervalSeconds)
      ? Math.max(2, Math.min(60, Math.round(intervalSeconds)))
      : 5;
    const timer = setInterval(() => {
      if (!document.hidden) select((i) => (i + 1) % n);
    }, seconds * 1000);
    return () => clearInterval(timer);
  }, [n, intervalSeconds]);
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
        if (n < 2 || !from) return;
        const dx = t.clientX - from[0];
        if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(t.clientY - from[1]))
          select((active + (dx < 0 ? 1 : -1) + n) % n);
      }}
    >
      {urls[active] && (
        <img
          key={urls[active]}
          src={urls[active]}
          alt={name}
          className="signature-hero-image"
          onError={() => fail((prev) => [...prev, urls[active]])}
        />
      )}
      {children}
      {n > 1 && (
        <div className="slide-controls">
          <div role="group" aria-label="التنقل بين صور البانر">
            {urls.map((_, i) => (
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
