import { useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

export interface ScrollChoreoState {
  progress: number;
  beansPour: number;
  roastMix: number;
  grindSwirl: number;
  brewProgress: number;
  pourProgress: number;
}

interface BeanFieldProps {
  count: number;
  scrollRef: React.MutableRefObject<ScrollChoreoState>;
  isMobile?: boolean;
}

const COLS = 4;
const ROWS = 3;

export default function BeanField({ count, scrollRef, isMobile = false }: BeanFieldProps) {
  const sheetTex = useTexture("/assets/beans-sheet.png");

  useMemo(() => {
    sheetTex.colorSpace = THREE.SRGBColorSpace;
    sheetTex.anisotropy = 4;
    sheetTex.needsUpdate = true;
  }, [sheetTex]);

  const cellGeometries = useMemo(() => {
    const list: THREE.PlaneGeometry[] = [];
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const geo = new THREE.PlaneGeometry(0.32, 0.32);
        const uv = geo.attributes.uv;
        const u0 = c / COLS;
        const u1 = (c + 1) / COLS;
        const v1 = 1 - r / ROWS;
        const v0 = 1 - (r + 1) / ROWS;
        uv.setXY(0, u0, v1);
        uv.setXY(1, u1, v1);
        uv.setXY(2, u0, v0);
        uv.setXY(3, u1, v0);
        uv.needsUpdate = true;
        list.push(geo);
      }
    }
    return list;
  }, []);

  const sharedMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        map: sheetTex,
        transparent: true,
        alphaTest: 0.38,
        side: THREE.DoubleSide,
        color: new THREE.Color("#FFFFFF"),
      }),
    [sheetTex]
  );

  const greenTint = useMemo(() => new THREE.Color("#8DA368"), []);
  const lightRoastTint = useMemo(() => new THREE.Color("#D4A17A"), []);
  const darkRoastTint = useMemo(() => new THREE.Color("#FFFFFF"), []);
  const workingColor = useMemo(() => new THREE.Color(), []);

  const perAngle = Math.max(1, Math.ceil(count / 12));
  const meshRefs = useRef<Array<THREE.InstancedMesh | null>>([]);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  // Keep beans orbiting strictly in the left/center stage on desktop so they never enter the right-side RTL card
  const seeds = useMemo(() => {
    return Array.from({ length: 12 * perAngle }, (_, idx) => {
      const angle = (idx / (12 * perAngle)) * Math.PI * 2;
      const depthLayer = idx % 3;
      const radius = isMobile ? 1.35 + (idx % 3) * 0.22 : 1.15 + (idx % 4) * 0.22;
      const centerX = isMobile ? 0 : -1.35;
      const centerY = isMobile ? -0.95 : 0.05;
      return {
        baseX: centerX + Math.cos(angle) * radius,
        baseY: centerY + Math.sin(angle) * (radius * 0.85),
        baseZ: depthLayer === 0 ? -0.35 : depthLayer === 1 ? -0.9 : -1.7,
        speed: 0.3 + (idx % 5) * 0.1,
        phase: idx * 0.73,
        delay: 0.4 + idx * 0.04,
        scale: depthLayer === 0 ? 0.9 : depthLayer === 1 ? 0.76 : 0.62,
      };
    });
  }, [perAngle, isMobile]);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const choreo = scrollRef.current;
    const mx = state.pointer.x * 0.35;
    const my = state.pointer.y * 0.25;

    // Color lerp during Roasting beat
    if (choreo.roastMix > 0.02) {
      if (choreo.roastMix < 0.5) {
        workingColor.lerpColors(greenTint, lightRoastTint, choreo.roastMix * 2);
      } else {
        workingColor.lerpColors(lightRoastTint, darkRoastTint, (choreo.roastMix - 0.5) * 2);
      }
      sharedMat.color.lerp(workingColor, 0.12);
    } else {
      sharedMat.color.lerp(darkRoastTint, 0.12);
    }

    const fadeOut =
      choreo.grindSwirl > 0.65
        ? Math.max(0, 1 - (choreo.grindSwirl - 0.65) / 0.35)
        : choreo.brewProgress > 0.08
          ? 0
          : 1;

    for (let gIdx = 0; gIdx < 12; gIdx++) {
      const mesh = meshRefs.current[gIdx];
      if (!mesh) continue;
      mesh.visible = fadeOut > 0.02;
      if (!mesh.visible) continue;

      for (let i = 0; i < perAngle; i++) {
        const s = seeds[gIdx * perAngle + i];
        // Staggered intro entrance from depth
        const introT = THREE.MathUtils.clamp((t - s.delay) / 0.85, 0, 1);
        const introEase = 1 - Math.pow(1 - introT, 3);

        let x = s.baseX + Math.sin(t * 0.5 + s.phase) * 0.14 + mx * (0.25 + (i % 3) * 0.2);
        let y = s.baseY + Math.cos(t * 0.55 + s.phase) * 0.16 + my * 0.22;
        let z = THREE.MathUtils.lerp(-4.5, s.baseZ, introEase) + Math.cos(t * 0.35 + s.phase) * 0.14;

        // Beat 1: Gravity-like accelerated pour out of tilted pouch (stay on left/center away from RTL right card)
        if (choreo.beansPour > 0) {
          const p = choreo.beansPour;
          const accel = p * p;
          const fallY = 0.65 - ((accel * 4.4 + (i % 6) * 0.42) % 3.6);
          const pourX = -1.15 + Math.sin(s.phase * 2.1) * 1.15;
          x = THREE.MathUtils.lerp(x, pourX, p);
          y = THREE.MathUtils.lerp(y, fallY, p);
          z = THREE.MathUtils.lerp(z, 0.35 + Math.cos(s.phase) * 0.65, p);
        }

        // Beat 3: Curl-noise vortex spiral into powder
        let sc = s.scale * fadeOut * introEase;
        if (choreo.grindSwirl > 0) {
          const g = choreo.grindSwirl;
          const vortexAngle = s.phase + t * (1.8 + g * 4.2);
          const vortexR = THREE.MathUtils.lerp(1.9, 0.15, g);
          x = THREE.MathUtils.lerp(x, Math.cos(vortexAngle) * vortexR, g);
          y = THREE.MathUtils.lerp(y, THREE.MathUtils.lerp(1.0, -0.95, g), g);
          z = THREE.MathUtils.lerp(z, Math.sin(vortexAngle) * vortexR, g);
          sc *= THREE.MathUtils.lerp(1, 0.22, g);
        }

        dummy.position.set(x, y, z);
        dummy.lookAt(state.camera.position);
        dummy.rotateZ(t * s.speed * 0.35 + s.phase);
        dummy.scale.setScalar(Math.max(0.001, sc));
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }

      mesh.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group>
      {cellGeometries.map((geo, idx) => (
        <instancedMesh
          key={idx}
          ref={(el) => {
            meshRefs.current[idx] = el;
          }}
          args={[geo, sharedMat, perAngle]}
        />
      ))}
    </group>
  );
}
