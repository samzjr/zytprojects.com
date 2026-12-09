// Copy comes from https://zytprojects.com/shift (Cargo). Don't paraphrase it (see AGENTS.md).
// Layout follows the Somna page; the shared pieces are in components/ProjectBlocks.tsx.
import type { Metadata } from "next";
import ColorIn from "@/components/ColorIn";
import FadeIn from "@/components/FadeIn";
import ProjectHero from "@/components/ProjectHero";
import Screen from "@/components/Screen";
import { Bleed, Caption, CardCaption, Fit, ProjectInfo, ProjectPage } from "@/components/ProjectBlocks";
import { Gallery, Justify, Lines, Media } from "@/components/cargo/Cargo";
import Slideshow from "@/components/cargo/Slideshow";

export const metadata: Metadata = {
  title: "Shift",
  description: "Shift uses wearable data to detect rising stress and responds with quiet, ambient cues and gentle movement.",
};

const IMG = "/media/images/";
const VID = "/media/video/";

const overview = (
  <>
    <ProjectHero title="Shift" overlay darkTitle>
      {/* original render with 86px of its own background added on the right, so the LED sits in the middle */}
      <Media src={`${IMG}Shift_hero_centered.png`} w={2086} h={1241} widthPercent={100} alt="Shift" />
    </ProjectHero>
    <Screen>
      <ProjectInfo
        facts={[
          ["Credits:", "Professor - Hannah Chung & Cutter Hutton"],
          ["Capabilities:", <>3D Visualisation<br />Prototyping<br />CMF Analysis<br />User Testing</>],
          ["Date:", "Dec 9th 2025"],
        ]}
      >
        <p>
          Shift uses wearable data to detect rising stress and responds with quiet, ambient cues and gentle movement
          that nudge users toward quick recovery before stress escalates.
        </p>
      </ProjectInfo>
    </Screen>
  </>
);

const context = (
  <>
    <Screen>
      <Caption title="The tools meant to help us manage stress are delivered through the same screens causing it" />
      <Lines n={2} />
      <Fit src={`${IMG}doomscrolling_asset.png`} w={1653} h={939} />
    </Screen>
    <Screen>
      <Caption title="Tracking stress isn't the same as relieving it">
        Users have to repeatedly check their phones for stress data, which can be distracting and often lacks meaningful
        context.
      </Caption>
      <Lines n={2} />
      <div className="fit-media fit-media--tall quad-grid" style={{ ["--ratio" as string]: 1.225 }}>
        <Media src={`${IMG}Shift_existing_rings.jpg`} w={986} h={657} alt="Oura rings" widthPercent={100} />
        <Media src={`${IMG}Shift_existing_oura.jpg`} w={794} h={658} alt="Checking readiness in the Oura app" widthPercent={100} />
        <Media src={`${IMG}Shift_existing_watch.jpg`} w={987} h={793} alt="Apple Watch" widthPercent={100} />
        <Media src={`${IMG}Shift_existing_whoop.jpg`} w={794} h={794} alt="Whoop band" widthPercent={100} />
      </div>
    </Screen>
    <Screen>
      <FadeIn>
        <h2 className="question">
          How might we shift stress awareness out of the screen and into the environment, so recovery{" "}
          <ColorIn className="mark-in">doesn&apos;t require attention</ColorIn> to begin?
        </h2>
      </FadeIn>
    </Screen>
    <Screen className="view-center">
      <Caption title="Design Criteria" />
      <Lines n={2} />
      <div className="problem-cards">
        <Justify gutter={0.5}>
          <Media
            src={`${IMG}ambient_2.jpg`}
            w={736}
            h={1104}
            caption={
              <CardCaption title="Subtle Signals">
                User should receive information from the product through peripheral vision and senses.
              </CardCaption>
            }
          />
          <Media
            src={`${IMG}ambient_image.jpg`}
            w={1024}
            h={1024}
            caption={
              <CardCaption title="Ambient">
                The product should appear approachable, conveying softness, roundness and calmness.
              </CardCaption>
            }
          />
          <Media
            src={`${IMG}image-32.png`}
            w={879}
            h={1099}
            caption={
              <CardCaption title="Playful Interactions">
                The product should reward mindfulness and calmness through a playful manner.
              </CardCaption>
            }
          />
        </Justify>
      </div>
    </Screen>
  </>
);

const processWork = (
  <>
    <Screen>
      <div className="inset-media">
        <Media src={`${IMG}Sketches_all.png`} w={9765} h={6480} widthPercent={100} alt="Sketches" />
      </div>
    </Screen>
    <Screen className="view-center">
      <Caption title="Focused  Concepts" />
      <Lines n={2} />
      <div className="problem-cards">
        <Gallery gutter={0.5}>
          <Media
            src={`${VID}Comp.mp4`}
            w={1080}
            h={1080}
            video
            caption={
              <CardCaption title="Light and Color">
                A desktop device that attracts the user’s attention through light and color sensitivity.
              </CardCaption>
            }
          />
          <Media
            src={`${IMG}merged-2.gif`}
            w={480}
            h={480}
            caption={
              <CardCaption title="Transparency and Opacity">
                A dedicated device that can reflect the user’s state of mind through opacity and transparency.
              </CardCaption>
            }
          />
          <Media
            src={`${VID}Movement.mp4`}
            w={1080}
            h={1080}
            video
            caption={
              <CardCaption title="Movement">
                A dedicated desktop device that attracts the user’s attention through subtle movement and change of
                device’s silhouette.
              </CardCaption>
            }
          />
        </Gallery>
      </div>
    </Screen>
    <Screen>
      <div className="inset-media">
        <Media src={`${IMG}DSC_7573-2.jpg`} w={5568} h={3712} widthPercent={100} />
      </div>
    </Screen>
    <Screen className="view-center">
      <div className="problem-cards">
        <Justify gutter={0.5}>
          <Media src={`${VID}hdw_ptp_v2_720p.mov`} w={720} h={1280} video autoplay={false} loop={false} />
          <Media src={`${VID}hdw_ptp_v3.mov`} w={1080} h={1920} video />
          <Media src={`${VID}IMG_9358_720.mov`} w={720} h={1280} video />
          <Media src={`${VID}IMG_9357_720.mov`} w={720} h={1280} video />
          <Media src={`${VID}IMG_9356_720.mov`} w={720} h={1280} video />
        </Justify>
      </div>
    </Screen>
    <Screen>
      <Caption title="Refinement">
        The form and propotions were driven by how noticeability when put on the desk and the relationship of the
        curvature between the main body and the base
      </Caption>
      <Lines n={2} />
      <Fit src={`${IMG}Refinement_Prototype-3.jpg`} w={3840} h={2160} />
    </Screen>
    <Screen>
      <div className="fit-media fit-media--tall" style={{ ["--ratio" as string]: 1080 / 1920 }}>
        <Slideshow
          slides={[1, 2, 3, 4].map((n) => ({ src: `${IMG}shift_refinement_${n}.png`, w: 1080, h: 1920 }))}
        />
      </div>
    </Screen>
    <Screen>
      <Caption title="Color explorations">
        Exploring colors and textures that reminisce different colors and scenaries of coastlines
      </Caption>
      <Lines n={2} />
      <Justify gutter={0.5}>
        <Media src={`${IMG}cmf_2.png`} w={1939} h={1608} />
        <Media src={`${IMG}cmf.png`} w={3777} h={1609} />
      </Justify>
    </Screen>
    <Screen>
      <Caption title="Working prototype">
        Testing how much movement is enough to be present without being disruptive.
      </Caption>
      <Lines n={2} />
      <Fit src={`${VID}IMG_9350_720.mov`} w={1280} h={720} video />
    </Screen>
  </>
);

const finalDesign = (
  <>
    {/* Every image here is shown 16:9, like Somna, so each heading + image sits on one screen with the same
        space around it. Where the file is taller, project.css says which part to keep. */}
    <Screen>
      <Bleed src={`${IMG}yellow_inscene.png`} w={3840} h={2160} alt="Shift in scene" />
    </Screen>
    <Screen>
      <Caption title="A workflow indicator">Gentle movement that nudges the user to take a break and recover</Caption>
      <Lines n={2} />
      <Fit src={`${IMG}Yellow_hero_bottom_wb.png`} w={3840} h={2160} />
    </Screen>
    <Screen>
      <Caption title="Meaningful Recovery">
        Unlike a notification, Shift <b>can&apos;t be</b> dismissed. It stays “shifted” until your wearable confirms
        real recovery.
      </Caption>
      <Lines n={2} />
      <Fit src={`${IMG}Yellow_detail_panout_wb.png`} w={3840} h={2160} />
    </Screen>
    <Screen>
      <Caption title="Seen at the edge, not on a screen">
        Align means you are steady, offsets mean it’s time to recover.
      </Caption>
      <Lines n={2} />
      <Fit src={`${VID}reset_animation_yellow.png.mp4`} w={3840} h={2160} video />
    </Screen>
    <Screen>
      <Caption title="Wireless charging dock">
        The base charges wirelessly, giving Shift a permanent place in your workspace so you can pick it up and put it
        down without a cord in the way.
      </Caption>
      <Lines n={2} />
      <Fit src={`${IMG}Yellow_charging_wb.png`} w={3840} h={2160} />
    </Screen>
    <Screen>
      <Caption title="Satisfying reset">
        When you feel ready to return to work, pick up the device and push the middle section into place to reset it.
      </Caption>
      <Lines n={2} />
      <Fit src={`${IMG}Yellow_twohands.png`} w={3840} h={2160} />
    </Screen>
    <Screen>
      <Fit src={`${IMG}closeup_exploded_view.png`} w={3840} h={2160} />
    </Screen>
    <Screen>
      <Fit src={`${IMG}Exploded-view-with-annotation.png`} w={3840} h={2160} />
    </Screen>
    <Screen>
      <Caption title="Personalise the device to your workflow">
        User is able to adjust the responsiveness of the device and set recovery goals through the app interface.
      </Caption>
      <Lines n={2} />
      <Fit src={`${IMG}UI_work_rythm.png`} w={3840} h={2160} />
    </Screen>
    <Screen>
      <Caption title="Connected to your health tracker">
        Using data from your health tracker, Shift detects signs of stress or fatigue and responds with physical cues.
      </Caption>
      <Lines n={2} />
      <Fit src={`${IMG}UI_device_pairing.png`} w={3840} h={2160} />
    </Screen>
    <Screen>
      <Bleed end src={`${IMG}cmf-2.png`} w={3840} h={2160} alt="Shift in four colours" />
    </Screen>
  </>
);

export default function Page() {
  return (
    <ProjectPage
      name="Shift"
      sections={[
        { id: "overview", label: "Overview", content: overview },
        { id: "context", label: "Context", content: context },
        { id: "process", label: "Process", content: processWork },
        { id: "final-design", label: "Final design", content: finalDesign },
      ]}
    />
  );
}
