"use client";

import { Suspense, useLayoutEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, useGLTF } from "@react-three/drei";
import { motion } from "framer-motion";
import {
  AdditiveBlending,
  Box3,
  CanvasTexture,
  Color,
  Euler,
  MathUtils,
  Mesh,
  MeshStandardMaterial,
  Quaternion,
  Vector3,
  type Group,
  type PerspectiveCamera,
} from "three";
import { MODEL_URL, findPanelNode } from "@/lib/model";
import { prefersReducedMotion } from "@/lib/motion";
import { STATUS } from "@/lib/status";
import type { PanelStatus } from "@/lib/types";
import { getCellTexture } from "./cellTexture";

interface Props {
  /** GLB node index of the panel to show */
  index: number;
  status: PanelStatus | null;
}

const ARRAY_TILT = MathUtils.degToRad(35);
const FOV = 30;
const NARROW_PX = 640;

export default function PanelViewer({ index, status }: Props) {
  return (
    <motion.div
      className="absolute inset-0"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.45, delay: 0.25 }}
    >
      <Canvas
        camera={{ fov: FOV, position: [0, 0, 4], near: 0.1, far: 50 }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.35} color="#9fb3ff" />
        <directionalLight
          position={[-2.5, 3, 4]}
          intensity={2.2}
          color="#dbe4ff"
        />
        <directionalLight
          position={[3, -1, -3]}
          intensity={2.5}
          color="#7c3aed"
        />
        <Environment resolution={128}>
          <Lightformer
            form="rect"
            intensity={2}
            color="#a5b4fc"
            position={[-3, 2, 3]}
            scale={[4, 1, 1]}
          />
          <Lightformer
            form="rect"
            intensity={1}
            color="#38bdf8"
            position={[3, -1, 2]}
            scale={[3, 1, 1]}
          />
          <Lightformer
            form="ring"
            intensity={0.6}
            color="#ffffff"
            position={[0, 4, -2]}
            scale={2}
          />
        </Environment>
        <Suspense fallback={null}>
          <PanelScene index={index} status={status} />
        </Suspense>
      </Canvas>
    </motion.div>
  );
}

function PanelScene({ index, status }: Props) {
  const { scene } = useGLTF(MODEL_URL);
  const group = useRef<Group>(null);
  const progress = useRef(prefersReducedMotion() ? 1 : 0);

  // Clone just this panel, drop its tilt, face it toward the camera, center it.
  const panel = useMemo(() => {
    const node = findPanelNode(scene, index);
    if (!node) return null;
    const p = node.clone(true);
    p.position.set(0, 0, 0);
    // Local +Y is the glass normal, local Z the long side → normal to +Z (camera).
    p.quaternion.copy(
      new Quaternion().setFromEuler(new Euler(Math.PI / 2, 0, 0)),
    );
    p.updateMatrixWorld(true);

    p.traverse((o) => {
      if (!(o instanceof Mesh)) return;
      const mat = (o.material as MeshStandardMaterial).clone();
      if (mat.map) {
        const cells = getCellTexture().clone();
        cells.repeat.set(1, 2);
        cells.offset.set(0, -1);
        cells.needsUpdate = true;
        mat.map = cells;
        mat.color = new Color("#ffffff");
        mat.metalness = 0.35;
        mat.roughness = 0.18;
        mat.envMapIntensity = 1.2;
      } else {
        mat.color = new Color("#b8c0cc"); // aluminium frame
        mat.metalness = 0.85;
        mat.roughness = 0.35;
      }
      o.material = mat;
    });

    const center = new Box3().setFromObject(p).getCenter(new Vector3());
    p.position.sub(center);
    return p;
  }, [scene, index]);

  useFrame((_, delta) => {
    if (!group.current) return;
    progress.current = Math.min(1, progress.current + delta / 0.9);
    const t = 1 - (1 - progress.current) ** 3; // easeOutCubic
    group.current.rotation.x = -ARRAY_TILT * (1 - t);
    group.current.scale.setScalar(0.85 + 0.15 * t);
  });

  const glow = status ? STATUS[status].color : "#7dd3fc";

  return (
    <>
      <FixedCamera />
      <group ref={group}>
        {panel && <primitive object={panel} />}
        <mesh position={[0, 0, -0.12]} renderOrder={-1}>
          <planeGeometry args={[2.6, 3.4]} />
          <meshBasicMaterial
            map={getHaloTexture()}
            color={glow}
            transparent
            opacity={0.55}
            blending={AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
        <pointLight
          position={[0, 0, -0.5]}
          intensity={3}
          distance={3}
          color={glow}
        />
      </group>
    </>
  );
}

let halo: CanvasTexture | null = null;

function getHaloTexture() {
  if (halo) return halo;
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2,
  );
  g.addColorStop(0, "rgba(255,255,255,0.9)");
  g.addColorStop(0.35, "rgba(255,255,255,0.35)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  halo = new CanvasTexture(canvas);
  return halo;
}

function FixedCamera() {
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  const { width, height } = useThree((s) => s.size);

  useLayoutEffect(() => {
    const aspect = width / height;
    const tanHalf = Math.tan(MathUtils.degToRad(FOV / 2));
    const narrow = width < NARROW_PX;

    const fitH = narrow
      ? (1.7 * 1.1) / 0.44 / 2 / tanHalf
      : (1.7 * 1.35) / 2 / tanHalf;
    const fitW = (0.99 * (narrow ? 1.4 : 2.4)) / 2 / (tanHalf * aspect);
    const dist = Math.max(fitH, fitW);

    const viewH = 2 * dist * tanHalf;
    const offsetX = narrow ? 0 : -viewH * aspect * 0.14; // move camera left → panel right
    const offsetY = narrow ? -viewH * 0.27 : 0; // move camera down → panel up

    camera.position.set(offsetX, offsetY, dist);
    camera.lookAt(offsetX, offsetY, 0);
    camera.updateProjectionMatrix();
  }, [camera, width, height]);

  return null;
}
