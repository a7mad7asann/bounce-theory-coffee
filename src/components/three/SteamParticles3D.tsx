import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

interface SteamParticles3DProps {
  count?: number;
  origin?: [number, number, number];
  spread?: number;
  opacity?: number;
}

function createSoftSteamTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    grad.addColorStop(0, "rgba(255, 249, 241, 0.75)");
    grad.addColorStop(0.5, "rgba(243, 235, 221, 0.28)");
    grad.addColorStop(1, "rgba(243, 235, 221, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export default function SteamParticles3D({
  count = 40,
  origin = [0, 0.5, -0.7],
  spread = 0.85,
  opacity = 0.32,
}: SteamParticles3DProps) {
  const pointsRef = useRef<THREE.Points>(null);
  const sprite = useMemo(() => createSoftSteamTexture(), []);

  const { positions, seeds } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const meta = Array.from({ length: count }, (_, i) => ({
      offset: i / count,
      speed: 0.28 + (i % 5) * 0.06,
      driftX: ((i % 7) - 3) * 0.08,
      driftZ: ((i % 5) - 2) * 0.06,
    }));
    return { positions: pos, seeds: meta };
  }, [count]);

  useFrame((state) => {
    const pts = pointsRef.current;
    if (!pts) return;
    const t = state.clock.getElapsedTime();
    const attr = pts.geometry.attributes.position as THREE.BufferAttribute;

    for (let i = 0; i < count; i++) {
      const s = seeds[i];
      const life = (t * s.speed + s.offset) % 1;
      const x = origin[0] + Math.sin(t * 0.9 + i) * spread * life * 0.55 + s.driftX * life;
      const y = origin[1] + life * 2.5;
      const z = origin[2] + Math.cos(t * 0.7 + i) * 0.15 + s.driftZ * life;
      attr.setXYZ(i, x, y, z);
    }
    attr.needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        map={sprite}
        size={0.62}
        transparent
        opacity={opacity}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
