import { getWhatsAppOrderUrl } from "../../data/products";
import MagneticButton from "../ui/MagneticButton";
import RevealText from "../ui/RevealText";

export default function Footer() {
  return (
    <footer
      id="footer-cta"
      className="relative z-20 overflow-hidden bg-[#2B140B] text-[#FFF9F1]"
    >
      {/* Pattern Divider Strip */}
      <div
        className="copper-pattern-overlay h-5 w-full opacity-45"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-8 sm:py-24">
        <div className="flex flex-col items-center text-center">
          <RevealText>
            <span className="inline-block rounded-sm border border-[#B87333]/50 px-4 py-1 text-xs text-[#F2C66D]">
              فاتح سادة • بن أصيل
            </span>
          </RevealText>

          <RevealText delay={0.08}>
            <h2 className="font-display mt-5 text-4xl font-bold leading-snug text-[#FFF9F1] sm:text-6xl">
              اجعل فنجانك الصباحي من رُونَق
            </h2>
          </RevealText>

          <RevealText delay={0.14}>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#F3EBDD]/80 sm:text-base">
              توليفة مميزة من أجود حبوب البُن المُحمَّصة بعناية لتمنحك فنجاناً غنياً برائحة تأسر
              القلوب.
            </p>
          </RevealText>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <MagneticButton
              href={getWhatsAppOrderUrl()}
              target="_blank"
              rel="noopener noreferrer"
            >
              اطلب عبر واتساب
            </MagneticButton>
            <a
              href="#products"
              className="rounded-sm border border-[#B87333]/65 px-6 py-3 text-sm font-semibold text-[#FFF9F1] transition-colors hover:border-[#F2C66D] hover:bg-[#B87333]/15"
            >
              استعرض المنتجات
            </a>
          </div>
        </div>

        <div className="mt-16 flex flex-col items-center justify-between gap-6 border-t border-[#B87333]/30 pt-8 sm:flex-row">
          <div className="flex items-center gap-4">
            <img
              src="/assets/logo-word.png"
              alt="رُونَق"
              className="h-8 w-auto brightness-0 invert sepia-[0.25] saturate-150"
            />
            <span className="text-xs text-[#D9A88A]">قهوة تركية فاخرة • مصر</span>
          </div>

          <div className="flex items-center gap-5 text-xs text-[#F3EBDD]/85">
            <a
              href={getWhatsAppOrderUrl()}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="واتساب رُونَق"
              className="transition-colors hover:text-[#F2C66D]"
            >
              واتساب
            </a>
            <a
              href="#hero"
              aria-label="إنستغرام رُونَق"
              className="transition-colors hover:text-[#F2C66D]"
            >
              إنستغرام
            </a>
            <a
              href="#hero"
              aria-label="فيسبوك رُونَق"
              className="transition-colors hover:text-[#F2C66D]"
            >
              فيسبوك
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
