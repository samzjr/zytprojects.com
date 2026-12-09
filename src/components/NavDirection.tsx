"use client";

import { useEffect } from "react";

/**
 * Tells the page-transition CSS where you're headed, by setting <html data-nav>:
 *  project -> slide in from the right, home -> slide back from the left, about -> zoom,
 *  archive -> crossfade from wherever you had scrolled to (kept in --old-scroll).
 * Styles: src/styles/transitions.css
 */
const PROJECTS = ["/somna", "/shift", "/pocketto", "/cnc-wallet"];

function kindOf(path: string) {
  if (PROJECTS.some((p) => path.startsWith(p))) return "project";
  if (path.startsWith("/information")) return "about";
  if (path === "/") return "home";
  if (path.startsWith("/archive")) return "archive";
  return "other";
}

export default function NavDirection() {
  useEffect(() => {
    const set = (path: string) => {
      // closing the about window must not animate the page behind it either
      const kind = document.querySelector(".about-overlay") ? "about" : kindOf(path);
      document.documentElement.dataset.nav = kind;
      document.documentElement.style.setProperty("--old-scroll", `${window.scrollY}px`);
    };
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.origin !== location.origin) return;
      set(a.pathname);
    };
    const onPop = () => set(location.pathname); // browser back / forward
    document.addEventListener("click", onClick, true);
    window.addEventListener("popstate", onPop);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", onPop);
    };
  }, []);
  return null;
}
