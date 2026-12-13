import { useEffect, useRef, useState } from "react";
import { drawCoffeeBag } from "../choreography/engine";
import { BRAND_CONFIG, PRODUCT_FORMATS, type ProductFormat } from "../data/catalog";
import { TRANSLATIONS, type Lang } from "../data/translations";

interface CollectionSectionProps {
  lang: Lang;
  onAddToCart: (name: string, price: number) => void;
}

function MiniBagCanvas({ bag }: { bag: ProductFormat }) {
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
  const currency = lang === "ar" ? BRAND_CONFIG.currencyAr : BRAND_CONFIG.currency;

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
          <div className="chapter-marker">
            <span className="chapter-roman">VI</span>
            <span className="chapter-rule" />
            <span className="chapter-label">{t.eyebrow}</span>
          </div>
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
                left: lang === "ar" ? 335 : -335,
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
                left: lang === "ar" ? -335 : 335,
                behavior: "smooth",
              })
            }
          >
            {lang === "ar" ? "←" : "→"}
          </button>
        </div>
      </div>

      <div className="products-track" id="productsTrack" ref={trackRef}>
        {/* Card 01: Hero Docking Slot for Scroll Choreography */}
        <article className="product-card hero-slot">
          <div>
            <div className="product-visual-slot" id="anchor-product-slot">
              <span className="slot-tag">{t.liveBadge}</span>
            </div>
            <div className="product-meta">{t.heroMeta}</div>
            <h3 className="product-name">{t.heroName}</h3>
            <p className="product-notes">{t.heroNotes}</p>
          </div>
          <div className="product-footer">
            <span className="product-price">{t.pricePending}</span>
            <button type="button" className="add-btn" disabled>
              {t.awaitingApproval}
            </button>
          </div>
        </article>

        {PRODUCT_FORMATS.map((fmt) => {
          const name = lang === "ar" ? fmt.nameAr : fmt.nameEn;
          const meta = lang === "ar" ? fmt.metaAr : fmt.metaEn;
          const notes = lang === "ar" ? fmt.notesAr : fmt.notesEn;
          const isOrderable = fmt.approvedForSale && fmt.priceEgp !== null;

          return (
            <article className="product-card" key={fmt.id}>
              <div>
                <div
                  className="product-visual-slot"
                  data-bag-color={fmt.bagColor}
                  data-label-color={fmt.labelColor}
                  data-code={fmt.code}
                >
                  {fmt.isDesignReference && <span className="slot-tag">{t.designRefBadge}</span>}
                  <span className="weight-stamp">{fmt.weightGrams}g</span>
                  <MiniBagCanvas bag={fmt} />
                </div>
                <div className="product-meta">{meta}</div>
                <h3 className="product-name">{name}</h3>
                <p className="product-notes">{notes}</p>
              </div>
              <div className="product-footer">
                <span className="product-price">
                  {isOrderable && fmt.priceEgp !== null
                    ? `${fmt.priceEgp.toFixed(0)} ${currency}`
                    : t.pricePending}
                </span>
                {isOrderable && fmt.priceEgp !== null ? (
                  <button
                    type="button"
                    className="add-btn"
                    onClick={() => handleAdd(name, fmt.priceEgp!)}
                  >
                    {recentlyAdded === name ? t.addedBtn : t.addBtn}
                  </button>
                ) : (
                  <button type="button" className="add-btn" disabled>
                    {t.awaitingApproval}
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
