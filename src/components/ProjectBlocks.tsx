import type { ReactNode } from "react";
import FadeIn from "@/components/FadeIn";
import { textLength } from "@/components/textLength";
import WorkHeader from "@/components/WorkHeader";
import ProjectSections, { type Section } from "@/components/ProjectSections";
import { Media } from "@/components/cargo/Cargo";

/** The pieces of the Somna layout, shared by the other project pages. Styles: project.css. */

export function ProjectPage({ name, sections }: { name: string; sections: Section[] }) {
  return (
    <div className="cg-page type-3">
      <div className="home-header-wrap">
        <WorkHeader />
      </div>
      <main className="cg-body" style={{ textAlign: "center" }}>
        <ProjectSections name={name} sections={sections} />
      </main>
    </div>
  );
}

/** Synopsis on the left, facts list on the right (under the hero). */
export function ProjectInfo({ children, facts }: { children: ReactNode; facts: [string, ReactNode][] }) {
  return (
    <FadeIn className="project-info project-info--stack">
      <div className="project-info__main">{children}</div>
      <dl className="project-info__facts">
        {facts.map(([term, value]) => (
          <div key={term}>
            <dt>{term}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </FadeIn>
  );
}

/** Heading and description centred above their image. */
export function Caption({ title, children }: { title?: ReactNode; children?: ReactNode }) {
  return (
    <div className="feature-caption">
      {title && (
        <h2>
          <b>{title}</b>
        </h2>
      )}
      {children && (
        <div className="feature-caption__text desc" style={{ ["--chars" as string]: textLength(children) }}>
          {children}
        </div>
      )}
    </div>
  );
}

type FitProps = { src: string; w: number; h: number; alt?: string; video?: boolean; loop?: boolean };

/** One card of a feature grid: heading and text at the top, its image or video below. */
export function Tile({ className, title, text, children }: { className: string; title: string; text: string; children: ReactNode }) {
  return (
    <div className={`bento__tile ${className}`}>
      <Caption title={title}>{text}</Caption>
      <div className="bento__media">{children}</div>
    </div>
  );
}

/** Image or video as wide as the page, but never taller than the window allows. */
export function Fit({ w, h, ...media }: FitProps) {
  return (
    <div className={`fit-media${w / h < 1.2 ? " fit-media--tall" : ""}`} style={{ ["--ratio" as string]: w / h }}>
      <Media {...media} w={w} h={h} widthPercent={100} />
    </div>
  );
}

/** Edge to edge, one whole screen. `end`: the page's last image, flush with the bottom. */
export function Bleed({ end, ...media }: FitProps & { end?: boolean }) {
  return (
    <div className={`scene-bleed${end ? " scene-bleed--end" : ""}`}>
      <Media {...media} widthPercent={100} />
    </div>
  );
}

/** Title + text under an image in a row of cards. */
export function CardCaption({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="gallery-criteria-caption" style={{ textAlign: "left" }}>
      <b>{title}</b>
      <span className="bodytext">{children}</span>
    </div>
  );
}
