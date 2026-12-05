import { MARQUEE_ITEMS } from "@/lib/site";

function Row({
  items,
  reverse = false,
  variant = "solid",
}: {
  items: readonly string[];
  reverse?: boolean;
  variant?: "solid" | "outline";
}) {
  const doubled = [...items, ...items, ...items, ...items];

  return (
    <div className="flex w-max">
      <div
        className={`flex w-max shrink-0 items-center ${
          reverse ? "animate-marquee-reverse" : "animate-marquee"
        }`}
      >
        {doubled.map((item, index) => (
          <span key={`${item}-${index}`} className="flex items-center">
            <span
              className={
                variant === "solid"
                  ? "whitespace-nowrap font-display text-[1.35rem] font-semibold uppercase tracking-tight text-navy sm:text-[1.75rem]"
                  : "whitespace-nowrap font-display text-[1.35rem] font-semibold uppercase tracking-tight text-stroke-glacier sm:text-[1.75rem]"
              }
            >
              {item}
            </span>
            <span
              className={`mx-6 text-[0.9rem] ${variant === "solid" ? "text-navy/50" : "text-lemon/70"}`}
              aria-hidden="true"
            >
              ✳
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}

export function Marquee() {
  return (
    <div className="relative z-20 -mt-px overflow-hidden border-y border-lemon/50 bg-[linear-gradient(110deg,#c9bb25_0%,#f0e34d_24%,#fff7b0_48%,#fbf36f_62%,#c9bb25_100%)] bg-[length:200%_auto] animate-shimmer py-3">
      <div className="marquee-mask overflow-hidden">
        <Row items={MARQUEE_ITEMS} />
      </div>
    </div>
  );
}

export function MarqueeOutline() {
  return (
    <div className="overflow-hidden border-y border-glacier/12 bg-navy-700 py-4">
      <div className="marquee-mask overflow-hidden">
        <Row items={MARQUEE_ITEMS} reverse variant="outline" />
      </div>
    </div>
  );
}
