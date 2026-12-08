"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { coordsToVector3, useMap } from "react-three-map/maplibre";
import {
  Color,
  DoubleSide,
  Mesh,
  MeshStandardMaterial,
  type Group,
} from "three";
import { metersPerPixel, modelRotationY } from "@/lib/geo";
import {
  findPanelNodeIndex,
  getModel,
  nodeOf,
  slotForNode,
  slotOf,
  type ArrayModel as Model,
} from "@/lib/models";
import { STATUS } from "@/lib/status";
import type { LngLat, Panel, Status } from "@/lib/types";

const HOVER_GLOW = new Color("#7dd3fc");
const BLACK = new Color("#000000");

interface Props {
  lngLat: LngLat;

  origin: LngLat;
  headingDeg: number;
  modelKey?: string;

  marker: "ring" | "pad";
  status: Status;
  highlighted: boolean;

  faded?: boolean;

  minScreenPx: number;
  onSelect?: () => void;
  onHover?: (hovering: boolean) => void;

  panels?: Panel[] | null;
  hoveredSlot?: number | null;
  selectedSlot?: number | null;
  onPanelHover?: (slot: number | null) => void;
  onPanelSelect?: (panel: Panel) => void;
}

export default function ArrayModel({
  lngLat,
  origin,
  headingDeg,
  modelKey,
  marker,
  status,
  highlighted,
  faded = false,
  minScreenPx,
  onSelect,
  onHover,
  panels,
  hoveredSlot = null,
  selectedSlot = null,
  onPanelHover,
  onPanelSelect,
}: Props) {
  const model = getModel(modelKey);
  const { scene } = useGLTF(model.url);
  const group = useRef<Group>(null);
  const map = useMap();
  const panelMode = Boolean(panels && onPanelSelect);

  const { object, glass, materials } = useMemo(() => {
    const object = scene.clone(true);
    const glass = new Map<number, MeshStandardMaterial>();
    const materials: MeshStandardMaterial[] = [];
    object.traverse((o) => {
      if (!(o instanceof Mesh)) return;
      o.material = (o.material as MeshStandardMaterial).clone();
      const node = findPanelNodeIndex(o);
      const mat = o.material as MeshStandardMaterial;
      materials.push(mat);
      if (node !== null && mat.map) glass.set(node, mat);
    });
    return { object, glass, materials };
  }, [scene]);

  useEffect(() => setOpacity(materials, faded ? 0.1 : 1), [materials, faded]);

  useEffect(() => {
    tintPanels(model, glass, {
      panels: panelMode ? (panels ?? null) : null,
      hoveredSlot,
      selectedSlot,
      wholeArrayGlow: !panelMode && marker === "pad" && highlighted,
    });
  }, [
    model,
    glass,
    panelMode,
    panels,
    hoveredSlot,
    selectedSlot,
    marker,
    highlighted,
  ]);

  const position = useMemo(
    () =>
      coordsToVector3(
        { longitude: lngLat[0], latitude: lngLat[1] },
        { longitude: origin[0], latitude: origin[1] },
      ),
    [lngLat, origin],
  );

  useFrame(() => {
    if (!group.current) return;
    const mpp = metersPerPixel(lngLat[1], map.getZoom());
    const scale =
      minScreenPx > 0 ? Math.max(1, (minScreenPx * mpp) / model.widthM) : 1;
    group.current.scale.setScalar(scale);
  });

  const color = STATUS[status].color;

  const panelAt = (e: ThreeEvent<PointerEvent | MouseEvent>) => {
    const node = findPanelNodeIndex(e.object);
    if (node === null) return null;
    const slot = slotForNode(model, node);
    return slot < 0 ? null : slot;
  };

  return (
    <group
      ref={group}
      position={position}
      rotation-y={modelRotationY(headingDeg)}
      onClick={(e) => {
        e.stopPropagation();
        if (!panelMode) return onSelect?.();
        const slot = panelAt(e);
        const panel = panels?.find((p) => slotOf(model, p.row, p.col) === slot);
        if (panel) onPanelSelect!(panel);
      }}
      onPointerMove={(e) => {
        if (!panelMode) return;
        e.stopPropagation();
        const slot = panelAt(e);
        if (slot !== hoveredSlot) onPanelHover?.(slot);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHover?.(true);
      }}
      onPointerOut={() => {
        onHover?.(false);
        if (panelMode) onPanelHover?.(null);
      }}
    >
      <primitive object={object} />

      {marker === "ring" ? (
        <>
          <mesh rotation-x={-Math.PI / 2} position-y={0.04}>
            <ringGeometry args={[3.7, highlighted ? 4.4 : 4.1, 64]} />
            <meshBasicMaterial
              color={color}
              transparent
              opacity={highlighted ? 1 : 0.75}
              side={DoubleSide}
              toneMapped={false}
            />
          </mesh>
          <mesh rotation-x={-Math.PI / 2} position-y={0.02}>
            <circleGeometry args={[3.7, 64]} />
            <meshBasicMaterial
              color={color}
              transparent
              opacity={highlighted ? 0.28 : 0.12}
              side={DoubleSide}
              toneMapped={false}
            />
          </mesh>
        </>
      ) : (
        <mesh rotation-x={-Math.PI / 2} position-y={0.02}>
          <planeGeometry args={[model.widthM + 0.6, model.depthM + 0.6]} />
          <meshBasicMaterial
            color={color}
            transparent
            opacity={faded ? 0.05 : highlighted ? 0.4 : 0.16}
            side={DoubleSide}
            toneMapped={false}
          />
        </mesh>
      )}
    </group>
  );
}

function setOpacity(materials: MeshStandardMaterial[], opacity: number) {
  for (const mat of materials) {
    mat.transparent = opacity < 1;
    mat.opacity = opacity;
    mat.depthWrite = opacity === 1;
    mat.needsUpdate = true;
  }
}

function tintPanels(
  model: Model,
  glass: Map<number, MeshStandardMaterial>,
  opts: {
    panels: Panel[] | null;
    hoveredSlot: number | null;
    selectedSlot: number | null;
    wholeArrayGlow: boolean;
  },
) {
  const byNode = new Map(
    opts.panels?.map((p) => [nodeOf(model, p.row, p.col), p]),
  );
  for (const [node, mat] of glass) {
    const slot = slotForNode(model, node);
    const panel = byNode.get(node);
    if (opts.wholeArrayGlow) {
      mat.emissive.copy(HOVER_GLOW);
      mat.emissiveIntensity = 0.3;
    } else if (slot === opts.hoveredSlot || slot === opts.selectedSlot) {
      mat.emissive.copy(HOVER_GLOW);
      mat.emissiveIntensity = 0.55;
    } else if (panel && panel.status !== "ok") {
      mat.emissive.set(STATUS[panel.status].color);
      mat.emissiveIntensity = panel.status === "offline" ? 0.15 : 0.45;
    } else {
      mat.emissive.copy(BLACK);
      mat.emissiveIntensity = 1;
    }
  }
}

useGLTF.preload(getModel(undefined).url);
