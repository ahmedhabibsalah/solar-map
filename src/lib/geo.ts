import type { LngLat } from "./types";

const EARTH_M_PER_DEG = 111_320;

export function metersPerPixel(latitude: number, zoom: number) {
  return (
    (40075016.686 * Math.cos((latitude * Math.PI) / 180)) / (512 * 2 ** zoom)
  );
}

export function offsetLngLat(
  [lng, lat]: LngLat,
  eastM: number,
  northM: number,
): LngLat {
  return [
    lng + eastM / (EARTH_M_PER_DEG * Math.cos((lat * Math.PI) / 180)),
    lat + northM / EARTH_M_PER_DEG,
  ];
}

export const modelRotationY = (headingDeg: number) =>
  (-(headingDeg - 180) * Math.PI) / 180;

export const viewBearing = (headingDeg: number) => headingDeg - 180;

export function modelPointToLngLat(
  origin: LngLat,
  headingDeg: number,
  [x, , z]: [number, number, number],
): LngLat {
  const t = modelRotationY(headingDeg);
  const rx = x * Math.cos(t) + z * Math.sin(t);
  const rz = -x * Math.sin(t) + z * Math.cos(t);
  return offsetLngLat(origin, rx, -rz);
}
