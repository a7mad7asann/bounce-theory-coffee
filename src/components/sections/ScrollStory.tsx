import { motion, useReducedMotion } from "framer-motion";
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
    kicker: "الأصل والمنبت",
    title: "من أغصان شجرة البُنّ إلى التحميص",
    body: "تنضج ثمار البُنّ الخضراء على أغصانها الطبيعية في المرتفعات قبل أن تنفصل حباتها برفق لتبدأ رحلتها نحو المحمصة.",
    badge: "أرابيكا أصيلة • منبت طبيعي",
    mobileImg: "/assets/coffee-tree.png",
    mobileImgPos: "object-contain",
  },
  {
    id: "story-roasting",
    step: "02",
    kicker: "التحميص النحاسي",
    title: "تحوّل متدرّج إلى الفاتح السادة",
    body: "في محمصة نحاسية هادئة، تتقلب الحبوب بحرارة متوازنة لتتحول من الأخضر إلى درجة التحميص الفاتح.",
    badge: "فاتح سادة • تحميص متوازن",
    mobileImg: "/assets/beans-sack.webp",
    mobileImgPos: "object-cover",
  },
  {
    id: "story-grinder",
    step: "03",
    kicker: "الطحن اليدوي",
    title: "ذرات ناعمة تلف في دوامة",
    body: "تنحدر الحبوب المحمصة داخل المطحنة النحاسية التقليدية لتخرج من فوهتها مسحوقاً عطرياً ناعماً.",
    badge: "مطحنة نحاس • طحن طازج",
    mobileImg: "/assets/grinder.webp",
    mobileImgPos: "object-contain object-center",
  },
  {
    id: "story-grinding",
    step: "04",
    kicker: "الطحنة الحريرية",
    title: "بودرة مخملية تلتف نحو الكنكة",
    body: "تصل الطحنة إلى نعومة تركية حريرية تحفظ الزيوت العطرية وتضمن قواماً غنياً في الفنجان.",
    badge: "طحنة تركية حريرية",
    mobileImg: "/assets/ground-bowl.webp",
    mobileImgPos: "object-cover",
  },
  {
    id: "story-brewing",
    step: "05",
    kicker: "التخمير على مهل",
    title: "كنكة النحاس ترتفع بالرغوة والبخار",
    body: "على نار هادئة يتصاعد البخار الدافئ وتتشكل رغوة ذهبية متماسكة داخل الكنكة النحاسية.",
    badge: "كنكة نحاس • رغوة ذهبية",
    mobileImg: "/assets/cezve.png",
    mobileImgPos: "object-contain",
  },
  {
    id: "story-pouring",
    step: "06",
    kicker: "السكبة والضيافة",
    title: "فنجان رُونَق مع حبات التمر",
    body: "تنساب القهوة برفق داخل الفنجان المذهب لتستقر الرغوة وتكتمل الضيافة بحبات التمر الفاخر.",
    badge: "تقديم مصري أصيل",
    mobileImg: "/assets/dates.webp",
    mobileImgPos: "object-cover",
  },
];

export default function ScrollStory({ scrollRef, isMobile }: ScrollStoryProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const roasterLayerRef = useRef<HTMLDivElement>(null);
  const grinderLayerRef = useRef<HTMLDivElement>(null);
  const grinderImgRef = useRef<HTMLImageElement>(null);
  const [activeBeat, setActiveBeat] = useState(0);
  const [roastActive, setRoastActive] = useState(false);
  const [grinderActive, setGrinderActive] = useState(false);
  const reducedMotion = Boolean(useReducedMotion());

  const updateGrinderAnchors = () => {
    const img = grinderImgRef.current;
    if (!img) return;
    const rect = img.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    // Compute actual rendered image box inside object-contain (16:9 aspect ratio)
    const imgRatio = 16 / 9;
    const boxRatio = rect.width / rect.height;
    let drawW = rect.width;
    let drawH = rect.height;
    let offsetX = rect.left;
    let offsetY = rect.top;

    if (boxRatio > imgRatio) {
      drawW = rect.height * imgRatio;
      // object-left on desktop
      offsetX = rect.left;
    } else {
      drawH = rect.width / imgRatio;
      offsetY = rect.top + (rect.height - drawH) * 0.5;
    }

    const toScreen = (u: number, v: number) => ({
      x: (offsetX + u * drawW) / window.innerWidth,
      y: (offsetY + v * drawH) / window.innerHeight,
    });

    scrollRef.current.grinderAnchors = {
      hopperScreen: toScreen(0.34, 0.28),
      chuteScreen: toScreen(0.39, 0.67),
      trayScreen: toScreen(0.39, 0.85),
    };
  };

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || isMobile || reducedMotion) return;

    updateGrinderAnchors();

    let latestStoryProgress = 0;

    const smoothstep01 = (x: number) => {
      const c = gsap.utils.clamp(0, 1, x);
      return c * c * (3 - 2 * c);
    };

    const syncScrollMetrics = (t = latestStoryProgress) => {
      latestStoryProgress = t;
      const s = scrollRef.current;
      const heroEl = document.getElementById("hero");
      const heroRect = heroEl?.getBoundingClientRect();
      const storyRect = el.getBoundingClientRect();

      const heroScroll = heroRect
        ? gsap.utils.clamp(0, 1, -heroRect.top / Math.max(1, heroRect.height))
        : gsap.utils.clamp(0, 1, 1 - storyRect.top / Math.max(1, window.innerHeight));

      const storyExitFade = gsap.utils.clamp(
        0,
        1,
        (storyRect.bottom - window.innerHeight * 0.65) / (window.innerHeight * 0.35)
      );

      s.progress = t;
      s.heroScroll = heroScroll;
      s.storyExitFade = storyExitFade;

      const uFall =
        heroScroll < 1
          ? gsap.utils.clamp(0, 1, (heroScroll - 0.14) / 0.86) * 0.45
          : 0.45 + gsap.utils.clamp(0, 1, t / 0.15) * 0.55;
      s.tBranchFall = smoothstep01(uFall);

      const beansP = gsap.utils.clamp(0, 1, t / 0.15);
      const roastP = gsap.utils.clamp(0, 1, (t - 0.15) / 0.15);
      const grinderP = gsap.utils.clamp(0, 1, (t - 0.3) / 0.15);
      const swirlP = gsap.utils.clamp(0, 1, (t - 0.45) / 0.15);
      const brewP = gsap.utils.clamp(0, 1, (t - 0.58) / 0.17);
      const pourP = gsap.utils.clamp(0, 1, (t - 0.75) / 0.17);

      // Monotonic beat progress across 0..0.92 (last 0.08 holds Beat 06) without mid-story resets
      s.beansPour = beansP;
      s.roastMix = roastP;
      s.tRoasting = roastP;
      s.grinderMix = grinderP;
      s.tToGrinder = grinderP;
      s.grindSwirl = swirlP;
      s.brewProgress = brewP;
      s.pourProgress = pourP;

      // 6 beats mapped across 0..0.90 (last 0.10 holds Beat 06)
      const beatIndex = Math.min(5, Math.floor(t / 0.15));
      setActiveBeat(beatIndex);
      setRoastActive(t >= 0.13 && t <= 0.33);
      setGrinderActive(t >= 0.28 && t <= 0.48);

      if (roasterLayerRef.current) {
        roasterLayerRef.current.style.transform = `translate3d(0, ${(roastP - 0.5) * -24}px, 0) scale(1.06)`;
      }
      if (grinderLayerRef.current) {
        const eased = gsap.parseEase("power2.inOut")(grinderP);
        const sc = gsap.utils.interpolate(0.95, 0.9, eased);
        const py = (eased - 0.5) * -18; // parallax <= 24px
        grinderLayerRef.current.style.transform = `translate3d(0, ${py}px, 0) scale(${sc})`;
        updateGrinderAnchors();
      }
    };

    const onScrollOrResize = () => {
      updateGrinderAnchors();
      syncScrollMetrics(latestStoryProgress);
    };
    window.addEventListener("scroll", onScrollOrResize, { passive: true });
    window.addEventListener("resize", onScrollOrResize, { passive: true });

    const ctx = gsap.context(() => {
      const st = ScrollTrigger.create({
        trigger: el,
        start: "top top",
        end: "+=500%",
        pin: true,
        pinSpacing: true,
        scrub: 0.35,
        onUpdate: (self) => {
          syncScrollMetrics(self.progress);
        },
      });
      syncScrollMetrics(st.progress);
    }, el);

    return () => {
      window.removeEventListener("scroll", onScrollOrResize);
      window.removeEventListener("resize", onScrollOrResize);
      ctx.revert();
    };
  }, [scrollRef, isMobile, reducedMotion]);

  // Mobile (<=768px) / reduced-motion static stacked cards with fade-up reveal & NO particles
  if (isMobile || reducedMotion) {
    return (
      <section
        id="story"
        className="relative z-20 bg-[#2B140B] px-4 pt-20 pb-16 text-[#FFF9F1] sm:px-8"
      >
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#F3EBDD] to-transparent"
          aria-hidden="true"
        />
        <div className="relative z-10 mx-auto flex max-w-2xl flex-col gap-8">
          {BEATS.map((beat, idx) => (
            <motion.article
              key={beat.id}
              id={beat.id}
              initial={reducedMotion ? undefined : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.12 }}
              transition={{ duration: 0.55, delay: idx * 0.08, ease: [0.215, 0.61, 0.355, 1] }}
              className="overflow-hidden rounded-sm border border-[#B87333]/35 bg-[#361A0E]/90 p-5"
            >
              <div className="mb-2 flex items-center justify-between text-xs text-[#F2C66D]">
                <span>{beat.kicker}</span>
                <span dir="ltr" className="font-num font-bold">
                  {beat.step} / 06
                </span>
              </div>
              <h2 className="font-display text-2xl font-bold text-[#FFF9F1]">{beat.title}</h2>
              <p className="mt-2 text-base leading-relaxed text-[#F3EBDD]/90">{beat.body}</p>
              <div className="mt-4 overflow-hidden rounded-sm bg-[#2B140B]/70 p-3">
                <img
                  src={beat.mobileImg}
                  alt={beat.title}
                  loading="lazy"
                  draggable={false}
                  className={`mx-auto h-48 w-full rounded-sm ${beat.mobileImgPos}`}
                />
              </div>
              <p className="mt-3 text-sm text-[#D9A88A]">{beat.badge}</p>
            </motion.article>
          ))}
        </div>
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#F3EBDD] to-transparent"
          aria-hidden="true"
        />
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

      {/* Smooth Cream ↔ Dark-Brown Crossfade Transitions */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 z-10 h-24 bg-gradient-to-b from-[#F3EBDD]/90 to-transparent"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-24 bg-gradient-to-t from-[#F3EBDD]/90 to-transparent"
        aria-hidden="true"
      />

      {/* Beat 2: Roaster multi-layer parallax */}
      <div
        ref={roasterLayerRef}
        className={`pointer-events-none absolute inset-0 transition-opacity duration-600 ease-in-out ${
          roastActive ? "opacity-38" : "opacity-0"
        }`}
        aria-hidden="true"
      >
        <img src="/assets/roaster.webp" alt="" className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_60%,rgba(184,115,51,0.35),rgba(43,20,11,0.92)_75%)]" />
      </div>

      {/* Beat 3: Grinder Scene (full grinder framed >= 24px under navbar & >= 80px above bottom cream fade, feathered >= 240px wall seam, warm glow behind right card) */}
      <div
        className={`pointer-events-none absolute inset-0 transition-opacity duration-600 ease-in-out ${
          grinderActive ? "opacity-100" : "opacity-0"
        }`}
        aria-hidden="true"
      >
        {/* Subtle warm copper/amber glow behind right-side card */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 82% 52%, rgba(184,115,51,0.18) 0%, rgba(43,20,11,0) 52%)",
          }}
        />

        {/* Contained Grinder Frame: top >= 88px (24px below 64px navbar), bottom >= 96px (above bottom cream fade) */}
        <div
          ref={grinderLayerRef}
          className="absolute top-[88px] bottom-[96px] left-0 w-full will-change-transform md:w-[68%]"
          style={{
            WebkitMaskImage:
              "radial-gradient(ellipse 56% 52% at 36% 52%, black 38%, rgba(0,0,0,0.65) 58%, transparent 94%)",
            maskImage:
              "radial-gradient(ellipse 56% 52% at 36% 52%, black 38%, rgba(0,0,0,0.65) 58%, transparent 94%)",
          }}
        >
          <img
            ref={grinderImgRef}
            src="/assets/grinder.webp"
            alt=""
            className="h-full w-full object-contain object-center md:object-left"
          />
          {/* Multiply pass masked around the bright copper grinder so marble wall reads warm dark brown */}
          <div
            className="absolute inset-0 bg-[#2B140B] opacity-55 mix-blend-multiply"
            style={{
              WebkitMaskImage:
                "radial-gradient(circle at 34% 55%, transparent 15%, black 34%)",
              maskImage:
                "radial-gradient(circle at 34% 55%, transparent 15%, black 34%)",
            }}
          />
        </div>

        {/* Feathered directional dark overlay (>= 240px transition) + darkened left edge */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(90deg, rgba(43,20,11,0.52) 0%, rgba(43,20,11,0.12) 16%, rgba(43,20,11,0.12) 42%, rgba(43,20,11,0.78) 68%, rgba(43,20,11,0.95) 100%)",
          }}
        />
      </div>

      <div className="relative z-20 mx-auto grid w-full max-w-7xl grid-cols-12 items-center gap-8">
        {/* Right Column: Narrative Card */}
        <div className="col-span-4">
          <div className="rounded-sm border border-[#B87333]/40 bg-[#2B140B]/90 p-7 shadow-xl backdrop-blur-md">
            <div className="mb-3 flex items-center justify-between text-xs text-[#F2C66D]">
              <span>{currentBeat.kicker}</span>
              <span dir="ltr" className="font-num font-bold">
                {currentBeat.step} / 06
              </span>
            </div>

            <h2 className="font-display text-3xl font-bold leading-snug text-[#FFF9F1] sm:text-4xl">
              {currentBeat.title}
            </h2>

            <p className="mt-4 text-base leading-relaxed text-[#F3EBDD]/90">{currentBeat.body}</p>

            {/* Step progress pips (6 synced dots, explicit LTR order) */}
            <div className="mt-6 flex items-center justify-between gap-3 border-t border-[#B87333]/25 pt-4">
              <span className="text-xs text-[#D9A88A]">{currentBeat.badge}</span>
              <div dir="ltr" className="flex items-center gap-1.5">
                {BEATS.map((b, i) => (
                  <span
                    key={b.id}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      i === activeBeat ? "w-7 bg-[#F2C66D]" : "w-2 bg-[#B87333]/40"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Center/Left 3D, Roaster & Grinder Stage */}
        <div
          className="relative col-span-8 flex min-h-[380px] items-center justify-center"
          aria-hidden="true"
        >
          <div id="anchor-roaster" className="h-72 w-72" />
        </div>
      </div>
    </section>
  );
}
