import { useLanguage } from "../../LanguageProvider";
import { instagram as envInstagram, facebook as envFacebook } from "../../data/contact";
import { usePublishedSections, useSiteSettings, useWebsiteContent } from "../../contexts/StorefrontProvider";

export default function Footer({ onScrollTo }: { onScrollTo?: (selector: string) => void }) {
  const { t, isEnglish } = useLanguage();
  const { footer } = useWebsiteContent();
  const settings = useSiteSettings();
  const publishedSections = usePublishedSections();
  const enabledAnchors = new Set(publishedSections.map((s) => s.anchorId));

  const visibleLinks = footer.links.filter((link) => {
    if (!link.enabled) return false;
    if (link.href.startsWith("#")) return enabledAnchors.has(link.href.slice(1));
    return true;
  });

  const instagram = settings.instagramUrl || envInstagram;
  const facebook = settings.facebookUrl || envFacebook;
  const tiktok = settings.tiktokUrl || "";
  const youtube = settings.youtubeUrl || "";

  const navigate = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (!onScrollTo || event.ctrlKey || event.metaKey || event.shiftKey || !event.currentTarget.hash) return;
    event.preventDefault();
    onScrollTo(event.currentTarget.hash);
  };

  const socialStyle = "grid size-10 place-items-center rounded-xl border border-[#D9A88A]/45 hover:bg-[#FFF5E7] hover:text-[#43200E]";
  const labelFor = (v: { ar: string; en: string }) => (isEnglish ? v.en || v.ar : v.ar);

  return (
    <footer id="footer-cta" className="relative isolate overflow-hidden pb-[calc(4rem+env(safe-area-inset-bottom))] bg-[#36190E] text-[#FFF5E7]">
      <img loading="lazy" width="320" height="240" src="/sokoon/Sokoon-Branch.svg" alt="" aria-hidden="true"
        className="pointer-events-none absolute -top-14 -start-16 -z-10 w-96 -rotate-12 opacity-[0.16]" />
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col items-center justify-between gap-5 py-7 lg:flex-row lg:py-9">
          {footer.showLogo && (
            <a href="#hero" onClick={navigate} aria-label={t("سُكون، العودة للبداية")}>
              <img width="720" height="240" src={footer.logoUrl || "/sokoon/Sokoon-Header.svg"} alt={t("سُكون")} className="w-40 brightness-0 invert lg:w-48" />
            </a>
          )}

          {footer.showLinks && visibleLinks.length > 0 && (
            <nav aria-label={t("روابط أسفل الصفحة")} className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-sm font-semibold sm:gap-x-8 sm:text-base">
              {visibleLinks.map((link) => (
                <a key={link.id} href={link.href} onClick={navigate} className="py-2 hover:text-[#F2C66D]">
                  {labelFor(link.label)}
                </a>
              ))}
            </nav>
          )}

          {footer.showSocials && (instagram || facebook || tiktok || youtube) && (
            <div className="flex items-center gap-2">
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
              {tiktok && <a href={tiktok} target="_blank" rel="noopener noreferrer" aria-label="TikTok" className={socialStyle}>
                <svg viewBox="0 0 24 24" className="size-5" fill="currentColor">
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1 0-5.78c.31 0 .61.05.9.14V9.01a6.34 6.34 0 0 0-.9-.07A6.34 6.34 0 1 0 15.83 15V8.37a8.18 8.18 0 0 0 4.76 1.52V6.47a4.8 4.8 0 0 1-1 .22Z" />
                </svg>
              </a>}
              {youtube && <a href={youtube} target="_blank" rel="noopener noreferrer" aria-label="YouTube" className={socialStyle}>
                <svg viewBox="0 0 24 24" className="size-5" fill="currentColor">
                  <path d="M23 12s0-3.85-.49-5.71a3 3 0 0 0-2.11-2.12C18.54 3.68 12 3.68 12 3.68s-6.54 0-8.4.49a3 3 0 0 0-2.11 2.12C1 8.15 1 12 1 12s0 3.85.49 5.71a3 3 0 0 0 2.11 2.12c1.86.49 8.4.49 8.4.49s6.54 0 8.4-.49a3 3 0 0 0 2.11-2.12C23 15.85 23 12 23 12ZM9.75 15.5V8.5l6 3.5-6 3.5Z" />
                </svg>
              </a>}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-[#D9A88A]/30 py-4 text-xs text-[#E9CEB9] sm:pe-16 sm:text-sm">
          <p>© {new Date().getFullYear()} {labelFor(footer.copyrightText)}</p>
          <span className="hidden sm:block">{labelFor(footer.originBadge)}</span>
        </div>
      </div>
    </footer>
  );
}
