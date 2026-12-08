export const siteId = (areaId: string, n: number) => `${areaId}--s${n}`;
export const panelId = (siteIdValue: string, i: number) =>
  `${siteIdValue}--p${i}`;

export function parseSiteId(id: string) {
  const m = /^(.+)--s(\d+)$/.exec(id);
  return m ? { areaId: m[1], n: Number(m[2]) } : null;
}

export function parsePanelId(id: string) {
  const m = /^(.+--s\d+)--p(\d+)$/.exec(id);
  return m ? { siteId: m[1], index: Number(m[2]) } : null;
}
