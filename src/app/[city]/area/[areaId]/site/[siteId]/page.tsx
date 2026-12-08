import { Suspense } from "react";
import SiteHud from "@/components/hud/SiteHud";

export default function SitePage() {
  return (
    <Suspense fallback={null}>
      <SiteHud />
    </Suspense>
  );
}
