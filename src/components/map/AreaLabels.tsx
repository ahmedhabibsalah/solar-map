"use client";

import { useMemo } from "react";
import bbox from "@turf/bbox";
import { Marker } from "react-map-gl/maplibre";
import { useMapZoom } from "@/hooks/useMapZoom";
import { metersPerPixel } from "@/lib/geo";
import { sitesAr, sitesEn } from "@/lib/i18n";
import type { ResolvedAreaCollection as AreaCollection } from "@/lib/types";
import { useUi } from "@/store/ui";

interface Props {
  areas: AreaCollection | null;
  selectedId: string | null;
}

const HIDE_BELOW_PX = 140;
const FULL_FROM_PX = 280;
const M_PER_DEG = 111_320;

function typicalSizeM(areas: AreaCollection) {
  const sizes = areas.features
    .map((f) => {
      const [minX, minY, maxX, maxY] = bbox(f);
      const lat = (minY + maxY) / 2;
      const w = (maxX - minX) * M_PER_DEG * Math.cos((lat * Math.PI) / 180);
      const h = (maxY - minY) * M_PER_DEG;
      return { size: Math.min(w, h), lat };
    })
    .sort((a, b) => a.size - b.size);
  return sizes[Math.floor(sizes.length / 2)] ?? null;
}

export default function AreaLabels({ areas, selectedId }: Props) {
  const hoveredAreaId = useUi((s) => s.hoveredAreaId);
  const zoom = useMapZoom();
  const typical = useMemo(() => (areas ? typicalSizeM(areas) : null), [areas]);
  if (!areas || zoom === null || !typical) return null;

  const sizePx = typical.size / metersPerPixel(typical.lat, zoom);

  return (
    <>
      {areas.features.map(({ properties: a }) => {
        if (a.id === selectedId) return null;
        const hovered = a.id === hoveredAreaId;
        if (!hovered && sizePx < HIDE_BELOW_PX) return null;

        const full = hovered || sizePx >= FULL_FROM_PX;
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
