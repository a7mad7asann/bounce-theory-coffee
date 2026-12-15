import { useReducedMotion } from "framer-motion";
import { type AnchorHTMLAttributes, type ButtonHTMLAttributes, type ReactNode, useRef, useState } from "react";

type CommonProps = {
  children: ReactNode;
  className?: string;
  variant?: "gold" | "outline";
};

type ButtonVariant = CommonProps &
  ButtonHTMLAttributes<HTMLButtonElement> & {
    href?: undefined;
  };

type AnchorVariant = CommonProps &
  AnchorHTMLAttributes<HTMLAnchorElement> & {
    href: string;
  };

export type MagneticButtonProps = ButtonVariant | AnchorVariant;

export default function MagneticButton({
  children,
  className = "",
  variant = "gold",
  href,
  ...rest
}: MagneticButtonProps) {
  const prefersReducedMotion = useReducedMotion();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || !wrapperRef.current) return;
    const rect = wrapperRef.current.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.22;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.22;
    setOffset({ x: dx, y: dy });
  };

  const handleMouseLeave = () => {
    setOffset({ x: 0, y: 0 });
  };

  const baseClasses =
    variant === "gold"
      ? "gold-gradient-btn inline-flex items-center justify-center gap-2 rounded-sm px-7 py-3.5 text-sm font-bold tracking-wide shadow-sm transition-transform duration-200 active:scale-[0.98]"
      : "inline-flex items-center justify-center gap-2 rounded-sm border border-[#B87333]/65 bg-transparent px-6 py-3 text-sm font-semibold text-[#FFF9F1] transition-colors duration-200 hover:border-[#F2C66D] hover:bg-[#B87333]/15";

  const combined = `${baseClasses} ${className}`.trim();

  return (
    <div
      ref={wrapperRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="inline-block"
      style={{
        transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
        transition: offset.x === 0 && offset.y === 0 ? "transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)" : "none",
      }}
    >
      {href ? (
        <a
          href={href}
          className={combined}
          {...(rest as AnchorHTMLAttributes<HTMLAnchorElement>)}
        >
          {children}
        </a>
      ) : (
        <button
          type="button"
          className={combined}
          {...(rest as ButtonHTMLAttributes<HTMLButtonElement>)}
        >
          {children}
        </button>
      )}
    </div>
  );
}
