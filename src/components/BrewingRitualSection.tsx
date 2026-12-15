import { PHOTO_ASSETS } from "../data/catalog";
import { TRANSLATIONS, type Lang } from "../data/translations";

export default function BrewingRitualSection({ lang }: { lang: Lang }) {
  const t = TRANSLATIONS[lang].brew;

  return (
    <section className="pad dark" id="brew">
      <div className="wrap brew r">
        <img
          src={PHOTO_ASSETS.cezveSand}
          alt={t.imgAlt}
          loading="lazy"
          decoding="async"
          id="anchor-ritual"
        />
        <div>
          <h2>{t.title}</h2>
          <ol>
            {t.steps.map((step, idx) => (
              <li key={step.title} id={`rstep-${idx + 1}`}>
                <div>
                  <b>{step.title}</b>
                  <span>{step.desc}</span>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
