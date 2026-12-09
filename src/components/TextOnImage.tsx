"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

/**
 * A question over an image, its words appearing one after another once the image is in
 * view; the `highlight` phrases then take a colour. It resets after leaving the screen, so
 * it plays again. Timing and colour: .text-on-image in project.css.
 */
type Props = { children: ReactNode; lines: string[]; ratio: number; highlight?: string[] };

export default function TextOnImage({ children, lines, ratio, highlight = [] }: Props) {
  const el = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = el.current;
    if (!node) return;
    const enter = new IntersectionObserver(([e]) => e.isIntersecting && node.classList.add("is-in"), {
      threshold: 0.65,
    });
    const leave = new IntersectionObserver(([e]) => !e.isIntersecting && node.classList.remove("is-in"));
    enter.observe(node);
    leave.observe(node);
    return () => {
      enter.disconnect();
      leave.disconnect();
    };
  }, []);

  let n = 0; // counts words across lines, for the stagger
  return (
    <div ref={el} className="fit-media text-on-image" style={{ "--ratio": ratio } as CSSProperties}>
      {children}
      <h2>
        {lines.map((line) => {
          // where each highlighted phrase sits in this line, as character positions
          const marked = highlight
            .map((phrase) => [line.indexOf(phrase), phrase.length])
            .filter(([start]) => start >= 0);
          let at = 0;
          return (
            <span key={line} className="text-on-image__line">
              {line.split(" ").map((word) => {
                const here = at;
                at += word.length + 1;
                const lit = marked.some(([start, length]) => here >= start && here < start + length);
                return (
                  <span
                    key={n}
                    className={`text-on-image__word${lit ? " text-on-image__word--lit" : ""}`}
                    style={{ "--i": n++ } as CSSProperties}
                  >
                    {word}{" "}
                  </span>
                );
              })}
            </span>
          );
        })}
      </h2>
    </div>
  );
}
