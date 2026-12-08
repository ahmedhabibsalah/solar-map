const enc = encodeURIComponent;

export const routes = {
  city: (cityId: string) => `/${cityId}`,
  area: (cityId: string, areaId: string) => `/${cityId}/area/${enc(areaId)}`,
  site: (cityId: string, areaId: string, siteId: string) =>
    `${routes.area(cityId, areaId)}/site/${enc(siteId)}`,
  array: (cityId: string, areaId: string, siteId: string, arrayId: string) =>
    `${routes.site(cityId, areaId, siteId)}/array/${enc(arrayId)}`,
  panel: (
    cityId: string,
    areaId: string,
    siteId: string,
    arrayId: string,
    panelId: string,
  ) => `${routes.array(cityId, areaId, siteId, arrayId)}/panel/${enc(panelId)}`,
};
