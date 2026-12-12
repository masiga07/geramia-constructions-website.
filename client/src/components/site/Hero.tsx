
import { useRef } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { COMPANY, IMAGES } from "@/lib/site";
import { Magnetic } from "@/components/motion/Magnetic";
import { SplitWords } from "@/components/motion/SplitWords";

const EASE = [0.16, 1, 0.3, 1] as const;

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const imageY = useTransform(scrollYProgress, [0, 1], ["0%", "22%"]);
  const imageScale = useTransform(scrollYProgress, [0, 1], [1.06, 1.18]);
  const contentY = useTransform(scrollYProgress, [0, 1], ["0%", "25%"]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0]);
  const gridY = useTransform(scrollYProgress, [0, 1], ["0%", "12%"]);

  return (
    <section
      id="top"
      ref={sectionRef}
      className="relative flex min-h-[100svh] flex-col overflow-hidden bg-navy"
    >
      {/* Background photography */}
      <motion.div
        className="absolute inset-0 z-0"
        style={reduceMotion ? undefined : { y: imageY, scale: imageScale }}
      >
        <img
          src={IMAGES.hero}
          alt="Geramia Constructions construction project"
          className="h-full w-full object-cover object-center"
          fetchPriority="high"
        />
      </motion.div>

      {/* Background atmosphere */}
      <div className="absolute inset-0 z-0 bg-gradient-to-r from-ink/95 via-navy/75 to-navy/25" />
      <div className="absolute inset-0 z-0 bg-gradient-to-t from-navy via-navy/35 to-ink/45" />

      <motion.div
        className="absolute inset-0 z-0 blueprint-grid opacity-70"
        style={reduceMotion ? undefined : { y: gridY }}
      />

      <div className="absolute inset-0 z-0 grain" />

      {/* Animated survey scan */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden opacity-40">
        <div className="animate-scan h-px w-full bg-gradient-to-r from-transparent via-lemon/60 to-transparent" />
      </div>

      {/* Hero content */}
      <motion.div
        className="relative z-10 flex flex-1 items-center pt-32 pb-32 sm:pt-36 sm:pb-36"
        style={
          reduceMotion
            ? undefined
            : { y: contentY, opacity: contentOpacity }
        }
      >
        <div className="container w-full">
          <div className="mx-auto w-full max-w-6xl">
            {/* Company information */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.25, ease: EASE }}
              className="mb-8 flex flex-wrap items-center justify-center gap-x-4 gap-y-3 font-mono text-[0.65rem] font-semibold uppercase tracking-[0.20em] text-white/95 sm:text-xs"
            >
              <span className="flex items-center gap-2">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inset-0 rounded-full bg-lemon" />
                  <span className="absolute inset-0 animate-[geramia-pulse-ring_2.4s_ease-out_infinite] rounded-full bg-lemon" />
                </span>
                Main Contractor
              </span>

              <span className="hidden h-px w-8 bg-glacier/50 sm:block" />
              <span>Est. {COMPANY.established}</span>
              <span className="hidden h-px w-8 bg-glacier/50 sm:block" />
              <span>Nairobi, Kenya</span>
            </motion.div>

            {/* Narrower, more transparent blue glass motto plaque */}
            <motion.div
              initial={{ opacity: 0, y: 35, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 1.1, delay: 0.35, ease: EASE }}
              whileHover={
                reduceMotion
                  ? undefined
                  : { y: -4, transition: { duration: 0.4, ease: EASE } }
              }
              className="geramia-glass-frame group relative mx-auto w-full max-w-4xl p-[2px] shadow-[0_24px_90px_rgba(0,0,0,0.38)]"
            >
              <div className="geramia-glass-surface relative overflow-hidden px-4 py-8 sm:px-8 sm:py-10 lg:px-12 lg:py-12">
                {/* Subtle transparent blue glass atmosphere */}
                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(139,201,245,0.10),transparent_48%),radial-gradient(ellipse_at_bottom_right,rgba(139,201,245,0.06),transparent_48%)]" />

                {/* Soft glass reflection */}
                {!reduceMotion && (
                  <motion.div
                    className="pointer-events-none absolute -inset-y-full left-[-45%] w-[35%] rotate-[25deg] bg-gradient-to-r from-transparent via-white/15 to-transparent"
                    animate={{ left: ["-45%", "135%"] }}
                    transition={{
                      duration: 8,
                      repeat: Infinity,
                      repeatDelay: 2,
                      ease: "easeInOut",
                    }}
                  />
                )}

                {/* Subtle white-blue glass highlight */}
                <div className="pointer-events-none absolute inset-x-[12%] top-0 h-px bg-gradient-to-r from-transparent via-white/65 to-transparent opacity-80" />

                {/* Top decorative blue accent */}
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: "76px" }}
                  transition={{ duration: 1, delay: 1, ease: EASE }}
                  className="relative mx-auto mb-6 h-[2px] bg-glacier shadow-[0_0_18px_rgba(139,201,245,0.45)] sm:mb-7"
                />

                <div className="relative z-10 text-center">
                  <h1 className="font-display text-[clamp(2rem,6.5vw,5.7rem)] font-semibold uppercase leading-[1.08] tracking-[-0.045em]">
                    <span className="block whitespace-nowrap">
                      <SplitWords
                        text="Built on Trust."
                        delay={0.55}
                        immediate
                      />
                    </span>

                    <span className="mt-3 block whitespace-nowrap text-lemon">
                      <SplitWords
                        text="Driven by Quality."
                        delay={0.8}
                        immediate
                        className="text-lemon"
                      />
                    </span>
                  </h1>
                </div>

                {/* Bottom decorative blue accent */}
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: "76px" }}
                  transition={{ duration: 1, delay: 1.15, ease: EASE }}
                  className="relative mx-auto mt-6 h-[2px] bg-glacier/70 shadow-[0_0_14px_rgba(139,201,245,0.35)] sm:mt-7"
                />

                {/* Architectural corner detailing */}
                <div className="pointer-events-none absolute left-0 top-0 h-12 w-12 rounded-tl-[28px] border-l border-t border-glacier/45" />
                <div className="pointer-events-none absolute bottom-0 right-0 h-12 w-12 rounded-br-[28px] border-b border-r border-glacier/55" />
              </div>
            </motion.div>

            {/* Description */}
            <motion.p
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 1.05, ease: EASE }}
              className="mx-auto mt-9 max-w-3xl text-center text-sm leading-[1.9] text-white/95 sm:mt-10 sm:text-base"
            >
              Geramia Constructions Ltd delivers quality residential,
              commercial, industrial and institutional construction,
              alongside specialised road marking solutions. From
              modern homes and mansions to warehouses, cold rooms and
              educational facilities, we build with quality, reliability
              and lasting value.
            </motion.p>

            {/* Call-to-action buttons */}
            <motion.div
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 1.25, ease: EASE }}
              className="mt-9 flex flex-wrap items-center justify-center gap-4 sm:mt-10"
            >
              <Magnetic>
                <a
                  href="#contact"
                  className="group relative inline-flex items-center gap-3 overflow-hidden rounded-sm bg-lemon px-7 py-4 font-mono text-[0.68rem] uppercase tracking-[0.18em] text-navy shadow-[0_8px_30px_rgba(240,227,77,0.15)] transition-shadow duration-300 hover:shadow-[0_8px_35px_rgba(240,227,77,0.3)]"
                >
                  <span className="absolute inset-0 -translate-x-full bg-glacier-soft transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0" />
                  <span className="relative z-10">Start a Project</span>
                  <ArrowUpRight className="relative z-10 h-4 w-4 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" />
                </a>
              </Magnetic>

              <a
                href="#work"
                className="group inline-flex items-center gap-3 rounded-sm border border-glacier/45 bg-navy/25 px-7 py-4 font-mono text-[0.68rem] uppercase tracking-[0.18em] text-white/95 transition-all duration-300 hover:border-lemon hover:bg-navy/60 hover:text-lemon"
              >
                See the Work
                <span className="h-px w-6 bg-current transition-all duration-300 group-hover:w-10" />
              </a>
            </motion.div>

            {/* Scroll indicator */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1, delay: 1.7 }}
              className="mt-12 flex items-center justify-center gap-3 font-mono text-[0.62rem] font-medium uppercase tracking-[0.3em] text-white/85"
            >
              <ArrowDown className="h-3.5 w-3.5 animate-bounce" />
              Scroll to explore
            </motion.div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}