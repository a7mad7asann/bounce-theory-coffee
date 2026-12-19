import { useLanguage } from "../../LanguageProvider";
import { reviews } from "../../data/store";

const reasons = [
  ["ثلاث درجات تحميص", "من الفاتح للغامق، اختار الدرجة اللي بتحبها مع كل فنجان.", "M12 21c-6 0-9-5-7-10 1 2 2 3 3 3-1-5 3-7 4-12 7 6 12 19 0 19Z"],
  ["سادة أو محوّج", "استمتع بطعم البن لوحده، أو اختار المحوّج لو بتحب ريحة الحبهان.", "M4 20 17 7M6 18C0 7 14 4 21 3c-1 10-4 20-15 15ZM10 14h5M13 11V8"],
  ["من تلقيمة لربع كيلو", "جرّب خلطة جديدة بتلقيمة 10 جم، أو خُد عبوة أكبر من خلطتك المفضلة.", "M4 7h16l1 14H3ZM8 9V6a4 4 0 0 1 8 0v3"],
];

export default function WhySokoon() {
  const { t, isEnglish } = useLanguage();
  return (
    <section aria-labelledby="why-heading" className="bg-[#43200E] px-5 py-12 text-[#FFF5E7] md:py-16">
      <div className="mx-auto max-w-6xl">
        <h2 id="why-heading" className="text-center text-3xl font-bold md:text-4xl">{t("ليه تختار سُكون؟")}</h2>
        <div className="mt-8 grid gap-6 md:grid-cols-3 md:gap-10">
          {reasons.map(([title, description, icon]) => (
            <div key={title} className="flex gap-4 border-t border-[#D9A88A]/30 pt-5">
              <svg className="mt-1 size-7 shrink-0 text-[#F2C68E]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d={icon} />
              </svg>
              <div>
                <h3 className="text-xl font-bold">{t(title)}</h3>
                <p className="mt-2 leading-7 text-[#F0D9C6]">{t(description)}</p>
              </div>
            </div>
          ))}
        </div>
        {reviews.length > 0 && (
          <div className="mt-12 grid gap-5">
            <h2 className="text-center text-3xl font-bold">{t("آراء عملائنا")}</h2>
            {reviews.map(review => (
              <figure key={review.author + review.ar} className="rounded-2xl bg-white/10 p-5">
                <blockquote>{isEnglish ? review.en : review.ar}</blockquote>
                <figcaption className="mt-3 text-[#F2C68E]">{review.author}</figcaption>
              </figure>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
