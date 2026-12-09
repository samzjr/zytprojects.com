"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { FEATURED_PROJECTS } from "@/data/portfolioData";

type View = "overview" | "context" | "process";

const TABS: { id: View; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "context", label: "Context" },
  { id: "process", label: "Process" },
];

// Must match .floating-bar--project in src/styles/project.css
const TAB_WIDTH_PX = 136;
const TAB_GAP_PX = 3;

/**
 * Floating Overview / Context / Process bar for project pages (same look as the
 * homepage's Selected / Archive bar). One click switches views; the URL keeps
 * the choice (#context, #process) so a reviewer can be sent straight to the process.
 */
export default function ProjectViews({ overview, context, process }: { overview: ReactNode; context: ReactNode; process: ReactNode }) {
  const [view, setView] = useState<View>("overview");

  useEffect(() => {
    const fromHash = () => setView(
        window.location.hash === "#process" ? "process" : window.location.hash === "#context" ? "context" : "overview",
      );
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, []);

  const select = (next: View) => {
    if (next === view) return;
    setView(next);
    const url = next === "overview" ? window.location.pathname + window.location.search : `#${next}`;
    window.history.replaceState(null, "", url);
    window.scrollTo({ top: 0 });
  };

  const activeIndex = TABS.findIndex((t) => t.id === view);

  // Prev / next project (wraps around), by the order of the homepage cards
  const pathname = usePathname();
  const at = FEATURED_PROJECTS.findIndex((p) => p.route === pathname);
  const count = FEATURED_PROJECTS.length;
  const prev = at >= 0 ? FEATURED_PROJECTS[(at - 1 + count) % count] : null;
  const next = at >= 0 ? FEATURED_PROJECTS[(at + 1) % count] : null;

  return (
    <>
      <nav className="floating-bar floating-bar--project" aria-label="Project sections">
        <div
          className="floating-bar__indicator"
          style={{ transform: `translate3d(${activeIndex * (TAB_WIDTH_PX + TAB_GAP_PX)}px, 0, 0)` }}
          aria-hidden
        />
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`floating-bar__tab${tab.id === view ? " is-active" : ""}`}
            aria-pressed={tab.id === view}
            onClick={() => select(tab.id)}
          >
            <span>{tab.label}</span>
          </button>
        ))}
      </nav>

      {prev && next && (
        <nav className="floating-bar floating-bar--project floating-bar--projects" aria-label="Projects">
          <Link href={prev.route} className="floating-bar__step" aria-label={`Previous project: ${prev.cardTitle}`}>
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M15 9H3M8 4 3 9l5 5" />
            </svg>
          </Link>
          <span className="floating-bar__project-name">{FEATURED_PROJECTS[at].cardTitle}</span>
          <Link href={next.route} className="floating-bar__step" aria-label={`Next project: ${next.cardTitle}`}>
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M3 9h12M10 4l5 5-5 5" />
            </svg>
          </Link>
        </nav>
      )}

      <div hidden={view !== "overview"}>{overview}</div>
      <div hidden={view !== "context"}>{context}</div>
      <div hidden={view !== "process"}>{process}</div>
    </>
  );
}
