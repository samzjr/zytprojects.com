import fs from "node:fs";
import path from "node:path";

/**
 * Builds the archive items from folders in public/media/archive/ (read at build time).
 *   public/media/archive/<Project name>/photo.jpg      the photo is the image with "hero" in its name, else the first image;
 *                                                       put "nocrop" in its name to show it whole instead of cropped to 16:9
 *   public/media/archive/<Project name>/description.txt  optional one-line description
 * The folder name is the title shown on the site. A leading number ("03 Beolight" or "3 - Beolight")
 * sets the order and is not shown. If the folder is missing or empty, `fallback` is used.
 */
type Item = { id: number; title: string; description: string; image: string; fit?: "cover" | "contain" };

const IMAGE = /\.(jpe?g|png|webp|avif|gif)$/i;
const HERO = /hero/i;
const NOCROP = /nocrop|uncropped|contain/i; // a photo with this in its name is shown whole instead of cropped to 16:9
const ORDER_PREFIX = /^\s*\d+\s*[-._)]?\s+/;

export function archiveFromFolders(fallback: Item[]): Item[] {
  const root = path.join(process.cwd(), "public", "media", "archive");
  let dirs: string[] = [];
  try {
    dirs = fs.readdirSync(root, { withFileTypes: true }).filter((d) => d.isDirectory() && !d.name.startsWith(".")).map((d) => d.name);
  } catch {
    return fallback;
  }
  dirs.sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  const items: Item[] = [];
  for (const dir of dirs) {
    const files = fs.readdirSync(path.join(root, dir)).filter((f) => IMAGE.test(f)).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
    if (!files.length) continue;
    let description = "";
    try {
      description = fs.readFileSync(path.join(root, dir, "description.txt"), "utf8").trim();
    } catch {}
    const photo = files.find((f) => HERO.test(f)) || files[0];
    items.push({
      id: items.length + 1,
      title: dir.replace(ORDER_PREFIX, ""),
      description,
      image: `/media/archive/${encodeURIComponent(dir)}/${encodeURIComponent(photo)}`,
      fit: NOCROP.test(photo) ? "contain" : "cover",
    });
  }
  return items.length ? items : fallback;
}
