import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";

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
  const baseClasses =
    variant === "gold"
      ? "gold-gradient-btn inline-flex items-center justify-center gap-2 rounded-xl px-7 py-3.5 text-sm font-bold shadow-sm"
      : "inline-flex items-center justify-center gap-2 rounded-xl border border-[#AC5725]/65 bg-transparent px-6 py-3 text-sm font-semibold text-[#FFF9F1] hover:border-[#F2C66D] hover:bg-[#AC5725]/15";

  const combined = `${baseClasses} ${className}`.trim();

  return (
    <div className="inline-block">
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
