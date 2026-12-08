import { Suspense } from "react";
import AreaHud from "@/components/hud/AreaHud";

export default function AreaPage() {
  return (
    <Suspense fallback={null}>
      <AreaHud />
    </Suspense>
  );
}
