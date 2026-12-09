"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment, useEffect, useState } from "react";
import { openAbout } from "@/components/AboutHost";

/**
 * Floating pill bar fixed at the bottom center: works / about.
 * A white highlight slides to the current page (hidden elsewhere, e.g. the homepage).
 * On project pages the back button shows only while you scroll up (and at the top and end
 * of the page); it slides away a second after appearing, or as soon as you scroll down.
 * Styles: .site-nav in src/styles/home.css
 */
const TABS = [
  { href: "/", label: "works" },
  { href: "/information", label: "about" },
];
const WORK_ROUTES = ["/somna", "/shift", "/pocketto", "/cnc-wallet"];
const SHOW_AT_TOP_PX = 80; // always visible this close to the top
const SCROLL_DELTA_PX = 6; // ignore tiny scrolls
const SHOWN_MS = 1000; // the back button leaves this long after appearing
const REST_MS = 250; // a pause this long ends a scroll gesture, so scrolling up again brings it back
const BOTTOM_PX = 24; // this close to the page bottom counts as "all the way down"

export default function SiteNav() {
  const pathname = usePathname();
  const onProject = WORK_ROUTES.some((r) => pathname.startsWith(r));
  const [hidden, setHidden] = useState(false);
  const onHome = pathname === "/";
  const [atBottom, setAtBottom] = useState(false);

  // homepage: a folder button pops up next to the bar once you've scrolled all the way down
  useEffect(() => {
    if (!onHome) {
      setAtBottom(false);
      return;
    }
    const check = () =>
      setAtBottom(window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - BOTTOM_PX);
    check();
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    return () => {
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
    };
  }, [onHome]);

  useEffect(() => {
    if (!onProject) {
      setHidden(false);
      return;
    }
    let last = window.scrollY;
    let linger = 0; // hides the button
    let rest = 0; // notices that a scroll gesture has ended
    let armed = true; // may this upward gesture still bring the button up?
    // always there at the very top and the very end
    const atEdge = () =>
      window.scrollY <= SHOW_AT_TOP_PX ||
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - BOTTOM_PX;
    // counted from the moment it appears, however long the scrolling goes on
    const startLinger = () => {
      window.clearTimeout(linger);
      linger = window.setTimeout(() => {
        // pointer on it (moved there, not just resting where it popped up): about to be clicked
        if (pointing) startLinger();
        else if (!atEdge()) setHidden(true);
      }, SHOWN_MS);
    };
    let pointing = false;
    const onPointer = (e: PointerEvent) => {
      pointing = !!(e.target as Element).closest?.(".site-nav-back");
    };
    const onScroll = () => {
      const y = window.scrollY;
      window.clearTimeout(rest);
      rest = window.setTimeout(() => (armed = true), REST_MS);
      if (atEdge()) {
        window.clearTimeout(linger);
        setHidden(false);
        armed = true;
      } else if (y > last + SCROLL_DELTA_PX) {
        setHidden(true);
        armed = true;
      } else if (y < last - SCROLL_DELTA_PX && armed) {
        armed = false;
        setHidden(false);
        startLinger();
      }
      if (Math.abs(y - last) > SCROLL_DELTA_PX) last = y;
    };
    setHidden(!atEdge()); // opened part-way down (e.g. #context)
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onPointer, { passive: true });
    return () => {
      window.clearTimeout(linger);
      window.clearTimeout(rest);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointer);
    };
  }, [onProject, pathname]);
  const active =
    pathname === "/" || WORK_ROUTES.some((r) => pathname.startsWith(r))
      ? 0
      : pathname.startsWith("/information")
        ? 1
        : -1;

  // about is a window with its own x: no floating bar while it is open (as overlay or as the full page)
  if (pathname.startsWith("/information")) return null;

  if (onProject || pathname.startsWith("/archive")) {
    return (
      <Link
        href="/"
        aria-label="Back to all work"
        className={`site-nav-back${hidden ? " is-hidden" : ""}`}
      >
        <svg width="26" height="26" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <g transform="translate(0.25 -1)">
            <path d="M7 4 3 8l4 4" />
            <path d="M3 8h7.5a4 4 0 0 1 0 8H8" />
          </g>
        </svg>
      </Link>
    );
  }

  return (
    <>
    <nav
      className={`site-nav${hidden ? " is-hidden" : ""}`}
      aria-label="Site"
      data-active={active < 0 ? "none" : TABS[active].label}
      style={{ ["--nav-i" as string]: Math.max(active, 0) }}
    >
      {TABS.map((t, i) => (
        <Fragment key={t.href}>
          {i === 1 && (
            <Link href="/" aria-label="zytprojects, home" className="site-nav__logo">
              zytprojects
            </Link>
          )}
          <Link
            href={t.href}
            onClick={(e) => {
              // about opens as a window over this page: just the URL changes, the page behind is not re-rendered
              if (t.href === "/information" && !e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) {
                e.preventDefault();
                openAbout();
              }
            }}
            className={`site-nav__pill${i === active ? " is-active" : ""}`}
          >
            {t.label}
          </Link>
        </Fragment>
      ))}
    </nav>
    <Link
      href="/archive"
      aria-label="Archive"
      tabIndex={atBottom ? 0 : -1}
      className={`site-nav-folder${atBottom ? " is-shown" : ""}`}
    >
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M3 7.5A1.5 1.5 0 0 1 4.5 6h4.2c.4 0 .8.2 1.1.5l1.4 1.5h8.3A1.5 1.5 0 0 1 21 9.5v8A1.5 1.5 0 0 1 19.5 19h-15A1.5 1.5 0 0 1 3 17.5z" />
      </svg>
    </Link>
    </>
  );
}
