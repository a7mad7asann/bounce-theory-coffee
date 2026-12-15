import { useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { TEXTURE_ASSETS } from "../../data/rawnaqData";

interface Pouch3DProps {
  frontUrl?: string;
  backUrl?: string;
  sideUrl?: string;
  pouchKind?: "standup" | "pillow";
  scale?: number;
  autoRotate?: boolean;
  interactiveDrag?: boolean;
  tiltProgress?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
}

function createCurvedPouchGeometry(kind: "standup" | "pillow"): THREE.BufferGeometry {
  const width = 1.68;
  const height = 2.42;
  const depth = kind === "standup" ? 0.56 : 0.42;
  const segX = 24;
  const segY = 32;
  const segZ = 8;

  const geo = new THREE.BoxGeometry(width, height, depth, segX, segY, segZ);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const ny = v.y / (height * 0.5); // -1 bottom to +1 top
    const nx = v.x / (width * 0.5); // -1 left to +1 right

    // Taper width slightly toward bottom for standup, keep fuller for pillow
    const widthProfile =
      kind === "standup"
        ? 0.96 + 0.04 * (1 - Math.abs(ny))
        : 0.94 + 0.06 * Math.cos(ny * Math.PI * 0.5);

    // Gusseted belly bulge in middle-lower section, pinched flat at top zipper seal
    const sealPinch = ny > 0.72 ? THREE.MathUtils.smoothstep(ny, 0.72, 1.0) : 0;
    const bottomPinch =
      kind === "pillow" && ny < -0.78
        ? THREE.MathUtils.smoothstep(-ny, 0.78, 1.0)
        : 0;
    const bellyCurve = Math.cos(ny * Math.PI * 0.46) * (1 - Math.abs(nx) * 0.35);
    const depthScale =
      (1 - sealPinch * 0.88 - bottomPinch * 0.88) * (0.65 + 0.52 * Math.max(0, bellyCurve));

    v.x *= widthProfile;
    v.z *= depthScale;

    pos.setXYZ(i, v.x, v.y, v.z);
  }

  geo.computeVertexNormals();
  return geo;
}

export default function Pouch3D({
  frontUrl = TEXTURE_ASSETS.standupFront,
  backUrl = TEXTURE_ASSETS.pouchBack,
  sideUrl = TEXTURE_ASSETS.pouchSide,
  pouchKind = "standup",
  scale = 1,
  autoRotate = true,
  interactiveDrag = false,
  tiltProgress = 0,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
}: Pouch3DProps) {
  const groupRef = useRef<THREE.Group>(null);
  const dragState = useRef({
    dragging: false,
    lastX: 0,
    lastY: 0,
    targetRotY: rotation[1],
    targetRotX: rotation[0],
  });

  const [frontTex, backTex, sideTex] = useTexture([frontUrl, backUrl, sideUrl]);

  useMemo(() => {
    [frontTex, backTex, sideTex].forEach((tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      tex.needsUpdate = true;
    });
  }, [frontTex, backTex, sideTex]);

  const geometry = useMemo(() => createCurvedPouchGeometry(pouchKind), [pouchKind]);

  const materials = useMemo(() => {
    const frontMat = new THREE.MeshStandardMaterial({
      map: frontTex,
      transparent: true,
      alphaTest: 0.45,
      roughness: 0.34,
      metalness: 0.25,
      envMapIntensity: 1.1,
    });
    const backMat = new THREE.MeshStandardMaterial({
      map: backTex,
      transparent: true,
      alphaTest: 0.45,
      roughness: 0.36,
      metalness: 0.25,
      envMapIntensity: 1.05,
    });
    const sideMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#C99674"),
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    // BoxGeometry material order: +x, -x, +y, -y, +z (front), -z (back)
    return [sideMat, sideMat, sideMat, sideMat, frontMat, backMat];
  }, [frontTex, backTex]);

  useFrame((state, delta) => {
    const g = groupRef.current;
    if (!g) return;

    const t = state.clock.getElapsedTime();

    if (interactiveDrag) {
      if (!dragState.current.dragging && autoRotate) {
        dragState.current.targetRotY += delta * 0.38;
      }
      g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, dragState.current.targetRotY, 0.12);
      g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, dragState.current.targetRotX, 0.12);
      g.position.y = position[1] + Math.sin(t * 1.4) * 0.04;
      return;
    }

    // Hero floating + slow rotation + mouse parallax + scroll tilt
    const mouseParallaxY = state.pointer.x * 0.22;
    const mouseParallaxX = -state.pointer.y * 0.12;
    const idleYaw = autoRotate ? Math.sin(t * 0.45) * 0.24 : 0;
    const pourTiltZ = tiltProgress * -0.92;
    const pourTiltX = tiltProgress * 0.38;

    g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, rotation[1] + idleYaw + mouseParallaxY, 0.06);
    g.rotation.x = THREE.MathUtils.lerp(
      g.rotation.x,
      rotation[0] + mouseParallaxX + pourTiltX,
      0.06
    );
    g.rotation.z = THREE.MathUtils.lerp(g.rotation.z, rotation[2] + pourTiltZ, 0.06);
    g.position.y = position[1] + Math.sin(t * 1.25) * 0.075;
  });

  return (
    <group
      ref={groupRef}
      position={position}
      scale={scale}
      onPointerDown={
        interactiveDrag
          ? (e) => {
              e.stopPropagation();
              dragState.current.dragging = true;
              dragState.current.lastX = e.clientX;
              dragState.current.lastY = e.clientY;
            }
          : undefined
      }
      onPointerMove={
        interactiveDrag
          ? (e) => {
              if (!dragState.current.dragging) return;
              const dx = e.clientX - dragState.current.lastX;
              const dy = e.clientY - dragState.current.lastY;
              dragState.current.lastX = e.clientX;
              dragState.current.lastY = e.clientY;
              dragState.current.targetRotY += dx * 0.012;
              dragState.current.targetRotX = THREE.MathUtils.clamp(
                dragState.current.targetRotX + dy * 0.008,
                -0.45,
                0.45
              );
            }
          : undefined
      }
      onPointerUp={
        interactiveDrag
          ? () => {
              dragState.current.dragging = false;
            }
          : undefined
      }
      onPointerLeave={
        interactiveDrag
          ? () => {
              dragState.current.dragging = false;
            }
          : undefined
      }
    >
      <mesh geometry={geometry} material={materials} castShadow receiveShadow />
    </group>
  );
}
