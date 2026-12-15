import { ContactShadows, Environment } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Suspense, useRef } from "react";
import * as THREE from "three";
import CezveAndCup3D from "./CezveAndCup3D";
import CoffeeBeans3D, { type ScrollChoreoState } from "./CoffeeBeans3D";
import Pouch3D from "./Pouch3D";
import SteamParticles3D from "./SteamParticles3D";

interface ExperienceCanvasProps {
  scrollRef: React.MutableRefObject<ScrollChoreoState>;
  isMobile: boolean;
}

function SceneDirector({ scrollRef, isMobile }: ExperienceCanvasProps) {
  const { camera } = useThree();
  const pouchWrapRef = useRef<THREE.Group>(null);
  const heroSteamRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    const c = scrollRef.current;
    const t = state.clock.getElapsedTime();

    // Camera choreography:
    // Hero: (0, 0.15, 5.4)
    // Beans Dive: zooms forward into bean stream (z -> 2.8)
    // Roasting & Grinding: pulls back slightly & tilts
    // Brewing: orbits around cezve
    // Pouring: lowers & frames cezve + cup
    let targetCamX = state.pointer.x * 0.25;
    let targetCamY = 0.15 + state.pointer.y * 0.12;
    let targetCamZ = isMobile ? 6.2 : 5.2;

    if (c.beansPour > 0 && c.roastMix === 0) {
      targetCamZ = THREE.MathUtils.lerp(targetCamZ, 2.75, c.beansPour);
      targetCamY = THREE.MathUtils.lerp(targetCamY, -0.35, c.beansPour);
    } else if (c.roastMix > 0 && c.grindSwirl === 0) {
      targetCamZ = THREE.MathUtils.lerp(3.2, 4.4, c.roastMix);
      targetCamX = Math.sin(c.roastMix * Math.PI) * 0.6;
    } else if (c.grindSwirl > 0 && c.brewProgress === 0) {
      targetCamZ = THREE.MathUtils.lerp(4.4, 3.6, c.grindSwirl);
      targetCamY = THREE.MathUtils.lerp(0.25, -0.2, c.grindSwirl);
    } else if (c.brewProgress > 0 && c.pourProgress === 0) {
      const orbitAngle = c.brewProgress * 1.15;
      targetCamX = Math.sin(orbitAngle) * 2.2;
      targetCamZ = Math.cos(orbitAngle) * 3.8 + 0.6;
      targetCamY = THREE.MathUtils.lerp(0.3, 0.75, c.brewProgress);
    } else if (c.pourProgress > 0) {
      targetCamX = THREE.MathUtils.lerp(0.9, 0.15, c.pourProgress);
      targetCamY = THREE.MathUtils.lerp(0.6, 0.25, c.pourProgress);
      targetCamZ = THREE.MathUtils.lerp(4.1, 3.8, c.pourProgress);
    }

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetCamX, 0.06);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetCamY, 0.06);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetCamZ, 0.06);
    camera.lookAt(0, -0.1, 0);

    // Pouch fades/exits after Beans pour
    if (pouchWrapRef.current) {
      const exitT = THREE.MathUtils.clamp(c.beansPour * 1.15 + c.roastMix * 2, 0, 1);
      const scaleOut = THREE.MathUtils.lerp(1, 0.001, Math.max(0, (exitT - 0.55) / 0.45));
      pouchWrapRef.current.visible = exitT < 0.96;
      pouchWrapRef.current.scale.setScalar(scaleOut);
      pouchWrapRef.current.position.y = THREE.MathUtils.lerp(0.1, 1.35, c.beansPour);
      pouchWrapRef.current.rotation.z = c.beansPour * -0.85;
      pouchWrapRef.current.rotation.x = c.beansPour * 0.35 + Math.sin(t * 0.8) * 0.03;
    }

    if (heroSteamRef.current) {
      heroSteamRef.current.visible = c.beansPour < 0.4;
    }
  });

  return (
    <>
      <ambientLight intensity={0.55} color="#FFF4E6" />
      <directionalLight
        position={[4, 6, 5]}
        intensity={1.55}
        color="#FFEAD0"
        castShadow={!isMobile}
      />
      {/* Copper-tinted rim light */}
      <spotLight position={[-4.5, 3.5, -2.5]} intensity={3.2} angle={0.55} penumbra={0.8} color="#B87333" />
      <pointLight position={[2.5, -1.5, 3]} intensity={0.9} color="#F2C66D" />

      <Suspense fallback={null}>
        <Environment preset="apartment" environmentIntensity={0.65} />

        {/* Hero 3D Stand-up Pouch */}
        <group ref={pouchWrapRef} position={[0, 0.1, 0]}>
          <Pouch3D
            pouchKind="standup"
            scale={isMobile ? 0.86 : 1.05}
            autoRotate
          />
          {!isMobile && (
            <ContactShadows
              position={[0, -1.52, 0]}
              opacity={0.42}
              scale={5.2}
              blur={2.2}
              far={2.6}
              color="#2B140B"
            />
          )}
        </group>

        {/* Rising Steam behind Hero Pouch */}
        <group ref={heroSteamRef}>
          <SteamParticles3D
            count={isMobile ? 16 : 36}
            origin={[0, 0.3, -0.95]}
            spread={1.1}
            opacity={0.28}
          />
        </group>

        {/* Instanced Coffee Beans (Hero -> Pour -> Roast -> Grind) */}
        <CoffeeBeans3D count={isMobile ? 28 : 68} scrollRef={scrollRef} />

        {/* Hammered Copper Cezve + Porcelain Cup & Saucer (Brewing -> Pouring) */}
        <CezveAndCup3D scrollRef={scrollRef} isMobile={isMobile} />
      </Suspense>
    </>
  );
}

export default function ExperienceCanvas({ scrollRef, isMobile }: ExperienceCanvasProps) {
  return (
    <div className="pointer-events-none fixed inset-0 z-10" aria-hidden="true">
      <Canvas
        shadows={!isMobile}
        dpr={isMobile ? [1, 1.35] : [1, 2]}
        camera={{ position: [0, 0.15, 5.2], fov: 42, near: 0.1, far: 45 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      >
        <SceneDirector scrollRef={scrollRef} isMobile={isMobile} />
      </Canvas>
    </div>
  );
}
