import { PHOTO_ASSETS } from "../data/catalog";
import { TRANSLATIONS, type Lang } from "../data/translations";

export default function StorySection({ lang }: { lang: Lang }) {
  const t = TRANSLATIONS[lang].story;

  return (
    <section className="pad" id="story">
      <div className="wrap story r">
        <div>
          <h2>{t.title}</h2>
          <p>{t.desc}</p>
          <a className="btn line" href="#brew">
            {t.cta}
          </a>
        </div>
        <div className="duo">
          <img
            src={PHOTO_ASSETS.pouring}
            alt={t.pouringAlt}
            loading="lazy"
            decoding="async"
          />
          <img
            src={PHOTO_ASSETS.groundBowl}
            alt={t.bowlAlt}
            loading="lazy"
            decoding="async"
          />
        </div>
      </div>
    </section>
  );
}
