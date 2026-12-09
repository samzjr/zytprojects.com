import { writeFile } from "node:fs/promises";
import path from "node:path";
import type { PageLayout } from "@/lib/layoutTypes";

/** Saves the layout editor's changes to src/data/layout/<page>.json. Only works under `npm run dev`. */
const PAGES = ["somna"];

function clean(input: PageLayout): PageLayout {
  const out: PageLayout = {};
  const num = (v: unknown, min: number, max: number) =>
    typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(min, Math.round(v))) : undefined;
  for (const [section, value] of Object.entries(input ?? {})) {
    const order = Array.isArray(value.order) ? value.order.filter((v) => typeof v === "string") : undefined;
    const blocks: Record<string, { before?: number; width?: number }> = {};
    for (const [id, b] of Object.entries(value.blocks ?? {})) {
      const before = num(b.before, 0, 60);
      const width = num(b.width, 20, 100);
      if (before !== undefined || width !== undefined) blocks[id] = { before, width };
    }
    out[section] = { order, blocks };
  }
  return out;
}

export async function POST(request: Request) {
  if (process.env.NODE_ENV !== "development") return new Response(null, { status: 404 });
  const origin = request.headers.get("origin");
  if (origin && new URL(origin).host !== request.headers.get("host")) return new Response(null, { status: 403 });
  const { page, layout } = (await request.json()) as { page: string; layout: PageLayout };
  if (!PAGES.includes(page)) return new Response(null, { status: 400 });
  await writeFile(path.join(process.cwd(), "src/data/layout", `${page}.json`), JSON.stringify(clean(layout), null, 2) + "\n");
  return Response.json({ ok: true });
}
