"use client";

import { useState, type ReactNode } from "react";

/**
 * A 16:9 render with a column of "+ part name" pills beside the device, shown while the
 * pointer is on the render. Clicking a pill marks that part; clicking it again, clicking the
 * render, or moving off it clears the mark. Styles: .annotated in project.css.
 */
export type Annotation = {
  label: string;
  /** where the part is, in pixels of a 2000 x 1125 render */
  spot: [number, number];
};

type Props = {
  /** the render itself (<Media>) */
  children: ReactNode;
  notes: Annotation[];
  /** which side of the device has room for the pills */
  side?: "left" | "right";
};

export default function AnnotatedRender({ children, notes, side = "left" }: Props) {
  const [active, setActive] = useState<string | null>(null);

  return (
    <div className="annotated" onMouseLeave={() => setActive(null)}>
      <div onClick={() => setActive(null)}>{children}</div>
      <svg viewBox="0 0 2000 1125" aria-hidden="true">
        {notes.map((n) => (
          <g className={`annotated__mark${active === n.label ? " is-on" : ""}`} key={n.label}>
            <circle className="annotated__ring" cx={n.spot[0]} cy={n.spot[1]} r={18} />
            <circle className="annotated__dot" cx={n.spot[0]} cy={n.spot[1]} r={5} />
          </g>
        ))}
      </svg>
      <ul className={`annotated__pills annotated__pills--${side}`}>
        {notes.map((n) => (
          <li key={n.label}>
            <button type="button" aria-pressed={active === n.label} onClick={() => setActive(active === n.label ? null : n.label)}>
              <span className="annotated__plus" aria-hidden="true" />
              {n.label}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
