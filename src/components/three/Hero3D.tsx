import { ContactShadows, Environment } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Suspense } from "react";
import * as THREE from "three";
import BeanField, { type ScrollChoreoState } from "./BeanField";
import BrewingAndPouring3D from "./BrewingAndPouring3D";
import Particles from "./Particles";
import Pouch from "./Pouch";

interface Hero3DProps {
  scrollRef: React.MutableRefObject<ScrollChoreoState>;
  isMobile: boolean;
}

function CameraChoreographer({ scrollRef, isMobile }: Hero3DProps) {
  const { camera } = useThree();

  useFrame((state) => {
    const c = scrollRef.current;
    let tx = state.pointer.x * 0.25;
    let ty = 0.1 + state.pointer.y * 0.12;
    let tz = isMobile ? 6.2 : 5.3;

    if (c.beansPour > 0 && c.roastMix === 0) {
      // Dive camera through falling beans
      tz = THREE.MathUtils.lerp(tz, 2.65, c.beansPour);
      ty = THREE.MathUtils.lerp(ty, -0.35, c.beansPour);
    } else if (c.roastMix > 0 && c.grindSwirl === 0) {
      tz = THREE.MathUtils.lerp(3.1, 4.4, c.roastMix);
      tx = Math.sin(c.roastMix * Math.PI) * 0.55;
    } else if (c.grindSwirl > 0 && c.brewProgress === 0) {
      tz = THREE.MathUtils.lerp(4.4, 3.8, c.grindSwirl);
      ty = THREE.MathUtils.lerp(0.2, -0.15, c.grindSwirl);
    } else if (c.brewProgress > 0 && c.pourProgress === 0) {
      // Subtle orbit around cezve
      const angle = c.brewProgress * 0.55;
      tx = Math.sin(angle) * 1.15;
      tz = THREE.MathUtils.lerp(4.2, 3.9, c.brewProgress);
      ty = THREE.MathUtils.lerp(0.15, 0.35, c.brewProgress);
    } else if (c.pourProgress > 0) {
      tx = THREE.MathUtils.lerp(0.5, 0.1, c.pourProgress);
      ty = THREE.MathUtils.lerp(0.35, 0.05, c.pourProgress);
      tz = THREE.MathUtils.lerp(4.1, 3.85, c.pourProgress);
    }

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, tx, 0.06);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, ty, 0.06);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, tz, 0.06);
    camera.lookAt(0, -0.08, 0);
  });

  return null;
}

export default function Hero3D({ scrollRef, isMobile }: Hero3DProps) {
  return (
    <div className="pointer-events-none fixed inset-0 z-10" aria-hidden="true">
      <Canvas
        shadows={!isMobile}
        dpr={isMobile ? [1, 1.4] : [1, 2]}
        camera={{ position: [0, 0.1, 5.3], fov: 42, near: 0.1, far: 40 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      >
        <CameraChoreographer scrollRef={scrollRef} isMobile={isMobile} />

        {/* Warm morning window lighting */}
        <ambientLight intensity={0.6} color="#FFF4E4" />
        <directionalLight
          position={[4.5, 6, 4.5]}
          intensity={1.65}
          color="#FFF0D8"
          castShadow={!isMobile}
        />
        <spotLight
          position={[-4.5, 3.5, -2.5]}
          intensity={3.0}
          angle={0.55}
          penumbra={0.85}
          color="#B87333"
        />
        <pointLight position={[2.2, -1.2, 3]} intensity={0.85} color="#F2C66D" />

        <Suspense fallback={null}>
          <Environment preset="apartment" environmentIntensity={0.68} />

          <Pouch
            scrollRef={scrollRef}
            scale={isMobile ? 0.62 : 1.02}
            position={isMobile ? [0, -0.95, 0] : [-1.25, 0.05, 0]}
          />

          {!isMobile && (
            <ContactShadows
              position={[-1.25, -1.48, 0]}
              opacity={0.35}
              scale={5.2}
              blur={2.4}
              far={2.6}
              color="#2B140B"
            />
          )}

          <BeanField count={isMobile ? 16 : 36} scrollRef={scrollRef} />
          <Particles
            steamCount={isMobile ? 16 : 36}
            powderCount={isMobile ? 80 : 220}
            scrollRef={scrollRef}
          />
          <BrewingAndPouring3D scrollRef={scrollRef} />
        </Suspense>
      </Canvas>
    </div>
  );
}
