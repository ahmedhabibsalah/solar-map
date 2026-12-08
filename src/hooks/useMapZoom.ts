"use client";

import { useEffect, useState } from "react";
import { useMap } from "react-map-gl/maplibre";

export function useMapZoom(step = 0.25) {
  const { current: map } = useMap();
  const [zoom, setZoom] = useState<number | null>(null);

  useEffect(() => {
    const m = map?.getMap();
    if (!m) return;
    const update = () => setZoom(Math.round(m.getZoom() / step) * step);
    update();
    m.on("zoom", update);
    return () => {
      m.off("zoom", update);
    };
  }, [map, step]);

  return zoom;
}
