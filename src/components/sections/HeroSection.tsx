import MagneticButton from "../ui/MagneticButton";
import RevealText from "../ui/RevealText";

interface HeroSectionProps {
  showStaticFallback: boolean;
}

export default function HeroSection({ showStaticFallback }: HeroSectionProps) {
  return (
    <section
      id="hero"
      className="relative flex min-h-screen w-full items-start overflow-hidden bg-[#F3EBDD] px-4 pt-24 pb-12 text-[#2B140B] sm:px-8 md:items-center md:pt-20"
    >
      {/* Cream marble background with subtle warm morning window light */}
      <img
        src="/assets/hero-bg.webp"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_35%_30%,rgba(255,249,241,0.88),rgba(243,235,221,0.78)_60%,rgba(217,168,138,0.22)_100%)]"
        aria-hidden="true"
      />

      <div className="relative z-20 mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-8 md:grid-cols-12">
        {/* Editorial Arabic Copy Column (Right side in RTL) */}
        <div className="flex flex-col items-start gap-5 text-right md:col-span-5">
          <RevealText immediate>
            <span className="inline-block rounded-sm border border-[#B87333]/50 bg-[#FFF9F1]/90 px-4 py-1 text-xs font-bold text-[#2B140B]">
              فاتح سادة • بن أصيل
            </span>
          </RevealText>

          <RevealText immediate delay={0.08}>
            <h1 className="font-display text-6xl font-bold leading-none text-[#2B140B] sm:text-8xl">
              رُونَق
            </h1>
          </RevealText>

          <RevealText immediate delay={0.16}>
            <p className="text-lg font-semibold text-[#704E3A] sm:text-2xl">
              قهوة تركية فاخرة — فاتح سادة • بن أصيل
            </p>
          </RevealText>

          <RevealText immediate delay={0.22}>
            <p className="max-w-md text-sm leading-relaxed text-[#2B140B]/85 sm:text-base">
              توليفة مميزة من أجود حبوب البُن المُحمَّصة بعناية لتمنحك فنجاناً غنياً برائحة تأسر
              القلوب.
            </p>
          </RevealText>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <MagneticButton href="#products">اطلب الآن</MagneticButton>
            <a
              href="#story-beans"
              className="rounded-sm border border-[#B87333]/60 px-6 py-3 text-sm font-semibold text-[#2B140B] transition-colors hover:border-[#2B140B] hover:bg-[#FFF9F1]"
            >
              اكتشف القصة
            </a>
          </div>
        </div>

        {/* Center/Left Space for 3D Floating Pouch (or Static Fallback) */}
        <div className="flex min-h-[300px] items-center justify-center sm:min-h-[420px] md:col-span-7">
          {showStaticFallback && (
            <img
              src="/assets/pouch-front-250.webp"
              alt="عبوة قهوة رُونَق التركية الفاخرة 250 جرام"
              className="h-[340px] w-auto object-contain drop-shadow-2xl transition-transform duration-700 hover:-translate-y-2 sm:h-[440px]"
            />
          )}
        </div>
      </div>
    </section>
  );
}
