import type { Map as MapLibreMap } from "maplibre-gl";

const PAINT: Array<[layer: string, prop: string, value: unknown]> = [
  ["background", "background-color", "#070b14"],
  ["water", "fill-color", "#0a1830"],
  ["waterway", "line-color", "#0a1830"],
  ["landuse_residential", "fill-color", "#0a0f1c"],
  ["landcover_wood", "fill-color", "#0b1716"],
  ["landuse_park", "fill-color", "#0b1716"],
  ["building", "fill-color", "#0d1424"],
  ["building", "fill-outline-color", "#1a2440"],
  ["highway_path", "line-color", "#121a2c"],
  ["highway_minor", "line-color", "#131b2d"],
  ["highway_major_casing", "line-color", "rgba(90,110,160,0.35)"],
  ["highway_major_inner", "line-color", "#1a2236"],
  ["highway_major_subtle", "line-color", "#1a2236"],
  ["highway_motorway_casing", "line-color", "rgba(120,110,80,0.45)"],
  ["highway_motorway_subtle", "line-color", "#1c1f2a"],
  ["highway_name_other", "text-color", "#4b5878"],
  ["highway_name_motorway", "text-color", "#5b6888"],
];

const LABEL_LAYERS = [
  "place_other",
  "place_suburb",
  "place_village",
  "place_town",
  "place_city",
  "place_city_large",
  "water_name",
];

const GLOW_LAYER = "night-road-glow";

function setPaint(
  map: MapLibreMap,
  layer: string,
  prop: string,
  value: unknown,
) {
  if (!map.getLayer(layer)) return;
  try {
    map.setPaintProperty(layer, prop as never, value as never);
  } catch {}
}

export function applyNightStyle(map: MapLibreMap) {
  for (const [layer, prop, value] of PAINT) setPaint(map, layer, prop, value);
  for (const layer of LABEL_LAYERS) {
    setPaint(map, layer, "text-color", "#5d6b8f");
    setPaint(map, layer, "text-halo-color", "rgba(5,7,13,0.85)");
  }

  const roads = map.getLayer("highway_major_casing");
  if (roads && "source" in roads && !map.getLayer(GLOW_LAYER)) {
    try {
      map.addLayer(
        {
          id: GLOW_LAYER,
          type: "line",
          source: roads.source as string,
          "source-layer": "transportation",
          filter: [
            "match",
            ["get", "class"],
            ["motorway", "trunk", "primary", "secondary"],
            true,
            false,
          ],
          layout: { "line-join": "round", "line-cap": "round" },
          paint: {
            "line-color": "#f59e0b",
            "line-opacity": [
              "interpolate",
              ["linear"],
              ["zoom"],
              11,
              0.05,
              15,
              0.14,
            ],
            "line-width": [
              "interpolate",
              ["exponential", 1.6],
              ["zoom"],
              11,
              2,
              16,
              22,
              20,
              120,
            ],
            "line-blur": [
              "interpolate",
              ["linear"],
              ["zoom"],
              11,
              2,
              16,
              14,
              20,
              60,
            ],
          },
        },
        "highway_major_casing",
      );
    } catch {}
  }

  try {
    map.setSky({
      "sky-color": "#05070d",
      "horizon-color": "#18213d",
      "fog-color": "#070b14",
      "sky-horizon-blend": 0.6,
      "horizon-fog-blend": 0.7,
      "fog-ground-blend": 0.4,
    });
  } catch {
    /* sky unsupported: ignore */
  }
}
