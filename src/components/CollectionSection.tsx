import { useState } from "react";
import {
  BRAND_CONFIG,
  PACK_CUTOUTS,
  PACK_HEIGHT_RATIO,
  PRODUCT_FORMATS,
  type PackKind,
  type WeightGrams,
} from "../data/catalog";
import { TRANSLATIONS, type Lang } from "../data/translations";

interface CollectionSectionProps {
  lang: Lang;
  onAddToCart: (name: string, price: number) => void;
}

export default function CollectionSection({ lang }: CollectionSectionProps) {
  const [kind, setKind] = useState<PackKind>("standup");
  const [weight, setWeight] = useState<WeightGrams>(250);

  const t = TRANSLATIONS[lang].shop;
  const selectedFmt =
    PRODUCT_FORMATS.find((item) => item.weightGrams === weight) ?? PRODUCT_FORMATS[4];

  const packTitle =
    kind === "standup"
      ? lang === "ar"
        ? selectedFmt.standupTitleAr
        : selectedFmt.standupTitleEn
      : lang === "ar"
        ? selectedFmt.pillowTitleAr
        : selectedFmt.pillowTitleEn;

  const ingredientsText =
    kind === "standup" ? t.standupIngredients : t.pillowIngredients;

  const kindLabel = kind === "standup" ? t.standupTab : t.pillowTab;

  const waHref = BRAND_CONFIG.whatsappNumber
    ? `https://wa.me/${BRAND_CONFIG.whatsappNumber}`
    : `https://wa.me/?text=${encodeURIComponent(
        lang === "ar"
          ? `مرحباً ${BRAND_CONFIG.nameAr}، أود طلب ${packTitle} ${weight}g (${kindLabel}).`
          : `Hello ${BRAND_CONFIG.nameEn}, I would like to order ${packTitle} ${weight}g (${kindLabel}).`
      )}`;

  return (
    <section className="pad shop" id="shop">
      <div className="wrap r">
        <div className="head">
          <h2>{t.title}</h2>
          <div className="tabs" role="tablist" aria-label={t.title}>
            <button
              type="button"
              role="tab"
              aria-selected={kind === "standup"}
              aria-pressed={kind === "standup"}
              onClick={() => setKind("standup")}
            >
              {t.standupTab}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={kind === "pillow"}
              aria-pressed={kind === "pillow"}
              onClick={() => setKind("pillow")}
            >
              {t.pillowTab}
            </button>
          </div>
        </div>

        <div className="stage">
          <div className="shelf" id="shelf" role="listbox" aria-label={t.title}>
            {PRODUCT_FORMATS.map((fmt) => {
              const g = fmt.weightGrams;
              const isSelected = g === weight;
              const ratio = PACK_HEIGHT_RATIO[g];
              const imgSrc = PACK_CUTOUTS[kind][g];

              return (
                <button
                  type="button"
                  key={fmt.id}
                  role="option"
                  aria-selected={isSelected}
                  aria-pressed={isSelected}
                  id={isSelected ? "anchor-product-slot" : undefined}
                  onClick={() => setWeight(g)}
                >
                  <img
                    src={imgSrc}
                    alt={`${BRAND_CONFIG.nameAr} ${g}g`}
                    style={{
                      height: `min(${(ratio * 44).toFixed(2)}vw, ${Math.round(ratio * 400)}px)`,
                    }}
                    loading="lazy"
                    decoding="async"
                  />
                  <span>
                    <bdi>{g}g</bdi>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="detail">
          <div>
            <span className="label">{t.label}</span>
            <b id="dt">
              {packTitle} <bdi>{weight}g</bdi>
            </b>
            <span id="dd">{ingredientsText}</span>
          </div>
          <a
            className="btn"
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            id="wa"
          >
            {t.orderPrefix} <bdi>{weight}g</bdi> {t.orderSuffix}
          </a>
        </div>
      </div>
    </section>
  );
}
