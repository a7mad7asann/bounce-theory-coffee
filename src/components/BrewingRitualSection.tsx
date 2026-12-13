import { TRANSLATIONS, type Lang } from "../data/translations";
import Container from "./ui/Container";
import SectionBackground from "./ui/SectionBackground";
import SectionHeading from "./ui/SectionHeading";

export default function BrewingRitualSection({ lang }: { lang: Lang }) {
  const t = TRANSLATIONS[lang].ritual;

  return (
    <section className="ritual-band dark-band" id="brewing-ritual">
      <SectionBackground sectionId="brewing-ritual" variant="dark" />
      <Container>
        <div className="ritual-header-row">
          <SectionHeading
            numeral="VII"
            eyebrow={t.eyebrow}
            titleStart={t.titleStart}
            titleEm={t.titleEm}
          />
          <p className="ritual-intro">{t.desc}</p>
        </div>

        <div className="ritual-steps">
          {t.steps.map((step, idx) => (
            <div className="ritual-step" id={`rstep-${idx + 1}`} key={step.num}>
              <div className="ritual-step-head">
                <span className="step-num">{step.num}</span>
                <span className="ritual-time">{step.badge}</span>
              </div>
              <strong className="ritual-step-title">{step.title}</strong>
              <p>{step.desc}</p>
            </div>
          ))}
        </div>

        <div className="stage-frame ritual-stage-zone" id="anchor-ritual">
          <span className="stage-caption">{t.caption}</span>
        </div>
      </Container>
    </section>
  );
}
