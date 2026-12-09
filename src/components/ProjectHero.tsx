import type { ReactNode } from "react";

/**
 * Project name centered above the hero image; synopsis/capabilities stay below.
 * overlay: the image fills the whole first screen and the name sits on it, bottom centre, in white,
 * fading in shortly after the page opens (project.css).
 * darkTitle: black name instead, for light renders.
 * lowTitle: name a little lower, when the render reaches far down.
 */
export default function ProjectHero({
  title,
  children,
  overlay = false,
  darkTitle = false,
  lowTitle = false,
}: {
  title: string;
  children: ReactNode;
  overlay?: boolean;
  darkTitle?: boolean;
  lowTitle?: boolean;
}) {
  const heading = <h1 className="project-hero__title">{title}</h1>;
  return (
    <div className={`project-hero${overlay ? " project-hero--overlay" : ""}${darkTitle ? " project-hero--dark" : ""}${lowTitle ? " project-hero--low" : ""}`}>
      {!overlay && heading}
      <div className="project-hero__media">{children}</div>
      {overlay && heading}
    </div>
  );
}
