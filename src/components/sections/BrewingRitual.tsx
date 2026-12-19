import pouring from "../../assets/photos/pouring.webp";
import { useLanguage } from "../../LanguageProvider";

const steps = [
  {
    title: "ملعقة قهوة ممتلئة",
    desc: "أضف ملعقة صغيرة ممتلئة من بن سُكون الناعم لكل فنجان في الكنكة النحاسية.",
  },
  {
    title: "ماء بارد وسكر حسب الرغبة",
    desc: "أضف الماء البارد النقي والسكر حسب المذاق، وحرّك المزيج برفق قبل رفعه على النار.",
  },
  {
    title: "نار هادئة حتى ترتفع الرغوة",
    desc: "اتركها تنضج ببطء على نار هادئة حتى تتكون رغوة ذهبية كثيفة ثم اسكبها برفق.",
  },
];

export default function BrewingRitual() {
  const { t } = useLanguage();

  return (
    <section
      id="ritual"
      aria-labelledby="ritual-title"
      className="relative bg-[#FFF9F1] px-5 pt-24 pb-14 text-[#43200E] sm:px-10 lg:py-28"
    >
      <div className="mx-auto grid max-w-6xl items-center gap-8 md:grid-cols-[1.1fr_1fr] md:gap-x-14 md:gap-y-7 lg:gap-x-24">
        <div className="md:self-end">
          <h2 id="ritual-title" className="text-4xl font-bold leading-snug lg:text-5xl">
            {t("طريقة التحضير")}
          </h2>
          <p className="mt-3 max-w-md text-base leading-relaxed text-[#704E3A]">
            {t("ثلاث خطوات متأنية تمنحك فنجاناً غنياً برغوة متماسكة وعبيراً يدوم.")}
          </p>
        </div>

        <div className="relative mx-auto w-full max-w-[460px] md:col-start-2 md:row-span-2 md:row-start-1">
          <div className="rounded-[1.75rem] border border-[#AC5725]/45 p-1.5 md:rounded-t-full md:p-2.5">
            <img
              src={pouring}
              loading="lazy"
              alt={t("صبّ القهوة من كنكة نحاسية في فنجان أبيض")}
              className="aspect-[3/2] w-full rounded-[1.4rem] object-cover object-[50%_60%] md:aspect-[4/5] md:rounded-t-full"
            />
          </div>
          <div aria-hidden="true" className="absolute -bottom-3 start-5 grid size-16 place-items-center rounded-full border-4 border-[#FFF9F1] bg-[#43200E] md:bottom-10 md:-start-8 md:size-20">
            <img loading="lazy" width="320" height="240" src="/sokoon/Sokoon-Branch.svg" alt="" className="w-2/3 brightness-0 invert" />
          </div>
        </div>

        <ol className="md:self-start">
          {steps.map((step, index) => (
            <li key={step.title} className="group relative flex gap-4 pb-7 last:pb-0 lg:gap-6">
              <span aria-hidden="true" className="absolute start-[21px] top-11 bottom-0 w-px bg-[#AC5725]/30 group-last:hidden" />
              <span aria-hidden="true" className="font-num grid size-11 shrink-0 place-items-center rounded-full border border-[#AC5725]/40 bg-[#FFF0DE] text-xl font-bold text-[#994519]">
                0{index + 1}
              </span>
              <div>
                <h3 className="text-xl font-bold leading-relaxed lg:text-2xl">{t(step.title)}</h3>
                <p className="mt-1 max-w-md text-base leading-relaxed text-[#704E3A]">{t(step.desc)}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
