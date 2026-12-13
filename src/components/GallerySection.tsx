import { useEffect, useState } from "react";
import { GALLERY_ITEMS, type GalleryItem } from "../data/catalog";
import { TRANSLATIONS, type Lang } from "../data/translations";

export default function GallerySection({ lang }: { lang: Lang }) {
  const [galleryFilter, setGalleryFilter] = useState<"all" | "origin" | "roast" | "brew">("all");
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);
  const t = TRANSLATIONS[lang].gallery;

  useEffect(() => {
    if (!lightboxItem) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxItem(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxItem]);

  return (
    <>
      <section className="light-section" id="gallery">
        <div className="gallery-header">
          <div>
            <div className="chapter-marker">
              <span className="chapter-roman">VIII</span>
              <span className="chapter-rule" />
              <span className="chapter-label">{t.eyebrow}</span>
            </div>
            <h2 className="stage-title" style={{ marginBottom: 0 }}>
              {t.titleStart}
              <em>{t.titleEm}</em>
            </h2>
          </div>

          <div className="gallery-filters" id="galleryFilters">
            {t.filters.map((f) => (
              <button
                key={f.id}
                type="button"
                className={`filter-tab ${galleryFilter === f.id ? "active" : ""}`}
                onClick={() => setGalleryFilter(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="gallery-grid" id="galleryGrid">
          {GALLERY_ITEMS.filter(
            (item) => galleryFilter === "all" || item.category === galleryFilter
          ).map((item) => (
            <article
              key={item.title}
              className={`gallery-item ${item.span}`}
              onClick={() => setLightboxItem(item)}
            >
              <img
                src={item.image}
                alt={item.alt}
                onError={(e) => {
                  e.currentTarget.src = item.fallback;
                }}
              />
              <div className="gallery-caption">
                <span className="gallery-tag">{item.tag}</span>
                <h4>{item.heading}</h4>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Gallery Lightbox Modal */}
      <div
        className={`lightbox-modal ${lightboxItem ? "open" : ""}`}
        id="galleryLightbox"
        aria-hidden={!lightboxItem}
        onClick={(e) => {
          if (e.target === e.currentTarget) setLightboxItem(null);
        }}
      >
        <div className="lightbox-content">
          <button
            type="button"
            className="lightbox-close"
            id="closeLightboxBtn"
            aria-label="Close Preview"
            onClick={() => setLightboxItem(null)}
          >
            ✕
          </button>
          {lightboxItem && (
            <img id="lightboxImg" src={lightboxItem.image} alt={lightboxItem.alt} />
          )}
          <div className="lightbox-info">
            <div>
              <h3 id="lightboxTitle" style={{ fontSize: "1.65rem", margin: "0 0 0.3rem" }}>
                {lightboxItem?.title}
              </h3>
              <p
                id="lightboxDesc"
                style={{ fontSize: "0.9rem", color: "var(--color-muted)", margin: 0 }}
              >
                {lightboxItem?.desc}
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
