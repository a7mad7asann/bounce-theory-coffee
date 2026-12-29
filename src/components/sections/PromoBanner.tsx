import { useEffect, useState } from "react";
import ButtonArrow from "../ui/ButtonArrow";
import { useLanguage } from "../../LanguageProvider";
import type { PromoBannerProps } from "../../types/storefront";

function useCountdown(endsAt: string | null, enabled: boolean) {
  const [remaining, setRemaining] = useState<string | null>(null);
  useEffect(() => {
    if (!enabled || !endsAt) {
      setRemaining(null);
      return;
    }
    const target = new Date(endsAt).getTime();
    if (!Number.isFinite(target)) return;

    const tick = () => {
      const diff = target - Date.now();
      if (diff <= 0) {
        setRemaining(null);
        return;
      }
      const d = Math.floor(diff / 86400000);
      const h = Math.floor((diff % 86400000) / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      const pad = (n: number) => String(n).padStart(2, "0");
      setRemaining(d > 0 ? `${d}d ${pad(h)}:${pad(m)}:${pad(s)}` : `${pad(h)}:${pad(m)}:${pad(s)}`);
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [endsAt, enabled]);
  return remaining;
}

export default function PromoBanner({
  id,
  props,
  onScrollTo,
  onDiscover,
}: {
  id?: string;
  props: PromoBannerProps;
  onScrollTo?: (selector: string) => void;
  onDiscover?: () => void;
}) {
  const { isEnglish } = useLanguage();
  const [dismissed, setDismissed] = useState(false);
  const countdown = useCountdown(props.countdownEndsAt, props.showCountdown);

  if (dismissed) return null;

  const title = isEnglish ? props.title.en || props.title.ar : props.title.ar;
  const description = isEnglish ? props.description.en || props.description.ar : props.description.ar;
  const buttonLabel = isEnglish ? props.button.label.en || props.button.label.ar : props.button.label.ar;
  const imageAlt = isEnglish ? props.imageAlt.en || props.imageAlt.ar : props.imageAlt.ar;

  const handleAction = (e: React.MouseEvent<HTMLAnchorElement | HTMLButtonElement>) => {
    const type = props.button.actionType;
    const target = props.button.target || "#products";
    if (type === "quiz" && onDiscover) {
      e.preventDefault();
      onDiscover();
      return;
    }
    if (type === "section" && target.startsWith("#") && onScrollTo) {
      e.preventDefault();
      onScrollTo(target);
    }
  };

  if (props.bannerKind === "announcement") {
    return (
      <div
        id={id}
        className="relative z-30 border-b border-[#bd7a45]/60 bg-[#43200E] px-4 py-2.5 text-center text-sm font-semibold text-[#FFF5E7]"
      >
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-4 gap-y-1">
          {props.showText && title && <span>{title}</span>}
          {props.couponCode && (
            <span dir="ltr" className="rounded-lg border border-[#F2C66D]/50 bg-[#602b11] px-2.5 py-0.5 text-xs font-bold tracking-wider text-[#F2C66D]">
              {props.couponCode}
            </span>
          )}
          {props.showCountdown && countdown && (
            <span dir="ltr" className="font-mono text-xs font-bold text-[#ffda9f]">
              {countdown}
            </span>
          )}
          {props.showButton && buttonLabel && (
            props.button.actionType === "external" ? (
              <a
                href={props.button.target}
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-[#F2C66D] underline-offset-4 hover:text-[#F2C66D]"
              >
                {buttonLabel}
              </a>
            ) : (
              <a
                href={props.button.target || "#products"}
                onClick={handleAction}
                className="underline decoration-[#F2C66D] underline-offset-4 hover:text-[#F2C66D]"
              >
                {buttonLabel}
              </a>
            )
          )}
          {props.dismissible && (
            <button
              type="button"
              aria-label={isEnglish ? "Close banner" : "إغلاق الإعلان"}
              onClick={() => setDismissed(true)}
              className="absolute end-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-[#F2C66D]/80 hover:text-white"
            >
              ×
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <section
      id={id}
      className="relative isolate overflow-hidden border-y border-[#bd7a45] bg-linear-to-r from-[#3b1a0c] via-[#602b11] to-[#3b1a0c] px-5 py-6 text-[#fff5e7] sm:px-10 md:py-8"
    >
      {props.showImage && (props.desktopImage || props.mobileImage) && (
        <picture className="pointer-events-none absolute inset-0 -z-10">
          {props.mobileImage && <source media="(width < 768px)" srcSet={props.mobileImage} />}
          <img
            src={props.desktopImage || props.mobileImage}
            alt={imageAlt}
            loading="lazy"
            className="h-full w-full object-cover opacity-25"
          />
        </picture>
      )}
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 text-center md:flex-row md:text-start">
        <div className="space-y-1.5">
          {props.showText && title && (
            <h2 className="font-display text-2xl font-bold md:text-3xl">{title}</h2>
          )}
          {props.showDescription && description && (
            <p className="text-sm text-[#ffdfbe] lg:text-base">{description}</p>
          )}
          <div className="flex flex-wrap items-center justify-center gap-2 md:justify-start">
            {props.couponCode && (
              <span dir="ltr" className="inline-flex items-center gap-1.5 rounded-lg border border-[#F2C66D]/50 bg-[#3b1a0c]/80 px-3 py-1 text-xs font-bold text-[#F2C66D]">
                {isEnglish ? "Code:" : "كود الخصم:"} {props.couponCode}
              </span>
            )}
            {props.showCountdown && countdown && (
              <span dir="ltr" className="inline-flex items-center rounded-lg bg-[#fff5e7]/15 px-3 py-1 font-mono text-xs font-bold text-[#ffda9f]">
                {countdown}
              </span>
            )}
          </div>
        </div>
        {props.showButton && buttonLabel && (
          props.button.actionType === "external" ? (
            <a
              href={props.button.target}
              target="_blank"
              rel="noopener noreferrer"
              className="flex shrink-0 items-center gap-3 rounded-xl bg-[#ffda9f] px-6 py-3 font-bold text-[#43200E] hover:bg-[#fff5e7]"
            >
              {buttonLabel}
              <ButtonArrow direction="next" />
            </a>
          ) : (
            <a
              href={props.button.target || "#products"}
              onClick={handleAction}
              className="flex shrink-0 items-center gap-3 rounded-xl bg-[#ffda9f] px-6 py-3 font-bold text-[#43200E] hover:bg-[#fff5e7]"
            >
              {buttonLabel}
              <ButtonArrow direction="next" />
            </a>
          )
        )}
      </div>
    </section>
  );
}
