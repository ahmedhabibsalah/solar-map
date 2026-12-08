import type { Object3D } from "three";

export interface ArrayModel {
  url: string;

  widthM: number;
  depthM: number;
  rows: number;
  cols: number;

  tiltDeg: number;

  slotToNode: readonly number[];

  nodeCenters: Record<number, [number, number, number]>;
}

export const MODELS: Record<string, ArrayModel> = {
  "standard-2x6": {
    url: "/models/solar-array.glb",
    widthM: 6.15,
    depthM: 2.82,
    rows: 2,
    cols: 6,
    tiltDeg: 35,
    slotToNode: [6, 7, 8, 0, 1, 2, 11, 10, 9, 3, 4, 5],
    nodeCenters: {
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
    },
  },
};

export const DEFAULT_MODEL_KEY = "standard-2x6";

export function getModel(key: string | undefined): ArrayModel {
  return (key && MODELS[key]) || MODELS[DEFAULT_MODEL_KEY];
}

export const slotOf = (model: ArrayModel, row: number, col: number) =>
  row * model.cols + col;
export const nodeOf = (model: ArrayModel, row: number, col: number) =>
  model.slotToNode[slotOf(model, row, col)];

export const slotForNode = (model: ArrayModel, node: number) =>
  model.slotToNode.indexOf(node);

const PANEL_NODE = /^pv.*_(\d+)$/;

export function findPanelNodeIndex(object: Object3D | null): number | null {
  for (let o = object; o; o = o.parent) {
    const m = PANEL_NODE.exec(o.name);
    if (m) return Number(m[1]);
  }
  return null;
}

export function findPanelNode(root: Object3D, node: number): Object3D | null {
  let found: Object3D | null = null;
  root.traverse((o) => {
    if (!found && PANEL_NODE.exec(o.name)?.[1] === String(node)) found = o;
  });
  return found;
}
