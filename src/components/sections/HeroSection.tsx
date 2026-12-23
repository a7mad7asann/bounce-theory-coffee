import { useLanguage } from "../../LanguageProvider";
import type { HeroSectionProps as HeroConfig } from "../../types/storefront";

interface HeroSectionProps {
  onScrollTo?: (selector: string) => void;
  onDiscover: () => void;
  config?: HeroConfig;
  quizEnabled?: boolean;
}

function CoffeeHills() {
  return (
    <svg className="coffee-hills" viewBox="0 0 1400 300" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="hills-fade" x2="0" y2="1">
          <stop stopColor="#85774a" stopOpacity=".26" />
          <stop offset="1" stopColor="#b69b63" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path fill="url(#hills-fade)" opacity=".65"
        d="M0 96 Q110 23 183 50 T345 95 C450 135 519 14 635 55 S750 130 835 107 S978 88 1050 145 L1050 300 H0Z" />
      <path fill="url(#hills-fade)"
        d="M0 76 C110 86 202 198 380 151 S645 71 790 133 S960 190 1060 193 V300 H0Z" />
      <path fill="url(#hills-fade)"
        d="M0 180 Q136 108 276 152 T544 184 Q702 137 895 220 L950 300 H0Z" />
      <g fill="none" stroke="#876433" strokeOpacity=".24" strokeWidth="1.2">
        {Array.from({ length: 15 }, (_, i) => (
          <path key={i} d={`M0 ${169 + i * 8} Q136 ${100 + i * 10} 276 ${154 + i * 7} T544 ${184 + i * 3} Q740 ${122 + i * 6} 1050 ${212 + i * 6}`} />
        ))}
      </g>
    </svg>
  );
}

export default function HeroSection({ onScrollTo, onDiscover, config, quizEnabled = true }: HeroSectionProps) {
  const { t, isEnglish } = useLanguage();
  const loc = (val: { ar: string; en: string } | undefined, fallback: string) =>
    val ? (isEnglish ? val.en || val.ar : val.ar) : t(fallback);

  const showLogo = config ? config.showLogo : true;
  const logoUrl = config?.logoUrl || "/sokoon/Sokoon-Transparent.svg";
  const logoAlt = loc(config?.logoAlt, "سُكون | SOKOON");
  const showHeading = config ? config.showHeading : true;
  const line1 = loc(config?.headingLine1, "لكل فنجان");
  const line2 = loc(config?.headingLine2, "لحظة سُكون.");
  const showDescription = config ? config.showDescription : true;
  const description = loc(config?.description, "قهوة تركية بطابع أصيل، محمّصة بعناية علشان تلاقي المذاق اللي يشبهك.");
  const showPrimary = config ? config.showPrimaryButton && config.primaryButton.enabled : true;
  const primaryLabel = loc(config?.primaryButton?.label, "تسوّق الآن");
  const primaryType = config?.primaryButton?.actionType ?? "section";
  const primaryTarget = config?.primaryButton?.target || "#products";
  const showSecondary = config
    ? config.showSecondaryButton && config.secondaryButton.enabled && (config.secondaryButton.actionType !== "quiz" || quizEnabled)
    : quizEnabled;
  const secondaryLabel = loc(config?.secondaryButton?.label, "اكتشف قهوتك");
  const secondaryType = config?.secondaryButton?.actionType ?? "quiz";
  const secondaryTarget = config?.secondaryButton?.target || "#coffee-finder";
  const showBackground = config ? config.showBackgroundImage : true;
  const desktopImg = config?.desktopImage || "/assets/coffee-tree.webp";
  const mobileImg = config?.mobileImage || "/assets/coffee-tree-mobile.webp";
  const showBadge = Boolean(config?.showBadge && loc(config?.badgeText, ""));
  const badgeText = loc(config?.badgeText, "");

  const handleAction = (
    e: React.MouseEvent<HTMLAnchorElement | HTMLButtonElement>,
    type: string,
    target: string
  ) => {
    if (type === "quiz") {
      e.preventDefault();
      onDiscover();
      return;
    }
    if (type === "section" && target.startsWith("#") && onScrollTo) {
      e.preventDefault();
      onScrollTo(target);
    }
  };

  return (
    <section
      id="hero"
      className="relative flex w-full grow flex-col justify-between overflow-hidden bg-[#FFF5E7] px-4 pt-20 pb-1 text-[#43200E] sm:px-8 md:pt-24"
    >
      <div className="hero-landscape" aria-hidden="true" />

      <div className="relative z-20 mx-auto my-auto grid w-full max-w-7xl grid-cols-1 items-center gap-2 lg:grid-cols-12 lg:gap-6">
        {/* Editorial Arabic Copy Column (Right side in RTL) */}
        <div className={`hero-copy flex flex-col items-center gap-3 text-center ${showBackground ? "lg:col-span-5 lg:items-start lg:text-start lg:ps-8" : "lg:col-span-12 lg:items-center lg:text-center"} lg:gap-4`}>
          {showLogo && (
            <img width="400" height="470" fetchPriority="low" src={logoUrl} alt={logoAlt} className="hero-intro h-[clamp(3rem,8svh,6rem)] w-auto lg:h-[clamp(4rem,12svh,8rem)]" />
          )}
          {showBadge && (
            <span className="hero-intro inline-flex items-center rounded-full border border-[#AC5725]/35 bg-[#FFF9F1]/90 px-4 py-1 text-xs font-bold text-[#994519] sm:text-sm">
              {badgeText}
            </span>
          )}
          {showHeading && (
            <h1 className="hero-intro text-[clamp(2rem,8.8vw,3rem)] font-bold leading-[1.35] text-balance lg:text-[min(6.6vw,11svh,6.25rem)] ltr:lg:text-[min(5.2vw,9svh,5rem)]">
              {line1} {line2 && <span className="whitespace-nowrap text-[#994519] lg:block">{line2}</span>}
            </h1>
          )}

          {showDescription && (
            <div className="hero-intro [animation-delay:180ms]">
              <p className="max-w-lg text-base leading-relaxed text-pretty text-[#623C27] sm:text-lg lg:text-xl">
                {description}
              </p>
            </div>
          )}

          {(showPrimary || showSecondary) && (
            <div data-hero-actions className={`grid w-full max-w-sm ${showPrimary && showSecondary ? "grid-cols-2" : "grid-cols-1"} gap-3 pt-2 lg:gap-4`}>
              {showPrimary && (
                primaryType === "external" ? (
                  <a href={primaryTarget} target="_blank" rel="noopener noreferrer"
                    className="gold-gradient-btn flex h-14 items-center justify-center rounded-xl px-2 text-base font-bold shadow-sm lg:h-16 lg:text-lg">
                    {primaryLabel}
                  </a>
                ) : (
                  <a href={primaryTarget} onClick={e => handleAction(e, primaryType, primaryTarget)}
                    className="gold-gradient-btn flex h-14 items-center justify-center rounded-xl px-2 text-base font-bold shadow-sm lg:h-16 lg:text-lg">
                    {primaryLabel}
                  </a>
                )
              )}
              {showSecondary && (
                secondaryType === "external" ? (
                  <a href={secondaryTarget} target="_blank" rel="noopener noreferrer"
                    className="flex h-14 items-center justify-center rounded-xl border border-[#AC5725]/65 bg-[#FFF9F1]/75 px-2 text-base font-semibold text-[#43200E] hover:border-[#43200E] hover:bg-[#FFF9F1] lg:h-16 lg:text-lg">
                    {secondaryLabel}
                  </a>
                ) : (
                  <button type="button" aria-haspopup={secondaryType === "quiz" ? "dialog" : undefined} aria-controls={secondaryType === "quiz" ? "coffee-finder" : undefined}
                    onClick={e => handleAction(e, secondaryType, secondaryTarget)}
                    className="flex h-14 items-center justify-center rounded-xl border border-[#AC5725]/65 bg-[#FFF9F1]/75 px-2 text-base font-semibold text-[#43200E] hover:border-[#43200E] hover:bg-[#FFF9F1] lg:h-16 lg:text-lg"
                  >
                    {secondaryLabel}
                  </button>
                )
              )}
            </div>
          )}
        </div>

        {showBackground && (
          <div className="flex justify-center lg:col-span-7">
            <div className="hero-tree" aria-hidden="true">
              <div className="hero-sun" />
              <CoffeeHills />
              <svg className="hero-birds" viewBox="0 0 120 70" fill="#814524">
                <path id="hero-bird" d="M0 2Q13 1 21 10Q29 -1 47 0Q31 3 21 15Q12 6 0 2Z" />
                <use href="#hero-bird" transform="translate(58 25) scale(.74)" />
                <use href="#hero-bird" transform="translate(19 45) scale(.5)" />
              </svg>
              <picture>
                <source media="(width < 768px)" srcSet={mobileImg} />
                {desktopImg === "/assets/coffee-tree.webp" && (
                  <source media="(resolution < 1.5dppx)" srcSet="/assets/coffee-tree-desktop.webp" />
                )}
                <img decoding="sync" width="1024" height="1024" src={desktopImg} fetchPriority="high" alt="" draggable={false} />
              </picture>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
