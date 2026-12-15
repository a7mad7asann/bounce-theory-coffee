import { PHOTO_ASSETS } from "../data/catalog";
import { TRANSLATIONS, type Lang } from "../data/translations";

export default function OriginSection({ lang }: { lang: Lang }) {
  const t = TRANSLATIONS[lang].hero;

  return (
    <section className="hero" id="origin">
      <img
        src={PHOTO_ASSETS.heroLifestyle}
        alt={t.imgAlt}
        loading="eager"
        decoding="async"
      />
      <div className="t">
        <h1>{t.title}</h1>
        <p>{t.desc}</p>
        <a className="btn" href="#shop">
          {t.cta}
        </a>
      </div>
    </section>
  );
}
