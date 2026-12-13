import { TRANSLATIONS, type Lang } from "../data/translations";
import Container from "./ui/Container";
import SectionBackground from "./ui/SectionBackground";
import SectionHeading from "./ui/SectionHeading";

export default function PackagingSection({ lang }: { lang: Lang }) {
  const t = TRANSLATIONS[lang].packaging;

  return (
    <section className="packaging-band panel-band" id="packaging">
      <SectionBackground sectionId="packaging" variant="panel" />
      <Container>
        <div className="section-panel section-panel--background">
          <SectionHeading
            numeral="IV"
            eyebrow={t.eyebrow}
            titleStart={t.titleStart}
            titleEm={t.titleEm}
            description={t.desc}
            align="center"
          />

          <div className="packaging-grid">
            <ul className="seal-checklist">
              {t.checks.map((item, idx) => (
                <li key={item}>
                  <span className="seal-index">0{idx + 1}</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="stage-frame bag-station" id="anchor-bag-fill">
              <span className="stage-caption">{t.caption}</span>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
