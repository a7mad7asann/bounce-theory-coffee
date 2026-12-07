import { TRANSLATIONS, type Lang } from "../data/translations";

export default function PackagingSection({ lang }: { lang: Lang }) {
  const t = TRANSLATIONS[lang].packaging;

  return (
    <section className="story-stage reverse" id="packaging">
      <div className="stage-copy">
        <div className="eyebrow">{t.eyebrow}</div>
        <h2 className="stage-title">
          {t.titleStart}
          <em>{t.titleEm}</em>
        </h2>
        <p className="stage-desc">{t.desc}</p>

        <ul className="seal-checklist">
          {t.checks.map((item) => (
            <li key={item}>
              <span className="seal-dot" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="stage-anchor-wrap">
        <div className="anchor-portal bag-station" id="anchor-bag-fill">
          <span className="portal-caption">{t.caption}</span>
        </div>
      </div>
    </section>
  );
}
