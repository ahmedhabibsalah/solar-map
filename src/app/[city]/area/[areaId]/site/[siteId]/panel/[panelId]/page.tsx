import { Suspense } from "react";
import PanelHud from "@/components/hud/PanelHud";

export default function PanelPage() {
  return (
    <Suspense fallback={null}>
      <PanelHud />
    </Suspense>
  );
}
