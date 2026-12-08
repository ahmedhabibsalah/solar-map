"use client";

import { useEffect, useRef } from "react";
import { useMap } from "react-map-gl/maplibre";
import bbox from "@turf/bbox";
import type { PaddingOptions } from "maplibre-gl";
import { CITY_VIEW } from "@/lib/config";
import {
  metersPerPixel,
  modelPointToLngLat,
  offsetLngLat,
  viewBearing,
} from "@/lib/geo";
import { getModel, nodeOf } from "@/lib/models";
import { prefersReducedMotion } from "@/lib/motion";
import type {
  AreaCollection,
  City,
  LngLat,
  Panel,
  Site,
  SolarArray,
} from "@/lib/types";
import { useUi } from "@/store/ui";

interface Props {
  city: City;
  areas: AreaCollection | null;
  areaId: string | null;

  site: Site | null;
  siteId: string | null;
  arrays: SolarArray[] | null;
  array: SolarArray | null;
  arrayId: string | null;
  panel: Panel | null;
  panelId: string | null;
}

const LOCK_TIMEOUT_MS = 2500;

const NARROW_PX = 640;

const SITE_PITCH = 45;

const SITE_MARGIN_M = 3.5;

const ARRAY_FILL = 0.62;
const ARRAY_MAX_PX = 560;

const PANEL_ZOOM = 22.4;
const PANEL_PITCH = 40;

function zoomForWidth(latitude: number, px: number, widthM: number) {
  return Math.log2((metersPerPixel(latitude, 0) * px) / widthM);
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

function boundsAround(points: LngLat[], marginM: number): [LngLat, LngLat] {
  const lngs = points.map((p) => p[0]);
  const lats = points.map((p) => p[1]);
  const sw = offsetLngLat(
    [Math.min(...lngs), Math.min(...lats)],
    -marginM,
    -marginM,
  );
  const ne = offsetLngLat(
    [Math.max(...lngs), Math.max(...lats)],
    marginM,
    marginM,
  );
  return [sw, ne];
}

export default function CameraController(props: Props) {
  const {
    city,
    areas,
    areaId,
    site,
    siteId,
    arrays,
    array,
    arrayId,
    panel,
    panelId,
  } = props;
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

    if (areaId && !area) return;
    if (siteId && (!site || !arrays)) return;
    if (arrayId && !array) return;
    if (panelId && !panel) return;

    const instant = isFirstRun.current || prefersReducedMotion();
    isFirstRun.current = false;

    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      setTransitioning(false);
    };

    const raf = requestAnimationFrame(() => {
      m.resize();
      const { clientWidth, clientHeight } = m.getContainer();
      const padding = paddingFor(clientWidth, clientHeight, Boolean(siteId));
      if (!instant) {
        setTransitioning(true);
        m.once("moveend", finish);
      }

      if (array && panel) {
        const model = getModel(array.modelKey);
        const node = nodeOf(model, panel.row, panel.col);
        const center = model.nodeCenters[node]
          ? modelPointToLngLat(
              array.location,
              array.headingDeg,
              model.nodeCenters[node],
            )
          : array.location;
        map.easeTo({
          center,
          zoom: PANEL_ZOOM,
          pitch: PANEL_PITCH,
          bearing: viewBearing(array.headingDeg),
          duration: instant ? 0 : 1100,
        });
        return;
      }

      if (array) {
        const model = getModel(array.modelKey);
        const free = clientWidth - (padding.left ?? 0) - (padding.right ?? 0);
        const px = Math.min(ARRAY_MAX_PX, free * ARRAY_FILL);
        map.easeTo({
          center: array.location,
          zoom: zoomForWidth(array.location[1], px, model.widthM),
          pitch: array.tiltDeg,
          bearing: viewBearing(array.headingDeg),
          padding,
          duration: instant ? 0 : 1400,
        });
        return;
      }

      if (site && arrays) {
        const points = arrays.length
          ? arrays.map((a) => a.location)
          : [site.location];
        const heading = site.headingDeg ?? arrays[0]?.headingDeg ?? 180;
        map.fitBounds(boundsAround(points, SITE_MARGIN_M), {
          padding,
          pitch: SITE_PITCH,
          bearing: viewBearing(heading),
          maxZoom: 22,
          duration: instant ? 0 : 1600,
        });
        return;
      }

      const [minX, minY, maxX, maxY] = area
        ? bbox(area)
        : (city.bbox ?? bbox(areas));
      map.fitBounds(
        [
          [minX, minY],
          [maxX, maxY],
        ],
        {
          padding,
          pitch: area ? 55 : CITY_VIEW.pitch,
          bearing: CITY_VIEW.bearing,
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
    city,
    areas,
    areaId,
    site,
    siteId,
    arrays,
    array,
    arrayId,
    panel,
    panelId,
    expanded,
    setTransitioning,
  ]);

  return null;
}
