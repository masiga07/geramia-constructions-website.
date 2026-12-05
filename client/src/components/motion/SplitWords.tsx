import { motion, useReducedMotion } from "framer-motion";

type SplitWordsProps = {
  text: string;
  className?: string;
  wordClassName?: string;
  delay?: number;
  stagger?: number;
  /** Render immediately on mount instead of waiting for the viewport. */
  immediate?: boolean;
};

const EASE = [0.16, 1, 0.3, 1] as const;

/**
 * Headline animation: each word rises out of its own mask. The mask keeps the
 * baseline stable so multi-line headings do not jump during the reveal.
 */
export function SplitWords({
  text,
  className,
  wordClassName,
  delay = 0,
  stagger = 0.055,
  immediate = false,
}: SplitWordsProps) {
  const reduceMotion = useReducedMotion();
  const words = text.split(" ");

  if (reduceMotion) {
    return <span className={className}>{text}</span>;
  }

  return (
    <motion.span
      className={className}
      initial="hidden"
      {...(immediate ? { animate: "show" } : { whileInView: "show", viewport: { once: true, margin: "-8% 0px" } })}
      variants={{
        hidden: {},
        show: { transition: { staggerChildren: stagger, delayChildren: delay } },
      }}
      aria-label={text}
    >
      {words.map((word, index) => (
        <span
          key={`${word}-${index}`}
          className="inline-block overflow-hidden align-bottom pb-[0.12em] -mb-[0.12em]"
          aria-hidden
        >
          <motion.span
            className={`inline-block will-change-transform ${wordClassName ?? ""}`}
            variants={{
              hidden: { y: "118%", opacity: 0 },
              show: { y: "0%", opacity: 1, transition: { duration: 1, ease: EASE } },
            }}
          >
            {word}
            {index < words.length - 1 ? "\u00A0" : ""}
          </motion.span>
        </span>
      ))}
    </motion.span>
  );
}
