import { useReducedMotion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef, useState } from "react";
import type { ScrollChoreoState } from "../three/BeanField";

gsap.registerPlugin(ScrollTrigger);

interface ScrollStoryProps {
  scrollRef: React.MutableRefObject<ScrollChoreoState>;
  isMobile: boolean;
}

const BEATS = [
  {
    id: "story-beans",
    step: "01",
    kicker: "الحبوب المنتقاة",
    title: "من قلب العبوة تنساب حبوب البُنّ",
    body: "تميل العبوة لتُطلق حبوب البُنّ الأصيل المنتقاة بعناية من المرتفعات، متجانسة ومهيأة للتحميص.",
    badge: "أرابيكا أصيلة",
    mobileImg: "/assets/pouch-front-250.webp",
  },
  {
    id: "story-roasting",
    step: "02",
    kicker: "التحميص النحاسي",
    title: "تحوّل متدرّج إلى الفاتح السادة",
    body: "في محمصة نحاسية هادئة، تتقلب الحبوب بحرارة متوازنة لتتحول من الأخضر إلى درجة التحميص الفاتح.",
    badge: "فاتح سادة • تحميص متوازن",
    mobileImg: "/assets/roaster.webp",
  },
  {
    id: "story-grinding",
    step: "03",
    kicker: "الطحن الدقيق",
    title: "ذرات ناعمة تلتف نحو الكنكة",
    body: "تتحول الحبوب المحمصة إلى طحنة تركية فائقة النعومة تحتفظ بكامل الزيوت العطرية.",
    badge: "طحنة تركية حريرية",
    mobileImg: "/assets/beans-sheet.png",
  },
  {
    id: "story-brewing",
    step: "04",
    kicker: "التخمير على مهل",
    title: "كنكة النحاس ترتفع بالرغوة والبخار",
    body: "على نار هادئة يتصاعد البخار الدافئ وتتشكل رغوة ذهبية متماسكة داخل الكنكة النحاسية.",
    badge: "كنكة نحاس • رغوة ذهبية",
    mobileImg: "/assets/cezve.png",
  },
  {
    id: "story-pouring",
    step: "05",
    kicker: "السكبة والضيافة",
    title: "فنجان رُونَق مع حبات التمر",
    body: "تنساب القهوة برفق داخل الفنجان المذهب لتستقر الرغوة وتكتمل الضيافة بحبات التمر الفاخر.",
    badge: "تقديم مصري أصيل",
    mobileImg: "/assets/dates.webp",
  },
];

export default function ScrollStory({ scrollRef, isMobile }: ScrollStoryProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const roasterLayerRef = useRef<HTMLDivElement>(null);
  const datesCardRef = useRef<HTMLDivElement>(null);
  const [activeBeat, setActiveBeat] = useState(0);
  const [roastActive, setRoastActive] = useState(false);
  const [pourActive, setPourActive] = useState(false);
  const reducedMotion = Boolean(useReducedMotion());

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || isMobile || reducedMotion) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: "top top",
        end: "+=420%",
        pin: true,
        pinSpacing: true,
        scrub: 1,
        onUpdate: (self) => {
          const t = self.progress; // 0..1
          const s = scrollRef.current;
          s.progress = t;

          // 5 beats + final 0.5 beat hold (0.90..1.00)
          const beatIndex = Math.min(4, Math.floor(t / 0.18));
          setActiveBeat(beatIndex);

          const beansP = gsap.utils.clamp(0, 1, t / 0.18);
          const roastP = gsap.utils.clamp(0, 1, (t - 0.18) / 0.18);
          const grindP = gsap.utils.clamp(0, 1, (t - 0.36) / 0.18);
          const brewP = gsap.utils.clamp(0, 1, (t - 0.54) / 0.18);
          const pourP = gsap.utils.clamp(0, 1, (t - 0.72) / 0.18);

          s.beansPour = t < 0.18 ? beansP : Math.max(0, 1 - roastP * 1.4);
          s.roastMix = t >= 0.18 && t < 0.54 ? roastP : t >= 0.54 ? 1 : 0;
          s.grindSwirl = t >= 0.36 && t < 0.72 ? grindP : 0;
          s.brewProgress = t >= 0.54 ? brewP : 0;
          s.pourProgress = t >= 0.72 ? pourP : 0;

          setRoastActive(t >= 0.16 && t <= 0.39);
          setPourActive(t >= 0.74);

          if (roasterLayerRef.current) {
            roasterLayerRef.current.style.transform = `translate3d(0, ${(roastP - 0.5) * -36}px, 0) scale(1.06)`;
          }
          if (datesCardRef.current) {
            const slideX = gsap.utils.interpolate(-44, 0, Math.min(1, pourP * 1.35));
            datesCardRef.current.style.transform = `translate3d(${slideX}px, 0, 0)`;
          }
        },
      });
    }, el);

    return () => ctx.revert();
  }, [scrollRef, isMobile, reducedMotion]);

  // Mobile / reduced-motion clean vertical layout (no overlapping fixed 3D clipping)
  if (isMobile || reducedMotion) {
    return (
      <section
        id="story"
        className="relative z-20 bg-[#2B140B] px-4 pt-20 pb-16 text-[#FFF9F1] sm:px-8"
      >
        <div className="copper-pattern-overlay pointer-events-none absolute inset-x-0 top-0 h-3 opacity-40" aria-hidden="true" />
        <div className="mx-auto flex max-w-2xl flex-col gap-8">
          {BEATS.map((beat) => (
            <article
              key={beat.id}
              id={beat.id}
              className="overflow-hidden rounded-sm border border-[#B87333]/35 bg-[#361A0E]/85 p-5"
            >
              <div className="mb-2 flex items-center justify-between text-xs text-[#F2C66D]">
                <span>{beat.kicker}</span>
                <span className="font-num font-bold">{beat.step} / 05</span>
              </div>
              <h2 className="font-display text-2xl font-bold text-[#FFF9F1]">{beat.title}</h2>
              <p className="mt-2 text-base leading-relaxed text-[#F3EBDD]/90">{beat.body}</p>
              <div className="mt-4 overflow-hidden rounded-sm bg-[#2B140B]/70 p-3">
                <img
                  src={beat.mobileImg}
                  alt={beat.title}
                  loading="lazy"
                  className="mx-auto h-44 w-auto rounded-sm object-contain"
                />
              </div>
              <p className="mt-3 text-xs text-[#D9A88A]">{beat.badge}</p>
            </article>
          ))}
        </div>
      </section>
    );
  }

  const currentBeat = BEATS[activeBeat];

  return (
    <section
      id="story"
      ref={sectionRef}
      className="relative flex min-h-screen w-full items-center overflow-hidden bg-[#2B140B] px-8 py-20 text-[#FFF9F1]"
    >
      {/* Atmospheric Dark Roast & Copper Dust Background */}
      <img
        src="/assets/story-bg.webp"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-55"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_35%_55%,rgba(43,20,11,0.28),rgba(43,20,11,0.78)_80%)]"
        aria-hidden="true"
      />
      {/* Top & bottom copper pattern wipe dividers */}
      <div className="copper-pattern-overlay pointer-events-none absolute inset-x-0 top-0 z-30 h-3 opacity-45" aria-hidden="true" />
      <div className="copper-pattern-overlay pointer-events-none absolute inset-x-0 bottom-0 z-30 h-3 opacity-45" aria-hidden="true" />

      {/* Beat 2: Roaster multi-layer parallax + warm heat glow */}
      <div
        ref={roasterLayerRef}
        className={`pointer-events-none absolute inset-0 transition-opacity duration-700 ${
          roastActive ? "opacity-35" : "opacity-0"
        }`}
        aria-hidden="true"
      >
        <img
          src="/assets/roaster.webp"
          alt=""
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_60%,rgba(184,115,51,0.35),rgba(43,20,11,0.92)_75%)]" />
      </div>

      <div className="relative z-20 mx-auto grid w-full max-w-7xl grid-cols-12 items-center gap-8">
        {/* Right Column: Narrative Card */}
        <div className="col-span-4">
          <div className="rounded-sm border border-[#B87333]/40 bg-[#2B140B]/88 p-7 shadow-xl backdrop-blur-md">
            <div className="mb-3 flex items-center justify-between text-xs text-[#F2C66D]">
              <span>{currentBeat.kicker}</span>
              <span className="font-num font-bold tracking-widest">{currentBeat.step} / 05</span>
            </div>

            <h2 className="font-display text-3xl font-bold leading-snug text-[#FFF9F1] sm:text-4xl">
              {currentBeat.title}
            </h2>

            <p className="mt-4 text-base leading-relaxed text-[#F3EBDD]/90">{currentBeat.body}</p>

            {/* Step progress pips */}
            <div className="mt-6 flex items-center gap-2 border-t border-[#B87333]/25 pt-4">
              {BEATS.map((b, i) => (
                <span
                  key={b.id}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    i === activeBeat ? "w-8 bg-[#F2C66D]" : "w-2 bg-[#B87333]/40"
                  }`}
                />
              ))}
              <span className="mr-auto text-xs text-[#D9A88A]">{currentBeat.badge}</span>
            </div>
          </div>
        </div>

        {/* Center 3D Stage */}
        <div className="col-span-5" aria-hidden="true" />

        {/* Left Column: Beat 5 Dates Slide-In */}
        <div className="col-span-3">
          <div
            ref={datesCardRef}
            className={`overflow-hidden rounded-sm border border-[#B87333]/45 bg-[#3B1D0E]/75 p-3 shadow-xl transition-opacity duration-500 ${
              pourActive ? "opacity-100" : "pointer-events-none opacity-0"
            }`}
          >
            <img
              src="/assets/dates.webp"
              alt="فنجان قهوة رُونَق مع حبات التمر"
              loading="lazy"
              className="h-64 w-full rounded-sm object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
