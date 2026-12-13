import { TRANSLATIONS, type Lang } from "../data/translations";
import Container from "./ui/Container";
import SectionBackground from "./ui/SectionBackground";
import SectionHeading from "./ui/SectionHeading";

export default function GrinderSection({ lang }: { lang: Lang }) {
  const t = TRANSLATIONS[lang].grinder;

  return (
    <section className="grinder-band panel-band" id="grinder">
      <SectionBackground sectionId="grinder" variant="panel" />
      <Container>
        <div className="section-panel">
          <div className="grinder-header-row">
            <SectionHeading
              numeral="III"
              eyebrow={t.eyebrow}
              titleStart={t.titleStart}
              titleEm={t.titleEm}
            />
            <p className="grinder-intro">{t.desc}</p>
          </div>

          <div className="grinder-body-grid">
            <div className="stage-frame grinder-machine" id="anchor-grinder">
              <span className="stage-caption">{t.caption}</span>
            </div>

            <dl className="spec-table">
              <div className="spec-row">
                <dt>
                  <span className="spec-index">01</span>
                  {t.burrLabel}
                </dt>
                <dd>{t.burrVal}</dd>
              </div>
              <div className="spec-row">
                <dt>
                  <span className="spec-index">02</span>
                  {t.sizeLabel}
                </dt>
                <dd>{t.sizeVal}</dd>
              </div>
              <div className="spec-row">
                <dt>
                  <span className="spec-index">03</span>
                  {t.uniformityLabel}
                </dt>
                <dd>{t.uniformityVal}</dd>
              </div>
            </dl>
          </div>
        </div>
      </Container>
    </section>
  );
}
