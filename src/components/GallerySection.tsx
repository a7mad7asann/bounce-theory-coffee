import { useEffect, useState } from "react";
import { GALLERY_ITEMS, type GalleryItem } from "../data/catalog";
import { TRANSLATIONS, type Lang } from "../data/translations";
import Container from "./ui/Container";
import SectionBackground from "./ui/SectionBackground";
import SectionHeading from "./ui/SectionHeading";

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
      <section className="gallery-band panel-band" id="gallery">
        <SectionBackground sectionId="gallery" variant="panel" />
        <Container>
          <div className="section-panel section-panel--background">
            <div className="gallery-header">
              <SectionHeading
                numeral="VIII"
                eyebrow={t.eyebrow}
                titleStart={t.titleStart}
                titleEm={t.titleEm}
              />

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
              ).map((item) => {
                const heading = lang === "ar" ? item.headingAr : item.heading;
                const tag = lang === "ar" ? item.tagAr : item.tag;
                const alt = lang === "ar" ? item.altAr : item.alt;
                const title = lang === "ar" ? item.titleAr : item.title;

                return (
                  <article key={item.title} className={`gallery-item ${item.span}`}>
                    <button
                      type="button"
                      className="gallery-item-btn"
                      onClick={() => setLightboxItem(item)}
                      aria-label={title}
                    >
                      <div className="gallery-media">
                        <img src={item.image} alt={alt} loading="lazy" decoding="async" />
                      </div>
                      <div className="gallery-caption">
                        <span className="gallery-tag">{tag}</span>
                        <h4>{heading}</h4>
                      </div>
                    </button>
                  </article>
                );
              })}
            </div>
          </div>
        </Container>
      </section>

      {/* Gallery Lightbox Modal */}
      <div
        className={`lightbox-modal ${lightboxItem ? "open" : ""}`}
        id="galleryLightbox"
        role="dialog"
        aria-modal="true"
        aria-labelledby="lightboxTitle"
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
            <img
              id="lightboxImg"
              src={lightboxItem.image}
              alt={lang === "ar" ? lightboxItem.altAr : lightboxItem.alt}
            />
          )}
          <div className="lightbox-info">
            <h3 id="lightboxTitle" className="lightbox-title">
              {lightboxItem ? (lang === "ar" ? lightboxItem.titleAr : lightboxItem.title) : ""}
            </h3>
            <p id="lightboxDesc" className="lightbox-desc">
              {lightboxItem ? (lang === "ar" ? lightboxItem.descAr : lightboxItem.desc) : ""}
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
