import { useLanguage } from "../../LanguageProvider";
import { useEffect, useRef, useState } from "react";
import WhatsAppOrderButton from "../ui/WhatsAppOrderButton";

interface NavbarProps {
  onScrollTo?: (selector: string) => void;
}

const NAV_LINKS = [
  { href: "#hero", id: "hero", label: "البداية", icon: "M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z" },
  { href: "#story", id: "story", label: "رحلة البن", icon: "M19 4C11-2 0 12 5 19s20-8 14-15ZM18 4C10 7 15 15 6 19" },
  { href: "#ritual", id: "ritual", label: "طريقة التحضير", icon: "M3 8h14v6a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6ZM17 9h2a3 3 0 0 1 0 6h-2M7 5V2m5 3V2" },
  { href: "#products", id: "products", label: "المجموعة", icon: "M4 7h16l1 14H3ZM8 9V6a4 4 0 0 1 8 0v3" },
  { href: "#footer-cta", id: "footer-cta", label: "تواصل معنا", icon: "M21 11.5a9 9 0 0 1-13 8L3 21l1.5-5A9 9 0 1 1 21 11.5ZM8 12h.1m3.9 0h.1m3.9 0h.1" },
];

export default function Navbar({ onScrollTo }: NavbarProps) {
  const { t, isEnglish, setLanguage } = useLanguage();
  const [activeId, setActiveId] = useState("hero");
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const drawer = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 64rem)");
    const closeOnDesktop = () => {
      if (desktop.matches) drawer.current?.close();
    };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);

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
      { rootMargin: "-35% 0px -50% 0px", threshold: 0 }
    );

    sections.forEach((s) => observer.observe(s));
    return () => {
      window.removeEventListener("scroll", onScroll);
      observer.disconnect();
    };
  }, []);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    drawer.current?.close();
    if (onScrollTo) {
      e.preventDefault();
      onScrollTo(href);
    }
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
        scrolled
          ? "border-b border-[#AC5725]/30 bg-[#FFF9F1]/92 shadow-[0_8px_28px_rgba(67,32,14,0.08)] backdrop-blur-md"
          : "border-b border-[#AC5725]/15 bg-[#FFF5E7]/75 backdrop-blur-sm"
      } text-[#43200E]`}
    >
      <div className="mx-auto flex h-[76px] max-w-[1400px] gap-2 lg:h-[92px] items-center justify-between px-4 sm:px-8">
        {/* Brand Wordmark + Subtle Tagline */}
        <a
          href="#hero"
          onClick={(e) => handleLinkClick(e, "#hero")}
          className="flex items-center gap-3 rounded-sm py-1"
          aria-label={t("العودة إلى بداية صفحة سُكون")}
        >
          <img src="/sokoon/Sokoon-Header.svg" alt={t("شعار سُكون")} className="h-9 w-auto min-[370px]:h-11 sm:h-14 xl:h-16" />
          <span className="hidden h-6 w-px bg-[#AC5725]/35 min-[1400px]:block" aria-hidden="true" />
          <span className="hidden text-base font-semibold text-[#704E3A] min-[1400px]:block">
            {t("بن تركي فاخر")}
          </span>
        </a>

        {/* Centered Editorial Pill Rail */}
        <nav
          className="hidden items-center gap-1 rounded-xl border border-[#AC5725]/20 bg-[#FFF9F1]/75 px-2 py-1.5 text-base font-semibold whitespace-nowrap lg:flex xl:text-lg"
          aria-label={t("التنقل الرئيسي")}
        >
          {NAV_LINKS.map((link) => {
            const isActive = activeId === link.id;
            return (
              <a
                key={link.id}
                href={link.href}
                onClick={(e) => handleLinkClick(e, link.href)}
                className={`relative rounded-xl px-2.5 py-2 xl:px-5 ${
                  isActive ? "text-[#FFF9F1]" : "text-[#43200E]/80 hover:text-[#AC5725]"
                }`}
              >
                {isActive && (
                  <span
                    className="absolute inset-0 z-0 rounded-xl bg-[#43200E]"
                  />
                )}
                <span className="relative z-10">{t(link.label)}</span>
              </a>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2.5">
          <button
            type="button"
            lang={isEnglish ? "ar" : "en"}
            aria-label={isEnglish ? "التبديل إلى العربية" : "Switch to English"}
            onClick={() => setLanguage(isEnglish ? "ar" : "en")}
            className="grid size-11 place-items-center rounded-xl border border-[#AC5725]/40 bg-[#FFF9F1] text-sm font-bold hover:border-[#AC5725]"
          >
            {isEnglish ? "عربي" : "EN"}
          </button>
          <WhatsAppOrderButton className="whitespace-nowrap !px-2 !py-2.5 !text-sm min-[370px]:!px-4 sm:!px-7 sm:!py-3 sm:!text-base" />

          <button
            type="button"
            onClick={() => {
              drawer.current?.showModal();
              setMobileOpen(true);
            }}
            aria-controls="mobile-navigation"
            aria-haspopup="dialog"
            aria-expanded={mobileOpen}
            aria-label={t(mobileOpen ? "إغلاق القائمة" : "فتح القائمة")}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#AC5725]/40 bg-[#FFF9F1] text-[#43200E] hover:border-[#AC5725] lg:hidden"
          >
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" d="M4 7h16M8 12h12M4 17h16" />
            </svg>
          </button>
        </div>
      </div>

      <dialog
        ref={drawer}
        id="mobile-navigation"
        aria-label={t("قائمة سُكون")}
        data-lenis-prevent
        onClose={() => setMobileOpen(false)}
        onClick={(e) => {
          if (e.target === e.currentTarget) drawer.current?.close();
        }}
        className="fixed inset-y-0 start-0 end-auto m-0 h-dvh max-h-none w-[87vw] max-w-sm overflow-y-auto overscroll-contain rounded-e-3xl bg-[#FFF8EE] text-[#43200E] shadow-2xl backdrop:bg-[#261208]/55 backdrop:backdrop-blur-sm"
      >
        <div className="flex min-h-full flex-col">
          <div className="flex items-center justify-between border-b border-[#AC5725]/20 px-5 py-5">
            <img src="/sokoon/Sokoon-Header.svg" alt={t("سُكون")} className="w-36" />
            <button type="button" aria-label={t("إغلاق القائمة")} onClick={() => drawer.current?.close()}
              className="grid size-11 place-items-center rounded-xl border border-[#AC5725]/30 hover:bg-[#F4E4D3]">
              <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path strokeLinecap="round" d="M5 5l14 14M19 5 5 19" />
              </svg>
            </button>
          </div>
          <nav aria-label={t("التنقل على الموبايل")} className="flex flex-col gap-2 p-4 pt-7">
            {NAV_LINKS.map((link) => (
              <a
                key={link.id}
                href={link.href}
                aria-current={activeId === link.id ? "location" : undefined}
                onClick={(e) => handleLinkClick(e, link.href)}
                className="group flex min-h-14 items-center gap-4 rounded-xl px-4 text-lg font-semibold hover:bg-[#F6E9D8] aria-[current]:bg-[#43200E] aria-[current]:text-[#FFF5E7]"
              >
                <svg aria-hidden="true" className="size-6 text-[#AC5725] group-aria-[current]:text-[#EBC29A]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <path d={link.icon} />
                </svg>
                {t(link.label)}
                <svg aria-hidden="true" viewBox="0 0 24 24" className="ms-auto size-4 opacity-60 ltr:rotate-180" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="m15 5-7 7 7 7" />
                </svg>
              </a>
            ))}
          </nav>
          <div className="relative isolate mt-auto overflow-hidden bg-[#F6E9D8] px-5 pt-6 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
            <img src="/sokoon/Sokoon-Branch.svg" alt="" className="pointer-events-none absolute -top-6 -end-10 -z-10 w-44 opacity-10" />
            <p className="mb-4 font-display text-2xl">{t("قهوة سُكون")}</p>
            <div className="grid">
              <WhatsAppOrderButton beforeOpen={() => drawer.current?.close()} label={t("اطلب عبر واتساب")} className="w-full !rounded-xl !text-base" />
            </div>
          </div>
        </div>
      </dialog>
    </header>
  );
}
