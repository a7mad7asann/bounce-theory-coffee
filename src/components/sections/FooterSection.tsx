import { BRAND_COPY, buildWhatsAppOrderUrl, TEXTURE_ASSETS } from "../../data/rawnaqData";
import MagneticButton from "../ui/MagneticButton";
import RevealText from "../ui/RevealText";

export default function FooterSection() {
  return (
    <footer
      id="footer-cta"
      className="relative z-20 overflow-hidden bg-[#2B140B] text-[#FFF9F1]"
    >
      {/* Fine Copper Arabic Geometric Pattern Background */}
      <div
        className="copper-pattern-overlay pointer-events-none absolute inset-0 opacity-[0.09]"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 py-20 sm:px-8 sm:py-28">
        <div className="flex flex-col items-center text-center">
          <RevealText>
            <span className="inline-block rounded-sm border border-[#B87333]/50 px-4 py-1 text-xs text-[#F2C66D]">
              {BRAND_COPY.roastBadge}
            </span>
          </RevealText>

          <RevealText delay={0.08}>
            <h2 className="font-display mt-5 text-4xl font-bold leading-snug text-[#FFF9F1] sm:text-6xl">
              اطلب قهوة رُونَق الفاخرة الآن
            </h2>
          </RevealText>

          <RevealText delay={0.14}>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#F3EBDD]/80 sm:text-base">
              {BRAND_COPY.description}
            </p>
          </RevealText>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <MagneticButton
              href={buildWhatsAppOrderUrl()}
              target="_blank"
              rel="noopener noreferrer"
            >
              تواصل واطلب عبر واتساب
            </MagneticButton>
            <MagneticButton href="#products" variant="outline">
              استعرض الأوزان
            </MagneticButton>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-16 flex flex-col items-center justify-between gap-6 border-t border-[#B87333]/30 pt-8 sm:flex-row">
          <div className="flex items-center gap-4">
            <img
              src={TEXTURE_ASSETS.logoWord}
              alt="رُونَق"
              className="h-8 w-auto brightness-0 invert sepia-[0.25] saturate-150"
            />
            <span className="text-xs text-[#D9A88A]">
              قهوة تركية فاخرة • بن أصيل
            </span>
          </div>

          <div className="flex items-center gap-5 text-xs text-[#F3EBDD]/80">
            <a
              href={buildWhatsAppOrderUrl()}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="واتساب رُونَق"
              className="transition-colors hover:text-[#F2C66D]"
            >
              واتساب
            </a>
            <a
              href="#hero"
              aria-label="العودة للأعلى"
              className="transition-colors hover:text-[#F2C66D]"
            >
              إنستغرام
            </a>
            <a
              href="#products"
              aria-label="تصفح المنتجات"
              className="transition-colors hover:text-[#F2C66D]"
            >
              المجموعة
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
