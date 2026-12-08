"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence } from "framer-motion";
import { setWorkerUrl } from "maplibre-gl";
import Map, {
  NavigationControl,
  type MapLayerMouseEvent,
  type MapEvent,
} from "react-map-gl/maplibre";
import PanelViewer from "@/components/panel/PanelViewer";
import SitesLayer from "@/components/sites/SitesLayer";
import { useBackKeys } from "@/hooks/useBackNavigation";
import { useMapRoute } from "@/hooks/useMapRoute";
import { parsePanelId } from "@/lib/ids";
import { MAP_STYLE_URL } from "@/lib/map";
import { applyNightStyle } from "@/lib/nightStyle";
import { routes } from "@/lib/routes";
import type { City } from "@/lib/types";
import { useAreas } from "@/store/areas";
import { usePanels, useSites } from "@/store/sites";
import { useUi } from "@/store/ui";
import AreaLabels from "./AreaLabels";
import AreasLayer, { AREAS_FILL_LAYER } from "./AreasLayer";
import CameraController from "./CameraController";

setWorkerUrl("/maplibre-gl-worker.mjs");

export default function MapShell({ city }: { city: City }) {
  const router = useRouter();
  const { areaId, siteId, panelId, level } = useMapRoute();
  const { areas } = useAreas(city.id);
  const { sites } = useSites(areaId);
  const { panels } = usePanels(siteId);
  const hoveredAreaId = useUi((s) => s.hoveredAreaId);
  const hoveredSiteId = useUi((s) => s.hoveredSiteId);
  const hoveredPanelIndex = useUi((s) => s.hoveredPanelIndex);
  const setHoveredAreaId = useUi((s) => s.setHoveredAreaId);

  const panelIndex = panelId ? (parsePanelId(panelId)?.index ?? null) : null;
  const panel = panels?.find((p) => p.index === panelIndex) ?? null;
  const panelOpen = level === "panel" && panelIndex !== null;
  // Site and panel views use a fixed camera: no pan, zoom or rotate.
  const locked = level === "site" || level === "panel";

  const [loaded, setLoaded] = useState(false);

  useBackKeys();

  const onLoad = useCallback((e: MapEvent) => {
    applyNightStyle(e.target);
    setLoaded(true);
  }, []);

  const onMouseMove = useCallback(
    (e: MapLayerMouseEvent) => {
      const id =
        (e.features?.[0]?.properties?.id as string | undefined) ?? null;
      if (id !== useUi.getState().hoveredAreaId) setHoveredAreaId(id);
    },
    [setHoveredAreaId],
  );

  const onMouseLeave = useCallback(
    () => setHoveredAreaId(null),
    [setHoveredAreaId],
  );

  const onClick = useCallback(
    (e: MapLayerMouseEvent) => {
      const ui = useUi.getState();
      if (ui.transitioning) return;
      if (ui.hoveredSiteId) return; // the 3D model handles its own click
      if (ui.openClusterKey) {
        ui.setOpenClusterKey(null); // click outside closes the picker
        return;
      }
      const id = e.features?.[0]?.properties?.id as string | undefined;
      if (id && id !== areaId) router.push(routes.area(city.id, id));
    },
    [router, city.id, areaId],
  );

  const pointer =
    hoveredPanelIndex !== null ||
    hoveredSiteId ||
    (hoveredAreaId && hoveredAreaId !== areaId);

  return (
    <>
      <div
        className="absolute inset-0 transition-[filter,transform] duration-700 ease-out"
        style={{
          filter: panelOpen
            ? "blur(6px) brightness(0.35) saturate(0.8)"
            : "none",
          transform: panelOpen ? "scale(1.04)" : "none",
        }}
      >
        <Map
          id="main"
          initialViewState={{
            longitude: city.center[0],
            latitude: city.center[1],
            zoom: city.zoom,
            pitch: city.pitch,
            bearing: city.bearing,
          }}
          mapStyle={MAP_STYLE_URL}
          maxPitch={70}
          maxZoom={23}
          style={{ position: "absolute", inset: 0 }}
          attributionControl={{
            compact: true,
            customAttribution:
              'Districts: <a href="https://www.geoboundaries.org" target="_blank" rel="noopener">geoBoundaries</a> (CC BY 4.0) · Model: <a href="https://sketchfab.com/kking88gb" target="_blank" rel="noopener">kking88gb</a> (CC BY 4.0)',
          }}
          interactiveLayerIds={[AREAS_FILL_LAYER]}
          cursor={pointer ? "pointer" : locked ? "default" : "grab"}
          dragPan={!locked}
          dragRotate={!locked}
          scrollZoom={!locked}
          touchZoomRotate={!locked}
          doubleClickZoom={!locked}
          keyboard={!locked}
          onMouseMove={onMouseMove}
          onMouseLeave={onMouseLeave}
          onClick={onClick}
          onLoad={onLoad}
        >
          <AreasLayer areas={areas} selectedId={areaId} />
          <AreaLabels areas={areas} selectedId={areaId} />
          <SitesLayer
            city={city}
            areaId={areaId}
            siteId={siteId}
            panelId={panelId}
          />
          <CameraController
            city={city}
            areas={areas}
            areaId={areaId}
            sites={sites}
            siteId={siteId}
            panelIndex={panelIndex}
          />
          {!locked && (
            <NavigationControl position="bottom-right" visualizePitch />
          )}
        </Map>
      </div>

      <div
        aria-hidden={loaded}
        className={`pointer-events-none absolute inset-0 flex items-center justify-center bg-[#05070d] transition-opacity duration-700 ${
          loaded ? "opacity-0" : "opacity-100"
        }`}
      >
        <span className="flex items-center gap-2 text-xs text-slate-400">
          <span className="h-3 w-3 animate-spin rounded-full border-2 border-sky-400/30 border-t-sky-400" />
          Loading map ·{" "}
          <span lang="ar" dir="rtl">
            جارٍ تحميل الخريطة
          </span>
        </span>
      </div>

      <AnimatePresence>
        {panelOpen && (
          <PanelViewer
            key={panelIndex}
            index={panelIndex}
            status={panel?.status ?? null}
          />
        )}
      </AnimatePresence>
    </>
  );
}
