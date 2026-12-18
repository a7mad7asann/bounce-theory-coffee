import OrderProvider from "./components/ui/OrderProvider";
import FloatingActions from "./components/ui/FloatingActions";
import { MotionConfig, useReducedMotion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { useCallback, useEffect, useRef } from "react";
import BrewingRitual from "./components/sections/BrewingRitual";
import Footer from "./components/sections/Footer";
import HeroSection from "./components/sections/HeroSection";
import Navbar from "./components/sections/Navbar";
import ProductCarousel from "./components/sections/ProductCarousel";
import ScrollStory from "./components/sections/ScrollStory";
import CustomCursor from "./components/ui/CustomCursor";
import Preloader from "./components/ui/Preloader";

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const reducedMotion = Boolean(useReducedMotion());
  const lenisRef = useRef<Lenis | null>(null);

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
      <div className="relative min-h-screen bg-[#FFF5E7] text-[#43200E]">
        <Preloader />
        <CustomCursor />
        <OrderProvider>
          <Navbar onScrollTo={handleScrollTo} />

          <main>
            <HeroSection onScrollTo={handleScrollTo} />
            <ScrollStory />
            <BrewingRitual />
            <ProductCarousel />
          </main>

          <Footer onScrollTo={handleScrollTo} />
          <FloatingActions onScrollTo={handleScrollTo} />
        </OrderProvider>

        {/* Page-wide 3% grain overlay & soft vignette */}
        <div className="film-grain-overlay pointer-events-none fixed inset-0 z-50" aria-hidden="true" />
        <div className="soft-vignette pointer-events-none fixed inset-0 z-40" aria-hidden="true" />
      </div>
    </MotionConfig>
  );
}
