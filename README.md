# Solar Night Map

A 3D night-time map for solar fleets: drill down from a city, to a district, to a site, to a single panel.

**Live demo:** [link] · **Video:** [link]

![Demo](docs/demo.gif)

## What it does

| Level     | What you see                                                                      |
| --------- | --------------------------------------------------------------------------------- |
| **City**  | Districts as colored areas with bilingual (Arabic/English) labels and a legend    |
| **Area**  | 3D solar arrays on the map; overlapping sites cluster with a count and a picker   |
| **Site**  | A fixed, square-on view of the array; each panel glows by status and is clickable |
| **Panel** | The panel lifts out of the array, flat and facing you, with its full data card    |

- Every level has its own URL: refresh, deep links, browser back, **Esc** and **Backspace** all work
- Embedded card or full-screen mode, responsive down to phone width
- Keyboard: Esc/Backspace go up a level, ← → switch panels in the close-up
- Respects the OS "reduce motion" setting
- Night palette applied at runtime over an open vector basemap

## Stack

- **Next.js 16** (App Router) + **TypeScript**
- **MapLibre GL** via `react-map-gl`, with **OpenFreeMap** vector tiles (no API key)
- **React Three Fiber** + **drei**, placed on the map with `react-three-map`
- `supercluster` for clustering, `turf` for geometry, `zustand` for UI state, `framer-motion`
- Mock API (Next route handlers) with seeded, deterministic data

## Getting started

```bash
npm install            # also copies MapLibre's web worker into /public
npm run dev
```

Open http://localhost:3000. The optimized 3D model ships in `public/models/`.
To rebuild it from the original download:

```bash
npx gltf-transform optimize source.glb public/models/solar-array.glb \
  --compress meshopt --texture-compress webp --texture-size 1024 \
  --join false --flatten false --instance false --simplify false
```

The `false` flags keep the 12 panel nodes separate so each panel stays clickable.

## Mock API

| Endpoint                        | Returns                 |
| ------------------------------- | ----------------------- |
| `GET /api/cities`               | Cities                  |
| `GET /api/cities/:cityId/areas` | Districts (GeoJSON)     |
| `GET /api/areas/:areaId/sites`  | Sites in a district     |
| `GET /api/sites/:siteId/panels` | The 12 panels of a site |
| `GET /api/panels/:panelId`      | One panel               |

The data is seeded from each id, so the same request always returns the same data.
To connect a real backend, replace the functions in `src/lib/api.ts`.

## Design notes

- **MapLibre, not Leaflet.** Leaflet is great for 2D maps but has no WebGL, tilt or rotation. 3D arrays on the map need all three.
- **One persistent map.** It lives in the city layout, so navigating between levels never reloads it.
- **A single camera controller** frames each level with `fitBounds` and computed zooms, so it adapts to any screen size. Input is locked while the camera moves.
- **Fixed cameras at site and panel level.** It's an inspection view, not a 3D viewer.
- **Arrays scale up when zoomed out** so they stay visible as symbols, and are true to scale up close.

## Project structure

```
src/
  app/                 routes: /[city]/area/[areaId]/site/[siteId]/panel/[panelId] + mock API
  components/map/      map shell, areas, labels, camera controller, expandable frame
  components/sites/    3D arrays, clustering, cluster picker
  components/panel/    panel close-up viewer
  components/hud/      info cards for each level
  lib/                 types, routes, model helpers, night style, mock data
  store/               UI state and fetch cache
```

## Credits and licenses

- **3D model:** "soler panel setup" by [kking88gb](https://sketchfab.com/kking88gb), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Changes: recompressed (meshopt, WebP texture). The panel close-up uses a generated cell texture.
- **District boundaries:** OCHA ROMENA/HDX, CAPMAS, via [geoBoundaries](https://www.geoboundaries.org), [CC BY 3.0 IGO](https://creativecommons.org/licenses/by/3.0/igo/). Changes: clipped to the urban area and simplified.
- **Basemap:** [OpenFreeMap](https://openfreemap.org) · © [OpenMapTiles](https://openmaptiles.org) · data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). The public OpenFreeMap instance has no uptime guarantee; self-host the tiles or use a paid provider for production.
- **Telemetry and manufacturer names** in the mock data are fictional.

## License

**Source-available, not open source.** Free for personal and other noncommercial use under the
[PolyForm Noncommercial License 1.0.0](LICENSE). Commercial use, including inside a business
or in a paid product or service, requires a commercial license: contact me via
[LinkedIn](link) or [GitHub](https://github.com/ahmedhabibsalah).

Third-party assets keep their own licenses (see Credits).

## Author

**Ahmed Habib**, frontend engineer focused on energy platforms and data visualization.
[GitHub](https://github.com/ahmedhabibsalah) · [LinkedIn](link) · Open to roles and custom builds.
