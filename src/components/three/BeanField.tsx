import { useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

export interface GrinderAnchors {
  /** Normalized screen coordinates (0..1, top-left origin) */
  hopperScreen: { x: number; y: number };
  chuteScreen: { x: number; y: number };
  trayScreen: { x: number; y: number };
}

export interface ScrollChoreoState {
  progress: number;
  heroScroll: number;
  tBranchFall: number;
  tRoasting: number;
  tToGrinder: number;
  beansPour: number;
  roastMix: number;
  grinderMix: number;
  grindSwirl: number;
  brewProgress: number;
  pourProgress: number;
  storyExitFade: number;
  grinderAnchors?: GrinderAnchors;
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

  const tempVec = useMemo(() => new THREE.Vector3(), []);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const choreo = scrollRef.current;
    const mx = state.pointer.x * 0.35;
    const my = state.pointer.y * 0.25;

    // Project hopper screen coordinates to Three.js world coordinates at z = 0
    let hopperX = -1.25;
    let hopperY = 0.45;
    if (choreo.grinderAnchors) {
      const { x: sx, y: sy } = choreo.grinderAnchors.hopperScreen;
      tempVec.set(sx * 2 - 1, -(sy * 2 - 1), 0.5).unproject(state.camera);
      const dir = tempVec.sub(state.camera.position).normalize();
      const dist = -state.camera.position.z / dir.z;
      const worldPt = state.camera.position.clone().add(dir.multiplyScalar(dist));
      hopperX = worldPt.x;
      hopperY = worldPt.y;
    }

    // Keep BeanField hidden in Hero so the tree + single hanging bean + pouch stay clean
    const introFade = THREE.MathUtils.smoothstep(choreo.tBranchFall, 0.25, 0.75);

    // Continuous color transition: green (0) -> light roast (0.5) -> dark roast (1.0)
    const rm = THREE.MathUtils.clamp(choreo.roastMix, 0, 1);
    if (rm < 0.5) {
      workingColor.lerpColors(greenTint, lightRoastTint, rm * 2);
    } else {
      workingColor.lerpColors(lightRoastTint, darkRoastTint, (rm - 0.5) * 2);
    }
    sharedMat.color.lerp(workingColor, 0.18);

    // Once beans enter the grinder (grinderMix -> 1), stay hidden so they never pop back in Beat 4
    const fadeOut =
      (1 - THREE.MathUtils.smoothstep(choreo.grinderMix, 0.35, 0.88)) *
      (1 - THREE.MathUtils.smoothstep(choreo.grindSwirl, 0.0, 0.25));
    const visibilityAlpha = introFade * fadeOut * THREE.MathUtils.clamp(choreo.storyExitFade, 0, 1);

    for (let gIdx = 0; gIdx < 12; gIdx++) {
      const mesh = meshRefs.current[gIdx];
      if (!mesh) continue;
      mesh.visible = visibilityAlpha > 0.015;
      if (!mesh.visible) continue;

      for (let i = 0; i < perAngle; i++) {
        const s = seeds[gIdx * perAngle + i];

        let x = s.baseX + Math.sin(t * 0.5 + s.phase) * 0.14 + mx * (0.25 + (i % 3) * 0.2);
        let y = s.baseY + Math.cos(t * 0.55 + s.phase) * 0.16 + my * 0.22;
        let z = s.baseZ + Math.cos(t * 0.35 + s.phase) * 0.14;

        // Beat 1 & 2: Continuous smooth stream/orbit in left-center stage (no modulo jump or reversal)
        if (choreo.beansPour > 0) {
          const p = THREE.MathUtils.smoothstep(choreo.beansPour, 0, 1);
          const orbitSpeed = 0.55 + rm * 1.4;
          const orbitAngle = s.phase * 1.7 + t * orbitSpeed;
          const orbitRadius = THREE.MathUtils.lerp(0.85, 0.55, rm) + (i % 4) * 0.14;
          const pourX = -1.05 + Math.cos(orbitAngle) * orbitRadius;
          const pourY = 0.42 - (i % 6) * 0.16 - p * 0.45 + Math.sin(orbitAngle * 1.15) * (0.18 + rm * 0.14);
          const pourZ = -0.2 + Math.sin(orbitAngle) * 0.42;
          x = THREE.MathUtils.lerp(x, pourX, p);
          y = THREE.MathUtils.lerp(y, pourY, p);
          z = THREE.MathUtils.lerp(z, pourZ, p);
        }

        // Beat 3 (Grinder): Funnel smoothly toward grinder hopper and scale out as they enter
        let sc = s.scale * visibilityAlpha;
        if (choreo.grinderMix > 0) {
          const gm = THREE.MathUtils.clamp(choreo.grinderMix, 0, 1);
          const totalIdx = gIdx * perAngle + i;
          const isBodyBean = totalIdx % 6 === 0;
          const funnelA = s.phase + t * 2.0;
          const funnelR = THREE.MathUtils.lerp(0.95, 0.05, gm);
          x = THREE.MathUtils.lerp(x, hopperX + Math.cos(funnelA) * funnelR, gm);
          const targetY = isBodyBean ? hopperY - 0.1 : hopperY + 0.22 * (1 - gm);
          y = THREE.MathUtils.lerp(y, targetY, gm);
          z = THREE.MathUtils.lerp(z, isBodyBean ? -0.42 : -1.15, gm);
          sc *= THREE.MathUtils.lerp(1, isBodyBean ? 0.72 : 0.65, gm);
        }

        dummy.position.set(x, y, z);
        dummy.lookAt(state.camera.position);
        dummy.rotateZ(t * s.speed * (0.35 + rm * 0.8) + s.phase);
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
