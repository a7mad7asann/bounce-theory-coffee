import { TRANSLATIONS, type Lang } from "../data/translations";

export default function BrewingRitualSection({ lang }: { lang: Lang }) {
  const t = TRANSLATIONS[lang].ritual;

  return (
    <section id="brewing-ritual">
      <div>
        <div className="chapter-marker">
          <span className="chapter-roman">VII</span>
          <span className="chapter-rule" />
          <span className="chapter-label">{t.eyebrow}</span>
        </div>
        <h2 className="stage-title">
          {t.titleStart}
          <em>{t.titleEm}</em>
        </h2>
        <p className="stage-desc">{t.desc}</p>

        <div className="ritual-steps">
          {t.steps.map((step, idx) => (
            <div className="ritual-step" id={`rstep-${idx + 1}`} key={step.num}>
              <span className="step-num">{step.num}</span>
              <div className="ritual-step-body">
                <div className="ritual-step-head">
                  <strong>{step.title}</strong>
                  <span className="ritual-time">{step.badge}</span>
                </div>
                <p>{step.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="ritual-stage-zone" id="anchor-ritual">
        <span className="portal-caption">{t.caption}</span>
      </div>
    </section>
  );
}
