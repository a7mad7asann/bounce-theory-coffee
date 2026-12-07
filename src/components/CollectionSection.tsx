import { useEffect, useRef, useState } from "react";
import { drawCoffeeBag } from "../choreography/engine";
import { MINI_BAGS, type MiniBag } from "../data/catalog";
import { TRANSLATIONS, type Lang } from "../data/translations";

interface CollectionSectionProps {
  lang: Lang;
  onAddToCart: (name: string, price: number) => void;
}

function MiniBagCanvas({ bag }: { bag: MiniBag }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawCoffeeBag(ctx, 100, 114, 0.84, -0.03, {
      bagColor: bag.bagColor,
      labelColor: bag.labelColor,
      code: bag.code,
    });
  }, [bag.bagColor, bag.labelColor, bag.code]);

  return <canvas className="mini-bag-canvas" ref={canvasRef} width={200} height={220} />;
}

export default function CollectionSection({ lang, onAddToCart }: CollectionSectionProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [recentlyAdded, setRecentlyAdded] = useState<string | null>(null);
  const t = TRANSLATIONS[lang].collection;

  const handleAdd = (name: string, price: number) => {
    onAddToCart(name, price);
    setRecentlyAdded(name);
    window.setTimeout(() => {
      setRecentlyAdded((prev) => (prev === name ? null : prev));
    }, 1200);
  };

  return (
    <section id="collection">
      <div className="collection-header">
        <div>
          <div className="eyebrow">{t.eyebrow}</div>
          <h2 className="stage-title" style={{ marginBottom: 0 }}>
            {t.titleStart}
            <em>{t.titleEm}</em>
          </h2>
        </div>
        <div className="slider-controls">
          <button
            type="button"
            className="slider-btn"
            id="slidePrev"
            aria-label="Previous Roast"
            onClick={() =>
              trackRef.current?.scrollBy({
                left: lang === "ar" ? 320 : -320,
                behavior: "smooth",
              })
            }
          >
            {lang === "ar" ? "→" : "←"}
          </button>
          <button
            type="button"
            className="slider-btn"
            id="slideNext"
            aria-label="Next Roast"
            onClick={() =>
              trackRef.current?.scrollBy({
                left: lang === "ar" ? -320 : 320,
                behavior: "smooth",
              })
            }
          >
            {lang === "ar" ? "←" : "→"}
          </button>
        </div>
      </div>

      <div className="products-track" id="productsTrack" ref={trackRef}>
        {/* Card 01: Hero Docking Slot */}
        <article className="product-card hero-slot">
          <div>
            <div className="product-visual-slot" id="anchor-product-slot">
              <span className="slot-badge">{t.liveBadge}</span>
            </div>
            <div className="product-meta">{t.heroMeta}</div>
            <h3 className="product-name">{t.heroName}</h3>
            <p className="product-notes">{t.heroNotes}</p>
          </div>
          <div className="product-footer">
            <span className="product-price">$24.00</span>
            <button
              type="button"
              className="add-btn"
              onClick={() => handleAdd("Theory No. 01 — Velvet", 24)}
            >
              {recentlyAdded === "Theory No. 01 — Velvet" ? t.addedBtn : t.addBtn}
            </button>
          </div>
        </article>

        {MINI_BAGS.map((bag) => (
          <article className="product-card" key={bag.id}>
            <div>
              <div
                className="product-visual-slot"
                data-bag-color={bag.bagColor}
                data-label-color={bag.labelColor}
                data-code={bag.code}
              >
                <MiniBagCanvas bag={bag} />
              </div>
              <div className="product-meta">{bag.meta}</div>
              <h3 className="product-name">{bag.name}</h3>
              <p className="product-notes">{bag.notes}</p>
            </div>
            <div className="product-footer">
              <span className="product-price">${bag.price.toFixed(2)}</span>
              <button
                type="button"
                className="add-btn"
                onClick={() => handleAdd(bag.name, bag.price)}
              >
                {recentlyAdded === bag.name ? t.addedBtn : t.addBtn}
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
