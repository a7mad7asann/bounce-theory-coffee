import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import type { ScrollChoreoState } from "./BeanField";

interface ParticlesProps {
  steamCount: number;
  powderCount: number;
  scrollRef: React.MutableRefObject<ScrollChoreoState>;
}

function createSoftSpriteTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    grad.addColorStop(0, "rgba(255, 250, 242, 0.72)");
    grad.addColorStop(0.45, "rgba(243, 235, 221, 0.26)");
    grad.addColorStop(1, "rgba(243, 235, 221, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export default function Particles({ steamCount, powderCount, scrollRef }: ParticlesProps) {
  const steamRef = useRef<THREE.Points>(null);
  const powderRef = useRef<THREE.Points>(null);
  const sprite = useMemo(() => createSoftSpriteTexture(), []);

  const { steamPos, steamSeeds } = useMemo(() => {
    const pos = new Float32Array(steamCount * 3);
    const meta = Array.from({ length: steamCount }, (_, i) => ({
      offset: i / steamCount,
      speed: 0.26 + (i % 5) * 0.055,
      driftX: ((i % 7) - 3) * 0.09,
    }));
    return { steamPos: pos, steamSeeds: meta };
  }, [steamCount]);

  const { powderPos, powderColors, powderSeeds } = useMemo(() => {
    const pos = new Float32Array(powderCount * 3);
    const cols = new Float32Array(powderCount * 3);
    const palette = [
      new THREE.Color("#3B1A0D"),
      new THREE.Color("#5A2E17"),
      new THREE.Color("#8B4D29"),
      new THREE.Color("#B87333"),
    ];
    const meta = Array.from({ length: powderCount }, (_, i) => {
      const c = palette[i % palette.length];
      cols[i * 3] = c.r;
      cols[i * 3 + 1] = c.g;
      cols[i * 3 + 2] = c.b;
      return {
        angle: (i / powderCount) * Math.PI * 8,
        radius: 0.25 + ((i * 13) % 100) / 42,
        yOffset: ((i * 17) % 100) / 40 - 1.25,
        speed: 1.4 + (i % 6) * 0.35,
      };
    });
    return { powderPos: pos, powderColors: cols, powderSeeds: meta };
  }, [powderCount]);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const choreo = scrollRef.current;

    // 1. Steam behind Hero pouch or rising from Cezve during Brewing
    if (steamRef.current) {
      const heroSteamActive = choreo.beansPour < 0.35;
      const brewSteamActive = choreo.brewProgress > 0.08;
      steamRef.current.visible = heroSteamActive || brewSteamActive;

      if (steamRef.current.visible) {
        const originY = brewSteamActive ? 0.55 : 0.25;
        const originZ = brewSteamActive ? 0.05 : -0.95;
        const spread = brewSteamActive ? 0.52 : 1.05;
        const attr = steamRef.current.geometry.attributes.position as THREE.BufferAttribute;

        for (let i = 0; i < steamCount; i++) {
          const s = steamSeeds[i];
          const life = (t * s.speed + s.offset) % 1;
          const x = Math.sin(t * 0.9 + i) * spread * life * 0.6 + s.driftX * life;
          const y = originY + life * 2.4;
          const z = originZ + Math.cos(t * 0.7 + i) * 0.18;
          attr.setXYZ(i, x, y, z);
        }
        attr.needsUpdate = true;
      }
    }

    // 2. Grinding fine-powder particle cloud swirling into the cezve
    if (powderRef.current) {
      const active = choreo.grindSwirl > 0.05 && choreo.brewProgress < 0.45;
      powderRef.current.visible = active;
      if (active) {
        const swirl = choreo.grindSwirl;
        const attr = powderRef.current.geometry.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < powderCount; i++) {
          const s = powderSeeds[i];
          const a = s.angle + t * s.speed * (0.6 + swirl);
          const r = THREE.MathUtils.lerp(s.radius, 0.14, swirl);
          const x = Math.cos(a) * r;
          const y = THREE.MathUtils.lerp(s.yOffset + 0.9, -0.75, swirl);
          const z = Math.sin(a) * r;
          attr.setXYZ(i, x, y, z);
        }
        attr.needsUpdate = true;
      }
    }
  });

  return (
    <group>
      <points ref={steamRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[steamPos, 3]} />
        </bufferGeometry>
        <pointsMaterial
          map={sprite}
          size={0.68}
          transparent
          opacity={0.32}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      <points ref={powderRef} visible={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[powderPos, 3]} />
          <bufferAttribute attach="attributes-color" args={[powderColors, 3]} />
        </bufferGeometry>
        <pointsMaterial
          size={0.075}
          vertexColors
          transparent
          opacity={0.9}
          depthWrite={false}
        />
      </points>
    </group>
  );
}
