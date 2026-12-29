import pouring from "../../assets/photos/pouring.webp";
import { useLanguage } from "../../LanguageProvider";
import type { BrewingSectionProps } from "../../types/storefront";

const defaultSteps = [
  {
    id: "step-1",
    title: { ar: "ملعقة قهوة ممتلئة", en: "A heaped teaspoon" },
    description: {
      ar: "أضف ملعقة صغيرة ممتلئة من بن سُكون الناعم لكل فنجان في الكنكة النحاسية.",
      en: "Add one heaped teaspoon of finely ground Sokoon coffee to your copper pot for each cup.",
    },
    enabled: true,
  },
  {
    id: "step-2",
    title: { ar: "ماء بارد وسكر حسب الرغبة", en: "Cold water and sugar to taste" },
    description: {
      ar: "أضف الماء البارد النقي والسكر حسب المذاق، وحرّك المزيج برفق قبل رفعه على النار.",
      en: "Add cold water and as much sugar as you like. Stir gently before placing the pot on the stove.",
    },
    enabled: true,
  },
  {
    id: "step-3",
    title: { ar: "نار هادئة حتى ترتفع الرغوة", en: "Let the foam rise" },
    description: {
      ar: "اتركها تنضج ببطء على نار هادئة حتى تتكون رغوة ذهبية كثيفة ثم اسكبها برفق.",
      en: "Warm the coffee slowly over low heat. When a thick layer of golden foam rises, remove the pot from the heat and pour gently.",
    },
    enabled: true,
  },
];

export default function BrewingRitual({ config }: { config?: BrewingSectionProps }) {
  const { t, isEnglish } = useLanguage();
  const showTitle = config ? config.showTitle : true;
  const showDescription = config ? config.showDescription : true;
  const showImage = config ? config.showImage : true;
  const showBadge = config ? config.showBranchBadge : true;
  const title = config ? (isEnglish ? config.title.en || config.title.ar : config.title.ar) : t("طريقة التحضير");
  const desc = config
    ? (isEnglish ? config.description.en || config.description.ar : config.description.ar)
    : t("ثلاث خطوات متأنية تمنحك فنجاناً غنياً برغوة متماسكة وعبيراً يدوم.");
  const imageSrc = config?.imageUrl || pouring;
  const imageAlt = config
    ? (isEnglish ? config.imageAlt.en || config.imageAlt.ar : config.imageAlt.ar)
    : t("صبّ القهوة من كنكة نحاسية في فنجان أبيض");
  const steps = (config?.steps ?? defaultSteps).filter((s) => s.enabled);

  return (
    <section
      id="ritual"
      aria-labelledby="ritual-title"
      className="relative bg-[#FFF9F1] px-5 pt-24 pb-14 text-[#43200E] sm:px-10 lg:py-28"
    >
      <div className={`mx-auto grid max-w-6xl items-center gap-8 ${showImage ? "md:grid-cols-[1.1fr_1fr]" : "md:grid-cols-1"} md:gap-x-14 md:gap-y-7 lg:gap-x-24`}>
        {(showTitle || showDescription) && (
          <div className="md:self-end">
            {showTitle && (
              <h2 id="ritual-title" className="text-4xl font-bold leading-snug lg:text-5xl">
                {title}
              </h2>
            )}
            {showDescription && (
              <p className="mt-3 max-w-md text-base leading-relaxed text-[#704E3A]">
                {desc}
              </p>
            )}
          </div>
        )}

        {showImage && (
          <div className="relative mx-auto w-full max-w-[460px] md:col-start-2 md:row-span-2 md:row-start-1">
            <div className="rounded-[1.75rem] border border-[#AC5725]/45 p-1.5 md:rounded-t-full md:p-2.5">
              <img
                src={imageSrc}
                loading="lazy"
                alt={imageAlt}
                className="aspect-[3/2] w-full rounded-[1.4rem] object-cover object-[50%_60%] md:aspect-[4/5] md:rounded-t-full"
              />
            </div>
            {showBadge && (
              <div aria-hidden="true" className="absolute -bottom-3 start-5 grid size-16 place-items-center rounded-full border-4 border-[#FFF9F1] bg-[#43200E] md:bottom-10 md:-start-8 md:size-20">
                <img loading="lazy" width="320" height="240" src="/sokoon/Sokoon-Branch.svg" alt="" className="w-2/3 brightness-0 invert" />
              </div>
            )}
          </div>
        )}

        <ol className="md:self-start">
          {steps.map((step, index) => (
            <li key={step.id} className="group relative flex gap-4 pb-7 last:pb-0 lg:gap-6">
              <span aria-hidden="true" className="absolute start-[21px] top-11 bottom-0 w-px bg-[#AC5725]/30 group-last:hidden" />
              <span aria-hidden="true" className="font-num grid size-11 shrink-0 place-items-center rounded-full border border-[#AC5725]/40 bg-[#FFF0DE] text-xl font-bold text-[#994519]">
                0{index + 1}
              </span>
              <div>
                <h3 className="text-xl font-bold leading-relaxed lg:text-2xl">
                  {isEnglish ? step.title.en || step.title.ar : step.title.ar}
                </h3>
                <p className="mt-1 max-w-md text-base leading-relaxed text-[#704E3A]">
                  {isEnglish ? step.description.en || step.description.ar : step.description.ar}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
