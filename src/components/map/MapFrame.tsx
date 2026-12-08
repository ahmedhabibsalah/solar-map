"use client";

import { useEffect, type ReactNode } from "react";
import { MotionConfig, motion } from "framer-motion";
import { useUi } from "@/store/ui";

export default function MapFrame({ children }: { children: ReactNode }) {
  const expanded = useUi((s) => s.expanded);
  const setExpanded = useUi((s) => s.setExpanded);
  const toggleExpanded = useUi((s) => s.toggleExpanded);

  useEffect(() => {
    if (!expanded) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [expanded]);

  return (
    // reducedMotion="user": framer-motion follows the OS "reduce motion" setting.
    <MotionConfig reducedMotion="user">
      {/* Placeholder reserves the card's height so content below doesn't jump. */}
      <div className="relative h-[65vh] min-h-[360px] w-full sm:h-[60vh]">
        {/* Backdrop */}
        <motion.div
          aria-hidden
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm"
          initial={false}
          animate={{ opacity: expanded ? 1 : 0 }}
          transition={{ duration: 0.25 }}
          style={{ pointerEvents: expanded ? "auto" : "none" }}
          onClick={() => setExpanded(false)}
        />

        <motion.section
          layout
          transition={{ type: "spring", stiffness: 260, damping: 32 }}
          role={expanded ? "dialog" : "region"}
          aria-modal={expanded || undefined}
          aria-label="Solar map"
          className={
            expanded
              ? "fixed inset-0 z-50 overflow-hidden bg-[#05070d] sm:inset-4 sm:rounded-2xl sm:border sm:border-white/10"
              : "absolute inset-0 overflow-hidden rounded-2xl border border-white/10 bg-[#05070d] shadow-2xl shadow-black/50"
          }
        >
          {children}

          <button
            type="button"
            onClick={toggleExpanded}
            aria-label={
              expanded ? "Exit full screen" : "Expand map to full screen"
            }
            aria-expanded={expanded}
            className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-slate-900/80 text-slate-200 backdrop-blur transition hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-sky-400"
          >
            {expanded ? <CollapseIcon /> : <ExpandIcon />}
          </button>
        </motion.section>
      </div>
    </MotionConfig>
  );
}

function ExpandIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
    </svg>
  );
}

function CollapseIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7" />
    </svg>
  );
}
