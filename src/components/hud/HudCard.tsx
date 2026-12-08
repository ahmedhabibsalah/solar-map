import type { ReactNode } from "react";

export default function HudCard({
  children,
  sheet = false,
}: {
  children: ReactNode;
  sheet?: boolean;
}) {
  const position = sheet
    ? "inset-x-3 bottom-3 max-h-[48%] sm:inset-x-auto sm:bottom-auto sm:left-3 sm:top-3 sm:max-h-[calc(100%-1.5rem)] sm:w-64"
    : "left-3 top-3 max-h-[calc(100%-1.5rem)] w-64 max-w-[calc(100%-4.5rem)]";
  return (
    <div
      className={`pointer-events-auto absolute ${position} flex flex-col gap-3 overflow-y-auto rounded-xl border border-white/10 bg-slate-950/80 p-3 shadow-xl backdrop-blur-md`}
    >
      {children}
    </div>
  );
}

export function HudMessage({
  en,
  ar,
  detail,
}: {
  en: string;
  ar: string;
  detail?: string | null;
}) {
  return (
    <div className="space-y-1">
      <p className="text-sm text-slate-300">
        {en} ·{" "}
        <span lang="ar" dir="rtl">
          {ar}
        </span>
      </p>
      {detail && (
        <p className="break-words text-[11px] text-slate-500">{detail}</p>
      )}
    </div>
  );
}

export function StatusLine({
  color,
  en,
  ar,
}: {
  color: string;
  en: string;
  ar: string;
}) {
  return (
    <p className="flex items-center gap-1.5 text-xs text-slate-300">
      <span
        className="h-2 w-2 rounded-full"
        style={{ background: color, boxShadow: `0 0 8px ${color}` }}
      />
      {en} ·{" "}
      <span lang="ar" dir="rtl">
        {ar}
      </span>
    </p>
  );
}

export function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-white/5 px-1 py-1.5 text-center">
      <dt className="text-[10px] text-slate-400">{label}</dt>
      <dd className="text-xs font-semibold tabular-nums text-slate-100">
        {value}
      </dd>
    </div>
  );
}
