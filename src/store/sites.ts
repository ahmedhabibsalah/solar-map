import { api } from "@/lib/api";
import { useCached } from "./cache";

export function useSites(areaId: string | null) {
  const { data, status } = useCached(areaId ? `sites:${areaId}` : null, () =>
    api.sites(areaId!),
  );
  return { sites: data, status };
}

export function usePanels(siteId: string | null) {
  const { data, status } = useCached(siteId ? `panels:${siteId}` : null, () =>
    api.panels(siteId!),
  );
  return { panels: data, status };
}
