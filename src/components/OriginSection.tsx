import logoWord from "../assets/brand/logo-word.png";
import coffeeBeansImg from "../assets/products/coffee-beans.jpg";
import { BRAND_CONFIG } from "../data/catalog";
import { TRANSLATIONS, type Lang } from "../data/translations";
import Button from "./ui/Button";
import Container from "./ui/Container";

export default function OriginSection({ lang }: { lang: Lang }) {
  const t = TRANSLATIONS[lang].origin;
  const footerT = TRANSLATIONS[lang].footer;
  const brandName = lang === "ar" ? BRAND_CONFIG.nameAr : BRAND_CONFIG.nameEn;

  const waHref = BRAND_CONFIG.whatsappNumber
    ? `https://wa.me/${BRAND_CONFIG.whatsappNumber}`
    : `https://wa.me/?text=${encodeURIComponent(
        lang === "ar"
          ? `مرحباً ${BRAND_CONFIG.nameAr}، أود الاستفسار عن قهوة رُونَق التركية.`
          : `Hello ${BRAND_CONFIG.nameEn}, I would like to inquire about RAWNQ Turkish coffee.`
      )}`;

  return (
    <section className="origin-hero dark-band is-visible" id="origin">
      <div className="hero-bg-wrap" aria-hidden="true">
        <img
          src={coffeeBeansImg}
          alt=""
          className="hero-bg-img"
          loading="eager"
          decoding="async"
        />
        <div className="hero-bg-overlay" />
      </div>

      <Container>
        <div className="hero-banner-inner">
          <div
            className="hero-wordmark-mask"
            role="img"
            aria-label={brandName}
            style={{
              WebkitMaskImage: `url(${logoWord})`,
              maskImage: `url(${logoWord})`,
            }}
          />
          <h1 className="stage-title">
            {t.titleStart}
            <em>{t.titleEm}</em>
          </h1>
          <div className="roast-notched-badge">{t.badge}</div>
          <p className="stage-desc">{t.desc}</p>
          <div className="hero-editorial-actions">
            <Button href="#collection" variant="primary">
              <span>{t.cta}</span>
            </Button>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="hero-secondary-link"
            >
              {footerT.whatsappBtn}
            </a>
          </div>
        </div>
      </Container>
    </section>
  );
}
