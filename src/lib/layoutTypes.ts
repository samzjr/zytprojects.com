/** Saved layout of one project page: section id → block order and per-block settings. */
export type BlockSettings = { before?: number; width?: number };
export type SectionLayout = { order?: string[]; blocks?: Record<string, BlockSettings> };
export type PageLayout = Record<string, SectionLayout>;
