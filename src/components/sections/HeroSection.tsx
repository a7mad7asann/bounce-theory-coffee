import { useLanguage } from "../../LanguageProvider";

interface HeroSectionProps {
  onScrollTo?: (selector: string) => void;
  onDiscover: () => void;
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

export default function HeroSection({ onScrollTo, onDiscover }: HeroSectionProps) {
  const { t } = useLanguage();
  return (
    <section
      id="hero"
      className="relative flex w-full grow flex-col justify-between overflow-hidden bg-[#FFF5E7] px-4 pt-20 pb-1 text-[#43200E] sm:px-8 md:pt-24"
    >
      <div className="hero-landscape" aria-hidden="true" />

      <div className="relative z-20 mx-auto my-auto grid w-full max-w-7xl grid-cols-1 items-center gap-2 lg:grid-cols-12 lg:gap-6">
        {/* Editorial Arabic Copy Column (Right side in RTL) */}
        <div className="hero-copy flex flex-col items-center gap-3 text-center lg:col-span-5 lg:items-start lg:gap-4 lg:text-start lg:ps-8">
          <img width="400" height="470" fetchPriority="low" src="/sokoon/Sokoon-Transparent.svg" alt={t("سُكون | SOKOON")} className="hero-intro h-[clamp(3rem,8svh,6rem)] w-auto lg:h-[clamp(4rem,12svh,8rem)]" />
          <h1 className="hero-intro text-[clamp(2rem,8.8vw,3rem)] font-bold leading-[1.35] text-balance lg:text-[min(6.6vw,11svh,6.25rem)] ltr:lg:text-[min(5.2vw,9svh,5rem)]">
            {t("لكل فنجان")} <span className="whitespace-nowrap text-[#994519] lg:block">{t("لحظة سُكون.")}</span>
          </h1>

          <div className="hero-intro [animation-delay:180ms]">
            <p className="max-w-lg text-base leading-relaxed text-pretty text-[#623C27] sm:text-lg lg:text-xl">
              {t("قهوة تركية بطابع أصيل، محمّصة بعناية علشان تلاقي المذاق اللي يشبهك.")}
            </p>
          </div>

          <div data-hero-actions className="grid w-full max-w-sm grid-cols-2 gap-3 pt-2 lg:gap-4">
            <a href="#products" onClick={e => {
              if (onScrollTo) {
                e.preventDefault();
                onScrollTo("#products");
              }
            }} className="gold-gradient-btn flex h-14 items-center justify-center rounded-xl px-2 text-base font-bold shadow-sm lg:h-16 lg:text-lg">
              {t("تسوّق الآن")}
            </a>
            <button type="button" aria-haspopup="dialog" aria-controls="coffee-finder" onClick={onDiscover}
              className="flex h-14 items-center justify-center rounded-xl border border-[#AC5725]/65 bg-[#FFF9F1]/75 px-2 text-base font-semibold text-[#43200E] hover:border-[#43200E] hover:bg-[#FFF9F1] lg:h-16 lg:text-lg"
            >
              {t("اكتشف قهوتك")}
            </button>
          </div>
        </div>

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
              <source media="(width < 768px)" srcSet="/assets/coffee-tree-mobile.webp" />
              <source media="(resolution < 1.5dppx)" srcSet="/assets/coffee-tree-desktop.webp" />
              <img decoding="sync" width="1024" height="1024" src="/assets/coffee-tree.webp" fetchPriority="high" alt="" draggable={false} />
            </picture>
          </div>
        </div>
      </div>
    </section>
  );
}
