
import { motion } from "framer-motion";
import { CREDENTIALS, IMAGES, VALUES } from "@/lib/site";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/Reveal";
import { SectionHeading } from "./SectionHeading";

export function About() {
  return (
    <section id="practice" className="relative overflow-hidden bg-navy py-24 sm:py-32">
      <div className="pointer-events-none absolute inset-0 blueprint-grid-fine opacity-40" />
      <div className="container relative">
        <SectionHeading
          index="01"
          label="The practice"
          title="A contractor that reads the drawings,"
          accent="not just the programme."
          description={
            <p>
              Established in 2018, Geramia Construction Ltd has grown its presence in Kenya's construction industry through residential, commercial, industrial and institutional projects, alongside specialised road marking solutions. Our focus remains on quality workmanship, reliable delivery and lasting value.
            </p>
          }
        />

        <div className="mt-16 grid grid-cols-12 gap-x-6 gap-y-12">
          <div className="col-span-12 lg:col-span-5">
            <div className="glass-card p-1">
              <div className="relative overflow-hidden rounded-[15px]">
                <motion.img
                  src={IMAGES.afaPackhouse1}
                  alt="Ongoing AFA Packhouse construction project in Eldoret, Kenya"
                  className="block aspect-[3/4] w-full rounded-[15px] object-cover"
                  loading="lazy"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-navy/85 via-transparent to-transparent" />

                <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <p className="font-mono text-[0.55rem] uppercase tracking-[0.28em] text-lemon">
                      Ongoing Project
                    </p>
                    <p className="mt-1 text-sm text-glacier-soft">
                      AFA Packhouse · Eldoret, Kenya
                    </p>
                  </div>

                  <span className="rounded-full border border-glacier/30 bg-navy/70 px-3 py-1.5 font-mono text-[0.55rem] uppercase tracking-[0.18em] text-glacier/90 backdrop-blur">
                    In Progress
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="col-span-12 lg:col-span-6 lg:col-start-7">
            <Stagger className="grid gap-3">
              {VALUES.map((value, index) => (
                <StaggerItem key={value.title}>
                  <article className="glass-card group flex h-full items-start gap-5 p-4 sm:p-5">
                    <span className="mt-1 font-mono text-[0.6rem] tracking-[0.2em] text-lemon/70">
                      0{index + 1}
                    </span>

                    <div>
                      <h3 className="font-display text-xl font-semibold tracking-tight text-glacier-soft transition-colors duration-300 group-hover:text-lemon sm:text-2xl">
                        {value.title}
                      </h3>
                      <p className="mt-2 max-w-md text-sm leading-relaxed text-[#DCE4EE]/90">
                        {value.body}
                      </p>
                    </div>
                  </article>
                </StaggerItem>
              ))}
            </Stagger>

            <Reveal delay={0.1} className="mt-8">
              <p className="font-mono text-[0.58rem] uppercase tracking-[0.26em] text-glacier/40">
                Accreditations
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {CREDENTIALS.map((item) => (
                  <span
                    key={item}
                    className="rounded-full border border-glacier/20 bg-glacier/[0.04] px-3 py-1.5 font-mono text-[0.6rem] uppercase tracking-[0.16em] text-glacier/70 transition-all duration-300 hover:border-lemon/60 hover:bg-lemon/5 hover:text-lemon"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}