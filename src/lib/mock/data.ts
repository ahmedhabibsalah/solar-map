import bbox from "@turf/bbox";
import booleanPointInPolygon from "@turf/boolean-point-in-polygon";
import centroid from "@turf/centroid";
import { point } from "@turf/helpers";
import type { Polygon } from "geojson";
import portSaidAreas from "@/data/cities/port-said/areas.json";
import { panelId, parsePanelId, parseSiteId, siteId } from "@/lib/ids";
import type {
  AreaCollection,
  AreaFeature,
  LngLat,
  Panel,
  PanelStatus,
  Site,
} from "@/lib/types";
import { seeded } from "./rng";

export const PANELS_PER_SITE = 12;
const PANEL_RATED_W = 450;

interface RawArea {
  type: "Feature";
  properties: {
    slug: string;
    name: string;
    nameAr: string;
    color: string;
    labelPoint?: LngLat;
  };
  geometry: Polygon;
}

const RAW_AREAS: Record<string, RawArea[]> = {
  "port-said": (portSaidAreas as unknown as { features: RawArea[] }).features,
};

function siteCountFor(areaId: string): number {
  return seeded(`count:${areaId}`).number.int({ min: 1, max: 10 });
}

export function getAreas(cityId: string): AreaCollection | null {
  const raw = RAW_AREAS[cityId];
  if (!raw) return null;
  return {
    type: "FeatureCollection",
    features: raw.map((f): AreaFeature => {
      const id = `${cityId}.${f.properties.slug}`;
      return {
        type: "Feature",
        id,
        geometry: f.geometry,
        properties: {
          id,
          cityId,
          name: f.properties.name,
          nameAr: f.properties.nameAr,
          color: f.properties.color,
          siteCount: siteCountFor(id),
          labelPoint:
            f.properties.labelPoint ??
            (centroid(f.geometry).geometry.coordinates as LngLat),
        },
      };
    }),
  };
}

export function getArea(areaId: string): AreaFeature | null {
  const cityId = areaId.split(".")[0];
  return (
    getAreas(cityId)?.features.find((f) => f.properties.id === areaId) ?? null
  );
}

function randomPointInPolygon(
  f: ReturnType<typeof seeded>,
  poly: Polygon,
): LngLat {
  const [minX, minY, maxX, maxY] = bbox(poly);
  for (let i = 0; i < 500; i++) {
    const p: LngLat = [
      f.number.float({ min: minX, max: maxX }),
      f.number.float({ min: minY, max: maxY }),
    ];
    if (booleanPointInPolygon(point(p), poly)) return p;
  }
  throw new Error("Could not place a point inside polygon");
}

function worstStatus(statuses: PanelStatus[]): PanelStatus {
  const order: PanelStatus[] = ["fault", "offline", "warning", "ok"];
  return order.find((s) => statuses.includes(s)) ?? "ok";
}

function buildSite(area: AreaFeature, n: number): Site {
  const id = siteId(area.properties.id, n);
  const f = seeded(`site:${id}`);
  const panels = buildPanels(id);
  return {
    id,
    areaId: area.properties.id,
    name: `${area.properties.name} PV-${String(n + 1).padStart(2, "0")}`,
    lngLat: randomPointInPolygon(f, area.geometry),
    heading: f.helpers.arrayElement([0, 15, 30, -15, -30, 45]),
    panelCount: PANELS_PER_SITE,
    capacityKw: (PANELS_PER_SITE * PANEL_RATED_W) / 1000,
    commissionedAt: f.date
      .between({ from: "2019-01-01", to: "2025-12-31" })
      .toISOString(),
    status: worstStatus(panels.map((p) => p.status)),
  };
}

export function getSites(areaId: string): Site[] | null {
  const area = getArea(areaId);
  if (!area) return null;
  return Array.from({ length: area.properties.siteCount }, (_, n) =>
    buildSite(area, n),
  );
}

export function getSite(id: string): Site | null {
  const parsed = parseSiteId(id);
  if (!parsed) return null;
  const area = getArea(parsed.areaId);
  if (!area || parsed.n >= area.properties.siteCount) return null;
  return buildSite(area, parsed.n);
}

/* --------------------------------- panels --------------------------------- */

function buildPanel(site: string, index: number): Panel {
  const id = panelId(site, index);
  const f = seeded(`panel:${id}`);

  const status = f.helpers.weightedArrayElement<PanelStatus>([
    { weight: 188, value: "ok" },
    { weight: 8, value: "warning" },
    { weight: 3, value: "fault" },
    { weight: 1, value: "offline" },
  ]);
  const yieldToday =
    status === "offline" || status === "fault"
      ? 0
      : f.number.float({ min: 1.6, max: 2.4, fractionDigits: 2 }) *
        (status === "warning" ? 0.7 : 1);

  return {
    id,
    siteId: site,
    index,
    serial: `PS-${f.string.alphanumeric({ length: 10, casing: "upper" })}`,
    manufacturer: f.helpers.arrayElement([
      "JinkoSolar",
      "LONGi",
      "Trina Solar",
      "Canadian Solar",
    ]),
    model: f.helpers.arrayElement([
      "Tiger Neo 450",
      "Hi-MO 6 450",
      "Vertex S+ 450",
      "HiKu6 450",
    ]),
    ratedPowerW: PANEL_RATED_W,
    status,
    powerW: 0,
    voltageV:
      status === "offline"
        ? 0
        : f.number.float({ min: 0, max: 2.5, fractionDigits: 1 }),
    currentA: 0,
    temperatureC: f.number.float({ min: 14, max: 22, fractionDigits: 1 }),
    efficiencyPct:
      status === "ok"
        ? f.number.float({ min: 20.5, max: 22.4, fractionDigits: 1 })
        : f.number.float({ min: 14, max: 19.5, fractionDigits: 1 }),
    yieldTodayKwh: Number(yieldToday.toFixed(2)),
    yieldTotalMwh: f.number.float({ min: 1.2, max: 4.8, fractionDigits: 2 }),
    lastSeen:
      status === "offline"
        ? f.date.recent({ days: 3 }).toISOString()
        : new Date().toISOString(),
    installedAt: f.date
      .between({ from: "2019-01-01", to: "2025-12-31" })
      .toISOString(),
  };
}

export function buildPanels(site: string): Panel[] {
  return Array.from({ length: PANELS_PER_SITE }, (_, i) => buildPanel(site, i));
}

export function getPanels(siteIdValue: string): Panel[] | null {
  return getSite(siteIdValue) ? buildPanels(siteIdValue) : null;
}

export function getPanel(id: string): Panel | null {
  const parsed = parsePanelId(id);
  if (!parsed || parsed.index >= PANELS_PER_SITE) return null;
  if (!getSite(parsed.siteId)) return null;
  return buildPanel(parsed.siteId, parsed.index);
}
