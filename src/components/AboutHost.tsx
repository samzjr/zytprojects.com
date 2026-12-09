"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import AboutContent from "@/components/AboutContent";
import AboutOverlay from "@/components/AboutOverlay";

/**
 * Opens About as a window over the current page without a route change: the nav calls openAbout(),
 * which only pushes /information onto the history (Next keeps usePathname in sync). The page behind is
 * never re-rendered, so nothing animates or waits. Reloading /information shows the standalone page instead.
 * Styles: .about-overlay in src/styles/home.css
 */
const EVENT = "about:open";

export function openAbout() {
  window.history.pushState(null, "", "/information");
  window.dispatchEvent(new Event(EVENT));
}

export default function AboutHost() {
  const pathname = usePathname();
  const [softOpened, setSoftOpened] = useState(false);

  useEffect(() => {
    const on = () => setSoftOpened(true);
    window.addEventListener(EVENT, on);
    return () => window.removeEventListener(EVENT, on);
  }, []);

  useEffect(() => {
    if (!pathname.startsWith("/information")) setSoftOpened(false);
  }, [pathname]);

  if (!softOpened || !pathname.startsWith("/information")) return null;
  return (
    <AboutOverlay onClose={() => window.history.back()}>
      <AboutContent />
    </AboutOverlay>
  );
}
