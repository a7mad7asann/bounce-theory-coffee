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
  { id: "origin", key: "origin" },
  { id: "roaster", key: "roast" },
  { id: "grinder", key: "grind" },
  { id: "packaging", key: "pack" },
  { id: "anatomy", key: "benefits" },
  { id: "collection", key: "products" },
  { id: "brewing-ritual", key: "ritual" },
  { id: "gallery", key: "gallery" },
] as const;

export default function Header({ lang, onToggleLang, totalQty, onOpenCart }: HeaderProps) {
  const t = TRANSLATIONS[lang].nav;
  const brandName = lang === "ar" ? BRAND_CONFIG.nameAr : BRAND_CONFIG.nameEn;
  const [activeId, setActiveId] = useState<string>("origin");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        }
      },
      { rootMargin: "-40% 0px -45% 0px", threshold: 0.01 }
    );

    for (const item of NAV_SECTIONS) {
      const el = document.getElementById(item.id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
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
    <div className="site-header-wrap">
      <header className="site-header">
        <a
          href="#origin"
          className="brand-mark"
          aria-label={brandName}
          onClick={() => setMobileMenuOpen(false)}
        >
          <img src={logoWord} alt={brandName} className="brand-wordmark" />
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
            className="lang-toggle"
            onClick={onToggleLang}
            aria-label="Switch Language"
          >
            <span>{lang === "en" ? "عربي" : "EN"}</span>
          </button>

          <button
            type="button"
            className="cart-trigger"
            id="openCartBtn"
            aria-label="Open Shopping Bag"
            onClick={onOpenCart}
          >
            <span>{t.bag}</span>
            <span className="cart-badge-count" id="cartCount">
              {totalQty}
            </span>
          </button>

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
      </header>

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
    </div>
  );
}
