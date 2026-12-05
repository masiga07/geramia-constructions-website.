
import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, Quote } from "lucide-react";
import { TESTIMONIALS } from "@/lib/site";
import { Reveal } from "@/components/motion/Reveal";
import { SectionHeading } from "./SectionHeading";

const EASE = [0.16, 1, 0.3, 1] as const;
const AUTOPLAY_MS = 7000;

export function Testimonials() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduceMotion = useReducedMotion();

  const go = useCallback((direction: number) => {
    setActive((current) => (current + direction + TESTIMONIALS.length) % TESTIMONIALS.length);
  }, []);

  useEffect(() => {
    if (paused || reduceMotion) return;
    const timer = window.setInterval(() => go(1), AUTOPLAY_MS);
    return () => window.clearInterval(timer);
  }, [paused, reduceMotion, go]);

  const current = TESTIMONIALS[active];

  return (
    <section className="relative overflow-hidden bg-navy-700 py-24 sm:py-32">
      <div className="pointer-events-none absolute -left-32 bottom-0 h-[30rem] w-[30rem] rounded-full bg-lemon/5 blur-3xl" />

      <div className="container relative">
        <SectionHeading
          index="05"
          label="Client word"
          title="What the people paying for it"
          accent="say."
          description={
            <p>
              Developers, fund monitors and occupiers. The three audiences who see the build from
              very different angles — and rarely agree on anything.
            </p>
          }
        />

        <div
          className="glass-card relative mt-14"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocusCapture={() => setPaused(true)}
          onBlurCapture={() => setPaused(false)}
        >
          <Quote className="absolute right-6 top-6 h-16 w-16 text-glacier/10" aria-hidden />

          <div className="min-h-[18rem] px-5 py-7 sm:min-h-[17rem] sm:px-8 sm:py-9">
            <AnimatePresence mode="wait">
              <motion.blockquote
                key={active}
                initial={reduceMotion ? false : { opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? undefined : { opacity: 0, y: -18 }}
                transition={{ duration: 0.55, ease: EASE }}
                className="flex h-full flex-col justify-between gap-8"
              >
                <p className="max-w-3xl font-display text-[1.35rem] font-medium italic leading-[1.35] tracking-[-0.01em] text-glacier-soft sm:text-[1.75rem]">
                  <span className="text-lemon">“</span>
                  {current.quote}
                  <span className="text-lemon">”</span>
                </p>

                <footer className="flex items-center gap-4">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-lemon/40 bg-lemon/10 font-mono text-[0.62rem] tracking-[0.1em] text-lemon">
                    {current.initials}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-glacier-soft">{current.name}</p>
                    <p className="font-mono text-[0.58rem] uppercase tracking-[0.16em] text-glacier/55">
                      {current.role}
                    </p>
                  </div>
                </footer>
              </motion.blockquote>
            </AnimatePresence>
          </div>

          <div className="flex items-center justify-between border-t border-glacier/12 px-5 py-3 sm:px-8">
            <div className="flex items-center gap-2">
              {TESTIMONIALS.map((item, index) => (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => setActive(index)}
                  aria-label={`Show testimonial from ${item.name}`}
                  aria-current={index === active}
                  className={`h-px transition-all duration-500 ${
                    index === active ? "w-10 bg-lemon" : "w-5 bg-glacier/25 hover:bg-glacier/50"
                  }`}
                />
              ))}
              <span className="ml-2 font-mono text-[0.58rem] tracking-[0.18em] text-glacier/50">
                {String(active + 1).padStart(2, "0")} / {String(TESTIMONIALS.length).padStart(2, "0")}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => go(-1)}
                aria-label="Previous testimonial"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-glacier/20 text-glacier/70 transition-colors hover:border-lemon hover:text-lemon"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => go(1)}
                aria-label="Next testimonial"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-glacier/20 text-glacier/70 transition-colors hover:border-lemon hover:text-lemon"
              >
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        <Reveal delay={0.1} className="mt-8 flex flex-wrap gap-x-10 gap-y-3">
          {[
            ["96%", "handed over on programme"],
            ["0.4", "average defects per unit at handover"],
            ["24 mo", "aftercare response window"],
          ].map(([value, label]) => (
            <p key={label} className="flex items-baseline gap-2.5">
              <span className="font-display text-lg font-semibold text-lemon">{value}</span>
              <span className="font-mono text-[0.58rem] uppercase tracking-[0.16em] text-glacier/55">
                {label}
              </span>
            </p>
          ))}
        </Reveal>
      </div>
    </section>
  );
}