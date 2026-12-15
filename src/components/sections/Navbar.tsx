import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import WhatsAppOrderButton from "../ui/WhatsAppOrderButton";

interface NavbarProps {
  onScrollTo?: (selector: string) => void;
}

const NAV_LINKS = [
  { href: "#hero", id: "hero", label: "البداية" },
  { href: "#story", id: "story", label: "رحلة البن" },
  { href: "#ritual", id: "ritual", label: "طريقة التحضير" },
  { href: "#products", id: "products", label: "المجموعة" },
  { href: "#footer-cta", id: "footer-cta", label: "تواصل معنا" },
];

export default function Navbar({ onScrollTo }: NavbarProps) {
  const [activeId, setActiveId] = useState("hero");
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const sections = NAV_LINKS.map((l) => document.getElementById(l.id)).filter(
      Boolean
    ) as HTMLElement[];

    if (!sections.length) return () => window.removeEventListener("scroll", onScroll);

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        });
      },
      { rootMargin: "-35% 0px -50% 0px", threshold: 0.05 }
    );

    sections.forEach((s) => observer.observe(s));
    return () => {
      window.removeEventListener("scroll", onScroll);
      observer.disconnect();
    };
  }, []);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    setMobileOpen(false);
    if (onScrollTo) {
      e.preventDefault();
      onScrollTo(href);
    }
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
        scrolled
          ? "border-b border-[#B87333]/30 bg-[#FFF9F1]/92 shadow-[0_8px_28px_rgba(43,20,11,0.08)] backdrop-blur-md"
          : "border-b border-[#B87333]/15 bg-[#F3EBDD]/75 backdrop-blur-sm"
      } text-[#2B140B]`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-8">
        {/* Brand Wordmark + Subtle Tagline */}
        <a
          href="#hero"
          onClick={(e) => handleLinkClick(e, "#hero")}
          className="flex items-center gap-3 rounded-sm py-1"
          aria-label="العودة إلى بداية صفحة رُونَق"
        >
          <img src="/assets/logo-word.png" alt="شعار رُونَق" className="h-8 w-auto" />
          <span className="hidden h-4 w-px bg-[#B87333]/35 lg:block" aria-hidden="true" />
          <span className="hidden text-xs font-semibold text-[#704E3A] lg:block">
            بن تركي فاخر
          </span>
        </a>

        {/* Centered Editorial Pill Rail */}
        <nav
          className="hidden items-center gap-1 rounded-full border border-[#B87333]/20 bg-[#FFF9F1]/75 px-2 py-1 text-sm font-semibold md:flex"
          aria-label="التنقل الرئيسي"
        >
          {NAV_LINKS.map((link) => {
            const isActive = activeId === link.id;
            return (
              <a
                key={link.id}
                href={link.href}
                onClick={(e) => handleLinkClick(e, link.href)}
                className={`relative rounded-full px-3.5 py-1.5 transition-colors ${
                  isActive ? "text-[#FFF9F1]" : "text-[#2B140B]/80 hover:text-[#B87333]"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="nav-active-pill"
                    transition={{ type: "spring", stiffness: 360, damping: 30 }}
                    className="absolute inset-0 z-0 rounded-full bg-[#2B140B]"
                  />
                )}
                <span className="relative z-10">{link.label}</span>
              </a>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2.5">
          <WhatsAppOrderButton className="!px-4 !py-2 !text-xs sm:!px-5 sm:!text-sm" />

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "إغلاق القائمة" : "فتح القائمة"}
            className="flex h-10 w-10 items-center justify-center rounded-sm border border-[#B87333]/40 bg-[#FFF9F1] text-[#2B140B] transition-colors hover:border-[#B87333] md:hidden"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
              {mobileOpen ? (
                <path strokeLinecap="round" d="M6 6l12 12M18 6L6 18" />
              ) : (
                <path strokeLinecap="round" d="M4 7h16M4 12h16M4 17h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            aria-label="القائمة الرئيسية للجوال"
            className="overflow-hidden border-t border-[#B87333]/25 bg-[#FFF9F1] px-4 shadow-lg md:hidden"
          >
            <div className="flex flex-col gap-1 py-3">
              {NAV_LINKS.map((link) => {
                const isActive = activeId === link.id;
                return (
                  <a
                    key={link.id}
                    href={link.href}
                    onClick={(e) => handleLinkClick(e, link.href)}
                    className={`flex items-center justify-between rounded-sm px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                      isActive
                        ? "bg-[#2B140B] text-[#F2C66D]"
                        : "text-[#2B140B] hover:bg-[#F3EBDD]"
                    }`}
                  >
                    <span>{link.label}</span>
                    {isActive && <span className="h-1.5 w-1.5 rounded-full bg-[#F2C66D]" />}
                  </a>
                );
              })}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
