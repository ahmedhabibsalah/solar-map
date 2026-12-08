"use client";

import { useEffect, useMemo, useRef } from "react";
import { Layer, Source, useMap } from "react-map-gl/maplibre";
import type { ExpressionSpecification } from "maplibre-gl";
import type { ResolvedAreaCollection as AreaCollection } from "@/lib/types";
import { useUi } from "@/store/ui";

export const AREAS_SOURCE = "areas";
export const AREAS_FILL_LAYER = "areas-fill";

const EMPTY: AreaCollection = { type: "FeatureCollection", features: [] };
const HOVER: ExpressionSpecification = [
  "boolean",
  ["feature-state", "hover"],
  false,
];

interface Props {
  areas: AreaCollection | null;
  selectedId: string | null;
}

export default function AreasLayer({ areas, selectedId }: Props) {
  const { current: map } = useMap();
  const hoveredAreaId = useUi((s) => s.hoveredAreaId);
  const prevHovered = useRef<string | null>(null);

  useEffect(() => {
    const m = map?.getMap();
    if (!m || !m.getSource(AREAS_SOURCE)) return;
    if (prevHovered.current) {
      m.setFeatureState(
        { source: AREAS_SOURCE, id: prevHovered.current },
        { hover: false },
      );
    }
    if (hoveredAreaId) {
      m.setFeatureState(
        { source: AREAS_SOURCE, id: hoveredAreaId },
        { hover: true },
      );
    }
    prevHovered.current = hoveredAreaId;
  }, [map, hoveredAreaId, areas]);

  const paint = useMemo(() => {
    const isSelected: ExpressionSpecification = [
      "==",
      ["get", "id"],
      selectedId ?? "",
    ];

    const fillOpacity: ExpressionSpecification = selectedId
      ? ["case", isSelected, 0.1, HOVER, 0.22, 0.05]
      : ["case", HOVER, 0.4, 0.2];

    const glowOpacity: ExpressionSpecification = selectedId
      ? ["case", isSelected, 0.9, HOVER, 0.5, 0.15]
      : ["case", HOVER, 0.9, 0.45];

    const lineOpacity: ExpressionSpecification = selectedId
      ? ["case", isSelected, 1, HOVER, 0.8, 0.3]
      : ["case", HOVER, 1, 0.75];

    const lineWidth: ExpressionSpecification = selectedId
      ? ["case", isSelected, 2.5, 1.2]
      : ["case", HOVER, 2, 1.2];

    return { fillOpacity, glowOpacity, lineOpacity, lineWidth };
  }, [selectedId]);

  return (
    <Source
      id={AREAS_SOURCE}
      type="geojson"
      data={areas ?? EMPTY}
      promoteId="id"
    >
      <Layer
        id={AREAS_FILL_LAYER}
        type="fill"
        paint={{
          "fill-color": ["get", "color"],
          "fill-opacity": paint.fillOpacity,
          "fill-opacity-transition": { duration: 300 },
        }}
      />
      <Layer
        id="areas-glow"
        type="line"
        layout={{ "line-join": "round" }}
        paint={{
          "line-color": ["get", "color"],
          "line-width": 8,
          "line-blur": 6,
          "line-opacity": paint.glowOpacity,
          "line-opacity-transition": { duration: 300 },
        }}
      />
      <Layer
        id="areas-line"
        type="line"
        layout={{ "line-join": "round" }}
        paint={{
          "line-color": ["get", "color"],
          "line-width": paint.lineWidth,
          "line-opacity": paint.lineOpacity,
          "line-opacity-transition": { duration: 300 },
        }}
      />
    </Source>
  );
}
