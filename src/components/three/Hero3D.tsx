import { ContactShadows, Environment } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Suspense, useEffect, useRef, useState } from "react";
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
  wrapperRef,
}: {
  scrollRef: React.MutableRefObject<ScrollChoreoState>;
  isMobile: boolean;
  wrapperRef: React.RefObject<HTMLDivElement | null>;
}) {
  const { camera } = useThree();

  useFrame((state) => {
    const c = scrollRef.current;

    if (wrapperRef.current) {
      const fade = THREE.MathUtils.clamp(c.storyExitFade, 0, 1);
      wrapperRef.current.style.opacity = fade.toFixed(3);
      wrapperRef.current.style.visibility = fade > 0.01 ? "visible" : "hidden";
    }

    const baseZ = isMobile ? 6.4 : 5.3;
    const sBeans = THREE.MathUtils.smoothstep(c.beansPour, 0, 1);
    const sRoast = THREE.MathUtils.smoothstep(c.roastMix, 0, 1);
    const sGrind = THREE.MathUtils.smoothstep(c.grinderMix, 0, 1);
    const sSwirl = THREE.MathUtils.smoothstep(c.grindSwirl, 0, 1);
    const sBrew = THREE.MathUtils.smoothstep(c.brewProgress, 0, 1);
    const sPour = THREE.MathUtils.smoothstep(c.pourProgress, 0, 1);

    let bx = 0;
    let by = 0.08;
    let bz = baseZ;

    // Beat 1: Beans fall
    by = THREE.MathUtils.lerp(by, -0.04, sBeans);
    bz = THREE.MathUtils.lerp(bz, 4.65, sBeans);

    // Beat 2: Roasting
    bx += Math.sin(sRoast * Math.PI) * 0.28 * (1 - sGrind);
    by = THREE.MathUtils.lerp(by, 0.06, sRoast);
    bz = THREE.MathUtils.lerp(bz, 4.45, sRoast);

    // Beat 3: Grinder
    bx = THREE.MathUtils.lerp(bx, -0.08, sGrind);
    by = THREE.MathUtils.lerp(by, 0.02, sGrind);
    bz = THREE.MathUtils.lerp(bz, 4.18, sGrind);

    // Beat 4: Powder swirl
    bx = THREE.MathUtils.lerp(bx, 0.0, sSwirl);
    by = THREE.MathUtils.lerp(by, 0.08, sSwirl);
    bz = THREE.MathUtils.lerp(bz, 4.05, sSwirl);

    // Beat 5: Brewing
    bx = THREE.MathUtils.lerp(bx, 0.28, sBrew);
    by = THREE.MathUtils.lerp(by, 0.22, sBrew);
    bz = THREE.MathUtils.lerp(bz, 4.0, sBrew);

    // Beat 6: Pouring
    bx = THREE.MathUtils.lerp(bx, 0.05, sPour);
    by = THREE.MathUtils.lerp(by, 0.02, sPour);
    bz = THREE.MathUtils.lerp(bz, 3.92, sPour);

    const tx = bx + state.pointer.x * 0.2;
    const ty = by + state.pointer.y * 0.09;
    const tz = bz;

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, tx, 0.08);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, ty, 0.08);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, tz, 0.08);
    camera.lookAt(0, -0.05, 0);
  });

  return null;
}

export default function Hero3D({ scrollRef, isMobile, reducedMotion = false }: Hero3DProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [tabVisible, setTabVisible] = useState(true);
  const [storyInView, setStoryInView] = useState(true);

  useEffect(() => {
    const onVisibility = () => setTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVisibility);

    // Pause WebGL rendering once user scrolls past #story into Products/Footer
    const targetEl = document.getElementById(isMobile ? "story" : "ritual");
    let observer: IntersectionObserver | undefined;
    if (targetEl) {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (entry && entry.boundingClientRect.top < window.innerHeight * 0.35) {
            setStoryInView(false);
          } else {
            setStoryInView(true);
          }
        },
        { threshold: [0, 0.25, 0.5, 0.75] }
      );
      observer.observe(targetEl);
    }

    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      observer?.disconnect();
    };
  }, [isMobile]);

  const activeLoop = tabVisible && storyInView && !reducedMotion;

  return (
    <div
      ref={wrapperRef}
      className="pointer-events-none fixed inset-0 z-10"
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
        <CameraChoreographer scrollRef={scrollRef} isMobile={isMobile} wrapperRef={wrapperRef} />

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
            scale={isMobile ? 0.62 : 0.96}
            position={isMobile ? [0.34, -0.95, 0] : [-0.58, 0.05, 0]}
            reducedMotion={reducedMotion}
          />

          {!isMobile && (
            <ContactShadows
              position={[-0.58, -1.48, 0]}
              opacity={0.34}
              scale={5.0}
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
