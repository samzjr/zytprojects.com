import { INFO_DATA } from "@/data/portfolioData";
import { ArrowUpRight } from "lucide-react";
import Polaroids from "@/components/Polaroids";
import TypingHeading from "@/components/TypingHeading";
import Reveal from "@/components/Reveal";

/** The about page body. Used by the full page (/information) and by the overlay on top of the homepage. */
export default function AboutContent({ className = "" }: { className?: string }) {
  return (
      <main className={`flex-1 px-6 md:px-10 pt-6 md:pt-8 pb-28 space-y-10 md:space-y-14 ${className}`}>
        <div className="about-top">
        <section className="about-hero">
          <TypingHeading text="Hey, I’m Sam Zhan." className="about-hero__title" />
        </section>

            <div className="about-bio space-y-4 max-w-2xl leading-relaxed text-[#222222]">
              <Reveal delay={1400}><p>
                I’m an Industrial Designer based in{" "}
                <strong className="font-semibold text-black">San Francisco</strong>. I love
                bringing ideas into life and solving complex problems.
              </p></Reveal>
              <Reveal delay={1750}><p>
                I’m excited about{" "}
                <strong className="font-semibold text-black">
                  designing for the future
                </strong>{" "}
                and integrating technologies into{" "}
                <strong className="font-semibold text-black">
                  physical products
                </strong>
                .
              </p></Reveal>
              <Reveal delay={2100}><p>
                Beyond design, I also love to explore new sports and hobbies such as{" "}
                <strong className="font-semibold text-black">basketball</strong>,{" "}
                <strong className="font-semibold text-black">snowboarding</strong>,{" "}
                <a
                  href={INFO_DATA.podcast}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-black underline underline-offset-2 hover:opacity-70 inline-flex items-center gap-0.5"
                >
                  podcasting <ArrowUpRight size={14} />
                </a>
                , <strong className="font-semibold text-black">travelling</strong>,{" "}
                <strong className="font-semibold text-black">
                  motorcycling and entrepreneurship
                </strong>
                .
              </p></Reveal>
              <Reveal delay={2450}><p className="pt-2">
                You can find my resume{" "}
                <a
                  href={INFO_DATA.resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-black underline underline-offset-4 hover:opacity-70 inline-flex items-center gap-0.5"
                >
                  here <ArrowUpRight size={15} />
                </a>
                .
              </p></Reveal>
            </div>

        </div>

        <Polaroids />

        <Reveal>
          {/* Experience, education and social links side by side, to save space */}
          <section className="grid grid-cols-1 md:grid-cols-12 gap-x-10 gap-y-8 pt-4">
            <div className="md:col-span-5 space-y-3">
              <h2 className="uppercase tracking-wider text-neutral-400 font-medium">Experience</h2>
              <div className="space-y-3">
                {INFO_DATA.experience.map((exp, idx) => (
                  <div key={idx} className="leading-snug">
                    <div className="font-semibold text-black">{exp.company}</div>
                    <div className="text-neutral-700">{exp.role}</div>
                    <div className="text-neutral-400">{exp.period}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="md:col-span-4 space-y-3">
              <h2 className="uppercase tracking-wider text-neutral-400 font-medium">Education</h2>
              <div className="space-y-3">
                {INFO_DATA.education.map((edu, idx) => (
                  <div key={idx} className="leading-snug">
                    <div className="font-semibold text-black">{edu.institution}</div>
                    <div className="text-neutral-700">{edu.degree}</div>
                    <div className="text-neutral-400">{edu.year}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="md:col-span-3 space-y-3">
              <h2 className="uppercase tracking-wider text-neutral-400 font-medium">Social</h2>
              <div className="flex flex-col items-start gap-2">
                {[
                  { label: "Email", href: `mailto:${INFO_DATA.email}` },
                  { label: "Instagram", href: INFO_DATA.instagram },
                  { label: "LinkedIn", href: INFO_DATA.linkedin },
                ]
                  .filter((l) => l.href)
                  .map((l) => (
                    <a
                      key={l.label}
                      href={l.href}
                      {...(l.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      className="text-black font-medium hover:opacity-60 transition-opacity"
                    >
                      {l.label}
                    </a>
                  ))}
              </div>
            </div>
          </section>
        </Reveal>
      </main>
  );
}
