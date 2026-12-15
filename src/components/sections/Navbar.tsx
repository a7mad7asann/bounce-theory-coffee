import { BRAND_COPY, buildWhatsAppOrderUrl, TEXTURE_ASSETS } from "../../data/rawnaqData";
import MagneticButton from "../ui/MagneticButton";
import SoundToggle from "../ui/SoundToggle";

export default function Navbar() {
  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-[#B87333]/20 bg-[#2B140B]/75 text-[#FFF9F1] backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-8">
        <a
          href="#hero"
          className="flex items-center gap-3 rounded-sm py-1 focus-visible:outline-[#F2C66D]"
          aria-label="العودة إلى بداية صفحة رُونَق"
        >
          <img
            src={TEXTURE_ASSETS.logoWord}
            alt="شعار رُونَق"
            className="h-8 w-auto brightness-0 invert sepia-[0.25] saturate-150"
          />
        </a>

        <nav className="hidden items-center gap-8 text-sm font-medium md:flex" aria-label="التنقل الرئيسي">
          <a href="#story-beans" className="text-[#F3EBDD]/85 transition-colors hover:text-[#F2C66D]">
            رحلة البن
          </a>
          <a href="#products" className="text-[#F3EBDD]/85 transition-colors hover:text-[#F2C66D]">
            المجموعة
          </a>
          <a href="#footer-cta" className="text-[#F3EBDD]/85 transition-colors hover:text-[#F2C66D]">
            تواصل معنا
          </a>
        </nav>

        <div className="flex items-center gap-3">
          <div className="hidden sm:block">
            <SoundToggle />
          </div>
          <MagneticButton
            href={buildWhatsAppOrderUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="!px-4 !py-2 !text-xs sm:!px-5 sm:!text-sm"
          >
            {BRAND_COPY.ctaLabel}
          </MagneticButton>
        </div>
      </div>
    </header>
  );
}
