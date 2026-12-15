import { getWhatsAppOrderUrl } from "../../data/products";
import RevealText from "../ui/RevealText";
import WhatsAppOrderButton from "../ui/WhatsAppOrderButton";

interface FooterProps {
  onScrollTo?: (selector: string) => void;
}

export default function Footer({ onScrollTo }: FooterProps) {
  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, target: string) => {
    if (onScrollTo) {
      e.preventDefault();
      onScrollTo(target);
    }
  };

  const waUrl = getWhatsAppOrderUrl();

  return (
    <footer
      id="footer-cta"
      className="relative z-20 overflow-hidden bg-[#2B140B] text-[#FFF9F1]"
    >
      {/* Atmospheric Dark Roast Texture */}
      <img
        src="/assets/story-bg.webp"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-25"
      />

      {/* Copper Pattern Divider Strip */}
      <div className="copper-pattern-overlay relative z-10 h-3.5 w-full opacity-60" aria-hidden="true" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 py-16 sm:px-8 sm:py-24">
        {/* Framed Closing CTA Card */}
        <div className="relative mx-auto max-w-4xl rounded-sm border border-[#B87333]/40 bg-[#2B140B]/75 px-6 py-12 text-center backdrop-blur-md sm:px-12 sm:py-16">
          {/* Subtle Copper Corner Accents */}
          <span className="pointer-events-none absolute top-2 right-2 h-4 w-4 border-t border-r border-[#F2C66D]/60" aria-hidden="true" />
          <span className="pointer-events-none absolute top-2 left-2 h-4 w-4 border-t border-l border-[#F2C66D]/60" aria-hidden="true" />
          <span className="pointer-events-none absolute right-2 bottom-2 h-4 w-4 border-r border-b border-[#F2C66D]/60" aria-hidden="true" />
          <span className="pointer-events-none absolute bottom-2 left-2 h-4 w-4 border-b border-l border-[#F2C66D]/60" aria-hidden="true" />

          <RevealText>
            <span className="inline-block rounded-sm border border-[#B87333]/50 bg-[#3B1D0E]/70 px-4 py-1 text-xs font-semibold text-[#F2C66D]">
              فاتح سادة • بن أصيل
            </span>
          </RevealText>

          <RevealText mask delay={0.08}>
            <h2 className="font-display mt-5 text-4xl font-bold leading-snug text-[#FFF9F1] sm:text-6xl">
              اجعل فنجانك الصباحي من رُونَق
            </h2>
          </RevealText>

          <RevealText delay={0.14}>
            <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-[#F3EBDD]/85">
              توليفة مميزة من أجود حبوب البُن المُحمَّصة بعناية لتمنحك فنجاناً غنياً برائحة تأسر
              القلوب.
            </p>
          </RevealText>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <WhatsAppOrderButton label="اطلب عبر واتساب" />
            <a
              href="#products"
              onClick={(e) => handleLink(e, "#products")}
              className="rounded-sm border border-[#B87333]/65 px-6 py-3 text-sm font-semibold text-[#FFF9F1] transition-colors hover:border-[#F2C66D] hover:bg-[#B87333]/15"
            >
              استعرض المنتجات
            </a>
          </div>
        </div>

        {/* 4-Column Structured Footer Grid */}
        <div className="mt-16 grid grid-cols-1 gap-10 border-t border-[#B87333]/30 pt-12 text-right sm:grid-cols-2 lg:grid-cols-4">
          {/* Column 1: Brand */}
          <div className="flex flex-col items-start gap-3">
            <img
              src="/assets/logo-word.png"
              alt="رُونَق"
              className="h-9 w-auto brightness-0 invert sepia-[0.25] saturate-150"
            />
            <p className="text-sm leading-relaxed text-[#D9A88A]">
              قهوة تركية فاخرة من قلب مصر — محمصة بعناية، بن أصيل، وحبهان فاخر.
            </p>
            <span className="mt-1 inline-flex items-center gap-2 rounded-sm border border-[#B87333]/40 px-3 py-1 text-xs text-[#F2C66D]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#F2C66D]" aria-hidden="true" />
              صنع في مصر
            </span>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h3 className="text-sm font-bold text-[#F2C66D]">روابط سريعة</h3>
            <ul className="mt-4 flex flex-col gap-2.5 text-sm text-[#F3EBDD]/85">
              <li>
                <a href="#hero" onClick={(e) => handleLink(e, "#hero")} className="transition-colors hover:text-[#F2C66D]">
                  البداية
                </a>
              </li>
              <li>
                <a href="#story" onClick={(e) => handleLink(e, "#story")} className="transition-colors hover:text-[#F2C66D]">
                  رحلة البن
                </a>
              </li>
              <li>
                <a href="#ritual" onClick={(e) => handleLink(e, "#ritual")} className="transition-colors hover:text-[#F2C66D]">
                  طريقة التحضير
                </a>
              </li>
              <li>
                <a href="#products" onClick={(e) => handleLink(e, "#products")} className="transition-colors hover:text-[#F2C66D]">
                  المجموعة الكاملة
                </a>
              </li>
            </ul>
          </div>

          {/* Column 3: Product Lines */}
          <div>
            <h3 className="text-sm font-bold text-[#F2C66D]">إصدارات رُونَق</h3>
            <ul className="mt-4 flex flex-col gap-2.5 text-sm text-[#F3EBDD]/85">
              <li>قهوة تركية فاخرة (أكياس بسوستة)</li>
              <li>قهوة تركي (أكياس ملحومة)</li>
              <li className="font-num text-xs text-[#D9A88A]">
                10g • 50g • 100g • 125g • 250g
              </li>
            </ul>
          </div>

          {/* Column 4: Social & Direct Contact */}
          <div>
            <h3 className="text-sm font-bold text-[#F2C66D]">تواصل معنا</h3>
            <p className="mt-4 text-sm text-[#F3EBDD]/80">
              تابع أخبار التحميص والعبوات الجديدة أو اطلب مباشرة.
            </p>
            <div className="mt-4 flex items-center gap-3">
              {waUrl && (
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="واتساب رُونَق"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-[#B87333]/50 bg-[#3B1D0E]/60 text-[#F3EBDD] transition-colors hover:border-[#F2C66D] hover:text-[#F2C66D]"
                >
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path d="M21 11.5a8.5 8.5 0 0 1-12.5 7.5L3 21l2-5.3A8.5 8.5 0 1 1 21 11.5Z" />
                  </svg>
                </a>
              )}
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="إنستغرام رُونَق"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#B87333]/50 bg-[#3B1D0E]/60 text-[#F3EBDD] transition-colors hover:border-[#F2C66D] hover:text-[#F2C66D]"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <rect x="3" y="3" width="18" height="18" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" />
                </svg>
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="فيسبوك رُونَق"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#B87333]/50 bg-[#3B1D0E]/60 text-[#F3EBDD] transition-colors hover:border-[#F2C66D] hover:text-[#F2C66D]"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M15 3h-3a4 4 0 0 0-4 4v3H5v4h3v7h4v-7h3l1-4h-4V7a1 1 0 0 1 1-1h3V3Z" />
                </svg>
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-[#B87333]/20 pt-6 text-xs text-[#D9A88A]/85 sm:flex-row">
          <p>© {new Date().getFullYear()} رُونَق للقهوة التركية الفاخرة. جميع الحقوق محفوظة.</p>
          <p>صنع في مصر</p>
        </div>
      </div>
    </footer>
  );
}
