"use client";

import Link from "next/link";
import { FEATURED_PROJECTS } from "@/data/portfolioData";
import { useSectionFade } from "@/components/useSectionFade";
import { useCallback, useLayoutEffect, useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Project page that scrolls top to bottom in its original order, with one floating bar:
 *  - it shows the section you are in; click it to expand all sections and jump to one
 * Styles: .project-bars / .pbar in src/styles/project.css. Knobs: TRIGGER (where a section counts as "current").
 */
export type Section = { id: string; label: string; content: ReactNode };

const TRIGGER = 0.4; // a section is current once its top passes this share of the window height
const SCROLL_DELTA_PX = 6; // a scroll bigger than this closes the expanded bar

/** Project name bar: click to expand the other projects (width animates like the section bar). Styles: .pbar--name in project.css */
function ProjectSwitcher({ name }: { name: string }) {
  const [open, setOpen] = useState(false);
  const [w, setW] = useState<{ closed: number; open: number } | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const sumRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLElement>(null);

  // measured again whenever the labels change size (rotating a phone, resizing the window)
  useLayoutEffect(() => {
    const sum = sumRef.current;
    const list = listRef.current;
    if (!sum || !list) return;
    const measure = () => {
      // 0 = this bar is hidden for the moment (phones show one expanded bar at a time)
      if (sum.offsetWidth) setW({ closed: sum.offsetWidth + 6, open: list.offsetWidth + 6 });
    };
    measure();
    const sizes = new ResizeObserver(measure);
    sizes.observe(sum);
    sizes.observe(list);
    return () => sizes.disconnect();
  }, [name]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onScroll = () => setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", onScroll);
    };
  }, [open]);

  return (
    <div
      ref={ref}
      className={`pbar pbar--name${open ? " is-open" : ""}`}
      style={w ? { width: open ? w.open : w.closed } : undefined}
    >
      <button ref={sumRef} type="button" className="pbar__proj is-current pbar__name-summary" aria-expanded={open} onClick={() => setOpen(true)}>
        <span>{name}</span>
        <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M2 3.5 5 6.5 8 3.5" />
        </svg>
      </button>
      <nav ref={listRef} className="pbar__projects" aria-label="Projects" aria-hidden={!open}>
        {FEATURED_PROJECTS.map((p) =>
          p.cardTitle === name ? (
            <span key={p.slug} className="pbar__proj is-current">{p.cardTitle}</span>
          ) : (
            <Link key={p.slug} href={p.route} tabIndex={open ? 0 : -1} className="pbar__proj">{p.cardTitle}</Link>
          ),
        )}
      </nav>
    </div>
  );
}

export default function ProjectSections({ sections, name }: { sections: Section[]; name?: string }) {
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const bar = useRef<HTMLDivElement>(null);

  useSectionFade();

  // current section (and closing the expanded bar when you scroll), from one scroll listener
  useEffect(() => {
    let last = window.scrollY;
    let raf = 0;
    const update = () => {
      raf = 0;
      const y = window.scrollY;
      // current section: the last one whose top has passed the trigger line (last one when at the very bottom)
      let idx = 0;
      sections.forEach((s, i) => {
        const el = document.getElementById(s.id);
        if (el && el.getBoundingClientRect().top <= window.innerHeight * TRIGGER) idx = i;
      });
      if (window.innerHeight + y >= document.documentElement.scrollHeight - 4) idx = sections.length - 1;
      setActive((a) => (a === idx ? a : idx));

      if (Math.abs(y - last) > SCROLL_DELTA_PX) {
        setOpen(false);
        last = y;
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [sections]);

  // #context / #process etc. in the URL jump straight to that section
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (id && id !== sections[0].id && document.getElementById(id)) document.getElementById(id)?.scrollIntoView();
  }, []);

  // close the expanded bar on outside click or Escape
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (bar.current && !bar.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const go = useCallback((id: string) => {
    setOpen(false);
    // the first section is the top of the page, exactly as it looks on load (same gap between bar and title)
    if (id === sections[0].id) window.scrollTo({ top: 0, behavior: "smooth" });
    else document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    window.history.replaceState(null, "", id === sections[0].id ? window.location.pathname : `#${id}`);
  }, [sections]);

  return (
    <>
      <div className="project-bars">
        {name && <ProjectSwitcher name={name} />}
        <nav
          ref={bar}
          className={`pbar pbar--sections${open ? " is-open" : ""}`}
          style={{ ["--n" as string]: sections.length, ["--i" as string]: active }}
          aria-label="Project sections"
        >
          <button type="button" className="pbar__summary" aria-expanded={open} onClick={() => setOpen(true)}>
            <span>{sections[active].label}</span>
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M2 3.5 5 6.5 8 3.5" />
            </svg>
          </button>
          <div className="pbar__tabs">
            <span className="pbar__indicator" aria-hidden />
            {sections.map((s, i) => (
              <button
                key={s.id}
                type="button"
                tabIndex={open ? 0 : -1}
                className={`pbar__tab${i === active ? " is-active" : ""}`}
                onClick={() => go(s.id)}
              >
                <span>{s.label}</span>
              </button>
            ))}
          </div>
        </nav>

      </div>

      {sections.map((s) => (
        <section key={s.id} id={s.id} style={{ scrollMarginTop: 64 }}>
          {s.content}
        </section>
      ))}
    </>
  );
}
