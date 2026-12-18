import { useLanguage } from "../../LanguageProvider";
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
  const { t } = useLanguage();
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
          key="sokoon-loader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#43200E] text-[#FFF9F1]"
          role="status"
          aria-live="polite"
          aria-label={t("جاري تجهيز فنجان سُكون")}
        >


          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="mt-5 flex flex-col items-center gap-2"
          >
            <img
              src="/sokoon/Sokoon-White.svg"
              alt={t("شعار سُكون")}
              className="h-44 w-auto"
            />
            <span className="text-xs text-[#D9A88A]">{t("قهوة تركية فاخرة • بن أصيل")}</span>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
