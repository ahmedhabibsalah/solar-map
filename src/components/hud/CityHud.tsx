"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useMapRoute } from "@/hooks/useMapRoute";
import { areasAr, areasEn, sitesAr, sitesEn } from "@/lib/i18n";
import { routes } from "@/lib/routes";
import { useAreas, useCity } from "@/store/data";
import { useUi } from "@/store/ui";

export default function CityHud() {
  const router = useRouter();
  const { cityId } = useMapRoute();
  const { city } = useCity(cityId);
  const { areas, status } = useAreas(cityId);
  const hoveredAreaId = useUi((s) => s.hoveredAreaId);
  const setHoveredAreaId = useUi((s) => s.setHoveredAreaId);
  const transitioning = useUi((s) => s.transitioning);
  const [open, setOpen] = useState(false);

  if (!city) return null;
  const count = areas?.features.length ?? 0;

  return (
    <div className="pointer-events-auto absolute left-3 top-3 w-64 max-w-[calc(100%-4.5rem)] overflow-hidden rounded-xl border border-white/10 bg-slate-950/75 shadow-xl backdrop-blur-md">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-3 px-3 py-2.5 text-left sm:cursor-default"
      >
        <span className="flex flex-col">
          <span className="text-sm font-semibold text-slate-50">
            {city.name}{" "}
            <span lang="ar" dir="rtl" className="font-medium text-slate-300">
              {city.nameAr}
            </span>
          </span>
          <span className="text-[11px] text-slate-400">
            {status === "error"
              ? "Couldn't load areas"
              : `${areasEn(count)} · `}
            {status !== "error" && (
              <span lang="ar" dir="rtl">
                {areasAr(count)}
              </span>
            )}
          </span>
        </span>
        <svg
          className={`shrink-0 text-slate-400 transition sm:hidden ${open ? "rotate-180" : ""}`}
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
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>

      <ul
        className={`${open ? "block" : "hidden"} max-h-[45vh] overflow-y-auto border-t border-white/5 py-1 sm:block`}
      >
        {status === "loading" &&
          Array.from({ length: 5 }, (_, i) => (
            <li
              key={i}
              className="mx-3 my-2 h-7 animate-pulse rounded bg-white/5"
            />
          ))}

        {areas?.features.map(({ properties: a }) => {
          const hovered = a.id === hoveredAreaId;
          return (
            <li key={a.id}>
              <button
                type="button"
                disabled={transitioning}
                onClick={() => router.push(routes.area(city.id, a.id))}
                onMouseEnter={() => setHoveredAreaId(a.id)}
                onMouseLeave={() => setHoveredAreaId(null)}
                onFocus={() => setHoveredAreaId(a.id)}
                onBlur={() => setHoveredAreaId(null)}
                className={`flex w-full items-center gap-2.5 px-3 py-1.5 text-left transition focus-visible:outline-none ${
                  hovered ? "bg-white/10" : "hover:bg-white/5"
                }`}
              >
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{
                    background: a.color,
                    boxShadow: `0 0 8px ${a.color}`,
                  }}
                />
                <span className="flex min-w-0 flex-1 items-baseline justify-between gap-2">
                  <span className="truncate text-xs font-medium text-slate-100">
                    {a.name}
                  </span>
                  <span
                    lang="ar"
                    dir="rtl"
                    className="truncate text-xs text-slate-400"
                  >
                    {a.nameAr}
                  </span>
                </span>
                <span
                  className="shrink-0 rounded-full bg-white/5 px-1.5 text-[10px] tabular-nums text-slate-400"
                  title={`${sitesEn(a.siteCount)} · ${sitesAr(a.siteCount)}`}
                >
                  {a.siteCount}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
