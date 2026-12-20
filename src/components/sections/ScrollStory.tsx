import ButtonArrow from "../ui/ButtonArrow";
import { useEffect, useRef, useState } from "react";
import { useLanguage } from "../../LanguageProvider";
import useReducedMotion from "../../useReducedMotion";
import { drawScene, sceneSources } from "./journeyScene";

const steps = [
  ["الأصل", "البداية حبّة خضرا", "بنفرز حبوب البن الأخضر ونختار الحبوب المتقاربة في الحجم عشان تتحمّص بالتساوي."],
  ["التحميص", "فاتح، وسط، أو غامق", "تدور الحبوب داخل المحمصة ويتغيّر لونها تدريجيًا. نوقف التحميص عند الدرجة اللي بتحبها."],
  ["الطحن", "من الحبّة للمطحنة", "بعد ما تبرد الحبوب، نطحنها على درجة ناعمة تناسب القهوة التركية."],
  ["التعبئة", "الريحة جوّه الكيس", "بنعبّي البن المطحون ونقفل الكيس بإحكام عشان تحتفظ القهوة بريحتها لحد ما تفتحه."],
  ["المجموعة", "دورك تختار", "اختار درجة التحميص والخلطة والوزن المناسب لفنجانك."],
];

// Keep tap targets on the same timeline as manual scrolling, including both end pauses.
const leadIn = .12;
const timeline = steps.length - 1 + leadIn + .23;

function travel(root: HTMLElement) {
  const { top, height } = root.getBoundingClientRect();
  return { top, distance: Math.max(1, height - root.firstElementChild!.clientHeight) };
}

export default function ScrollStory({ onScrollTo }: { onScrollTo: (selector: string) => void }) {
  const { t } = useLanguage();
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
      const t = Math.min(1, Math.max(0, (now - started) / duration));
      const eased = t * t * (3 - 2 * t);
      window.scrollTo({ top: start + delta * eased, behavior: "instant" });
      if (t < 1) requestAnimationFrame(advance);
      else cancel();
    }
    requestAnimationFrame(advance);
  }

  useEffect(() => {
    const root = section.current!;
    const surface = canvas.current!;
    const context = surface.getContext("2d");
    let images: HTMLImageElement[] = [];
    let frame = 0;
    let previous = -1;
    function render() {
      frame = 0;
      const { top, distance } = travel(root);
      const progress = Math.max(0, Math.min(steps.length - 1, -top / distance * timeline - leadIn));
      const index = Math.round(progress);
      if (previous !== index) {
        previous = index;
        setActive(index);
      }
      const position = reduced ? index : progress;
      // Pause on each label, then glide to the next as the scene changes.
      const from = Math.floor(position);
      const t = Math.max(0, Math.min(1, (position - from - .22) / .56));
      const tab = from + t * t * (3 - 2 * t);
      const fraction = tab / (steps.length - 1);
      arc.current?.setAttribute("stroke-dashoffset", String(100 * (1 - fraction)));
      pointer.current?.setAttribute("transform", `rotate(${360 * fraction} 300 300)`);
      tabs.current?.style.setProperty("--tab", String(tab));
      if (!context) return;
      const size = Math.min(1200, Math.round(surface.clientWidth * window.devicePixelRatio));
      if (!size) return;
      if (size !== surface.width) surface.width = surface.height = size;
      drawScene(context, images, position);
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(render);
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        if (!images.length) images = sceneSources.map(src => {
          const image = new Image();
          image.onload = schedule;
          image.src = src;
          return image;
        });
        window.addEventListener("scroll", schedule, { passive: true });
        window.addEventListener("resize", schedule);
        schedule();
      } else {
        window.removeEventListener("scroll", schedule);
        window.removeEventListener("resize", schedule);
      }
    }, { rootMargin: "650px 0px" });
    observer.observe(root);
    return () => {
      observer.disconnect();
      images.forEach(image => image.onload = null);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      cancelAnimationFrame(frame);
    };
  }, [reduced]);

  return (
    <section id="story" ref={section} aria-labelledby="journey-heading" className="journey">
      <div className="journey-stage">
        <div className="journey-copy">
          <h2 id="journey-heading" className="sr-only">{t("رحلة البن")}</h2>
          <div className="grid">
            {steps.map(([name, title, text], index) => (
              <article key={name} className="col-start-1 row-start-1" aria-hidden={active !== index}>
                <h3 className="journey-title">{t(title)}</h3>
                <p className="max-w-md text-pretty leading-relaxed text-[#6a402a]">{t(text)}</p>
              </article>
            ))}
          </div>
          <button type="button" onClick={() => onScrollTo("#products")}
            className="inline-flex items-center gap-3 rounded-xl bg-[#8b3d18] px-6 py-2.5 text-sm font-bold text-[#fff8ee] hover:bg-[#632a10] lg:px-8 lg:py-3 lg:text-base">
            {t("تسوّق الآن")} <ButtonArrow direction="down" />
          </button>
        </div>
        <div className="journey-art" aria-hidden="true">
          <svg className="journey-dial" viewBox="0 0 600 600" fill="none" stroke="currentColor">
            <circle cx="300" cy="300" r="269" opacity=".32" />
            <circle cx="300" cy="300" r="285" opacity=".28" />
            <g transform="rotate(-90 300 300)">
              <circle ref={arc} cx="300" cy="300" r="285" pathLength="100"
                strokeDasharray="100" strokeDashoffset="100" strokeWidth="3" />
              {steps.slice(1, -1).map(([name], i) => (
                <circle key={name} transform={`rotate(${360 * (i + 1) / (steps.length - 1)} 300 300)`}
                  cx="585" cy="300" r="5" fill={active > i ? "currentColor" : "#fff5e7"} strokeWidth="2" />
              ))}
              <circle cx="585" cy="300" r="13" fill="#fff5e7" strokeWidth="2" />
              <circle cx="585" cy="300" r="5" fill="currentColor" />
              <circle ref={pointer} cx="585" cy="300" r="9" fill="currentColor" stroke="#fff5e7" strokeWidth="2" />
            </g>
          </svg>
          <canvas ref={canvas} width="600" height="600" className="journey-scene" />
        </div>
        <ol ref={tabs} className="journey-progress" aria-label={t("مراحل رحلة البن")}>
          {steps.map(([name], index) => (
            <li key={name}>
              <button type="button" className="h-full w-full rounded-xl"
                aria-current={index === active ? "step" : undefined} onClick={() => goToStep(index)}>
                {t(name)}
              </button>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
