import { MotionConfig, useReducedMotion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { startChoreographyLoop } from "./choreography/engine";
import BrewingRitual from "./components/sections/BrewingRitual";
import Footer from "./components/sections/Footer";
import HeroSection from "./components/sections/HeroSection";
import Navbar from "./components/sections/Navbar";
import ProductCarousel from "./components/sections/ProductCarousel";
import ScrollStory from "./components/sections/ScrollStory";
import type { ScrollChoreoState } from "./components/three/BeanField";
import CustomCursor from "./components/ui/CustomCursor";
import Preloader from "./components/ui/Preloader";

const Hero3D = lazy(() => import("./components/three/Hero3D"));

gsap.registerPlugin(ScrollTrigger);

function detectWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl") || canvas.getContext("experimental-webgl"))
    );
  } catch {
    return false;
  }
}

export default function App() {
  const reducedMotion = Boolean(useReducedMotion());
  const webglSupported = useMemo(() => detectWebGL(), []);
  const lenisRef = useRef<Lenis | null>(null);
  const choreoCanvasRef = useRef<HTMLCanvasElement>(null);
  const [isMobile, setIsMobile] = useState(
    typeof window !== "undefined" ? window.innerWidth < 768 : false
  );

  const scrollRef = useRef<ScrollChoreoState>({
    progress: 0,
    heroScroll: 0,
    tBranchFall: 0,
    tRoasting: 0,
    tToGrinder: 0,
    beansPour: 0,
    roastMix: 0,
    grinderMix: 0,
    grindSwirl: 0,
    brewProgress: 0,
    pourProgress: 0,
    storyExitFade: 1,
  });

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", onResize, { passive: true });
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const show3D = webglSupported && !reducedMotion;
  const showChoreoCanvas = show3D && !isMobile;

  useEffect(() => {
    if (!showChoreoCanvas || !choreoCanvasRef.current) return;
    return startChoreographyLoop(choreoCanvasRef.current, scrollRef);
  }, [showChoreoCanvas]);

  useEffect(() => {
    if (reducedMotion) return;

    const lenis = new Lenis({
      lerp: 0.08,
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    lenis.on("scroll", ScrollTrigger.update);

    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reducedMotion]);

  const handleScrollTo = useCallback(
    (selector: string) => {
      const target = document.querySelector(selector);
      if (!target) return;
      if (lenisRef.current && !reducedMotion) {
        lenisRef.current.scrollTo(target as HTMLElement, { offset: 0 });
      } else {
        target.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
      }
    },
    [reducedMotion]
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen bg-[#F3EBDD] text-[#2B140B]" dir="rtl">
        <Preloader />
        <CustomCursor />
        <Navbar onScrollTo={handleScrollTo} />

        {show3D && (
          <Suspense fallback={null}>
            <Hero3D scrollRef={scrollRef} isMobile={isMobile} reducedMotion={reducedMotion} />
          </Suspense>
        )}

        {showChoreoCanvas && (
          <canvas
            id="choreography-canvas"
            ref={choreoCanvasRef}
            className="pointer-events-none fixed inset-0 z-[15]"
            aria-hidden="true"
          />
        )}

        <main>
          <HeroSection showStaticFallback={!show3D} onScrollTo={handleScrollTo} />
          <ScrollStory scrollRef={scrollRef} isMobile={isMobile} />
          <BrewingRitual />
          <ProductCarousel />
        </main>

        <Footer onScrollTo={handleScrollTo} />

        {/* Page-wide 3% grain overlay & soft vignette */}
        <div className="film-grain-overlay pointer-events-none fixed inset-0 z-50" aria-hidden="true" />
        <div className="soft-vignette pointer-events-none fixed inset-0 z-40" aria-hidden="true" />
      </div>
    </MotionConfig>
  );
}
