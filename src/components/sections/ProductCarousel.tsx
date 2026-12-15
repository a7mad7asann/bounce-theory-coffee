import { motion, useReducedMotion } from "framer-motion";
import { useRef, useState } from "react";
import {
  getWhatsAppOrderUrl,
  PRODUCTS,
  PRODUCT_SIZES,
  type CoffeeWeight,
  type ProductItem,
} from "../../data/products";
import MagneticButton from "../ui/MagneticButton";
import RevealText from "../ui/RevealText";

function ProductCard({ product, reducedMotion }: { product: ProductItem; reducedMotion: boolean }) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const cardRef = useRef<HTMLDivElement>(null);

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -py * 7, ry: px * 7 });
  };

  const onLeave = () => setTilt({ rx: 0, ry: 0 });

  return (
    <motion.article
      ref={cardRef}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      animate={{ rotateX: tilt.rx, rotateY: tilt.ry }}
      transition={{ type: "spring", stiffness: 240, damping: 24 }}
      style={{ transformPerspective: 900 }}
      className="group relative flex w-[280px] shrink-0 snap-center flex-col justify-between rounded-sm border border-[#B87333]/30 bg-[#FFF9F1] p-5 shadow-sm sm:w-[310px]"
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-sm bg-[#D9A88A]/35 px-2.5 py-0.5 text-xs font-semibold text-[#2B140B]">
            {product.line}
          </span>
          <span className="font-num rounded-sm border border-[#B87333]/40 bg-[#F3EBDD] px-2.5 py-0.5 text-xs font-bold text-[#2B140B]">
            {product.size}
          </span>
        </div>

        <div className="my-4 flex h-56 items-center justify-center rounded-sm bg-[#F3EBDD]/75 p-4">
          <img
            src={product.image}
            alt={`${product.name} وزن ${product.size}`}
            loading="lazy"
            className="h-48 w-auto object-contain drop-shadow-md transition-transform duration-300 group-hover:scale-105"
          />
        </div>

        <h3 className="font-display text-2xl font-bold text-[#2B140B]">{product.name}</h3>
        <p className="mt-1 text-xs text-[#704E3A]">
          {product.roast} • {product.servings}
        </p>
        <p className="mt-2 text-sm font-semibold text-[#B87333]">{product.price}</p>
      </div>

      <div className="mt-5 border-t border-[#DFCBB7] pt-4">
        <MagneticButton
          href={getWhatsAppOrderUrl(product.name, product.size)}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full !py-2.5"
        >
          اطلب الآن
        </MagneticButton>
      </div>
    </motion.article>
  );
}

export default function ProductCarousel() {
  const reducedMotion = Boolean(useReducedMotion());
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeLine, setActiveLine] = useState<"all" | "قهوة تركية فاخرة" | "قهوة تركي">("all");
  const [activeSize, setActiveSize] = useState<"all" | CoffeeWeight>("all");

  const filtered = PRODUCTS.filter((p) => {
    const lineMatch = activeLine === "all" || p.line === activeLine;
    const sizeMatch = activeSize === "all" || p.size === activeSize;
    return lineMatch && sizeMatch;
  });

  const scrollTrack = (dir: "prev" | "next") => {
    if (!trackRef.current) return;
    trackRef.current.scrollBy({
      left: dir === "next" ? -340 : 340,
      behavior: reducedMotion ? "auto" : "smooth",
    });
  };

  return (
    <section
      id="products"
      className="relative z-20 overflow-hidden bg-[#F3EBDD] py-24 text-[#2B140B] sm:py-32"
    >
      {/* Low-opacity copper/gold Arabic pattern background */}
      <div
        className="copper-pattern-overlay pointer-events-none absolute inset-0 opacity-[0.07]"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <RevealText>
              <span className="text-xs font-bold text-[#B87333]">المجموعة الكاملة</span>
            </RevealText>
            <RevealText delay={0.08}>
              <h2 className="font-display mt-2 text-4xl font-bold text-[#2B140B] sm:text-5xl">
                قهوة تركي وقهوة تركية فاخرة
              </h2>
            </RevealText>
            <RevealText delay={0.14}>
              <p className="mt-2 max-w-xl text-sm text-[#704E3A] sm:text-base">
                متوفرة بخمسة أوزان عملية (10g إلى 250g) تناسب ضيافتك اليومية والمناسبات الخاصة.
              </p>
            </RevealText>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => scrollTrack("prev")}
              aria-label="السابق"
              className="flex h-11 w-11 items-center justify-center rounded-sm border border-[#B87333]/50 bg-[#FFF9F1] text-lg text-[#2B140B] transition-colors hover:border-[#2B140B]"
            >
              →
            </button>
            <button
              type="button"
              onClick={() => scrollTrack("next")}
              aria-label="التالي"
              className="flex h-11 w-11 items-center justify-center rounded-sm border border-[#B87333]/50 bg-[#FFF9F1] text-lg text-[#2B140B] transition-colors hover:border-[#2B140B]"
            >
              ←
            </button>
          </div>
        </div>

        {/* Line & Size Filters */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-y border-[#B87333]/25 py-4">
          <div className="flex flex-wrap gap-2" role="group" aria-label="تصفية حسب الخط">
            {(["all", "قهوة تركية فاخرة", "قهوة تركي"] as const).map((line) => (
              <button
                key={line}
                type="button"
                onClick={() => setActiveLine(line)}
                className={`rounded-sm px-4 py-1.5 text-xs font-bold transition-colors ${
                  activeLine === line
                    ? "bg-[#2B140B] text-[#F2C66D]"
                    : "border border-[#B87333]/35 bg-[#FFF9F1] text-[#2B140B] hover:border-[#B87333]"
                }`}
              >
                {line === "all" ? "كل الإصدارات" : line}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-2" role="group" aria-label="تصفية حسب الوزن">
            <button
              type="button"
              onClick={() => setActiveSize("all")}
              className={`rounded-sm px-3 py-1 text-xs font-bold transition-colors ${
                activeSize === "all"
                  ? "bg-[#B87333] text-[#FFF9F1]"
                  : "border border-[#B87333]/35 bg-[#FFF9F1] text-[#2B140B]"
              }`}
            >
              كل الأوزان
            </button>
            {PRODUCT_SIZES.map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => setActiveSize(size)}
                className={`font-num rounded-sm px-3 py-1 text-xs font-bold transition-colors ${
                  activeSize === size
                    ? "bg-[#B87333] text-[#FFF9F1]"
                    : "border border-[#B87333]/35 bg-[#FFF9F1] text-[#2B140B]"
                }`}
              >
                {size}
              </button>
            ))}
          </div>
        </div>

        {/* RTL Horizontal Carousel */}
        <div
          ref={trackRef}
          className="mt-10 flex snap-x snap-mandatory gap-6 overflow-x-auto pb-6 [scrollbar-width:thin]"
        >
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} reducedMotion={reducedMotion} />
          ))}
        </div>
      </div>
    </section>
  );
}
