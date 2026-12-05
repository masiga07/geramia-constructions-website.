
import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  Clock,
  Mail,
  MapPin,
  Phone,
} from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import { BUDGETS, COMPANY, PROJECT_TYPES } from "@/lib/site";
import { Reveal } from "@/components/motion/Reveal";
import { SectionHeading } from "./SectionHeading";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

type FormState = {
  name: string;
  email: string;
  phoneNumber: string;
  company: string;
  type: string;
  budget: string;
  message: string;
};

const EMPTY: FormState = {
  name: "",
  email: "",
  phoneNumber: "",
  company: "",
  type: PROJECT_TYPES[0],
  budget: BUDGETS[1],
  message: "",
};

const WHATSAPP_LINK =
  "https://wa.me/254713812404?text=Hello%20Geramia%20Constructions%2C%20I%27d%20like%20to%20make%20a%20project%20enquiry.";

const fieldClass =
  "w-full appearance-none rounded-xl border border-glacier/15 bg-ink/35 px-4 pb-3 pt-3 text-sm text-glacier-soft transition-colors duration-300 placeholder:text-glacier/30 focus:border-lemon/70 focus:bg-ink/55 focus:outline-none focus:ring-1 focus:ring-lemon/20";

const labelClass =
  "block font-mono text-[0.55rem] uppercase tracking-[0.24em] text-glacier/55";

export function Contact() {
  const [form, setForm] = useState<FormState>(EMPTY);
  const [errors, setErrors] = useState<
    Partial<Record<keyof FormState, string>>
  >({});
  const [submitted, setSubmitted] = useState(false);

  const createEnquiry = trpc.enquiries.create.useMutation({
    onError: (error) => {
      toast.error(
        error.message || "Unable to send your enquiry. Please try again.",
      );
    },
  });

  const update =
    (key: keyof FormState) =>
    (
      event: ChangeEvent<
        HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
      >,
    ) => {
      setForm((current) => ({
        ...current,
        [key]: event.target.value,
      }));

      setErrors((current) => ({
        ...current,
        [key]: undefined,
      }));
    };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nextErrors: Partial<Record<keyof FormState, string>> = {};

    if (form.name.trim().length < 2) {
      nextErrors.name = "Please tell us your name.";
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) {
      nextErrors.email = "A valid email address is needed to reply.";
    }

    if (
      form.phoneNumber.trim() &&
      !/^\+?[0-9\s()-]{7,30}$/.test(form.phoneNumber.trim())
    ) {
      nextErrors.phoneNumber = "Please enter a valid phone number.";
    }

    if (form.message.trim().length < 12) {
      nextErrors.message = "A sentence or two about the project, please.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    try {
      await createEnquiry.mutateAsync({
        name: form.name.trim(),
        email: form.email.trim(),
        phoneNumber: form.phoneNumber.trim() || undefined,
        company: form.company.trim() || undefined,
        projectType: form.type,
        budget: form.budget || undefined,
        message: form.message.trim(),
      });

      setSubmitted(true);
    } catch {
      // The mutation's onError callback displays the error to the user.
    }
  };

  const details = [
    {
      icon: Mail,
      label: "Email",
      value: COMPANY.email,
      href: `mailto:${COMPANY.email}`,
    },
    {
      icon: Phone,
      label: "Telephone",
      value: COMPANY.phone,
      href: COMPANY.phoneHref,
    },
    {
      icon: MapPin,
      label: "Head Office",
      value: COMPANY.office,
    },
    {
      icon: Clock,
      label: "Hours",
      value: COMPANY.hours,
    },
  ];

  return (
    <section
      id="contact"
      className="relative overflow-hidden bg-ink py-24 sm:py-32"
    >
      <div className="container relative">
        <SectionHeading
          index="06"
          label="Enquiries"
          title="Tell us what you're"
          accent="building."
          description={
            <p>
              Send drawings, a site address, or a paragraph. Our
              pre-construction team answers every enquiry within one working
              day — including the ones we have to decline.
            </p>
          }
        />

        <div className="mt-16 grid gap-8 lg:grid-cols-12 lg:gap-8">
          <div className="space-y-6 lg:col-span-5">
            <Reveal>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                {details.map(({ icon: Icon, label, value, href }) => (
                  <div
                    key={label}
                    className="glass-card flex items-start gap-4 p-5"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-lemon/25 bg-lemon/10">
                      <Icon className="h-4 w-4 text-lemon" />
                    </span>

                    <div className="min-w-0">
                      <p className={labelClass}>{label}</p>
                      {href ? (
                        <a
                          href={href}
                          className="mt-1.5 block break-words text-[0.95rem] text-glacier-soft transition-colors duration-300 hover:text-lemon"
                        >
                          {value}
                        </a>
                      ) : (
                        <p className="mt-1.5 break-words text-[0.95rem] leading-relaxed text-glacier-soft">
                          {value}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </Reveal>

            <Reveal delay={0.05}>
              <a
                href={WHATSAPP_LINK}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Chat with Geramia Construction on WhatsApp"
                className="flex items-center justify-between gap-4 rounded-2xl border border-[#25D366]/30 bg-[#25D366]/10 p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[#25D366] hover:bg-[#25D366]/15"
              >
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#25D366] text-white">
                    <FaWhatsapp className="h-7 w-7" />
                  </div>

                  <div>
                    <p className="font-mono text-[0.55rem] uppercase tracking-[0.2em] text-glacier/55">
                      Prefer WhatsApp?
                    </p>
                    <p className="mt-1 text-sm font-semibold text-glacier-soft">
                      Chat with our team
                    </p>
                    <p className="mt-1 text-xs text-glacier/55">
                      +254 713 812404
                    </p>
                  </div>
                </div>

                <ArrowUpRight className="h-5 w-5 shrink-0 text-[#25D366]" />
              </a>
            </Reveal>

            <Reveal delay={0.1}>
              <div className="glass-card relative p-6">
                <div className="absolute left-0 top-6 h-10 w-1 rounded-r-full bg-lemon" />

                <p className="font-mono text-[0.55rem] uppercase tracking-[0.24em] text-lemon">
                  New enquiries
                </p>

                <p className="mt-3 text-sm leading-relaxed text-glacier/65">
                  "We welcome project enquiries from KSh 200,000, as well as
                  tender invitations and requests for proposals. Project
                  timelines and material arrangements are agreed according to
                  each project's scope and requirements."
                </p>
              </div>
            </Reveal>
          </div>

          <div className="lg:col-span-6 lg:col-start-7">
            <Reveal delay={0.05}>
              <div className="glass-card p-5 sm:p-6">
                <AnimatePresence mode="wait">
                  {submitted ? (
                    <motion.div
                      key="success"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{
                        duration: 0.6,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className="flex min-h-[26rem] flex-col justify-center"
                    >
                      <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-lemon/50 bg-lemon/10">
                        <Check className="h-6 w-6 text-lemon" />
                      </span>

                      <h3 className="mt-6 font-display text-2xl font-semibold text-glacier-soft">
                        Enquiry received
                      </h3>

                      <p className="mt-3 max-w-sm text-sm leading-relaxed text-glacier/65">
                        Thank you for your interest in Geramia Construction
                        Ltd. Your enquiry has been received. For urgent
                        enquiries, please call{" "}
                        <a
                          href={COMPANY.phoneHref}
                          className="text-lemon hover:underline"
                        >
                          {COMPANY.phone}
                        </a>
                        .
                      </p>

                      <div className="mt-6 rounded-xl border border-glacier/10 bg-ink/30 p-5 font-mono text-[0.58rem] uppercase leading-relaxed tracking-[0.16em] text-glacier/50">
                        <p>Ref: GER-{String(Date.now()).slice(-6)}</p>
                        <p className="mt-2">
                          {form.type} · {form.budget}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setSubmitted(false);
                          setForm(EMPTY);
                          setErrors({});
                        }}
                        className="mt-8 self-start rounded-full border border-lemon/50 px-5 py-3 font-mono text-[0.62rem] uppercase tracking-[0.2em] text-lemon transition-colors hover:bg-lemon hover:text-navy"
                      >
                        Send another enquiry
                      </button>
                    </motion.div>
                  ) : (
                    <motion.form
                      key="form"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.4 }}
                      onSubmit={handleSubmit}
                      noValidate
                      className="space-y-7"
                    >
                      <div className="mb-2">
                        <p className="font-mono text-[0.58rem] uppercase tracking-[0.24em] text-lemon">
                          Project enquiry form
                        </p>
                        <h3 className="mt-2 font-display text-2xl font-semibold text-glacier-soft">
                          Let's discuss your project
                        </h3>
                      </div>

                      <div className="grid gap-6 sm:grid-cols-2">
                        <div>
                          <label className={labelClass} htmlFor="name">
                            Your name *
                          </label>
                          <input
                            id="name"
                            name="name"
                            autoComplete="name"
                            value={form.name}
                            onChange={update("name")}
                            placeholder="Alex Mercer"
                            className={`mt-2 ${fieldClass}`}
                            aria-invalid={Boolean(errors.name)}
                          />
                          {errors.name && (
                            <p className="mt-2 font-mono text-[0.55rem] tracking-[0.1em] text-lemon-bright">
                              {errors.name}
                            </p>
                          )}
                        </div>

                        <div>
                          <label className={labelClass} htmlFor="email">
                            Email *
                          </label>
                          <input
                            id="email"
                            name="email"
                            type="email"
                            autoComplete="email"
                            value={form.email}
                            onChange={update("email")}
                            placeholder="alex@company.co.ke"
                            className={`mt-2 ${fieldClass}`}
                            aria-invalid={Boolean(errors.email)}
                          />
                          {errors.email && (
                            <p className="mt-2 font-mono text-[0.55rem] tracking-[0.1em] text-lemon-bright">
                              {errors.email}
                            </p>
                          )}
                        </div>

                        <div>
                          <label className={labelClass} htmlFor="phoneNumber">
                            Mobile phone (optional)
                          </label>
                          <input
                            id="phoneNumber"
                            name="phoneNumber"
                            type="tel"
                            autoComplete="tel"
                            value={form.phoneNumber}
                            onChange={update("phoneNumber")}
                            placeholder="+254 7XX XXX XXX"
                            className={`mt-2 ${fieldClass}`}
                            aria-invalid={Boolean(errors.phoneNumber)}
                          />
                          {errors.phoneNumber && (
                            <p className="mt-2 font-mono text-[0.55rem] tracking-[0.1em] text-lemon-bright">
                              {errors.phoneNumber}
                            </p>
                          )}
                        </div>

                        <div>
                          <label className={labelClass} htmlFor="company">
                            Company
                          </label>
                          <input
                            id="company"
                            name="company"
                            autoComplete="organization"
                            value={form.company}
                            onChange={update("company")}
                            placeholder="Optional"
                            className={`mt-2 ${fieldClass}`}
                          />
                        </div>

                        <div className="relative">
                          <label className={labelClass} htmlFor="type">
                            Project type
                          </label>
                          <select
                            id="type"
                            name="type"
                            value={form.type}
                            onChange={update("type")}
                            className={`mt-2 ${fieldClass}`}
                          >
                            {PROJECT_TYPES.map((type) => (
                              <option
                                key={type}
                                value={type}
                                className="bg-navy text-glacier-soft"
                              >
                                {type}
                              </option>
                            ))}
                          </select>
                          <ChevronDown className="pointer-events-none absolute bottom-4 right-4 h-3.5 w-3.5 text-glacier/50" />
                        </div>

                        <div className="relative">
                          <label className={labelClass} htmlFor="budget">
                            Budget range
                          </label>
                          <select
                            id="budget"
                            name="budget"
                            value={form.budget}
                            onChange={update("budget")}
                            className={`mt-2 ${fieldClass}`}
                          >
                            {BUDGETS.map((budget) => (
                              <option
                                key={budget}
                                value={budget}
                                className="bg-navy text-glacier-soft"
                              >
                                {budget}
                              </option>
                            ))}
                          </select>
                          <ChevronDown className="pointer-events-none absolute bottom-4 right-4 h-3.5 w-3.5 text-glacier/50" />
                        </div>
                      </div>

                      <div>
                        <label className={labelClass} htmlFor="message">
                          The project *
                        </label>
                        <textarea
                          id="message"
                          name="message"
                          rows={4}
                          value={form.message}
                          onChange={update("message")}
                          placeholder="Location, scale, stage you're at, and when you need to start on site."
                          className={`mt-2 resize-none ${fieldClass}`}
                          aria-invalid={Boolean(errors.message)}
                        />
                        {errors.message && (
                          <p className="mt-2 font-mono text-[0.55rem] tracking-[0.1em] text-lemon-bright">
                            {errors.message}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                        <p className="max-w-[19rem] font-mono text-[0.52rem] uppercase leading-relaxed tracking-[0.16em] text-glacier/45">
                          Your project information is used to respond to your
                          enquiry. No mailing list.
                        </p>

                        <button
                          type="submit"
                          disabled={createEnquiry.isPending}
                          className="group relative inline-flex items-center gap-3 overflow-hidden rounded-full bg-lemon px-7 py-4 font-mono text-[0.68rem] uppercase tracking-[0.2em] text-navy transition-all duration-300 hover:shadow-lg hover:shadow-lemon/15 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          <span className="absolute inset-0 -translate-x-full bg-glacier-soft transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0" />
                          <span className="relative z-10">
                            {createEnquiry.isPending
                              ? "Sending..."
                              : "Send enquiry"}
                          </span>
                          <ArrowUpRight className="relative z-10 h-4 w-4 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" />
                        </button>

                        <p className="mt-2 w-full max-w-md text-xs leading-relaxed text-glacier/45">
                          By submitting this form, you acknowledge that your
                          information will be used to review and respond to
                          your project enquiry. Our Privacy Policy will be
                          available before the website launches.
                        </p>
                      </div>
                    </motion.form>
                  )}
                </AnimatePresence>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}