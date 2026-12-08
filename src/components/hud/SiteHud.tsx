"use client";

import { useRouter } from "next/navigation";
import { useMapRoute } from "@/hooks/useMapRoute";
import { panelId } from "@/lib/ids";
import { PANEL_LAYOUT } from "@/lib/model";
import { routes } from "@/lib/routes";
import { STATUS } from "@/lib/status";
import { useAreas } from "@/store/areas";
import { usePanels, useSites } from "@/store/sites";
import { useUi } from "@/store/ui";
import BackButton from "./BackButton";

export default function SiteHud() {
  const router = useRouter();
  const { cityId, areaId, siteId } = useMapRoute();
  const { areas } = useAreas(cityId);
  const { sites, status } = useSites(areaId);
  const { panels } = usePanels(siteId);
  const hoveredPanelIndex = useUi((s) => s.hoveredPanelIndex);
  const setHoveredPanelIndex = useUi((s) => s.setHoveredPanelIndex);
  const transitioning = useUi((s) => s.transitioning);
  const area = areas?.features.find(
    (f) => f.properties.id === areaId,
  )?.properties;
  const site = sites?.find((s) => s.id === siteId);

  const counts = panels?.reduce<Record<string, number>>((acc, p) => {
    acc[p.status] = (acc[p.status] ?? 0) + 1;
    return acc;
  }, {});

  return (
    <div className="pointer-events-auto absolute left-3 top-3 w-64 max-w-[calc(100%-4.5rem)] space-y-3 rounded-xl border border-white/10 bg-slate-950/75 p-3 shadow-xl backdrop-blur-md">
      <BackButton />

      {status === "loading" && (
        <div className="h-16 animate-pulse rounded bg-white/5" />
      )}

      {status !== "loading" && !site && (
        <p className="text-sm text-slate-300">
          Site not found ·{" "}
          <span lang="ar" dir="rtl">
            الموقع غير موجود
          </span>
        </p>
      )}

      {site && (
        <>
          <div className="space-y-1">
            {area && (
              <p
                className="text-[11px] uppercase tracking-wider"
                style={{ color: area.color }}
              >
                {area.name} ·{" "}
                <span lang="ar" dir="rtl">
                  {area.nameAr}
                </span>
              </p>
            )}
            <h2 className="text-base font-semibold leading-tight text-slate-50">
              {site.name}
            </h2>
            <p className="flex items-center gap-1.5 text-xs text-slate-300">
              <span
                className="h-2 w-2 rounded-full"
                style={{ background: STATUS[site.status].color }}
              />
              {STATUS[site.status].en} ·{" "}
              <span lang="ar" dir="rtl">
                {STATUS[site.status].ar}
              </span>
            </p>
          </div>

          <dl className="grid grid-cols-3 gap-2 text-center">
            <Stat label="Capacity" value={`${site.capacityKw} kW`} />
            <Stat label="Panels" value={String(site.panelCount)} />
            <Stat
              label="Since"
              value={new Date(site.commissionedAt).getFullYear().toString()}
            />
          </dl>

          <div>
            <p className="mb-1.5 text-[11px] text-slate-400">
              Panels ·{" "}
              <span lang="ar" dir="rtl">
                الألواح
              </span>
            </p>
            <div className="grid grid-cols-6 gap-1">
              {PANEL_LAYOUT.map((index, slot) => {
                const p = panels?.find((x) => x.index === index);
                const hovered = hoveredPanelIndex === index;
                return (
                  <button
                    key={index}
                    type="button"
                    disabled={!p || transitioning}
                    onClick={() =>
                      router.push(
                        routes.panel(
                          cityId,
                          areaId!,
                          site.id,
                          panelId(site.id, index),
                        ),
                      )
                    }
                    onMouseEnter={() => setHoveredPanelIndex(index)}
                    onMouseLeave={() => setHoveredPanelIndex(null)}
                    onFocus={() => setHoveredPanelIndex(index)}
                    onBlur={() => setHoveredPanelIndex(null)}
                    title={
                      p
                        ? `Panel ${slot + 1} · ${STATUS[p.status].en}`
                        : undefined
                    }
                    aria-label={
                      p
                        ? `Open panel ${slot + 1}, ${STATUS[p.status].en}`
                        : undefined
                    }
                    className={`flex h-7 items-center justify-center rounded text-[10px] font-medium tabular-nums transition focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-sky-400 ${
                      p
                        ? "text-slate-950 hover:brightness-110"
                        : "animate-pulse bg-white/5"
                    } ${hovered ? "scale-110 ring-2 ring-sky-300" : ""}`}
                    style={
                      p ? { background: STATUS[p.status].color } : undefined
                    }
                  >
                    {p ? slot + 1 : ""}
                  </button>
                );
              })}
            </div>
            <p className="mt-1 text-[10px] text-slate-500">
              Back row on top · click a panel to inspect it
            </p>
            {counts && (
              <p className="mt-1.5 text-[10px] text-slate-500">
                {Object.entries(counts)
                  .map(
                    ([s, n]) =>
                      `${n} ${STATUS[s as keyof typeof STATUS].en.toLowerCase()}`,
                  )
                  .join(" · ")}
              </p>
            )}
          </div>
        </>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-white/5 px-1 py-1.5">
      <dt className="text-[10px] text-slate-400">{label}</dt>
      <dd className="text-xs font-semibold tabular-nums text-slate-100">
        {value}
      </dd>
    </div>
  );
}
