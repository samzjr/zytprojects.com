"use client";

import { useEffect } from "react";

/**
 * Fade-in for every section of a project page: titles and text first, then images and videos.
 * A section that fits the window plays as one; in a taller one each piece plays as you reach it.
 * It resets once off screen, so it plays again. Look and speed: [data-fade] in project.css.
 */
const TEXT = "h1, h2, h3, p, .desc, .feature-caption, .gallery-criteria-caption, .caption";
const MEDIA = ".quad-grid, .peel-stack__frame, .annotated, .cg-slideshow, .pain-pop, .text-on-image, .cg-media__frame, img, video";
const SKIP = ".fade-in, .project-hero"; // these already have their own entrance
const WHOLE = ".bento"; // fades as one block: backgrounds, text and images together

const MEDIA_AFTER_MS = 600; // images start this long after the text

export function useSectionFade() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // what to watch -> the pieces that fade when it shows
    const units = new Map<Element, HTMLElement[]>();
    const all = document.querySelectorAll<HTMLElement>(`main section :is(${WHOLE}, ${TEXT}, ${MEDIA})`);
    all.forEach((el) => {
      if (el.closest(SKIP) || el.parentElement?.closest("[data-fade]")) return;
      if (el.closest(".peel-stack__layer")) return; // the stack's frame fades as one
      el.dataset.fade = el.matches(WHOLE) ? "whole" : el.matches(MEDIA) ? "media" : "text";
      const block = el.closest<HTMLElement>(".screen");
      const unit = block && block.offsetHeight <= window.innerHeight * 1.3 ? block : el;
      units.set(unit, [...(units.get(unit) ?? []), el]);
    });

    let lastText = 0;
    const show = (els: HTMLElement[]) => {
      const now = performance.now();
      if (els.some((el) => el.dataset.fade === "text")) lastText = now;
      els.forEach((el) => {
        const wait = el.dataset.fade === "media" ? Math.max(0, MEDIA_AFTER_MS - (now - lastText)) : 0;
        el.style.transitionDelay = `${wait}ms`;
        el.dataset.in = "";
      });
    };

    const enter = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          // a whole section waits until it's about half on screen; a single piece only needs to peek in
          const need = e.target.matches(".screen") ? 0.45 : 0.15;
          if (e.intersectionRatio >= need) show(units.get(e.target) ?? []);
        }),
      { threshold: [0.15, 0.45] },
    );
    const leave = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) units.get(entry.target)?.forEach((el) => delete el.dataset.in);
      });
    });
    units.forEach((_, unit) => {
      enter.observe(unit);
      leave.observe(unit);
    });

    return () => {
      enter.disconnect();
      leave.disconnect();
      units.forEach((els) =>
        els.forEach((el) => {
          delete el.dataset.fade;
          delete el.dataset.in;
          el.style.transitionDelay = "";
        }),
      );
    };
  }, []);
}
