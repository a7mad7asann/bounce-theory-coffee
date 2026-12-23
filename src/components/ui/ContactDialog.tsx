import type { Ref } from "react";
import { useLanguage } from "../../LanguageProvider";
import { contactNumber as envContact, facebook as envFb, instagram as envIg } from "../../data/contact";
import { useSiteSettings, useWebsiteContent } from "../../contexts/StorefrontProvider";

export default function ContactDialog({ ref }: { ref: Ref<HTMLDialogElement> }) {
  const { t, isEnglish } = useLanguage();
  const settings = useSiteSettings();
  const { systemMessages } = useWebsiteContent();
  const message = t("أهلًا سُكون، عندي استفسار عن القهوة.");
  const socialClass = "flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[#AC5725]/35 text-sm font-semibold hover:bg-[#F6E9D8]";

  const rawNum = (settings.whatsappNumber || envContact || "")
    .replace(/[٠-٩]/g, (digit: string) => String(digit.charCodeAt(0) - 1632))
    .replace(/[\s()-]/g, "")
    .replace(/^(\+|00)/, "");
  const normalizedNum = /^01[0125]\d{8}$/.test(rawNum) ? "20" + rawNum.slice(1) : rawNum;
  const contactNumber = /^[1-9]\d{7,14}$/.test(normalizedNum) ? normalizedNum : "";
  const waUrl = "https://wa.me/" + contactNumber + "?text=" + encodeURIComponent(message);
  const facebook = settings.facebookUrl || envFb;
  const instagram = settings.instagramUrl || envIg;
  const loc = (v: { ar: string; en: string }) => (isEnglish ? v.en || v.ar : v.ar);

  return (
    <dialog ref={ref} id="contact-dialog" aria-labelledby="contact-title" data-lenis-prevent
      onClick={event => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
      className="fixed inset-0 mx-auto mt-auto mb-0 max-h-[90dvh] w-full max-w-md overflow-y-auto overscroll-contain rounded-t-3xl bg-[#FFF8EE] text-[#43200E] shadow-2xl backdrop:bg-[#261208]/55 backdrop:backdrop-blur-sm sm:my-auto sm:rounded-3xl">
      <div className="relative p-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-center sm:p-8">
        <form method="dialog" className="absolute end-4 top-4">
          <button aria-label={t("إغلاق")} className="grid size-11 place-items-center rounded-xl border border-[#AC5725]/30 hover:bg-[#F6E9D8]">
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path strokeLinecap="round" d="M5 5l14 14M19 5 5 19" />
            </svg>
          </button>
        </form>
        <img loading="lazy" src="/sokoon/Sokoon-Branch.svg" alt="" className="mx-auto h-12" />
        <h2 id="contact-title" className="mt-3 text-3xl font-bold">{loc(systemMessages.contactDialogTitle)}</h2>
        <p className="mt-2 text-sm text-[#704E3A]">{loc(systemMessages.contactDialogDescription)}</p>
        <a href={waUrl} target="_blank" rel="noopener noreferrer"
          className="mt-6 flex min-h-14 items-center justify-center gap-3 rounded-xl bg-[#43200E] font-bold text-[#FFF5E7] hover:bg-[#673219]">
          <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 11.5a9 9 0 0 1-13 8L3 21l1.5-5A9 9 0 1 1 21 11.5ZM8 12h.1m3.9 0h.1m3.9 0h.1" />
          </svg>
          {loc(systemMessages.contactWhatsappCta)}
        </a>
        {contactNumber && (
          <a href={`tel:+${contactNumber}`} className="mt-3 flex min-h-14 flex-wrap items-center justify-center gap-x-3 rounded-xl border border-[#AC5725]/45 font-bold hover:bg-[#F6E9D8]">
            {t("اتصل بنا")}
            <bdi dir="ltr" className="text-sm font-semibold">+{contactNumber}</bdi>
          </a>
        )}
        <div className="mt-5 grid grid-cols-2 gap-3 border-t border-[#AC5725]/20 pt-5">
          <a href={facebook ?? "https://www.facebook.com/"} target="_blank" rel="noopener noreferrer" className={socialClass}>
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="currentColor">
              <path d="M15 3h-3a4 4 0 0 0-4 4v3H5v4h3v7h4v-7h3l1-4h-4V7a1 1 0 0 1 1-1h3V3Z" />
            </svg>
            {t("فيسبوك")}
          </a>
          <a href={instagram ?? "https://www.instagram.com/"} target="_blank" rel="noopener noreferrer" className={socialClass}>
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8">
              <rect x="3" y="3" width="18" height="18" rx="5" />
              <circle cx="12" cy="12" r="4" />
              <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" />
            </svg>
            {t("إنستجرام")}
          </a>
        </div>
      </div>
    </dialog>
  );
}
