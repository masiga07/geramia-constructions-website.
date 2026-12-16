
import { ArrowUp } from "lucide-react";
import { SiTiktok } from "react-icons/si";
import {
  FaWhatsapp,
  FaLinkedin,
  FaFacebookF,
} from "react-icons/fa";
import { COMPANY, NAV_LINKS, SERVICES } from "@/lib/site";
import { Reveal } from "@/components/motion/Reveal";
import { Logo } from "./Logo";

const SOCIAL_LINKS = {
  tiktok: "https://www.tiktok.com/@geramia_01",
  whatsapp: "https://wa.me/254713812404",
  linkedin: "https://www.linkedin.com/in/gerald-kabanya.28167a229/",
  facebook: "https://www.facebook.com/share/r/1CYg3qiLZb/",
};

export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-glacier/12 bg-navy">
      <div className="mx-auto max-w-7xl px-6 py-16 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">

          {/* Company information */}
          <Reveal>
            <div className="max-w-sm">
              <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur-sm">
                <Logo />

                <p className="mt-5 text-sm leading-7 text-glacier/70">
                  {COMPANY.tagline}
                </p>

                <div className="mt-6 flex items-center gap-2 text-xs text-glacier/60">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-lemon" />
                  Building with quality · taking enquiries
                </div>
              </div>

              {/* Social links */}
              <div className="mt-8">
                <h3 className="text-sm font-semibold text-white">
                  Connect with us
                </h3>

                <div className="mt-4 flex items-center gap-3">
                  <a
                    href={SOCIAL_LINKS.tiktok}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Visit Geramia Construction on TikTok"
                    title="TikTok"
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-black text-white shadow-md transition-transform hover:-translate-y-1"
                  >
                    <SiTiktok className="h-5 w-5" />
                  </a>

                  <a
                    href={SOCIAL_LINKS.whatsapp}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Contact Geramia Construction on WhatsApp"
                    title="WhatsApp"
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-[#25D366] text-white shadow-md transition-transform hover:-translate-y-1"
                  >
                    <FaWhatsapp className="h-6 w-6" />
                  </a>

                  <a
                    href={SOCIAL_LINKS.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Visit Gerald Kabanya on LinkedIn"
                    title="LinkedIn"
                    className="flex h-11 w-11 items-center justify-center rounded-full bg-[#0A66C2] text-white shadow-md transition-transform hover:-translate-y-1"
                  >
                    <FaLinkedin className="h-5 w-5" />
                  </a>

                  <a
                    href={SOCIAL_LINKS.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Visit Geramia Construction on Facebook"
                    title="Facebook"
                    className="flex h-11 w-11 items-center justify-center rounded-full bg-[#1877F2] text-white shadow-md transition-transform hover:-translate-y-1"
                  >
                    <FaFacebookF className="h-5 w-5" />
                  </a>
                </div>
              </div>
            </div>
          </Reveal>

          {/* Navigation */}
          <Reveal>
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
                Navigation
              </h3>

              <ul className="mt-6 space-y-4">
                {NAV_LINKS.map((link) => (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      className="text-sm text-glacier/65 transition-colors hover:text-lemon"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>

          {/* Contact */}
          <Reveal>
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
                Contact
              </h3>

              <ul className="mt-6 space-y-4">
                <li>
                  <a
                    href={`mailto:${COMPANY.email}`}
                    className="break-all text-sm text-glacier/65 transition-colors hover:text-lemon"
                  >
                    {COMPANY.email}
                  </a>
                </li>

                <li>
                  <a
                    href={COMPANY.phoneHref}
                    className="text-sm text-glacier/65 transition-colors hover:text-lemon"
                  >
                    {COMPANY.phone}
                  </a>
                </li>

                <li className="text-sm leading-6 text-glacier/65">
                  {COMPANY.office}
                </li>
              </ul>

              <div className="mt-6 space-y-3">
                <a
                  href="/privacy-policy"
                  className="block text-sm text-glacier/65 transition-colors hover:text-lemon"
                >
                  Privacy Policy
                </a>

                <a
                  href="/health-and-safety"
                  className="block text-sm text-glacier/65 transition-colors hover:text-lemon"
                >
                  Health & Safety
                </a>
              </div>
            </div>
          </Reveal>

          {/* Services - rightmost column */}
          <Reveal>
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
                Our Services
              </h3>

              <ul className="mt-6 space-y-4">
                {SERVICES.map((service) => (
                  <li key={service.title}>
                    <a
                      href="#services"
                      className="text-sm text-glacier/65 transition-colors hover:text-lemon"
                    >
                      {service.title}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>

        </div>

        {/* Brand statement */}
        <Reveal>
          <div className="relative mt-20 overflow-hidden border-t border-white/10 pt-12">
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden">
              <span className="select-none whitespace-nowrap text-[clamp(5rem,17vw,15rem)] font-black tracking-tighter text-white/[0.025]">
                GERAMIA
              </span>
            </div>

            <div className="relative flex flex-col items-center text-center">
              <h2 className="bg-gradient-to-b from-white via-white/80 to-white/20 bg-clip-text text-5xl font-black tracking-tight text-transparent sm:text-7xl">
                GERAMIA
              </h2>

              <p className="mt-4 text-xs font-semibold uppercase tracking-[0.3em] text-lemon">
                Built on Trust, Driven by Quality.
              </p>
            </div>
          </div>
        </Reveal>

        {/* Copyright and developer attribution */}
        <div className="mt-12 flex flex-col items-center justify-between gap-5 border-t border-white/10 pt-8 text-center sm:flex-row sm:text-left">
          <div className="space-y-2">
            <p className="text-xs leading-6 text-glacier/50">
              © 2026 Geramia Constructions Ltd. All Rights Reserved.
            </p>

            <p className="text-xs leading-6 text-glacier/40">
              Website designed & developed by{" "}
              <span className="font-medium text-glacier/65">
                Samuel Masiga.
              </span>
            </p>
          </div>

          <a
            href="#top"
            className="group flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-glacier/60 transition-colors hover:text-lemon"
          >
            Back to top

            <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 transition-all group-hover:border-lemon group-hover:bg-lemon group-hover:text-navy">
              <ArrowUp className="h-4 w-4" />
            </span>
          </a>
        </div>
      </div>
    </footer>
  );
}