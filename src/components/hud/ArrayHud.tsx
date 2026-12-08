"use client";

import { useRouter } from "next/navigation";
import { useMapRoute } from "@/hooks/useMapRoute";
import { getModel, slotOf } from "@/lib/models";
import { routes } from "@/lib/routes";
import { STATUS } from "@/lib/status";
import type { Status } from "@/lib/types";
import { useArrays, usePanels, useSites } from "@/store/data";
import { useUi } from "@/store/ui";
import BackButton from "./BackButton";
import HudCard, { HudMessage, StatusLine } from "./HudCard";

export default function ArrayHud() {
  const router = useRouter();
  const { cityId, areaId, siteId, arrayId } = useMapRoute();
  const { sites } = useSites(areaId);
  const { arrays, status } = useArrays(siteId);
  const { panels, status: panelsStatus, error } = usePanels(arrayId);
  const hoveredPanelSlot = useUi((s) => s.hoveredPanelSlot);
  const setHoveredPanelSlot = useUi((s) => s.setHoveredPanelSlot);
  const transitioning = useUi((s) => s.transitioning);
  const site = sites?.find((s) => s.id === siteId);
  const array = arrays?.find((a) => a.id === arrayId);

  const counts = panels?.reduce<Partial<Record<Status, number>>>((acc, p) => {
    acc[p.status] = (acc[p.status] ?? 0) + 1;
    return acc;
  }, {});

  return (
    <HudCard sheet>
      <BackButton />

      {status === "loading" && (
        <div className="h-16 animate-pulse rounded bg-white/5" />
      )}
      {status !== "loading" && !array && (
        <HudMessage en="Array not found" ar="المصفوفة غير موجودة" />
      )}

      {array && (
        <>
          <div className="space-y-1">
            {site && <p className="text-[11px] text-slate-400">{site.name}</p>}
            <h2 className="text-base font-semibold leading-tight text-slate-50">
              {array.name}
            </h2>
            <StatusLine {...STATUS[array.status]} />
            <p className="text-[11px] text-slate-500">
              Facing {compass(array.headingDeg)} · tilt {array.tiltDeg}°
            </p>
          </div>

          <div>
            <p className="mb-1.5 text-[11px] text-slate-400">
              Panels ·{" "}
              <span lang="ar" dir="rtl">
                الألواح
              </span>
            </p>
            {panelsStatus === "error" && (
              <HudMessage
                en="Couldn't load panels"
                ar="تعذر تحميل الألواح"
                detail={error}
              />
            )}
            <div
              className="grid gap-1"
              style={{
                gridTemplateColumns: `repeat(${array.layout.cols}, minmax(0, 1fr))`,
              }}
            >
              {Array.from(
                { length: array.layout.rows * array.layout.cols },
                (_, slot) => {
                  const row = Math.floor(slot / array.layout.cols);
                  const col = slot % array.layout.cols;
                  const p = panels?.find((x) => x.row === row && x.col === col);
                  const hovered =
                    hoveredPanelSlot ===
                    slotOf(getModel(array.modelKey), row, col);
                  return (
                    <button
                      key={slot}
                      type="button"
                      disabled={!p || transitioning}
                      onClick={() =>
                        p &&
                        router.push(
                          routes.panel(
                            cityId,
                            areaId!,
                            siteId!,
                            array.id,
                            p.id,
                          ),
                        )
                      }
                      onMouseEnter={() => setHoveredPanelSlot(slot)}
                      onMouseLeave={() => setHoveredPanelSlot(null)}
                      onFocus={() => setHoveredPanelSlot(slot)}
                      onBlur={() => setHoveredPanelSlot(null)}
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
                },
              )}
            </div>
            <p className="mt-1 text-[10px] text-slate-500">
              Back row on top · click a panel to inspect it
            </p>
            {counts && (
              <p className="mt-1 text-[10px] text-slate-500">
                {(Object.entries(counts) as [Status, number][])
                  .map(([s, n]) => `${n} ${STATUS[s].en.toLowerCase()}`)
                  .join(" · ")}
              </p>
            )}
          </div>
        </>
      )}
    </HudCard>
  );
}

const DIRECTIONS = [
  "north",
  "north-east",
  "east",
  "south-east",
  "south",
  "south-west",
  "west",
  "north-west",
];
const compass = (deg: number) =>
  DIRECTIONS[Math.round((((deg % 360) + 360) % 360) / 45) % 8];
