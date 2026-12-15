import { useEffect, useState } from "react";
import logoWord from "../assets/brand/logo-word.png";
import { BRAND_CONFIG } from "../data/catalog";
import { TRANSLATIONS, type Lang } from "../data/translations";

interface HeaderProps {
  lang: Lang;
  onToggleLang: () => void;
  totalQty: number;
  onOpenCart: () => void;
}

const NAV_SECTIONS = [
  { id: "story", key: "story" },
  { id: "shop", key: "shop" },
  { id: "roast", key: "roast" },
  { id: "brew", key: "brew" },
] as const;

export default function Header({ lang, onToggleLang }: HeaderProps) {
  const t = TRANSLATIONS[lang].nav;
  const brandName = lang === "ar" ? BRAND_CONFIG.nameAr : BRAND_CONFIG.nameEn;
  const [activeId, setActiveId] = useState<string>("story");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const scrollPos = window.scrollY + 140;
      let current: string = NAV_SECTIONS[0].id;
      for (const item of NAV_SECTIONS) {
        const el = document.getElementById(item.id);
        if (el && el.offsetTop <= scrollPos) {
          current = item.id;
        }
      }
      setActiveId(current);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileMenuOpen]);

  return (
    <header className="site-header-wrap">
      <div className="wrap site-header">
        <a
          href="#origin"
          className="brand-mark"
          aria-label={brandName}
          onClick={() => setMobileMenuOpen(false)}
        >
          <img className="logo" src={logoWord} alt={brandName} />
        </a>

        <nav className="nav-links" aria-label="Primary Navigation">
          {NAV_SECTIONS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className={activeId === item.id ? "active" : ""}
            >
              {t[item.key]}
            </a>
          ))}
        </nav>

        <div className="header-actions">
          <button
            type="button"
            className="lang-link"
            onClick={onToggleLang}
            aria-label="Switch Language"
          >
            {lang === "en" ? "عربي" : "EN"}
          </button>

          <a className="btn" href="#shop">
            {t.orderNow}
          </a>

          <button
            type="button"
            className="mobile-menu-btn"
            aria-label="Toggle Menu"
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
          >
            <svg className="header-icon" viewBox="0 0 24 24" aria-hidden="true">
              {mobileMenuOpen ? (
                <path d="M6 6l12 12M18 6L6 18" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav className="mobile-nav-drawer" aria-label="Mobile Navigation">
          {NAV_SECTIONS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className={activeId === item.id ? "active" : ""}
              onClick={() => setMobileMenuOpen(false)}
            >
              {t[item.key]}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
