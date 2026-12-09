import { Children, Fragment, isValidElement, type ReactElement, type ReactNode } from "react";
import { Lines } from "@/components/cargo/Cargo";
import Screen from "@/components/Screen";
import type { PageLayout } from "@/lib/layoutTypes";

/**
 * Splits a section's content into blocks at its top-level <Lines> and <Screen>s, then applies the saved
 * layout (src/data/layout/<page>.json): space above, width and order of each block.
 * With an empty layout the page looks the same as the plain content.
 * Block ids come from the first image name or text inside the block.
 */
type Block = { id: string; label: string; before: number; index: number; items: ReactNode[] };
type Props = Record<string, unknown>;

function describe(node: unknown): string {
  if (typeof node === "string") return node.trim();
  if (Array.isArray(node)) {
    for (const n of node) {
      const d = describe(n);
      if (d) return d;
    }
    return "";
  }
  if (!isValidElement(node)) return "";
  const p = (node as ReactElement<Props>).props;
  if (typeof p.src === "string") return p.src.split("/").pop()!.replace(/\.\w+$/, "");
  if (typeof p.title === "string") return p.title;
  const variants = p.variants as { node: ReactNode }[] | undefined;
  return describe(p.title) || describe(p.children) || describe(variants?.[0]?.node);
}

function flatten(node: ReactNode): ReactNode[] {
  return Children.toArray(node).flatMap((child) =>
    isValidElement(child) && child.type === Fragment ? flatten((child as ReactElement<{ children?: ReactNode }>).props.children) : [child],
  );
}

export function arrange(section: string, content: ReactNode, layout: PageLayout) {
  const blocks: Block[] = [];
  const used = new Map<string, number>();
  let pending = 0;
  let current: ReactNode[] = [];

  const close = () => {
    if (!current.length) return;
    const label = describe(current).slice(0, 48) || "block";
    const slug = label.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "block";
    const seen = (used.get(slug) ?? 0) + 1;
    used.set(slug, seen);
    blocks.push({ id: seen > 1 ? `${slug}-${seen}` : slug, label, before: pending, index: blocks.length, items: current });
    current = [];
    pending = 0;
  };

  for (const child of flatten(content)) {
    if (isValidElement(child) && child.type === Lines) {
      close();
      pending += (child as ReactElement<{ n: number }>).props.n;
    } else if (isValidElement(child) && child.type === Screen) {
      close();
      current = [child];
      close();
    } else if (typeof child !== "string" || child.trim()) {
      current.push(child);
    }
  }
  close();

  const saved = layout[section];
  const rank = (b: Block) => {
    const i = saved?.order?.indexOf(b.id) ?? -1;
    return i < 0 ? b.index : i;
  };
  const ordered = [...blocks].sort((a, b) => rank(a) - rank(b));

  return (
    <>
      {ordered.map((b) => {
        const s = saved?.blocks?.[b.id];
        const before = s?.before ?? b.before;
        return (
          <div className="lay" key={b.id} data-lay={b.id} data-section={section} data-label={b.label} data-index={b.index} data-before={before} data-before-default={b.before}>
            <div className="lay__space">
              <Lines n={before} />
            </div>
            <div className={`lay__body${s?.width ? " lay--w" : ""}`} style={s?.width ? { width: `${s.width}%`, marginInline: "auto" } : undefined}>
              {b.items}
            </div>
          </div>
        );
      })}
      <div className="lay__end">
        <Lines n={pending} />
      </div>
    </>
  );
}
