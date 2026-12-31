import ButtonArrow from "../ui/ButtonArrow";
import { useEffect, useRef, useState } from "react";
import { useLanguage } from "../../LanguageProvider";
import useReducedMotion from "../../useReducedMotion";
import { drawScene, sceneSources } from "./journeyScene";
import type { CoffeeStoryProps } from "../../types/storefront";

const defaultSteps = [
  { id: "origin", tabLabel: { ar: "الأصل", en: "Origin" }, title: { ar: "البداية حبّة خضرا", en: "It starts with a green bean" }, description: { ar: "بنفرز حبوب البن الأخضر ونختار الحبوب المتقاربة في الحجم عشان تتحمّص بالتساوي.", en: "We sort green beans by size so they roast evenly." }, enabled: true },
  { id: "roasting", tabLabel: { ar: "التحميص", en: "Roasting" }, title: { ar: "فاتح، وسط، أو غامق", en: "Light, medium or dark" }, description: { ar: "تدور الحبوب داخل المحمصة ويتغيّر لونها تدريجيًا. نوقف التحميص عند الدرجة اللي بتحبها.", en: "The beans deepen in colour as they turn in the drum. We stop the roast at just the right shade for your cup." }, enabled: true },
  { id: "grinding", tabLabel: { ar: "الطحن", en: "Grinding" }, title: { ar: "من الحبّة للمطحنة", en: "From bean to mill" }, description: { ar: "بعد ما تبرد الحبوب، نطحنها على درجة ناعمة تناسب القهوة التركية.", en: "Once the beans have cooled, we grind them to the fine powder that gives Turkish coffee its texture." }, enabled: true },
  { id: "packing", tabLabel: { ar: "التعبئة", en: "Packing" }, title: { ar: "الريحة جوّه الكيس", en: "Sealing in the aroma" }, description: { ar: "بنعبّي البن المطحون ونقفل الكيس بإحكام عشان تحتفظ القهوة بريحتها لحد ما تفتحه.", en: "We seal the freshly ground coffee in a pouch to keep its aroma inside until you open it." }, enabled: true },
  { id: "collection", tabLabel: { ar: "المجموعة", en: "Collection" }, title: { ar: "دورك تختار", en: "Your turn to choose" }, description: { ar: "اختار درجة التحميص والخلطة والوزن المناسب لفنجانك.", en: "Choose your roast, blend and pack size." }, enabled: true },
];

// Keep tap targets on the same timeline as manual scrolling, including both end pauses.
const leadIn = .12;

function travel(root: HTMLElement) {
  const { top, height } = root.getBoundingClientRect();
  return { top, distance: Math.max(1, height - root.firstElementChild!.clientHeight) };
}

export default function ScrollStory({ onScrollTo, config }: { onScrollTo: (selector: string) => void; config?: CoffeeStoryProps }) {
  const { t, isEnglish } = useLanguage();
  const activeSteps = (config?.steps ?? defaultSteps).filter((s) => s.enabled);
  const steps = activeSteps.length > 0 ? activeSteps : defaultSteps;
  const timeline = Math.max(1, steps.length - 1) + leadIn + .23;
  const sectionTitle = config ? (isEnglish ? config.sectionTitle.en || config.sectionTitle.ar : config.sectionTitle.ar) : t("رحلة البن");
  const showCta = config ? config.showCtaButton && config.ctaButton.enabled : true;
  const ctaLabel = config ? (isEnglish ? config.ctaButton.label.en || config.ctaButton.label.ar : config.ctaButton.label.ar) : t("تسوّق الآن");
  const ctaTarget = config?.ctaButton.target || "#products";

  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const arc = useRef<SVGCircleElement>(null);
  const pointer = useRef<SVGCircleElement>(null);
  const tabs = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState(0);
  const reduced = useReducedMotion();

  const transition = useRef<AbortController | null>(null);
  useEffect(() => () => transition.current?.abort(), [reduced]);

  function goToStep(index: number) {
    transition.current?.abort();
    const { top, distance } = travel(section.current!);
    const start = window.scrollY;
    const delta = top + distance * (index + leadIn) / timeline;
    if (reduced || Math.abs(delta) < 2) {
      window.scrollTo({ top: start + delta, behavior: "instant" });
      return;
    }

    const controller = new AbortController();
    transition.current = controller;
    const cancel = () => controller.abort();
    for (const event of ["wheel", "pointerdown", "touchstart", "keydown", "resize", "popstate"]) {
      window.addEventListener(event, cancel, { passive: true, signal: controller.signal });
    }

    const stages = Math.abs(delta) * timeline / distance;
    const duration = Math.max(450, 550 + 750 * stages);
    const started = performance.now();
    function advance(now: number) {
      if (controller.signal.aborted) return;
      const prog = Math.min(1, Math.max(0, (now - started) / duration));
      const eased = prog * prog * (3 - 2 * prog);
      window.scrollTo({ top: start + delta * eased, behavior: "instant" });
      if (prog < 1) requestAnimationFrame(advance);
      else cancel();
    }
    requestAnimationFrame(advance);
  }

  useEffect(() => {
    const root = section.current!;
    const surface = canvas.current!;
    const context = surface.getContext("2d");
    const images = sceneSources.map(() => new Image());
    function loadImage(index: number) {
      const image = images[index];
      if (image.hasAttribute("src")) return;
      image.decoding = "async";
      image.onload = image.onerror = schedule;
      image.src = sceneSources[index];
    }
    let frame = 0;
    let previous = -1;
    function render() {
      frame = 0;
      const { top, distance } = travel(root);
      const maxIndex = Math.max(1, steps.length - 1);
      const progress = Math.max(0, Math.min(maxIndex, -top / distance * timeline - leadIn));
      const index = Math.min(steps.length - 1, Math.round(progress));
      if (previous !== index) {
        previous = index;
        setActive(index);
      }
      const position = reduced ? index : progress;
      const from = Math.floor(position);
      const frac = Math.max(0, Math.min(1, (position - from - .22) / .56));
      const tab = from + frac * frac * (3 - 2 * frac);
      const fraction = tab / maxIndex;
      arc.current?.setAttribute("stroke-dashoffset", String(100 * (1 - fraction)));
      pointer.current?.setAttribute("transform", `rotate(${360 * fraction} 300 300)`);
      tabs.current?.style.setProperty("--tab", String(tab));
      if (!context) return;
      const size = Math.min(1200, Math.round(surface.clientWidth * window.devicePixelRatio));
      if (!size) return;
      if (size !== surface.width) surface.width = surface.height = size;
      // Scale progress to 0..4 for canvas scene even if steps were toggled
      const scenePos = (position / maxIndex) * 4;
      loadImage(0);
      if (top <= 0) loadImage(1);
      // Give the packs a full stage to load before they enter after grinding.
      if (scenePos >= 1) {
        for (let i = 2; i < images.length; i++) loadImage(i);
      }
      // Only wait for images used in the current frame, even on a direct jump.
      const pending = (scenePos < 1.12 && !images[0].complete)
        || (scenePos > .88 && scenePos < 2 && !images[1].complete)
        || (scenePos > 2.12 && !images[3].complete)
        || (scenePos > 3.48 && (!images[2].complete || !images[4].complete));
      if (!pending) drawScene(context, images, scenePos);
      surface.toggleAttribute("data-ready", !pending);
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(render);
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        window.addEventListener("scroll", schedule, { passive: true });
        window.addEventListener("resize", schedule);
        schedule();
      } else {
        window.removeEventListener("scroll", schedule);
        window.removeEventListener("resize", schedule);
      }
    }, { rootMargin: "100px 0px" });
    observer.observe(root);
    return () => {
      observer.disconnect();
      images.forEach(image => image.onload = image.onerror = null);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      cancelAnimationFrame(frame);
    };
  }, [reduced, steps.length, timeline]);

  return (
    <section id="story" ref={section} aria-labelledby="journey-heading" className="journey">
      <div className="journey-stage">
        <div className="journey-copy">
          <h2 id="journey-heading" className="sr-only">{sectionTitle}</h2>
          <div className="grid">
            {steps.map((step, index) => (
              <article key={step.id} className="col-start-1 row-start-1" aria-hidden={active !== index}>
                <h3 className="journey-title">{isEnglish ? step.title.en || step.title.ar : step.title.ar}</h3>
                <p className="max-w-md text-pretty leading-relaxed text-[#6a402a]">
                  {isEnglish ? step.description.en || step.description.ar : step.description.ar}
                </p>
              </article>
            ))}
          </div>
          {showCta && (
            <button type="button" onClick={() => onScrollTo(ctaTarget)}
              className="inline-flex items-center gap-3 rounded-xl bg-[#8b3d18] px-6 py-2.5 text-sm font-bold text-[#fff8ee] hover:bg-[#632a10] lg:px-8 lg:py-3 lg:text-base">
              {ctaLabel} <ButtonArrow direction="down" />
            </button>
          )}
        </div>
        <div className="journey-art" aria-hidden="true">
          <svg className="journey-dial" viewBox="0 0 600 600" fill="none" stroke="currentColor">
            <circle cx="300" cy="300" r="269" opacity=".32" />
            <circle cx="300" cy="300" r="285" opacity=".28" />
            <g transform="rotate(-90 300 300)">
              <circle ref={arc} cx="300" cy="300" r="285" pathLength="100"
                strokeDasharray="100" strokeDashoffset="100" strokeWidth="3" />
              {steps.slice(1, -1).map((step, i) => (
                <circle key={step.id} transform={`rotate(${360 * (i + 1) / Math.max(1, steps.length - 1)} 300 300)`}
                  cx="585" cy="300" r="5" fill={active > i ? "currentColor" : "#fff5e7"} strokeWidth="2" />
              ))}
              <circle cx="585" cy="300" r="13" fill="#fff5e7" strokeWidth="2" />
              <circle cx="585" cy="300" r="5" fill="currentColor" />
              <circle ref={pointer} cx="585" cy="300" r="9" fill="currentColor" stroke="#fff5e7" strokeWidth="2" />
            </g>
          </svg>
          <canvas ref={canvas} width="600" height="600" className="journey-scene" />
          <div className="journey-loader">
            <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeLinecap="round">
              <circle cx="50" cy="50" r="45" opacity=".22" />
              <g className="journey-loader-ring">
                <path d="M50 5a45 45 0 0 1 45 45" strokeWidth="3" />
                <circle cx="95" cy="50" r="4" fill="currentColor" />
              </g>
              <g transform="rotate(34 50 50)">
                <ellipse cx="50" cy="50" rx="19" ry="28" fill="#43200e" stroke="none" />
                <path d="M50 22C32 44 68 56 50 78" stroke="#ffefd1" strokeWidth="3.5" />
                <path d="M39 35Q34 44 36 52" stroke="#ac5725" strokeWidth="2.5" />
              </g>
            </svg>
            {t("بنحضّر الرحلة…")}
          </div>
        </div>
        <ol ref={tabs} className="journey-progress" aria-label={t("مراحل رحلة البن")}>
          {steps.map((step, index) => (
            <li key={step.id}>
              <button type="button" className="h-full w-full rounded-xl"
                aria-current={index === active ? "step" : undefined} onClick={() => goToStep(index)}>
                {isEnglish ? step.tabLabel.en || step.tabLabel.ar : step.tabLabel.ar}
              </button>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
