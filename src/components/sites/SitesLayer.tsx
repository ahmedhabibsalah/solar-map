"use client";

import { Suspense, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Marker } from "react-map-gl/maplibre";
import { Canvas } from "react-three-map/maplibre";
import { useMapRoute } from "@/hooks/useMapRoute";
import { useMapZoom } from "@/hooks/useMapZoom";
import { useSiteClusters, type SiteItem } from "@/hooks/useSiteClusters";
import { getModel, slotOf } from "@/lib/models";
import { routes } from "@/lib/routes";
import { worstStatus } from "@/lib/status";
import type { City, Panel, Site, SolarArray } from "@/lib/types";
import { useArrays, usePanels, useSites } from "@/store/data";
import { useUi } from "@/store/ui";
import ArrayModel from "./ArrayModel";
import ClusterPicker from "./ClusterPicker";

const SYMBOL_MIN_PX = 44;

export default function SitesLayer({ city }: { city: City }) {
  const router = useRouter();
  const { areaId, siteId, arrayId, panelId, level } = useMapRoute();
  const zoom = useMapZoom(0.5);
  const { sites } = useSites(areaId);
  const { arrays } = useArrays(siteId);
  const { panels } = usePanels(arrayId);
  const items = useSiteClusters(areaId ? sites : null, zoom);

  const hoveredSiteId = useUi((s) => s.hoveredSiteId);
  const setHoveredSiteId = useUi((s) => s.setHoveredSiteId);
  const hoveredArrayId = useUi((s) => s.hoveredArrayId);
  const setHoveredArrayId = useUi((s) => s.setHoveredArrayId);
  const hoveredPanelSlot = useUi((s) => s.hoveredPanelSlot);
  const setHoveredPanelSlot = useUi((s) => s.setHoveredPanelSlot);
  const openClusterKey = useUi((s) => s.openClusterKey);
  const setOpenClusterKey = useUi((s) => s.setOpenClusterKey);

  const openArray = arrays?.find((a) => a.id === arrayId) ?? null;
  const openPanel = panels?.find((p) => p.id === panelId) ?? null;
  const selectedSlot =
    openArray && openPanel
      ? slotOf(getModel(openArray.modelKey), openPanel.row, openPanel.col)
      : null;

  useEffect(() => {
    setOpenClusterKey(null);
    setHoveredArrayId(null);
    setHoveredPanelSlot(null);
  }, [
    areaId,
    siteId,
    arrayId,
    setOpenClusterKey,
    setHoveredArrayId,
    setHoveredPanelSlot,
  ]);

  const go = useCallback(
    (href: string, replace = false) => {
      if (useUi.getState().transitioning) return;
      setOpenClusterKey(null);
      setHoveredSiteId(null);
      setHoveredArrayId(null);
      setHoveredPanelSlot(null);
      if (replace) router.replace(href);
      else router.push(href);
    },
    [
      router,
      setOpenClusterKey,
      setHoveredSiteId,
      setHoveredArrayId,
      setHoveredPanelSlot,
    ],
  );

  const openSite = (site: Site) =>
    areaId && go(routes.site(city.id, areaId, site.id));
  const selectArray = (a: SolarArray) =>
    areaId &&
    siteId &&
    go(
      routes.array(city.id, areaId, siteId, a.id),
      level === "array" || level === "panel",
    );
  const selectPanel = (p: Panel) =>
    areaId &&
    siteId &&
    arrayId &&
    go(routes.panel(city.id, areaId, siteId, arrayId, p.id));

  const selectItem = (item: SiteItem) => {
    if (useUi.getState().transitioning) return;
    if (item.sites.length === 1) openSite(item.sites[0]);
    else
      setOpenClusterKey(
        useUi.getState().openClusterKey === item.key ? null : item.key,
      );
  };

  const openCluster = items.find(
    (i) => i.key === openClusterKey && i.sites.length > 1,
  );
  const hoveredItem = items.find((i) =>
    i.sites.some((s) => s.id === hoveredSiteId),
  );
  const hoveredArray =
    level === "site" ? arrays?.find((a) => a.id === hoveredArrayId) : null;

  return (
    <>
      <Canvas
        latitude={city.center[1]}
        longitude={city.center[0]}
        frameloop="always"
      >
        <hemisphereLight args={["#6d86ff", "#05070d", 0.6]} />
        <ambientLight intensity={0.35} color="#9fb3ff" />
        <directionalLight
          position={[-60, 120, 80]}
          intensity={1.4}
          color="#c9d6ff"
        />
        <directionalLight
          position={[0, 40, 120]}
          intensity={0.25}
          color="#7c8fd6"
        />
        <Suspense fallback={null}>
          {items.map((item) => {
            const first = item.sites[0];
            if (item.sites.length === 1 && first.id === siteId) return null;
            return (
              <ArrayModel
                key={item.key}
                lngLat={item.lngLat}
                origin={city.center}
                headingDeg={first.headingDeg ?? 180}
                marker="ring"
                status={worstStatus(item.sites.map((s) => s.status))}
                highlighted={item.sites.some((s) => s.id === hoveredSiteId)}
                minScreenPx={SYMBOL_MIN_PX}
                onSelect={() => selectItem(item)}
                onHover={(on) => setHoveredSiteId(on ? first.id : null)}
              />
            );
          })}

          {siteId &&
            arrays?.map((a) => {
              const isOpen = a.id === arrayId;
              return (
                <ArrayModel
                  key={a.id}
                  lngLat={a.location}
                  origin={city.center}
                  headingDeg={a.headingDeg}
                  modelKey={a.modelKey}
                  marker="pad"
                  status={a.status}
                  highlighted={a.id === hoveredArrayId || isOpen}
                  faded={Boolean(arrayId) && !isOpen}
                  minScreenPx={0}
                  onSelect={() => !isOpen && selectArray(a)}
                  onHover={(on) => setHoveredArrayId(on ? a.id : null)}
                  {...(isOpen && {
                    panels,
                    hoveredSlot: hoveredPanelSlot,
                    selectedSlot,
                    onPanelHover: setHoveredPanelSlot,
                    onPanelSelect: selectPanel,
                  })}
                />
              );
            })}
        </Suspense>
      </Canvas>

      {items
        .filter((i) => i.sites.length > 1)
        .map((item) => (
          <Marker
            key={`badge-${item.key}`}
            longitude={item.lngLat[0]}
            latitude={item.lngLat[1]}
            anchor="bottom"
            offset={[0, -34]}
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                selectItem(item);
              }}
              aria-label={`${item.sites.length} sites, choose one`}
              className="rounded-full border border-white/20 bg-slate-950/90 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-slate-100 shadow-lg backdrop-blur transition hover:bg-slate-800"
            >
              {item.sites.length}
            </button>
          </Marker>
        ))}

      {hoveredItem &&
        hoveredItem.sites.length === 1 &&
        hoveredItem.key !== openClusterKey &&
        hoveredItem.sites[0].id !== siteId && (
          <NameTag
            lngLat={hoveredItem.lngLat}
            text={hoveredItem.sites[0].name}
          />
        )}

      {hoveredArray && (
        <NameTag
          lngLat={hoveredArray.location}
          text={hoveredArray.name}
          offset={-40}
        />
      )}

      {openCluster && (
        <Marker
          longitude={openCluster.lngLat[0]}
          latitude={openCluster.lngLat[1]}
          anchor="bottom"
          offset={[0, -62]}
          style={{ zIndex: 10 }}
        >
          <ClusterPicker
            sites={openCluster.sites}
            onPick={openSite}
            onClose={() => setOpenClusterKey(null)}
          />
        </Marker>
      )}
    </>
  );
}

function NameTag({
  lngLat,
  text,
  offset = -34,
}: {
  lngLat: [number, number];
  text: string;
  offset?: number;
}) {
  return (
    <Marker
      longitude={lngLat[0]}
      latitude={lngLat[1]}
      anchor="bottom"
      offset={[0, offset]}
      style={{ pointerEvents: "none" }}
    >
      <span className="whitespace-nowrap rounded-md bg-slate-950/90 px-2 py-1 text-[11px] text-slate-100 shadow-lg">
        {text}
      </span>
    </Marker>
  );
}
