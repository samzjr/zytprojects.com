import type { Metadata } from "next";
import type { CSSProperties, ReactNode } from "react";
import WorkHeader from "@/components/WorkHeader";
import ProjectHero from "@/components/ProjectHero";
import FadeIn from "@/components/FadeIn";
import { textLength } from "@/components/textLength";
import MediaStack from "@/components/MediaStack";
import AnnotatedRender from "@/components/AnnotatedRender";
import { SIDE_NOTES, TANK_NOTES, TOP_NOTES } from "./renderNotes";
import Screen from "@/components/Screen";
import ColorIn from "@/components/ColorIn";
import ProjectSections from "@/components/ProjectSections";
import FcPicker from "@/components/FcPicker";
import { arrange } from "@/lib/arrange";
import type { PageLayout } from "@/lib/layoutTypes";
import savedLayout from "@/data/layout/somna.json";
import { Col, Gallery, Lines, Media, Row } from "@/components/cargo/Cargo";

export const metadata: Metadata = {
  title: "Somna",
  description:
    "Somna is a CPAP machine designed as an object for the home, with a separable motor unit for travel.",
};

// Transcribed from https://zytprojects.com/somna (Cargo). Text, order, spacing
// (the <Lines> counts) and media sizes match the original. Don't paraphrase.

const IMG = "/media/images/";
const VID = "/media/video/";
const TEAL = "rgb(34, 98, 126)";
const scale = (s: number) => ({ "--font-scale": s }) as CSSProperties;

/** Gallery caption — same markup/spacing as Shift design criteria (Justify row). */
function GalleryCaption({
  title,
  children,
  trailingLines = 0,
}: {
  title: string;
  children: string;
  /** Extra `<br>` spacing after the block (Cargo uses 0–2). */
  trailingLines?: 0 | 2;
}) {
  return (
    <div className="gallery-criteria-caption" style={{ textAlign: "left" }}>
      <b>{title}</b>
      <span
        className="bodytext"
        style={{ fontSize: "24px", letterSpacing: "0em", lineHeight: "1.2" }}
      >
        <br />
        {children}
      </span>
      {trailingLines > 0 && <Lines n={trailingLines} />}
    </div>
  );
}

/** Left column heading block used by the 3-column text + media rows. */
function SideHeading({ title, rest, children }: { title: ReactNode; rest?: string; children: ReactNode }) {
  return (
    <>
      <div style={{ textAlign: "left" }}>
        <h2>
          <b>{title}</b>
          {rest}
        </h2>
      </div>
      <h2>
        <br />
      </h2>
      <div className="desc" style={{ textAlign: "left" }}>{children}</div>
    </>
  );
}


/** Focused Concepts: render + photo pairs (temporary layout variants). */
const CONCEPTS: [string, string, number][] = [
  ["Somna_concept_1-2.jpg", "IMG_2755_1.jpg", 944],
  ["Somna_concept_1-3.jpg", "IMG_2771_1.jpg", 946],
  ["Somna_concept_1.jpg", "IMG_2756_1.jpg", 945],
];
const FcTitle = () => <h2><b><span style={{ color: TEAL }}>Focused Concepts</span></b></h2>;
const FcDesc = () => <>Exploring different proportions and sizes that has a compact footprint{" "}</>;
const FcHead = () => (
  <div className="fc-head">
    <FcTitle />
    <div className="desc" style={{ textAlign: "left" }}><FcDesc /></div>
  </div>
);
const FcPair = ({ c }: { c: [string, string, number] }) => (
  <div className="fc-pair">
    <Media src={`${IMG}${c[0]}`} w={720} h={720} alt="Concept" widthPercent={100} />
    <Media src={`${IMG}${c[1]}`} w={c[2]} h={c[2]} alt="Concept model" widthPercent={100} />
  </div>
);

/** Heading + description centered below its image. */
function CenteredCaption({ title, children }: { title: ReactNode; children: ReactNode }) {
  return (
    <div className="feature-caption">
      <h2>
        <b>{title}</b>
      </h2>
      <div className="feature-caption__text desc" style={{ ["--chars" as string]: textLength(children) }}>{children}</div>
    </div>
  );
}

/** Centered teal heading + the description line under it. */
function SectionTitle({ title, subtitle, color = TEAL }: { title: string; subtitle: string; color?: string }) {
  return (
    <>
      <h2 style={{ color }}>
        <b>{title}</b>
      </h2>
      <span className="desc">{subtitle}</span>
    </>
  );
}

// saved spacing, widths and order for the blocks (src/data/layout/somna.json)
const layout = savedLayout as PageLayout;

export default function SomnaPage() {
  return (
    <div className="cg-page type-3">
      <div className="home-header-wrap">
        <WorkHeader />
      </div>

      <main className="cg-body" style={{ textAlign: "center" }}>
        <ProjectSections
          name="Somna"
          sections={[
            {
              id: "overview",
              label: "Overview",
              content: arrange(
                "overview",
                <>
              <ProjectHero title="Somna" overlay>
                <Media src={`${IMG}Somna_hero_thumbnail_withshadow_edited.jpg`} w={3840} h={2160} widthPercent={100} alt="Somna" />
              </ProjectHero>

              <Screen>
              <FadeIn className="project-info project-info--stack">
                <div className="project-info__main">
                  <p>
                    Somna is a CPAP machine designed as an object for the home. Its vertical motor unit separates from the
                    humidifier module and can be carried on its own for travel.
                  </p>
                </div>
                <dl className="project-info__facts">
                  <div>
                    <dt>Category:</dt>
                    <dd>Medical device</dd>
                  </div>
                  <div>
                    <dt>Focus:</dt>
                    <dd>CAD, 3D Visualisation</dd>
                  </div>
                  <div>
                    <dt>Time:</dt>
                    <dd>Sep 22nd 2026, 12 weeks</dd>
                  </div>
                </dl>
              </FadeIn>
              </Screen>
                </>,
                layout,
              ),
            },
            {
              id: "context",
              label: "Context",
              content: arrange(
                "context",
                <>
              {/* CPAP therapy: heading centred above its image */}
              <Screen className="screen--follow">
              <div className="feature-caption">
                <h2>
                  <b>
                    <span style={{ color: TEAL }}>CPAP therapy</span> is one of the most effective therapy for sleep apnea
                  </b>
                </h2>
              </div>
              <Lines n={2} />
              <Row>
                <Col span={12}>
                  <div className="inset-media"><Media src={`${IMG}AdobeStock_296669683-min-1.png`} w={2707} h={991} widthPercent={100} /></div>
                </Col>
              </Row>
              </Screen>

              {/* Evolution, then the 4-quadrant chart; the heading stays pinned with them (MediaStack) */}
              <MediaStack
                ratio={3840 / 2160}
                header={
                  <Row>
                    <Col>
                      <SectionTitle
                        title="Full of bulky home medical devices"
                        subtitle=" Newer models have smaller footprint, however the designs remain to look medical "
                      />
                    </Col>
                  </Row>
                }
              >
                <div className="stack-centre"><Media src={`${IMG}CPAP_evolution.png`} w={3840} h={1200} alt="Evolution of CPAP machines" widthPercent={100} /></div>
                <div className="stack-centre"><Media src={`${IMG}CPAP_competitive_analysis.png`} w={2157} h={2157} alt="CPAP competitive analysis" widthPercent={100} /></div>
              </MediaStack>

              {/* Existing problems: narrower block, centered in the viewport */}
              <Screen className="view-center">
              <Row>
                <Col>
                  <SectionTitle
                    title="Existing problems and solutions"
                    subtitle={" Lack of consideration for the home enviornment  "}
                  />
                </Col>
              </Row>
              <Lines n={2} />
              <Row>
                <Col span={12}>
                  <div className="problem-cards">
                  <Gallery gutter={0.5}>
                    <Media
                      src={`${IMG}1284201791513175_.pic-1.png`}
                      w={986}
                      h={986}
                      caption={
                        <>
                          <GalleryCaption title="Big foot print" trailingLines={2}>
                            A standard CPAP machine takes up most of the space of a nightstand, leaving no room for other
                            items.
                          </GalleryCaption>
                        </>
                      }
                    />
                    <Media
                      src={`${IMG}image-78.png`}
                      w={986}
                      h={986}
                      caption={
                        <GalleryCaption title="Dedicated travel CPAP" trailingLines={2}>
                          People have to purchase a separate CPAP for travel due to size
                        </GalleryCaption>
                      }
                    />
                    <Media
                      src={`${IMG}image-77.png`}
                      w={986}
                      h={986}
                      caption={
                        <>
                          <GalleryCaption title="Lost of dignity " trailingLines={2}>
                            Some users DIY storage and modification to integrate the device with the bedroom
                          </GalleryCaption>
                        </>
                      }
                    />
                  </Gallery>
                  </div>
                </Col>
              </Row>
              </Screen>

              {/* What if */}
              <Screen>
              <Row>
                <Col span={12}>
                  <FadeIn>
                    <h2 className="question" style={{ color: "rgba(0, 0, 0, 0.85)" }}>
                      What if the CPAP machine was{" "}
                      <ColorIn>designed to fit into your home in the first place?</ColorIn>
                      {" "}
                      <br />
                    </h2>
                  </FadeIn>
                </Col>
              </Row>
              </Screen>

                </>,
                layout,
              ),
            },
            {
              id: "process",
              label: "Process",
              content: arrange(
                "process",
                <>
              {/* Sketches + focused concepts */}
              <Screen>
              <Row>
                <Col span={12}>
                  <div className="inset-media"><Media src={`${IMG}Untitled_Artwork-10.jpg`} w={3860} h={2140} alt="Sketches" widthPercent={100} /></div>
                </Col>
              </Row>
              </Screen>
              {" "}
              <Screen>
              <FcPicker
                variants={[
                  { key: "e", node: (
                    <div className="fc-d fc-e2">
                      <div className="fc-d__head fc-head"><FcTitle /><div className="desc"><FcDesc /></div></div>
                      <div className="fc-d__cols">
                        {CONCEPTS.map((c) => (
                          <div className="fc-d__col" key={c[0]}>
                            <Media src={`${IMG}${c[1]}`} w={c[2]} h={c[2]} alt="Concept model" widthPercent={100} />
                          </div>
                        ))}
                      </div>
                    </div>
                  ) },
                  { key: "a", node: (<>
              <Row>
                <Col span={6} />
                <Col span={3}>
                  <Media src={`${IMG}Somna_concept_1-2.jpg`} w={720} h={720} alt="Concept" />
                </Col>
                <Col span={3}>
                  <Media src={`${IMG}IMG_2755_1.jpg`} w={944} h={944} alt="Concept model" />
                </Col>
              </Row>
              <Row>
                <Col span={5}>
                  <SideHeading title={<span style={{ color: TEAL }}>Focused Concepts</span>}>
                    Exploring different proportions and sizes that has a compact footprint{" "}
                  </SideHeading>
                </Col>
                <Col span={1} />
                <Col span={3}>
                  <Media src={`${IMG}Somna_concept_1-3.jpg`} w={720} h={720} alt="Concept" />
                </Col>
                <Col span={3}>
                  <Media src={`${IMG}IMG_2771_1.jpg`} w={946} h={946} alt="Concept model" />
                </Col>
              </Row>
              <Row>
                <Col span={6} />
                <Col span={3}>
                  <Media src={`${IMG}Somna_concept_1.jpg`} w={720} h={720} alt="Concept" />
                </Col>
                <Col span={3}>
                  <Media src={`${IMG}IMG_2756_1.jpg`} w={945} h={945} alt="Concept model" />
                </Col>
              </Row>
                  </>) },
                  { key: "b", node: (
                    <div className="fc-b">
                      <div className="fc-b__head"><FcHead /></div>
                      <div className="fc-b__list">{CONCEPTS.map((c) => <FcPair key={c[0]} c={c} />)}</div>
                    </div>
                  ) },
                  { key: "c", node: (
                    <div className="view-center" style={{ maxWidth: "none", minHeight: 0 }}>
                      <div className="fc-c__head"><div><FcTitle /></div><div className="desc"><FcDesc /></div></div>
                      <div className="fc-c__list">{CONCEPTS.map((c) => <FcPair key={c[0]} c={c} />)}</div>
                    </div>
                  ) },
                  { key: "d", node: (
                    <div className="fc-d">
                      <div className="fc-d__head fc-head"><FcHead /></div>
                      <div className="fc-d__cols">
                        {CONCEPTS.map((c) => (
                          <div className="fc-d__col" key={c[0]}>
                            <Media src={`${IMG}${c[0]}`} w={720} h={720} alt="Concept" widthPercent={100} />
                            <Media src={`${IMG}${c[1]}`} w={c[2]} h={c[2]} alt="Concept model" widthPercent={100} />
                          </div>
                        ))}
                      </div>
                    </div>
                  ) },
                ]}
              />
              </Screen>
              <Screen>
              {/* Mood board beside the final concept board: 30 / 70 of the width (the two flex numbers) */}
              <div className="inset-media concept-pair">
                {/* h is shorter than the file (1440) so its empty top and bottom margins are trimmed */}
                <div style={{ flex: 3 }}><Media src={`${IMG}Somna_moodboard.webp`} w={1440} h={1100} alt="Mood board" widthPercent={100} /></div>
                <div style={{ flex: 7 }}><Media src={`${IMG}Untitled_Artwork-14.jpg`} w={3860} h={2140} alt="Concept sketches" widthPercent={100} /></div>
              </div>
              </Screen>

              {/* Refinements: three images one under another */}
              <Screen>
              <Row>
                <Col>
                  <SectionTitle title="Refinements" subtitle="Developing both visible and physical touch points " />
                </Col>
              </Row>
              <Lines n={2} />
              <div className="inset-media image-column">
                <Media src={`${IMG}Process_pic_4k.png`} w={3860} h={2160} alt="Process" widthPercent={100} />
                <div className="board-fill">
                  <Media src={`${IMG}Somna_surfacing-iterations.png`} w={3840} h={2160} alt="Surfacing iterations" widthPercent={100} />
                </div>
                <div className="board-centre">
                  <Media src={`${IMG}Somna_lid_iteration-2.jpg`} w={3840} h={2160} alt="Lid iterations" widthPercent={100} />
                </div>
              </div>
              </Screen>

              {/* Videos: same block and grid as "Existing problems" */}
              <Screen className="view-center">
              <Row>
                <Col span={12}>
                  <div className="problem-cards">
                  <Gallery gutter={0.5}>
                    <Media
                      src={`${VID}IMG_2734.mp4`}
                      w={1080}
                      h={1080}
                      video
                    />
                    <Media
                      src={`${VID}IMG_2750.mp4`}
                      w={1080}
                      h={1080}
                      video
                    />
                    <Media
                      src={`${VID}IMG_2751.mp4`}
                      w={1080}
                      h={1080}
                      video
                    />
                  </Gallery>
                  </div>
                </Col>
              </Row>
              </Screen>

                </>,
                layout,
              ),
            },
            {
              id: "final-design",
              label: "Final design",
              content: arrange(
                "final-design",
                <>
              {/* ---- final design ---- */}
              <Screen>
              <div className="scene-bleed">
                <Media src={`${IMG}Somna_left_in_scene_edited.jpg`} w={3618} h={2055} widthPercent={100} alt="Somna in scene" />
              </div>
              </Screen>
              {/* Renders: one per screen; click a part name to mark it on the device (AnnotatedRender) */}
              <Screen>
              <div className="fit-media" style={{ ["--ratio" as string]: 3840 / 2160 }}>
                <AnnotatedRender notes={TOP_NOTES}>
                  <Media src={`${IMG}Somna_render_top.jpg`} w={3840} h={2160} alt="Somna render" widthPercent={100} />
                </AnnotatedRender>
              </div>
              </Screen>
              <Screen>
              <div className="fit-media" style={{ ["--ratio" as string]: 3840 / 2160 }}>
                <AnnotatedRender notes={SIDE_NOTES}>
                  <Media src={`${IMG}Somna_render_side.jpg`} w={3840} h={2160} alt="Somna render" widthPercent={100} />
                </AnnotatedRender>
              </div>
              </Screen>
              <Screen>
              <div className="fit-media" style={{ ["--ratio" as string]: 3840 / 2160 }}>
                <AnnotatedRender notes={TANK_NOTES} side="right">
                  <Media src={`${IMG}Somna_render_tank.jpg`} w={3840} h={2160} alt="Somna render" widthPercent={100} />
                </AnnotatedRender>
              </div>
              </Screen>

              {/* Docked at home: same caption-above-image style as the features below */}
              <Screen>
              <CenteredCaption title="Docked at home, free on the road">
                {" One machine for home and travel "}
              </CenteredCaption>
              <Lines n={2} />
              <Row>
                <Col span={12}>
                  <div className="fit-media" style={{ ["--ratio" as string]: 3840 / 2160 }}><Media src={`${IMG}Somna_motor_split-Edit.png`} w={3840} h={2160} alt="Motor unit split" widthPercent={100} /></div>
                </Col>
              </Row>
              </Screen>
              {/* Control knob */}
              <Screen>
              <CenteredCaption
                title={
                  <>
                    Control <span style={{ color: TEAL }}>Knob</span>
                  </>
                }
              >
                {"Users are able to adjust settings and navigate the interface through the control knob "}
              </CenteredCaption>
              <Lines n={2} />
              <Row>
                <Col span={12}>
                  <div className="fit-media" style={{ ["--ratio" as string]: 3840 / 2160 }}><Media src={`${VID}Somna_knob_rotation.mp4`} w={3840} h={2160} video loop={false} widthPercent={100} /></div>
                </Col>
              </Row>
              </Screen>
              <Screen>
              <Row>
                <Col span={12}>
                  <div className="fit-media" style={{ ["--ratio" as string]: 3840 / 2160 }}><Media src={`${VID}Somna_display_power_up.mp4`} w={3840} h={2160} video loop={false} widthPercent={100} /></div>
                </Col>
              </Row>
              </Screen>

              {/* Humidifier tank access */}
              <Screen>
              <CenteredCaption
                title={
                  <>
                    <span style={{ color: TEAL }}>Humidifer tank</span> access
                  </>
                }
              >
                Access the humidifer tank by pulling the fabric tab and remove the tank by pressing down the tank.
              </CenteredCaption>
              <Lines n={2} />
              <Row>
                <Col span={12}>
                  <div className="fit-media" style={{ ["--ratio" as string]: 3840 / 2160 }}><Media src={`${IMG}Somna_back_lid_left_closeup-Edit-3_edited.jpg`} w={3840} h={2160} alt="Tank access" widthPercent={100} /></div>
                </Col>
              </Row>
              </Screen>

              {/* Tank refill */}
              <Screen>
              <CenteredCaption
                title={
                  <>
                    Tank <span style={{ color: TEAL }}>refill</span>
                  </>
                }
              >
                Designed to be easy to clean and refill
              </CenteredCaption>
              <Lines n={2} />
              <Row>
                <Col span={12}>
                  <div className="fit-media" style={{ ["--ratio" as string]: 3840 / 2160 }}><Media src={`${IMG}Somna_lid_water-Edit_edited.jpg`} w={3840} h={2160} alt="Tank refill" widthPercent={100} /></div>
                </Col>
              </Row>
              </Screen>

              {/* Airway connection */}
              <Screen>
              <CenteredCaption
                title={
                  <>
                    Airway <span style={{ color: TEAL }}>connection</span>
                  </>
                }
              >
                User connects the breathing tube at the back of the device.
              </CenteredCaption>
              <Lines n={2} />
              <Row>
                <Col span={12}>
                  <div className="fit-media" style={{ ["--ratio" as string]: 3840 / 2160 }}><Media src={`${IMG}Somna_tube_connection-Edit_edited.jpg`} w={3840} h={2160} alt="Airway connection" widthPercent={100} /></div>
                </Col>
              </Row>
              </Screen>

              {/* Colourways: closes the page, full bleed down to the bottom edge */}
              <Screen>
              <div className="scene-bleed scene-bleed--end">
                <Media src={`${IMG}Somna_colorways.jpg`} w={2000} h={1125} widthPercent={100} alt="Somna in blue, white and grey" />
              </div>
              </Screen>
                </>,
                layout,
              ),
            },
          ]}
        />
      </main>
    </div>
  );
}
