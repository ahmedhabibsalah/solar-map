export const siteId = (areaId: string, n: number) => `${areaId}--s${n}`;
export const arrayId = (site: string, n: number) => `${site}--a${n}`;
export const panelId = (array: string, slot: number) => `${array}--p${slot}`;

export function parseSiteId(id: string) {
  const m = /^(.+)--s(\d+)$/.exec(id);
  return m ? { areaId: m[1], n: Number(m[2]) } : null;
}

export function parseArrayId(id: string) {
  const m = /^(.+--s\d+)--a(\d+)$/.exec(id);
  return m ? { siteId: m[1], n: Number(m[2]) } : null;
}

export function parsePanelId(id: string) {
  const m = /^(.+--a\d+)--p(\d+)$/.exec(id);
  return m ? { arrayId: m[1], slot: Number(m[2]) } : null;
}
