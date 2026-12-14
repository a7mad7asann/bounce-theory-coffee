import { useState } from "react";
import standupImg from "../assets/products/standup.jpg";
import { BRAND_CONFIG } from "../data/catalog";
import { TRANSLATIONS, type Lang } from "../data/translations";
import Container from "./ui/Container";

const HOTSPOTS = [
  { id: 0, x: 89, y: 38, origin: "89% 38%" },
  { id: 1, x: 69, y: 63, origin: "69% 63%" },
  { id: 2, x: 78, y: 18, origin: "78% 18%" },
];

export default function AnatomySection({ lang }: { lang: Lang }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const t = TRANSLATIONS[lang].anatomy;
  const brandName = lang === "ar" ? BRAND_CONFIG.nameAr : BRAND_CONFIG.nameEn;
  const cards = t.cards.slice(0, 3);
  const activeSpot = HOTSPOTS[activeIdx] ?? HOTSPOTS[0];

  const handleSelect = (idx: number) => {
    if (activeIdx === idx) {
      setZoomed((z) => !z);
    } else {
      setActiveIdx(idx);
      setZoomed(true);
    }
  };

  return (
    <section className="anatomy-band dark-band" id="anatomy">
      <Container>
        <div className="grid-12 story-split">
          <div className="col-6 story-visual">
            <div className="anatomy-explorer-frame">
              <div
                className="anatomy-zoom-stage"
                style={{
                  transform: zoomed ? "scale(1.35)" : "scale(1)",
                  transformOrigin: activeSpot.origin,
                }}
              >
                <img
                  src={standupImg}
                  alt={brandName}
                  className="anatomy-explorer-img"
                  loading="lazy"
                  decoding="async"
                />
                {HOTSPOTS.map((spot) => (
                  <button
                    key={spot.id}
                    type="button"
                    className={`anatomy-hotspot ${activeIdx === spot.id ? "active" : ""}`}
                    style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
                    aria-label={cards[spot.id]?.title}
                    onClick={() => handleSelect(spot.id)}
                  >
                    <span className="hotspot-core" />
                  </button>
                ))}
              </div>

              <button
                type="button"
                className="anatomy-zoom-toggle"
                onClick={() => setZoomed((z) => !z)}
              >
                {zoomed ? "1.0x" : "1.35x"}
              </button>
            </div>
          </div>

          <div className="col-6 anatomy-facts-list">
            {cards.map((card, idx) => (
              <button
                type="button"
                className={`benefit-card benefit-card-btn ${activeIdx === idx ? "active-callout" : ""}`}
                data-benefit={idx}
                key={card.title}
                onClick={() => handleSelect(idx)}
              >
                <span className="benefit-index">0{idx + 1}</span>
                <div className="benefit-copy">
                  <h4>{card.title}</h4>
                  <p>{card.desc}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
