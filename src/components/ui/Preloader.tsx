import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";
import { TEXTURE_ASSETS } from "../../data/rawnaqData";

interface PreloaderProps {
  onDone?: () => void;
}

export default function Preloader({ onDone }: PreloaderProps) {
  const prefersReducedMotion = useReducedMotion();
  const [visible, setVisible] = useState(!prefersReducedMotion);

  useEffect(() => {
    if (prefersReducedMotion) {
      setVisible(false);
      onDone?.();
      return;
    }

    const timer = window.setTimeout(() => {
      setVisible(false);
      onDone?.();
    }, 1150);

    return () => window.clearTimeout(timer);
  }, [prefersReducedMotion, onDone]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="rawnaq-preloader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] } }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#2B140B] text-[#FFF9F1]"
          role="status"
          aria-live="polite"
          aria-label="جاري تحميل تجربة رُونَق"
        >
          <div className="relative flex flex-col items-center gap-6">
            {/* Rotating Coffee Bean Emblem Spinner */}
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 2.2, repeat: Infinity, ease: "linear" }}
              className="relative flex h-16 w-16 items-center justify-center rounded-full border border-[#B87333]/50"
            >
              <svg
                viewBox="0 0 48 48"
                className="h-9 w-9 text-[#F2C66D]"
                fill="none"
                aria-hidden="true"
              >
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

            {/* Brand Wordmark Reveal */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col items-center gap-2"
            >
              <img
                src={TEXTURE_ASSETS.logoWord}
                alt="شعار رُونَق"
                className="h-11 w-auto brightness-0 invert sepia-[0.3] saturate-150"
              />
              <span className="text-xs tracking-wide text-[#D9A88A]">
                قهوة تركية فاخرة • بن أصيل
              </span>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
