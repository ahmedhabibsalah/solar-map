/** Single source of truth for map URLs. */
export const routes = {
  city: (cityId: string) => `/${cityId}`,
  area: (cityId: string, areaId: string) =>
    `/${cityId}/area/${encodeURIComponent(areaId)}`,
  site: (cityId: string, areaId: string, siteId: string) =>
    `${routes.area(cityId, areaId)}/site/${encodeURIComponent(siteId)}`,
  panel: (cityId: string, areaId: string, siteId: string, panelId: string) =>
    `${routes.site(cityId, areaId, siteId)}/panel/${encodeURIComponent(panelId)}`,
};
