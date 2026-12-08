"use client";

import { Suspense, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Marker } from "react-map-gl/maplibre";
import { Canvas } from "react-three-map/maplibre";
import { useMapZoom } from "@/hooks/useMapZoom";
import { useSiteClusters, type SiteItem } from "@/hooks/useSiteClusters";
import { panelId as toPanelId, parsePanelId } from "@/lib/ids";
import { routes } from "@/lib/routes";
import type { City, PanelStatus, Site } from "@/lib/types";
import { usePanels, useSites } from "@/store/sites";
import { useUi } from "@/store/ui";
import ClusterPicker from "./ClusterPicker";
import SiteModel from "./SiteModel";

interface Props {
  city: City;
  areaId: string | null;
  siteId: string | null;
  panelId: string | null;
}

const ORDER: PanelStatus[] = ["fault", "offline", "warning", "ok"];
const worst = (sites: Site[]) =>
  ORDER.find((s) => sites.some((site) => site.status === s)) ?? "ok";

export default function SitesLayer({ city, areaId, siteId, panelId }: Props) {
  const router = useRouter();
  const zoom = useMapZoom(0.5);
  const { sites } = useSites(areaId);
  const { panels } = usePanels(siteId);
  const items = useSiteClusters(areaId ? sites : null, zoom);
  const selectedPanelIndex = panelId
    ? (parsePanelId(panelId)?.index ?? null)
    : null;

  const hoveredPanelIndex = useUi((s) => s.hoveredPanelIndex);
  const setHoveredPanelIndex = useUi((s) => s.setHoveredPanelIndex);

  const hoveredSiteId = useUi((s) => s.hoveredSiteId);
  const setHoveredSiteId = useUi((s) => s.setHoveredSiteId);
  const openClusterKey = useUi((s) => s.openClusterKey);
  const setOpenClusterKey = useUi((s) => s.setOpenClusterKey);

  useEffect(() => {
    setOpenClusterKey(null);
  }, [areaId, siteId, setOpenClusterKey]);

  const openSite = useCallback(
    (site: Site) => {
      if (useUi.getState().transitioning || !areaId) return;
      setOpenClusterKey(null);
      setHoveredSiteId(null);
      router.push(routes.site(city.id, areaId, site.id));
    },
    [router, city.id, areaId, setOpenClusterKey, setHoveredSiteId],
  );

  const openPanel = useCallback(
    (index: number) => {
      if (useUi.getState().transitioning || !areaId || !siteId) return;
      setHoveredPanelIndex(null);
      router.push(
        routes.panel(city.id, areaId, siteId, toPanelId(siteId, index)),
      );
    },
    [router, city.id, areaId, siteId, setHoveredPanelIndex],
  );

  const select = useCallback(
    (item: SiteItem) => {
      if (useUi.getState().transitioning) return;
      if (item.sites.length === 1) openSite(item.sites[0]);
      else
        setOpenClusterKey(
          useUi.getState().openClusterKey === item.key ? null : item.key,
        );
    },
    [openSite, setOpenClusterKey],
  );

  const openCluster = items.find(
    (i) => i.key === openClusterKey && i.sites.length > 1,
  );
  const hoveredItem = items.find((i) =>
    i.sites.some((s) => s.id === hoveredSiteId),
  );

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
            const highlighted = item.sites.some(
              (s) => s.id === hoveredSiteId || s.id === siteId,
            );
            const isOpenSite = item.sites.length === 1 && first.id === siteId;
            return (
              <SiteModel
                key={item.key}
                lngLat={item.lngLat}
                origin={city.center}
                heading={first.heading}
                status={worst(item.sites)}
                highlighted={highlighted}
                onSelect={() => select(item)}
                onHover={(on) => setHoveredSiteId(on ? first.id : null)}
                {...(isOpenSite && {
                  panels,
                  hoveredPanelIndex,
                  selectedPanelIndex,
                  onPanelHover: setHoveredPanelIndex,
                  onPanelSelect: openPanel,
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
                select(item);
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
          <Marker
            longitude={hoveredItem.lngLat[0]}
            latitude={hoveredItem.lngLat[1]}
            anchor="bottom"
            offset={[0, -34]}
            style={{ pointerEvents: "none" }}
          >
            <span className="whitespace-nowrap rounded-md bg-slate-950/90 px-2 py-1 text-[11px] text-slate-100 shadow-lg">
              {hoveredItem.sites[0].name}
            </span>
          </Marker>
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
