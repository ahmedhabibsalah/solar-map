"use client";

import { useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import { routes } from "@/lib/routes";
import { useUi } from "@/store/ui";
import { useMapRoute } from "./useMapRoute";

export function useBackNavigation() {
  const router = useRouter();
  const { cityId, areaId, siteId, arrayId, level } = useMapRoute();

  return useCallback(() => {
    const {
      transitioning,
      expanded,
      setExpanded,
      openClusterKey,
      setOpenClusterKey,
    } = useUi.getState();
    if (transitioning) return;
    if (openClusterKey) {
      setOpenClusterKey(null);
      return;
    }

    switch (level) {
      case "panel":
        router.push(routes.array(cityId, areaId!, siteId!, arrayId!));
        break;
      case "array":
        router.push(routes.site(cityId, areaId!, siteId!));
        break;
      case "site":
        router.push(routes.area(cityId, areaId!));
        break;
      case "area":
        router.push(routes.city(cityId));
        break;
      case "city":
        if (expanded) setExpanded(false);
        break;
    }
  }, [router, cityId, areaId, siteId, arrayId, level]);
}

export function useBackKeys() {
  const goBack = useBackNavigation();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" && e.key !== "Backspace") return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest("input, textarea, select, [contenteditable='true']"))
        return;
      e.preventDefault();
      goBack();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [goBack]);
}
