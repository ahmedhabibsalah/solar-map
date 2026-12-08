import type { City } from "./types";

export const CITIES: City[] = [
  {
    id: "port-said",
    name: "Port Said",
    nameAr: "بورسعيد",
    center: [32.293, 31.248],
    zoom: 12.6,
    pitch: 35,
    bearing: -10,
  },
];

export const DEFAULT_CITY_ID = CITIES[0].id;

export function getCity(id: string): City | undefined {
  return CITIES.find((c) => c.id === id);
}
