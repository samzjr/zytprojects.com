"use client";

import { useEffect, useRef } from "react";

/**
 * Cargo-style autoplay video: muted, no controls. It starts playing when the video
 * reaches the middle of the screen (or is fully on screen), keeps playing while any of it
 * is visible, and pauses once it has scrolled away. Videos that don't loop restart from
 * the beginning each time they come back to the middle after finishing, so a reviewer always
 * sees them play (instead of them finishing off-screen at page load).
 */
const CENTER_BAND = 0.22; // how close the video's middle must be to the screen's middle, as a share of the window height

export default function AutoplayVideo({ src, loop = true }: { src: string; loop?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    // React doesn't put `muted` in the page HTML; browsers only autoplay muted video
    v.muted = true;
    v.defaultMuted = true;
    v.setAttribute("muted", "");

    let armed = true; // ready to start the next time the video is centered
    let raf = 0;
    const check = () => {
      raf = 0;
      const r = v.getBoundingClientRect();
      const vh = window.innerHeight;
      if (r.bottom <= 0 || r.top >= vh) {
        v.pause(); // off screen
        armed = true;
        return;
      }
      const centered = Math.abs((r.top + r.bottom) / 2 - vh / 2) < vh * CENTER_BAND;
      const fullyVisible = r.top >= 0 && r.bottom <= vh; // e.g. a video at the very end of the page
      if (armed && (centered || fullyVisible)) {
        armed = false;
        if (v.ended) v.currentTime = 0;
        void v.play().catch(() => {});
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    check();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return <video ref={ref} src={src} muted loop={loop} playsInline preload="metadata" />;
}
