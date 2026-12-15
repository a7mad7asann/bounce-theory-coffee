import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import type { ScrollChoreoState } from "./CoffeeBeans3D";
import SteamParticles3D from "./SteamParticles3D";

interface CezveAndCup3DProps {
  scrollRef: React.MutableRefObject<ScrollChoreoState>;
  isMobile: boolean;
}

export default function CezveAndCup3D({ scrollRef, isMobile }: CezveAndCup3DProps) {
  const cezveGroupRef = useRef<THREE.Group>(null);
  const foamRef = useRef<THREE.Mesh>(null);
  const pourStreamRef = useRef<THREE.Mesh>(null);
  const cupGroupRef = useRef<THREE.Group>(null);

  const cezveGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.01, 0),
      new THREE.Vector2(0.62, 0.02),
      new THREE.Vector2(0.58, 0.45),
      new THREE.Vector2(0.45, 0.95),
      new THREE.Vector2(0.49, 1.18),
      new THREE.Vector2(0.55, 1.26),
      new THREE.Vector2(0.52, 1.27),
      new THREE.Vector2(0.42, 0.95),
      new THREE.Vector2(0.52, 0.1),
      new THREE.Vector2(0.01, 0.08),
    ];
    return new THREE.LatheGeometry(pts, 36);
  }, []);

  const cupGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.01, 0),
      new THREE.Vector2(0.3, 0.02),
      new THREE.Vector2(0.42, 0.48),
      new THREE.Vector2(0.48, 0.72),
      new THREE.Vector2(0.45, 0.72),
      new THREE.Vector2(0.38, 0.46),
      new THREE.Vector2(0.26, 0.08),
      new THREE.Vector2(0.01, 0.08),
    ];
    return new THREE.LatheGeometry(pts, 32);
  }, []);

  const saucerGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.01, -0.04),
      new THREE.Vector2(0.48, -0.02),
      new THREE.Vector2(0.76, 0.06),
      new THREE.Vector2(0.78, 0.08),
      new THREE.Vector2(0.46, 0.01),
      new THREE.Vector2(0.01, 0.0),
    ];
    return new THREE.LatheGeometry(pts, 32);
  }, []);

  const copperMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#B87333"),
        metalness: 0.82,
        roughness: 0.28,
      }),
    []
  );

  const brassHandleMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#D6A254"),
        metalness: 0.85,
        roughness: 0.26,
      }),
    []
  );

  const porcelainMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#FFF8EE"),
        metalness: 0.06,
        roughness: 0.18,
      }),
    []
  );

  const foamMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#A86C3B"),
        roughness: 0.65,
        metalness: 0.05,
      }),
    []
  );

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const { brewProgress, pourProgress } = scrollRef.current;

    // Cezve visibility & rise during Brewing -> tilt during Pouring
    if (cezveGroupRef.current) {
      const visible = brewProgress > 0.02 || pourProgress > 0.02;
      cezveGroupRef.current.visible = visible;
      if (visible) {
        const riseY = THREE.MathUtils.lerp(-2.5, -0.45, Math.min(1, brewProgress * 1.35));
        const pourOffsetX = THREE.MathUtils.lerp(0, -0.82, pourProgress);
        const pourOffsetY = THREE.MathUtils.lerp(riseY, 0.55, pourProgress);
        cezveGroupRef.current.position.set(pourOffsetX, pourOffsetY, 0);
        cezveGroupRef.current.rotation.z = THREE.MathUtils.lerp(0, -0.68, pourProgress);
        cezveGroupRef.current.rotation.y = brewProgress * Math.PI * 0.65 + Math.sin(t * 0.5) * 0.08;
      }
    }

    // Foam rise inside cezve during Brewing
    if (foamRef.current) {
      const foamLevel = THREE.MathUtils.lerp(0.82, 1.18, brewProgress);
      foamRef.current.position.y = foamLevel + Math.sin(t * 5.2) * 0.012;
      const pulse = 1 + Math.sin(t * 4.5) * 0.025;
      foamRef.current.scale.set(pulse, 1, pulse);
    }

    // Liquid pour stream between cezve and cup
    if (pourStreamRef.current) {
      const streamActive = pourProgress > 0.12 && pourProgress < 0.88;
      pourStreamRef.current.visible = streamActive;
      if (streamActive) {
        const thickness = Math.sin(((pourProgress - 0.12) / 0.76) * Math.PI);
        pourStreamRef.current.scale.set(thickness, 1, thickness);
      }
    }

    // Cup & saucer landing during Pouring
    if (cupGroupRef.current) {
      const cupVisible = pourProgress > 0.02;
      cupGroupRef.current.visible = cupVisible;
      if (cupVisible) {
        const landY = THREE.MathUtils.lerp(-2.1, -0.85, Math.min(1, pourProgress * 1.4));
        cupGroupRef.current.position.set(0.35, landY, 0.15);
        cupGroupRef.current.rotation.y = -0.35 + pourProgress * 0.45;
      }
    }
  });

  return (
    <group>
      {/* Hammered Copper Cezve */}
      <group ref={cezveGroupRef} visible={false}>
        <mesh geometry={cezveGeo} material={copperMat} castShadow receiveShadow />
        {/* Brass Handle */}
        <mesh
          position={[-0.95, 1.45, 0]}
          rotation={[0, 0, -0.78]}
          material={brassHandleMat}
          castShadow
        >
          <cylinderGeometry args={[0.045, 0.065, 1.35, 12]} />
        </mesh>
        {/* Golden Coffee Foam Surface */}
        <mesh ref={foamRef} position={[0, 1.02, 0]} rotation={[-Math.PI / 2, 0, 0]} material={foamMat}>
          <circleGeometry args={[0.45, 28]} />
        </mesh>
        {/* Rising Steam */}
        <SteamParticles3D
          count={isMobile ? 16 : 32}
          origin={[0, 1.25, 0]}
          spread={0.45}
          opacity={0.38}
        />
      </group>

      {/* Coffee Pouring Stream */}
      <mesh ref={pourStreamRef} visible={false} position={[-0.1, 0.0, 0.12]} rotation={[0, 0, -0.18]}>
        <cylinderGeometry args={[0.032, 0.048, 1.35, 14]} />
        <meshStandardMaterial color="#3B1A0C" roughness={0.18} metalness={0.05} />
      </mesh>

      {/* Porcelain Cup & Saucer + Dates */}
      <group ref={cupGroupRef} visible={false}>
        <mesh geometry={saucerGeo} material={porcelainMat} receiveShadow castShadow />
        {/* Gold saucer rim */}
        <mesh position={[0, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]} material={brassHandleMat}>
          <ringGeometry args={[0.73, 0.77, 36]} />
        </mesh>
        <mesh geometry={cupGeo} material={porcelainMat} castShadow receiveShadow />
        {/* Cup Handle */}
        <mesh position={[0.46, 0.42, 0]} rotation={[0, 0, -0.25]} material={porcelainMat}>
          <torusGeometry args={[0.15, 0.035, 12, 24, Math.PI * 1.25]} />
        </mesh>
        {/* Coffee & Rich Foam inside Cup */}
        <mesh position={[0, 0.61, 0]} rotation={[-Math.PI / 2, 0, 0]} material={foamMat}>
          <circleGeometry args={[0.41, 28]} />
        </mesh>
        {/* Two glossy Medjool dates resting on saucer rim */}
        <mesh position={[-0.54, 0.08, 0.24]} rotation={[0.2, 0.4, 0.8]}>
          <capsuleGeometry args={[0.065, 0.12, 8, 12]} />
          <meshStandardMaterial color="#4A2210" roughness={0.32} />
        </mesh>
        <mesh position={[-0.44, 0.08, 0.38]} rotation={[0.1, -0.3, 1.1]}>
          <capsuleGeometry args={[0.06, 0.11, 8, 12]} />
          <meshStandardMaterial color="#582913" roughness={0.3} />
        </mesh>
      </group>
    </group>
  );
}
