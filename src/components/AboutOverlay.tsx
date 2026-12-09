"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

/**
 * About as a temporary, semi-opaque window floating over the page behind it.
 * The floating nav hides while it is open; the x in the corner is the only way back.
 * Styles: .about-overlay in src/styles/home.css
 */
export default function AboutOverlay({ children, standalone = false, onClose }: { children: ReactNode; standalone?: boolean; onClose?: () => void }) {
  const router = useRouter();
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const raf = requestAnimationFrame(() => setShown(true));
    document.documentElement.classList.add("has-about-overlay"); // page behind stays put (see home.css)
    return () => {
      cancelAnimationFrame(raf);
      document.documentElement.classList.remove("has-about-overlay");
    };
  }, [router]);

  return (
    <div className={`about-overlay${shown ? " is-shown" : ""}`}>
      <div className="about-overlay__window" role="dialog" aria-label="About">
        <button type="button" className="about-overlay__close" aria-label="Close" onClick={() => (onClose ? onClose() : standalone ? router.push("/") : router.back())}>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden>
            <path d="M2 2l10 10M12 2 2 12" />
          </svg>
        </button>
        <div className="about-overlay__scroll">{children}</div>
      </div>
    </div>
  );
}
