import { TRANSLATIONS, type Lang } from "../data/translations";

export default function RoasterSection({ lang }: { lang: Lang }) {
  const t = TRANSLATIONS[lang].roaster;

  return (
    <section className="story-stage light-section reverse" id="roaster">
      <div className="stage-copy">
        <div className="chapter-marker">
          <span className="chapter-roman">II</span>
          <span className="chapter-rule" />
          <span className="chapter-label">{t.eyebrow}</span>
        </div>
        <h2 className="stage-title">
          {t.titleStart}
          <em>{t.titleEm}</em>
        </h2>
        <p className="stage-desc">{t.desc}</p>

        <div className="roast-profile-card">
          <div className="roast-profile-head">
            <span>{t.curveHead}</span>
            <span className="roast-peak-tag">{t.curvePeak}</span>
          </div>

          <svg
            className="roast-curve-svg"
            viewBox="0 0 400 64"
            fill="none"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d="M0 58 C 90 54, 150 42, 215 26 C 275 12, 330 10, 400 8 L 400 64 L 0 64 Z"
              fill="var(--color-background)"
            />
            <path
              d="M0 58 C 90 54, 150 42, 215 26 C 275 12, 330 10, 400 8"
              stroke="var(--color-primary)"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <circle cx="215" cy="26" r="4" fill="var(--color-primary)" />
            <circle cx="396" cy="8" r="4" fill="var(--color-text)" />
          </svg>

          <div className="roast-phases">
            {t.phases.map((phase) => (
              <span className="roast-phase-item" key={phase}>
                {phase}
              </span>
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
