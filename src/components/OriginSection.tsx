import logoWord from "../assets/brand/logo-word.png";
import standupImg from "../assets/products/standup.jpg";
import { BRAND_CONFIG } from "../data/catalog";
import { TRANSLATIONS, type Lang } from "../data/translations";
import Button from "./ui/Button";
import Container from "./ui/Container";
import SectionBackground from "./ui/SectionBackground";
import SectionHeading from "./ui/SectionHeading";

export default function OriginSection({ lang }: { lang: Lang }) {
  const t = TRANSLATIONS[lang].origin;
  const brandName = lang === "ar" ? BRAND_CONFIG.nameAr : BRAND_CONFIG.nameEn;

  return (
    <section className="origin-hero dark-band" id="origin">
      <SectionBackground sectionId="origin" variant="dark" eager />
      <Container>
        <div className="origin-stack">
          <div className="origin-intro-block">
            <img src={logoWord} alt={brandName} className="origin-wordmark" />
            <SectionHeading
              as="h1"
              numeral="I"
              eyebrow={t.eyebrow}
              titleStart={t.titleStart}
              titleEm={t.titleEm}
            />
            <div className="roast-notched-badge">{t.badge}</div>
            <p className="stage-desc">{t.desc}</p>
            <div className="origin-actions">
              <Button href="#collection" variant="primary">
                <span>{t.cta}</span>
              </Button>
            </div>
          </div>

          <div className="hero-arch-frame">
            <div className="arch-ornament-bar" aria-hidden="true">
              <svg viewBox="0 0 240 20" fill="none" className="arch-ornament-svg">
                <path
                  d="M0 19 H84 C96 19 108 3 120 3 C132 3 144 19 156 19 H240"
                  stroke="currentColor"
                  strokeWidth="1.2"
                />
              </svg>
            </div>
            <img
              src={standupImg}
              alt={`${brandName} — ${t.titleStart}${t.titleEm}`}
              className="hero-product-photo"
              loading="eager"
              decoding="async"
            />
          </div>

          <div className="origin-bottom-row">
            <dl className="origin-ledger">
              <div className="origin-ledger-item">
                <dt>{t.elevationLabel}</dt>
                <dd>{t.elevationVal}</dd>
              </div>
              <div className="origin-ledger-item">
                <dt>{t.moistureLabel}</dt>
                <dd>{t.moistureVal}</dd>
              </div>
              <div className="origin-ledger-item">
                <dt>{t.varietalLabel}</dt>
                <dd>{t.varietalVal}</dd>
              </div>
            </dl>

            <div className="stage-frame origin-pedestal" id="anchor-origin">
              <span className="stage-caption">{t.caption}</span>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
