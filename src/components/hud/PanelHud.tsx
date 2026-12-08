"use client";

import { useCallback, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useMapRoute } from "@/hooks/useMapRoute";
import { routes } from "@/lib/routes";
import { STATUS } from "@/lib/status";
import { useArrays, usePanels } from "@/store/data";
import { useUi } from "@/store/ui";
import BackButton from "./BackButton";
import { HudMessage } from "./HudCard";

export default function PanelHud() {
  const router = useRouter();
  const { cityId, areaId, siteId, arrayId, panelId } = useMapRoute();
  const { arrays } = useArrays(siteId);
  const { panels, status } = usePanels(arrayId);
  const array = arrays?.find((a) => a.id === arrayId);

  const ordered = useMemo(
    () => [...(panels ?? [])].sort((a, b) => a.row - b.row || a.col - b.col),
    [panels],
  );
  const position = ordered.findIndex((p) => p.id === panelId);
  const panel = position >= 0 ? ordered[position] : null;

  const step = useCallback(
    (dir: 1 | -1) => {
      if (
        !areaId ||
        !siteId ||
        !arrayId ||
        position < 0 ||
        useUi.getState().transitioning
      )
        return;
      const next = ordered[(position + dir + ordered.length) % ordered.length];
      router.replace(routes.panel(cityId, areaId, siteId, arrayId, next.id));
    },
    [router, cityId, areaId, siteId, arrayId, ordered, position],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") step(1);
      else if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [step]);

  const t = panel?.telemetry;
  const y = panel?.yield;
  const info = panel?.info;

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
        <div className="mt-3">
          <HudMessage en="Panel not found" ar="اللوح غير موجود" />
        </div>
      )}

      {panel && (
        <div className="mt-3 space-y-3">
          <div className="space-y-1">
            {array && (
              <p className="text-[11px] text-slate-400">{array.name}</p>
            )}
            <h2 className="text-lg font-semibold leading-tight text-slate-50">
              Panel {position + 1}{" "}
              <span className="text-sm font-normal text-slate-500">
                of {ordered.length}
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
              <span className="ml-auto text-[10px] text-slate-500">
                row {panel.row + 1} · col {panel.col + 1}
              </span>
            </p>
          </div>

          {t && (
            <div className="rounded-lg border border-white/5 bg-white/5 p-2.5">
              <p className="text-[10px] uppercase tracking-wider text-slate-400">
                Live output ·{" "}
                <span lang="ar" dir="rtl">
                  الإنتاج الحالي
                </span>
              </p>
              <p className="text-2xl font-semibold tabular-nums text-slate-50">
                {t.powerW}{" "}
                <span className="text-sm font-normal text-slate-400">W</span>
              </p>
              {t.powerW === 0 && (
                <p className="text-[10px] text-slate-500">
                  Night: no production. Showing today&apos;s totals.
                </p>
              )}
            </div>
          )}

          <dl className="grid grid-cols-2 gap-2">
            {y && <Metric en="Today" ar="اليوم" value={`${y.todayKwh} kWh`} />}
            {y && (
              <Metric en="Lifetime" ar="الإجمالي" value={`${y.totalMwh} MWh`} />
            )}
            {info?.efficiencyPct !== undefined && (
              <Metric
                en="Efficiency"
                ar="الكفاءة"
                value={`${info.efficiencyPct}%`}
              />
            )}
            {t && (
              <Metric
                en="Temperature"
                ar="الحرارة"
                value={`${t.temperatureC} °C`}
              />
            )}
            {t && <Metric en="Voltage" ar="الجهد" value={`${t.voltageV} V`} />}
            {t && <Metric en="Current" ar="التيار" value={`${t.currentA} A`} />}
          </dl>

          <dl className="space-y-1 border-t border-white/5 pt-2 text-[11px]">
            {(info?.manufacturer || info?.model) && (
              <Row
                label="Model"
                value={[info.manufacturer, info.model]
                  .filter(Boolean)
                  .join(" ")}
              />
            )}
            <Row label="Rated" value={`${panel.ratedPowerW} W`} />
            {info?.serial && <Row label="Serial" value={info.serial} mono />}
            {info?.installedAt && (
              <Row
                label="Installed"
                value={new Date(info.installedAt).toLocaleDateString("en-GB")}
              />
            )}
            {t && <Row label="Last seen" value={timeAgo(t.at)} />}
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
