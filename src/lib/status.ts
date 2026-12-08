import type { PanelStatus } from "./types";

export const STATUS: Record<
  PanelStatus,
  { color: string; en: string; ar: string }
> = {
  ok: { color: "#34d399", en: "Healthy", ar: "سليم" },
  warning: { color: "#fbbf24", en: "Warning", ar: "تحذير" },
  fault: { color: "#f87171", en: "Fault", ar: "عطل" },
  offline: { color: "#94a3b8", en: "Offline", ar: "غير متصل" },
};
