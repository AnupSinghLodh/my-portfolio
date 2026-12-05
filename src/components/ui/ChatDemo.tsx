import { AnimatePresence, motion, useInView } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { usePrefersReducedMotion } from "../../hooks/usePrefersReducedMotion";

export type ChatLine = { readonly from: "customer" | "bot" | "agent" | "system"; readonly text: string };

type ChatDemoProps = { lines: readonly ChatLine[] };

const STEP_MS = 1700;
const TYPING_MS = 900;
const RESTART_MS = 3200;

const bubbleStyles: Record<ChatLine["from"], string> = {
  customer: "ml-auto rounded-br-sm bg-ember text-bg",
  bot: "mr-auto rounded-bl-sm border border-line bg-white/[0.04] text-ink",
  agent: "mr-auto rounded-bl-sm border border-cool/40 bg-cool/10 text-ink",
  system: "mx-auto bg-transparent font-mono text-[11px] text-muted",
};

const senderLabel: Record<ChatLine["from"], string> = {
  customer: "Customer",
  bot: "Bot",
  agent: "Agent",
  system: "",
};

function TypingDots() {
  return (
    <motion.div
      className="mr-auto flex w-14 items-center justify-center gap-1 rounded-2xl rounded-bl-sm border border-line bg-white/[0.04] px-3 py-3"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, transition: { duration: 0.15 } }}
      aria-hidden="true"
    >
      {[0, 1, 2].map((dot) => (
        <motion.span
          key={dot}
          className="h-1.5 w-1.5 rounded-full bg-muted"
          animate={{ y: [0, -4, 0], opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 0.9, repeat: Infinity, delay: dot * 0.15 }}
        />
      ))}
    </motion.div>
  );
}

/** A looping, illustrative chat transcript. It only plays while on screen. */
export default function ChatDemo({ lines }: ChatDemoProps) {
  const reducedMotion = usePrefersReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.3 });
  const [shown, setShown] = useState(reducedMotion ? lines.length : 0);
  const [typing, setTyping] = useState(false);

  useEffect(() => {
    if (reducedMotion) {
      setShown(lines.length);
      setTyping(false);
      return;
    }
    if (!inView) return;

    const timers: ReturnType<typeof setTimeout>[] = [];
    if (shown >= lines.length) {
      timers.push(setTimeout(() => setShown(0), RESTART_MS));
    } else {
      const next = lines[shown];
      const replies = next.from === "bot" || next.from === "agent";
      const delay = shown === 0 ? 500 : STEP_MS;
      if (replies) {
        timers.push(setTimeout(() => setTyping(true), delay - TYPING_MS));
      }
      timers.push(
        setTimeout(() => {
          setTyping(false);
          setShown((count) => count + 1);
        }, delay)
      );
    }
    return () => timers.forEach(clearTimeout);
  }, [inView, shown, lines, reducedMotion]);

  const visible = lines.slice(0, shown);

  return (
    <div
      ref={ref}
      className="relative overflow-hidden rounded-2xl border border-line bg-bg/80 shadow-[0_30px_80px_-40px_rgba(255,111,55,0.45)]"
      role="img"
      aria-label="Animated example of a customer chatting with a bot, then a support agent"
    >
      <div className="flex items-center justify-between border-b border-line px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2.5 w-2.5">
            {!reducedMotion && (
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cool opacity-60" />
            )}
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-cool" />
          </span>
          <span className="text-sm font-medium text-ink">Support chat</span>
        </div>
        <FlowTrack reducedMotion={reducedMotion} />
      </div>

      <div className="flex h-80 flex-col justify-end gap-2.5 overflow-hidden p-4" aria-hidden="true">
        <AnimatePresence initial={false} mode="popLayout">
          {visible.map((line, index) => (
            <motion.div
              key={`${index}-${line.text}`}
              layout={!reducedMotion}
              initial={reducedMotion ? false : { opacity: 0, y: 16, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.2 } }}
              transition={{ type: "spring", stiffness: 260, damping: 22 }}
              className={`max-w-[82%] rounded-2xl px-3.5 py-2 text-sm leading-snug ${bubbleStyles[line.from]}`}
            >
              {senderLabel[line.from] && line.from !== "customer" && (
                <span className={`mb-0.5 block text-[10px] font-semibold uppercase tracking-wider ${line.from === "agent" ? "text-cool" : "text-ember-soft"}`}>
                  {senderLabel[line.from]}
                </span>
              )}
              {line.text}
            </motion.div>
          ))}
          {typing && <TypingDots key="typing" />}
        </AnimatePresence>
      </div>
    </div>
  );
}

/** Customer → Bot → Agent, with a pulse travelling along the handoff path. */
function FlowTrack({ reducedMotion }: { reducedMotion: boolean }) {
  const nodes = ["Customer", "Bot", "Agent"];
  return (
    <div className="hidden items-center gap-1.5 font-mono text-[10px] text-muted sm:flex">
      {nodes.map((node, index) => (
        <span key={node} className="flex items-center gap-1.5">
          <span>{node}</span>
          {index < nodes.length - 1 && (
            <span className="relative block h-px w-6 overflow-hidden bg-line">
              {!reducedMotion && (
                <motion.span
                  className="absolute top-0 h-px w-2 bg-ember"
                  animate={{ left: ["-25%", "100%"] }}
                  transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut", delay: index * 0.7 }}
                />
              )}
            </span>
          )}
        </span>
      ))}
    </div>
  );
}
