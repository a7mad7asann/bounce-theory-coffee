import { TRANSLATIONS, type Lang } from "../data/translations";
import Container from "./ui/Container";
import SectionHeading from "./ui/SectionHeading";

export default function GrinderSection({ lang }: { lang: Lang }) {
  const t = TRANSLATIONS[lang].grinder;

  return (
    <section className="grinder-band light-band" id="grinder">
      <Container>
        <div className="grid-12 story-split">
          <div className="col-6 story-copy">
            <SectionHeading
              titleStart={t.titleStart}
              titleEm={t.titleEm}
              description={t.desc}
            />

            <dl className="quiet-facts-dl">
              <div className="quiet-fact-row">
                <dt>{t.burrLabel}</dt>
                <dd>{t.burrVal}</dd>
              </div>
              <div className="quiet-fact-row">
                <dt>{t.sizeLabel}</dt>
                <dd>{t.sizeVal}</dd>
              </div>
              <div className="quiet-fact-row">
                <dt>{t.uniformityLabel}</dt>
                <dd>{t.uniformityVal}</dd>
              </div>
            </dl>
          </div>

          <div className="col-6 story-visual">
            <div className="stage-transparent grinder-machine" id="anchor-grinder" />
          </div>
        </div>
      </Container>
    </section>
  );
}
