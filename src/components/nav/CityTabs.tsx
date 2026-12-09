"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { routes } from "@/lib/routes";
import { useCities } from "@/store/data";
import { useUi } from "@/store/ui";

export default function CityTabs() {
  const params = useParams<{ city?: string }>();
  const current = params.city ? decodeURIComponent(params.city) : null;
  const { cities } = useCities();
  const transitioning = useUi((s) => s.transitioning);

  if (!cities || cities.length < 2) return null;

  return (
    <nav aria-label="Cities">
      <ul className="flex flex-wrap gap-1 rounded-xl border border-white/10 bg-slate-950/60 p-1">
        {cities.map((c) => {
          const active = c.id === current;
          return (
            <li key={c.id}>
              <Link
                href={routes.city(c.id)}
                aria-current={active ? "page" : undefined}
                aria-disabled={transitioning || undefined}
                onClick={(e) => {
                  if (active || transitioning) e.preventDefault();
                }}
                className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm transition ${
                  active
                    ? "bg-sky-400/15 text-sky-200"
                    : "text-slate-400 hover:bg-white/5 hover:text-slate-200"
                }`}
              >
                <span className="font-medium">{c.name}</span>
                {c.nameAr && (
                  <span lang="ar" dir="rtl" className="text-xs opacity-80">
                    {c.nameAr}
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
