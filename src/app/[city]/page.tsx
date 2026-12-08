import { Suspense } from "react";
import CityHud from "@/components/hud/CityHud";

export default function CityPage() {
  return (
    <Suspense fallback={null}>
      <CityHud />
    </Suspense>
  );
}
