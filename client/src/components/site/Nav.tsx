
import { useEffect, useRef, useState } from "react";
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
        {/* Subtle blue-white glass atmosphere */}
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,rgba(255,255,255,0.10),transparent_35%,rgba(139,201,245,0.07))]" />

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

        <div className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/65 to-transparent" />

        {/* Original Geramia logo artwork */}
        <div className="relative z-10">
          <Logo className="transition-transform duration-500 group-hover:scale-[1.03]" />
        </div>

        {/* Blue architectural detailing */}
        <span className="pointer-events-none absolute bottom-2.5 left-3.5 h-3 w-3 rounded-bl-sm border-b border-l border-glacier/60" />
        <span className="pointer-events-none absolute right-3.5 top-2.5 h-3 w-3 rounded-tr-sm border-r border-t border-glacier/60" />
      </div>
    </motion.div>
  );
}

export function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const reduceMotion = useReducedMotion();
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    const onPointerDown = (event: PointerEvent) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointerDown);

    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, []);

  useEffect(() => {
    if (!open) return;

    const onScroll = () => setOpen(false);
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => window.removeEventListener("scroll", onScroll);
  }, [open]);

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

          <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
            {NAV_LINKS.map((link, index) => (
              <motion.a
                key={link.href}
                href={link.href}
                initial={reduceMotion ? false : { opacity: 0, y: -14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.65,
                  delay: reduceMotion ? 0 : 0.65 + index * 0.09,
                  ease: EASE,
                }}
                whileHover={reduceMotion ? undefined : { y: -3, scale: 1.025 }}
                whileTap={reduceMotion ? undefined : { scale: 0.97 }}
                className="group relative rounded-full px-4 py-2 font-mono text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-white/95 transition-colors duration-300 hover:bg-glacier/[0.06] hover:text-lemon"
              >
                <span className="mr-1.5 text-[0.6rem] text-lemon/85">
                  {link.index}
                </span>
                {link.label}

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
              className="hidden font-mono text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-white/95 transition-colors hover:text-lemon xl:block"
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

            <div ref={menuRef} className="relative lg:hidden">
              <button
                type="button"
                onClick={() => setOpen((previous) => !previous)}
                aria-label={open ? "Close menu" : "Open menu"}
                aria-expanded={open}
                aria-haspopup="true"
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-glacier/20 bg-navy/70 text-white backdrop-blur-md transition-colors hover:border-lemon hover:text-lemon"
              >
                {open ? (
                  <X className="h-5 w-5" />
                ) : (
                  <Menu className="h-5 w-5" />
                )}
              </button>

              <AnimatePresence>
                {open && (
                  <motion.div
                    initial={
                      reduceMotion
                        ? false
                        : { opacity: 0, y: -8, scale: 0.97 }
                    }
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.97 }}
                    transition={{ duration: 0.22, ease: EASE }}
                    className="absolute right-0 top-[calc(100%+12px)] z-[80] w-[min(19rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-glacier/20 bg-navy/95 shadow-[0_20px_60px_rgba(0,0,0,0.45)] backdrop-blur-2xl"
                  >
                    <div className="border-b border-glacier/10 px-5 py-3">
                      <p className="font-mono text-[0.6rem] uppercase tracking-[0.24em] text-lemon/85">
                        Navigation
                      </p>
                    </div>

                    <nav
                      aria-label="Mobile"
                      className="max-h-[min(65vh,28rem)] overflow-y-auto p-2"
                    >
                      {NAV_LINKS.map((link, index) => (
                        <motion.a
                          key={link.href}
                          href={link.href}
                          onClick={() => setOpen(false)}
                          initial={reduceMotion ? false : { opacity: 0, x: 8 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{
                            duration: 0.2,
                            delay: reduceMotion ? 0 : index * 0.035,
                          }}
                          className="group flex items-center justify-between rounded-xl px-4 py-3 text-white/95 transition-colors hover:bg-glacier/[0.07] hover:text-lemon"
                        >
                          <span className="font-mono text-xs font-semibold uppercase tracking-[0.12em]">
                            {link.label}
                          </span>
                          <span className="font-mono text-[0.6rem] tracking-wider text-lemon/85">
                            {link.index}
                          </span>
                        </motion.a>
                      ))}
                    </nav>

                    <div className="space-y-2 border-t border-glacier/10 px-5 py-4">
                      <a
                        href={COMPANY.phoneHref}
                        className="block font-mono text-xs font-semibold text-white/95 transition-colors hover:text-lemon"
                      >
                        {COMPANY.phone}
                      </a>
                      <a
                        href={`mailto:${COMPANY.email}`}
                        className="block break-all font-mono text-[0.68rem] text-white/85 transition-colors hover:text-lemon"
                      >
                        {COMPANY.email}
                      </a>
                      <a
                        href="#contact"
                        onClick={() => setOpen(false)}
                        className="mt-3 flex items-center justify-center gap-2 rounded-lg bg-lemon px-4 py-3 font-mono text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-navy transition-colors hover:bg-[#fff4a8]"
                      >
                        Start a project
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </motion.header>
    </>
  );
}