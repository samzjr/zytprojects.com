import { INFO_DATA } from "@/data/portfolioData";

// Plain text links; LinkedIn appears once its URL is filled in (INFO_DATA.linkedin)
const LINKS = [
  { label: "Resume", href: INFO_DATA.resumeUrl },
  { label: "Email", href: `mailto:${INFO_DATA.email}` },
  { label: "Instagram", href: INFO_DATA.instagram },
  { label: "LinkedIn", href: INFO_DATA.linkedin },
].filter((l) => l.href);

export default function Footer() {
  return (
    <footer className="w-full px-6 md:px-10 py-10 md:py-12 mt-auto flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-neutral-100">
      {LINKS.map((l) => (
        <a
          key={l.label}
          href={l.href}
          {...(l.href.startsWith("/") || l.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          className="text-black hover:opacity-60 transition-opacity"
        >
          {l.label}
        </a>
      ))}
    </footer>
  );
}
