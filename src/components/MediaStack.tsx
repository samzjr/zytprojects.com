"use client";

import { Children, useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Images stacked in one frame that stays pinned in the vertical center of the
 * screen until every image has been shown. Scrolling past a threshold switches
 * to the next image with a timed crossfade (like an animation): the current
 * image fades out while the next one, waiting behind it, grows forward into
 * place. Scrolling back up past the threshold plays it in reverse.
 *
 * The essential layout (pinning, layering, sizing) is set inline here so it
 * can't be lost if a stylesheet is stale. project.css (.peel-stack) only adds polish.
 *
 * ratio: width / height of the images (they should share one aspect ratio).
 * header: optional title that stays pinned above the images the whole time.
 * reserve: extra height (px) to leave free, so the images come out smaller.
 *
 * Plain <video> children play from the start when their layer is shown and the stack is on
 * screen, and pause otherwise.
 *
 * The stack keeps a margin above and below itself, so no neighbouring section is on
 * screen while it is pinned.
 */

/* ======================= TUNING (all the knobs are here) =======================
 * Scroll distances are in "screens" (1 = one full window height of scrolling).
 */
const HOLD_START = 0.1; // scroll with the first image pinned before the first switch zone begins
const PER_CHANGE = 0.5; // scroll per image (how long each image stays before the next)
const HOLD_END = 0.15; // scroll with the last image pinned before the page moves on

// Where in each image's scroll zone the switch fires: 0 = at the start, 0.5 = halfway, 1 = at the end
const THRESHOLD = 0.5;

const FADE_MS = 600; // length of the crossfade (how long both images overlap); keep short for a quick switch
const EASING = "cubic-bezier(0.22, 1, 0.36, 1)"; // ease-out: quick start, gentle settle

const BEHIND_SCALE = 0.94; // size the next image starts at while waiting behind (1 = same size)
const LEAVE_SCALE = 1.03; // size the leaving image grows to as it fades (1 = no growth)

const V_MARGIN = 72; // min px above/below the frame (keeps clear of the floating bar)
/* =============================================================================== */

/** Phones and upright tablets get a plain column instead (same condition as in responsive.css). */
const FLAT = "(max-width: 700px), (max-width: 1100px) and (orientation: portrait), (max-height: 520px)";


export default function MediaStack({ children, ratio, header, reserve = 0 }: { children: ReactNode; ratio: number; header?: ReactNode; reserve?: number }) {
  const wrap = useRef<HTMLDivElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const head = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const layers = useRef<(HTMLDivElement | null)[]>([]);
  const items = Children.toArray(children);
  const n = items.length;

  const [flat, setFlat] = useState(false);

  useEffect(() => {
    const query = window.matchMedia(FLAT);
    const update = () => setFlat(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const el = wrap.current;
    const fr = frame.current;
    const pn = pin.current;
    if (!el || !fr || !pn) return;

    // flat: nothing is pinned or switched; each video just plays while it is on screen
    if (flat || window.matchMedia(FLAT).matches) {
      const seen = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => {
            const v = e.target as HTMLVideoElement;
            v.muted = true;
            if (e.isIntersecting) void v.play().catch(() => {});
            else v.pause();
          });
        },
        { threshold: 0.6 },
      );
      el.querySelectorAll("video").forEach((v) => seen.observe(v));
      return () => seen.disconnect();
    }

    let pinTop = 0;
    let active = -1;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Size the frame to fit the screen (under the header, if any), center the two
    // vertically, and give the wrapper exactly enough height for the pinned scroll.
    const layout = () => {
      const vh = window.innerHeight;
      const headH = head.current?.offsetHeight ?? 0;
      const width = Math.min(el.clientWidth, (vh - 2 * V_MARGIN - headH - reserve) * ratio);
      const frameH = width / ratio;
      pinTop = Math.max(V_MARGIN, (vh - frameH - headH) / 2);
      fr.style.width = `${width}px`;
      fr.style.height = `${frameH}px`;
      pn.style.top = `${pinTop}px`;
      el.style.marginBlock = `${pinTop}px`;
      el.style.height = `${headH + frameH + (HOLD_START + (n - 1) * PER_CHANGE + HOLD_END) * vh}px`;
    };

    // Which image should be showing for the current scroll position
    const indexForScroll = () => {
      const vh = window.innerHeight;
      const scrolledPastPin = pinTop - el.getBoundingClientRect().top;
      const t = (scrolledPastPin - HOLD_START * vh) / (PER_CHANGE * vh); // 0 … n-1
      return Math.min(n - 1, Math.max(0, Math.floor(t + 1 - THRESHOLD)));
    };

    let onScreen = false;
    const playActive = () => {
      layers.current.forEach((layer, i) => {
        layer?.querySelectorAll("video").forEach((v) => {
          v.muted = true;
          if (i === active && onScreen) {
            v.currentTime = 0;
            void v.play().catch(() => {});
          } else v.pause();
        });
      });
    };

    // Show image `idx`; the CSS transition turns the change into a timed crossfade
    const show = (idx: number, animate: boolean) => {
      if (idx === active) return;
      active = idx;
      const transition =
        animate && !reduceMotion ? `opacity ${FADE_MS}ms ${EASING}, transform ${FADE_MS}ms ${EASING}` : "none";
      layers.current.forEach((layer, i) => {
        if (!layer) return;
        layer.style.transition = transition;
        layer.style.opacity = i === idx ? "1" : "0";
        layer.style.transform = `scale(${i === idx ? 1 : i < idx ? LEAVE_SCALE : BEHIND_SCALE})`;
      });
      playActive();
    };

    const onScroll = () => show(indexForScroll(), true);
    const onResize = () => {
      layout();
      active = -1;
      show(indexForScroll(), false);
    };

    onResize();
    const seen = new IntersectionObserver(
      ([e]) => {
        onScreen = e.isIntersecting;
        playActive();
      },
      { threshold: 0.6 },
    );
    seen.observe(fr);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      seen.disconnect();
    };
  }, [n, ratio, reserve, flat]);

  return (
    <div ref={wrap} className="peel-stack" style={{ position: "relative" }}>
      <div ref={pin} className="peel-stack__pin" style={{ position: "sticky" }}>
        {header && (
          <div ref={head} style={{ display: "flow-root" }}>
            {header}
          </div>
        )}
        <div
          ref={frame}
          className="peel-stack__frame"
          style={{ position: "relative", margin: "0 auto", overflow: "hidden" }}
        >
          {items.map((child, i) => (
            <div
              key={i}
              ref={(el) => {
                layers.current[i] = el;
              }}
              className="peel-stack__layer"
              style={{
                position: "absolute",
                inset: 0,
                zIndex: n - i,
                background: "#fff",
                transformOrigin: "center",
                // tell the browser these layers animate, so it moves them on the GPU
                willChange: "transform, opacity",
                backfaceVisibility: "hidden",
                opacity: i === 0 ? 1 : 0,
              }}
            >
              {child}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
