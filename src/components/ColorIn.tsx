"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Words that start black and turn blue once they've scrolled up into view; they reset
 * after leaving the screen, so it plays again. Timing: .color-in in project.css.
 */
export default function ColorIn({ children, className = "color-in" }: { children: ReactNode; className?: string }) {
  const el = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const node = el.current;
    if (!node) return;
    // play once the words are clear of the bottom third of the screen
    const enter = new IntersectionObserver(([e]) => e.isIntersecting && node.classList.add("is-in"), {
      threshold: 1,
      rootMargin: "0px 0px -35% 0px",
    });
    const leave = new IntersectionObserver(([e]) => !e.isIntersecting && node.classList.remove("is-in"));
    enter.observe(node);
    leave.observe(node);
    return () => {
      enter.disconnect();
      leave.disconnect();
    };
  }, []);

  return (
    <span ref={el} className={className}>
      {children}
    </span>
  );
}
