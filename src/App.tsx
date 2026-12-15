import { MotionConfig, useReducedMotion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import FooterSection from "./components/sections/FooterSection";
import HeroSection from "./components/sections/HeroSection";
import Navbar from "./components/sections/Navbar";
import ProductsCarousel from "./components/sections/ProductsCarousel";
import ScrollStorySection from "./components/sections/ScrollStorySection";
import type { ScrollChoreoState } from "./components/three/CoffeeBeans3D";
import CustomCursor from "./components/ui/CustomCursor";
import Preloader from "./components/ui/Preloader";

const ExperienceCanvas = lazy(() => import("./components/three/ExperienceCanvas"));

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
  const [isMobile, setIsMobile] = useState(
    typeof window !== "undefined" ? window.innerWidth < 768 : false
  );

  const scrollRef = useRef<ScrollChoreoState>({
    progress: 0,
    beansPour: 0,
    roastMix: 0,
    grindSwirl: 0,
    brewProgress: 0,
    pourProgress: 0,
  });

  useEffect(() => {
    const onResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    window.addEventListener("resize", onResize, { passive: true });
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    lenis.on("scroll", ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, [reducedMotion]);

  const show3DStage = webglSupported && !reducedMotion;

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen bg-[#2B140B] text-[#FFF9F1]" dir="rtl">
        <Preloader />
        <CustomCursor />
        <Navbar />

        {show3DStage && (
          <Suspense fallback={null}>
            <ExperienceCanvas scrollRef={scrollRef} isMobile={isMobile} />
          </Suspense>
        )}

        <main>
          <HeroSection showStaticFallback={!show3DStage} />
          <ScrollStorySection scrollRef={scrollRef} reducedMotion={reducedMotion} />
          <ProductsCarousel webglSupported={webglSupported} />
        </main>

        <FooterSection />
      </div>
    </MotionConfig>
  );
}
