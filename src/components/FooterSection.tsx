import { BRAND_CONFIG } from "../data/catalog";
import { TRANSLATIONS, type Lang } from "../data/translations";

export default function FooterSection({ lang }: { lang: Lang }) {
  const t = TRANSLATIONS[lang].footer;
  const waHref = BRAND_CONFIG.whatsappNumber
    ? `https://wa.me/${BRAND_CONFIG.whatsappNumber}`
    : `https://wa.me/?text=${encodeURIComponent(
        lang === "ar"
          ? `مرحباً ${BRAND_CONFIG.nameAr}، أود الاستفسار عن القهوة التركية.`
          : `Hello ${BRAND_CONFIG.nameEn}, I would like to inquire about your pure Turkish coffee.`
      )}`;

  return (
    <footer id="contact">
      <div className="footer-hero-row">
        <div>
          <div className="chapter-marker">
            <span className="chapter-roman">IX</span>
            <span className="chapter-rule" />
            <span className="chapter-label">{t.eyebrow}</span>
          </div>
          <h2 className="footer-title">
            {t.titleStart}
            <span>{t.titleSpan}</span>
          </h2>
          <p className="footer-subtitle">{t.subtitle}</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.95rem" }}>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary"
            >
              {t.whatsappBtn}
            </a>
            <a href="#collection" className="btn-secondary">
              {t.orderBtn}
            </a>
            <a href="#origin" className="btn-secondary">
              {t.replayBtn}
            </a>
          </div>
        </div>

        <div className="footer-cup-dock" id="anchor-footer-cup">
          <div className="coaster-ring" />
          <span className="portal-caption">{t.cupCaption}</span>
        </div>
      </div>

      <div className="footer-bottom">
        <div>
          <div>{t.rights}</div>
          <div style={{ marginTop: "0.35rem", fontSize: "0.72rem", opacity: 0.72 }}>
            {lang === "ar" ? BRAND_CONFIG.salesPolicyNoteAr : BRAND_CONFIG.salesPolicyNoteEn} ·{" "}
            {lang === "ar" ? BRAND_CONFIG.privacyPolicyNoteAr : BRAND_CONFIG.privacyPolicyNoteEn}
          </div>
        </div>
        <div className="footer-links">
          <a href="#origin">{t.links.origin}</a>
          <a href="#roaster">{t.links.roast}</a>
          <a href="#anatomy">{t.links.pack}</a>
          <a href="#collection">{t.links.shop}</a>
          <a href={waHref} target="_blank" rel="noopener noreferrer">
            WhatsApp
          </a>
          <a href={BRAND_CONFIG.instagramUrl} aria-label="Instagram (Pending)">
            Instagram
          </a>
        </div>
      </div>
    </footer>
  );
}
