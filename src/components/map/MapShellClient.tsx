"use client";

import dynamic from "next/dynamic";
import type { City } from "@/lib/types";

const MapShell = dynamic(() => import("./MapShell"), {
  ssr: false,
  loading: () => <div className="h-full w-full bg-[#05070d]" />,
});

export default function MapShellClient({ city }: { city: City }) {
  return <MapShell city={city} />;
}
