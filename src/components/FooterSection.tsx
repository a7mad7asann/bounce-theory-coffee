import logoWord from "../assets/brand/logo-word.png";
import { BRAND_CONFIG } from "../data/catalog";
import { TRANSLATIONS, type Lang } from "../data/translations";
import Button from "./ui/Button";
import Container from "./ui/Container";
import SectionBackground from "./ui/SectionBackground";

export default function FooterSection({ lang }: { lang: Lang }) {
  const t = TRANSLATIONS[lang].footer;
  const brandName = lang === "ar" ? BRAND_CONFIG.nameAr : BRAND_CONFIG.nameEn;
  const waHref = BRAND_CONFIG.whatsappNumber
    ? `https://wa.me/${BRAND_CONFIG.whatsappNumber}`
    : `https://wa.me/?text=${encodeURIComponent(
        lang === "ar"
          ? `مرحباً ${BRAND_CONFIG.nameAr}، أود الاستفسار عن القهوة التركية.`
          : `Hello ${BRAND_CONFIG.nameEn}, I would like to inquire about your pure Turkish coffee.`
      )}`;

  return (
    <footer className="dark-band" id="contact">
      <SectionBackground sectionId="contact" variant="dark" />
      <Container>
        <div className="arch-ornament-bar arch-ornament-bar--footer" aria-hidden="true">
          <svg viewBox="0 0 240 20" fill="none" className="arch-ornament-svg">
            <path
              d="M0 19 H84 C96 19 108 3 120 3 C132 3 144 19 156 19 H240"
              stroke="currentColor"
              strokeWidth="1.2"
            />
          </svg>
        </div>

        <div className="footer-hero-row">
          <div>
            <div className="chapter-marker">
              <span className="chapter-roman">IX</span>
              <span className="chapter-rule" aria-hidden="true" />
              <span className="chapter-label">{t.eyebrow}</span>
            </div>
            <h2 className="footer-title">
              {t.titleStart}
              <span>{t.titleSpan}</span>
            </h2>
            <p className="footer-subtitle">{t.subtitle}</p>
            <div className="footer-cta-row">
              <Button
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                variant="primary"
              >
                {t.whatsappBtn}
              </Button>
              <a href="#collection" className="footer-text-link">
                {t.orderBtn}
              </a>
              <a href="#origin" className="footer-text-link">
                {t.replayBtn}
              </a>
            </div>
          </div>

          <div className="footer-cup-dock" id="anchor-footer-cup">
            <div className="coaster-ring" aria-hidden="true" />
            <span className="stage-caption">{t.cupCaption}</span>
          </div>
        </div>

        <div className="footer-columns">
          <div className="footer-col">
            <div className="footer-col-brand">
              <img src={logoWord} alt={brandName} className="footer-wordmark" />
            </div>
            <p className="footer-policy-note">
              {lang === "ar" ? BRAND_CONFIG.salesPolicyNoteAr : BRAND_CONFIG.salesPolicyNoteEn}
            </p>
            <p className="footer-policy-note">
              {lang === "ar" ? BRAND_CONFIG.privacyPolicyNoteAr : BRAND_CONFIG.privacyPolicyNoteEn}
            </p>
          </div>

          <div className="footer-col">
            <div className="footer-col-heading">{t.links.origin} / {t.links.shop}</div>
            <ul className="footer-link-list">
              <li><a href="#origin">{t.links.origin}</a></li>
              <li><a href="#roaster">{t.links.roast}</a></li>
              <li><a href="#anatomy">{t.links.pack}</a></li>
              <li><a href="#collection">{t.links.shop}</a></li>
            </ul>
          </div>

          <div className="footer-col">
            <div className="footer-col-heading">{t.eyebrow}</div>
            <ul className="footer-link-list">
              <li>
                <a href={waHref} target="_blank" rel="noopener noreferrer">
                  WhatsApp
                </a>
              </li>
              <li>
                <a href={BRAND_CONFIG.instagramUrl} aria-label="Instagram (Pending)">
                  Instagram
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>{t.rights}</span>
        </div>
      </Container>
    </footer>
  );
}
