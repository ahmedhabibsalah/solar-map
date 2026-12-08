import { Suspense } from "react";
import ArrayHud from "@/components/hud/ArrayHud";

export default function ArrayPage() {
  return (
    <Suspense fallback={null}>
      <ArrayHud />
    </Suspense>
  );
}
