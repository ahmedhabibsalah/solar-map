import dubaiAreas from "./dubai/areas.json";
import dubai from "./dubai/city.json";
import portSaidAreas from "./port-said/areas.json";
import portSaid from "./port-said/city.json";

export interface RawSiteSpot {
  name: string;
  location: [number, number];
}

export interface RawAreaProps {
  slug: string;
  name: string;
  nameAr?: string;
  color?: string;
  labelPoint?: [number, number];
  sites?: RawSiteSpot[];
}

export interface CityData {
  city: {
    id: string;
    name: string;
    nameAr?: string;
    center: [number, number];
    attribution?: { text: string; url?: string };
  };
  areas: {
    features: Array<{
      properties: RawAreaProps;
      geometry: GeoJSON.Polygon | GeoJSON.MultiPolygon;
    }>;
  };
}

export const CITY_DATA: Record<string, CityData> = {
  dubai: {
    city: dubai as CityData["city"],
    areas: dubaiAreas as unknown as CityData["areas"],
  },
  "port-said": {
    city: portSaid as CityData["city"],
    areas: portSaidAreas as unknown as CityData["areas"],
  },
};
