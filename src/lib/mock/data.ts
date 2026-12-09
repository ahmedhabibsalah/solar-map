import bbox from "@turf/bbox";
import booleanPointInPolygon from "@turf/boolean-point-in-polygon";
import centroid from "@turf/centroid";
import { point } from "@turf/helpers";
import { CITY_DATA } from "@/data/cities";
import { modelPointToLngLat } from "@/lib/geo";
import {
  arrayId,
  panelId,
  parseArrayId,
  parsePanelId,
  parseSiteId,
  siteId,
} from "@/lib/ids";
import { DEFAULT_MODEL_KEY, getModel } from "@/lib/models";
import { worstStatus } from "@/lib/status";
import type {
  AreaCollection,
  AreaFeature,
  City,
  LngLat,
  Panel,
  Site,
  SolarArray,
  Status,
} from "@/lib/types";
import { seeded } from "./rng";

const MODEL = getModel(DEFAULT_MODEL_KEY);
const PANELS_PER_ARRAY = MODEL.rows * MODEL.cols;
const PANEL_RATED_W = 450;

const ROW_PITCH_M = 5.2;
const COL_PITCH_M = 7;
const ARRAY_LETTERS = "ABCDEFGH";

export function getCities(): City[] {
  return Object.values(CITY_DATA).map(({ city }) => ({ ...city }));
}

const siteCountFor = (areaId: string) =>
  seeded(`count:${areaId}`).number.int({ min: 1, max: 10 });

function spotsFor(areaId: string) {
  const dot = areaId.indexOf(".");
  const cityId = areaId.slice(0, dot);
  const slug = areaId.slice(dot + 1);
  return CITY_DATA[cityId]?.areas.features.find(
    (f) => f.properties.slug === slug,
  )?.properties.sites;
}

function serialPrefix(id: string) {
  const cityId = id.slice(0, id.indexOf("."));
  const words = cityId.split("-");
  return (
    words.length > 1 ? words.map((w) => w[0]).join("") : cityId.slice(0, 2)
  ).toUpperCase();
}

export function getAreas(cityId: string): AreaCollection | null {
  const data = CITY_DATA[cityId];
  if (!data) return null;
  return {
    type: "FeatureCollection",
    features: data.areas.features.map((f): AreaFeature => {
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
          labelPoint:
            f.properties.labelPoint ??
            (centroid(f.geometry).geometry.coordinates as LngLat),
          siteCount: f.properties.sites?.length ?? siteCountFor(id),
        },
      };
    }),
  };
}

function getArea(areaId: string): AreaFeature | null {
  const cityId = areaId.split(".")[0];
  return (
    getAreas(cityId)?.features.find((f) => f.properties.id === areaId) ?? null
  );
}

function randomPointIn(
  f: ReturnType<typeof seeded>,
  area: AreaFeature,
): LngLat {
  const [minX, minY, maxX, maxY] = bbox(area);
  for (let i = 0; i < 500; i++) {
    const p: LngLat = [
      f.number.float({ min: minX, max: maxX }),
      f.number.float({ min: minY, max: maxY }),
    ];
    if (booleanPointInPolygon(point(p), area)) return p;
  }
  throw new Error(`Could not place a point inside ${area.properties.id}`);
}

function siteLayout(id: string, area: AreaFeature, n: number) {
  const f = seeded(`site:${id}`);
  const spot = spotsFor(area.properties.id)?.[n];
  const location = spot ? spot.location : randomPointIn(f, area);
  const headingDeg = f.helpers.arrayElement([180, 165, 195, 150, 210, 135]);
  const commissionedAt = f.date
    .between({ from: "2019-01-01", to: "2025-12-31" })
    .toISOString();
  const arrayCount = f.helpers.weightedArrayElement([
    { weight: 2, value: 1 },
    { weight: 3, value: 2 },
    { weight: 3, value: 3 },
    { weight: 2, value: 4 },
    { weight: 1, value: 5 },
  ]);
  return { location, headingDeg, commissionedAt, arrayCount };
}

function buildSite(area: AreaFeature, n: number): Site {
  const id = siteId(area.properties.id, n);
  const layout = siteLayout(id, area, n);
  const arrays = buildArrays(id, layout);
  const spot = spotsFor(area.properties.id)?.[n];
  return {
    id,
    areaId: area.properties.id,
    name: spot
      ? `${spot.name} PV`
      : `${area.properties.name} PV-${String(n + 1).padStart(2, "0")}`,
    location: layout.location,
    status: worstStatus(arrays.map((a) => a.status)),
    capacityKw: (arrays.length * PANELS_PER_ARRAY * PANEL_RATED_W) / 1000,
    arrayCount: arrays.length,
    headingDeg: layout.headingDeg,
    commissionedAt: layout.commissionedAt,
  };
}

export function getSites(areaId: string): Site[] | null {
  const area = getArea(areaId);
  if (!area) return null;
  return Array.from({ length: area.properties.siteCount }, (_, n) =>
    buildSite(area, n),
  );
}

function findSite(id: string) {
  const parsed = parseSiteId(id);
  if (!parsed) return null;
  const area = getArea(parsed.areaId);
  if (!area || parsed.n >= area.properties.siteCount) return null;
  return { area, layout: siteLayout(id, area, parsed.n) };
}

function buildArrays(
  site: string,
  layout: ReturnType<typeof siteLayout>,
): SolarArray[] {
  const cols = layout.arrayCount > 3 ? 2 : 1;
  const rows = Math.ceil(layout.arrayCount / cols);

  return Array.from({ length: layout.arrayCount }, (_, n) => {
    const id = arrayId(site, n);
    const col = n % cols;
    const row = Math.floor(n / cols);

    const x = (col - (cols - 1) / 2) * COL_PITCH_M;
    const z = (row - (rows - 1) / 2) * ROW_PITCH_M;
    const panels = buildPanels(id);
    return {
      id,
      siteId: site,
      name: `Array ${ARRAY_LETTERS[n]}`,
      location: modelPointToLngLat(layout.location, layout.headingDeg, [
        x,
        0,
        z,
      ]),
      headingDeg: layout.headingDeg,
      tiltDeg: MODEL.tiltDeg,
      layout: { rows: MODEL.rows, cols: MODEL.cols },
      modelKey: DEFAULT_MODEL_KEY,
      status: worstStatus(panels.map((p) => p.status)),
    };
  });
}

export function getArrays(site: string): SolarArray[] | null {
  const found = findSite(site);
  return found ? buildArrays(site, found.layout) : null;
}

function arrayExists(id: string) {
  const parsed = parseArrayId(id);
  if (!parsed) return false;
  const found = findSite(parsed.siteId);
  return Boolean(found && parsed.n < found.layout.arrayCount);
}

function buildPanel(array: string, slot: number): Panel {
  const id = panelId(array, slot);
  const f = seeded(`panel:${id}`);

  const status = f.helpers.weightedArrayElement<Status>([
    { weight: 985, value: "ok" },
    { weight: 10, value: "warning" },
    { weight: 4, value: "fault" },
    { weight: 1, value: "offline" },
  ]);
  const producing = status === "ok" || status === "warning";

  return {
    id,
    arrayId: array,
    row: Math.floor(slot / MODEL.cols),
    col: slot % MODEL.cols,
    status,
    ratedPowerW: PANEL_RATED_W,
    telemetry: {
      powerW: 0,
      voltageV:
        status === "offline"
          ? 0
          : f.number.float({ min: 0, max: 2.5, fractionDigits: 1 }),
      currentA: 0,
      temperatureC: f.number.float({ min: 14, max: 22, fractionDigits: 1 }),
      at:
        status === "offline"
          ? f.date.recent({ days: 3 }).toISOString()
          : new Date().toISOString(),
    },
    yield: {
      todayKwh: producing
        ? Number(
            (
              f.number.float({ min: 1.6, max: 2.4, fractionDigits: 2 }) *
              (status === "warning" ? 0.7 : 1)
            ).toFixed(2),
          )
        : 0,
      totalMwh: f.number.float({ min: 1.2, max: 4.8, fractionDigits: 2 }),
    },
    info: {
      serial: `${serialPrefix(array)}-${f.string.alphanumeric({ length: 10, casing: "upper" })}`,
      manufacturer: f.helpers.arrayElement([
        "Helion",
        "Sahra Solar",
        "Nordlicht",
        "Qamar PV",
      ]),
      model: f.helpers.arrayElement([
        "HX-450M",
        "SR-450 Mono",
        "NL 450 Bifacial",
        "QP-450",
      ]),
      installedAt: f.date
        .between({ from: "2019-01-01", to: "2025-12-31" })
        .toISOString(),
      efficiencyPct:
        status === "ok"
          ? f.number.float({ min: 20.5, max: 22.4, fractionDigits: 1 })
          : f.number.float({ min: 14, max: 19.5, fractionDigits: 1 }),
    },
  };
}

function buildPanels(array: string): Panel[] {
  return Array.from({ length: PANELS_PER_ARRAY }, (_, slot) =>
    buildPanel(array, slot),
  );
}

export function getPanels(array: string): Panel[] | null {
  return arrayExists(array) ? buildPanels(array) : null;
}

export function getPanel(id: string): Panel | null {
  const parsed = parsePanelId(id);
  if (
    !parsed ||
    parsed.slot >= PANELS_PER_ARRAY ||
    !arrayExists(parsed.arrayId)
  )
    return null;
  return buildPanel(parsed.arrayId, parsed.slot);
}
