import PageVT from "@/components/PageVT";
import NavDirection from "@/components/NavDirection";

/**
 * Wraps every page so route changes animate (React ViewTransition + the browser View Transitions API).
 * The animation itself is CSS: src/styles/transitions.css, chosen by <html data-nav="project|home|about"> (set by NavDirection).
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <>
      <PageVT>{children}</PageVT>
      <NavDirection />
    </>
  );
}
