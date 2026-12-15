import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef } from "react";
import beansSackImg from "../../assets/photos/beans-sack.webp";
import { STORY_CHAPTERS, TEXTURE_ASSETS } from "../../data/rawnaqData";
import type { ScrollChoreoState } from "../three/CoffeeBeans3D";
import RevealText from "../ui/RevealText";

gsap.registerPlugin(ScrollTrigger);

interface ScrollStorySectionProps {
  scrollRef: React.MutableRefObject<ScrollChoreoState>;
  reducedMotion: boolean;
}

const CHAPTER_VISUALS = [
  {
    src: beansSackImg,
    alt: "حبوب بن رُونَق المختارة من المرتفعات",
  },
  {
    src: TEXTURE_ASSETS.roasterPhoto,
    alt: "محمصة نحاسية تقليدية لتحميص بن رُونَق",
  },
  {
    src: TEXTURE_ASSETS.powderBurst,
    alt: "ذرات القهوة التركية المطحونة ناعماً",
  },
  {
    src: TEXTURE_ASSETS.cezveCutout,
    alt: "كنكة نحاس مطروقة يتصاعد منها البخار",
  },
  {
    src: TEXTURE_ASSETS.datesCupPhoto,
    alt: "فنجان قهوة تركية برغوة غنية مع التمر",
  },
];

export default function ScrollStorySection({ scrollRef, reducedMotion }: ScrollStorySectionProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || reducedMotion) return;

    const ctx = gsap.context(() => {
      const panels = gsap.utils.toArray<HTMLElement>("[data-story-panel]");

      panels.forEach((panel, idx) => {
        ScrollTrigger.create({
          trigger: panel,
          start: "top top",
          end: "+=110%",
          pin: window.innerWidth >= 768,
          pinSpacing: true,
          scrub: 0.6,
          onUpdate: (self) => {
            const p = self.progress;
            const state = scrollRef.current;
            state.progress = (idx + p) / panels.length;

            if (idx === 0) {
              state.beansPour = p;
              state.roastMix = 0;
              state.grindSwirl = 0;
              state.brewProgress = 0;
              state.pourProgress = 0;
            } else if (idx === 1) {
              state.beansPour = 1 - p * 0.6;
              state.roastMix = p;
              state.grindSwirl = 0;
              state.brewProgress = 0;
              state.pourProgress = 0;
            } else if (idx === 2) {
              state.beansPour = 0.2 * (1 - p);
              state.roastMix = 1;
              state.grindSwirl = p;
              state.brewProgress = 0;
              state.pourProgress = 0;
            } else if (idx === 3) {
              state.beansPour = 0;
              state.roastMix = 1;
              state.grindSwirl = 1 - p * 0.5;
              state.brewProgress = p;
              state.pourProgress = 0;
            } else if (idx === 4) {
              state.beansPour = 0;
              state.roastMix = 1;
              state.grindSwirl = 0;
              state.brewProgress = 1;
              state.pourProgress = p;
            }
          },
        });
      });
    }, container);

    return () => ctx.revert();
  }, [scrollRef, reducedMotion]);

  return (
    <div ref={containerRef} className="relative bg-[#2B140B] text-[#FFF9F1]">
      {STORY_CHAPTERS.map((chapter, idx) => {
        const visual = CHAPTER_VISUALS[idx];
        const isEven = idx % 2 === 0;

        return (
          <section
            key={chapter.id}
            id={chapter.id}
            data-story-panel
            className="relative flex min-h-screen w-full items-center overflow-hidden border-t border-[#B87333]/20 px-4 py-20 sm:px-8"
          >
            {/* Subtle warm copper pattern accent */}
            <div
              className="copper-pattern-overlay pointer-events-none absolute inset-0 opacity-[0.04]"
              aria-hidden="true"
            />

            <div className="relative z-20 mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-10 md:grid-cols-12">
              {/* Narrative Copy Column */}
              <div
                className={`md:col-span-5 ${
                  isEven ? "md:col-start-1" : "md:col-start-8"
                }`}
              >
                <div className="rounded-sm border border-[#B87333]/35 bg-[#2B140B]/80 p-6 backdrop-blur-md sm:p-8">
                  <div className="mb-3 flex items-center justify-between text-xs text-[#F2C66D]">
                    <span>{chapter.kicker}</span>
                    <span className="font-num text-sm tracking-widest">
                      {chapter.stepNumber} / 05
                    </span>
                  </div>

                  <RevealText>
                    <h2 className="font-display text-3xl font-bold leading-snug text-[#FFF9F1] sm:text-4xl">
                      {chapter.title}
                    </h2>
                  </RevealText>

                  <RevealText delay={0.1}>
                    <p className="mt-4 text-sm leading-relaxed text-[#F3EBDD]/85 sm:text-base">
                      {chapter.body}
                    </p>
                  </RevealText>

                  <div className="mt-6 flex items-center gap-3 border-t border-[#B87333]/25 pt-4 text-xs text-[#D9A88A]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#F2C66D]" aria-hidden="true" />
                    <span>{chapter.detail}</span>
                  </div>
                </div>
              </div>

              {/* Center 3D Stage Breathing Room (desktop) */}
              <div className="hidden md:col-span-2 md:block" aria-hidden="true" />

              {/* Supporting Editorial Image Card */}
              <div
                className={`md:col-span-5 ${
                  isEven ? "md:col-start-8" : "md:col-start-1 md:row-start-1"
                }`}
              >
                <div className="overflow-hidden rounded-sm border border-[#B87333]/30 bg-[#3B1D0E]/55 p-3">
                  <img
                    src={visual.src}
                    alt={visual.alt}
                    loading="lazy"
                    className="h-60 w-full rounded-sm object-cover sm:h-72"
                  />
                </div>
              </div>
            </div>
          </section>
        );
      })}
    </div>
  );
}
