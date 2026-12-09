/**
 * About-page wall: instant-photo prints pinned up in a row, appearing as you scroll to them.
 * Edit PRINTS to change photos / order; each one has a tiny tilt and offset so it feels hand-hung.
 * (The keychain idea is parked in KeyChain.tsx.)
 */
"use client";

import { useEffect, useRef } from "react";
import { Caveat } from "next/font/google";

const hand = Caveat({ subsets: ["latin"], weight: ["500"] }); // handwritten captions

type Print = { url: string; alt: string; caption: string; rot: number; dy: number };

const PRINTS: Print[] = [
  { url: "/media/images/Website-heroshot.jpg", alt: "Sam Zhan Portrait", caption: "Griffith Observatory", rot: -1.2, dy: 0 },
  { url: "/media/images/about/drums.jpg", alt: "Sam Zhan playing drums", caption: "Rock n’ roll", rot: 0.8, dy: 6 },
  { url: "/media/images/about/basketball.jpg", alt: "Sam Zhan playing basketball", caption: "Ball is life", rot: -0.6, dy: -4 },
  { url: "/media/images/about/motorcycle-beach.jpg", alt: "Sam Zhan on a motorcycle by the sea", caption: "Somewhere in capecod", rot: 1.1, dy: 4 },
  { url: "/media/images/IMG_9304.jpg", alt: "Lifestyle studio photo", caption: "got some air !!", rot: -0.9, dy: -2 },
];

export default function Polaroids() {
  const wall = useRef<HTMLDivElement>(null);

  // Prints appear one by one as the wall scrolls into view
  useEffect(() => {
    const prints = Array.from(wall.current?.querySelectorAll<HTMLElement>(".print") ?? []);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
      prints.forEach((p) => p.classList.add("is-in"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        }
      },
      { threshold: 0.25 },
    );
    prints.forEach((p) => io.observe(p));
    return () => io.disconnect();
  }, []);

  return (
    <div className="wall" ref={wall}>
      {PRINTS.map((p, i) => (
        <figure
          key={p.url}
          className="print"
          style={{
            ["--rot" as string]: `${p.rot}deg`,
            ["--dy" as string]: `${p.dy}px`,
            ["--i" as string]: i,
          }}
        >
          <span className="print__pin" aria-hidden="true" />
          <img src={p.url} alt={p.alt} loading="lazy" />
          <figcaption className={hand.className}>{p.caption}</figcaption>
        </figure>
      ))}
    </div>
  );
}
