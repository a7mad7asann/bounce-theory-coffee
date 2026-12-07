import { TRANSLATIONS, type Lang } from "../data/translations";

export default function OriginSection({ lang }: { lang: Lang }) {
  const t = TRANSLATIONS[lang].origin;

  return (
    <section className="story-stage" id="origin">
      <div className="stage-copy">
        <div className="eyebrow">{t.eyebrow}</div>
        <h1 className="stage-title">
          {t.titleStart}
          <em>{t.titleEm}</em>
        </h1>
        <p className="stage-desc">{t.desc}</p>

        <div className="stage-metrics">
          <div className="metric-box">
            <span className="metric-label">{t.elevationLabel}</span>
            <strong className="metric-value">{t.elevationVal}</strong>
          </div>
          <div className="metric-box">
            <span className="metric-label">{t.moistureLabel}</span>
            <strong className="metric-value">{t.moistureVal}</strong>
          </div>
          <div className="metric-box">
            <span className="metric-label">{t.varietalLabel}</span>
            <strong className="metric-value">{t.varietalVal}</strong>
          </div>
        </div>

        <a href="#roaster" className="btn-primary">
          {t.cta}
        </a>
      </div>
      <div className="stage-anchor-wrap">
        <div className="anchor-portal origin-pedestal" id="anchor-origin">
          <span className="portal-caption">{t.caption}</span>
        </div>
      </div>
    </section>
  );
}
