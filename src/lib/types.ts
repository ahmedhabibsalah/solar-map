import type {
  Feature,
  FeatureCollection,
  MultiPolygon,
  Polygon,
} from "geojson";

export type LngLat = [lng: number, lat: number];
export type Status = "ok" | "warning" | "fault" | "offline";

export interface City {
  id: string;
  name: string;
  nameAr?: string;
  center: LngLat;

  bbox?: [number, number, number, number];

  attribution?: { text: string; url?: string };
}

export interface Area {
  id: string;
  cityId: string;
  name: string;
  nameAr?: string;

  color?: string;

  labelPoint?: LngLat;
  siteCount: number;
}

export type AreaFeature = Feature<Polygon | MultiPolygon, Area>;
export type AreaCollection = FeatureCollection<Polygon | MultiPolygon, Area>;

export type ResolvedArea = Area & Required<Pick<Area, "color" | "labelPoint">>;
export type ResolvedAreaCollection = FeatureCollection<
  Polygon | MultiPolygon,
  ResolvedArea
>;

export interface Site {
  id: string;
  areaId: string;
  name: string;
  location: LngLat;
  status: Status;
  capacityKw: number;
  arrayCount: number;

  headingDeg?: number;
  commissionedAt?: string;
}

export interface SolarArray {
  id: string;
  siteId: string;
  name: string;

  location: LngLat;

  headingDeg: number;
  tiltDeg: number;
  layout: { rows: number; cols: number };

  modelKey: string;
  status: Status;
}

export interface Panel {
  id: string;
  arrayId: string;

  row: number;

  col: number;
  status: Status;
  ratedPowerW: number;
  telemetry?: {
    powerW: number;
    voltageV: number;
    currentA: number;
    temperatureC: number;
    at: string;
  };
  yield?: { todayKwh: number; totalMwh: number };
  info?: {
    serial?: string;
    manufacturer?: string;
    model?: string;
    installedAt?: string;
    efficiencyPct?: number;
  };
}
