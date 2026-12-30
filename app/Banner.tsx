"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Pause, Play } from "lucide-react";

export function Banner({
  images,
  name,
  children,
}: {
  images: string[];
  name: string;
  children: ReactNode;
}) {
  const [index, select] = useState(0);
  const [paused, pause] = useState(false);
  const [broken, fail] = useState<string[]>([]);
  const start = useRef<[number, number] | null>(null);
  const urls = images.filter((src) => src && !broken.includes(src));
  const n = urls.length;
  const active = index % n || 0;
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) pause(true);
  }, []);
  useEffect(() => {
    if (n < 2 || paused) return;
    const timer = setInterval(() => {
      if (!document.hidden) select((i) => (i + 1) % n);
    }, 5000);
    return () => clearInterval(timer);
  }, [n, paused, index]);
  return (
    <section
      className="signature-hero"
      aria-label="واجهة المتجر"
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
          <button
            aria-label={paused ? "تشغيل الشرائح" : "إيقاف الشرائح"}
            onClick={() => pause(!paused)}
          >
            {paused ? <Play size={14} /> : <Pause size={14} />}
          </button>
          <div>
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
