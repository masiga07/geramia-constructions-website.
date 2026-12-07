
import { ArrowUpRight } from "lucide-react";
import { SERVICES } from "@/lib/site";
import { Reveal } from "@/components/motion/Reveal";
import { SectionHeading } from "./SectionHeading";

export function Services() {
  return (
    <section id="services" className="relative overflow-hidden bg-navy-700 py-24 sm:py-32">
      <div className="pointer-events-none absolute -right-40 top-0 h-[36rem] w-[36rem] rounded-full bg-glacier/5 blur-3xl" />

      <div className="container relative">
        <SectionHeading
          index="02"
          label="Capabilities"
          title="Construction solutions built"
          accent="on trust."
          description={
            <p>
              From residential homes and commercial buildings to industrial facilities,
              institutional projects and specialised road marking, Geramia delivers
              construction solutions focused on quality, reliability and lasting value.
            </p>
          }
        />

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((service, index) => (
            <Reveal key={service.title} delay={index * 0.06} distance={22}>
              <article className="glass-card group flex h-full flex-col justify-between p-5 sm:p-6">
                <div className="pointer-events-none absolute -right-16 -top-16 h-32 w-32 rounded-full bg-lemon/10 opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100" />

                <div className="relative">
                  <div className="flex items-start justify-between">
                    <span className="font-mono text-[0.6rem] tracking-[0.24em] text-lemon/70">
                      {service.index}
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-glacier/40 transition-all duration-500 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-lemon" />
                  </div>

                  <h3 className="mt-8 font-display text-[1.45rem] font-semibold leading-tight tracking-tight text-glacier-soft transition-colors duration-300 group-hover:text-lemon sm:text-[1.6rem]">
                    {service.title}
                  </h3>
                  <p className="mt-3 text-[0.86rem] leading-relaxed text-[#DCE4EE]/90">
                    {service.body}
                  </p>
                </div>

                <ul className="relative mt-7 flex flex-wrap gap-x-3 gap-y-2 border-t border-glacier/10 pt-4">
                  {service.tags.map((tag) => (
                    <li
                      key={tag}
                      className="font-mono text-[0.55rem] uppercase tracking-[0.18em] text-lemon/75"
                    >
                      {tag}
                    </li>
                  ))}
                </ul>
              </article>
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.1} className="mt-10 flex flex-wrap items-center justify-between gap-4">
          <p className="max-w-md text-sm leading-relaxed text-[#DCE4EE]/85">
            Planning a construction project? Get in touch with our team to discuss your
            requirements and explore the right solution for your project.
          </p>
          <a
            href="#contact"
            className="group inline-flex items-center gap-3 font-mono text-[0.65rem] uppercase tracking-[0.22em] text-lemon"
          >
            Discuss Your Project
            <span className="h-px w-8 bg-lemon transition-all duration-300 group-hover:w-14" />
          </a>
        </Reveal>
      </div>
    </section>
  );
}