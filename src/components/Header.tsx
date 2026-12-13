import { BRAND_CONFIG } from "../data/catalog";
import { TRANSLATIONS, type Lang } from "../data/translations";

interface HeaderProps {
  lang: Lang;
  onToggleLang: () => void;
  totalQty: number;
  onOpenCart: () => void;
}

export default function Header({ lang, onToggleLang, totalQty, onOpenCart }: HeaderProps) {
  const t = TRANSLATIONS[lang].nav;
  const brandName = lang === "ar" ? BRAND_CONFIG.nameAr : BRAND_CONFIG.nameEn;

  return (
    <header className="site-header">
      <a href="#origin" className="brand-mark">
        <span className="brand-dot" />
        {brandName}
      </a>
      <nav className="nav-links" aria-label="Primary Navigation">
        <a href="#origin">{t.origin}</a>
        <a href="#roaster">{t.roast}</a>
        <a href="#grinder">{t.grind}</a>
        <a href="#packaging">{t.pack}</a>
        <a href="#anatomy">{t.benefits}</a>
        <a href="#collection">{t.products}</a>
        <a href="#brewing-ritual">{t.ritual}</a>
        <a href="#gallery">{t.gallery}</a>
      </nav>
      <div className="header-actions">
        <button
          type="button"
          className="lang-toggle"
          onClick={onToggleLang}
          aria-label="Switch Language"
        >
          <svg className="header-icon" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="8.5" />
            <path d="M3.8 12h16.4M12 3.5c2.2 2.3 3.2 5.1 3.2 8.5s-1 6.2-3.2 8.5c-2.2-2.3-3.2-5.1-3.2-8.5S9.8 5.8 12 3.5Z" />
          </svg>
          {lang === "en" ? "عربي" : "EN"}
        </button>
        <button
          type="button"
          className="cart-trigger"
          id="openCartBtn"
          aria-label="Open Shopping Bag"
          onClick={onOpenCart}
        >
          <svg className="header-icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 5h2l1.6 10.2a2 2 0 0 0 2 1.7h7.7a2 2 0 0 0 1.9-1.5L21 8H7" />
            <circle cx="10" cy="20" r="1" />
            <circle cx="18" cy="20" r="1" />
          </svg>
          <span>{t.bag}</span>
          <span id="cartCount">({totalQty})</span>
        </button>
      </div>
    </header>
  );
}
