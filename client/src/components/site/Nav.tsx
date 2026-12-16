
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUp, ArrowUpRight, Menu, X } from "lucide-react";
import { COMPANY, NAV_LINKS } from "@/lib/site";
import { Logo } from "./Logo";

const EASE = [0.16, 1, 0.3, 1] as const;

const NAVIGATION_LINKS = [
  {
    href: "#top",
    label: "Home",
    index: "01",
  },
  ...NAV_LINKS.map((link, index) => ({
    ...link,
    index: String(index + 2).padStart(2, "0"),
  })),
];

function BrandGlassPlaque() {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={false}
      whileHover={reduceMotion ? undefined : { y: -3, scale: 1.02 }}
      transition={{ duration: 0.45, ease: EASE }}
      className="geramia-glass-frame relative shrink-0 p-[2px] shadow-[0_12px_38px_rgba(0,0,0,0.4)]"
    >
      <div className="geramia-glass-surface relative flex min-h-[64px] items-center overflow-hidden px-5 py-2.5 sm:min-h-[70px] sm:px-6">
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,rgba(255,255,255,0.10),transparent_35%,rgba(139,201,245,0.07))]" />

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

        <div className="relative z-10">
          <Logo className="transition-transform duration-500 group-hover:scale-[1.03]" />
        </div>

        <span className="pointer-events-none absolute bottom-2.5 left-3.5 h-3 w-3 rounded-bl-sm border-b border-l border-glacier/60" />
        <span className="pointer-events-none absolute right-3.5 top-2.5 h-3 w-3 rounded-tr-sm border-r border-t border-glacier/60" />
      </div>
    </motion.div>
  );
}

export function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [showBackToHome, setShowBackToHome] = useState(false);
  const [open, setOpen] = useState(false);
  const reduceMotion = useReducedMotion();
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
      setShowBackToHome(window.scrollY > 400);
    };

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

  const returnToHome = () => {
    window.scrollTo({
      top: 0,
      behavior: reduceMotion ? "auto" : "smooth",
    });
  };

  return (
    <>
      <motion.header
        initial={reduceMotion ? false : { y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 1, ease: EASE, delay: 0.15 }}
        className={`fixed inset-x-0 top-0 z-50 transition-[background-color,backdrop-filter,border-color,padding] duration-500 ${
          scrolled
            ? "border-b border-glacier/15 bg-navy/85 py-2.5 shadow-lg shadow-black/10 backdrop-blur-xl"
            : "border-b border-transparent bg-transparent py-4"
        }`}
      >
        <div className="container mx-auto flex w-full items-center gap-3 px-3 sm:px-4 xl:gap-3">
          {/* Brand */}
          <a
            href="#top"
            aria-label="Geramia Construction — back to home"
            className="group shrink-0"
          >
            <BrandGlassPlaque />
          </a>

          {/* Desktop navigation */}
          <nav
            aria-label="Primary"
            className="hidden min-w-0 flex-1 items-center justify-center gap-1 xl:flex 2xl:gap-1.5"
          >
            {NAVIGATION_LINKS.map((link, index) => (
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
                whileHover={
                  reduceMotion ? undefined : { y: -3, scale: 1.035 }
                }
                whileTap={reduceMotion ? undefined : { scale: 0.96 }}
                className="group relative inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-white/20 bg-white/[0.16] px-2.5 py-2 font-mono text-[0.58rem] font-semibold uppercase tracking-[0.12em] text-white shadow-[0_4px_16px_rgba(0,0,0,0.12)] backdrop-blur-xl transition-all duration-300 hover:border-lemon/60 hover:bg-white/[0.25] hover:text-white 2xl:gap-2 2xl:px-3 2xl:text-[0.62rem]"
              >
                <span className="inline-flex h-[19px] min-w-[19px] items-center justify-center rounded-full border border-lemon/50 bg-lemon/20 px-1 text-[0.55rem] font-bold tracking-normal text-lemon">
                  {link.index}
                </span>

                <span>{link.label}</span>

                <motion.span
                  className="absolute inset-x-3 bottom-1 h-px origin-left bg-gradient-to-r from-lemon/60 via-[#fff4a8] to-lemon"
                  initial={{ scaleX: 0 }}
                  whileHover={{ scaleX: 1 }}
                  transition={{ duration: 0.35, ease: EASE }}
                />
              </motion.a>
            ))}
          </nav>

          {/* Contact and call to action */}
          <div className="ml-auto hidden shrink-0 items-center gap-2 xl:flex 2xl:gap-2.5">
            <a
              href="#contact"
              className="group inline-flex shrink-0 items-center gap-1.5 rounded-full border border-lemon/70 bg-lemon px-3 py-2.5 font-mono text-[0.61rem] font-bold uppercase tracking-[0.1em] text-navy shadow-[0_5px_20px_rgba(0,0,0,0.2)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#fff4a8] hover:bg-[#fff4a8] hover:shadow-[0_8px_25px_rgba(0,0,0,0.3)] 2xl:px-4 2xl:text-[0.66rem]"
            >
              <span>Start a project</span>
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>

            <a
              href={COMPANY.phoneHref}
              className="inline-flex shrink-0 items-center whitespace-nowrap rounded-full border border-lemon/45 bg-navy/65 px-3 py-2.5 font-mono text-[0.61rem] font-bold tracking-[0.04em] text-lemon shadow-[0_5px_18px_rgba(0,0,0,0.18)] backdrop-blur-xl transition-all duration-300 hover:border-lemon hover:bg-navy/85 2xl:px-3.5 2xl:text-[0.66rem]"
            >
              {COMPANY.phone}
            </a>
          </div>

          {/* Mobile and tablet menu */}
          <div ref={menuRef} className="relative ml-auto shrink-0 xl:hidden">
            <button
              type="button"
              onClick={() => setOpen((previous) => !previous)}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-haspopup="true"
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-glacier/25 bg-navy/75 text-white shadow-lg backdrop-blur-xl transition-colors hover:border-lemon hover:text-lemon"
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
                  className="mobile-menu-dropdown absolute right-0 top-[calc(100%+12px)] z-[80] w-[240px] max-w-[80vw] overflow-hidden rounded-[16px] border border-white/20 bg-[#0f172a]/85 shadow-[0_20px_60px_rgba(0,0,0,0.45)] backdrop-blur-2xl"
                >
                  <div className="border-b border-white/10 px-4 py-3">
                    <p className="font-mono text-[0.6rem] font-semibold uppercase tracking-[0.24em] text-lemon/90">
                      Navigation
                    </p>
                  </div>

                  <nav
                    aria-label="Mobile"
                    className="max-h-[min(65vh,28rem)] overflow-y-auto p-2"
                  >
                    {NAVIGATION_LINKS.map((link, index) => (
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
                        className="group flex items-center justify-between rounded-lg border border-transparent px-3 py-3 text-white/95 transition-all hover:border-white/10 hover:bg-white/[0.08] hover:text-lemon [text-shadow:0_1px_3px_rgba(0,0,0,0.8)]"
                      >
                        <span className="font-mono text-[0.7rem] font-semibold uppercase tracking-[0.1em]">
                          {link.label}
                        </span>

                        <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full border border-lemon/40 bg-lemon/15 px-1.5 font-mono text-[0.58rem] font-bold text-lemon">
                          {link.index}
                        </span>
                      </motion.a>
                    ))}
                  </nav>

                  <div className="space-y-3 border-t border-white/10 px-4 py-4">
                    <a
                      href={COMPANY.phoneHref}
                      className="block rounded-lg border border-lemon/30 bg-lemon/10 px-3 py-2.5 font-mono text-[0.7rem] font-bold text-lemon transition-colors hover:bg-lemon/20"
                    >
                      {COMPANY.phone}
                    </a>

                    <a
                      href={`mailto:${COMPANY.email}`}
                      className="block break-all font-mono text-[0.65rem] text-white/90 transition-colors hover:text-lemon [text-shadow:0_1px_3px_rgba(0,0,0,0.8)]"
                    >
                      {COMPANY.email}
                    </a>

                    <a
                      href="#contact"
                      onClick={() => setOpen(false)}
                      className="flex items-center justify-center gap-2 rounded-lg bg-lemon px-3 py-3 font-mono text-[0.66rem] font-bold uppercase tracking-[0.1em] text-navy shadow-lg transition-all hover:bg-[#fff4a8]"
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
      </motion.header>

      {/* Floating Back to Home button */}
      <AnimatePresence>
        {showBackToHome && (
          <motion.button
            type="button"
            onClick={returnToHome}
            aria-label="Back to home"
            title="Back to home"
            initial={
              reduceMotion ? false : { opacity: 0, y: 16, scale: 0.9 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.9 }}
            transition={{ duration: 0.25, ease: EASE }}
            whileHover={reduceMotion ? undefined : { y: -3, scale: 1.04 }}
            whileTap={reduceMotion ? undefined : { scale: 0.96 }}
            className="fixed bottom-6 right-5 z-40 inline-flex items-center gap-2 rounded-full border border-lemon/70 bg-navy/90 px-4 py-3 font-mono text-[0.65rem] font-bold uppercase tracking-[0.08em] text-lemon shadow-[0_8px_28px_rgba(0,0,0,0.35)] backdrop-blur-xl transition-colors hover:bg-lemon hover:text-navy sm:bottom-8 sm:right-8"
          >
            <ArrowUp className="h-4 w-4" />
            <span>Back to Home</span>
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
}