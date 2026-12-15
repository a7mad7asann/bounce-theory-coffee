import { motion, useReducedMotion } from "framer-motion";
import { lazy, Suspense, useRef, useState } from "react";
import {
  buildWhatsAppOrderUrl,
  PRODUCT_LINES,
  type ProductLine,
  type WeightGrams,
} from "../../data/rawnaqData";
import MagneticButton from "../ui/MagneticButton";
import RevealText from "../ui/RevealText";

const PouchPreviewCanvas = lazy(() => import("../three/PouchPreviewCanvas"));

interface ProductsCarouselProps {
  webglSupported: boolean;
}

interface ProductLineCardProps {
  line: ProductLine;
  webglSupported: boolean;
  reducedMotion: boolean;
}

function ProductLineCard({ line, webglSupported, reducedMotion }: ProductLineCardProps) {
  const [selectedWeight, setSelectedWeight] = useState<WeightGrams>(250);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const cardRef = useRef<HTMLDivElement>(null);

  const activeSize = line.sizes.find((s) => s.weight === selectedWeight) ?? line.sizes[4];

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -py * 5.5, ry: px * 5.5 });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0 });
  };

  return (
    <motion.article
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      animate={{ rotateX: tilt.rx, rotateY: tilt.ry }}
      transition={{ type: "spring", stiffness: 220, damping: 24 }}
      style={{ transformPerspective: 1000 }}
      className="group relative flex w-[86vw] shrink-0 snap-center flex-col justify-between rounded-sm border border-[#DFCBB7] bg-[#FFF9F1] p-6 shadow-sm sm:w-[460px] sm:p-8 lg:w-[520px]"
    >
      {/* Subtle geometric pattern watermark */}
      <div
        className="copper-pattern-overlay pointer-events-none absolute inset-0 opacity-[0.04]"
        aria-hidden="true"
      />

      <div className="relative z-10 flex flex-col gap-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="inline-block rounded-sm bg-[#F2C66D]/30 px-3 py-1 text-xs font-semibold text-[#2B140B]">
              {line.packStyleLabel}
            </span>
            <h3 className="font-display mt-3 text-3xl font-bold text-[#2B140B]">
              {line.title}
            </h3>
            <p className="mt-1 text-sm text-[#704E3A]">{line.subtitle}</p>
          </div>
          <span className="font-num rounded-sm border border-[#B87333]/35 bg-[#F3EBDD] px-3 py-1 text-sm font-bold text-[#2B140B]">
            {activeSize.label}
          </span>
        </div>

        {/* Interactive 3D Drag-to-Rotate Pouch */}
        <div className="relative overflow-hidden rounded-sm border border-[#DFCBB7]/80 bg-[#F3EBDD]/75 py-2">
          <Suspense
            fallback={
              <div className="flex h-64 items-center justify-center">
                <img
                  src={activeSize.image}
                  alt={`${line.title} ${activeSize.label}`}
                  className="h-56 w-auto object-contain"
                />
              </div>
            }
          >
            <PouchPreviewCanvas
              frontUrl={activeSize.image}
              backUrl={line.backTexture}
              sideUrl={line.sideTexture}
              pouchKind={line.pouchKind}
              fallbackImage={activeSize.image}
              fallbackAlt={`${line.title} وزن ${activeSize.label}`}
              webglSupported={webglSupported}
              reducedMotion={reducedMotion}
            />
          </Suspense>
          <span className="pointer-events-none absolute bottom-2 left-3 rounded-sm bg-[#2B140B]/75 px-2.5 py-0.5 text-[11px] text-[#F3EBDD]">
            اسحب للتدوير 360°
          </span>
        </div>

        <p className="text-sm leading-relaxed text-[#704E3A]">{line.description}</p>

        {/* Five Sizes Selector */}
        <div>
          <span className="mb-2 block text-xs font-semibold text-[#2B140B]">
            اختر الوزن الصافي:
          </span>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={`أحجام ${line.title}`}>
            {line.sizes.map((size) => {
              const selected = size.weight === selectedWeight;
              return (
                <button
                  key={size.weight}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setSelectedWeight(size.weight)}
                  className={`font-num rounded-sm border px-3.5 py-1.5 text-sm font-bold transition-colors ${
                    selected
                      ? "border-[#B87333] bg-[#2B140B] text-[#F2C66D]"
                      : "border-[#DFCBB7] bg-[#F3EBDD] text-[#2B140B] hover:border-[#B87333]"
                  }`}
                >
                  {size.label}
                </button>
              );
            })}
          </div>
          <p className="mt-2 text-xs text-[#704E3A]">
            التقدير التقريبي: {activeSize.servings} • {line.roastLabel}
          </p>
        </div>
      </div>

      <div className="relative z-10 mt-6 border-t border-[#DFCBB7] pt-5">
        <MagneticButton
          href={buildWhatsAppOrderUrl(line.title, activeSize.label)}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full"
        >
          اطلب الآن ({activeSize.label}) عبر واتساب
        </MagneticButton>
      </div>
    </motion.article>
  );
}

export default function ProductsCarousel({ webglSupported }: ProductsCarouselProps) {
  const reducedMotion = Boolean(useReducedMotion());
  const trackRef = useRef<HTMLDivElement>(null);

  const scrollTrack = (direction: "prev" | "next") => {
    if (!trackRef.current) return;
    const step = 420;
    // In RTL, negative scrollLeft moves forward (leftward)
    trackRef.current.scrollBy({
      left: direction === "next" ? -step : step,
      behavior: reducedMotion ? "auto" : "smooth",
    });
  };

  return (
    <section
      id="products"
      className="relative z-20 overflow-hidden bg-[#F3EBDD] py-24 text-[#2B140B] sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <RevealText>
              <span className="text-xs font-semibold text-[#B87333]">
                مجموعة رُونَق الكاملة
              </span>
            </RevealText>
            <RevealText delay={0.08}>
              <h2 className="font-display mt-2 text-4xl font-bold text-[#2B140B] sm:text-5xl">
                إصدارات القهوة التركية
              </h2>
            </RevealText>
            <RevealText delay={0.14}>
              <p className="mt-3 max-w-xl text-sm text-[#704E3A] sm:text-base">
                اختر بين الأكياس بسوستة محكمة الإغلاق أو الأكياس الملحومة الكلاسيكية بخمسة أوزان
                تناسب كل مناسبة، ودوّر العبوة ثلاثية الأبعاد لمعاينة تفاصيلها.
              </p>
            </RevealText>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => scrollTrack("prev")}
              aria-label="السابق"
              className="flex h-11 w-11 items-center justify-center rounded-sm border border-[#A67B5B] bg-[#FFF9F1] text-lg text-[#2B140B] transition-colors hover:border-[#B87333] hover:bg-[#D9A88A]/25"
            >
              →
            </button>
            <button
              type="button"
              onClick={() => scrollTrack("next")}
              aria-label="التالي"
              className="flex h-11 w-11 items-center justify-center rounded-sm border border-[#A67B5B] bg-[#FFF9F1] text-lg text-[#2B140B] transition-colors hover:border-[#B87333] hover:bg-[#D9A88A]/25"
            >
              ←
            </button>
          </div>
        </div>

        {/* Horizontal Carousel */}
        <div
          ref={trackRef}
          className="mt-12 flex snap-x snap-mandatory gap-6 overflow-x-auto pb-6 [scrollbar-width:thin]"
        >
          {PRODUCT_LINES.map((line) => (
            <ProductLineCard
              key={line.id}
              line={line}
              webglSupported={webglSupported}
              reducedMotion={reducedMotion}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
