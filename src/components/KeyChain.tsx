"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * About-page keychain: a ring hangs off a wall hook, the five hobby charms hang off the ring.
 * Each charm is its own little pendulum: it swings on its chain, springs back to a fixed
 * resting angle (so the fan always ends up tidy), and can be grabbed and flung.
 * Click the microphone (without dragging) to open the podcast.
 * Knobs: SIZE (charm sizes), REST (the fan layout), SWING / DAMP (how bouncy), ANCHOR_Y, RING_R.
 */
type Item = { id: string; label: string; rot: number; w: number; art: ReactNode };

const ITEMS: Item[] = [
  {
    id: "ball",
    label: "basketball",
    rot: -6,
    w: 150,
    art: (
      <svg viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="46" fill="#e0692a" />
        <g fill="none" stroke="#2a1608" strokeWidth="2.2">
          <circle cx="50" cy="50" r="46" />
          <path d="M50 4v92M4 50h92" />
          <path d="M16 16c20 16 20 52 0 68M84 16c-20 16-20 52 0 68" />
        </g>
      </svg>
    ),
  },
  {
    id: "goggles",
    label: "snowboarding",
    rot: 4,
    w: 210,
    art: (
      <svg viewBox="0 0 160 80">
        <path d="M2 40c0-14 8-20 20-20h116c12 0 20 6 20 20s-8 20-20 20H22C10 60 2 54 2 40z" fill="#23272e" />
        <rect x="16" y="14" width="128" height="52" rx="22" fill="#2f3640" />
        <rect x="22" y="19" width="116" height="42" rx="18" fill="#f3b73e" />
        <path d="M30 28c20-8 60-8 100 0" stroke="#fff" strokeOpacity=".55" strokeWidth="3" fill="none" strokeLinecap="round" />
        <rect x="76" y="14" width="8" height="52" fill="#2f3640" />
      </svg>
    ),
  },
  {
    id: "keys",
    label: "motorcycling",
    rot: -16,
    w: 100,
    art: (
      <svg viewBox="0 0 100 130">
        <circle cx="50" cy="20" r="14" fill="none" stroke="#9a9a9a" strokeWidth="4" />
        <rect x="30" y="36" width="40" height="50" rx="10" fill="#1d1d1f" />
        <circle cx="50" cy="52" r="6" fill="#e0412a" />
        <path d="M44 86h12v38a6 6 0 0 1-12 0z" fill="#b9b9b9" />
        <path d="M44 100h-6M44 110h-6" stroke="#b9b9b9" strokeWidth="4" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: "mic",
    label: "podcasting",
    rot: 14,
    w: 62,
    art: (
      <svg viewBox="0 0 60 170">
        <rect x="8" y="4" width="44" height="66" rx="22" fill="#4a4f57" />
        <g stroke="#7b818b" strokeWidth="1.4">
          <path d="M8 22h44M8 34h44M8 46h44M8 58h44M22 4v66M38 4v66" />
        </g>
        <rect x="14" y="68" width="32" height="10" rx="3" fill="#2a2d33" />
        <rect x="21" y="78" width="18" height="86" rx="9" fill="#1d1f23" />
      </svg>
    ),
  },
  {
    id: "passport",
    label: "travelling",
    rot: 8,
    w: 96,
    art: (
      <svg viewBox="0 0 80 110">
        <rect x="2" y="2" width="76" height="106" rx="7" fill="#1f3a5f" />
        <rect x="2" y="2" width="9" height="106" rx="4" fill="#173050" />
        <circle cx="45" cy="42" r="15" fill="none" stroke="#d9b45a" strokeWidth="2.4" />
        <path d="M30 42h30M45 27v30M34.5 31.5c8 8 13 8 21 0M34.5 52.5c8-8 13-8 21 0" stroke="#d9b45a" strokeWidth="1.6" fill="none" />
        <rect x="27" y="70" width="36" height="4" rx="2" fill="#d9b45a" />
        <rect x="32" y="80" width="26" height="3" rx="1.5" fill="#d9b45a" opacity=".7" />
      </svg>
    ),
  },
];

// Charm sizes in px (match each svg's proportions)
const SIZE: Record<string, { w: number; h: number }> = {
  ball: { w: 110, h: 110 },
  goggles: { w: 150, h: 75 },
  keys: { w: 78, h: 101 },
  mic: { w: 44, h: 125 },
  passport: { w: 76, h: 105 },
};
// Resting pose of each charm: x = sideways offset from the hook (px at full width),
// drop = how far below the ring its top hangs, deg = tilt of the charm itself.
const REST: Record<string, { x: number; drop: number; deg: number }> = {
  goggles: { x: -250, drop: 85, deg: -14 },
  ball: { x: -110, drop: 110, deg: 0 },
  keys: { x: -10, drop: 70, deg: 8 },
  mic: { x: 60, drop: 100, deg: -8 },
  passport: { x: 165, drop: 90, deg: 12 },
};
const SWING = 45; // spring pulling a charm back to rest (higher = snappier)
const DAMP = 3.2; // friction (higher = settles sooner)
const RING_R = 20;
const ANCHOR_Y = 50; // bottom of the hook's U, from the top of the box
const HOOK_X = 28; // x of the U bottom inside the hook svg below
const RAD = Math.PI / 180;

type Charm = { phi: number; w: number; th: number; thw: number; drag: boolean; moved: number; lastPhi: number; lastT: number };

export default function KeyChain({ podcastUrl }: { podcastUrl: string }) {
  const box = useRef<HTMLDivElement>(null);
  const charmEls = useRef<(HTMLDivElement | null)[]>([]);
  const lineEls = useRef<(SVGLineElement | null)[]>([]);
  const state = useRef<Charm[]>(
    ITEMS.map((it, i) => {
      const phi = Math.atan2(REST[it.id].x, REST[it.id].drop) + (i % 2 ? 0.55 : -0.55); // a little sway on load
      return { phi, w: 0, th: phi, thw: 0, drag: false, moved: 0, lastPhi: phi, lastT: 0 };
    }),
  );

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    let raf = 0;
    let prev = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - prev) / 1000, 0.033);
      prev = now;
      const scale = Math.min(1, el.clientWidth / 760);
      const cx = el.clientWidth / 2;
      ITEMS.forEach((it, i) => {
        const { w: cw, h: ch } = SIZE[it.id];
        const r = REST[it.id];
        const c = state.current[i];
        const L = Math.hypot(r.x * scale, r.drop);
        const phi0 = Math.atan2(r.x * scale, r.drop);
        if (!c.drag) {
          c.w += (-SWING * (c.phi - phi0) - DAMP * c.w) * dt;
          c.phi += c.w * dt;
        }
        // the charm's own tilt follows the chain, a beat late (gives the swing a bit of life)
        const target = c.phi + (r.deg * RAD - phi0);
        c.thw += (-60 * (c.th - target) - 5 * c.thw) * dt;
        c.th += c.thw * dt;

        const px = cx + (i - 2) * 6; // where this chain starts on the ring
        const py = ANCHOR_Y + RING_R * 2 - 2;
        const ax = px + L * Math.sin(c.phi);
        const ay = py + L * Math.cos(c.phi);
        const d = ch / 2 - 8;
        const x = ax - d * Math.sin(c.th);
        const y = ay + d * Math.cos(c.th);
        const node = charmEls.current[i];
        if (node) {
          node.style.transform = `translate(${x - cw / 2}px, ${y - ch / 2}px)`;
          const art = node.firstElementChild as HTMLElement | null;
          if (art) art.style.transform = `rotate(${c.th}rad)`;
        }
        const line = lineEls.current[i];
        if (line) {
          line.setAttribute("x1", String(px));
          line.setAttribute("y1", String(py));
          line.setAttribute("x2", String(ax));
          line.setAttribute("y2", String(ay));
        }
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const grab = (i: number, e: React.PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const c = state.current[i];
    c.drag = true;
    c.moved = 0;
    c.lastPhi = c.phi;
    c.lastT = performance.now();
  };
  const pull = (i: number, e: React.PointerEvent) => {
    const c = state.current[i];
    const el = box.current;
    if (!c.drag || !el) return;
    const b = el.getBoundingClientRect();
    const px = b.left + b.width / 2 + (i - 2) * 6;
    const py = b.top + ANCHOR_Y + RING_R * 2 - 2;
    const phi = Math.max(-1.45, Math.min(1.45, Math.atan2(e.clientX - px, e.clientY - py)));
    const now = performance.now();
    c.w = (phi - c.lastPhi) / Math.max((now - c.lastT) / 1000, 0.008); // so a flick keeps its speed
    c.moved += Math.abs(phi - c.lastPhi) * 100;
    c.lastPhi = c.phi = phi;
    c.lastT = now;
  };
  const release = (i: number) => {
    const c = state.current[i];
    c.drag = false;
    c.w = Math.max(-12, Math.min(12, c.w));
    if (c.moved < 1 && ITEMS[i].id === "mic") window.open(podcastUrl, "_blank", "noopener");
  };

  return (
    <div className="keychain" ref={box}>
      <svg className="keychain__hook" width="56" height="70" viewBox="0 0 56 70" style={{ left: `calc(50% - ${HOOK_X}px)` }} aria-hidden="true">
        <circle cx="20" cy="14" r="10" fill="#d4d0c8" stroke="#b8b3a8" />
        <circle cx="20" cy="14" r="3" fill="#a9a498" />
        <path d="M20 14V42a8 8 0 0 0 16 0V36" fill="none" stroke="#9c9a95" strokeWidth="5" strokeLinecap="round" />
      </svg>
      <svg className="keychain__lines" aria-hidden="true">
        {ITEMS.map((it, i) => (
          <line
            key={it.id}
            ref={(n) => {
              lineEls.current[i] = n;
            }}
            stroke="#9c9a95"
            strokeWidth="2"
          />
        ))}
      </svg>
      <div className="keychain__ring" style={{ width: RING_R * 2, height: RING_R * 2, left: `calc(50% - ${RING_R}px)`, top: ANCHOR_Y }} />
      {ITEMS.map((it, i) => (
        <div
          key={it.id}
          ref={(n) => {
            charmEls.current[i] = n;
          }}
          className="keychain__charm"
          style={{ width: SIZE[it.id].w, height: SIZE[it.id].h, zIndex: i }}
          onPointerDown={(e) => grab(i, e)}
          onPointerMove={(e) => pull(i, e)}
          onPointerUp={() => release(i)}
          onPointerCancel={() => release(i)}
        >
          <div className="keychain__art">{it.art}</div>
          <span className="keychain__label">{it.label}</span>
        </div>
      ))}
      <p className="keychain__hint">pull on something</p>
    </div>
  );
}
