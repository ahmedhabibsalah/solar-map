import { Suspense } from "react";
import { notFound } from "next/navigation";
import MapFrame from "@/components/map/MapFrame";
import MapShellClient from "@/components/map/MapShellClient";
import { CITIES, getCity } from "@/lib/cities";

export function generateStaticParams() {
  return CITIES.map((c) => ({ city: c.id }));
}

type CityParams = LayoutProps<"/[city]">["params"];

async function CityMap({ params }: { params: CityParams }) {
  const { city: cityId } = await params;
  const city = getCity(cityId);
  if (!city) notFound();
  return <MapShellClient city={city} />;
}

export default function CityLayout({
  children,
  params,
}: LayoutProps<"/[city]">) {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 sm:py-12">
      <header className="max-w-2xl space-y-2">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-sky-300/80">
          Proof of concept
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-50 sm:text-3xl">
          Solar fleet: night view
        </h1>
        <p className="text-sm leading-relaxed text-slate-400 sm:text-base">
          Pick an area to see its solar sites, then select a panel to inspect
          it. Expand the map for a full-screen view. Esc goes back one level,
          then exits full screen.
        </p>
      </header>

      <MapFrame>
        <Suspense fallback={<div className="absolute inset-0 bg-[#05070d]" />}>
          <CityMap params={params} />
        </Suspense>
        <div className="pointer-events-none absolute inset-0">{children}</div>
      </MapFrame>
    </main>
  );
}
