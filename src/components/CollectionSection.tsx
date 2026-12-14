import { useState, type MouseEvent } from "react";
import pillowImg from "../assets/products/pillow.jpg";
import standupImg from "../assets/products/standup.jpg";
import { BRAND_CONFIG, PRODUCT_FORMATS } from "../data/catalog";
import { TRANSLATIONS, type Lang } from "../data/translations";
import Button from "./ui/Button";
import Container from "./ui/Container";
import SectionHeading from "./ui/SectionHeading";

interface CollectionSectionProps {
  lang: Lang;
  onAddToCart: (name: string, price: number) => void;
}

const SCALE_HEIGHTS: Record<number, number> = {
  10: 28,
  50: 42,
  100: 54,
  125: 66,
  250: 84,
};

const PACK_X_POSITIONS: Record<number, number> = {
  10: 15,
  50: 30,
  100: 47,
  125: 63,
  250: 81,
};

export default function CollectionSection({ lang, onAddToCart }: CollectionSectionProps) {
  const [packStyle, setPackStyle] = useState<"standup" | "pillow" | "compare">("standup");
  const [compareSplit, setCompareSplit] = useState(50);
  const [selectedId, setSelectedId] = useState<string>(PRODUCT_FORMATS[2].id);
  const [recentlyAdded, setRecentlyAdded] = useState<string | null>(null);
  const [tilt, setTilt] = useState<{ rx: number; ry: number }>({ rx: 0, ry: 0 });

  const t = TRANSLATIONS[lang].collection;
  const originT = TRANSLATIONS[lang].origin;
  const footerT = TRANSLATIONS[lang].footer;
  const currency = lang === "ar" ? BRAND_CONFIG.currencyAr : BRAND_CONFIG.currency;
  const groupPhoto = packStyle === "pillow" ? pillowImg : standupImg;
  const groupAlt =
    packStyle === "pillow"
      ? t.pillowTab
      : packStyle === "compare"
        ? t.compareTab
        : t.standupTab;

  const selectedFmt =
    PRODUCT_FORMATS.find((item) => item.id === selectedId) ?? PRODUCT_FORMATS[0];
  const selectedName = lang === "ar" ? selectedFmt.nameAr : selectedFmt.nameEn;
  const selectedNotes = lang === "ar" ? selectedFmt.notesAr : selectedFmt.notesEn;
  const selectedDim =
    packStyle === "pillow"
      ? lang === "ar"
        ? selectedFmt.pillowDimAr
        : selectedFmt.pillowDimEn
      : lang === "ar"
        ? `${selectedFmt.standupDimAr} · ${selectedFmt.gussetAr}`
        : `${selectedFmt.standupDimEn} · ${selectedFmt.gussetEn}`;
  const isOrderable = selectedFmt.approvedForSale && selectedFmt.priceEgp !== null;
  const pointerLeftPct = PACK_X_POSITIONS[selectedFmt.weightGrams] ?? 50;

  const waHref = BRAND_CONFIG.whatsappNumber
    ? `https://wa.me/${BRAND_CONFIG.whatsappNumber}`
    : `https://wa.me/?text=${encodeURIComponent(
        lang === "ar"
          ? `مرحباً ${BRAND_CONFIG.nameAr}، أود طلب ${selectedName} (${groupAlt}).`
          : `Hello ${BRAND_CONFIG.nameEn}, I would like to order ${selectedName} (${groupAlt}).`
      )}`;

  const handleAdd = (name: string, price: number) => {
    onAddToCart(name, price);
    setRecentlyAdded(name);
    window.setTimeout(() => {
      setRecentlyAdded((prev) => (prev === name ? null : prev));
    }, 1200);
  };

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (packStyle === "compare") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -ny * 5, ry: nx * 6 });
  };

  return (
    <section className="collection-band" id="collection">
      <Container>
        <div className="collection-header">
          <SectionHeading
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
            <button
              type="button"
              role="tab"
              aria-selected={packStyle === "compare"}
              className={`pack-toggle-btn ${packStyle === "compare" ? "active" : ""}`}
              onClick={() => {
                setTilt({ rx: 0, ry: 0 });
                setPackStyle("compare");
              }}
            >
              {t.compareTab}
            </button>
          </div>
        </div>

        <div
          className="collection-showcase tilt-3d-wrap"
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
          style={{
            transform: `perspective(1200px) rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg)`,
          }}
        >
          {packStyle === "compare" ? (
            <div className="compare-stage">
              <img
                src={pillowImg}
                alt={t.pillowTab}
                className="collection-group-photo"
                loading="lazy"
                decoding="async"
              />
              <div
                className="compare-overlay-layer"
                style={{ clipPath: `inset(0 ${100 - compareSplit}% 0 0)` }}
              >
                <img
                  src={standupImg}
                  alt={t.standupTab}
                  className="collection-group-photo"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <div
                className="compare-divider-line"
                style={{ left: `${compareSplit}%` }}
                aria-hidden="true"
              >
                <span className="compare-divider-handle">↔</span>
              </div>
              <input
                type="range"
                min={10}
                max={90}
                value={compareSplit}
                aria-label={t.compareTab}
                className="compare-range-input"
                onChange={(e) => setCompareSplit(Number(e.target.value))}
              />
            </div>
          ) : (
            <img
              key={packStyle}
              src={groupPhoto}
              alt={`${t.heroName} — ${groupAlt}`}
              className="collection-group-photo"
              loading="lazy"
              decoding="async"
            />
          )}

          <div className="pack-pointer-track" aria-hidden="true">
            <span
              className="pack-pointer-dot"
              style={{ left: `${pointerLeftPct}%` }}
            />
          </div>
        </div>

        <div className="weights-label-row" role="listbox" aria-label={t.weightsLabel}>
          {PRODUCT_FORMATS.map((fmt) => {
            const isSelected = fmt.id === selectedFmt.id;
            const barH = SCALE_HEIGHTS[fmt.weightGrams] ?? 48;
            return (
              <button
                type="button"
                key={fmt.id}
                role="option"
                aria-selected={isSelected}
                className={`weight-tab-btn ${isSelected ? "selected" : ""}`}
                onClick={() => setSelectedId(fmt.id)}
              >
                <span
                  className="weight-scale-bar"
                  style={{ height: `${barH}px` }}
                  aria-hidden="true"
                />
                <span>{fmt.weightGrams}g</span>
              </button>
            );
          })}
        </div>

        <div className="shelf-detail-panel">
          <div className="shelf-detail-info">
            <div className="roast-notched-badge">{originT.badge}</div>
            <h3 className="shelf-detail-title">
              {selectedName} · {groupAlt}
            </h3>
            <p className="shelf-detail-dim">{selectedDim}</p>
            <p className="shelf-detail-notes">{selectedNotes}</p>
          </div>

          <div className="shelf-detail-action">
            {isOrderable && selectedFmt.priceEgp !== null && (
              <div className="shelf-detail-price">
                {selectedFmt.priceEgp.toFixed(0)} {currency}
              </div>
            )}
            {isOrderable && selectedFmt.priceEgp !== null ? (
              <button
                type="button"
                className="btn-primary"
                onClick={() => handleAdd(selectedName, selectedFmt.priceEgp!)}
              >
                {recentlyAdded === selectedName ? t.addedBtn : t.addBtn}
              </button>
            ) : (
              <Button
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                variant="primary"
              >
                {footerT.whatsappBtn}
              </Button>
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}
