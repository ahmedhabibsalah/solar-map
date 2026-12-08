import type { z } from "zod";
import { adapter } from "./adapter";
import { schemas } from "./contract";
import type { AreaCollection, City, Panel, Site, SolarArray } from "./types";

export const DATA_SOURCE_URL = (
  process.env.NEXT_PUBLIC_DATA_SOURCE_URL ?? "/api"
).replace(/\/+$/, "");

async function get<T>(
  path: string,
  adapt: (raw: unknown) => unknown,
  schema: z.ZodType<T>,
): Promise<T> {
  const url = `${DATA_SOURCE_URL}${path}`;
  const res = await fetch(url);
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as {
      error?: { message?: string };
    } | null;
    throw new Error(
      `${res.status} ${body?.error?.message ?? res.statusText} (${url})`,
    );
  }
  const parsed = schema.safeParse(adapt(await res.json()));
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    throw new Error(
      `Data from ${url} doesn't match the contract: ${issue.path.join(".") || "(root)"}: ${issue.message}`,
    );
  }
  return parsed.data;
}

const enc = encodeURIComponent;

export const api = {
  cities: () => get<City[]>("/cities", adapter.cities, schemas.cities),
  areas: (cityId: string) =>
    get(
      `/cities/${enc(cityId)}/areas`,
      adapter.areas,
      schemas.areas,
    ) as Promise<AreaCollection>,
  sites: (areaId: string) =>
    get<Site[]>(`/areas/${enc(areaId)}/sites`, adapter.sites, schemas.sites),
  arrays: (siteId: string) =>
    get<SolarArray[]>(
      `/sites/${enc(siteId)}/arrays`,
      adapter.arrays,
      schemas.arrays,
    ),
  panels: (arrayId: string) =>
    get<Panel[]>(
      `/arrays/${enc(arrayId)}/panels`,
      adapter.panels,
      schemas.panels,
    ),
  panel: (panelId: string) =>
    get<Panel>(`/panels/${enc(panelId)}`, adapter.panel, schemas.panel),
};
