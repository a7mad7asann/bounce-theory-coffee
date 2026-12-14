import logoWord from "../assets/brand/logo-word.png";
import { BRAND_CONFIG } from "../data/catalog";
import { TRANSLATIONS, type Lang } from "../data/translations";
import Button from "./ui/Button";
import Container from "./ui/Container";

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
      <Container>
        <div className="grid-12 footer-hero-row">
          <div className="col-8">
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
            </div>
          </div>

          <div className="col-4 footer-brand-stage">
            <div
              className="footer-wordmark-hero"
              role="img"
              aria-label={brandName}
              style={{
                WebkitMaskImage: `url(${logoWord})`,
                maskImage: `url(${logoWord})`,
              }}
            />
          </div>
        </div>

        <div className="footer-columns">
          <div className="footer-col">
            <div
              className="footer-wordmark-mask"
              role="img"
              aria-label={brandName}
              style={{
                WebkitMaskImage: `url(${logoWord})`,
                maskImage: `url(${logoWord})`,
              }}
            />
          </div>

          <div className="footer-col">
            <ul className="footer-link-list">
              <li><a href="#origin">{t.links.origin}</a></li>
              <li><a href="#roaster">{t.links.roast}</a></li>
              <li><a href="#collection">{t.links.shop}</a></li>
            </ul>
          </div>

          <div className="footer-col">
            <ul className="footer-link-list">
              <li>
                <a href={waHref} target="_blank" rel="noopener noreferrer">
                  WhatsApp
                </a>
              </li>
              <li>
                <a href={BRAND_CONFIG.instagramUrl} aria-label="Instagram">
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
