import { useEffect } from "react";
import { create } from "zustand";
import { api } from "@/lib/api";
import type { AreaCollection } from "@/lib/types";

type Status = "loading" | "ready" | "error";

interface AreasState {
  byCity: Record<string, AreaCollection>;
  status: Record<string, Status>;
  load: (cityId: string) => Promise<void>;
}

export const useAreasStore = create<AreasState>((set, get) => ({
  byCity: {},
  status: {},
  load: async (cityId) => {
    const current = get().status[cityId];
    if (current === "loading" || current === "ready") return;
    set((s) => ({ status: { ...s.status, [cityId]: "loading" } }));
    try {
      const data = await api.areas(cityId);
      set((s) => ({
        byCity: { ...s.byCity, [cityId]: data },
        status: { ...s.status, [cityId]: "ready" },
      }));
    } catch (err) {
      console.error(err);
      set((s) => ({ status: { ...s.status, [cityId]: "error" } }));
    }
  },
}));
export function useAreas(cityId: string | undefined) {
  const data = useAreasStore((s) => (cityId ? s.byCity[cityId] : undefined));
  const status = useAreasStore((s) => (cityId ? s.status[cityId] : undefined));
  const load = useAreasStore((s) => s.load);

  useEffect(() => {
    if (cityId) void load(cityId);
  }, [cityId, load]);

  return { areas: data ?? null, status: status ?? "loading" };
}
