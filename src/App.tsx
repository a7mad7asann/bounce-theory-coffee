import ButtonArrow from "./components/ui/ButtonArrow";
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
            <div className="flex min-h-svh flex-col">
              <HeroSection onScrollTo={scrollToSection} onDiscover={discover} />
              <button type="button" onClick={discover} aria-haspopup="dialog" aria-controls="coffee-finder"
                className="group relative isolate flex w-full flex-col items-center justify-center gap-2 overflow-hidden border-y border-[#bd7a45] bg-linear-to-r from-[#3b1a0c] via-[#602b11] to-[#3b1a0c] px-5 py-3 text-[#fff5e7] md:py-5 md:flex-row md:gap-10 md:px-14 lg:gap-24">
                {[false, true].map(right => (
                  <svg key={String(right)} aria-hidden="true" viewBox="0 0 360 140" preserveAspectRatio="none"
                    className={`pointer-events-none absolute inset-y-0 -z-10 h-full w-1/4 text-[#eaaa68]/30 ${right ? "right-0 rotate-180" : "left-0"}`}
                    fill="none" stroke="currentColor">
                    {Array.from({ length: 14 }, (_, i) => (
                      <path key={i} d={`M-10 ${12 + i * 8} C100 ${-40 + i * 13} 120 ${160 - i * 7} 360 ${144 + i * 6}`} />
                    ))}
                  </svg>
                ))}
                <span className="flex items-center gap-5 text-center md:text-start">
                  <svg aria-hidden="true" className="hidden size-16 shrink-0 text-[#ffc686] md:block" viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <path d="M9 26h39c0 16-7 24-19 24S9 42 9 26ZM48 29h4c12 0 6 15-8 14M4 52q25 10 50 0M23 19c6-6-7-7 0-14M33 19c6-6-7-7 0-14" />
                  </svg>
                  <span className="grid gap-1">
                    <span className="font-display text-2xl font-bold md:text-3xl">{t("محتار تختار إيه؟")}</span>
                    <span className="text-sm text-[#ffdfbe] lg:text-base">{t("جاوب على ٣ أسئلة ونرشّح لك بنّ يناسب ذوقك.")}</span>
                  </span>
                </span>
                <span className="flex shrink-0 items-center gap-3 rounded-xl bg-[#ffda9f] px-6 py-2 md:py-3 font-bold text-[#43200E] group-hover:bg-[#fff5e7] lg:px-8 lg:py-4">
                  {t("اكتشف قهوتك")}
                  <ButtonArrow direction="next" />
                </span>
              </button>
            </div>
            <ScrollStory onScrollTo={scrollToSection} />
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
