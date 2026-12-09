"use client";

import { useEffect, useState } from "react";

/** Types its text out once, a letter at a time (space is reserved so nothing jumps). */
const SPEED_MS = 60;

export default function TypingHeading({ text, className }: { text: string; className?: string }) {
  const [n, setN] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setN(text.length);
      return;
    }
    const id = setInterval(() => setN((v) => (v >= text.length ? v : v + 1)), SPEED_MS);
    return () => clearInterval(id);
  }, [text]);

  return (
    <h1 className={className} aria-label={text}>
      <span aria-hidden="true">
        {text.slice(0, n)}
        <span className="about-cursor" />
        <span className="about-untyped">{text.slice(n)}</span>
      </span>
    </h1>
  );
}
