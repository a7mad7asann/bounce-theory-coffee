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
}

const COLS = 4;
const ROWS = 3;

export default function BeanField({ count, scrollRef }: BeanFieldProps) {
  const sheetTex = useTexture("/assets/beans-sheet.png");

  useMemo(() => {
    sheetTex.colorSpace = THREE.SRGBColorSpace;
    sheetTex.anisotropy = 4;
    sheetTex.needsUpdate = true;
  }, [sheetTex]);

  // Create 12 sub-geometries, each UV-mapped to 1 of the 12 bean angles in beans-sheet.png
  const cellGeometries = useMemo(() => {
    const list: THREE.PlaneGeometry[] = [];
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const geo = new THREE.PlaneGeometry(0.36, 0.36);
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
        alphaTest: 0.35,
        side: THREE.DoubleSide,
        color: new THREE.Color("#FFFFFF"),
      }),
    [sheetTex]
  );

  const greenTint = useMemo(() => new THREE.Color("#8DA368"), []);
  const lightRoastTint = useMemo(() => new THREE.Color("#D4A17A"), []);
  const darkRoastTint = useMemo(() => new THREE.Color("#FFFFFF"), []);
  const workingColor = useMemo(() => new THREE.Color(), []);

  // Split instances evenly across the 12 sprite angles
  const perAngle = Math.max(1, Math.ceil(count / 12));
  const meshRefs = useRef<Array<THREE.InstancedMesh | null>>([]);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const seeds = useMemo(() => {
    return Array.from({ length: 12 * perAngle }, (_, idx) => {
      const angle = (idx / (12 * perAngle)) * Math.PI * 2 * 3.1;
      const depthLayer = idx % 3; // 0 = near, 1 = mid, 2 = far
      const radius = 2.05 + (idx % 5) * 0.36;
      return {
        baseX: Math.cos(angle) * radius - 0.85,
        baseY: ((idx * 17) % 100) / 26 - 1.9,
        baseZ: depthLayer === 0 ? 0.8 : depthLayer === 1 ? -0.5 : -1.8,
        speed: 0.35 + (idx % 5) * 0.12,
        phase: idx * 0.71,
        scale: depthLayer === 0 ? 1.05 : depthLayer === 1 ? 0.86 : 0.7,
      };
    });
  }, [perAngle]);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const choreo = scrollRef.current;
    const mx = state.pointer.x * 0.42;
    const my = state.pointer.y * 0.32;

    // Color lerp during Roasting chapter: green-ish -> light -> dark roast
    if (choreo.roastMix > 0.02) {
      if (choreo.roastMix < 0.5) {
        workingColor.lerpColors(greenTint, lightRoastTint, choreo.roastMix * 2);
      } else {
        workingColor.lerpColors(lightRoastTint, darkRoastTint, (choreo.roastMix - 0.5) * 2);
      }
      sharedMat.color.lerp(workingColor, 0.14);
    } else {
      sharedMat.color.lerp(darkRoastTint, 0.14);
    }

    const fadeOut =
      choreo.grindSwirl > 0.65
        ? Math.max(0, 1 - (choreo.grindSwirl - 0.65) / 0.35)
        : choreo.brewProgress > 0.1
          ? 0
          : 1;

    for (let gIdx = 0; gIdx < 12; gIdx++) {
      const mesh = meshRefs.current[gIdx];
      if (!mesh) continue;
      mesh.visible = fadeOut > 0.02;
      if (!mesh.visible) continue;

      for (let i = 0; i < perAngle; i++) {
        const s = seeds[gIdx * perAngle + i];
        let x = s.baseX + Math.sin(t * 0.45 + s.phase) * 0.18 + mx * (0.35 + (i % 3) * 0.25);
        let y = s.baseY + Math.cos(t * 0.52 + s.phase) * 0.2 + my * 0.28;
        let z = s.baseZ + Math.cos(t * 0.35 + s.phase) * 0.18;

        // Chapter 1: Physics-ish bean pour out of tilting pouch
        if (choreo.beansPour > 0) {
          const p = choreo.beansPour;
          const gravityFall = ((p * 3.8 + (i % 7) * 0.28) % 4.4) - 2.1;
          x = THREE.MathUtils.lerp(x, Math.sin(s.phase * 2.3) * 2.5, p);
          y = THREE.MathUtils.lerp(y, -gravityFall, p);
          z = THREE.MathUtils.lerp(z, 1.35 + Math.cos(s.phase) * 1.15, p);
        }

        // Chapter 3: Converge into swirling powder funnel toward cezve
        let sc = s.scale * fadeOut;
        if (choreo.grindSwirl > 0) {
          const g = choreo.grindSwirl;
          const swirlAngle = s.phase + t * (1.8 + g * 3.8);
          const swirlR = THREE.MathUtils.lerp(2.2, 0.15, g);
          x = THREE.MathUtils.lerp(x, Math.cos(swirlAngle) * swirlR, g);
          y = THREE.MathUtils.lerp(y, THREE.MathUtils.lerp(1.2, -1.1, g), g);
          z = THREE.MathUtils.lerp(z, Math.sin(swirlAngle) * swirlR, g);
          sc *= THREE.MathUtils.lerp(1, 0.25, g);
        }

        dummy.position.set(x, y, z);
        dummy.rotation.set(0, 0, Math.sin(t * s.speed + s.phase) * 0.45 + s.phase);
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
