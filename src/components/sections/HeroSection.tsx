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
      <g fill="none" stroke="#876433" strokeOpacity=".16" strokeWidth="1">
        {Array.from({ length: 9 }, (_, i) => (
          <path key={i} transform={`translate(0 ${i * 8})`}
            d="M0 185 Q136 113 276 157 T544 189 Q702 142 895 225" />
        ))}
      </g>
    </svg>
  );
}

const TRUST_ITEMS = [
  "محمصة بعناية",
  "بن أصيل",
  "حبهان فاخر",
  "صنع في مصر",
];

export default function HeroSection({ onScrollTo, onDiscover }: HeroSectionProps) {
  const { t } = useLanguage();
  return (
    <section
      id="hero"
      className="relative flex min-h-svh w-full flex-col justify-between overflow-hidden bg-[#FFF5E7] px-4 pt-24 pb-5 text-[#43200E] sm:px-8 md:pt-28"
    >
      <div className="hero-landscape" aria-hidden="true" />

      <div className="relative z-20 mx-auto my-auto grid w-full max-w-7xl grid-cols-1 items-center gap-2 md:grid-cols-12 md:gap-6">
        {/* Editorial Arabic Copy Column (Right side in RTL) */}
        <div className="flex flex-col items-center gap-3 text-center md:col-span-5 md:items-start md:gap-5 md:text-start">
          <img width="400" height="470" fetchPriority="low" src="/sokoon/Sokoon-Transparent.svg" alt={t("سُكون | SOKOON")} className="hero-intro h-20 w-auto md:h-28 lg:h-32" />
          <h1 className="hero-intro text-[clamp(2rem,8.8vw,3rem)] font-bold leading-[1.35] text-balance md:text-[clamp(2.5rem,5vw,4.5rem)] ltr:md:text-[clamp(2rem,4.8vw,4.25rem)]">
            {t("لكل فنجان")} <span className="whitespace-nowrap text-[#994519] md:block">{t("لحظة سُكون.")}</span>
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

        <div className="flex justify-center md:col-span-7">
          <div className="hero-tree" aria-hidden="true">
            <CoffeeHills />
            <picture>
              <source media="(width < 768px)" srcSet="/assets/coffee-tree-mobile.webp" />
              <source media="(resolution < 1.5dppx)" srcSet="/assets/coffee-tree-desktop.webp" />
              <img decoding="sync" width="1024" height="1024" src="/assets/coffee-tree.webp" fetchPriority="high" alt="" draggable={false} />
            </picture>
          </div>
        </div>
      </div>

      {/* Trust Strip */}
      <div className="relative z-20 mx-auto mt-2 w-full max-w-7xl border-t border-[#AC5725]/25 pt-4 max-sm:px-11 sm:pe-16">
        <div className="grid grid-cols-2 items-center gap-x-3 gap-y-2 text-xs sm:flex sm:flex-wrap sm:gap-x-6 font-semibold text-[#704E3A] sm:justify-between sm:text-sm">
          {TRUST_ITEMS.map((item) => (
            <span key={t(item)} className="inline-flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#AC5725]" aria-hidden="true" />
              <span>{t(item)}</span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
