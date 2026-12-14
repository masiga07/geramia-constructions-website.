
import type { ReactNode } from "react";
import { Reveal } from "@/components/motion/Reveal";
import { SplitWords } from "@/components/motion/SplitWords";

type SectionHeadingProps = {
  index: string;
  label: string;
  title: string;
  accent?: string;
  description?: ReactNode;
  className?: string;
  align?: "left" | "between";
};

const SECTION_LABELS: Record<string, string> = {
  "01": "Practice",
  "02": "Services",
  "03": "Projects",
  "04": "Gallery",
  "05": "Process",
  "06": "Contact",
};

export function SectionHeading({
  index,
  label,
  title,
  accent,
  description,
  className = "",
  align = "between",
}: SectionHeadingProps) {
  const correctedLabel = SECTION_LABELS[index] ?? label;

  return (
    <div className={className}>
      <Reveal direction="up" distance={18}>
        <div className="flex items-center gap-4 font-mono text-[0.62rem] uppercase tracking-[0.28em] text-glacier/55">
          <span className="text-lemon">{index}</span>
          <span className="h-px w-10 bg-lemon/40" />
          <span>{correctedLabel}</span>
          <span className="hairline hidden h-px flex-1 sm:block" />
        </div>
      </Reveal>

      <div
        className={
          align === "between"
            ? "mt-6 grid gap-6 lg:grid-cols-12 lg:items-end"
            : "mt-6 max-w-3xl"
        }
      >
        <h2 className="font-display text-[clamp(2rem,4.6vw,3.9rem)] font-semibold leading-[0.98] tracking-[-0.03em] text-glacier-soft lg:col-span-8">
          <SplitWords text={title} stagger={0.045} />
          {accent ? (
            <>
              {" "}
              <SplitWords
                text={accent}
                stagger={0.045}
                className="text-lemon"
              />
            </>
          ) : null}
        </h2>

        {description ? (
          <div className="text-sm leading-relaxed text-[#DCE4EE]/90 lg:col-span-4">
            {description}
          </div>
        ) : null}
      </div>
    </div>
  );
}
