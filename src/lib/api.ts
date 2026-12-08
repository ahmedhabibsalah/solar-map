import type { AreaCollection, Panel, Site } from "./types";

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}: ${url}`);
  return res.json() as Promise<T>;
}

export const api = {
  areas: (cityId: string) =>
    fetchJson<AreaCollection>(
      `/api/cities/${encodeURIComponent(cityId)}/areas`,
    ),
  sites: (areaId: string) =>
    fetchJson<Site[]>(`/api/areas/${encodeURIComponent(areaId)}/sites`),
  panels: (siteId: string) =>
    fetchJson<Panel[]>(`/api/sites/${encodeURIComponent(siteId)}/panels`),
};
