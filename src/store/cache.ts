import { useEffect } from "react";
import { create } from "zustand";

type Entry = {
  status: "loading" | "ready" | "error";
  data?: unknown;
  error?: string;
};

interface CacheState {
  entries: Record<string, Entry>;
  load: (key: string, fetcher: () => Promise<unknown>) => Promise<void>;
}

const useCache = create<CacheState>((set, get) => ({
  entries: {},
  load: async (key, fetcher) => {
    if (get().entries[key]) return;
    set((s) => ({ entries: { ...s.entries, [key]: { status: "loading" } } }));
    try {
      const data = await fetcher();
      set((s) => ({
        entries: { ...s.entries, [key]: { status: "ready", data } },
      }));
    } catch (err) {
      console.error(err);
      const error = err instanceof Error ? err.message : String(err);
      set((s) => ({
        entries: { ...s.entries, [key]: { status: "error", error } },
      }));
    }
  },
}));

export function useCached<T>(key: string | null, fetcher: () => Promise<T>) {
  const entry = useCache((s) => (key ? s.entries[key] : undefined));
  const load = useCache((s) => s.load);

  useEffect(() => {
    if (key) void load(key, fetcher);

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, load]);

  return {
    data: (entry?.data as T | undefined) ?? null,
    status: key ? (entry?.status ?? "loading") : ("idle" as const),
    error: entry?.error ?? null,
  };
}
