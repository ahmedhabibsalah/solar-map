import type { Status } from "./types";

export const STATUS: Record<Status, { color: string; en: string; ar: string }> =
  {
    ok: { color: "#34d399", en: "Healthy", ar: "سليم" },
    warning: { color: "#fbbf24", en: "Warning", ar: "تحذير" },
    fault: { color: "#f87171", en: "Fault", ar: "عطل" },
    offline: { color: "#94a3b8", en: "Offline", ar: "غير متصل" },
  };

const SEVERITY: Status[] = ["fault", "offline", "warning", "ok"];

export const worstStatus = (statuses: Status[]): Status =>
  SEVERITY.find((s) => statuses.includes(s)) ?? "ok";
