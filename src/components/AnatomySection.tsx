import { TRANSLATIONS, type Lang } from "../data/translations";

export default function AnatomySection({ lang }: { lang: Lang }) {
  const t = TRANSLATIONS[lang].anatomy;

  return (
    <section id="anatomy">
      <div className="benefit-column">
        {t.cards.slice(0, 2).map((card, idx) => (
          <div className="benefit-card" data-benefit={idx} key={card.eyebrow}>
            <div className="benefit-card-top">
              <span className="benefit-tag">{card.eyebrow}</span>
              <span className="benefit-num">0{idx + 1}</span>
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
            <div className="benefit-card-top">
              <span className="benefit-tag">{card.eyebrow}</span>
              <span className="benefit-num">0{idx + 3}</span>
            </div>
            <h4>{card.title}</h4>
            <p>{card.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
