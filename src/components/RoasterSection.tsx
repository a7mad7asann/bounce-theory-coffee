import { TRANSLATIONS, type Lang } from "../data/translations";
import Container from "./ui/Container";
import SectionBackground from "./ui/SectionBackground";
import SectionHeading from "./ui/SectionHeading";

export default function RoasterSection({ lang }: { lang: Lang }) {
  const t = TRANSLATIONS[lang].roaster;

  return (
    <section className="roaster-band dark-band" id="roaster">
      <SectionBackground sectionId="roaster" variant="dark" />
      <Container>
        <div className="roaster-grid">
          <div className="roaster-visual">
            <div className="stage-frame roaster-machine" id="anchor-roaster">
              <span className="stage-caption">{t.caption}</span>
            </div>
          </div>

          <div className="roaster-copy">
            <SectionHeading
              numeral="II"
              eyebrow={t.eyebrow}
              titleStart={t.titleStart}
              titleEm={t.titleEm}
              description={t.desc}
            />

            <div className="roast-ledger">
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
                  fill="var(--color-surface)"
                />
                <path
                  d="M0 58 C 90 54, 150 42, 215 26 C 275 12, 330 10, 400 8"
                  stroke="var(--color-accent)"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
                <circle cx="215" cy="26" r="4" fill="var(--color-accent)" />
                <circle cx="396" cy="8" r="4" fill="var(--color-surface)" />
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
        </div>
      </Container>
    </section>
  );
}
