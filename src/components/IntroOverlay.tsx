"use client";

/**
 * Intro overlay: a line-drawn split-flap board spells ZYTPROJECTS, a beat later ":)" pops in
 * below it, then the board zooms out and the white screen fades to reveal the page.
 * Styles: src/styles/intro.css (.fi-*).
 *
 * HOW THE FLIPS WORK
 *   Every tile has the same flap drum (DRUM below): blank, colours, symbols, :), A–Z.
 *   All tiles start turning together, at the same speed, and each stops when it reaches its
 *   letter (like a real board), so letters earlier in the alphabet settle first.
 *
 * WHEN IT PLAYS
 *   - the first time the site is opened in a browser session (any page/link)
 *   - again whenever the homepage is reloaded
 *   - NOT when navigating back to the homepage from inside the site
 *   - never for visitors with "reduce motion" turned on
 */

import { useEffect, useState } from "react";

/* ======================= EDIT HERE ======================= */
const MESSAGE = "ZYTPROJECTS"; // middle row, centred (max 15 letters)
const FLAP_MS = 45; // time per flap while a tile is turning (the last 3 flaps slow down)
const START_DELAY_MS = 600; // blank board before anything turns
const BEAT_MS = 550; // pause after the last letter before ":)" lands
const HOLD_MS = 1400; // finished message stays up this long
const EXIT_MS = 1000; // zoom-out + fade to the page
/* ========================================================= */

const SESSION_KEY = "zyt-intro-seen";
const ROWS = 3;
const COLS = 15;
const BOARD_W = 1120;
const BOARD_H = 500;

const COLOURS: Record<string, string> = {
  r: "#E4402F",
  o: "#F28A1E",
  y: "#F2C230",
  g: "#2E9E5B",
  b: "#2F6FD6",
  v: "#7A4BC2",
  k: "#111111",
};
const SMILE = "s"; // drum face shown as ":)"
const DRUM = [" ", ...Object.keys(COLOURS), ..."#&*+%@?!=/".split(""), SMILE, ..."ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("")];

type Step = { tok: string; at: number; dur: number };
type Cell = { cur: string; prev: string; par: number; dur: number };

const blankCells = (): Cell[] => Array.from({ length: ROWS * COLS }, () => ({ cur: " ", prev: " ", par: -1, dur: FLAP_MS }));

/** Faces a tile turns through from blank to `target`, in drum order. */
function spin(target: string) {
  const idx = Math.max(0, DRUM.indexOf(target));
  return DRUM.slice(1, idx + 1);
}

/** Flap timings: steady, with the last three flaps slowing down so the letter settles. */
function flapGaps(n: number) {
  return Array.from({ length: n }, (_, j) => {
    const fromEnd = n - 1 - j;
    return Math.round(FLAP_MS * (fromEnd === 0 ? 2.4 : fromEnd === 1 ? 1.7 : fromEnd === 2 ? 1.3 : 1));
  });
}

/** Every tile's flaps (time in ms from the start of the intro) and when the exit begins. */
function buildTimeline() {
  const queues = new Map<number, Step[]>();
  const col0 = Math.floor((COLS - MESSAGE.length) / 2);

  const plan = (index: number, faces: string[], landAt: number) => {
    const gaps = flapGaps(faces.length);
    let at = landAt - gaps.reduce((a, b) => a + b, 0);
    queues.set(
      index,
      faces.map((tok, j) => {
        const step = { tok, at, dur: gaps[j] };
        at += gaps[j];
        return step;
      }),
    );
  };

  // every tile starts together; how long it turns depends on how far down the drum its letter is
  let lastLand = START_DELAY_MS;
  MESSAGE.split("").forEach((ch, i) => {
    const faces = spin(ch);
    const landAt = START_DELAY_MS + flapGaps(faces.length).reduce((a, b) => a + b, 0);
    lastLand = Math.max(lastLand, landAt);
    plan(1 * COLS + col0 + i, faces, landAt);
  });

  const smileLand = lastLand + BEAT_MS;
  plan(2 * COLS + Math.floor(COLS / 2), spin(SMILE), smileLand);

  return { queues, exitAt: smileLand + HOLD_MS };
}

/** Goes in <head>: decides before the first paint whether the intro plays, so it never flashes. */
export function IntroScript() {
  const js = `try{var k=${JSON.stringify(SESSION_KEY)},seen=sessionStorage.getItem(k),n=performance.getEntriesByType&&performance.getEntriesByType("navigation")[0],reloadHome=!!n&&n.type==="reload"&&location.pathname==="/";if(seen&&!reloadHome){document.documentElement.setAttribute("data-intro-seen","")}sessionStorage.setItem(k,"1")}catch(e){}`;
  return <script dangerouslySetInnerHTML={{ __html: js }} />;
}

function face(tok: string) {
  if (COLOURS[tok]) return { ch: "", bg: COLOURS[tok] };
  if (tok === SMILE) return { ch: ":)", bg: "#fff" };
  return { ch: tok === " " ? "" : tok, bg: "#fff" };
}

function Half({ pos, tok, anim }: { pos: "top" | "bot"; tok: string; anim?: string }) {
  const f = face(tok);
  return (
    <div className={`fi-half fi-${pos}${anim !== undefined ? " fi-flap" : ""}`} style={anim ? { animation: anim } : undefined}>
      <div className="fi-face" style={{ background: f.bg }}>
        <span className="fi-ch">{f.ch}</span>
      </div>
    </div>
  );
}

export default function IntroOverlay() {
  const [cells, setCells] = useState<Cell[]>(blankCells);
  const [phase, setPhase] = useState<"play" | "exit" | "done">("play");
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const skip =
      document.documentElement.hasAttribute("data-intro-seen") ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (skip) {
      setPhase("done");
      return;
    }

    const fit = () => setScale(Math.min(1, (window.innerWidth - 32) / BOARD_W, (window.innerHeight - 32) / BOARD_H));
    fit();
    window.addEventListener("resize", fit);

    const { queues, exitAt } = buildTimeline();
    const pointers = new Map<number, number>();
    const settleAt = new Map<number, number>();
    const t0 = performance.now();
    let state = blankCells();
    let current: "play" | "exit" = "play";
    let raf = 0;

    const tick = (now: number) => {
      const t = now - t0;
      let changed = false;
      const next = state.slice();

      queues.forEach((steps, index) => {
        let p = pointers.get(index) ?? 0;
        if (p >= steps.length || steps[p].at > t) return;
        while (p + 1 < steps.length && steps[p + 1].at <= t) p++; // skip flaps we fell behind on
        const step = steps[p];
        pointers.set(index, p + 1);
        const cell = next[index];
        next[index] = { cur: step.tok, prev: cell.cur, par: cell.par === 1 ? 0 : 1, dur: step.dur };
        settleAt.set(index, t + step.dur + 40);
        changed = true;
      });

      // once a tile's last flap has finished, show it at rest (no animation needed to read it)
      settleAt.forEach((at, index) => {
        const steps = queues.get(index)!;
        if (t >= at && (pointers.get(index) ?? 0) >= steps.length && next[index].par >= 0) {
          next[index] = { ...next[index], prev: next[index].cur, par: -1 };
          settleAt.delete(index);
          changed = true;
        }
      });

      if (changed) {
        state = next;
        setCells(next);
      }
      if (current === "play" && t >= exitAt) {
        current = "exit";
        setPhase("exit");
      }
      if (t >= exitAt + EXIT_MS) {
        setPhase("done");
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", fit);
    };
  }, []);

  if (phase === "done") return null;

  return (
    <div className={`intro${phase === "exit" ? " is-exit" : ""}`} aria-hidden="true">
      <div className="fi-zoom" style={{ transform: `scale(${scale})` }}>
        <div className="fi-board">
          <div className="fi-panel">
            <div className="fi-rows">
              {Array.from({ length: ROWS }, (_, r) => (
                <div className="fi-row" key={r}>
                  {cells.slice(r * COLS, r * COLS + COLS).map((c, i) => {
                    const s = c.par ? "a" : "b";
                    const top = Math.round(c.dur * 0.42);
                    const bot = Math.round(c.dur * 0.55);
                    const moving = c.par >= 0;
                    return (
                      <div className="fi-cell" key={i}>
                        <span className="fi-wall" />
                        <span className="fi-stack" />
                        <Half pos="top" tok={c.cur} />
                        <Half pos="bot" tok={c.prev} />
                        <Half pos="top" tok={c.prev} anim={moving ? `fi-ft${s} ${top}ms cubic-bezier(.55,0,.85,.4) forwards` : ""} />
                        <Half pos="bot" tok={c.cur} anim={moving ? `fi-fb${s} ${bot}ms cubic-bezier(.25,.6,.35,1) ${top}ms both` : ""} />
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
