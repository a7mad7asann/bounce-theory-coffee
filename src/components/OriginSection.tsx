import { TRANSLATIONS, type Lang } from "../data/translations";
import Button from "./ui/Button";
import Container from "./ui/Container";
import SectionBackground from "./ui/SectionBackground";
import SectionHeading from "./ui/SectionHeading";

export default function OriginSection({ lang }: { lang: Lang }) {
  const t = TRANSLATIONS[lang].origin;
  const navT = TRANSLATIONS[lang].nav;

  return (
    <section className="origin-hero dark-band" id="origin">
      <SectionBackground sectionId="origin" variant="dark" eager />
      <Container>
        <div className="origin-grid">
          <div className="origin-copy">
            <SectionHeading
              as="h1"
              numeral="I"
              eyebrow={t.eyebrow}
              titleStart={t.titleStart}
              titleEm={t.titleEm}
              description={t.desc}
            />

            <div className="origin-actions">
              <Button href="#roaster" variant="primary">
                <span>{t.cta}</span>
              </Button>
              <a href="#collection" className="text-link">
                {navT.products}
              </a>
            </div>

            <dl className="origin-ledger">
              <div className="origin-ledger-item">
                <dt>{t.elevationLabel}</dt>
                <dd>{t.elevationVal}</dd>
              </div>
              <div className="origin-ledger-item">
                <dt>{t.moistureLabel}</dt>
                <dd>{t.moistureVal}</dd>
              </div>
              <div className="origin-ledger-item">
                <dt>{t.varietalLabel}</dt>
                <dd>{t.varietalVal}</dd>
              </div>
            </dl>
          </div>

          <div className="origin-visual">
            <div className="stage-frame origin-pedestal" id="anchor-origin">
              <span className="stage-caption">{t.caption}</span>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
