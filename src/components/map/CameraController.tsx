"use client";

import { useEffect, useRef } from "react";
import { useMap } from "react-map-gl/maplibre";
import bbox from "@turf/bbox";
import type { PaddingOptions } from "maplibre-gl";
import { vector3ToCoords } from "react-three-map/maplibre";
import { metersPerPixel } from "@/lib/geo";
import { ARRAY_WIDTH_M, PANEL_CENTERS } from "@/lib/model";
import type { AreaCollection, City, LngLat, Site } from "@/lib/types";
import { useUi } from "@/store/ui";
import { prefersReducedMotion } from "@/lib/motion";
interface Props {
  city: City;
  areas: AreaCollection | null;
  areaId: string | null;
  sites: Site[] | null;
  siteId: string | null;
  panelIndex: number | null;
}

const LOCK_TIMEOUT_MS = 2500;
const NARROW_PX = 640;

const SITE_PITCH = 35;
const SITE_FILL = 0.62;
const SITE_MAX_PX = 560;

const PANEL_ZOOM = 22.4;
const PANEL_PITCH = 40;

function panelLngLat(site: Site, index: number): LngLat {
  const [x, , z] = PANEL_CENTERS[index];
  const t = -site.heading * (Math.PI / 180); // same rotation as the 3D model
  const rx = x * Math.cos(t) + z * Math.sin(t);
  const rz = -x * Math.sin(t) + z * Math.cos(t);
  const c = vector3ToCoords([rx, 0, rz], {
    longitude: site.lngLat[0],
    latitude: site.lngLat[1],
  });
  return [c.longitude, c.latitude];
}
function zoomForWidth(latitude: number, px: number) {
  const mppAtZoom0 = metersPerPixel(latitude, 0);
  return Math.log2((mppAtZoom0 * px) / ARRAY_WIDTH_M);
}

function paddingFor(
  width: number,
  height: number,
  bottomSheet: boolean,
): PaddingOptions {
  const base = Math.round(Math.max(24, Math.min(64, width * 0.06)));
  if (width >= NARROW_PX)
    return { top: base, bottom: base, left: base + 270, right: base };
  return bottomSheet
    ? {
        top: base,
        bottom: Math.round(height * 0.5) + base,
        left: base,
        right: base,
      }
    : { top: base + 110, bottom: base, left: base, right: base };
}

export default function CameraController({
  city,
  areas,
  areaId,
  sites,
  siteId,
  panelIndex,
}: Props) {
  const { current: map } = useMap();
  const expanded = useUi((s) => s.expanded);
  const setTransitioning = useUi((s) => s.setTransitioning);
  const isFirstRun = useRef(true);

  useEffect(() => {
    if (!map || !areas) return;
    const m = map.getMap();

    const area = areaId
      ? areas.features.find((f) => f.properties.id === areaId)
      : null;
    const site = siteId ? sites?.find((s) => s.id === siteId) : null;

    if (areaId && !area) return; // unknown area: HUD shows "not found"
    if (siteId && !sites) return; // wait for sites before framing a site
    if (siteId && !site) return; // unknown site: HUD shows "not found"

    const instant = isFirstRun.current || prefersReducedMotion();
    isFirstRun.current = false;

    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      setTransitioning(false);
    };

    const raf = requestAnimationFrame(() => {
      m.resize(); // read the container's current size before computing the fit
      const { clientWidth, clientHeight } = m.getContainer();
      const padding = paddingFor(clientWidth, clientHeight, Boolean(site));
      if (!instant) {
        setTransitioning(true);
        m.once("moveend", finish);
      }

      if (site && panelIndex !== null && PANEL_CENTERS[panelIndex]) {
        map.easeTo({
          center: panelLngLat(site, panelIndex),
          zoom: PANEL_ZOOM,
          pitch: PANEL_PITCH,
          bearing: site.heading,
          duration: instant ? 0 : 1100,
        });
        return;
      }

      if (site) {
        const free = clientWidth - (padding.left ?? 0) - (padding.right ?? 0);
        const px = Math.min(SITE_MAX_PX, free * SITE_FILL);
        map.easeTo({
          center: site.lngLat,
          zoom: zoomForWidth(site.lngLat[1], px),
          pitch: SITE_PITCH,
          bearing: site.heading,
          padding,
          duration: instant ? 0 : 1600,
        });
        return;
      }

      const [minX, minY, maxX, maxY] = bbox(area ?? areas);
      map.fitBounds(
        [
          [minX, minY],
          [maxX, maxY],
        ],
        {
          padding,
          pitch: area ? 55 : city.pitch,
          bearing: city.bearing,
          maxZoom: 16.5,
          duration: instant ? 0 : area ? 1400 : 1200,
        },
      );
    });
    const timer = window.setTimeout(finish, LOCK_TIMEOUT_MS);

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
      m.off("moveend", finish);
      setTransitioning(false);
    };
  }, [
    map,
    areas,
    areaId,
    sites,
    siteId,
    panelIndex,
    city,
    expanded,
    setTransitioning,
  ]);

  return null;
}
