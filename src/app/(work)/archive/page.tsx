import type { Metadata } from "next";
import WorkHeader from "@/components/WorkHeader";
import ArchiveGlobe from "@/components/ArchiveGlobe";
import { ARCHIVE_ITEMS } from "@/data/portfolioData";
import { archiveFromFolders } from "@/lib/archiveFromFolders";

export const metadata: Metadata = {
  title: "Archive",
  description: "Explorations, sketches, and hands-on making from Sam Zhan.",
};

// A 3D globe of every project; drag, scroll, click. Styles: src/styles/archive-globe.css. (The old folder-on-a-desk version is still in components/ArchiveDesk.tsx.)
export default function ArchivePage() {
  return (
    <div className="min-h-screen bg-white">
      <div className="home-header-wrap">
        <WorkHeader />
      </div>
      <ArchiveGlobe items={archiveFromFolders(ARCHIVE_ITEMS)} />
    </div>
  );
}
