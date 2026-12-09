"use client";

import dynamic from "next/dynamic";
import { DATA_SOURCE_URL } from "@/lib/api";
import { useCity } from "@/store/data";

const MapShell = dynamic(() => import("./MapShell"), {
  ssr: false,
  loading: () => <div className="h-full w-full bg-[#05070d]" />,
});

export default function MapShellClient({ cityId }: { cityId: string }) {
  const { city, status, error } = useCity(cityId);

  if (city) return <MapShell key={city.id} city={city} />;
  if (status === "loading")
    return <div className="h-full w-full bg-[#05070d]" />;

  return (
    <div className="flex h-full w-full items-center justify-center bg-[#05070d] p-6 text-center">
      <div className="max-w-md space-y-2">
        <p className="text-sm font-medium text-slate-200">
          {status === "error"
            ? "Couldn't load the data source"
            : `City "${cityId}" not found`}
        </p>
        <p className="break-words text-xs text-slate-500">
          {error ?? `Source: ${DATA_SOURCE_URL}`}
        </p>
      </div>
    </div>
  );
}
