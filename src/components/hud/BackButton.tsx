"use client";

import { useBackNavigation } from "@/hooks/useBackNavigation";
import { useUi } from "@/store/ui";

export default function BackButton() {
  const goBack = useBackNavigation();
  const transitioning = useUi((s) => s.transitioning);

  return (
    <button
      type="button"
      onClick={goBack}
      disabled={transitioning}
      className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-sky-400 disabled:opacity-50"
    >
      <svg
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        <path d="M15 18l-6-6 6-6" />
      </svg>
      <span>Back</span>
      <span aria-hidden className="text-slate-500">
        ·
      </span>
      <span lang="ar" dir="rtl">
        رجوع
      </span>
      <kbd className="ml-1 hidden rounded border border-white/15 px-1 text-[10px] text-slate-400 sm:inline">
        Esc
      </kbd>
    </button>
  );
}
