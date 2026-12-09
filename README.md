# Solar Night Map

A 3D night-time map for solar fleets: drill down from a city, to an area, to a site, to one of its arrays, to a single panel.

**Live demo:** [link] · **Video:** [link]

![Demo](docs/demo.gif)

## What it does

| Level     | What you see                                                                        |
| --------- | ----------------------------------------------------------------------------------- |
| **City**  | Areas (districts) as colored regions with bilingual (Arabic/English) labels         |
| **Area**  | Sites as 3D symbols on the map; overlapping sites cluster with a count and a picker |
| **Site**  | All of the site's arrays at true scale, from a fixed camera                         |
| **Array** | A square-on view of one array; each panel glows by status and is clickable          |
| **Panel** | The panel lifts out of the array, flat and facing you, with its full data card      |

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

## Data source and API contract

The map reads everything from one data source that implements a small, read-only API:

| Endpoint                          | Returns                            |
| --------------------------------- | ---------------------------------- |
| `GET /cities`                     | `City[]`                           |
| `GET /cities/:cityId/areas`       | Areas as a GeoJSON FeatureCollection |
| `GET /areas/:areaId/sites`        | `Site[]`                           |
| `GET /sites/:siteId/arrays`       | `SolarArray[]`                     |
| `GET /arrays/:arrayId/panels`     | `Panel[]`                          |
| `GET /panels/:panelId`            | `Panel`                            |

The full contract is in [`docs/openapi.yaml`](docs/openapi.yaml) and [`src/lib/types.ts`](src/lib/types.ts).
In short: IDs are opaque strings, coordinates are `[lng, lat]`, units live in field names, timestamps
are ISO 8601 UTC, panels are addressed by `row`/`col`, and errors are `{ "error": { "code", "message" } }`.

**Built-in mock.** By default the app uses its own mock (`/api`, Next route handlers) with
deterministic data for Port Said (`/port-said`, districts with random sites) and Dubai (`/dubai`,
one urban area with sites at fixed spots in its industrial zones): the same request always returns
the same data. An area in `src/data/cities/<city>/areas.json` may list `sites` (name + `[lng, lat]`)
to place sites at known spots instead of random ones.

**Your own backend.** Point the app at any server that implements the contract:

```bash
# .env.local
NEXT_PUBLIC_DATA_SOURCE_URL=https://api.example.com/solar/v1
NEXT_PUBLIC_DEFAULT_CITY=cairo   # city opened by "/" (default: dubai)
```

The server must allow CORS from the app's origin. Responses are validated at the boundary
(`src/lib/contract.ts`), so a mismatch shows a clear message instead of a broken map.
If your API has different shapes, map them to the contract in [`src/lib/adapter.ts`](src/lib/adapter.ts);
nothing else needs to change.

**More cities in the mock.** Add `src/data/cities/<id>/city.json` and `areas.json`
(GeoJSON polygons) and register them in `src/data/cities/index.ts`. Sites, arrays and panels are generated.

**More array models.** 3D models are registered in `src/lib/models.ts` by `modelKey`, with their
size, tilt and a map from panel `row`/`col` to the node in the GLB.

## Design notes

- **MapLibre, not Leaflet.** Leaflet is great for 2D maps but has no WebGL, tilt or rotation. 3D arrays on the map need all three.
- **One persistent map.** It lives in the city layout, so navigating between levels never reloads it.
- **A single camera controller** frames each level with `fitBounds` and computed zooms, so it adapts to any screen size. Input is locked while the camera moves.
- **Fixed cameras from site level down.** It's an inspection view, not a 3D viewer.
- **The API never sees the 3D model.** Panels are addressed by `row`/`col`; a model registry maps them to GLB nodes.
- **Arrays scale up when zoomed out** so they stay visible as symbols, and are true to scale up close.

## Project structure

```
src/
  app/                 routes: /[city]/area/[areaId]/site/[siteId]/array/[arrayId]/panel/[panelId] + mock API
  components/map/      map shell, areas, labels, camera controller, expandable frame
  components/sites/    3D arrays and site symbols, clustering, cluster picker
  components/panel/    panel close-up viewer
  components/hud/      info cards for each level
  data/cities/         mock cities (city.json + areas.json per city)
  lib/                 contract (types, schemas, adapter, api client), models, geo, night style, mock backend
  store/               data hooks, fetch cache, UI state
docs/openapi.yaml      the API contract
```

## Credits and licenses

- **3D model:** "soler panel setup" by [kking88gb](https://sketchfab.com/kking88gb), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Changes: recompressed (meshopt, WebP texture). The panel close-up uses a generated cell texture.
- **District boundaries (Port Said):** OCHA ROMENA/HDX, CAPMAS, via [geoBoundaries](https://www.geoboundaries.org), [CC BY 3.0 IGO](https://creativecommons.org/licenses/by/3.0/igo/). Changes: clipped to the urban area and simplified.
- **Dubai outline:** © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors, via [geoBoundaries](https://www.geoboundaries.org), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Changes: clipped to the urban area and simplified. Site spots are approximate and fictional.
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
