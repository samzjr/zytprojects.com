"use client";

import { useEffect, useRef, useState } from "react";

type Slide = { src: string; w: number; h: number; alt?: string };

/**
 * Slides played like a GIF: hard cuts on a loop, only while on screen.
 * Box height is fixed (see .cg-slideshow); slides are fitted inside.
 */
export default function Slideshow({ slides, frameMs = 500 }: { slides: Slide[]; frameMs?: number }) {
  const [index, setIndex] = useState(0);
  const el = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = el.current;
    if (!node) return;
    let timer = 0;
    const seen = new IntersectionObserver((entries) => {
      window.clearInterval(timer);
      if (entries[entries.length - 1].isIntersecting) {
        timer = window.setInterval(() => setIndex((i) => (i + 1) % slides.length), frameMs);
      }
    });
    seen.observe(node);
    return () => {
      window.clearInterval(timer);
      seen.disconnect();
    };
  }, [slides.length, frameMs]);

  return (
    <div ref={el} className="cg-slideshow">
      {slides.map((s, i) => (
        // all loaded up front, so no frame is blank on the first time round
        <img key={s.src} src={s.src} alt={s.alt ?? ""} style={{ opacity: i === index ? 1 : 0 }} />
      ))}
    </div>
  );
}
