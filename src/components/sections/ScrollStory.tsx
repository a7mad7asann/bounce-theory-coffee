import { motion, useReducedMotion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef } from "react";
import type { ScrollChoreoState } from "../three/BeanField";
import RevealText from "../ui/RevealText";

gsap.registerPlugin(ScrollTrigger);

interface ScrollStoryProps {
  scrollRef: React.MutableRefObject<ScrollChoreoState>;
  isMobile: boolean;
}

const CHAPTERS = [
  {
    id: "story-beans",
    step: "01",
    kicker: "الحبوب المنتقاة",
    title: "من قلب العبوة تنساب حبوب البُنّ",
    body: "تميل العبوة لتُطلق حبوب البُنّ الأصيل المنتقاة بعناية من المرتفعات، متجانسة ومهيأة للتحميص.",
    badge: "أرابيكا أصيلة",
  },
  {
    id: "story-roasting",
    step: "02",
    kicker: "التحميص النحاسي",
    title: "تحوّل متدرّج إلى الفاتح السادة",
    body: "في محمصة نحاسية هادئة، تتقلب الحبوب بحرارة متوازنة لتتحول من الأخضر إلى درجة التحميص الفاتح.",
    badge: "فاتح سادة • تحميص متوازن",
    parallaxImg: "/assets/roaster.webp",
    parallaxAlt: "محمصة نحاسية لتحميص حبوب قهوة رُونَق",
  },
  {
    id: "story-grinding",
    step: "03",
    kicker: "الطحن الدقيق",
    title: "ذرات ناعمة تلتف نحو الكنكة",
    body: "تتحول الحبوب المحمصة إلى طحنة تركية فائقة النعومة تحتفظ بكامل الزيوت العطرية.",
    badge: "طحنة تركية حريرية",
  },
  {
    id: "story-brewing",
    step: "04",
    kicker: "التخمير على مهل",
    title: "كنكة النحاس ترتفع بالرغوة والبخار",
    body: "على نار هادئة يتصاعد البخار الدافئ وتتشكل رغوة ذهبية متماسكة داخل الكنكة النحاسية.",
    badge: "كنكة نحاس • رغوة ذهبية",
  },
  {
    id: "story-pouring",
    step: "05",
    kicker: "السكبة والضيافة",
    title: "فنجان رُونَق مع حبات التمر",
    body: "تنساب القهوة برفق داخل الفنجان المذهب لتستقر الرغوة وتكتمل الضيافة بحبات التمر الفاخر.",
    badge: "تقديم مصري أصيل",
    datesImg: "/assets/dates.webp",
    datesAlt: "فنجان قهوة رُونَق مع حبات التمر",
  },
];

export default function ScrollStory({ scrollRef, isMobile }: ScrollStoryProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const roasterImgRef = useRef<HTMLImageElement>(null);
  const reducedMotion = Boolean(useReducedMotion());

  useEffect(() => {
    const container = containerRef.current;
    if (!container || reducedMotion) return;

    const ctx = gsap.context(() => {
      const panels = gsap.utils.toArray<HTMLElement>("[data-story-step]");

      panels.forEach((panel, idx) => {
        ScrollTrigger.create({
          trigger: panel,
          start: "top top",
          end: isMobile ? "+=70%" : "+=115%",
          pin: !isMobile,
          pinSpacing: true,
          scrub: true,
          onUpdate: (self) => {
            const p = self.progress;
            const s = scrollRef.current;
            s.progress = (idx + p) / panels.length;

            if (idx === 0) {
              s.beansPour = p;
              s.roastMix = 0;
              s.grindSwirl = 0;
              s.brewProgress = 0;
              s.pourProgress = 0;
            } else if (idx === 1) {
              s.beansPour = 1 - p * 0.5;
              s.roastMix = p;
              s.grindSwirl = 0;
              s.brewProgress = 0;
              s.pourProgress = 0;
              if (roasterImgRef.current) {
                roasterImgRef.current.style.transform = `translate3d(0, ${(p - 0.5) * -45}px, 0) scale(1.08)`;
              }
            } else if (idx === 2) {
              s.beansPour = 0.25 * (1 - p);
              s.roastMix = 1;
              s.grindSwirl = p;
              s.brewProgress = 0;
              s.pourProgress = 0;
            } else if (idx === 3) {
              s.beansPour = 0;
              s.roastMix = 1;
              s.grindSwirl = 1 - p * 0.55;
              s.brewProgress = p;
              s.pourProgress = 0;
            } else if (idx === 4) {
              s.beansPour = 0;
              s.roastMix = 1;
              s.grindSwirl = 0;
              s.brewProgress = 1;
              s.pourProgress = p;
            }
          },
        });
      });
    }, container);

    return () => ctx.revert();
  }, [scrollRef, isMobile, reducedMotion]);

  return (
    <div ref={containerRef} className="relative bg-[#2B140B] text-[#FFF9F1]">
      {CHAPTERS.map((ch) => (
        <section
          key={ch.id}
          id={ch.id}
          data-story-step
          className="relative flex min-h-screen w-full items-center overflow-hidden border-t border-[#B87333]/20 px-4 py-20 sm:px-8"
        >
          {/* Roasting Parallax Background */}
          {ch.parallaxImg && (
            <div className="pointer-events-none absolute inset-0 overflow-hidden opacity-30">
              <img
                ref={roasterImgRef}
                src={ch.parallaxImg}
                alt={ch.parallaxAlt}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-150"
              />
              <div className="absolute inset-0 bg-[#2B140B]/65" />
            </div>
          )}

          <div className="relative z-20 mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-8 md:grid-cols-12">
            {/* Narrative Card placed on outer right column so center 3D stage stays unobstructed */}
            <div className="md:col-span-4">
              <div className="rounded-sm border border-[#B87333]/35 bg-[#2B140B]/85 p-6 backdrop-blur-md sm:p-7">
                <div className="mb-3 flex items-center justify-between text-xs text-[#F2C66D]">
                  <span>{ch.kicker}</span>
                  <span className="font-num font-bold tracking-widest">{ch.step} / 05</span>
                </div>

                <RevealText>
                  <h2 className="font-display text-3xl font-bold leading-snug text-[#FFF9F1] sm:text-4xl">
                    {ch.title}
                  </h2>
                </RevealText>

                <RevealText delay={0.1}>
                  <p className="mt-4 text-sm leading-relaxed text-[#F3EBDD]/85 sm:text-base">
                    {ch.body}
                  </p>
                </RevealText>

                <div className="mt-5 flex items-center gap-2.5 border-t border-[#B87333]/25 pt-4 text-xs text-[#D9A88A]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#F2C66D]" aria-hidden="true" />
                  <span>{ch.badge}</span>
                </div>
              </div>
            </div>

            {/* Center 3D Canvas Stage */}
            <div className="hidden md:col-span-4 md:block" aria-hidden="true" />

            {/* Left Column: Dates slide-in on Chapter 5 (Pouring) */}
            <div className="md:col-span-4">
              {ch.datesImg && (
                <motion.div
                  initial={reducedMotion ? undefined : { opacity: 0, x: -48 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden rounded-sm border border-[#B87333]/40 bg-[#3B1D0E]/70 p-3 shadow-xl"
                >
                  <img
                    src={ch.datesImg}
                    alt={ch.datesAlt}
                    loading="lazy"
                    className="h-60 w-full rounded-sm object-cover sm:h-72"
                  />
                </motion.div>
              )}
            </div>
          </div>
        </section>
      ))}
    </div>
  );
}
