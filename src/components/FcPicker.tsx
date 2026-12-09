"use client";

import { useEffect, useState, type ReactNode } from "react";

/** TEMPORARY: shows one of several layout variants, chosen with ?fc=a|b|c|d (or the pill at the bottom). Delete once the owner picks. */
export default function FcPicker({ variants }: { variants: { key: string; node: ReactNode }[] }) {
  const [key, setKey] = useState(variants[0].key);
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("fc");
    if (q && variants.some((v) => v.key === q)) setKey(q);
  }, [variants]);
  const pick = (k: string) => {
    setKey(k);
    const u = new URL(window.location.href);
    u.searchParams.set("fc", k);
    window.history.replaceState(null, "", u);
  };
  const cur = variants.find((v) => v.key === key) ?? variants[0];
  return (
    <>
      {cur.node}
      {/* the switcher is only for choosing locally: the published site never shows it */}
      {process.env.NODE_ENV === "development" && (
        <div className="fc-picker">
          {variants.map((v) => (
            <button key={v.key} type="button" className={v.key === key ? "is-on" : ""} onClick={() => pick(v.key)}>
              {v.key.toUpperCase()}
            </button>
          ))}
        </div>
      )}
    </>
  );
}
