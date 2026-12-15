import { ContactShadows, Environment } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Suspense, useEffect, useState } from "react";
import * as THREE from "three";
import BeanField, { type ScrollChoreoState } from "./BeanField";
import BrewingAndPouring3D from "./BrewingAndPouring3D";
import Particles from "./Particles";
import Pouch from "./Pouch";

interface Hero3DProps {
  scrollRef: React.MutableRefObject<ScrollChoreoState>;
  isMobile: boolean;
  reducedMotion?: boolean;
}

function CameraChoreographer({
  scrollRef,
  isMobile,
}: {
  scrollRef: React.MutableRefObject<ScrollChoreoState>;
  isMobile: boolean;
}) {
  const { camera } = useThree();

  useFrame((state) => {
    const c = scrollRef.current;
    let tx = state.pointer.x * 0.22;
    let ty = 0.08 + state.pointer.y * 0.1;
    let tz = isMobile ? 6.4 : 5.3;

    if (c.beansPour > 0 && c.roastMix === 0) {
      tz = THREE.MathUtils.lerp(tz, 4.55, c.beansPour);
      ty = THREE.MathUtils.lerp(ty, -0.05, c.beansPour);
    } else if (c.roastMix > 0 && c.grindSwirl === 0) {
      tz = THREE.MathUtils.lerp(3.2, 4.4, c.roastMix);
      tx = Math.sin(c.roastMix * Math.PI) * 0.45;
    } else if (c.grindSwirl > 0 && c.brewProgress === 0) {
      tz = THREE.MathUtils.lerp(4.4, 3.9, c.grindSwirl);
      ty = THREE.MathUtils.lerp(0.15, -0.1, c.grindSwirl);
    } else if (c.brewProgress > 0 && c.pourProgress === 0) {
      const angle = c.brewProgress * 0.45;
      tx = Math.sin(angle) * 0.85;
      tz = THREE.MathUtils.lerp(4.3, 4.0, c.brewProgress);
      ty = THREE.MathUtils.lerp(0.1, 0.25, c.brewProgress);
    } else if (c.pourProgress > 0) {
      tx = THREE.MathUtils.lerp(0.45, 0.05, c.pourProgress);
      ty = THREE.MathUtils.lerp(0.25, 0.0, c.pourProgress);
      tz = THREE.MathUtils.lerp(4.1, 3.95, c.pourProgress);
    }

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, tx, 0.06);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, ty, 0.06);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, tz, 0.06);
    camera.lookAt(0, -0.05, 0);
  });

  return null;
}

export default function Hero3D({ scrollRef, isMobile, reducedMotion = false }: Hero3DProps) {
  const [tabVisible, setTabVisible] = useState(true);
  const [storyInView, setStoryInView] = useState(true);

  useEffect(() => {
    const onVisibility = () => setTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVisibility);

    // Pause WebGL rendering once user scrolls past the 3D Hero+Story into Products/Footer
    const productsEl = document.getElementById("ritual");
    let observer: IntersectionObserver | undefined;
    if (productsEl) {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (entry && entry.boundingClientRect.top < window.innerHeight * 0.25) {
            setStoryInView(false);
          } else {
            setStoryInView(true);
          }
        },
        { threshold: [0, 0.25, 0.5] }
      );
      observer.observe(productsEl);
    }

    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      observer?.disconnect();
    };
  }, []);

  const activeLoop = tabVisible && storyInView && !reducedMotion;

  return (
    <div
      className={`pointer-events-none fixed inset-0 z-10 transition-opacity duration-500 ${
        storyInView ? "opacity-100" : "opacity-0"
      }`}
      aria-hidden="true"
    >
      <Canvas
        frameloop={activeLoop ? "always" : "demand"}
        shadows={!isMobile}
        dpr={isMobile ? [1, 1.5] : [1, 2]}
        camera={{ position: [0, 0.08, 5.3], fov: 42, near: 0.1, far: 40 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.0,
        }}
      >
        <CameraChoreographer scrollRef={scrollRef} isMobile={isMobile} />

        {/* Warm key light from window side + copper rim light */}
        <ambientLight intensity={0.62} color="#FFF4E4" />
        <directionalLight
          position={[4.5, 6, 4.5]}
          intensity={1.7}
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
          <Environment preset="apartment" environmentIntensity={0.7} />

          <Pouch
            scrollRef={scrollRef}
            scale={isMobile ? 0.62 : 1.02}
            position={isMobile ? [0, -0.95, 0] : [-1.35, 0.05, 0]}
            reducedMotion={reducedMotion}
          />

          {!isMobile && (
            <ContactShadows
              position={[-1.35, -1.48, 0]}
              opacity={0.34}
              scale={5.2}
              blur={2.4}
              far={2.6}
              color="#2B140B"
            />
          )}

          <BeanField
            count={isMobile ? 12 : 36}
            scrollRef={scrollRef}
            isMobile={isMobile}
          />
          <Particles
            steamCount={isMobile ? 10 : 36}
            powderCount={isMobile ? 60 : 220}
            scrollRef={scrollRef}
            isMobile={isMobile}
          />
          <BrewingAndPouring3D scrollRef={scrollRef} />
        </Suspense>
      </Canvas>
    </div>
  );
}
