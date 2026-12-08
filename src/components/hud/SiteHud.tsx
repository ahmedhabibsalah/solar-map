"use client";

import { useRouter } from "next/navigation";
import { useMapRoute } from "@/hooks/useMapRoute";
import { arraysAr, arraysEn } from "@/lib/i18n";
import { routes } from "@/lib/routes";
import { STATUS } from "@/lib/status";
import { useAreas, useArrays, useSites } from "@/store/data";
import { useUi } from "@/store/ui";
import BackButton from "./BackButton";
import HudCard, { HudMessage, Stat, StatusLine } from "./HudCard";

export default function SiteHud() {
  const router = useRouter();
  const { cityId, areaId, siteId } = useMapRoute();
  const { areas } = useAreas(cityId);
  const { sites, status } = useSites(areaId);
  const { arrays, status: arraysStatus, error } = useArrays(siteId);
  const hoveredArrayId = useUi((s) => s.hoveredArrayId);
  const setHoveredArrayId = useUi((s) => s.setHoveredArrayId);
  const transitioning = useUi((s) => s.transitioning);
  const area = areas?.features.find(
    (f) => f.properties.id === areaId,
  )?.properties;
  const site = sites?.find((s) => s.id === siteId);

  return (
    <HudCard sheet>
      <BackButton />

      {status === "loading" && (
        <div className="h-16 animate-pulse rounded bg-white/5" />
      )}
      {status !== "loading" && !site && (
        <HudMessage en="Site not found" ar="الموقع غير موجود" />
      )}

      {site && (
        <>
          <div className="space-y-1">
            {area && (
              <p
                className="text-[11px] uppercase tracking-wider"
                style={{ color: area.color }}
              >
                {area.name}
                {area.nameAr && (
                  <>
                    {" · "}
                    <span lang="ar" dir="rtl">
                      {area.nameAr}
                    </span>
                  </>
                )}
              </p>
            )}
            <h2 className="text-base font-semibold leading-tight text-slate-50">
              {site.name}
            </h2>
            <StatusLine {...STATUS[site.status]} />
          </div>

          <dl className="grid grid-cols-3 gap-2">
            <Stat label="Capacity" value={`${site.capacityKw} kW`} />
            <Stat label="Arrays" value={String(site.arrayCount)} />
            <Stat
              label="Since"
              value={
                site.commissionedAt
                  ? String(new Date(site.commissionedAt).getFullYear())
                  : "—"
              }
            />
          </dl>

          <div>
            <p className="mb-1.5 text-[11px] text-slate-400">
              {arraysEn(site.arrayCount)} ·{" "}
              <span lang="ar" dir="rtl">
                {arraysAr(site.arrayCount)}
              </span>
            </p>
            {arraysStatus === "error" && (
              <HudMessage
                en="Couldn't load arrays"
                ar="تعذر تحميل المصفوفات"
                detail={error}
              />
            )}
            <ul className="space-y-1">
              {arraysStatus === "loading" &&
                Array.from({ length: site.arrayCount }, (_, i) => (
                  <li
                    key={i}
                    className="h-8 animate-pulse rounded-lg bg-white/5"
                  />
                ))}
              {arrays?.map((a) => (
                <li key={a.id}>
                  <button
                    type="button"
                    disabled={transitioning}
                    onClick={() =>
                      router.push(routes.array(cityId, areaId!, site.id, a.id))
                    }
                    onMouseEnter={() => setHoveredArrayId(a.id)}
                    onMouseLeave={() => setHoveredArrayId(null)}
                    onFocus={() => setHoveredArrayId(a.id)}
                    onBlur={() => setHoveredArrayId(null)}
                    className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition focus-visible:outline-2 focus-visible:outline-sky-400 ${
                      hoveredArrayId === a.id
                        ? "bg-white/10 text-slate-50"
                        : "bg-white/5 text-slate-200 hover:bg-white/10"
                    }`}
                  >
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ background: STATUS[a.status].color }}
                      title={STATUS[a.status].en}
                    />
                    <span className="flex-1 font-medium">{a.name}</span>
                    <span className="tabular-nums text-slate-400">
                      {a.layout.rows * a.layout.cols} panels
                    </span>
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden
                      className="text-slate-500"
                    >
                      <path d="M9 18l6-6-6-6" />
                    </svg>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </>
      )}
    </HudCard>
  );
}
