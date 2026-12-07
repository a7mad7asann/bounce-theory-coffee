import { TRANSLATIONS, type Lang } from "../data/translations";

interface HeaderProps {
  lang: Lang;
  onToggleLang: () => void;
  totalQty: number;
  onOpenCart: () => void;
}

export default function Header({ lang, onToggleLang, totalQty, onOpenCart }: HeaderProps) {
  const t = TRANSLATIONS[lang].nav;

  return (
    <header className="site-header">
      <a href="#origin" className="brand-mark">
        <span className="brand-dot" />
        BOUNCE THEORY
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
          {lang === "en" ? "عربي" : "EN"}
        </button>
        <button
          type="button"
          className="cart-trigger"
          id="openCartBtn"
          aria-label="Open Shopping Bag"
          onClick={onOpenCart}
        >
          <span>{t.bag}</span>
          <span id="cartCount">({totalQty})</span>
        </button>
      </div>
    </header>
  );
}
