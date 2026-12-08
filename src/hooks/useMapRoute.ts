"use client";

import { useParams } from "next/navigation";

export type Level = "city" | "area" | "site" | "array" | "panel";

type Params = {
  city: string;
  areaId?: string;
  siteId?: string;
  arrayId?: string;
  panelId?: string;
};

const decode = (v?: string) => (v ? decodeURIComponent(v) : null);

export function useMapRoute() {
  const p = useParams<Params>();
  const areaId = decode(p.areaId);
  const siteId = decode(p.siteId);
  const arrayId = decode(p.arrayId);
  const panelId = decode(p.panelId);
  const level: Level = panelId
    ? "panel"
    : arrayId
      ? "array"
      : siteId
        ? "site"
        : areaId
          ? "area"
          : "city";
  return { cityId: p.city, areaId, siteId, arrayId, panelId, level };
}
