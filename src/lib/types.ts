import type { Feature, FeatureCollection, Polygon } from "geojson";

export type LngLat = [lng: number, lat: number];

export interface City {
  id: string;
  name: string;
  nameAr: string;
  center: LngLat;
  zoom: number;
  pitch: number;
  bearing: number;
}

export interface AreaProperties {
  id: string;
  cityId: string;
  name: string;
  nameAr: string;
  color: string;
  siteCount: number;
  labelPoint: LngLat;
}

export type AreaFeature = Feature<Polygon, AreaProperties>;
export type AreaCollection = FeatureCollection<Polygon, AreaProperties>;

export interface Site {
  id: string;
  areaId: string;
  name: string;
  lngLat: LngLat;
  heading: number;
  panelCount: number;
  capacityKw: number;
  commissionedAt: string;
  status: PanelStatus;
}

export type PanelStatus = "ok" | "warning" | "fault" | "offline";

export interface Panel {
  id: string;
  siteId: string;
  index: number;
  serial: string;
  manufacturer: string;
  model: string;
  ratedPowerW: number;
  status: PanelStatus;
  powerW: number;
  voltageV: number;
  currentA: number;
  temperatureC: number;
  efficiencyPct: number;
  yieldTodayKwh: number;
  yieldTotalMwh: number;
  lastSeen: string;
  installedAt: string;
}
