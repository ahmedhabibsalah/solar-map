import { create } from "zustand";

interface UiState {
  expanded: boolean;
  setExpanded: (value: boolean) => void;
  toggleExpanded: () => void;

  transitioning: boolean;
  setTransitioning: (value: boolean) => void;

  hoveredAreaId: string | null;
  setHoveredAreaId: (id: string | null) => void;

  hoveredSiteId: string | null;
  setHoveredSiteId: (id: string | null) => void;

  openClusterKey: string | null;
  setOpenClusterKey: (key: string | null) => void;

  hoveredArrayId: string | null;
  setHoveredArrayId: (id: string | null) => void;

  hoveredPanelSlot: number | null;
  setHoveredPanelSlot: (slot: number | null) => void;
}

export const useUi = create<UiState>((set) => ({
  expanded: false,
  setExpanded: (expanded) => set({ expanded }),
  toggleExpanded: () => set((s) => ({ expanded: !s.expanded })),

  transitioning: false,
  setTransitioning: (transitioning) => set({ transitioning }),

  hoveredAreaId: null,
  setHoveredAreaId: (hoveredAreaId) => set({ hoveredAreaId }),

  hoveredSiteId: null,
  setHoveredSiteId: (hoveredSiteId) => set({ hoveredSiteId }),

  openClusterKey: null,
  setOpenClusterKey: (openClusterKey) => set({ openClusterKey }),

  hoveredArrayId: null,
  setHoveredArrayId: (hoveredArrayId) => set({ hoveredArrayId }),

  hoveredPanelSlot: null,
  setHoveredPanelSlot: (hoveredPanelSlot) => set({ hoveredPanelSlot }),
}));
