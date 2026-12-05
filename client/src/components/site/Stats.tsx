
import { STATS } from "@/lib/site";
import { Counter } from "@/components/motion/Counter";
import { Reveal } from "@/components/motion/Reveal";

export function Stats() {
  return (
   <section className="relative overflow-hidden bg-[linear-gradient(110deg,#c9bb25_0%,#f0e34d_24%,#fff7b0_48%,#fbf36f_62%,#c9bb25_100%)] bg-[length:200%_auto] animate-shimmer">
      <div
        className="absolute inset-x-0 top-0 h-1 safety-stripe opacity-30"
        aria-hidden
      />

      <div className="container relative py-8 sm:py-10">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-3 border-b border-navy/20 pb-3">
            <p className="font-mono text-[0.6rem] uppercase tracking-[0.3em] text-navy/60">
              The record
            </p>
            <p className="max-w-md text-xs leading-relaxed text-navy/70">
              Measured, audited and published. These are the numbers we are happy to be held to.
            </p>
          </div>
        </Reveal>

        <div className="grid grid-cols-2 gap-3 pt-5 lg:grid-cols-4">
          {STATS.map((stat, index) => (
            <Reveal key={stat.label} delay={index * 0.08} distance={20}>
              <div className="group h-full rounded-xl border border-navy/15 bg-white/20 p-4 shadow-sm backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-navy/30 hover:bg-white/35 sm:p-5">
                <p className="font-display text-[2.2rem] font-semibold leading-none tracking-[-0.04em] text-navy sm:text-[3rem]">
                  <Counter
                    value={stat.value}
                    suffix={stat.suffix}
                    decimals={0}
                  />
                </p>
                <div className="mt-3 h-px w-10 bg-navy/40 transition-all duration-500 group-hover:w-16" />
                <p className="mt-2 text-[0.78rem] font-medium leading-snug text-navy/85">
                  {stat.label}
                </p>
                <p className="mt-1 font-mono text-[0.52rem] uppercase tracking-[0.18em] text-navy/50">
                  {stat.note}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}