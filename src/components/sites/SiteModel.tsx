"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { coordsToVector3, useMap } from "react-three-map/maplibre";
import {
  Color,
  DoubleSide,
  MathUtils,
  Mesh,
  MeshStandardMaterial,
  type Group,
} from "three";
import { metersPerPixel } from "@/lib/geo";
import { ARRAY_WIDTH_M, MODEL_URL, findPanelIndex } from "@/lib/model";
import { STATUS } from "@/lib/status";
import type { LngLat, Panel, PanelStatus } from "@/lib/types";

const MIN_SCREEN_PX = 44;
const HOVER_GLOW = new Color("#7dd3fc");
const BLACK = new Color("#000000");

interface Props {
  lngLat: LngLat;
  origin: LngLat;
  heading: number;
  status: PanelStatus;
  highlighted: boolean;
  onSelect: () => void;
  onHover: (hovering: boolean) => void;

  panels?: Panel[] | null;
  hoveredPanelIndex?: number | null;
  selectedPanelIndex?: number | null;
  onPanelHover?: (index: number | null) => void;
  onPanelSelect?: (index: number) => void;
}

export default function SiteModel({
  lngLat,
  origin,
  heading,
  status,
  highlighted,
  onSelect,
  onHover,
  panels,
  hoveredPanelIndex = null,
  selectedPanelIndex = null,
  onPanelHover,
  onPanelSelect,
}: Props) {
  const { scene } = useGLTF(MODEL_URL);
  const group = useRef<Group>(null);
  const map = useMap();
  const panelMode = Boolean(panels && onPanelSelect);

  const { model, glass } = useMemo(() => {
    const model = scene.clone(true);
    const glass = new Map<number, MeshStandardMaterial>();
    model.traverse((o) => {
      if (!(o instanceof Mesh)) return;
      o.material = (o.material as MeshStandardMaterial).clone();
      const index = findPanelIndex(o);
      const mat = o.material as MeshStandardMaterial;
      if (index !== null && mat.map) glass.set(index, mat);
    });
    return { model, glass };
  }, [scene]);

  // Per-panel status tint + hover/selection glow.
  useEffect(() => {
    tintPanels(glass, panels ?? null, hoveredPanelIndex, selectedPanelIndex);
  }, [glass, panels, hoveredPanelIndex, selectedPanelIndex]);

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
    const scale = Math.max(1, (MIN_SCREEN_PX * mpp) / ARRAY_WIDTH_M);
    group.current.scale.setScalar(scale);
  });

  const color = STATUS[status].color;

  const onClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (!panelMode) return onSelect();
    const index = findPanelIndex(e.object);
    if (index !== null) onPanelSelect!(index);
  };

  const onPointerMove = (e: ThreeEvent<PointerEvent>) => {
    if (!panelMode) return;
    e.stopPropagation();
    const index = findPanelIndex(e.object);
    if (index !== hoveredPanelIndex) onPanelHover?.(index);
  };

  return (
    <group
      ref={group}
      position={position}
      rotation-y={-heading * MathUtils.DEG2RAD}
      onClick={onClick}
      onPointerMove={onPointerMove}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHover(true);
      }}
      onPointerOut={() => {
        onHover(false);
        if (panelMode) onPanelHover?.(null);
      }}
    >
      <primitive object={model} />

      <mesh rotation-x={-Math.PI / 2} position-y={0.04}>
        <ringGeometry
          args={[3.7, panelMode ? 3.85 : highlighted ? 4.4 : 4.1, 64]}
        />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={panelMode ? 0.55 : highlighted ? 1 : 0.75}
          side={DoubleSide}
          toneMapped={false}
        />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={0.02}>
        <circleGeometry args={[3.7, 64]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={panelMode ? 0.05 : highlighted ? 0.28 : 0.12}
          side={DoubleSide}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}

function tintPanels(
  glass: Map<number, MeshStandardMaterial>,
  panels: Panel[] | null,
  hoveredIndex: number | null,
  selectedIndex: number | null,
) {
  for (const [index, mat] of glass) {
    const panel = panels?.find((p) => p.index === index);
    if (index === hoveredIndex || index === selectedIndex) {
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

useGLTF.preload(MODEL_URL);
