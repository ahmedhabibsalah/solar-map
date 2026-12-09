import { z } from "zod";
import type { AreaCollection, City, Panel, Site, SolarArray } from "./types";

const lngLat = z.tuple([z.number(), z.number()]);
const status = z.enum(["ok", "warning", "fault", "offline"]);

const city = z.object({
  id: z.string(),
  name: z.string(),
  nameAr: z.string().optional(),
  center: lngLat,
  bbox: z.tuple([z.number(), z.number(), z.number(), z.number()]).optional(),
  attribution: z
    .object({
      text: z.string(),
      url: z.url({ protocol: /^https?$/ }).optional(),
    })
    .optional(),
});

const ring = z.array(lngLat);
const area = z.object({
  type: z.literal("Feature"),
  id: z.union([z.string(), z.number()]).optional(),
  properties: z.object({
    id: z.string(),
    cityId: z.string(),
    name: z.string(),
    nameAr: z.string().optional(),
    color: z.string().optional(),
    labelPoint: lngLat.optional(),
    siteCount: z.number().int().nonnegative(),
  }),
  geometry: z.union([
    z.object({ type: z.literal("Polygon"), coordinates: z.array(ring) }),
    z.object({
      type: z.literal("MultiPolygon"),
      coordinates: z.array(z.array(ring)),
    }),
  ]),
});

const site = z.object({
  id: z.string(),
  areaId: z.string(),
  name: z.string(),
  location: lngLat,
  status,
  capacityKw: z.number(),
  arrayCount: z.number().int().nonnegative(),
  headingDeg: z.number().optional(),
  commissionedAt: z.string().optional(),
});

const solarArray = z.object({
  id: z.string(),
  siteId: z.string(),
  name: z.string(),
  location: lngLat,
  headingDeg: z.number(),
  tiltDeg: z.number(),
  layout: z.object({
    rows: z.number().int().positive(),
    cols: z.number().int().positive(),
  }),
  modelKey: z.string(),
  status,
});

const panel = z.object({
  id: z.string(),
  arrayId: z.string(),
  row: z.number().int().nonnegative(),
  col: z.number().int().nonnegative(),
  status,
  ratedPowerW: z.number(),
  telemetry: z
    .object({
      powerW: z.number(),
      voltageV: z.number(),
      currentA: z.number(),
      temperatureC: z.number(),
      at: z.string(),
    })
    .optional(),
  yield: z.object({ todayKwh: z.number(), totalMwh: z.number() }).optional(),
  info: z
    .object({
      serial: z.string().optional(),
      manufacturer: z.string().optional(),
      model: z.string().optional(),
      installedAt: z.string().optional(),
      efficiencyPct: z.number().optional(),
    })
    .optional(),
});

export const schemas = {
  cities: z.array(city),
  areas: z.object({
    type: z.literal("FeatureCollection"),
    features: z.array(area),
  }),
  sites: z.array(site),
  arrays: z.array(solarArray),
  panels: z.array(panel),
  panel,
};

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : never) : never;
const typecheck: [
  Same<z.infer<typeof city>, City>,
  Same<z.infer<typeof site>, Site>,
  Same<z.infer<typeof solarArray>, SolarArray>,
  Same<z.infer<typeof panel>, Panel>,
] = [true, true, true, true];
void typecheck;
export type { AreaCollection };
