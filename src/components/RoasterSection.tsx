import { TRANSLATIONS, type Lang } from "../data/translations";
import Container from "./ui/Container";
import SectionHeading from "./ui/SectionHeading";

export default function RoasterSection({ lang }: { lang: Lang }) {
  const t = TRANSLATIONS[lang].roaster;

  return (
    <section className="roaster-band dark-band" id="roaster">
      <Container>
        <div className="grid-12 story-split">
          <div className="col-6 story-visual">
            <div className="stage-transparent roaster-machine" id="anchor-roaster" />
          </div>

          <div className="col-6 story-copy">
            <SectionHeading
              titleStart={t.titleStart}
              titleEm={t.titleEm}
              description={t.desc}
            />

            <ul className="quiet-facts">
              {t.phases.slice(0, 3).map((phase) => (
                <li key={phase}>{phase}</li>
              ))}
            </ul>
          </div>
        </div>
      </Container>
    </section>
  );
}
