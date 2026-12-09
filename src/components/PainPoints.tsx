"use client";

/**
 * Pocketto "Design Opportunity": an existing wallet in the middle, its pain points popping
 * out around it one by one. They reset once off screen, so it plays again.
 * Timing: .pain-pop in project.css. Positions are in the original artwork's pixels.
 */
import { useEffect, useRef, type CSSProperties } from "react";

const ART = { w: 2000, h: 820, top: 60 }; // the artwork, cropped to what's left in it
const CENTRE = { x: 1000, y: 575 }; // middle of the device: where the labels pop out from

/** [centre x, centre y, first line, second line], clockwise from bottom left (the pop order) */
const LABELS: [number, number, string, string?][] = [
  [464, 509, "One-handed", "operation difficulty"],
  [552, 272, "Boring aesthetics"],
  [999, 135, "Difficult to review", "wallet address"],
  [1450, 272, "Repetitive pressing", "during navigation"],
  [1538, 509, "Limited UI real estate"],
];

const pct = (v: number, of: number) => `${(v / of) * 100}%`;

export default function PainPoints({ device }: { device: string }) {
  const el = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = el.current;
    if (!node) return;
    const enter = new IntersectionObserver(([e]) => e.isIntersecting && node.classList.add("is-in"), {
      threshold: 0.7,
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
    <div ref={el} className="fit-media pain-pop" style={{ "--ratio": ART.w / ART.h } as CSSProperties}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={device}
        alt="An existing hardware wallet"
        style={{ left: pct(930, ART.w), top: pct(285 - ART.top, ART.h), width: pct(140, ART.w) }}
      />
      <ul>
        {LABELS.map(([x, y, first, second], i) => (
          <li
            key={first}
            style={
              {
                left: pct(x, ART.w),
                top: pct(y - ART.top, ART.h),
                // start a third of the way back towards the device (cqw: 1 = 20 artwork pixels)
                "--dx": `${((CENTRE.x - x) / 3 / ART.w) * 100}cqw`,
                "--dy": `${((CENTRE.y - y) / 3 / ART.w) * 100}cqw`,
                "--i": i,
              } as CSSProperties
            }
          >
            {first}
            {second && (
              <>
                <br />
                {second}
              </>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
