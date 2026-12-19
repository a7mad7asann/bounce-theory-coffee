import OrderProvider from "./components/ui/OrderProvider";
import FloatingActions from "./components/ui/FloatingActions";
import Faq from "./components/sections/Faq";
import WhySokoon from "./components/sections/WhySokoon";
import useReducedMotion from "./useReducedMotion";
import type Lenis from "lenis";
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import BrewingRitual from "./components/sections/BrewingRitual";
import Footer from "./components/sections/Footer";
import HeroSection from "./components/sections/HeroSection";
import ProductHeading from "./components/sections/ProductHeading";
import ProductSkeleton from "./components/sections/ProductSkeleton";
import Navbar from "./components/sections/Navbar";
import ScrollStory from "./components/sections/ScrollStory";
import CustomCursor from "./components/ui/CustomCursor";
import { useLanguage } from "./LanguageProvider";

const CoffeeFinder = lazy(() => import("./components/ui/CoffeeFinder"));
const ProductCarousel = lazy(() => import("./components/sections/ProductCarousel"));

export default function App() {
  const { t } = useLanguage();
  const finder = useRef<HTMLDialogElement>(null);
  const [discovering, setDiscovering] = useState(false);
  const discover = () => {
    finder.current?.showModal();
    setDiscovering(true);
  };
  const reducedMotion = Boolean(useReducedMotion());
  const lenisRef = useRef<Lenis | null>(null);
  const productsRef = useRef<{ continueShopping: () => void }>(null);
  const [loadProducts, setLoadProducts] = useState(false);

  useEffect(() => {
    if (loadProducts) return;
    if (location.hash) { setLoadProducts(true); return; }
    const load = () => setLoadProducts(true);
    window.addEventListener("scroll", load, { once: true, passive: true });
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) load();
    });
    observer.observe(document.getElementById("products")!);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", load);
    };
  }, [loadProducts]);

  useEffect(() => {
    if (reducedMotion || window.matchMedia("(pointer: coarse)").matches) return;

    let cancelled = false;
    import("lenis").then(({ default: Lenis }) => {
      if (cancelled) return;
      lenisRef.current = new Lenis({
        lerp: 0.08,
        smoothWheel: true,
        autoRaf: true,
      });
    });

    return () => {
      cancelled = true;
      lenisRef.current?.destroy();
      lenisRef.current = null;
    };
  }, [reducedMotion]);

  const scrollToSection = useCallback(
    (selector: string, restore = false) => {
      const target = document.getElementById(selector.slice(1));
      if (!target) return;
      if (selector === "#products" || selector === "#faq" || selector === "#footer-cta") setLoadProducts(true);
      if (!restore && window.location.hash !== selector) {
        const oldURL = location.href;
        window.history.pushState(null, "", selector);
        window.dispatchEvent(new HashChangeEvent("hashchange", { oldURL, newURL: location.href }));
      }
      if (lenisRef.current && !reducedMotion) {
        lenisRef.current.scrollTo(target, { immediate: restore });
      } else {
        target.scrollIntoView({ behavior: reducedMotion || restore ? "instant" : "smooth" });
      }
    },
    [reducedMotion]
  );

  useEffect(() => {
    const previous = history.scrollRestoration;
    history.scrollRestoration = "manual";
    const restore = () => scrollToSection(location.hash || "#hero", true);
    if (location.hash) restore();
    window.addEventListener("popstate", restore);
    return () => {
      history.scrollRestoration = previous;
      window.removeEventListener("popstate", restore);
    };
  }, [scrollToSection]);

  return (
      <div className="relative min-h-screen bg-[#FFF5E7] text-[#43200E]">
        <CustomCursor />
        <OrderProvider onShop={() => {
          productsRef.current?.continueShopping();
          scrollToSection("#products");
        }}>
          <Navbar onScrollTo={scrollToSection} />

          <main>
            <HeroSection onScrollTo={scrollToSection} onDiscover={discover} />
            <button type="button" onClick={discover} aria-haspopup="dialog" aria-controls="coffee-finder"
              className="mx-auto flex min-h-20 w-full flex-wrap items-center justify-center gap-x-5 gap-y-1 border-y border-[#AC5725]/20 bg-[#F6E6D2] px-14 py-4 text-center text-sm font-semibold hover:bg-[#F3DEC3] sm:text-base">
              <span>{t("محتار تختار إيه؟ جاوب على ٣ أسئلة")}</span>
              <span className="flex items-center gap-2 font-bold text-[#893C18]">
                {t("اكتشف قهوتك")}
                <svg className="size-5 ltr:rotate-180" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M21 12H3m7-7-7 7 7 7" /></svg>
              </span>
            </button>
            <ScrollStory />
            <section id="products" className="relative z-20 overflow-hidden bg-[#FFF5E7] px-4 pt-24 pb-14 sm:px-8 lg:pt-28 lg:pb-20">
              <div className="mx-auto max-w-7xl">
                <ProductHeading />
                <Suspense fallback={<ProductSkeleton />}>
                  {loadProducts ? <ProductCarousel ref={productsRef} /> : <ProductSkeleton />}
                </Suspense>
              </div>
            </section>
            <BrewingRitual />
            <WhySokoon />
            <Faq />
          </main>
          <dialog id="coffee-finder" ref={finder} data-lenis-prevent aria-label={t("اكتشف قهوتك")}
            onClose={() => setDiscovering(false)}
            onClick={event => { if (event.target === event.currentTarget) event.currentTarget.close(); }}
            className="fixed inset-0 mx-auto mt-auto mb-0 max-h-[92dvh] w-full max-w-lg overflow-y-auto overscroll-contain rounded-t-3xl bg-[#FFF9F1] text-[#43200E] shadow-2xl backdrop:bg-[#261208]/55 backdrop:backdrop-blur-sm sm:my-auto sm:rounded-3xl">
            <div className="p-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:p-8">
              <div className="mb-5 flex items-center justify-between">
                <span className="font-bold text-[#994519]">{t("اكتشف قهوتك")}</span>
                <button type="button" aria-label={t("إغلاق")} onClick={() => finder.current?.close()}
                  className="grid size-11 place-items-center rounded-xl border border-[#AC5725]/30 hover:bg-[#F6E9D8]">
                  <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2"><path d="M5 5l14 14M19 5 5 19" /></svg>
                </button>
              </div>
              {discovering && <Suspense fallback={<div role="status">{t("لحظة واحدة…")}</div>}>
                <CoffeeFinder close={() => finder.current?.close()} />
              </Suspense>}
            </div>
          </dialog>

          <Footer onScrollTo={scrollToSection} />
          <FloatingActions onScrollTo={scrollToSection} />
        </OrderProvider>

        {/* Page-wide 3% grain overlay & soft vignette */}
        <div className="film-grain-overlay pointer-events-none fixed inset-0 z-50" aria-hidden="true" />
        <div className="soft-vignette pointer-events-none fixed inset-0 z-40" aria-hidden="true" />
      </div>
  );
}
