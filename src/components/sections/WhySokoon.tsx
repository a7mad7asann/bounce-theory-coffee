import { useLanguage } from "../../LanguageProvider";
import { reviews as staticReviews } from "../../data/store";
import type { WhySokoonProps } from "../../types/storefront";

const defaultReasons = [
  {
    id: "roasts",
    title: { ar: "ثلاث درجات تحميص", en: "Three roast levels" },
    description: { ar: "من الفاتح للغامق، اختار الدرجة اللي بتحبها مع كل فنجان.", en: "Choose a light, medium or dark roast to suit your taste." },
    iconPath: "M12 21c-6 0-9-5-7-10 1 2 2 3 3 3-1-5 3-7 4-12 7 6 12 19 0 19Z",
    enabled: true,
  },
  {
    id: "blends",
    title: { ar: "سادة أو محوّج", en: "Plain or spiced" },
    description: { ar: "استمتع بطعم البن لوحده، أو اختار المحوّج لو بتحب ريحة الحبهان.", en: "Enjoy coffee on its own or try our spiced blend for a touch of cardamom." },
    iconPath: "M4 20 17 7M6 18C0 7 14 4 21 3c-1 10-4 20-15 15ZM10 14h5M13 11V8",
    enabled: true,
  },
  {
    id: "sizes",
    title: { ar: "من تلقيمة لربع كيلو", en: "From 10 g to 250 g" },
    description: { ar: "جرّب خلطة جديدة بتلقيمة 10 جم، أو خُد عبوة أكبر من خلطتك المفضلة.", en: "Try a new blend with a single serving or stock up on your favourite." },
    iconPath: "M4 7h16l1 14H3ZM8 9V6a4 4 0 0 1 8 0v3",
    enabled: true,
  },
];

export default function WhySokoon({ config }: { config?: WhySokoonProps }) {
  const { t, isEnglish } = useLanguage();
  const showTitle = config ? config.showTitle : true;
  const title = config ? (isEnglish ? config.title.en || config.title.ar : config.title.ar) : t("ليه تختار سُكون؟");
  const features = (config?.features ?? defaultReasons).filter((f) => f.enabled);
  const showReviews = config ? config.showReviews : true;
  const reviewsList = config
    ? config.reviews.filter((r) => r.enabled)
    : staticReviews.map((r, i) => ({ id: `${i}-${r.author}`, ...r, enabled: true }));
  const reviewsTitle = config
    ? (isEnglish ? config.reviewsTitle.en || config.reviewsTitle.ar : config.reviewsTitle.ar)
    : t("آراء عملائنا");

  return (
    <section aria-labelledby="why-heading" className="bg-[#43200E] px-5 py-12 text-[#FFF5E7] md:py-16">
      <div className="mx-auto max-w-6xl">
        {showTitle && (
          <h2 id="why-heading" className="text-center text-3xl font-bold md:text-4xl">{title}</h2>
        )}
        {features.length > 0 && (
          <div className="mt-8 grid gap-6 md:grid-cols-3 md:gap-10">
            {features.map((item) => (
              <div key={item.id} className="flex gap-4 border-t border-[#D9A88A]/30 pt-5">
                <svg className="mt-1 size-7 shrink-0 text-[#F2C68E]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d={item.iconPath} />
                </svg>
                <div>
                  <h3 className="text-xl font-bold">{isEnglish ? item.title.en || item.title.ar : item.title.ar}</h3>
                  <p className="mt-2 leading-7 text-[#F0D9C6]">{isEnglish ? item.description.en || item.description.ar : item.description.ar}</p>
                </div>
              </div>
            ))}
          </div>
        )}
        {showReviews && reviewsList.length > 0 && (
          <div className="mt-12 grid gap-5">
            <h2 className="text-center text-3xl font-bold">{reviewsTitle}</h2>
            {reviewsList.map((review) => (
              <figure key={review.id} className="rounded-2xl bg-white/10 p-5">
                <blockquote>{isEnglish ? review.en || review.ar : review.ar}</blockquote>
                <figcaption className="mt-3 text-[#F2C68E]">{review.author}</figcaption>
              </figure>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
