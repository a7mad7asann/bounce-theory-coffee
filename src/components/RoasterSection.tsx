import { TRANSLATIONS, type Lang } from "../data/translations";

export default function RoasterSection({ lang }: { lang: Lang }) {
  const t = TRANSLATIONS[lang].roaster;

  return (
    <section className="story-stage reverse" id="roaster">
      <div className="stage-copy">
        <div className="eyebrow">{t.eyebrow}</div>
        <h2 className="stage-title">
          {t.titleStart}
          <em>{t.titleEm}</em>
        </h2>
        <p className="stage-desc">{t.desc}</p>

        <div className="roast-profile-card">
          <div className="roast-profile-head">
            <span>{t.curveHead}</span>
            <strong>{t.curvePeak}</strong>
          </div>
          <div className="roast-curve-track">
            <div className="roast-curve-fill" />
          </div>
          <div className="roast-phases">
            {t.phases.map((phase) => (
              <span key={phase}>{phase}</span>
            ))}
          </div>
        </div>
      </div>
      <div className="stage-anchor-wrap">
        <div className="anchor-portal roaster-machine" id="anchor-roaster">
          <span className="portal-caption">{t.caption}</span>
        </div>
      </div>
    </section>
  );
}
