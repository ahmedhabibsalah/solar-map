"use client";

import { useRouter } from "next/navigation";
import { useMapRoute } from "@/hooks/useMapRoute";
import { sitesAr, sitesEn } from "@/lib/i18n";
import { routes } from "@/lib/routes";
import { STATUS } from "@/lib/status";
import { useAreas, useSites } from "@/store/data";
import { useUi } from "@/store/ui";
import BackButton from "./BackButton";
import HudCard, { HudMessage } from "./HudCard";

export default function AreaHud() {
  const router = useRouter();
  const { cityId, areaId } = useMapRoute();
  const { areas, status } = useAreas(cityId);
  const { sites, status: sitesStatus, error } = useSites(areaId);
  const hoveredSiteId = useUi((s) => s.hoveredSiteId);
  const setHoveredSiteId = useUi((s) => s.setHoveredSiteId);
  const transitioning = useUi((s) => s.transitioning);
  const area = areas?.features.find(
    (f) => f.properties.id === areaId,
  )?.properties;

  return (
    <HudCard>
      <BackButton />

      {status === "loading" && (
        <div className="h-12 animate-pulse rounded bg-white/5" />
      )}
      {status !== "loading" && !area && (
        <HudMessage en="Area not found" ar="المنطقة غير موجودة" />
      )}

      {area && (
        <div className="flex gap-3">
          <span
            className="w-1 shrink-0 rounded-full"
            style={{
              background: area.color,
              boxShadow: `0 0 10px ${area.color}`,
            }}
          />
          <div className="min-w-0 space-y-0.5">
            <h2 className="text-base font-semibold leading-tight text-slate-50">
              {area.name}
            </h2>
            {area.nameAr && (
              <p
                lang="ar"
                dir="rtl"
                className="text-left text-sm text-slate-300"
              >
                {area.nameAr}
              </p>
            )}
            <p className="pt-1 text-xs text-slate-400">
              {sitesEn(area.siteCount)} ·{" "}
              <span lang="ar" dir="rtl">
                {sitesAr(area.siteCount)}
              </span>
            </p>
          </div>
        </div>
      )}

      {area && sitesStatus === "error" && (
        <HudMessage
          en="Couldn't load sites"
          ar="تعذر تحميل المواقع"
          detail={error}
        />
      )}

      {area && sitesStatus !== "error" && (
        <ul className="-mx-1 hidden min-h-0 overflow-y-auto border-t border-white/5 pt-2 sm:block">
          {sitesStatus === "loading" &&
            Array.from({ length: 3 }, (_, i) => (
              <li
                key={i}
                className="mx-1 my-1.5 h-6 animate-pulse rounded bg-white/5"
              />
            ))}
          {sites?.map((s) => (
            <li key={s.id}>
              <button
                type="button"
                disabled={transitioning}
                onClick={() => router.push(routes.site(cityId, area.id, s.id))}
                onMouseEnter={() => setHoveredSiteId(s.id)}
                onMouseLeave={() => setHoveredSiteId(null)}
                onFocus={() => setHoveredSiteId(s.id)}
                onBlur={() => setHoveredSiteId(null)}
                className={`flex w-full items-center gap-2 rounded-md px-2 py-1 text-left text-xs transition focus-visible:outline-none ${
                  hoveredSiteId === s.id
                    ? "bg-white/10 text-slate-50"
                    : "text-slate-300 hover:bg-white/5"
                }`}
              >
                <span
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ background: STATUS[s.status].color }}
                  title={`${STATUS[s.status].en} · ${STATUS[s.status].ar}`}
                />
                <span className="flex-1 truncate">{s.name}</span>
                <span
                  className="tabular-nums text-slate-500"
                  title={`${s.arrayCount} arrays`}
                >
                  {s.arrayCount}× · {s.capacityKw} kW
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </HudCard>
  );
}
