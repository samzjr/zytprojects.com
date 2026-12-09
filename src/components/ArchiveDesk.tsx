"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

/**
 * Archive: a blank page with one folder. Click it and it opens flat like a book: two projects at a time,
 * one on the left page and one on the right. The other projects are divider sheets stacked either side
 * (right: still to read, left: already turned), each with a small tab with the name written vertically.
 * Click a tab (or use the arrow keys) and the sheets turn over the spine like pages.
 * Click a photo: it lifts to the middle of the screen at full size; click that to flip it over for the
 * title and description. Click the page around the folder (or Esc) to close.
 * Styles: src/styles/archive.css
 */
type Item = { id: number; title: string; description: string; image: string };

/** Full-size view of one photo: flies out of its sheet; click it to flip to the info side. */
function Lightbox({ item, index, from, onClose }: { item: Item; index: number; from: HTMLElement; onClose: () => void }) {
  const [flipped, setFlipped] = useState(false);
  const card = useRef<HTMLDivElement>(null);
  const closing = useRef(false);
  const tip = useRef<HTMLDivElement>(null); // "flip" label that follows the cursor over the card
  const img = from.querySelector("img");
  const ratio = img && img.naturalHeight ? img.naturalWidth / img.naturalHeight : 1.4;

  const pose = useCallback(() => {
    const c = card.current!;
    const a = from.getBoundingClientRect();
    const b = c.getBoundingClientRect();
    const dx = a.left + a.width / 2 - (b.left + b.width / 2);
    const dy = a.top + a.height / 2 - (b.top + b.height / 2);
    const rot = getComputedStyle(from).getPropertyValue("--r") || "0deg";
    return `translate(${dx}px, ${dy}px) scale(${from.offsetWidth / c.offsetWidth}) rotate(${rot})`;
  }, [from]);

  useLayoutEffect(() => {
    card.current!.animate([{ transform: pose() }, { transform: "none" }], {
      duration: 650,
      easing: "cubic-bezier(0.32, 0.72, 0, 1)",
    });
  }, [pose]);

  const close = useCallback(() => {
    if (closing.current) return;
    closing.current = true;
    const anim = card.current!.animate([{ transform: "none" }, { transform: pose() }], {
      duration: 450,
      easing: "cubic-bezier(0.32, 0.72, 0, 1)",
      fill: "forwards",
    });
    anim.onfinish = onClose;
  }, [pose, onClose]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [close]);

  return (
    <div className="lb" onClick={close}>
      <div ref={tip} className="lb__tip" aria-hidden="true">
        {flipped ? "Flip back to the photo" : "Flip to see the details"}
      </div>
      <div
        ref={card}
        className="lb__card"
        style={{ aspectRatio: ratio, width: `min(78vw, calc(78vh * ${ratio}))` }}
        onClick={(e) => {
          e.stopPropagation();
          setFlipped((f) => !f);
        }}
        onPointerMove={(e) => {
          const t = tip.current;
          if (!t) return;
          t.style.transform = `translate(${e.clientX + 14}px, ${e.clientY + 16}px)`;
          t.style.opacity = "1";
        }}
        onPointerLeave={() => {
          if (tip.current) tip.current.style.opacity = "0";
        }}
      >
        <div className={`lb__inner${flipped ? " is-flipped" : ""}`}>
          <div className="lb__face lb__front">
            <img src={item.image} alt={item.title} draggable={false} />
          </div>
          <div className="lb__face lb__back">
            <span className="lb__no">No. {String(index + 1).padStart(2, "0")}</span>
            <h2 className="t-subtitle">{item.title}</h2>
            <p className="t-body">{item.description}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

const TAB_MAX = 16; // tallest a tab gets, % of the sheet height (when few tabs share an edge)
const TAB_ZONE = 94; // % of the sheet height the tabs share

type Zoom = { i: number; side: "r" | "l" } | null;

export default function ArchiveDesk({ items }: { items: Item[] }) {
  const n = items.length;
  const [open, setOpen] = useState(false);
  const [justOpened, setJustOpened] = useState(false); // the first sheet waits for the cover to turn
  // L sheets have been turned to the left; sheet L-1 is the left page and sheet L the right page
  const [turn, setTurn] = useState({ L: 1, prev: 1 });
  const [zoom, setZoom] = useState<Zoom>(null);
  const photos = useRef<Record<string, HTMLDivElement | null>>({});
  const L = turn.L;

  const goTo = useCallback(
    (next: number) => setTurn((t) => {
      const L2 = Math.max(1, Math.min(n - 1, next));
      return L2 === t.L ? t : { L: L2, prev: t.L };
    }),
    [n],
  );

  const openFolder = useCallback(() => {
    setOpen(true);
    setJustOpened(true);
    window.setTimeout(() => setJustOpened(false), 1600);
  }, []);

  const close = useCallback(() => {
    setZoom(null);
    setOpen(false);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (zoom) return; // the big view handles its own keys
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight" || e.key === "ArrowDown") goTo(turn.L + 1);
      else if (e.key === "ArrowLeft" || e.key === "ArrowUp") goTo(turn.L - 1);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, zoom, close, goTo, turn.L]);

  // delay so that sheets turn one after another when several go at once
  const delayFor = (i: number) => {
    const { L: to, prev } = turn;
    if (prev < to && i >= prev && i < to) return (i - prev) * 55;
    if (prev > to && i >= to && i < prev) return (prev - 1 - i) * 55;
    return 0;
  };

  // one printed page: holes on the spine side, photo, caption
  const page = (item: Item, i: number, side: "r" | "l") => (
    <>
      <i className="sheet__hole" style={{ top: "26%" }} />
      <i className="sheet__hole" style={{ top: "32%" }} />
      <i className="sheet__hole" style={{ top: "68%" }} />
      <i className="sheet__hole" style={{ top: "74%" }} />
      <div
        ref={(el) => {
          photos.current[`${i}-${side}`] = el;
        }}
        className="sheet__photo"
        onClick={() => setZoom({ i, side })}
      >
        <img src={item.image} alt={item.title} draggable={false} loading="eager" />
      </div>
      <div className="sheet__cap">
        <strong>{item.title}</strong>
        <span>{item.description}</span>
      </div>
    </>
  );

  return (
    <div
      className={`desk${open ? " is-open" : ""}${zoom ? " has-lightbox" : ""}`}
      onClick={(e) => {
        if (open && !zoom && e.target === e.currentTarget) close();
      }}
    >
      {/* closed: the right half of the folder with its cover on; open: the cover turns to the left page */}
      <div className="book">
        <div className="book__panel book__panel--left" />
        <div className="book__panel book__panel--right" />
        {items.map((item, i) => {
          const isLeft = open && i < L; // closed: every sheet is still on the right, under the cover
          const Lc = open ? L : 0;
          const count = isLeft ? Lc : n - Lc;
          const rank = isLeft ? i : i - Lc;
          const step = Math.min(TAB_MAX, TAB_ZONE / count);
          const tabStyle = { top: `${3 + rank * step}%`, height: `${step - 0.9}%` };
          const frontOfStack = open && (i === L - 1 || i === L);
          return (
            <div
              key={item.id}
              className={`sheet${isLeft ? " is-left" : ""}${frontOfStack ? " is-front" : ""}`}
              style={{ zIndex: isLeft ? 100 + i : 100 - i, transitionDelay: `${delayFor(i) + (justOpened ? 450 : 0)}ms` }}
            >
              {/* right-hand side of the book: the sheet as you first see it */}
              <div className="sheet__face sheet__face--front">
                <button
                  type="button"
                  className="sheet__tab sheet__tab--r"
                  style={{ ...tabStyle, pointerEvents: !isLeft && open ? "auto" : "none" }}
                  tabIndex={!isLeft && open ? 0 : -1}
                  aria-label={item.title}
                  onClick={() => goTo(i)}
                >
                  <span>{item.title}</span>
                </button>
                {page(item, i, "r")}
              </div>
              {/* after it has been turned: the same sheet on the left page, its tab on the left edge */}
              <div className="sheet__face sheet__face--back">
                <button
                  type="button"
                  className="sheet__tab sheet__tab--l"
                  style={{ ...tabStyle, pointerEvents: isLeft && open ? "auto" : "none" }}
                  tabIndex={isLeft && open ? 0 : -1}
                  aria-label={item.title}
                  onClick={() => goTo(i + 1)}
                >
                  <span>{item.title}</span>
                </button>
                {page(item, i, "l")}
              </div>
            </div>
          );
        })}

        <button
          type="button"
          className="cover"
          aria-label={open ? "Archive folder cover" : "Open the archive folder"}
          aria-expanded={open}
          tabIndex={open ? -1 : 0}
          onClick={() => !open && openFolder()}
        >
          <span className="cover__face cover__face--front">
            <span className="cover__title">ARCHIVE</span>
            <span className="cover__sub">EXPLORATIONS</span>
          </span>
          <span className="cover__face cover__face--back" />
        </button>
      </div>

      {zoom && photos.current[`${zoom.i}-${zoom.side}`] && (
        <Lightbox
          key={`${zoom.i}-${zoom.side}`}
          item={items[zoom.i]}
          index={zoom.i}
          from={photos.current[`${zoom.i}-${zoom.side}`]!}
          onClose={() => setZoom(null)}
        />
      )}
    </div>
  );
}
