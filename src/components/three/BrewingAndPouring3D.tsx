import { useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import type { ScrollChoreoState } from "./BeanField";

interface BrewingAndPouring3DProps {
  scrollRef: React.MutableRefObject<ScrollChoreoState>;
}

export default function BrewingAndPouring3D({ scrollRef }: BrewingAndPouring3DProps) {
  const cezveRef = useRef<THREE.Group>(null);
  const cupRef = useRef<THREE.Group>(null);
  const streamRef = useRef<THREE.Mesh>(null);
  const foamRingRef = useRef<THREE.Mesh>(null);
  const bubblesRef = useRef<THREE.InstancedMesh>(null);

  const [cezveTex, cupSideTex] = useTexture(["/assets/cezve.png", "/assets/cup-side.png"]);

  useMemo(() => {
    [cezveTex, cupSideTex].forEach((tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      tex.needsUpdate = true;
    });
  }, [cezveTex, cupSideTex]);

  const streamGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.32, 0.52, 0.08),
      new THREE.Vector3(-0.08, 0.28, 0.12),
      new THREE.Vector3(0.18, -0.18, 0.16),
      new THREE.Vector3(0.32, -0.58, 0.18),
    ]);
    return new THREE.TubeGeometry(curve, 24, 0.036, 12, false);
  }, []);

  const bubbleGeo = useMemo(() => new THREE.SphereGeometry(0.032, 10, 10), []);
  const bubbleMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#C78A4B"),
        roughness: 0.45,
        metalness: 0.08,
      }),
    []
  );

  const bubbleSeeds = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => ({
        angle: (i / 18) * Math.PI * 2,
        r: 0.08 + (i % 4) * 0.075,
        speed: 1.5 + (i % 5) * 0.4,
        phase: i * 0.8,
      })),
    []
  );

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const { brewProgress, pourProgress } = scrollRef.current;

    // Cezve sprite rising & tilting for Pour
    if (cezveRef.current) {
      const visible = brewProgress > 0.03 || pourProgress > 0.03;
      cezveRef.current.visible = visible;
      if (visible) {
        const riseY = THREE.MathUtils.lerp(-2.8, -0.15, Math.min(1, brewProgress * 1.4));
        cezveRef.current.position.set(
          THREE.MathUtils.lerp(0, -0.75, pourProgress) + state.pointer.x * 0.15,
          THREE.MathUtils.lerp(riseY, 0.45, pourProgress) + state.pointer.y * 0.08,
          0
        );
        cezveRef.current.rotation.z = THREE.MathUtils.lerp(0, -0.45, pourProgress);
        cezveRef.current.rotation.y = Math.sin(t * 0.55) * 0.08 + brewProgress * 0.25;
      }
    }

    // Simmering foam bubbles on cezve rim during Brewing
    if (bubblesRef.current) {
      const active = brewProgress > 0.18 && pourProgress < 0.5;
      bubblesRef.current.visible = active;
      if (active) {
        for (let i = 0; i < bubbleSeeds.length; i++) {
          const b = bubbleSeeds[i];
          const bob = Math.sin(t * b.speed + b.phase) * 0.03;
          dummy.position.set(
            Math.cos(b.angle) * b.r - 0.12,
            0.22 + bob,
            Math.sin(b.angle) * b.r * 0.4 + 0.06
          );
          const sc = 0.7 + Math.sin(t * 3 + b.phase) * 0.35;
          dummy.scale.setScalar(Math.max(0.15, sc * brewProgress));
          dummy.updateMatrix();
          bubblesRef.current.setMatrixAt(i, dummy.matrix);
        }
        bubblesRef.current.instanceMatrix.needsUpdate = true;
      }
    }

    // Cup rising during Pouring
    if (cupRef.current) {
      const cupVisible = pourProgress > 0.03;
      cupRef.current.visible = cupVisible;
      if (cupVisible) {
        const cupY = THREE.MathUtils.lerp(-2.5, -0.72, Math.min(1, pourProgress * 1.35));
        cupRef.current.position.set(0.45, cupY, 0.15);
      }
    }

    // Procedural coffee stream tube
    if (streamRef.current) {
      const streaming = pourProgress > 0.14 && pourProgress < 0.88;
      streamRef.current.visible = streaming;
      if (streaming) {
        const pulse = Math.sin(((pourProgress - 0.14) / 0.74) * Math.PI);
        streamRef.current.scale.set(pulse, 1, pulse);
      }
    }

    // Growing foam ring inside cup
    if (foamRingRef.current) {
      const ringActive = pourProgress > 0.25;
      foamRingRef.current.visible = ringActive;
      if (ringActive) {
        const grow = THREE.MathUtils.clamp((pourProgress - 0.25) / 0.65, 0.1, 1);
        foamRingRef.current.scale.set(grow, grow, 1);
      }
    }
  });

  return (
    <group>
      {/* Cezve PNG Sprite + Simmering Foam Bubbles */}
      <group ref={cezveRef} visible={false}>
        <mesh>
          <planeGeometry args={[2.55, 2.55]} />
          <meshBasicMaterial map={cezveTex} transparent alphaTest={0.05} />
        </mesh>
        <instancedMesh ref={bubblesRef} args={[bubbleGeo, bubbleMat, bubbleSeeds.length]} />
      </group>

      {/* Procedural Animated Coffee Pour Stream */}
      <mesh ref={streamRef} geometry={streamGeo} visible={false}>
        <meshStandardMaterial color="#3B1A0C" roughness={0.16} metalness={0.08} />
      </mesh>

      {/* Cup Side PNG Sprite + Growing Foam Ring */}
      <group ref={cupRef} visible={false}>
        <mesh>
          <planeGeometry args={[2.1, 2.1]} />
          <meshBasicMaterial map={cupSideTex} transparent alphaTest={0.05} />
        </mesh>
        <mesh ref={foamRingRef} position={[-0.08, 0.16, 0.06]} rotation={[-Math.PI / 2.4, 0, 0]} visible={false}>
          <ringGeometry args={[0.08, 0.34, 28]} />
          <meshStandardMaterial color="#C88B4B" roughness={0.6} side={THREE.DoubleSide} />
        </mesh>
      </group>
    </group>
  );
}
