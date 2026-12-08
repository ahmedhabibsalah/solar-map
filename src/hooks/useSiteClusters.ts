"use client";

import { useMemo } from "react";
import Supercluster from "supercluster";
import type { LngLat, Site } from "@/lib/types";

export interface SiteItem {
  key: string;
  lngLat: LngLat;
  sites: Site[];
}
const RADIUS_PX = 56;

export function useSiteClusters(
  sites: Site[] | null,
  zoom: number | null,
): SiteItem[] {
  const index = useMemo(() => {
    if (!sites) return null;
    const sc = new Supercluster<{ siteId: string }>({
      radius: RADIUS_PX,
      maxZoom: 21,
    });
    sc.load(
      sites.map((s) => ({
        type: "Feature" as const,
        properties: { siteId: s.id },
        geometry: { type: "Point" as const, coordinates: s.location },
      })),
    );
    return sc;
  }, [sites]);

  return useMemo(() => {
    if (!index || !sites || zoom === null) return [];
    const byId = new Map(sites.map((s) => [s.id, s]));

    return index
      .getClusters([-180, -85, 180, 85], Math.floor(zoom))
      .map((f) => {
        const lngLat = f.geometry.coordinates as LngLat;
        const props = f.properties as {
          cluster?: boolean;
          cluster_id?: number;
          siteId?: string;
        };

        if (props.cluster && props.cluster_id !== undefined) {
          const members = index
            .getLeaves(props.cluster_id, Infinity)
            .map((leaf) => byId.get(leaf.properties.siteId)!)
            .sort((a, b) => a.name.localeCompare(b.name));
          return { key: members[0].id, lngLat, sites: members };
        }

        const site = byId.get(props.siteId!)!;
        return { key: site.id, lngLat: site.location, sites: [site] };
      });
  }, [index, sites, zoom]);
}
