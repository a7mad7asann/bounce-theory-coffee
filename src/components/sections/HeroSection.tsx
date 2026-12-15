import { BRAND_COPY, TEXTURE_ASSETS } from "../../data/rawnaqData";
import MagneticButton from "../ui/MagneticButton";
import RevealText from "../ui/RevealText";

interface HeroSectionProps {
  showStaticFallback: boolean;
}

export default function HeroSection({ showStaticFallback }: HeroSectionProps) {
  return (
    <section
      id="hero"
      className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-[#2B140B] px-4 pt-20 pb-14 text-[#FFF9F1] sm:px-8"
    >
      {/* Subtle morning window warmth & copper pattern texture */}
      <div
        className="copper-pattern-overlay pointer-events-none absolute inset-0 opacity-[0.07]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,rgba(184,115,51,0.22),rgba(43,20,11,0.92)_70%)]"
        aria-hidden="true"
      />

      {/* Fallback static hero pouch when WebGL is unavailable or reduced-motion is set */}
      {showStaticFallback && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-90">
          <img
            src={TEXTURE_ASSETS.standupFront}
            alt="عبوة قهوة رُونَق التركية الفاخرة"
            className="h-[52vh] max-h-[460px] w-auto object-contain drop-shadow-2xl"
          />
        </div>
      )}

      <div className="relative z-20 mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-8 text-center md:min-h-[78vh] md:justify-between">
        <div className="mt-2 flex flex-col items-center gap-4">
          <RevealText>
            <span className="inline-block rounded-sm border border-[#B87333]/50 bg-[#2B140B]/70 px-4 py-1 text-xs font-medium text-[#F2C66D] backdrop-blur-sm">
              {BRAND_COPY.roastBadge}
            </span>
          </RevealText>

          <RevealText delay={0.1}>
            <h1 className="font-display text-6xl font-bold leading-tight text-[#FFF9F1] sm:text-8xl">
              {BRAND_COPY.headline}
            </h1>
          </RevealText>

          <RevealText delay={0.2}>
            <p className="max-w-xl text-base font-medium text-[#D9A88A] sm:text-xl">
              {BRAND_COPY.subtitle}
            </p>
          </RevealText>
        </div>

        {/* Center space reserved for the 3D floating pouch */}
        <div className="h-56 w-full sm:h-72 md:h-80" aria-hidden="true" />

        <div className="flex flex-col items-center gap-4">
          <RevealText delay={0.28}>
            <p className="max-w-lg text-sm leading-relaxed text-[#F3EBDD]/85 sm:text-base">
              {BRAND_COPY.description}
            </p>
          </RevealText>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-1">
            <MagneticButton href="#products">{BRAND_COPY.ctaLabel}</MagneticButton>
            <MagneticButton href="#story-beans" variant="outline">
              اكتشف رحلة التحضير
            </MagneticButton>
          </div>
        </div>
      </div>
    </section>
  );
}
