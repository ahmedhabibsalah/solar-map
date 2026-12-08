"use client";

import { useParams } from "next/navigation";

export type Level = "city" | "area" | "site" | "panel";

type Params = {
  city: string;
  areaId?: string;
  siteId?: string;
  panelId?: string;
};

const decode = (v?: string) => (v ? decodeURIComponent(v) : null);

export function useMapRoute() {
  const p = useParams<Params>();
  const areaId = decode(p.areaId);
  const siteId = decode(p.siteId);
  const panelId = decode(p.panelId);
  const level: Level = panelId
    ? "panel"
    : siteId
      ? "site"
      : areaId
        ? "area"
        : "city";
  return { cityId: p.city, areaId, siteId, panelId, level };
}
