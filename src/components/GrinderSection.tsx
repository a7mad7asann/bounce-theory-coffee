import { TRANSLATIONS, type Lang } from "../data/translations";

export default function GrinderSection({ lang }: { lang: Lang }) {
  const t = TRANSLATIONS[lang].grinder;

  return (
    <section className="story-stage" id="grinder">
      <div className="stage-copy">
        <div className="eyebrow">{t.eyebrow}</div>
        <h2 className="stage-title">
          {t.titleStart}
          <em>{t.titleEm}</em>
        </h2>
        <p className="stage-desc">{t.desc}</p>

        <div className="stage-metrics">
          <div className="metric-box">
            <span className="metric-label">{t.burrLabel}</span>
            <strong className="metric-value">{t.burrVal}</strong>
          </div>
          <div className="metric-box">
            <span className="metric-label">{t.sizeLabel}</span>
            <strong className="metric-value">{t.sizeVal}</strong>
          </div>
          <div className="metric-box">
            <span className="metric-label">{t.uniformityLabel}</span>
            <strong className="metric-value">{t.uniformityVal}</strong>
          </div>
        </div>
      </div>
      <div className="stage-anchor-wrap">
        <div className="anchor-portal grinder-machine" id="anchor-grinder">
          <span className="portal-caption">{t.caption}</span>
        </div>
      </div>
    </section>
  );
}
