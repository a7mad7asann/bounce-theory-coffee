import { useState } from "react";
import { TRANSLATIONS, type Lang } from "../data/translations";
import Container from "./ui/Container";
import SectionHeading from "./ui/SectionHeading";

export default function PackagingSection({ lang }: { lang: Lang }) {
  const [activeLayer, setActiveLayer] = useState(0);
  const t = TRANSLATIONS[lang].packaging;
  const layers = t.checks.slice(0, 3);

  return (
    <section className="packaging-band blush-band" id="packaging">
      <Container>
        <div className="grid-12 story-split">
          <div className="col-6 story-visual">
            <div className="stage-transparent bag-station" id="anchor-bag-fill" />
          </div>

          <div className="col-6 story-copy">
            <SectionHeading
              titleStart={t.titleStart}
              titleEm={t.titleEm}
              description={t.desc}
            />

            <div className="layer-explorer" role="tablist" aria-label={t.titleEm}>
              {layers.map((item, idx) => (
                <button
                  type="button"
                  key={item}
                  role="tab"
                  aria-selected={activeLayer === idx}
                  className={`layer-tab ${activeLayer === idx ? "active" : ""}`}
                  onClick={() => setActiveLayer(idx)}
                >
                  <span className="layer-index">0{idx + 1}</span>
                  <span className="layer-text">{item}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
