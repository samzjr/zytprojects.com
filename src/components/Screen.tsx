import type { ReactNode } from "react";

/**
 * One section of a project page with the screen to itself: at least a window tall and
 * vertically centred, so nothing from the neighbouring sections shows when it's in the middle.
 * Pinned sections don't need it: MediaStack keeps its own distance.
 */
export default function Screen({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={className ? `screen ${className}` : "screen"}>{children}</div>;
}
