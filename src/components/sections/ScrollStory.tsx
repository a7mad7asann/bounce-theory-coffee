import { useLanguage } from "../../LanguageProvider";
import type Swiper from "swiper";
import useReducedMotion from "../../useReducedMotion";
import { useEffect, useRef, useState } from "react";

const steps = [
  {
    id: "story-beans", name: "الأصل", title: "تبدأ الرحلة بثمرة",
    text: "بعد قطف ثمار البن الناضجة، تُفصل الحبوب عن الثمرة وتُجفّف، ثم تُفرز استعدادًا للتحميص.",
    image: "coffee-cherries.webp", alt: "ثمار البن الحمراء الناضجة على غصن شجرة البن",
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
  return <img src={"/assets/" + step.image} alt={t(step.alt)} loading="lazy" decoding="async"
    srcSet={step.id === "story-beans" ? "/assets/coffee-cherries.webp 640w, /assets/coffee-cherries-hd.webp 1152w" : undefined}
    sizes={step.id === "story-beans" ? "(min-width: 900px) and (min-height: 560px) min(49vw, calc(74vh - 24px), 555px), 95vw" : undefined}
    className={`h-full w-full object-cover ${position}`} />;
}

export default function ScrollStory() {
  const { t, dir } = useLanguage();
  const section = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [visibleSteps, setVisibleSteps] = useState<Set<number>>(new Set());
  const reduced = useReducedMotion();
  const track = useRef<HTMLDivElement>(null);
  const slider = useRef<Swiper | null>(null);
  const selected = useRef(0);
  const [near, setNear] = useState(false);
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    const desktop = matchMedia("(min-width: 900px) and (min-height: 560px)");
    const resize = () => setCompact(!desktop.matches);
    resize();
    desktop.addEventListener("change", resize);
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setNear(true);
        observer.disconnect();
      }
    }, { rootMargin: "120px 0px" });
    observer.observe(section.current!);
    return () => {
      desktop.removeEventListener("change", resize);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!compact || !near) return;
    let cancelled = false;
    import("swiper").then(({ default: Swiper }) => {
      if (cancelled || !track.current) return;
      slider.current = new Swiper(track.current, {
        wrapperClass: "journey-list",
        slideClass: "journey-step",
        initialSlide: selected.current,
        spaceBetween: 20,
        speed: reduced ? 0 : 360,
        on: { slideChange(instance) {
          selected.current = instance.activeIndex;
          setActive(instance.activeIndex);
        } },
      });
    });
    return () => {
      cancelled = true;
      slider.current?.destroy(true, true);
      slider.current = null;
    };
  }, [compact, near, dir, reduced]);

  useEffect(() => {
    if (!near || compact || !section.current) return;
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const index = Number((entry.target as HTMLElement).dataset.index);
        setVisibleSteps(previous => new Set(previous).add(index));
        observer.unobserve(entry.target);
      }
    }, { rootMargin: "450px 0px" });
    section.current.querySelectorAll("article").forEach(article => observer.observe(article));
    return () => observer.disconnect();
  }, [near, compact]);

  useEffect(() => {
    if (compact || !section.current) return;
    const elements = section.current.querySelectorAll("article");
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        selected.current = Number((entry.target as HTMLElement).dataset.index);
        setActive(selected.current);
      }
    }, { rootMargin: "-49% 0px -49% 0px" });
    elements.forEach(element => observer.observe(element));
    return () => observer.disconnect();
  }, [compact]);

  return (
    <section id="story" ref={section} aria-labelledby="journey-heading"
      className="relative bg-[#30170D] px-5 pt-24 pb-10 lg:pt-28 lg:pb-16 text-[#FFF5E7] sm:px-10">
      <div className="mx-auto max-w-6xl">
        <h2 id="journey-heading" className="border-b border-[#D9A88A]/30 pb-4 text-3xl sm:text-5xl">
          {t("رحلة البن")}
        </h2>
        <div className="journey-grid">
          <div ref={track} className="journey-track" dir={dir}>
            <div className="journey-list">
              {steps.map((step, index) => (
                <article key={step.id} id={step.id} data-index={index} aria-hidden={compact && active !== index}
                  className="journey-step flex flex-col justify-center gap-3 py-5">
                  <div className="journey-inline relative overflow-hidden rounded-xl bg-[#FFF5E7]">
                    {compact && near && Math.abs(active - index) <= 1 && <StepImage step={step} />}
                    <span dir="ltr" className="absolute end-3 top-3 rounded-full bg-[#30170D]/85 px-3 py-1 text-xs text-white">0{index + 1} / 0{steps.length}</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm font-semibold text-[#E9B48E]">
                    <span dir="ltr">0{index + 1}</span>
                    <span className="h-px w-10 bg-current" />
                    {t(step.name)}
                  </div>
                  <h3 className="text-3xl leading-relaxed sm:text-4xl">{t(step.title)}</h3>
                  <p className="max-w-md text-sm leading-relaxed text-[#F4DCCA] sm:text-lg">{t(step.text)}</p>
                </article>
              ))}
            </div>
          </div>
          <div className="journey-controls mx-auto w-[min(100%,calc(100vw-8rem))] items-center justify-center gap-3" role="group" aria-label={t("مراحل رحلة البن")}>
            {[false, true].map(next => (
              <button type="button" key={String(next)} aria-label={t(next ? "التالي" : "السابق")}
                disabled={next ? active === steps.length - 1 : active === 0}
                onClick={() => next ? slider.current?.slideNext() : slider.current?.slidePrev()}
                className={`grid size-11 shrink-0 place-items-center rounded-xl border border-[#E9B48E] disabled:opacity-40 ${next ? "order-last" : ""}`}>
                <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" className="size-5 ltr:rotate-180">
                  <path d={next ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} />
                </svg>
              </button>
            ))}
            <div className="flex w-32 gap-1">
              {steps.map((step, index) => <span key={step.id} className={index <= active ? "h-1 flex-1 bg-[#E9B48E]" : "h-1 flex-1 bg-white/25"} />)}
            </div>
            <span className="sr-only" aria-live="polite">{t(steps[active].title)}</span>
          </div>
          <div className="journey-stage">
            <div className="relative aspect-[5/4] overflow-hidden rounded-2xl bg-[#FFF5E7]">
              {steps.map((step, index) => (
                <div key={step.id} className="journey-frame absolute inset-0" aria-hidden={active !== index} data-active={active === index}>
                  {!compact && (visibleSteps.has(index) || (near && active === index)) && <StepImage step={step} />}
                </div>
              ))}
            </div>
            <div className="absolute start-0 top-1/2 flex h-2/3 -translate-y-1/2 flex-col gap-2">
              {steps.map((step, index) => (
                <span key={step.id} className={`w-1 flex-1 rounded-full transition-colors ${index <= active ? "bg-[#E9B48E]" : "bg-white/20"}`} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
