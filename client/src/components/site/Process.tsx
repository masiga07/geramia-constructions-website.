
import { ArrowUpRight } from "lucide-react";
import { PROCESS } from "@/lib/site";
import { Reveal } from "@/components/motion/Reveal";
import { SectionHeading } from "./SectionHeading";

export function Process() {
  return (
    <section
      id="process"
      className="relative overflow-hidden bg-navy-700 py-24 sm:py-32"
    >
      <div className="pointer-events-none absolute -left-40 top-20 h-[32rem] w-[32rem] rounded-full bg-lemon/5 blur-3xl" />

      <div className="container relative">
        <SectionHeading
          index="05"
          label="How we work"
          title="A clear process from"
          accent="start to finish."
          description={
            <p>
              Every successful construction project begins with a clear
              understanding of the client's needs. Our structured approach
              helps us plan, execute and deliver work with confidence.
            </p>
          }
        />

        <div className="relative mt-16">
          <div className="absolute bottom-0 left-[1.15rem] top-0 hidden w-px bg-glacier/15 sm:block" />

          <div className="grid gap-5 lg:grid-cols-2">
            {PROCESS.map((step, index) => (
              <Reveal key={step.index} delay={index * 0.08} distance={24}>
                <article className="glass-card group flex h-full gap-6 p-5 sm:p-6">
                  <div className="relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-lemon/40 bg-lemon/10 font-mono text-xs text-lemon transition-all duration-300 group-hover:bg-lemon group-hover:text-navy">
                    {step.index}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-4">
                      <p className="font-mono text-[0.55rem] uppercase tracking-[0.2em] text-lemon/60">
                        {step.meta}
                      </p>
                      <ArrowUpRight className="h-4 w-4 shrink-0 text-glacier/40 transition-all duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-lemon" />
                    </div>

                    <h3 className="mt-5 font-display text-xl font-semibold leading-tight tracking-tight text-glacier-soft transition-colors duration-300 group-hover:text-lemon sm:text-2xl">
                      {step.title}
                    </h3>

                    <p className="mt-3 max-w-lg text-sm leading-relaxed text-[#DCE4EE]/90">
                      {step.body}
                    </p>

                    <div className="mt-7 h-px w-10 bg-lemon/40 transition-all duration-500 group-hover:w-20 group-hover:bg-lemon" />
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>

        <Reveal
          delay={0.2}
          className="mt-12 flex flex-wrap items-center justify-between gap-5 border-t border-glacier/12 pt-8"
        >
          <p className="max-w-lg text-sm leading-relaxed text-[#DCE4EE]/85">
            Have a project in mind? Let's discuss your requirements and
            establish the right way forward.
          </p>

          <a
            href="#contact"
            className="group inline-flex items-center gap-3 font-mono text-[0.65rem] uppercase tracking-[0.2em] text-lemon"
          >
            Start a conversation
            <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1" />
          </a>
        </Reveal>
      </div>
    </section>
  );
}
