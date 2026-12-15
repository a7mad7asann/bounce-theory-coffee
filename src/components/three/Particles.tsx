import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import type { ScrollChoreoState } from "./BeanField";

interface ParticlesProps {
  steamCount: number;
  powderCount: number;
  scrollRef: React.MutableRefObject<ScrollChoreoState>;
  isMobile?: boolean;
}

function createSoftSpriteTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 1, 32, 32, 31);
    grad.addColorStop(0, "rgba(255, 250, 242, 0.42)");
    grad.addColorStop(0.55, "rgba(243, 235, 221, 0.14)");
    grad.addColorStop(1, "rgba(243, 235, 221, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export default function Particles({
  steamCount,
  powderCount,
  scrollRef,
  isMobile = false,
}: ParticlesProps) {
  const steamRef = useRef<THREE.Points>(null);
  const powderRef = useRef<THREE.Points>(null);
  const sprite = useMemo(() => createSoftSpriteTexture(), []);

  const { steamPos, steamSeeds } = useMemo(() => {
    const pos = new Float32Array(steamCount * 3);
    const meta = Array.from({ length: steamCount }, (_, i) => ({
      offset: i / steamCount,
      speed: 0.22 + (i % 5) * 0.05,
      curlPhase: i * 0.9,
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
      new THREE.Color("#A86C3B"),
    ];
    const meta = Array.from({ length: powderCount }, (_, i) => {
      const c = palette[i % palette.length];
      cols[i * 3] = c.r;
      cols[i * 3 + 1] = c.g;
      cols[i * 3 + 2] = c.b;
      return {
        angle: (i / powderCount) * Math.PI * 10,
        radius: 0.18 + ((i * 17) % 100) / 48,
        yOffset: ((i * 19) % 100) / 45 - 1.1,
        speed: 1.3 + (i % 6) * 0.3,
        moundX: (((i * 23) % 100) / 100 - 0.5) * 1.15,
        moundY: -0.95 + ((i * 11) % 30) / 110,
      };
    });
    return { powderPos: pos, powderColors: cols, powderSeeds: meta };
  }, [powderCount]);

  const tempVec = useMemo(() => new THREE.Vector3(), []);

  const screenToWorld = (sx: number, sy: number, camera: THREE.Camera) => {
    tempVec.set(sx * 2 - 1, -(sy * 2 - 1), 0.5).unproject(camera);
    const dir = tempVec.sub(camera.position).normalize();
    const dist = -camera.position.z / dir.z;
    return camera.position.clone().add(dir.multiplyScalar(dist));
  };

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const choreo = scrollRef.current;

    // 1. Steam with curl-like drift ONLY in Hero (progress < 0.04) or rising gently from Cezve during Brewing
    if (steamRef.current) {
      const heroSteam = choreo.progress < 0.04 && choreo.beansPour < 0.2;
      const brewSteam = choreo.brewProgress > 0.1 && choreo.pourProgress < 0.45;
      steamRef.current.visible = heroSteam || brewSteam;

      if (steamRef.current.visible) {
        const mat = steamRef.current.material as THREE.PointsMaterial;
        const brewFade = 1 - THREE.MathUtils.smoothstep(choreo.pourProgress, 0.1, 0.45);
        mat.opacity = brewSteam
          ? THREE.MathUtils.clamp(choreo.brewProgress * 0.22 * brewFade, 0.02, 0.2)
          : 0.2;

        const baseX = heroSteam ? (isMobile ? 0 : -1.25) : -0.12;
        const baseY = brewSteam ? 0.52 : isMobile ? -0.45 : 0.15;
        const baseZ = brewSteam ? 0.08 : -0.65;
        const attr = steamRef.current.geometry.attributes.position as THREE.BufferAttribute;

        for (let i = 0; i < steamCount; i++) {
          const s = steamSeeds[i];
          const life = (t * s.speed + s.offset) % 1;
          const curlX = Math.sin(t * 0.85 + s.curlPhase + life * 3.5) * 0.52 * life;
          const curlZ = Math.cos(t * 0.7 + s.curlPhase) * 0.22 * life;
          attr.setXYZ(i, baseX + curlX, baseY + life * 1.65, baseZ + curlZ);
        }
        attr.needsUpdate = true;
      }
    }

    // 2. Beat 3 (Grinder chute x≈33%, y≈70% falling to tray + soft swirl on right of grinder) & Beat 4 (Vortex)
    if (powderRef.current) {
      const inGrinder = choreo.grinderMix > 0.08 && choreo.grindSwirl === 0;
      const inVortex = choreo.grindSwirl > 0.04 && choreo.brewProgress < 0.55;
      powderRef.current.visible = inGrinder || inVortex;

      if (inGrinder) {
        const gm = choreo.grinderMix;
        const chuteWorld = choreo.grinderAnchors
          ? screenToWorld(choreo.grinderAnchors.chuteScreen.x, choreo.grinderAnchors.chuteScreen.y, state.camera)
          : new THREE.Vector3(-1.05, -0.38, 0);
        const trayWorld = choreo.grinderAnchors
          ? screenToWorld(choreo.grinderAnchors.trayScreen.x, choreo.grinderAnchors.trayScreen.y, state.camera)
          : new THREE.Vector3(-1.02, -0.92, 0);

        const attr = powderRef.current.geometry.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < powderCount; i++) {
          const s = powderSeeds[i];
          if (i % 5 === 0) {
            // Soft swirl on the right side of the grinder
            const a = s.angle + t * s.speed * 0.85;
            const r = 0.22 + (i % 6) * 0.05;
            attr.setXYZ(i, chuteWorld.x + 0.72 + Math.cos(a) * r, chuteWorld.y + 0.15 + Math.sin(a * 0.7) * 0.28, Math.sin(a) * 0.15);
          } else if (i % 4 === 1) {
            // Tiny landing puffs on the copper tray
            const puffLife = (t * 0.8 + i * 0.13) % 1;
            const puffAngle = i * 2.4;
            const puffR = puffLife * 0.22;
            attr.setXYZ(
              i,
              trayWorld.x + Math.cos(puffAngle) * puffR,
              trayWorld.y + Math.sin(puffLife * Math.PI) * 0.08,
              0.12
            );
          } else {
            // Thin, slightly curved powder stream falling from chute to tray
            const fallLife = (t * (0.72 + (i % 4) * 0.08) + i / powderCount) % 1;
            const curveArc = Math.sin(fallLife * Math.PI) * 0.07;
            const px = THREE.MathUtils.lerp(chuteWorld.x, trayWorld.x, fallLife) + curveArc + Math.sin(i * 3.1) * 0.018;
            const py = THREE.MathUtils.lerp(chuteWorld.y, trayWorld.y, fallLife) * Math.min(1, gm * 1.8);
            attr.setXYZ(i, px, py, 0.12);
          }
        }
        attr.needsUpdate = true;
      } else if (inVortex) {
        const swirl = choreo.grindSwirl;
        const fallToCezve = choreo.brewProgress;
        const attr = powderRef.current.geometry.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < powderCount; i++) {
          const s = powderSeeds[i];
          const a = s.angle + t * s.speed * (0.6 + swirl);
          const r = THREE.MathUtils.lerp(s.radius, 0.18, Math.min(1, swirl * 1.15));
          const vx = Math.cos(a) * r;
          const vy = THREE.MathUtils.lerp(s.yOffset + 0.85, -0.75, swirl);
          const vz = Math.sin(a) * r;

          const settleT = THREE.MathUtils.smoothstep(swirl, 0.65, 1.0);
          let x = THREE.MathUtils.lerp(vx, s.moundX, settleT);
          let y = THREE.MathUtils.lerp(vy, s.moundY, settleT);
          let z = THREE.MathUtils.lerp(vz, 0.1, settleT);

          if (fallToCezve > 0) {
            x = THREE.MathUtils.lerp(x, 0, fallToCezve);
            y = THREE.MathUtils.lerp(y, -0.25, fallToCezve);
          }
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
          size={0.95}
          transparent
          opacity={0.16}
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
          map={sprite}
          size={0.14}
          vertexColors
          transparent
          opacity={0.92}
          depthWrite={false}
        />
      </points>
    </group>
  );
}
