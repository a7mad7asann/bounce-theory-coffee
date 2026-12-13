import { TRANSLATIONS, type Lang } from "../data/translations";
import Container from "./ui/Container";
import SectionBackground from "./ui/SectionBackground";

export default function AnatomySection({ lang }: { lang: Lang }) {
  const t = TRANSLATIONS[lang].anatomy;

  return (
    <section className="anatomy-band dark-band" id="anatomy">
      <SectionBackground sectionId="anatomy" variant="dark" />
      <Container>
        <div className="anatomy-grid">
          <div className="stage-frame bag-showcase-dock" id="anchor-bag-anatomy">
            <span className="stage-caption">{t.caption}</span>
          </div>

          <div className="anatomy-specs-grid">
            {t.cards.map((card, idx) => (
              <div className="benefit-card" data-benefit={idx} key={card.eyebrow}>
                <div className="benefit-card-top">
                  <span className="benefit-tag">{card.eyebrow}</span>
                  <span className="benefit-num">0{idx + 1}</span>
                </div>
                <h4>{card.title}</h4>
                <p>{card.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
