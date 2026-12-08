"use client";

import { useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useMapRoute } from "@/hooks/useMapRoute";
import { panelId as toPanelId, parsePanelId } from "@/lib/ids";
import { PANEL_LAYOUT, panelNumber } from "@/lib/model";
import { routes } from "@/lib/routes";
import { STATUS } from "@/lib/status";
import { usePanels, useSites } from "@/store/sites";
import { useUi } from "@/store/ui";
import BackButton from "./BackButton";

const SLOTS = PANEL_LAYOUT.length;

export default function PanelHud() {
  const router = useRouter();
  const { cityId, areaId, siteId, panelId } = useMapRoute();
  const { sites } = useSites(areaId);
  const { panels, status } = usePanels(siteId);
  const site = sites?.find((s) => s.id === siteId);
  const index = panelId ? (parsePanelId(panelId)?.index ?? null) : null;
  const panel = panels?.find((p) => p.index === index);
  const number = index !== null ? panelNumber(index) : 0;

  const step = useCallback(
    (dir: 1 | -1) => {
      if (!siteId || !areaId || !number || useUi.getState().transitioning)
        return;
      const slot = (number - 1 + dir + SLOTS) % SLOTS;
      const next = PANEL_LAYOUT[slot];
      router.replace(
        routes.panel(cityId, areaId, siteId, toPanelId(siteId, next)),
      );
    },
    [router, cityId, areaId, siteId, number],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") step(1);
      else if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [step]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: 0.3 }}
      className="pointer-events-auto absolute inset-x-3 bottom-3 max-h-[52%] overflow-y-auto rounded-xl border border-white/10 bg-slate-950/80 p-3 shadow-2xl backdrop-blur-md sm:inset-x-auto sm:bottom-auto sm:left-3 sm:top-3 sm:max-h-[calc(100%-1.5rem)] sm:w-72"
    >
      <div className="flex items-center justify-between gap-2">
        <BackButton />
        <div className="flex gap-1">
          <StepButton
            label="Previous panel"
            onClick={() => step(-1)}
            d="M15 18l-6-6 6-6"
          />
          <StepButton
            label="Next panel"
            onClick={() => step(1)}
            d="M9 18l6-6-6-6"
          />
        </div>
      </div>

      {status === "loading" && (
        <div className="mt-3 h-40 animate-pulse rounded bg-white/5" />
      )}

      {status !== "loading" && !panel && (
        <p className="mt-3 text-sm text-slate-300">
          Panel not found ·{" "}
          <span lang="ar" dir="rtl">
            اللوح غير موجود
          </span>
        </p>
      )}

      {panel && (
        <div className="mt-3 space-y-3">
          <div className="space-y-1">
            {site && <p className="text-[11px] text-slate-400">{site.name}</p>}
            <h2 className="text-lg font-semibold leading-tight text-slate-50">
              Panel {number}{" "}
              <span className="text-sm font-normal text-slate-500">
                of {SLOTS}
              </span>
            </h2>
            <p className="flex items-center gap-1.5 text-xs text-slate-200">
              <span
                className="h-2 w-2 rounded-full"
                style={{
                  background: STATUS[panel.status].color,
                  boxShadow: `0 0 8px ${STATUS[panel.status].color}`,
                }}
              />
              {STATUS[panel.status].en} ·{" "}
              <span lang="ar" dir="rtl">
                {STATUS[panel.status].ar}
              </span>
            </p>
          </div>

          <div className="rounded-lg border border-white/5 bg-white/5 p-2.5">
            <p className="text-[10px] uppercase tracking-wider text-slate-400">
              Live output ·{" "}
              <span lang="ar" dir="rtl">
                الإنتاج الحالي
              </span>
            </p>
            <p className="text-2xl font-semibold tabular-nums text-slate-50">
              {panel.powerW}{" "}
              <span className="text-sm font-normal text-slate-400">W</span>
            </p>
            <p className="text-[10px] text-slate-500">
              Night: no production. Showing today&apos;s totals.
            </p>
          </div>

          <dl className="grid grid-cols-2 gap-2">
            <Metric
              en="Today"
              ar="اليوم"
              value={`${panel.yieldTodayKwh} kWh`}
            />
            <Metric
              en="Lifetime"
              ar="الإجمالي"
              value={`${panel.yieldTotalMwh} MWh`}
            />
            <Metric
              en="Efficiency"
              ar="الكفاءة"
              value={`${panel.efficiencyPct}%`}
            />
            <Metric
              en="Temperature"
              ar="الحرارة"
              value={`${panel.temperatureC} °C`}
            />
            <Metric en="Voltage" ar="الجهد" value={`${panel.voltageV} V`} />
            <Metric en="Current" ar="التيار" value={`${panel.currentA} A`} />
          </dl>

          <dl className="space-y-1 border-t border-white/5 pt-2 text-[11px]">
            <Row label="Model" value={`${panel.manufacturer} ${panel.model}`} />
            <Row label="Rated" value={`${panel.ratedPowerW} W`} />
            <Row label="Serial" value={panel.serial} mono />
            <Row
              label="Installed"
              value={new Date(panel.installedAt).toLocaleDateString("en-GB")}
            />
            <Row label="Last seen" value={timeAgo(panel.lastSeen)} />
          </dl>

          <p className="hidden text-[10px] text-slate-500 sm:block">
            <kbd className="rounded border border-white/15 px-1">←</kbd>{" "}
            <kbd className="rounded border border-white/15 px-1">→</kbd> switch
            panel ·{" "}
            <kbd className="rounded border border-white/15 px-1">Esc</kbd> back
            to the array
          </p>
        </div>
      )}
    </motion.div>
  );
}

function StepButton({
  label,
  onClick,
  d,
}: {
  label: string;
  onClick: () => void;
  d: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-200 transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-sky-400"
    >
      <svg
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        <path d={d} />
      </svg>
    </button>
  );
}

function Metric({ en, ar, value }: { en: string; ar: string; value: string }) {
  return (
    <div className="rounded-lg bg-white/5 px-2 py-1.5">
      <dt className="flex justify-between gap-1 text-[10px] text-slate-400">
        <span>{en}</span>
        <span lang="ar" dir="rtl">
          {ar}
        </span>
      </dt>
      <dd className="text-sm font-semibold tabular-nums text-slate-100">
        {value}
      </dd>
    </div>
  );
}

function Row({
  label,
  value,
  mono,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="flex justify-between gap-3">
      <dt className="text-slate-500">{label}</dt>
      <dd
        className={`truncate text-right text-slate-200 ${mono ? "font-mono" : ""}`}
      >
        {value}
      </dd>
    </div>
  );
}

function timeAgo(iso: string) {
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (mins < 2) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.round(mins / 60);
  if (hours < 48) return `${hours} h ago`;
  return `${Math.round(hours / 24)} days ago`;
}
