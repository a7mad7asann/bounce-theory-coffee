import { useEffect, useRef, useState } from "react";

export default function CustomCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [hasMoved, setHasMoved] = useState(false);
  const [mode, setMode] = useState<"default" | "grow" | "drag">("default");

  useEffect(() => {
    const checkDesktopPointer = () => {
      const fine =
        window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
        window.innerWidth >= 768 &&
        !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      setEnabled(fine);
    };

    checkDesktopPointer();
    window.addEventListener("resize", checkDesktopPointer, { passive: true });
    return () => window.removeEventListener("resize", checkDesktopPointer);
  }, []);

  useEffect(() => {
    if (!enabled) return;

    let mouseX = -100;
    let mouseY = -100;
    let curX = -100;
    let curY = -100;
    let rafId = 0;

    const onMove = (e: MouseEvent) => {
      if (!hasMoved) setHasMoved(true);
      mouseX = e.clientX;
      mouseY = e.clientY;
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (target.closest("[data-cursor='drag']")) {
        setMode("drag");
      } else if (target.closest("a, button, [role='button'], [data-cursor='grow']")) {
        setMode("grow");
      } else {
        setMode("default");
      }
    };

    const onLeave = () => setHasMoved(false);

    const tick = () => {
      curX += (mouseX - curX) * 0.14;
      curY += (mouseY - curY) * 0.14;
      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${curX}px, ${curY}px, 0) translate(-50%, -50%)`;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
      window.cancelAnimationFrame(rafId);
    };
  }, [enabled, hasMoved]);

  if (!enabled || !hasMoved) return null;

  const sizeClass =
    mode === "drag"
      ? "h-12 w-12 bg-[#AC5725]/20 border-[#F2C66D]"
      : mode === "grow"
        ? "h-9 w-9 bg-[#AC5725]/25 border-[#AC5725]"
        : "h-3 w-3 bg-[#AC5725] border-[#F2C66D]";

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      className={`pointer-events-none fixed top-0 left-0 z-50 rounded-full border transition-[width,height,background-color,border-color] duration-200 ease-out ${sizeClass}`}
    />
  );
}
