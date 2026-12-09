"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * A div whose contents fade in once it's in view, and again after leaving the screen.
 * Timing: .fade-in in project.css.
 */
export default function FadeIn({
  className = "",
  amount = 0.6,
  children,
}: {
  className?: string;
  /** how much of it must be on screen before it fades in (use less for large images) */
  amount?: number;
  children: ReactNode;
}) {
  const el = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = el.current;
    if (!node) return;
    // several changes can arrive together: only the newest one counts
    const enter = new IntersectionObserver((es) => es[es.length - 1].isIntersecting && node.classList.add("is-in"), {
      threshold: amount,
    });
    const leave = new IntersectionObserver((es) => !es[es.length - 1].isIntersecting && node.classList.remove("is-in"));
    enter.observe(node);
    leave.observe(node);
    return () => {
      enter.disconnect();
      leave.disconnect();
    };
  }, [amount]);

  return (
    <div ref={el} className={`fade-in ${className}`}>
      {children}
    </div>
  );
}
