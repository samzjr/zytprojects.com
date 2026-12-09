"use client";

import { useEffect, useState } from "react";

/* ======================= EDIT HERE ======================= */
const LEAD = "Sam Zhan is"; // stays on screen
const PHRASES = [
  // typed after the lead, one at a time (include the "a" / "an")
  "an industrial designer",
  "a technologist",
  "a snowboarder",
  "a basketball player",
  "a motorcyclist",
];
const TYPE_MS = 70; // per letter while typing
const DELETE_MS = 35; // per letter while deleting
const HOLD_MS = 1800; // pause once a phrase is fully typed
const GAP_MS = 350; // pause on the empty line before the next phrase
/* ========================================================= */

/** Big intro line on the homepage: "Sam Zhan is" + a phrase that types and deletes. Styles: .home-intro in home.css */
export default function TypingIntro() {
  const [text, setText] = useState(PHRASES[0]); // starts fully typed so it never flashes empty
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<"hold" | "delete" | "type">("hold");

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const full = PHRASES[index];
    let t: ReturnType<typeof setTimeout>;

    if (phase === "hold") {
      t = setTimeout(() => setPhase("delete"), HOLD_MS);
    } else if (phase === "delete") {
      if (reduce) {
        setText("");
        setIndex((index + 1) % PHRASES.length);
        setPhase("type");
      } else if (text.length > 0) {
        t = setTimeout(() => setText(text.slice(0, -1)), DELETE_MS);
      } else {
        t = setTimeout(() => {
          setIndex((index + 1) % PHRASES.length);
          setPhase("type");
        }, GAP_MS);
      }
    } else {
      if (reduce) {
        setText(full);
        setPhase("hold");
      } else if (text.length < full.length) {
        t = setTimeout(() => setText(full.slice(0, text.length + 1)), TYPE_MS);
      } else {
        setPhase("hold");
      }
    }
    return () => clearTimeout(t);
  }, [text, index, phase]);

  return (
    <h1 className="home-intro" aria-label={`${LEAD} ${PHRASES[0]}, ${PHRASES.slice(1).join(", ")}`}>
      <span aria-hidden="true">
        {LEAD}{" "}
        <span className="home-intro__typed">
          {text || "\u200b"}
          <span className="home-intro__cursor" />
        </span>
      </span>
    </h1>
  );
}
