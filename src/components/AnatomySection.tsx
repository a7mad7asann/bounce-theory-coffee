import { TRANSLATIONS, type Lang } from "../data/translations";

export default function AnatomySection({ lang }: { lang: Lang }) {
  const t = TRANSLATIONS[lang].anatomy;

  return (
    <section id="anatomy">
      <div className="benefit-column">
        {t.cards.slice(0, 2).map((card, idx) => (
          <div className="benefit-card" data-benefit={idx} key={card.eyebrow}>
            <div className="eyebrow" style={{ marginBottom: "0.4rem" }}>
              {card.eyebrow}
            </div>
            <h4>{card.title}</h4>
            <p>{card.desc}</p>
          </div>
        ))}
      </div>

      <div className="bag-showcase-dock" id="anchor-bag-anatomy">
        <span className="portal-caption">{t.caption}</span>
      </div>

      <div className="benefit-column">
        {t.cards.slice(2, 4).map((card, idx) => (
          <div className="benefit-card" data-benefit={idx + 2} key={card.eyebrow}>
            <div className="eyebrow" style={{ marginBottom: "0.4rem" }}>
              {card.eyebrow}
            </div>
            <h4>{card.title}</h4>
            <p>{card.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
