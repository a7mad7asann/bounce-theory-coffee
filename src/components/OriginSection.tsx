import { TRANSLATIONS, type Lang } from "../data/translations";

export default function OriginSection({ lang }: { lang: Lang }) {
  const t = TRANSLATIONS[lang].origin;
  const navT = TRANSLATIONS[lang].nav;

  return (
    <section className="story-stage dark-section" id="origin">
      <div className="stage-copy">
        <div className="chapter-marker">
          <span className="chapter-roman">I</span>
          <span className="chapter-rule" />
          <span className="chapter-label">{t.eyebrow}</span>
        </div>
        <h1 className="stage-title">
          {t.titleStart}
          <em>{t.titleEm}</em>
        </h1>
        <p className="stage-desc">{t.desc}</p>

        <div className="stage-metrics-monolith">
          <div className="metric-monolith">
            <span className="metric-roman">01</span>
            <span className="metric-label">{t.elevationLabel}</span>
            <strong className="metric-value">{t.elevationVal}</strong>
          </div>
          <div className="metric-monolith">
            <span className="metric-roman">02</span>
            <span className="metric-label">{t.moistureLabel}</span>
            <strong className="metric-value">{t.moistureVal}</strong>
          </div>
          <div className="metric-monolith">
            <span className="metric-roman">03</span>
            <span className="metric-label">{t.varietalLabel}</span>
            <strong className="metric-value">{t.varietalVal}</strong>
          </div>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.95rem" }}>
          <a href="#roaster" className="btn-primary">
            <span>{t.cta}</span>
          </a>
          <a href="#collection" className="btn-secondary">
            <span>{navT.products}</span>
          </a>
        </div>
      </div>

      <div className="stage-anchor-wrap">
        <div className="anchor-portal origin-pedestal" id="anchor-origin">
          <span className="portal-caption">{t.caption}</span>
        </div>
      </div>
    </section>
  );
}
