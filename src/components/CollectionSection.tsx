import { useEffect, useRef, useState } from "react";
import pillowImg from "../assets/products/pillow.jpg";
import standupImg from "../assets/products/standup.jpg";
import { drawCoffeeBag } from "../choreography/engine";
import { BRAND_CONFIG, PRODUCT_FORMATS, type ProductFormat } from "../data/catalog";
import { TRANSLATIONS, type Lang } from "../data/translations";
import Container from "./ui/Container";
import SectionBackground from "./ui/SectionBackground";
import SectionHeading from "./ui/SectionHeading";

const singlePackImages = import.meta.glob("../assets/products/single/*.{webp,jpg,jpeg,png}", {
  eager: true,
  import: "default",
}) as Record<string, string>;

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
  const [packStyle, setPackStyle] = useState<"standup" | "pillow">("standup");
  const [recentlyAdded, setRecentlyAdded] = useState<string | null>(null);
  const t = TRANSLATIONS[lang].collection;
  const currency = lang === "ar" ? BRAND_CONFIG.currencyAr : BRAND_CONFIG.currency;
  const groupPhoto = packStyle === "standup" ? standupImg : pillowImg;
  const groupAlt = packStyle === "standup" ? t.standupTab : t.pillowTab;

  const handleAdd = (name: string, price: number) => {
    onAddToCart(name, price);
    setRecentlyAdded(name);
    window.setTimeout(() => {
      setRecentlyAdded((prev) => (prev === name ? null : prev));
    }, 1200);
  };

  return (
    <section className="collection-band panel-band" id="collection">
      <SectionBackground sectionId="collection" variant="panel" />
      <Container>
        <div className="section-panel">
          <div className="collection-header">
            <SectionHeading
              numeral="VI"
              eyebrow={t.eyebrow}
              titleStart={t.titleStart}
              titleEm={t.titleEm}
            />

            <div className="pack-style-toggle" role="tablist" aria-label={t.eyebrow}>
              <button
                type="button"
                role="tab"
                aria-selected={packStyle === "standup"}
                className={`pack-toggle-btn ${packStyle === "standup" ? "active" : ""}`}
                onClick={() => setPackStyle("standup")}
              >
                {t.standupTab}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={packStyle === "pillow"}
                className={`pack-toggle-btn ${packStyle === "pillow" ? "active" : ""}`}
                onClick={() => setPackStyle("pillow")}
              >
                {t.pillowTab}
              </button>
            </div>
          </div>

          <div className="collection-showcase">
            <img
              src={groupPhoto}
              alt={`${t.heroName} — ${groupAlt}`}
              className="collection-group-photo"
              loading="lazy"
              decoding="async"
            />
            <p className="collection-weights-summary">{t.weightsLabel}</p>
          </div>

          <div className="products-grid" id="productsTrack">
            {PRODUCT_FORMATS.map((fmt, index) => {
              const name = lang === "ar" ? fmt.nameAr : fmt.nameEn;
              const isOrderable = fmt.approvedForSale && fmt.priceEgp !== null;
              const singleImg =
                singlePackImages[`../assets/products/single/${packStyle}-${fmt.weightGrams}g.webp`] ||
                singlePackImages[`../assets/products/single/${packStyle}-${fmt.weightGrams}g.jpg`] ||
                singlePackImages[`../assets/products/single/${fmt.weightGrams}g.webp`] ||
                singlePackImages[`../assets/products/single/${fmt.weightGrams}g.jpg`];

              return (
                <article
                  className={`product-card ${index === 0 ? "hero-slot" : ""}`}
                  key={fmt.id}
                >
                  <div>
                    <div
                      className="product-visual-slot"
                      id={index === 0 ? "anchor-product-slot" : undefined}
                      data-bag-color={fmt.bagColor}
                      data-label-color={fmt.labelColor}
                      data-code={fmt.code}
                    >
                      {singleImg ? (
                        <img
                          src={singleImg}
                          alt={name}
                          className="single-pack-img"
                          loading="lazy"
                          decoding="async"
                        />
                      ) : (
                        <MiniBagCanvas bag={fmt} />
                      )}
                    </div>
                    <h3 className="product-name">{name}</h3>
                    <div className="product-weight">{fmt.weightGrams}g</div>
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
        </div>
      </Container>
    </section>
  );
}
