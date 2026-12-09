"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Archive as a 3D globe (replaces ArchiveDesk on /archive; ArchiveDesk.tsx is kept, swap it back in page.tsx).
 * Built the way https://airladesigns.com/#spatial works:
 *  - every photo sits on ONE sphere (Fibonacci spacing), equal 16:9 frames, always facing you;
 *  - the whole ball turns slowly; drag rotates it; scroll zooms from outside to inside;
 *  - pointing at a photo pops it forward; photos sharing a tag (TAGS below) stay lit, the rest fade,
 *    and dotted paths are drawn across the sphere between the related ones;
 *  - click a photo: the camera glides to it, the others dissolve, and its title and description come in around it.
 *    Esc, arrow keys, scroll down, or click the page again to leave.
 * Every photo is reachable, front or back: picking is done by geometry (nearest centre), not by the
 * browser's hit test, which can only ever return the photo in front.
 * Styles: src/styles/archive-globe.css. The knobs are the constants just below.
 */
type Item = { id: number; title: string; description: string; image: string; fit?: "cover" | "contain" };
/** Photos are served resized (the originals can be 6000px wide, which made opening a project stutter). */
const thumb = (src: string) => `/_next/image?url=${encodeURIComponent(src)}&w=1200&q=75`;

const RADIUS = 410; // sphere radius at a 900px-tall window
const TILE = 200; // photo width; height is 9/16 of it
const SPIN = 2.58; // degrees per second of the slow auto-rotation
const MAX_ZOOM = 1.45;
/** Optional: tags per project id, e.g. { 1: ["Furniture"], 2: ["Furniture", "Metal"] }. Empty = no related-photo fading or dotted paths. */
const TAGS: Record<number, string[]> = {};
const TAG_COLORS = ["#6b5bd6", "#d9703f", "#2f9e8f", "#c2417a", "#4a7fc1"];

const D2R = Math.PI / 180;
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const smooth = (a: number, b: number, x: number) => {
  const u = clamp((x - a) / (b - a), 0, 1);
  return u * u * (3 - 2 * u);
};
const GOLDEN = Math.PI * (3 - Math.sqrt(5));

type S = {
  yaw: number; ty: number; pitch: number; tp: number; zoom: number; tzoom: number; spin: number;
  drag: boolean; focus: number | null; fly: boolean; hover: number | null; intro: number;
};
/** Opening animation (seconds): photos appear one by one around a ring, then the ring opens out into the sphere, then the spin starts. */
const INTRO_RING = 1.0; // when the morph starts
const INTRO_MORPH = 1.3; // how long each photo takes to travel from the ring to its place
const INTRO_END = 3.2; // after this, photos can be opened

export default function ArchiveGlobe({ items }: { items: Item[] }) {
  const N = items.length;
  const stage = useRef<HTMLDivElement>(null);
  const s = useRef<S>({ yaw: 0, ty: 0, pitch: -8, tp: -8, zoom: 0, tzoom: 0, spin: 0, drag: false, focus: null, fly: false, hover: null, intro: 0 });
  const size = useRef({ w: 1440, h: 900 });
  const pt = useRef<{ x: number; y: number } | null>(null);
  const proj = useRef<{ i: number; sx: number; sy: number; hw: number; hh: number; z: number; ok: boolean; X: number; Y: number }[]>([]);
  const press = useRef<{ idx: number | null; x: number; y: number; ty: number; tp: number; moved: boolean } | null>(null);
  const [, setTick] = useState(0);
  const [bgs, setBgs] = useState<Record<number, string>>({}); // frame colour for uncropped photos (the photo's own background)

  // an uncropped photo sits in the same 16:9 frame as the others; the frame takes the photo's own corner colour
  const sampleBg = useCallback((it: Item, im: HTMLImageElement) => {
    if (it.fit !== "contain" || !im.naturalWidth) return;
    try {
      const c = document.createElement("canvas");
      c.width = c.height = 1;
      const g = c.getContext("2d")!;
      g.drawImage(im, 2, 2, 1, 1, 0, 0, 1, 1); // one pixel from the top-left corner (a plain 1x1 draw would average the whole photo)
      const [r, gg, b, al] = g.getImageData(0, 0, 1, 1).data;
      const col = al < 128 ? "#fff" : `rgb(${r},${gg},${b})`;
      setBgs((m) => (m[it.id] === col ? m : { ...m, [it.id]: col }));
    } catch {}
  }, []);
  // photos that finished loading before React took over never fire onLoad
  useEffect(() => {
    stage.current?.querySelectorAll<HTMLImageElement>(".ag__tile img").forEach((im, i) => im.complete && sampleBg(items[i], im));
  }, [items, sampleBg]);

  const pickAt = useCallback((x: number, y: number) => {
    let best: number | null = null;
    let bd = 1e9;
    for (const q of proj.current) {
      if (!q.ok) continue;
      const dx = (x - q.sx) / (q.hw + 6);
      const dy = (y - q.sy) / (q.hh + 6);
      if (Math.abs(dx) > 1 || Math.abs(dy) > 1) continue;
      const d = dx * dx + dy * dy - q.z * 1e-5; // tie: the nearer photo
      if (d < bd) { bd = d; best = q.i; }
    }
    return best;
  }, []);

  const open = useCallback((i: number) => {
    const idx = ((i % N) + N) % N;
    Object.assign(s.current, { focus: idx, fly: true, hover: null });
  }, [N]);
  const close = useCallback(() => {
    s.current.focus = null;
    s.current.fly = true;
    setTimeout(() => { s.current.fly = false; }, 1000);
  }, []);

  // animation loop: ease zoom / rotation, auto-spin, keep hover right while photos drift under a still pointer
  useEffect(() => {
    const el = stage.current!;
    const measure = () => { size.current = { w: el.clientWidth, h: el.clientHeight }; };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) s.current.intro = 99;
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const st = s.current;
      const k = 1 - Math.exp(-dt * 7);
      st.zoom += (st.tzoom - st.zoom) * k;
      st.yaw += (st.ty - st.yaw) * k;
      st.pitch += (st.tp - st.pitch) * k;
      st.intro += dt;
      if (!st.drag && st.focus == null) st.spin += dt * SPIN * smooth(INTRO_RING + 0.8, INTRO_END, st.intro);
      if (pt.current && !st.drag && st.focus == null) st.hover = pickAt(pt.current.x, pt.current.y);
      setTick((t) => (t + 1) % 1e9);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    // scroll up zooms in (as on the reference); a non-passive listener so the page behind never scrolls
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const st = s.current;
      if (st.focus != null) { close(); return; }
      st.tzoom = clamp(st.tzoom - clamp(e.deltaY, -120, 120) * 0.0015, 0, MAX_ZOOM);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    const onKey = (e: KeyboardEvent) => {
      const f = s.current.focus;
      if (e.key === "Escape" && f != null) close();
      else if (e.key === "ArrowRight" && f != null) open(f + 1);
      else if (e.key === "ArrowLeft" && f != null) open(f - 1);
    };
    document.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      el.removeEventListener("wheel", onWheel);
      document.removeEventListener("keydown", onKey);
    };
  }, [pickAt, close, open]);

  const local = (e: React.PointerEvent) => {
    const r = stage.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const onDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest(".ag-ui")) return;
    const p = local(e);
    pt.current = p;
    const st = s.current;
    press.current = { idx: pickAt(p.x, p.y), x: e.clientX, y: e.clientY, ty: st.ty, tp: st.tp, moved: false };
    if (st.focus == null) st.drag = true;
  };
  const onMove = (e: React.PointerEvent) => {
    const p = local(e);
    pt.current = p;
    const d = press.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (Math.abs(dx) + Math.abs(dy) > 5) d.moved = true;
    if (s.current.focus == null && d.moved) {
      // same feel as the reference: 0.004 rad per pixel, pitch limited to about 74 degrees
      s.current.ty = d.ty + dx * 0.229;
      s.current.tp = clamp(d.tp - dy * 0.229, -74, 74);
      s.current.hover = null;
    }
  };
  const onUp = (e: React.PointerEvent) => {
    const d = press.current;
    press.current = null;
    s.current.drag = false;
    if ((e.target as HTMLElement).closest(".ag-ui") || !d || d.moved) return;
    // pressed a photo and let go without dragging: open it, even if it drifted away from under the cursor
    if (d.idx != null && s.current.focus == null) { if (s.current.intro >= INTRO_END) open(d.idx); }
    else if (d.idx == null && s.current.focus != null) close();
  };

  // ---------------- geometry for this frame ----------------
  const { w, h } = size.current;
  const u = clamp(Math.min(h / 900, w / 1100), 0.55, 1.3);
  const R = RADIUS * u;
  const W = TILE * u;
  const H = (W * 9) / 16;
  const st = s.current;
  const { zoom, spin, yaw, pitch, focus, fly } = st;
  const fov = 49 + 21 * smooth(0.55, 1, zoom);
  const P = h / 2 / Math.tan((fov * D2R) / 2);
  const fit = ((R + Math.hypot(W, H) / 2) / Math.sin(24.5 * D2R)) * 1.2;
  const dist = fit * (1 - smooth(0, 1, zoom)) - (R * 0.6 * Math.max(0, zoom - 1)) / 0.65;
  const tz = P - dist;
  const yawTot = yaw + spin;
  const ccy = Math.cos(yawTot * D2R), csy = Math.sin(yawTot * D2R), ccx = Math.cos(pitch * D2R), csx = Math.sin(pitch * D2R);
  const flat = `rotateY(${(-yawTot).toFixed(2)}deg) rotateX(${(-pitch).toFixed(2)}deg)`;

  const pos = items.map((_, i) => {
    const y = 1 - (2 * (i + 0.5)) / N, r = Math.sqrt(1 - y * y), a = i * GOLDEN;
    const sph = { x: Math.cos(a) * r * R, y: y * R, z: Math.sin(a) * r * R };
    if (st.intro >= INTRO_END) return sph;
    // start: a flat ring facing you; each photo then travels to its place on the sphere, one after another
    const ra = (i / N) * Math.PI * 2 - Math.PI / 2;
    const m = smooth(0, 1, (st.intro - INTRO_RING - i * 0.04) / INTRO_MORPH);
    return { x: Math.cos(ra) * R * 0.9 + (sph.x - Math.cos(ra) * R * 0.9) * m, y: Math.sin(ra) * R * 0.9 + (sph.y - Math.sin(ra) * R * 0.9) * m, z: sph.z * m };
  });
  const appear = (i: number) => smooth(0, 1, (st.intro - 0.15 - i * 0.07) / 0.45);
  const tagsOf = (i: number) => TAGS[items[i].id] || [];
  const allTags = Array.from(new Set(items.flatMap((_, i) => tagsOf(i))));
  const shares = (a: number, b: number) => tagsOf(a).some((t) => tagsOf(b).includes(t));
  const HI = focus != null ? focus : st.hover;

  // camera; when a photo is open, glide so it sits in the middle of the screen
  let cam = { x: 0, y: 0, z: tz };
  const fw = Math.min(640 * u, w * (w < 700 ? 0.9 : 0.44)); // every opened photo is shown in this same frame
  if (focus != null) {
    const p = pos[focus];
    const x1 = p.x * ccy + p.z * csy, z1 = -p.x * csy + p.z * ccy;
    const y2 = p.y * ccx - z1 * csx, z2 = p.y * csx + z1 * ccx;
    const factor = clamp(fw / W, 1.4, 5);
    cam = { x: -x1, y: -y2, z: P * (1 - 1 / factor) - z2 };
  }
  // where each photo lands on screen, used to pick the photo under the pointer
  proj.current = pos.map((p, i) => {
    const xA = p.x * ccy + p.z * csy, zA = -p.x * csy + p.z * ccy;
    const yB = p.y * ccx - zA * csx, zB = p.y * csx + zA * ccx;
    const Z = zB + cam.z;
    const sc = P / (P - Z);
    return { i, sx: w / 2 + (xA + cam.x) * sc, sy: h / 2 + (yB + cam.y) * sc, hw: (W * sc) / 2, hh: (H * sc) / 2, z: Z, ok: Z < P - 40, X: xA + cam.x, Y: yB + cam.y };
  });

  // dotted paths across the sphere between photos that share a tag with the pointed-at photo
  const lines: { key: string; style: React.CSSProperties }[] = [];
  if (HI != null && focus == null) {
    tagsOf(HI).forEach((tag) => {
      const color = TAG_COLORS[allTags.indexOf(tag) % TAG_COLORS.length];
      const members = pos.map((_, i) => i).filter((i) => tagsOf(i).includes(tag));
      if (members.length < 2) return;
      const left = members.slice(1), order = [members[0]];
      while (left.length) {
        const cur = pos[order[order.length - 1]];
        let bi = 0, bd = -2;
        left.forEach((m, qi) => {
          const d = (cur.x * pos[m].x + cur.y * pos[m].y + cur.z * pos[m].z) / (R * R);
          if (d > bd) { bd = d; bi = qi; }
        });
        order.push(left.splice(bi, 1)[0]);
      }
      for (let q = 0; q < order.length - 1; q++) {
        const A = pos[order[q]], B = pos[order[q + 1]];
        const om = Math.acos(clamp((A.x * B.x + A.y * B.y + A.z * B.z) / (R * R), -1, 1));
        if (om < 0.02) continue;
        const segs = Math.max(4, Math.ceil((om * R) / 45));
        let prev: { x: number; y: number; z: number } | null = null;
        for (let k = 0; k <= segs; k++) {
          const t = k / segs;
          const wa = Math.sin((1 - t) * om) / Math.sin(om), wb = Math.sin(t * om) / Math.sin(om);
          const c = { x: (A.x * wa + B.x * wb) * 1.008, y: (A.y * wa + B.y * wb) * 1.008, z: (A.z * wa + B.z * wb) * 1.008 };
          if (prev) {
            const dx = c.x - prev.x, dy = c.y - prev.y, dz = c.z - prev.z, L = Math.hypot(dx, dy, dz);
            const th = Math.atan2(-dz, dx) / D2R, ph = Math.atan2(dy, Math.hypot(dx, dz)) / D2R;
            lines.push({
              key: `${tag}-${q}-${k}`,
              style: {
                width: L, background: `repeating-linear-gradient(90deg,${color} 0 3px,transparent 3px 7px)`,
                transform: `translate3d(${prev.x.toFixed(1)}px,${prev.y.toFixed(1)}px,${prev.z.toFixed(1)}px) rotateY(${th.toFixed(2)}deg) rotateZ(${ph.toFixed(2)}deg)`,
              },
            });
          }
          prev = c;
        }
      }
    });
  }

  const introOp = (focus != null ? 0 : 1 - smooth(0.015, 0.3, zoom)) * smooth(INTRO_END - 0.8, INTRO_END, st.intro);
  const pad = (n: number) => String(n + 1).padStart(2, "0");
  const f = focus != null ? items[focus] : null;
  // the round home button (SiteNav) is only for the globe itself: it slides away while a project is open
  const isOpen = focus != null;
  useEffect(() => {
    document.documentElement.toggleAttribute("data-archive-open", isOpen);
    return () => document.documentElement.removeAttribute("data-archive-open");
  }, [isOpen]);
  const lastFocus = useRef<Item | null>(null);
  if (f) lastFocus.current = f;
  const shown = f || lastFocus.current; // keep the text while it fades out
  // the pointed-at photo pops forward by 110, so its title sits just under where it lands then
  const hv = focus == null && st.hover != null ? proj.current[st.hover] : null;
  const cap = hv && hv.ok ? (() => { const sc = P / (P - (hv.z + 110)); return { x: w / 2 + hv.X * sc, y: h / 2 + hv.Y * sc + (H * sc) / 2 + 12 }; })() : null;
  const photoTop = h / 2 - (fw * 9) / 32;

  return (
    <div
      ref={stage}
      className="ag"
      data-open={focus != null ? "" : undefined}
      style={{ cursor: focus != null ? "default" : st.hover != null ? "pointer" : st.drag ? "grabbing" : "grab" }}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerLeave={() => { pt.current = null; press.current = null; s.current.drag = false; s.current.hover = null; }}
      aria-label="Archive: drag to rotate, scroll to zoom, click a photo to open it"
    >
      <div className="ag__persp" style={{ perspective: `${P.toFixed(1)}px` }}>
        <div
          className="ag__3d"
          style={{
            transform: `translate3d(${cam.x.toFixed(0)}px,${cam.y.toFixed(0)}px,${(focus != null ? cam.z : tz).toFixed(0)}px)`,
            transition: fly ? "transform .9s cubic-bezier(.2,.7,.2,1)" : "none",
          }}
        >
          <div className="ag__3d" style={{ transform: `rotateX(${pitch.toFixed(2)}deg) rotateY(${yaw.toFixed(2)}deg)` }}>
            <div className="ag__3d" style={{ transform: `rotateY(${spin.toFixed(2)}deg)` }}>
              {items.map((it, i) => {
                const unrel = focus != null ? i !== focus : HI != null && tagsOf(HI).length > 0 && !shares(HI, i);
                const p = pos[i];
                return (
                  <div
                    key={it.id}
                    className="ag__tile"
                    style={{
                      width: W, height: H, margin: `${-H / 2}px 0 0 ${-W / 2}px`,
                      background: it.fit === "contain" ? bgs[it.id] : undefined, borderRadius: 4, boxShadow: it.fit === "contain" ? "0 8px 22px rgba(0,0,0,.12)" : undefined,
                      transform: `translate3d(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px,${p.z.toFixed(1)}px) ${flat}${st.hover === i && focus == null ? " translateZ(110px)" : ""}`,
                    }}
                  >
                    <img
                      src={thumb(it.image)}
                      alt={it.title}
                      draggable={false}
                      decoding="async"
                      data-fit={it.fit === "contain" ? "contain" : undefined}
                      onLoad={(e) => sampleBg(it, e.currentTarget)}
                      style={{ opacity: (unrel ? (focus != null ? 0.08 : 0.3) : 1) * appear(i), filter: unrel && focus == null ? "blur(3px)" : "none" }}
                    />
                  </div>
                );
              })}
              {lines.map((l) => <i key={l.key} className="ag__dash" style={l.style} />)}
            </div>
          </div>
        </div>
      </div>

      {/* hints and readouts */}
      <div className="ag__hint" style={{ opacity: introOp, visibility: introOp < 0.005 ? "hidden" : "visible" }}>
        Scroll up to enter<br />Drag to rotate
      </div>
      <div className="ag__cap" style={{ left: cap ? cap.x : 0, top: cap ? cap.y : 0, opacity: cap ? 1 : 0 }}>{hv ? items[hv.i].title : ""}</div>

      {/* the project open: its text comes in around the photo, which stays where it is */}
      <div className="ag__info" aria-hidden={focus == null}>
        <h1 className="ag-ui ag__title ag__rise" style={{ transitionDelay: focus != null ? ".6s" : "0s" }}>{shown?.title}</h1>
        <p className="ag-ui ag__desc ag__rise" style={{ top: photoTop, transitionDelay: focus != null ? ".8s" : "0s" }}>{shown?.description}</p>
        <div className="ag-ui ag__meta ag__rise" style={{ top: photoTop, transitionDelay: focus != null ? ".95s" : "0s" }}>
          <div>{focus != null ? pad(focus) : ""} / {pad(N - 1)}</div>
          {shown && (TAGS[shown.id] || []).map((t) => <div key={t}>{t}</div>)}
        </div>
      </div>
    </div>
  );
}
