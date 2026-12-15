import { PHOTO_ASSETS } from "../data/catalog";
import { TRANSLATIONS, type Lang } from "../data/translations";

export default function RoasterSection({ lang }: { lang: Lang }) {
  const t = TRANSLATIONS[lang].roast;

  return (
    <section className="roast" id="roast">
      <img
        src={PHOTO_ASSETS.roaster}
        alt={t.imgAlt}
        loading="lazy"
        decoding="async"
      />
      <div className="wrap">
        <div className="t r" id="anchor-roaster">
          <h2>{t.title}</h2>
          <p>{t.desc}</p>
        </div>
      </div>
    </section>
  );
}
