"use client";

import { STATUS } from "@/lib/status";
import type { Site } from "@/lib/types";
import { useUi } from "@/store/ui";

interface Props {
  sites: Site[];
  onPick: (site: Site) => void;
  onClose: () => void;
}

export default function ClusterPicker({ sites, onPick, onClose }: Props) {
  const setHoveredSiteId = useUi((s) => s.setHoveredSiteId);

  return (
    <div
      role="dialog"
      aria-label="Choose a site"
      className="w-56 overflow-hidden rounded-xl border border-white/10 bg-slate-950/90 text-left shadow-2xl backdrop-blur-md"
    >
      <div className="flex items-center justify-between border-b border-white/5 px-3 py-2">
        <span className="text-xs font-medium text-slate-200">
          {sites.length} sites here ·{" "}
          <span lang="ar" dir="rtl">
            اختر موقعًا
          </span>
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="rounded p-0.5 text-slate-400 hover:bg-white/10 hover:text-slate-200"
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden
          >
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      </div>
      <ul className="max-h-56 overflow-y-auto py-1">
        {sites.map((s) => (
          <li key={s.id}>
            <button
              type="button"
              onClick={() => onPick(s)}
              onMouseEnter={() => setHoveredSiteId(s.id)}
              onMouseLeave={() => setHoveredSiteId(null)}
              className="flex w-full items-center gap-2 px-3 py-1.5 text-xs text-slate-200 hover:bg-white/10 focus-visible:bg-white/10 focus-visible:outline-none"
            >
              <span
                className="h-2 w-2 shrink-0 rounded-full"
                style={{ background: STATUS[s.status].color }}
              />
              <span className="flex-1 truncate">{s.name}</span>
              <span className="tabular-nums text-slate-500">
                {s.capacityKw} kW
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
