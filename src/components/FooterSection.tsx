import logoWord from "../assets/brand/logo-word.png";
import { BRAND_CONFIG } from "../data/catalog";
import { TRANSLATIONS, type Lang } from "../data/translations";

export default function FooterSection({ lang }: { lang: Lang }) {
  const t = TRANSLATIONS[lang].footer;
  const brandName = lang === "ar" ? BRAND_CONFIG.nameAr : BRAND_CONFIG.nameEn;
  const waHref = BRAND_CONFIG.whatsappNumber
    ? `https://wa.me/${BRAND_CONFIG.whatsappNumber}`
    : `https://wa.me/?text=${encodeURIComponent(
        lang === "ar"
          ? `مرحباً ${BRAND_CONFIG.nameAr}، أود الاستفسار عن القهوة التركية.`
          : `Hello ${BRAND_CONFIG.nameEn}, I would like to inquire about your Turkish coffee.`
      )}`;

  return (
    <footer id="contact">
      <div className="wrap">
        <div
          className="mark"
          role="img"
          aria-label={brandName}
          style={{
            WebkitMaskImage: `url(${logoWord})`,
            maskImage: `url(${logoWord})`,
          }}
        />
        <h2>{t.title}</h2>
        <a
          className="btn"
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
        >
          {t.whatsappBtn}
        </a>
        <small>{t.rights}</small>
      </div>
    </footer>
  );
}
