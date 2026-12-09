import { isValidElement, type ReactNode } from "react";

/** Characters of text in some JSX, so a caption can be made wide enough to stay on two lines. */
export function textLength(node: ReactNode): number {
  if (typeof node === "string" || typeof node === "number") return String(node).length;
  if (Array.isArray(node)) return node.reduce<number>((sum, child) => sum + textLength(child), 0);
  return isValidElement<{ children?: ReactNode }>(node) ? textLength(node.props.children) : 0;
}
