// Copy comes from https://zytprojects.com/cnc-wallet (Cargo). Don't paraphrase it (see AGENTS.md).
// Layout follows the Somna page; the shared pieces are in components/ProjectBlocks.tsx.
import type { Metadata } from "next";
import ProjectHero from "@/components/ProjectHero";
import Screen from "@/components/Screen";
import { Bleed, Caption, Fit, ProjectInfo, ProjectPage } from "@/components/ProjectBlocks";
import { Gallery, Justify, Lines, Media } from "@/components/cargo/Cargo";

export const metadata: Metadata = {
  title: "CNC Wallet",
  description: "A minimalistic modern cardholder precision-fabricated with CNC machining.",
};

const IMG = "/media/images/";
const VID = "/media/video/";

const overview = (
  <>
    <ProjectHero title="CNC Cardholder" overlay darkTitle>
      <Media src={`${IMG}cncwallet_withcards-Edit.png`} w={3840} h={2160} widthPercent={100} alt="CNC Cardholder" />
    </ProjectHero>
    <Screen>
      <ProjectInfo
        facts={[
          [
            "Credits:",
            <>
              <b>Will Reeves</b> - Spring steel tempering
              <br />
              <b>Ming Bi</b> - Photography
            </>,
          ],
          ["Capabilities:", <>CNC Machining<br />Prototyping<br />Moodboard</>],
          ["Date:", "Dec 5th 2025"],
        ]}
      >
        <p>A low profile minimalistic modern cardholder that holds 3-4 cards fabricated with CNC Machining</p>
      </ProjectInfo>
    </Screen>
  </>
);

const processWork = (
  <>
    <Screen>
      <Caption title="Machining">Around 20 hours of machining including stock prep and cnc operation</Caption>
      <Lines n={2} />
      <Fit src={`${VID}IMG_8365.mp4`} w={1080} h={1080} video />
    </Screen>
    <Screen>
      <Caption title="Efficient machining">
        Operations are optimised to minimise tool change and maximise tool effiency
      </Caption>
      <Lines n={2} />
      <div className="inset-media">
        <Gallery gutter={0.5} columns={2}>
          <Media src={`${VID}Bottom_operation.mov`} w={1920} h={1920} video />
          <Media src={`${VID}Screen-Recording-2026-08-16-at-10.56.24pm.mov`} w={2200} h={2202} video />
        </Gallery>
      </div>
    </Screen>
    <Screen>
      <Caption title="Spring leaf mechanism refinement" />
      <Lines n={2} />
      <Fit src={`${IMG}DSC08282-2.jpg`} w={5431} h={4073} />
    </Screen>
  </>
);

const finalDesign = (
  <>
    <Screen>
      <Fit src={`${IMG}Exploded_view_cncwallet.png`} w={3840} h={2160} alt="Exploded view" />
    </Screen>
    <Screen>
      <Caption title="Minimal Slim Cardholder">
        A low profile wallet ( 103.8 x 60.6 x 6.71 mm ) holds 3-4 cards
      </Caption>
      <Lines n={2} />
      <Fit src={`${IMG}PNG-4K-2-2.jpg`} w={5504} h={2011} />
    </Screen>
    <Screen>
      <Caption title="Components">2 spring leafs, 2 aluminum body and 4 stainless steel machine screws</Caption>
      <Lines n={2} />
      <div className="inset-media">
        <Justify gutter={0.5}>
          <Media src={`${IMG}DSC08291-2.jpg`} w={7072} h={5304} />
          <Media src={`${VID}IMG_2192.mp4`} w={1060} h={1060} video />
        </Justify>
      </div>
    </Screen>
    <Screen>
      <Justify gutter={0.5}>
        <Media src={`${IMG}DSC08122-2.jpg`} w={7952} h={4473} />
        <Media src={`${IMG}DSC08169.jpg`} w={7952} h={5304} />
      </Justify>
    </Screen>
    <Screen>
      <Bleed end src={`${IMG}DSC08082_hd.jpg`} w={7952} h={4473} alt="CNC Cardholder" />
    </Screen>
  </>
);

// No Context section: there's no context content for this project yet.
export default function Page() {
  return (
    <ProjectPage
      name="CNC Cardholder"
      sections={[
        { id: "overview", label: "Overview", content: overview },
        { id: "process", label: "Process", content: processWork },
        { id: "final-design", label: "Final design", content: finalDesign },
      ]}
    />
  );
}
