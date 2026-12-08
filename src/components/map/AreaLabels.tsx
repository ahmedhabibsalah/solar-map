"use client";

import { Marker } from "react-map-gl/maplibre";
import { useMapZoom } from "@/hooks/useMapZoom";
import { sitesAr, sitesEn } from "@/lib/i18n";
import type { AreaCollection } from "@/lib/types";
import { useUi } from "@/store/ui";

interface Props {
  areas: AreaCollection | null;
  selectedId: string | null;
}

const HIDE_BELOW_ZOOM = 11.75;
const FULL_FROM_ZOOM = 12.75;

export default function AreaLabels({ areas, selectedId }: Props) {
  const hoveredAreaId = useUi((s) => s.hoveredAreaId);
  const zoom = useMapZoom();
  if (!areas || zoom === null) return null;

  return (
    <>
      {areas.features.map(({ properties: a }) => {
        if (a.id === selectedId) return null; // the HUD names the selected area
        const hovered = a.id === hoveredAreaId;
        if (!hovered && zoom < HIDE_BELOW_ZOOM) return null;

        const full = hovered || zoom >= FULL_FROM_ZOOM;
        const dimmed = selectedId !== null && !hovered;

        return (
          <Marker
            key={a.id}
            longitude={a.labelPoint[0]}
            latitude={a.labelPoint[1]}
            anchor="center"
            style={{ pointerEvents: "none", zIndex: hovered ? 2 : 1 }}
          >
            <div
              className={`flex select-none flex-col items-center gap-0.5 text-center transition duration-300 ${
                dimmed ? "opacity-40" : "opacity-100"
              } ${hovered ? "scale-110" : "scale-100"}`}
              style={{ textShadow: "0 1px 4px rgba(0,0,0,0.95)" }}
            >
              <span
                className={`font-semibold uppercase tracking-wider ${full ? "text-[11px]" : "text-[9px]"}`}
                style={{ color: a.color }}
              >
                {a.name}
              </span>
              {full && (
                <span
                  lang="ar"
                  dir="rtl"
                  className="text-xs font-medium text-slate-100"
                >
                  {a.nameAr}
                </span>
              )}
              {hovered && (
                <span className="mt-0.5 whitespace-nowrap rounded-full bg-slate-950/85 px-2 py-0.5 text-[10px] text-slate-300">
                  {sitesEn(a.siteCount)} ·{" "}
                  <span lang="ar" dir="rtl">
                    {sitesAr(a.siteCount)}
                  </span>
                </span>
              )}
            </div>
          </Marker>
        );
      })}
    </>
  );
}
