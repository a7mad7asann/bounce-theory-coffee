import { useState } from "react";
import { TRANSLATIONS, type Lang } from "../data/translations";
import Container from "./ui/Container";
import SectionHeading from "./ui/SectionHeading";

export default function BrewingRitualSection({ lang }: { lang: Lang }) {
  const [activeStep, setActiveStep] = useState(0);
  const t = TRANSLATIONS[lang].ritual;
  const progressPct = ((activeStep + 1) / t.steps.length) * 100;

  return (
    <section className="ritual-band dark-band" id="brewing-ritual">
      <Container>
        <div className="grid-12 ritual-split">
          <div className="col-6 ritual-copy">
            <SectionHeading
              titleStart={t.titleStart}
              titleEm={t.titleEm}
              description={t.desc}
            />

            <div className="ritual-progress-track" aria-hidden="true">
              <div
                className="ritual-progress-fill"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            <ol className="ritual-steps-list">
              {t.steps.map((step, idx) => (
                <li key={step.num}>
                  <button
                    type="button"
                    id={`rstep-${idx + 1}`}
                    className={`ritual-step ritual-step-btn ${activeStep === idx ? "active" : ""}`}
                    onClick={() => setActiveStep(idx)}
                  >
                    <span className="step-num">{step.num}</span>
                    <div>
                      <strong className="ritual-step-title">{step.title}</strong>
                      <p>{step.desc}</p>
                    </div>
                  </button>
                </li>
              ))}
            </ol>
          </div>

          <div className="col-6 ritual-visual">
            <div className="stage-transparent ritual-stage-zone" id="anchor-ritual" />
          </div>
        </div>
      </Container>
    </section>
  );
}
