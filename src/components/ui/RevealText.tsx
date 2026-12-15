import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

interface RevealTextProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  immediate?: boolean;
  mask?: boolean;
}

export default function RevealText({
  children,
  className = "",
  delay = 0,
  immediate = false,
  mask = false,
}: RevealTextProps) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  // RTL-aware horizontal/vertical masked slide inside overflow-hidden (avoids clip-path stuck-hidden bugs)
  const initial = mask ? { x: -28, opacity: 0 } : { y: 20, opacity: 0 };
  const target = mask ? { x: 0, opacity: 1 } : { y: 0, opacity: 1 };
  const ease = mask ? ([0.16, 1, 0.3, 1] as const) : ([0.215, 0.61, 0.355, 1] as const);

  if (immediate) {
    return (
      <div className={`overflow-hidden ${className}`}>
        <motion.div
          initial={initial}
          animate={target}
          transition={{ duration: 0.85, delay, ease }}
        >
          {children}
        </motion.div>
      </div>
    );
  }

  return (
    <div className={`overflow-hidden ${className}`}>
      <motion.div
        initial={initial}
        whileInView={target}
        viewport={{ once: true, amount: 0.01 }}
        transition={{ duration: 0.75, delay, ease }}
      >
        {children}
      </motion.div>
    </div>
  );
}
