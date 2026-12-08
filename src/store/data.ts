import centroid from "@turf/centroid";
import { api } from "@/lib/api";
import type {
  AreaCollection,
  LngLat,
  ResolvedAreaCollection,
} from "@/lib/types";
import { useCached } from "./cache";

export function useCities() {
  const { data, status, error } = useCached("cities", api.cities);
  return { cities: data, status, error };
}

export function useCity(cityId: string | null) {
  const { cities, status, error } = useCities();
  return { city: cities?.find((c) => c.id === cityId) ?? null, status, error };
}

const PALETTE = [
  "#38bdf8",
  "#a78bfa",
  "#f472b6",
  "#fbbf24",
  "#34d399",
  "#fb923c",
  "#60a5fa",
  "#f87171",
];
const normalized = new WeakMap<AreaCollection, ResolvedAreaCollection>();

function normalizeAreas(raw: AreaCollection): ResolvedAreaCollection {
  const hit = normalized.get(raw);
  if (hit) return hit;
  const out: ResolvedAreaCollection = {
    ...raw,
    features: raw.features.map((f, i) => ({
      ...f,
      id: f.properties.id,
      properties: {
        ...f.properties,
        color: f.properties.color ?? PALETTE[i % PALETTE.length],
        labelPoint:
          f.properties.labelPoint ??
          (centroid(f).geometry.coordinates as LngLat),
      },
    })),
  };
  normalized.set(raw, out);
  return out;
}

export function useAreas(cityId: string | null) {
  const { data, status, error } = useCached(
    cityId ? `areas:${cityId}` : null,
    () => api.areas(cityId!),
  );
  return { areas: data ? normalizeAreas(data) : null, status, error };
}

export function useSites(areaId: string | null) {
  const { data, status, error } = useCached(
    areaId ? `sites:${areaId}` : null,
    () => api.sites(areaId!),
  );
  return { sites: data, status, error };
}

export function useArrays(siteId: string | null) {
  const { data, status, error } = useCached(
    siteId ? `arrays:${siteId}` : null,
    () => api.arrays(siteId!),
  );
  return { arrays: data, status, error };
}

export function usePanels(arrayId: string | null) {
  const { data, status, error } = useCached(
    arrayId ? `panels:${arrayId}` : null,
    () => api.panels(arrayId!),
  );
  return { panels: data, status, error };
}
