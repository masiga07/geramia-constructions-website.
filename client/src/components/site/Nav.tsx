
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { COMPANY, NAV_LINKS } from "@/lib/site";
import { Logo } from "./Logo";

const EASE = [0.16, 1, 0.3, 1] as const;

function BrandGlassPlaque() {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={false}
      whileHover={reduceMotion ? undefined : { y: -3, scale: 1.02 }}
      transition={{ duration: 0.45, ease: EASE }}
      className="geramia-glass-frame relative ml-4 shrink-0 p-[2px] shadow-[0_12px_38px_rgba(0,0,0,0.4)] sm:ml-5 lg:ml-8"
    >
      <div className="geramia-glass-surface relative flex min-h-[64px] items-center overflow-hidden px-5 py-2.5 sm:min-h-[70px] sm:px-6">
        {/* Soft glass atmosphere */}
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,rgba(255,255,255,0.12),transparent_35%,rgba(139,201,245,0.09))]" />

        {/* Moving reflection */}
        {!reduceMotion && (
          <motion.div
            className="pointer-events-none absolute -inset-y-full left-[-50%] w-[35%] rotate-[25deg] bg-gradient-to-r from-transparent via-white/20 to-transparent"
            animate={{ left: ["-50%", "135%"] }}
            transition={{
              duration: 7,
              repeat: Infinity,
              repeatDelay: 2,
              ease: "easeInOut",
            }}
          />
        )}

        <div className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-[#fff4a8] to-transparent" />

        {/* Existing Geramia logo */}
        <div className="relative z-10">
          <Logo className="transition-transform duration-500 group-hover:scale-[1.03]" />
        </div>

        {/* Architectural detailing */}
        <span className="pointer-events-none absolute bottom-2.5 left-3.5 h-3 w-3 rounded-bl-sm border-b border-l border-glacier/60" />
        <span className="pointer-events-none absolute right-3.5 top-2.5 h-3 w-3 rounded-tr-sm border-r border-t border-lemon/80" />
      </div>
    </motion.div>
  );
}

export function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <motion.header
        initial={reduceMotion ? false : { y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 1, ease: EASE, delay: 0.15 }}
        className={`fixed inset-x-0 top-0 z-50 transition-[background-color,backdrop-filter,border-color,padding] duration-500 ${
          scrolled
            ? "border-b border-glacier/15 bg-navy/85 py-2.5 shadow-lg shadow-black/10 backdrop-blur-xl"
            : "border-b border-transparent bg-transparent py-5"
        }`}
      >
        <div className="container flex items-center justify-between gap-6">
          <a
            href="#top"
            aria-label="Geramia Construction — back to top"
            className="group shrink-0"
          >
            <BrandGlassPlaque />
          </a>

          {/* Animated desktop navigation */}
          <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
            {NAV_LINKS.map((link, index) => (
              <motion.a
                key={link.href}
                href={link.href}
                initial={
                  reduceMotion ? false : { opacity: 0, y: -14 }
                }
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.65,
                  delay: reduceMotion ? 0 : 0.65 + index * 0.09,
                  ease: EASE,
                }}
                whileHover={
                  reduceMotion
                    ? undefined
                    : { y: -3, scale: 1.025 }
                }
                whileTap={
                  reduceMotion ? undefined : { scale: 0.97 }
                }
                className="group relative rounded-full px-4 py-2 font-mono text-[0.7rem] uppercase tracking-[0.22em] text-glacier/75 transition-colors duration-300 hover:bg-glacier/[0.06] hover:text-lemon"
              >
                <span className="mr-1.5 text-[0.6rem] text-lemon/60">
                  {link.index}
                </span>
                {link.label}

                {/* Animated gold underline */}
                <motion.span
                  className="absolute inset-x-4 bottom-1 h-px origin-left bg-gradient-to-r from-lemon/60 via-[#fff4a8] to-lemon"
                  initial={{ scaleX: 0 }}
                  whileHover={{ scaleX: 1 }}
                  transition={{ duration: 0.4, ease: EASE }}
                />
              </motion.a>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <a
              href={COMPANY.phoneHref}
              className="hidden font-mono text-[0.7rem] uppercase tracking-[0.2em] text-glacier/65 transition-colors hover:text-lemon xl:block"
            >
              {COMPANY.phone}
            </a>

            <a
              href="#contact"
              className="group relative hidden overflow-hidden rounded-full border border-lemon/70 px-4 py-2.5 font-mono text-[0.68rem] uppercase tracking-[0.2em] text-lemon transition-colors duration-300 hover:text-navy sm:inline-flex sm:items-center sm:gap-2"
            >
              <span className="absolute inset-0 -z-0 translate-y-full bg-lemon transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-y-0" />
              <span className="relative z-10">Start a project</span>
              <ArrowUpRight className="relative z-10 h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>

            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Open menu"
              aria-expanded={open}
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-glacier/20 bg-navy/30 text-glacier backdrop-blur-md transition-colors hover:border-lemon hover:text-lemon lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="fixed inset-0 z-[70] bg-ink lg:hidden"
          >
            <div className="absolute inset-0 blueprint-grid opacity-60" />

            <div className="relative flex h-full flex-col">
              <div className="container flex items-center justify-between py-5">
                <a href="#top" onClick={() => setOpen(false)}>
                  <BrandGlassPlaque />
                </a>

                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close menu"
                  className="flex h-11 w-11 items-center justify-center rounded-xl border border-glacier/20 bg-navy/40 text-glacier transition-colors hover:border-lemon hover:text-lemon"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <nav
                aria-label="Mobile"
                className="container flex flex-1 flex-col justify-center gap-2"
              >
                {NAV_LINKS.map((link, index) => (
                  <motion.a
                    key={link.href}
                    href={link.href}
                    onClick={() => setOpen(false)}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.6,
                      delay: 0.08 + index * 0.07,
                      ease: EASE,
                    }}
                    className="glass-card group flex items-baseline justify-between px-5 py-4"
                  >
                    <span className="font-display text-[2rem] font-semibold uppercase leading-none tracking-tight text-glacier-soft transition-colors group-hover:text-lemon">
                      {link.label}
                    </span>
                    <span className="font-mono text-[0.65rem] tracking-[0.2em] text-lemon/70">
                      {link.index}
                    </span>
                  </motion.a>
                ))}
              </nav>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.45, duration: 0.6 }}
                className="container space-y-2 border-t border-glacier/10 py-6 font-mono text-[0.7rem] uppercase tracking-[0.16em] text-glacier/65"
              >
                <a href={COMPANY.phoneHref} className="block hover:text-lemon">
                  {COMPANY.phone}
                </a>
                <a
                  href={`mailto:${COMPANY.email}`}
                  className="block hover:text-lemon"
                >
                  {COMPANY.email}
                </a>
                <p className="pt-2 text-[0.62rem] leading-relaxed text-glacier/45">
                  {COMPANY.office}
                </p>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}