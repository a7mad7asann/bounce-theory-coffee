import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";

const PRELOAD_ASSETS = [
  "/assets/pouch-front-250.webp",
  "/assets/coffee-tree.png",
  "/assets/bean-green.png",
  "/assets/bean-roasted.png",
  "/assets/drum-roaster.png",
  "/assets/beans-sheet.png",
  "/assets/cezve.png",
  "/assets/cup-side.png",
  "/assets/hero-bg.webp",
];

export default function Preloader() {
  const prefersReducedMotion = useReducedMotion();
  const [visible, setVisible] = useState(!prefersReducedMotion);

  useEffect(() => {
    if (prefersReducedMotion) {
      setVisible(false);
      return;
    }

    let cancelled = false;

    const preloadImages = Promise.all(
      PRELOAD_ASSETS.map(
        (src) =>
          new Promise<void>((resolve) => {
            const img = new Image();
            img.onload = () => resolve();
            img.onerror = () => resolve();
            img.src = src;
          })
      )
    );

    const minDelay = new Promise<void>((resolve) => {
      window.setTimeout(resolve, 950);
    });

    Promise.all([preloadImages, minDelay]).then(() => {
      if (!cancelled) setVisible(false);
    });

    return () => {
      cancelled = true;
    };
  }, [prefersReducedMotion]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="rawnaq-loader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#2B140B] text-[#FFF9F1]"
          role="status"
          aria-live="polite"
          aria-label="جاري تجهيز فنجان رُونَق"
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            className="flex h-16 w-16 items-center justify-center rounded-full border border-[#B87333]/50"
          >
            <svg viewBox="0 0 48 48" className="h-9 w-9 text-[#F2C66D]" fill="none" aria-hidden="true">
              <ellipse
                cx="24"
                cy="24"
                rx="13"
                ry="18"
                transform="rotate(-18 24 24)"
                stroke="currentColor"
                strokeWidth="2"
              />
              <path
                d="M21 8C25 17 22 31 27 40"
                stroke="#D9A88A"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="mt-5 flex flex-col items-center gap-2"
          >
            <img
              src="/assets/logo-word.png"
              alt="شعار رُونَق"
              className="h-11 w-auto brightness-0 invert sepia-[0.25] saturate-150"
            />
            <span className="text-xs text-[#D9A88A]">قهوة تركية فاخرة • بن أصيل</span>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
