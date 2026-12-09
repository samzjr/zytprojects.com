"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { BlockSettings, PageLayout } from "@/lib/layoutTypes";

/**
 * Dev-only layout editor (rendered only under `npm run dev`).
 * Click a block, change its width / space above / position, then Save.
 * Changes are previewed with inline styles; Save writes the JSON file and reloads.
 * Styles: src/styles/layout-editor.css
 */
const KEEP_OPEN = "lay-editor-on";

const blocksIn = (section: Element) => Array.from(section.querySelectorAll<HTMLElement>(":scope > .lay"));

export default function LayoutEditor({ page, saved }: { page: string; saved: PageLayout }) {
  const [on, setOn] = useState(false);
  const [selected, setSelected] = useState<HTMLElement | null>(null);
  const [, setVersion] = useState(0);
  const [dirty, setDirty] = useState(false);
  const [status, setStatus] = useState("");
  const draft = useRef<PageLayout>(structuredClone(saved));

  useEffect(() => setOn(sessionStorage.getItem(KEEP_OPEN) === "1"), []);

  const orderOf = useCallback((section: Element) => {
    const order = draft.current[blocksIn(section)[0]?.dataset.section ?? ""]?.order;
    const rank = (el: HTMLElement) => {
      const i = order?.indexOf(el.dataset.lay!) ?? -1;
      return i < 0 ? Number(el.dataset.index) : i;
    };
    return blocksIn(section).sort((a, b) => rank(a) - rank(b));
  }, []);

  /** Show the draft on the page. */
  const apply = useCallback(() => {
    const sections = new Set<HTMLElement>();
    document.querySelectorAll<HTMLElement>(".lay").forEach((el) => {
      sections.add(el.parentElement!);
      const s = draft.current[el.dataset.section!]?.blocks?.[el.dataset.lay!];
      const space = el.querySelector<HTMLElement>(":scope > .lay__space")!;
      const body = el.querySelector<HTMLElement>(":scope > .lay__body")!;
      const before = s?.before ?? Number(el.dataset.beforeDefault);
      const changed = before !== Number(el.dataset.before);
      const line = parseFloat(getComputedStyle(space).lineHeight) || 22.4;
      space.style.height = changed ? `${before * line}px` : "";
      space.style.overflow = changed ? "hidden" : "";
      body.style.width = s?.width ? `${s.width}%` : "";
      body.style.marginInline = s?.width ? "auto" : "";
      body.classList.toggle("lay--w", !!s?.width);
    });
    sections.forEach((section) => {
      const target = orderOf(section);
      const moved = blocksIn(section).some((el, i) => el !== target[i]);
      section.style.display = moved ? "flex" : "";
      section.style.flexDirection = moved ? "column" : "";
      target.forEach((el, i) => (el.style.order = moved ? String(i) : ""));
    });
    window.dispatchEvent(new Event("resize")); // pinned image stacks re-measure
  }, [orderOf]);

  const changed = () => {
    apply();
    setDirty(true);
    setStatus("");
    setVersion((v) => v + 1);
  };

  const update = (patch: BlockSettings) => {
    if (!selected) return;
    const section = (draft.current[selected.dataset.section!] ??= {});
    const blocks = (section.blocks ??= {});
    blocks[selected.dataset.lay!] = { ...blocks[selected.dataset.lay!], ...patch };
    changed();
  };

  const move = (step: number) => {
    if (!selected) return;
    const list = orderOf(selected.parentElement!);
    const from = list.indexOf(selected);
    const to = from + step;
    if (to < 0 || to >= list.length) return;
    [list[from], list[to]] = [list[to], list[from]];
    (draft.current[selected.dataset.section!] ??= {}).order = list.map((el) => el.dataset.lay!);
    changed();
    requestAnimationFrame(() => selected.scrollIntoView({ block: "center" }));
  };

  const reset = () => {
    if (!selected) return;
    delete draft.current[selected.dataset.section!]?.blocks?.[selected.dataset.lay!];
    changed();
  };

  const save = async () => {
    setStatus("Saving…");
    const res = await fetch("/api/layout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ page, layout: draft.current }),
    });
    if (!res.ok) return setStatus("Could not save");
    setDirty(false);
    setStatus("Saved");
    setTimeout(() => window.location.reload(), 700);
  };

  useEffect(() => {
    document.documentElement.toggleAttribute("data-lay-editing", on);
    if (!on) return;
    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest(".lay-panel")) return;
      const block = target.closest<HTMLElement>(".lay");
      if (!block) return;
      e.preventDefault();
      e.stopPropagation();
      setSelected(block);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [on]);

  useEffect(() => {
    selected?.setAttribute("data-lay-selected", "");
    return () => selected?.removeAttribute("data-lay-selected");
  }, [selected]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const toggle = () => {
    sessionStorage.setItem(KEEP_OPEN, on ? "0" : "1");
    setSelected(null);
    setOn(!on);
  };

  if (!on) {
    return (
      <div className="lay-panel lay-panel--closed">
        <button type="button" onClick={toggle}>Edit layout</button>
      </div>
    );
  }

  const s = selected ? draft.current[selected.dataset.section!]?.blocks?.[selected.dataset.lay!] : undefined;
  const before = s?.before ?? Number(selected?.dataset.beforeDefault ?? 0);

  return (
    <div className="lay-panel">
      <div className="lay-panel__row">
        <strong>Layout</strong>
        <button type="button" onClick={toggle}>Close</button>
      </div>
      {!selected ? (
        <p>Click anything on the page to adjust it.</p>
      ) : (
        <>
          <p className="lay-panel__name">{selected.dataset.label}</p>
          <label>
            Width <span>{s?.width ? `${s.width}%` : "as designed"}</span>
            <input type="range" min={20} max={100} value={s?.width ?? 100} onChange={(e) => update({ width: Number(e.target.value) })} />
          </label>
          <button type="button" onClick={() => update({ width: undefined })}>Width as designed</button>
          <label>
            Space above <span>{before} lines</span>
            <input type="range" min={0} max={30} value={before} onChange={(e) => update({ before: Number(e.target.value) })} />
          </label>
          <div className="lay-panel__row">
            <button type="button" onClick={() => move(-1)}>Move up</button>
            <button type="button" onClick={() => move(1)}>Move down</button>
          </div>
          <button type="button" onClick={reset}>Reset this block</button>
        </>
      )}
      <button type="button" className="lay-panel__save" onClick={save} disabled={!dirty}>Save</button>
      <p>{status || (dirty ? "Unsaved changes" : "")}</p>
    </div>
  );
}
