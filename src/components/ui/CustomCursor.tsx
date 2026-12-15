import { useEffect, useRef, useState } from "react";

export default function CustomCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [mode, setMode] = useState<"default" | "grow" | "drag">("default");

  useEffect(() => {
    const isTouch =
      window.matchMedia("(pointer: coarse)").matches ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (isTouch) return;

    setEnabled(true);
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let curX = mouseX;
    let curY = mouseY;
    let rafId = 0;

    const onMove = (e: MouseEvent) => {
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

    const tick = () => {
      curX += (mouseX - curX) * 0.18;
      curY += (mouseY - curY) * 0.18;
      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${curX}px, ${curY}px, 0) translate(-50%, -50%)`;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("mousemove", onMove);
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  if (!enabled) return null;

  const sizeClass =
    mode === "drag"
      ? "h-14 w-14 bg-[#B87333]/20 border-[#F2C66D]"
      : mode === "grow"
        ? "h-10 w-10 bg-[#B87333]/25 border-[#B87333]"
        : "h-4 w-4 bg-[#B87333]/80 border-[#F2C66D]/80";

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      className={`pointer-events-none fixed top-0 left-0 z-50 flex items-center justify-center rounded-full border transition-[width,height,background-color,border-color] duration-200 ease-out ${sizeClass}`}
    >
      {mode === "drag" && (
        <span className="text-[10px] font-semibold text-[#FFF9F1]">اسحب</span>
      )}
    </div>
  );
}
