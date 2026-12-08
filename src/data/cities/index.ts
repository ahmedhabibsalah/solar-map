import portSaidAreas from "./port-said/areas.json";
import portSaid from "./port-said/city.json";

export interface RawAreaProps {
  slug: string;
  name: string;
  nameAr?: string;
  color?: string;
  labelPoint?: [number, number];
}

export interface CityData {
  city: { id: string; name: string; nameAr?: string; center: [number, number] };
  areas: {
    features: Array<{ properties: RawAreaProps; geometry: GeoJSON.Polygon }>;
  };
}

export const CITY_DATA: Record<string, CityData> = {
  "port-said": {
    city: portSaid as CityData["city"],
    areas: portSaidAreas as unknown as CityData["areas"],
  },
};
