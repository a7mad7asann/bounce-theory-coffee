import RevealText from "../ui/RevealText";
import WhatsAppOrderButton from "../ui/WhatsAppOrderButton";

interface HeroSectionProps {
  showStaticFallback: boolean;
  onScrollTo?: (selector: string) => void;
}

const TRUST_ITEMS = [
  "محمصة بعناية",
  "بن أصيل",
  "حبهان فاخر",
  "صنع في مصر",
];

export default function HeroSection({ showStaticFallback, onScrollTo }: HeroSectionProps) {
  return (
    <section
      id="hero"
      className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden bg-[#F3EBDD] px-4 pt-24 pb-8 text-[#2B140B] sm:px-8 md:pt-28"
    >
      {/* Clean Cream Marble Morning Window Gradient (no distracting ghosted objects behind text) */}
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_24%_28%,rgba(255,250,242,0.95),rgba(243,235,221,0.9)_55%,rgba(217,168,138,0.22)_100%)]"
        aria-hidden="true"
      />

      <div className="relative z-20 mx-auto my-auto grid w-full max-w-7xl grid-cols-1 items-center gap-6 md:grid-cols-12">
        {/* Editorial Arabic Copy Column (Right side in RTL) */}
        <div className="flex flex-col items-start gap-4 text-right md:col-span-5">
          <RevealText immediate delay={0.1}>
            <span className="inline-block rounded-sm border border-[#B87333]/50 bg-[#FFF9F1] px-4 py-1 text-xs font-bold text-[#2B140B]">
              فاتح سادة • بن أصيل
            </span>
          </RevealText>

          <RevealText immediate mask delay={0.22}>
            <h1 className="font-display text-6xl font-bold leading-none text-[#2B140B] sm:text-8xl">
              رُونَق
            </h1>
          </RevealText>

          <RevealText immediate delay={0.34}>
            <p className="text-lg font-semibold text-[#704E3A] sm:text-2xl">
              قهوة تركية فاخرة — فاتح سادة • بن أصيل
            </p>
          </RevealText>

          <RevealText immediate delay={0.46}>
            <p className="max-w-md text-base leading-relaxed text-[#2B140B]/90">
              توليفة مميزة من أجود حبوب البُن المُحمَّصة بعناية لتمنحك فنجاناً غنياً برائحة تأسر
              القلوب.
            </p>
          </RevealText>

          <RevealText immediate delay={0.58}>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <WhatsAppOrderButton label="اطلب الآن" />
              <a
                href="#story"
                onClick={(e) => {
                  if (onScrollTo) {
                    e.preventDefault();
                    onScrollTo("#story");
                  }
                }}
                className="rounded-sm border border-[#B87333]/65 bg-[#FFF9F1]/75 px-6 py-3 text-sm font-semibold text-[#2B140B] transition-colors hover:border-[#2B140B] hover:bg-[#FFF9F1]"
              >
                اكتشف القصة
              </a>
            </div>
          </RevealText>
        </div>

        {/* Dedicated Space for 3D Floating Pouch & Coffee Tree Origin (Non-overlapping RTL stage) */}
        <div className="grid min-h-[290px] grid-cols-2 items-center gap-3 sm:min-h-[420px] md:col-span-7 md:grid-cols-7">
          {/* Center-left zone: 3D Floating Pouch (or Static Fallback) */}
          <div className="flex min-h-[240px] items-center justify-center md:col-span-4 md:min-h-[380px]">
            {showStaticFallback && (
              <img
                src="/assets/pouch-front-250.webp"
                alt="عبوة قهوة رُونَق التركية الفاخرة 250 جرام"
                className="h-[230px] w-auto object-contain drop-shadow-2xl transition-transform duration-700 hover:-translate-y-2 sm:h-[340px] md:h-[400px]"
              />
            )}
          </div>

          {/* Far-left zone: Coffee Tree Origin (#anchor-origin for desktop canvas + mobile/fallback tree) */}
          <div
            id="anchor-origin"
            className="relative flex min-h-[240px] items-center justify-center md:col-span-3 md:min-h-[380px]"
          >
            <img
              src="/assets/coffee-tree.png"
              alt="شجرة البُنّ الطبيعية"
              className={`coffee-tree-sway h-[210px] w-auto object-contain drop-shadow-[0_14px_24px_rgba(43,20,11,0.16)] sm:h-[265px] ${
                showStaticFallback ? "block" : "md:hidden"
              }`}
              draggable={false}
            />
          </div>
        </div>
      </div>

      {/* Trust Strip */}
      <div className="relative z-20 mx-auto mt-6 w-full max-w-7xl border-t border-[#B87333]/25 pt-5">
        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-semibold text-[#704E3A] sm:justify-between sm:text-sm">
          {TRUST_ITEMS.map((item) => (
            <span key={item} className="inline-flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#B87333]" aria-hidden="true" />
              <span>{item}</span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
