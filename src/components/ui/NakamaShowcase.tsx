import { motion } from "motion/react";
import { usePrefersReducedMotion } from "../../hooks/usePrefersReducedMotion";
import { nakamaShowcase } from "../../data/content";
import { entranceVariants, staggerContainer } from "../../lib/motion";
import SpotlightCard from "../reactbits/SpotlightCard";
import ChatDemo from "./ChatDemo";
import Tag from "./Tag";

const viewport = { once: true, amount: 0.2 } as const;

export default function NakamaShowcase() {
  const reducedMotion = usePrefersReducedMotion();
  const item = entranceVariants("fade", reducedMotion);
  const { eyebrow, title, tagline, summary, features, tags, demo } = nakamaShowcase;

  return (
    <SpotlightCard className="mb-8 p-6 md:p-10">
      {/* Slow ember glow behind the card content. */}
      {!reducedMotion && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-ember/20 blur-3xl"
          animate={{ scale: [1, 1.25, 1], opacity: [0.5, 0.9, 0.5] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        />
      )}

      <div className="relative grid items-center gap-10 lg:grid-cols-[1.1fr_1fr]">
        <motion.div variants={staggerContainer} initial="hidden" whileInView="visible" viewport={viewport}>
          <motion.p variants={item} className="font-mono text-xs uppercase tracking-[0.2em] text-ember">
            {eyebrow}
          </motion.p>
          <motion.h3 variants={item} className="mt-3 text-3xl font-semibold text-ink md:text-4xl">
            {title}
          </motion.h3>
          <motion.p variants={item} className="mt-1 text-ember-soft">
            {tagline}
          </motion.p>
          <motion.p variants={item} className="mt-4 text-sm leading-relaxed text-muted md:text-base">
            {summary}
          </motion.p>

          <motion.ul variants={staggerContainer} className="mt-6 grid gap-4 sm:grid-cols-2">
            {features.map((feature) => (
              <motion.li
                key={feature.title}
                variants={item}
                whileHover={reducedMotion ? undefined : { x: 4 }}
                className="border-l-2 border-ember/50 pl-3"
              >
                <h4 className="text-sm font-medium text-ink">{feature.title}</h4>
                <p className="mt-1 text-xs leading-relaxed text-muted">{feature.body}</p>
              </motion.li>
            ))}
          </motion.ul>

          <motion.ul variants={item} className="mt-6 flex flex-wrap gap-2" aria-label={`${title} technologies`}>
            {tags.map((tag) => (
              <Tag key={tag} label={tag} />
            ))}
          </motion.ul>
        </motion.div>

        <motion.div
          initial={reducedMotion ? { opacity: 0 } : { opacity: 0, x: 40, rotate: 2 }}
          whileInView={{ opacity: 1, x: 0, rotate: 0 }}
          viewport={viewport}
          transition={{ type: "spring", stiffness: 90, damping: 18 }}
        >
          <ChatDemo lines={demo} />
        </motion.div>
      </div>
    </SpotlightCard>
  );
}
