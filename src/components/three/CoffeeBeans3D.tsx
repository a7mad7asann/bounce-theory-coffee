import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

export interface ScrollChoreoState {
  /** Normalized overall story scroll 0..1 */
  progress: number;
  /** 0..1 within Beans chapter */
  beansPour: number;
  /** 0..1 within Roasting chapter (0 = green, 1 = dark roasted) */
  roastMix: number;
  /** 0..1 within Grinding chapter (0 = beans, 1 = powder swirl) */
  grindSwirl: number;
  /** 0..1 within Brewing chapter */
  brewProgress: number;
  /** 0..1 within Pouring chapter */
  pourProgress: number;
}

interface CoffeeBeans3DProps {
  count: number;
  scrollRef: React.MutableRefObject<ScrollChoreoState>;
}

function createCoffeeBeanGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(0.11, 16, 12);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    // Elongate into bean shape
    v.x *= 0.78;
    v.y *= 1.24;
    v.z *= 0.56;
    // Flatten underside & carve subtle center crease on +Z face
    if (v.z < 0) {
      v.z *= 0.45;
    } else if (Math.abs(v.x) < 0.028) {
      const creaseDepth = (1 - Math.abs(v.x) / 0.028) * 0.025;
      v.z -= creaseDepth;
    }
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  return geo;
}

export default function CoffeeBeans3D({ count, scrollRef }: CoffeeBeans3DProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const geometry = useMemo(() => createCoffeeBeanGeometry(), []);

  const material = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#4B2614"),
        roughness: 0.46,
        metalness: 0.08,
      }),
    []
  );

  const seeds = useMemo(() => {
    return Array.from({ length: count }, (_, i) => {
      const angle = (i / count) * Math.PI * 2 * 2.7;
      const radius = 1.65 + (i % 7) * 0.36;
      return {
        baseX: Math.cos(angle) * radius,
        baseY: ((i * 19) % 100) / 22 - 2.2,
        baseZ: Math.sin(angle) * radius * 0.85 - 0.6,
        rotSpeedX: 0.3 + (i % 5) * 0.12,
        rotSpeedY: 0.4 + (i % 4) * 0.14,
        phase: i * 0.63,
        scale: 0.75 + (i % 6) * 0.14,
      };
    });
  }, [count]);

  const greenColor = useMemo(() => new THREE.Color("#6D7B4A"), []);
  const lightRoastColor = useMemo(() => new THREE.Color("#7B4726"), []);
  const darkRoastColor = useMemo(() => new THREE.Color("#36190D"), []);
  const currentColor = useMemo(() => new THREE.Color(), []);

  useFrame((state) => {
    const mesh = meshRef.current;
    if (!mesh) return;

    const t = state.clock.getElapsedTime();
    const choreo = scrollRef.current;
    const mx = state.pointer.x * 0.45;
    const my = state.pointer.y * 0.35;

    // Color transition: roasted in hero -> green->dark in Roasting chapter -> fine warm brown in Grinding
    if (choreo.roastMix > 0.01) {
      if (choreo.roastMix < 0.5) {
        currentColor.lerpColors(greenColor, lightRoastColor, choreo.roastMix * 2);
      } else {
        currentColor.lerpColors(lightRoastColor, darkRoastColor, (choreo.roastMix - 0.5) * 2);
      }
    } else {
      currentColor.copy(darkRoastColor);
    }
    material.color.lerp(currentColor, 0.12);

    // Hide beans cleanly once pouring/products takes center stage
    const visibilityScale =
      choreo.brewProgress > 0.35 ? Math.max(0, 1 - (choreo.brewProgress - 0.35) * 2.2) : 1;

    for (let i = 0; i < count; i++) {
      const s = seeds[i];

      // 1. Hero orbit + mouse parallax
      let x = s.baseX + Math.sin(t * 0.4 + s.phase) * 0.18 + mx * (0.4 + (i % 3) * 0.25);
      let y = s.baseY + Math.cos(t * 0.55 + s.phase) * 0.22 + my * 0.3;
      let z = s.baseZ + Math.cos(t * 0.35 + s.phase) * 0.2;

      // 2. Beans pour & camera dive
      if (choreo.beansPour > 0) {
        const pourT = choreo.beansPour;
        x = THREE.MathUtils.lerp(x, Math.sin(s.phase * 2.1) * 2.8, pourT);
        y = THREE.MathUtils.lerp(y, 2.2 - ((pourT * 4.5 + (i % 9) * 0.35) % 4.6), pourT);
        z = THREE.MathUtils.lerp(z, 1.4 + Math.cos(s.phase) * 1.4, pourT);
      }

      // 3. Grinding swirl into fine powder funnel
      let beanScale = s.scale * visibilityScale;
      if (choreo.grindSwirl > 0) {
        const g = choreo.grindSwirl;
        const funnelAngle = s.phase + t * (1.8 + g * 3.5);
        const funnelRadius = THREE.MathUtils.lerp(2.4, 0.18, g);
        x = THREE.MathUtils.lerp(x, Math.cos(funnelAngle) * funnelRadius, g);
        y = THREE.MathUtils.lerp(y, THREE.MathUtils.lerp(1.4, -1.3, g), g);
        z = THREE.MathUtils.lerp(z, Math.sin(funnelAngle) * funnelRadius, g);
        beanScale *= THREE.MathUtils.lerp(1, 0.26, g);
      }

      dummy.position.set(x, y, z);
      dummy.rotation.set(
        t * s.rotSpeedX + s.phase,
        t * s.rotSpeedY + s.phase * 0.7,
        s.phase * 0.4
      );
      dummy.scale.setScalar(Math.max(0.001, beanScale));
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }

    mesh.instanceMatrix.needsUpdate = true;
  });

  return <instancedMesh ref={meshRef} args={[geometry, material, count]} />;
}
