import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import {
  PRODUCTS,
  PRODUCT_SIZES,
  type CoffeeWeight,
  type ProductItem,
} from "../../data/products";
import RevealText from "../ui/RevealText";
import WhatsAppOrderButton from "../ui/WhatsAppOrderButton";

function ProductCard({
  product,
  isFocused,
  dimmed,
  onFocusCard,
  onBlurCard,
  reducedMotion,
}: {
  product: ProductItem;
  isFocused: boolean;
  dimmed: boolean;
  onFocusCard: () => void;
  onBlurCard: () => void;
  reducedMotion: boolean;
}) {
  const [imgTilt, setImgTilt] = useState({ rx: 0, ry: 0 });
  const cardRef = useRef<HTMLDivElement>(null);

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setImgTilt({ rx: -py * 16, ry: px * 16 });
  };

  const onLeave = () => {
    setImgTilt({ rx: 0, ry: 0 });
    onBlurCard();
  };

  return (
    <motion.article
      layout
      ref={cardRef}
      onMouseEnter={onFocusCard}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      initial={reducedMotion ? undefined : { opacity: 0, scale: 0.94 }}
      animate={{
        opacity: dimmed ? 0.72 : 1,
        scale: isFocused && !reducedMotion ? 1.05 : 1,
      }}
      exit={reducedMotion ? undefined : { opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className={`group relative flex w-[282px] shrink-0 snap-center flex-col justify-between rounded-sm border bg-[#FFF9F1] p-5 transition-shadow sm:w-[312px] ${
        isFocused
          ? "z-10 border-[#B87333] shadow-[0_14px_36px_rgba(184,115,51,0.18)]"
          : "border-[#DFCBB7] shadow-sm"
      }`}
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

        <div className="my-4 flex h-56 items-center justify-center" style={{ perspective: 900 }}>
          <motion.img
            src={product.image}
            alt={`${product.name} وزن ${product.size}`}
            loading="lazy"
            draggable={false}
            style={{ WebkitUserDrag: "none" } as React.CSSProperties}
            animate={{ rotateX: imgTilt.rx, rotateY: imgTilt.ry }}
            transition={{ type: "spring", stiffness: 220, damping: 20 }}
            className="h-52 w-auto object-contain drop-shadow-lg"
          />
        </div>

        <h3 className="font-display text-2xl font-bold text-[#2B140B]">{product.name}</h3>
        <p className="mt-1 text-sm text-[#704E3A]">
          {product.roast} • {product.servings}
        </p>
        <p className="mt-2 text-sm font-bold text-[#B87333]">{product.price}</p>
      </div>

      <div className="mt-5 border-t border-[#DFCBB7] pt-4">
        <WhatsAppOrderButton
          productName={product.name}
          size={product.size}
          label="اطلب الآن"
          className="w-full !py-2.5"
        />
      </div>
    </motion.article>
  );
}

export default function ProductCarousel() {
  const reducedMotion = Boolean(useReducedMotion());
  const trackRef = useRef<HTMLDivElement>(null);
  const dragState = useRef({ active: false, startX: 0, scrollLeft: 0 });
  const [activeLine, setActiveLine] = useState<"all" | "قهوة تركية فاخرة" | "قهوة تركي">("all");
  const [activeSize, setActiveSize] = useState<"all" | CoffeeWeight>("all");
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const filtered = PRODUCTS.filter((p) => {
    const lineMatch = activeLine === "all" || p.line === activeLine;
    const sizeMatch = activeSize === "all" || p.size === activeSize;
    return lineMatch && sizeMatch;
  });

  // Reset scroll position when filters change so cards never sit off-screen
  useEffect(() => {
    if (trackRef.current) {
      trackRef.current.scrollLeft = 0;
    }
  }, [activeLine, activeSize]);

  const scrollTrack = (dir: "prev" | "next") => {
    if (!trackRef.current) return;
    trackRef.current.scrollBy({
      left: dir === "next" ? -340 : 340,
      behavior: reducedMotion ? "auto" : "smooth",
    });
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || !trackRef.current) return;
    if ((e.target as HTMLElement).closest("a, button")) return;
    dragState.current = {
      active: true,
      startX: e.clientX,
      scrollLeft: trackRef.current.scrollLeft,
    };
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragState.current.active || !trackRef.current) return;
    const dx = e.clientX - dragState.current.startX;
    trackRef.current.scrollLeft = dragState.current.scrollLeft - dx;
  };

  const onPointerUp = () => {
    dragState.current.active = false;
  };

  const centerCards = filtered.length <= 3;

  return (
    <section
      id="products"
      className="section-pad relative z-20 overflow-hidden bg-[#F3EBDD] px-4 text-[#2B140B] sm:px-8"
    >
      <div
        className="copper-pattern-overlay pointer-events-none absolute inset-0 opacity-[0.07]"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto max-w-7xl">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <RevealText>
              <span className="text-sm font-bold text-[#B87333]">المجموعة الكاملة</span>
            </RevealText>
            <RevealText mask delay={0.08}>
              <h2 className="font-display mt-2 text-4xl font-bold text-[#2B140B] sm:text-5xl">
                قهوة تركي وقهوة تركية فاخرة
              </h2>
            </RevealText>
            <RevealText delay={0.14}>
              <p className="mt-2 max-w-xl text-base text-[#704E3A]">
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

        {/* Filters */}
        <div className="mt-8 flex flex-col gap-4 border-y border-[#B87333]/25 py-4 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap gap-2" role="group" aria-label="تصفية حسب الخط">
            {(["all", "قهوة تركية فاخرة", "قهوة تركي"] as const).map((line) => (
              <button
                key={line}
                type="button"
                onClick={() => setActiveLine(line)}
                className={`rounded-sm px-4 py-1.5 text-sm font-bold transition-colors ${
                  activeLine === line
                    ? "bg-[#2B140B] text-[#F2C66D]"
                    : "border border-[#B87333]/35 bg-[#FFF9F1] text-[#2B140B] hover:border-[#B87333]"
                }`}
              >
                {line === "all" ? "كل الإصدارات" : line}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-2 sm:flex sm:flex-wrap" role="group" aria-label="تصفية حسب الوزن">
            <button
              type="button"
              onClick={() => setActiveSize("all")}
              className={`rounded-sm px-3 py-1.5 text-sm font-bold transition-colors ${
                activeSize === "all"
                  ? "bg-[#B87333] text-[#FFF9F1]"
                  : "border border-[#B87333]/35 bg-[#FFF9F1] text-[#2B140B]"
              }`}
            >
              الكل
            </button>
            {PRODUCT_SIZES.map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => setActiveSize(size)}
                className={`font-num rounded-sm px-3 py-1.5 text-sm font-bold transition-colors ${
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

        {/* RTL Horizontal Carousel (no text selection or blue image highlight while dragging) */}
        <div
          ref={trackRef}
          onDragStart={(e) => e.preventDefault()}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerLeave={onPointerUp}
          className={`scrollbar-none mt-8 flex min-h-[540px] cursor-grab snap-x snap-mandatory gap-6 overflow-x-auto px-2 py-6 select-none touch-pan-y active:cursor-grabbing ${
            centerCards ? "md:justify-center" : ""
          }`}
        >
          <AnimatePresence mode="popLayout">
            {filtered.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isFocused={hoveredId === product.id}
                dimmed={hoveredId !== null && hoveredId !== product.id}
                onFocusCard={() => setHoveredId(product.id)}
                onBlurCard={() => setHoveredId(null)}
                reducedMotion={reducedMotion}
              />
            ))}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
