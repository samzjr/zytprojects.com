"use client";

import { usePathname } from "next/navigation";
import { ViewTransition, type ReactNode } from "react";

/** Page-transition boundary. Off for /information: about is a window over the page, so nothing may animate or wait. */
export default function PageVT({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return (
    <ViewTransition default={pathname.startsWith("/information") ? "none" : "page"}>
      <div className="page-vt">{children}</div>
    </ViewTransition>
  );
}
