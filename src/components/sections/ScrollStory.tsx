import { useLanguage } from "../../LanguageProvider";
import { useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";

const steps = [
  {
    id: "story-beans", name: "الأصل", title: "تبدأ الرحلة بثمرة",
    text: "بعد قطف ثمار البن الناضجة، تُفصل الحبوب عن الثمرة وتُجفّف، ثم تُفرز استعدادًا للتحميص.",
    image: "coffee-cherries.jpg", alt: "ثمار البن الحمراء الناضجة على غصن شجرة البن",
  },
  {
    id: "story-roasting", name: "التحميص", title: "فاتح، وسط، أو غامق",
    text: "تدور الحبوب داخل المحمصة ويتغيّر لونها تدريجيًا. نوقف التحميص عند الدرجة اللي بتحبها.",
    image: "roaster.webp", alt: "حبوب البن داخل المحمصة النحاسية",
  },
  {
    id: "story-grinder", name: "الطحن", title: "من الحبّة للمطحنة",
    text: "بعد ما تبرد الحبوب، نطحنها على درجة ناعمة تناسب القهوة التركية.",
    image: "grinder.webp", alt: "مطحنة نحاسية يدوية على سطح رخامي",
  },
  {
    id: "story-grinding", name: "الخلطة", title: "سادة ولا محوّج؟",
    text: "لو بتحب طعم البن لوحده، اختار السادة. ولو بتحب ريحة الحبهان مع أول رشفة، جرّب المحوّج.",
    image: "ground-bowl.webp", alt: "بن مطحون ناعم في وعاء مع ملعقة",
  },
  {
    id: "story-brewing", name: "التحضير", title: "على نار هادية",
    text: "قلّب البن مع الميّه في الكنكة قبل ما تحطها على النار. أول ما الوش يعلى، ارفعها قبل الغليان.",
    image: "slow-brew.jpg", alt: "وش القهوة بيعلى في كنكة نحاسية على نار هادية",
  },
  {
    id: "story-pouring", name: "التقديم", title: "لحظة سُكون",
    text: "صبّ القهوة بالراحة علشان تحافظ على الوش، وقدّمها مع تمرتين.",
    image: "dates.webp", alt: "فنجان قهوة سُكون بجانب التمر",
  },
];

function StepImage({ step }: { step: (typeof steps)[number] }) {
  const { t } = useLanguage();
  const position = step.id === "story-brewing" ? "object-bottom" : "object-center";
  return <img src={"/assets/" + step.image} alt={t(step.alt)} loading="lazy"
    className={`h-full w-full object-cover ${position}`} />;
}

export default function ScrollStory() {
  const { t } = useLanguage();
  const section = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced || !section.current) return;
    const elements = section.current.querySelectorAll("article");
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) setActive(Number((entry.target as HTMLElement).dataset.index));
      }
    }, { rootMargin: "-49% 0px -49% 0px" });
    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [reduced]);

  return (
    <section id="story" ref={section} aria-labelledby="journey-heading"
      className="relative bg-[#30170D] px-5 py-20 text-[#FFF5E7] sm:px-10">
      <div className="mx-auto max-w-6xl">
        <h2 id="journey-heading" className="border-b border-[#D9A88A]/30 pb-6 text-4xl sm:text-5xl">
          {t("رحلة البن")}
        </h2>
        <div className="journey-grid">
          <div>
            {steps.map((step, index) => (
              <article key={step.id} id={step.id} data-index={index}
                className="journey-step flex flex-col justify-center gap-4 border-b border-[#D9A88A]/20 py-10 last:border-0">
                <div className="journey-inline aspect-[4/3] overflow-hidden rounded-xl bg-[#FFF5E7]">
                  <StepImage step={step} />
                </div>
                <div className="flex items-center gap-3 text-sm font-semibold text-[#E9B48E]">
                  <span dir="ltr">0{index + 1}</span>
                  <span className="h-px w-10 bg-current" />
                  {t(step.name)}
                </div>
                <h3 className="text-3xl leading-relaxed sm:text-4xl">{t(step.title)}</h3>
                <p className="max-w-md text-base leading-loose text-[#F4DCCA] sm:text-lg">{t(step.text)}</p>
              </article>
            ))}
          </div>
          <div className="journey-stage" aria-hidden="true">
            <div className="relative aspect-[5/4] overflow-hidden rounded-2xl bg-[#FFF5E7]">
              {steps.map((step, index) => (
                <div key={step.id} className="journey-frame absolute inset-0" data-active={active === index}>
                  <StepImage step={step} />
                </div>
              ))}
            </div>
            <div className="mt-5 flex gap-2">
              {steps.map((step, index) => (
                <span key={step.id} className={`h-0.5 flex-1 transition-colors ${index <= active ? "bg-[#E9B48E]" : "bg-white/20"}`} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
