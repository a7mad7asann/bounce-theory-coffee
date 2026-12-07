import { TRANSLATIONS, type Lang } from "../data/translations";

export default function FooterSection({ lang }: { lang: Lang }) {
  const t = TRANSLATIONS[lang].footer;

  return (
    <footer id="contact">
      <div className="footer-hero-row">
        <div>
          <div className="eyebrow" style={{ color: "var(--gold)" }}>
            {t.eyebrow}
          </div>
          <h2 className="footer-title">
            {t.titleStart}
            <span>{t.titleSpan}</span>
          </h2>
          <p className="footer-subtitle">{t.subtitle}</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem" }}>
            <a
              href="#collection"
              className="btn-primary"
              style={{ background: "var(--caramel)", color: "var(--cream)" }}
            >
              {t.orderBtn}
            </a>
            <a
              href="#origin"
              className="btn-primary"
              style={{
                background: "transparent",
                border: "1px solid rgba(243,239,230,0.3)",
              }}
            >
              {t.replayBtn}
            </a>
          </div>
        </div>

        <div className="footer-cup-dock" id="anchor-footer-cup">
          <div className="coaster-ring" />
          <span
            style={{
              fontSize: "0.68rem",
              letterSpacing: "0.18em",
              textTransform: "uppercase",
              color: "var(--gold)",
            }}
          >
            {t.cupCaption}
          </span>
        </div>
      </div>

      <div className="footer-bottom">
        <div>{t.rights}</div>
        <div className="footer-links">
          <a href="#origin">{t.links.origin}</a>
          <a href="#roaster">{t.links.roast}</a>
          <a href="#anatomy">{t.links.pack}</a>
          <a href="#collection">{t.links.shop}</a>
        </div>
      </div>
    </footer>
  );
}
