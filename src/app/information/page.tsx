import type { Metadata } from "next";
import AboutContent from "@/components/AboutContent";
import AboutOverlay from "@/components/AboutOverlay";

export const metadata: Metadata = {
  title: "Information",
  description:
    "Bio, experience, and contact for industrial designer Sam Zhan, based in San Francisco.",
};

/** Direct visit / reload: the same window, on a blank page. The x takes you to the homepage. */
export default function InformationPage() {
  return (
    <AboutOverlay standalone>
      <AboutContent />
    </AboutOverlay>
  );
}
