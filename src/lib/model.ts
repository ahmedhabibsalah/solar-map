import type { Object3D } from "three";

export const MODEL_URL = "/models/solar-array.glb";
export const ARRAY_WIDTH_M = 6.15;

export const PANEL_LAYOUT = [6, 7, 8, 0, 1, 2, 11, 10, 9, 3, 4, 5] as const;

export const PANEL_CENTERS: Record<number, [number, number, number]> = {
  0: [0.51, 1.777, -0.699],
  1: [1.52, 1.777, -0.699],
  2: [2.53, 1.777, -0.699],
  3: [0.51, 0.79, 0.71],
  4: [1.52, 0.79, 0.71],
  5: [2.53, 0.79, 0.71],
  6: [-2.53, 1.777, -0.699],
  7: [-1.52, 1.777, -0.699],
  8: [-0.51, 1.777, -0.699],
  9: [-0.51, 0.79, 0.71],
  10: [-1.52, 0.79, 0.71],
  11: [-2.53, 0.79, 0.71],
};

export const panelNumber = (index: number) =>
  (PANEL_LAYOUT as readonly number[]).indexOf(index) + 1;

const PANEL_NODE = /^pv.*_(\d+)$/;

export function findPanelIndex(object: Object3D | null): number | null {
  for (let o = object; o; o = o.parent) {
    const m = PANEL_NODE.exec(o.name);
    if (m) return Number(m[1]);
  }
  return null;
}

export function findPanelNode(root: Object3D, index: number): Object3D | null {
  let found: Object3D | null = null;
  root.traverse((o) => {
    if (!found && PANEL_NODE.exec(o.name)?.[1] === String(index)) found = o;
  });
  return found;
}
