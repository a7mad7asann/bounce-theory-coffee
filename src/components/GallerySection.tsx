import { GALLERY_ITEMS } from "../data/catalog";
import { TRANSLATIONS, type Lang } from "../data/translations";

export default function GallerySection({ lang }: { lang: Lang }) {
  const t = TRANSLATIONS[lang].gallery;

  return (
    <section className="pad" id="gallery">
      <div className="wrap r">
        <div className="head">
          <h2>{t.title}</h2>
        </div>
        <div className="gal">
          {GALLERY_ITEMS.map((item) => (
            <figure className={item.gridClass} key={item.gridClass}>
              <img
                src={item.image}
                alt={lang === "ar" ? item.altAr : item.alt}
                loading="lazy"
                decoding="async"
              />
              <figcaption>
                {lang === "ar" ? item.captionAr : item.caption}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
