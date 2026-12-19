import { useLanguage } from "../../LanguageProvider";

import { instagram, facebook } from "../../data/contact";

const links = [
  ["#hero", "البداية"],
  ["#story", "رحلة البن"],
  ["#products", "المنتجات"],
  ["#ritual", "طريقة التحضير"],
  ["#faq", "الأسئلة الشائعة"],
];

export default function Footer({ onScrollTo }: { onScrollTo?: (selector: string) => void }) {
  const { t } = useLanguage();
  const navigate = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (!onScrollTo || event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    onScrollTo(event.currentTarget.hash);
  };

  const socialStyle = "grid size-10 place-items-center rounded-xl border border-[#D9A88A]/45 hover:bg-[#FFF5E7] hover:text-[#43200E]";

  return (
    <footer id="footer-cta" className="relative isolate overflow-hidden pb-[calc(4rem+env(safe-area-inset-bottom))] bg-[#36190E] text-[#FFF5E7]">
      <img loading="lazy" width="320" height="240" src="/sokoon/Sokoon-Branch.svg" alt="" aria-hidden="true"
        className="pointer-events-none absolute -top-14 -start-16 -z-10 w-96 -rotate-12 opacity-[0.16]" />
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col items-center justify-between gap-5 py-7 lg:flex-row lg:py-9">
          <a href="#hero" onClick={navigate} aria-label={t("سُكون، العودة للبداية")}>
            <img width="720" height="240" src="/sokoon/Sokoon-Header.svg" alt={t("سُكون")} className="w-40 brightness-0 invert lg:w-48" />
          </a>

          <nav aria-label={t("روابط أسفل الصفحة")} className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-sm font-semibold sm:gap-x-8 sm:text-base">
            {links.map(([href, label]) => (
              <a key={href} href={href} onClick={navigate} className="py-2 hover:text-[#F2C66D]">
                {t(label)}
              </a>
            ))}
          </nav>

          {(instagram || facebook) && <div className="flex items-center gap-2">
            {instagram && <a href={instagram} target="_blank" rel="noopener noreferrer" aria-label={t("إنستغرام سُكون")} className={socialStyle}>
              <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8">
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" />
              </svg>
            </a>}
            {facebook && <a href={facebook} target="_blank" rel="noopener noreferrer" aria-label={t("فيسبوك سُكون")} className={socialStyle}>
              <svg viewBox="0 0 24 24" className="size-5" fill="currentColor">
                <path d="M15 3h-3a4 4 0 0 0-4 4v3H5v4h3v7h4v-7h3l1-4h-4V7a1 1 0 0 1 1-1h3V3Z" />
              </svg>
            </a>}
          </div>}
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-[#D9A88A]/30 py-4 text-xs text-[#E9CEB9] sm:pe-16 sm:text-sm">
          <p>© {new Date().getFullYear()} {t("سُكون. جميع الحقوق محفوظة.")}</p>
          <span className="hidden sm:block">{t("صُنع في مصر")}</span>

        </div>
      </div>
    </footer>
  );
}
