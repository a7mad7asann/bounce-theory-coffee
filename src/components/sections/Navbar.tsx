import { getWhatsAppOrderUrl } from "../../data/products";
import MagneticButton from "../ui/MagneticButton";

export default function Navbar() {
  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-[#B87333]/20 bg-[#F3EBDD]/85 text-[#2B140B] backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-8">
        <a
          href="#hero"
          className="flex items-center gap-3 rounded-sm py-1"
          aria-label="العودة إلى بداية صفحة رُونَق"
        >
          <img src="/assets/logo-word.png" alt="شعار رُونَق" className="h-8 w-auto" />
        </a>

        <nav className="hidden items-center gap-8 text-sm font-semibold md:flex" aria-label="التنقل الرئيسي">
          <a href="#story-beans" className="text-[#2B140B]/85 transition-colors hover:text-[#B87333]">
            رحلة البن
          </a>
          <a href="#products" className="text-[#2B140B]/85 transition-colors hover:text-[#B87333]">
            المجموعة
          </a>
          <a href="#footer-cta" className="text-[#2B140B]/85 transition-colors hover:text-[#B87333]">
            تواصل معنا
          </a>
        </nav>

        <MagneticButton
          href={getWhatsAppOrderUrl()}
          target="_blank"
          rel="noopener noreferrer"
          className="!px-4 !py-2 !text-xs sm:!px-5 sm:!text-sm"
        >
          اطلب الآن
        </MagneticButton>
      </div>
    </header>
  );
}
