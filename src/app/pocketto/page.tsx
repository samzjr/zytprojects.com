// Copy comes from https://zytprojects.com/pocketto (Cargo). Don't paraphrase it (see AGENTS.md).
// Layout follows the Somna page; the shared pieces are in components/ProjectBlocks.tsx.
import type { Metadata } from "next";
import MediaStack from "@/components/MediaStack";
import PainPoints from "@/components/PainPoints";
import ProjectHero from "@/components/ProjectHero";
import Screen from "@/components/Screen";
import TextOnImage from "@/components/TextOnImage";
import { Bleed, Caption, CardCaption, Fit, ProjectInfo, ProjectPage, Tile } from "@/components/ProjectBlocks";
import { Grid, Justify, Lines, Media } from "@/components/cargo/Cargo";

export const metadata: Metadata = {
  title: "Pocketto",
  description: "Pocketto simplifies crypto for beginners with a clear interface and playful tactile interaction.",
};

const IMG = "/media/images/";
const VID = "/media/video/";

/** Mood board columns: [file, width, height] */
const MOOD: [string, number, number][][] = [
  [["lanyard", 573, 949], ["cowon", 573, 500]],
  [["stick", 842, 716], ["pebble", 842, 728]],
  [["remote", 573, 547], ["phone", 573, 887]],
];

const overview = (
  <>
    <ProjectHero title="Pocketto Crypto Coldwallet" overlay darkTitle lowTitle>
      {/* crypto_panning_01.m4v with the picture moved up 130px, to leave room for the name */}
      <Media src={`${VID}Pocketto_hero_raised.mp4`} w={3860} h={2160} video loop={false} widthPercent={100} />
    </ProjectHero>
    <Screen>
      <ProjectInfo
        facts={[
          ["Capabilities:", <>Spatial Design<br />3D Visualisation<br />Prototyping<br />User Testing</>],
          ["Date:", "March 19th 2025"],
        ]}
      >
        <p>
          Pocketto simplifies the often confusing and unintuitive world of crypto for beginners by offering a clear and
          easy to read interface, paired with a playful experience when managing digital assets.
        </p>
      </ProjectInfo>
    </Screen>
  </>
);

const context = (
  // .even-width: every picture in Context is the same width
  <div className="even-width">
    <Screen>
      <Caption title="Design Opportunity">
        Crypto is becoming more mainstream than ever, but transaction and storage is complicated
      </Caption>
      <Lines n={2} />
      <PainPoints device={`${IMG}Pocketto_problem_ledger.jpg`} />
    </Screen>
    <Screen>
      <Caption title="Pain points">Tiny screens, small navigation buttons, outdated UI.</Caption>
      <Lines n={2} />
      {/* as wide as the 16:9 images around it */}
      <div className="fit-media pain-grid" style={{ ["--ratio" as string]: 16 / 9 }}>
        <Media src={`${IMG}Pocketto_pain_safepal.jpg`} w={1697} h={1235} />
        <div className="pain-grid__stack">
          <Media src={`${IMG}Pocketto_pain_ledger.jpg`} w={808} h={455} />
          <Media src={`${IMG}Pocketto_pain_trezor.jpg`} w={808} h={736} />
        </div>
      </div>
    </Screen>
    <Screen>
      <TextOnImage
        ratio={2000 / 1126}
        highlight={["intuitive and confident", "begining crypto investors"]}
        lines={[
          "How might we create a more intuitive and confident experience for",
          "begining crypto investors that care about defi security?",
        ]}
      >
        <Media src={`${IMG}Pocketto_hmw_photo.jpg`} w={2000} h={1126} widthPercent={100} />
      </TextOnImage>
    </Screen>
    <Screen className="view-center">
      <Caption title="Design Criteria" />
      <Lines n={2} />
      <div className="problem-cards">
        <Justify gutter={0.5}>
          <Media
            src={`${IMG}Modern_dc.png`}
            w={600}
            h={800}
            caption={
              <CardCaption title="Modern">
                A clean form language that reflects the evolving future of digital finance.
              </CardCaption>
            }
          />
          <Media
            src={`${IMG}ergonomic_dc.png`}
            w={533}
            h={800}
            caption={
              <CardCaption title="Ergonomic">
                Thoughtfully contoured to fit naturally in the hand, ensuring intuitive and confident interaction.
              </CardCaption>
            }
          />
          <Media
            src={`${IMG}Tactile_dc.png`}
            w={578}
            h={800}
            caption={
              <CardCaption title="Tactile">
                Analog feedback and intentional physical interaction transforms digital security into a tangible, fun
                experience.
              </CardCaption>
            }
          />
        </Justify>
      </div>
    </Screen>
    <Screen>
      <Caption>Geometry and button layout that is ergonomic to navigate with minimal efforts.</Caption>
      <Lines n={2} />
      {/* three columns of two; each column's width is set so all three end level */}
      <div className="fit-media mood-grid">
        {MOOD.map((column, i) => (
          <div key={i} style={{ flex: `${1 / column.reduce((sum, [, w, h]) => sum + h / w, 0)} 1 0` }}>
            {column.map(([name, w, h]) => (
              <Media key={name} src={`${IMG}Pocketto_mood_${name}.jpg`} w={w} h={h} />
            ))}
          </div>
        ))}
      </div>
    </Screen>
  </div>
);

const processWork = (
  <>
    <Screen>
      <div className="inset-media">
        <Media src={`${IMG}Pocketto_sketches.png`} w={3840} h={1387} widthPercent={100} alt="Sketches" />
      </div>
    </Screen>
    <Screen>
      <Fit src={`${IMG}DSC07836.jpg`} w={7746} h={5304} />
    </Screen>
    <Screen>
      <div className="inset-media">
        <Grid columns={2}>
          <Media src={`${IMG}DSC07892-2.jpg`} w={7952} h={5304} />
          <Media src={`${IMG}DSC07889.jpg`} w={7952} h={5304} />
          <Media src={`${IMG}DSC07886.jpg`} w={7952} h={5304} />
          <Media src={`${IMG}DSC07894-3.jpg`} w={7952} h={5304} />
        </Grid>
      </div>
    </Screen>
  </>
);

// Laid out like an Apple product page: big feature screens, one pinned sequence for signing,
// then the smaller features together as tiles.
const finalDesign = (
  <div className="showcase">
    <Screen>
      <Bleed src={`${IMG}Pocketto_solo_dynamic_screen-2.jpg`} w={3860} h={2160} alt="Pocketto" />
    </Screen>
    <Screen>
      <Caption title="E-ink Display">Longer battery life with minimal distractions</Caption>
      <Lines n={2} />
      <Fit src={`${VID}hero_reveal0001-0080.mp4`} w={3860} h={2160} video loop={false} />
    </Screen>
    <Screen>
      <Caption title="Navigation Wheel">More intuitive, fun and simple.</Caption>
      <Lines n={2} />
      <Fit src={`${VID}Pocketto_nav_button.mp4`} w={3860} h={2160} video loop={false} />
    </Screen>
    {/* the heading stays while scrolling swaps the fingerprint video for "Hold to sign" */}
    <MediaStack
      ratio={3860 / 2160}
      header={
        <>
          <Caption title="Security at your fingertips">
            Faster and easier, no worrying about forgetting your password.
          </Caption>
          <Lines n={1} />
        </>
      }
    >
      <video className="stack-video" src={`${VID}Pocketto_fingerprint_animation.mp4`} muted playsInline preload="metadata" />
      <video className="stack-video" src={`${VID}Hold_to_sign.mp4`} muted playsInline preload="metadata" />
    </MediaStack>
    <Screen>
      <div className="bento">
        <Tile
          className="bento__air"
          title="Air-gapped"
          text="Completely disconnected from the internet and only uses QR codes to facilitate transactions."
        >
          <Media src={`${IMG}Back-camera.png`} w={3860} h={2160} widthPercent={100} />
        </Tile>
        <Tile
          className="bento__nft"
          title="Customise your wallet with your NFTs"
          text="Show off your favourite NFTs and photos on a 2.5 inch display"
        >
          <Media src={`${VID}pocketto_nft_reveal.mp4`} w={3860} h={2160} video widthPercent={100} />
        </Tile>
        <Tile
          className="bento__phone"
          title="Multi-device connectivity"
          text="Connect Pocketto to your iOS and smartphone for a seamless experience anywhere."
        >
          <Media src={`${IMG}Pocketto_phone_device_hd.jpg`} w={2000} h={1119} widthPercent={100} />
        </Tile>
      </div>
    </Screen>
    <Screen>
      <Bleed end src={`${IMG}Pocketto_hand_hero_noise.png`} w={3840} h={2400} alt="Pocketto in hand" />
    </Screen>
  </div>
);

export default function Page() {
  return (
    <ProjectPage
      name="Pocketto"
      sections={[
        { id: "overview", label: "Overview", content: overview },
        { id: "context", label: "Context", content: context },
        { id: "process", label: "Process", content: processWork },
        { id: "final-design", label: "Final design", content: finalDesign },
      ]}
    />
  );
}
