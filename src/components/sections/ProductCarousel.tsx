import ButtonArrow from "../ui/ButtonArrow";
import { useLanguage } from "../../LanguageProvider";
import { Swiper, SwiperSlide } from "swiper/react";
import { A11y, Navigation } from "swiper/modules";
import "swiper/css";
import "swiper/css/a11y";
import PackImage from "../ui/PackImage";
import useReducedMotion from "../../useReducedMotion";
import { useContext, useEffect, useImperativeHandle, useRef, useState, type ReactNode, type Ref } from "react";
import type { Swiper as SwiperInstance } from "swiper";
import { CartContext, OrderContext } from "../ui/OrderProvider";
import { useInquiryOnly, useProducts } from "../../contexts/StorefrontProvider";
import type { ProductsSectionProps, PublicProductVariant } from "../../types/storefront";
import {
  PRODUCTS,
  formatPrice,
  PRODUCT_SIZES,
  ROASTS,
  BLENDS,
  type ProductItem,
} from "../../data/products";

function FilterGroup<T extends string>({ label, icon, options, selected, onSelect }: {
  label: string;
  icon: string;
  options: readonly T[];
  selected: T | null;
  onSelect: (value: T | null) => void;
}) {
  const { t } = useLanguage();
  return (
    <fieldset className="min-w-0 sm:even:border-s sm:even:border-[#E7CFB7] sm:last:col-span-2 xl:last:col-span-1 xl:last:border-s xl:last:border-[#E7CFB7] xl:px-6">
      <legend className="mx-auto mb-2.5 flex items-center gap-2 text-sm font-bold sm:text-base">
        <svg aria-hidden="true" className="size-5 text-[#AC5725]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round">
          <path d={icon} />
        </svg>
        {label}
      </legend>
      <div className="flex flex-wrap justify-center gap-1.5">
        {[null, ...options].map((option) => (
          <button
            type="button"
            key={option ?? "all"}
            aria-pressed={selected === option}
            onClick={() => onSelect(option)}
            className="min-h-11 rounded-xl border border-[#E6D3C2] bg-[#FFF8EF] px-3 text-sm font-semibold hover:border-[#AC5725] aria-pressed:border-[#43200E] aria-pressed:bg-[#43200E] aria-pressed:text-[#FFF5E7]"
          >
            {t(option ?? "الكل")}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function FilterPanel({ count, summary, reset, children }: {
  count: number;
  summary: string;
  reset: () => void;
  children: ReactNode;
}) {
  const { t } = useLanguage();
  const panel = useRef<HTMLDialogElement>(null);
  const [mobile, setMobile] = useState(() => window.matchMedia("(width < 40rem)").matches);
  useEffect(() => {
    const media = window.matchMedia("(width < 40rem)");
    const update = () => setMobile(media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  if (!mobile) {
    return (
      <div className="mt-6 grid grid-cols-2 gap-y-5 rounded-3xl border border-[#E7CFB7] bg-[#FFFBF5] p-6 shadow-[0_8px_28px_#6335160a] xl:grid-cols-[auto_auto_auto] xl:justify-evenly xl:px-0">
        {children}
      </div>
    );
  }
  return (
    <>
      <button type="button" aria-haspopup="dialog" aria-controls="product-filters"
        className="mt-5 flex min-h-14 w-full items-center gap-3 rounded-xl border border-[#DBB794] bg-[#FFFBF5] px-4 py-2 text-start shadow-sm"
        onClick={() => panel.current?.showModal()}>
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6 shrink-0 text-[#AC5725]" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
          <path d="M3 7h3m6 0h9M3 17h9m6 0h3" />
          <circle cx="9" cy="7" r="3" /><circle cx="15" cy="17" r="3" />
        </svg>
        <span className="flex-1 font-bold">{t("فلترة المنتجات")}
          {summary && <span className="block text-sm font-medium text-[#88431E]">{summary}</span>}
        </span>
        <svg aria-hidden="true" className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m6 9 6 6 6-6" /></svg>
      </button>
      <dialog id="product-filters" ref={panel} aria-labelledby="filter-title" data-lenis-prevent
        onClick={e => { if (e.target === e.currentTarget) panel.current?.close(); }}
        className="fixed inset-0 m-auto mb-0 max-h-[92dvh] w-full max-w-none overflow-y-auto overscroll-contain rounded-t-3xl bg-[#FFF9F1] text-[#43200E] shadow-2xl backdrop:bg-[#261208]/55 backdrop:backdrop-blur-sm">
        <div>
          <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#E7CFB7] bg-[#FFF9F1] px-5 py-3">
            <h3 id="filter-title" className="text-xl font-bold">{t("فلترة المنتجات")}</h3>
            <button type="button" aria-label={t("إغلاق الفلاتر")} className="grid size-11 shrink-0 place-items-center rounded-xl border border-[#DFCBB7]" onClick={() => panel.current?.close()}>
              <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path strokeLinecap="round" d="M5 5l14 14M19 5 5 19" />
              </svg>
            </button>
          </div>
          <div className="grid gap-6 px-4 py-6">{children}</div>
          <div className="sticky bottom-0 flex items-center gap-4 border-t border-[#E7CFB7] bg-[#F6E9D8] p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
            <button type="button" className="min-h-12 rounded-xl px-1 text-sm font-bold disabled:opacity-50" disabled={!summary} onClick={reset}>{t("مسح الفلاتر")}</button>
            <button type="button" className="min-h-12 flex-1 rounded-xl bg-[#43200E] px-2 font-bold text-[#FFF5E7]" onClick={() => {
              panel.current?.close();
              document.getElementById("product-results")?.scrollIntoView({
                behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
                block: "start",
              });
            }}>
              {t("عرض النتائج")} ({count})
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}

const roastBackgrounds = {
  "فاتح": "linear-gradient(135deg, #FFF3DB, #EBC99A)",
  "وسط": "linear-gradient(135deg, #F9E4CD, #CC9166)",
  "غامق": "linear-gradient(135deg, #AA7556, #532916)",
};

function ProductCard({ product, variant, config }: { product: ProductItem; variant?: PublicProductVariant; config?: ProductsSectionProps }) {
  const { t, coffeeName, isEnglish } = useLanguage();
  const name = coffeeName(product.roast, product.blend);
  const openOrder = useContext(OrderContext);
  const { addProduct } = useContext(CartContext);
  const [added, setAdded] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const loc = (v: { ar: string; en: string } | undefined, fallback: string) =>
    v ? (isEnglish ? v.en || v.ar : v.ar) : t(fallback);

  const effectivePrice = variant ? variant.effectivePricePiastres : product.pricePiastres;
  const inquiryOnly = useInquiryOnly();
  const isOutOfStock = !inquiryOnly && Boolean(variant && !variant.available);
  const isLowStock = Boolean(variant && variant.available && variant.inventoryStatus === "low_stock");
  const outOfStockText = loc(config?.outOfStockLabel, "غير متوفر حاليًا");
  const lowStockText = loc(config?.lowStockLabel, "كمية محدودة");
  const addText = inquiryOnly ? t("أضف للاستفسار") : loc(config?.addToCartLabel, "أضف للسلة");
  const addedText = loc(config?.addedLabel, "تمت الإضافة للسلة");
  const priceOnRequestText = loc(config?.priceOnRequestLabel, "السعر عند الطلب");

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-3xl border border-[#E6D3C2] bg-[#FFFBF6] p-2 shadow-[0_5px_16px_#43200E0A] hover:border-[#C5875E]">
      <div
        className="relative isolate flex h-72 items-end justify-center overflow-hidden rounded-[18px] pb-5 max-sm:h-[clamp(10rem,calc(100svh-25rem),18rem)]"
        style={{ background: roastBackgrounds[product.roast] }}
      >
        <img
          src="/sokoon/Sokoon-Branch.svg"
          alt=""
          className="pointer-events-none absolute -end-16 -top-6 -z-10 w-64 -rotate-12 opacity-[0.09] brightness-0"
        />
        <span className="absolute start-3 top-3 z-10 rounded-full bg-[#FFFBF6] px-3 py-1 text-xs font-bold text-[#43200E]">
          {t(product.size)}
        </span>
        {isOutOfStock && (
          <span className="absolute start-3 bottom-3 z-10 rounded-full border border-[#8E3524]/30 bg-[#FFF5E7] px-3 py-1 text-xs font-bold text-[#8E3524] shadow-sm">
            {outOfStockText}
          </span>
        )}
        {!isOutOfStock && isLowStock && (
          <span className="absolute start-3 bottom-3 z-10 rounded-full border border-[#AC5725]/35 bg-[#FFF0DE] px-3 py-1 text-xs font-bold text-[#994519] shadow-sm">
            {lowStockText}
          </span>
        )}
        <div aria-hidden="true" className="absolute -bottom-9 -z-10 h-20 w-[120%] rounded-[50%] bg-[#FFF1DC]/45" />
        <div aria-hidden="true" className="absolute bottom-4 -z-10 h-5 w-40 rounded-[50%] bg-[#43200E]/30 blur-md" />
        {product.hasPrintedPack ? (
          <img
            src={product.image}
            loading="lazy"
            decoding="async"
            alt={name + " · " + t(product.size)}
            draggable={false}
            className={`product-pack h-[260px] max-h-full w-auto translate-y-4 object-contain drop-shadow-[4px_8px_7px_#43200E22] max-sm:translate-y-2 ${isOutOfStock ? "opacity-65 grayscale-[30%]" : ""}`}
          />
        ) : (
          <PackImage
            src={product.image}
            variant={t(product.roast) + " " + t(product.blend)}
            alt={name + " · " + t(product.size)}
            className={`h-[224px] drop-shadow-[4px_8px_7px_#43200E22] ${isOutOfStock ? "opacity-65 grayscale-[30%]" : ""}`}
          />
        )}
        <button type="button" aria-label={[t("معاينة المنتج"), name, t(product.size)].join(" · ")}
          aria-haspopup="dialog" onClick={() => openOrder({ ...product, pricePiastres: effectivePrice }, true)}
          className="absolute inset-0 z-10 flex cursor-zoom-in justify-end rounded-xl p-3 focus-visible:outline-offset-[-4px]">
          <span className="grid size-9 place-items-center rounded-xl bg-[#FFFBF6]/90">
            <svg aria-hidden="true" className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
              <circle cx="10" cy="10" r="7" /><path d="m15 15 6 6M7 10h6m-3-3v6" />
            </svg>
          </span>
        </button>
      </div>

      <div data-product-details className="flex flex-1 flex-col px-2 pt-4 pb-2">
        <h3 className="text-center text-2xl font-bold leading-snug ltr:text-xl">{name}</h3>
        <div className="mt-2 mb-5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-sm">
          <span className="inline-flex items-center gap-1.5 text-[#704E3A]">
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 text-[#AC5725]" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 8h14v5a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6ZM17 9h2a3 3 0 0 1 0 6h-2M2 21h17M7 5V2m5 3V2" />
            </svg>
            {t(product.servings)}
          </span>
          <span aria-hidden="true" className="h-3 w-px bg-[#D8B79C]" />
          <span className="font-semibold text-[#994519]">{effectivePrice === null ? priceOnRequestText : formatPrice(effectivePrice, isEnglish)}</span>
        </div>
        <div className="mt-auto grid">
          <button
            type="button"
            data-add-product
            disabled={isOutOfStock}
            aria-label={[isOutOfStock ? outOfStockText : addText, name, t(product.size)].join(" · ")}
            onClick={() => {
              if (isOutOfStock) return;
              addProduct({ ...product, pricePiastres: effectivePrice });
              setAdded(true);
              window.clearTimeout(timer.current);
              timer.current = window.setTimeout(() => setAdded(false), 2000);
            }}
            className={`w-full rounded-xl py-3 text-base font-bold text-[#FFF5E7] ${
              isOutOfStock
                ? "cursor-not-allowed bg-[#A67B5B]/60 text-[#FFF5E7]"
                : added
                  ? "bg-[#15734F]"
                  : "bg-[#43200E] hover:bg-[#673219]"
            }`}>
            <span role="status">
              {isOutOfStock ? outOfStockText : added ? "✓ " + addedText : addText}
            </span>
          </button>
        </div>
      </div>
    </article>
  );
}

export default function ProductCarousel({ ref, config }: { ref?: Ref<{ continueShopping: () => void }>; config?: ProductsSectionProps }) {
  const { t, dir, isEnglish } = useLanguage();
  const { products: liveProducts, error: loadError, retry, loading } = useProducts();
  const reducedMotion = Boolean(useReducedMotion());
  const [roast, setRoast] = useState<ProductItem["roast"] | null>(null);
  const [blend, setBlend] = useState<ProductItem["blend"] | null>(null);
  const [size, setSize] = useState<ProductItem["size"] | null>(null);
  const [position, setPosition] = useState({ start: 0, end: 1, filters: "" });
  const filters = [roast, blend, size].join("|");

  const variantBySlug = new Map(liveProducts.map((v) => [v.slug, v]));
  const catalogItems = PRODUCTS.filter(p => variantBySlug.get(p.slug)?.visible);

  const reset = () => { setRoast(null); setBlend(null); setSize(null); };
  const filtered = catalogItems.filter((product) =>
    (!roast || product.roast === roast) &&
    (!blend || product.blend === blend) &&
    (!size || product.size === size)
  );
  useImperativeHandle(ref, () => ({
    continueShopping() {
      if (filtered.length === 1) reset();
    },
  }));
  const trackPosition = (swiper: SwiperInstance) => {
    const start = swiper.activeIndex;
    const end = Math.min(filtered.length, start + Number(swiper.params.slidesPerView));
    setPosition(current => current.start === start && current.end === end && current.filters === filters
      ? current : { start, end, filters });
  };

  const showFilters = config ? config.showFilters : true;
  const showRoast = config ? config.showRoastFilter : true;
  const showBlend = config ? config.showBlendFilter : true;
  const showSize = config ? config.showSizeFilter : true;

  return (
    <>
      <div className="copper-pattern-overlay pointer-events-none absolute inset-0 -z-10 opacity-[0.035]" aria-hidden="true" />
      {loadError && (
        <div role="alert" className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#AC5725]/40 bg-[#FFF0DE] px-5 py-4 text-sm font-semibold text-[#43200E]">
          <span>{isEnglish ? "Could not load live stock and pricing." : "تعذّر تحميل بيانات الأسعار والمخزون المحدّثة الآن."}</span>
          <button type="button" onClick={() => void retry()} className="rounded-xl bg-[#43200E] px-4 py-2 text-xs font-bold text-[#FFF5E7] hover:bg-[#673219]">
            {isEnglish ? "Retry" : "إعادة المحاولة"}
          </button>
        </div>
      )}
      {showFilters && (showRoast || showBlend || showSize) && (
        <FilterPanel count={filtered.length} reset={reset}
          summary={[roast, blend, size].flatMap(value => value ? [t(value)] : []).join(" · ")}>
          {showRoast && (
            <FilterGroup label={t("درجة التحميص")} options={ROASTS} selected={roast} onSelect={setRoast}
              icon="M19 4C11-2 0 12 5 19s20-8 14-15ZM18 4C10 7 15 15 6 19" />
          )}
          {showBlend && (
            <FilterGroup label={t("الخلطة")} options={BLENDS} selected={blend} onSelect={setBlend}
              icon="M4 20 17 7M6 18C0 7 14 4 21 3c-1 10-4 20-15 15ZM10 14h5M13 11V8" />
          )}
          {showSize && (
            <FilterGroup label={t("الوزن")} options={PRODUCT_SIZES} selected={size} onSelect={setSize}
              icon="M5 9h14l2 12H3ZM15 6a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z" />
          )}
        </FilterPanel>
      )}
      {!filtered.length ? (
        <p role="status" className="py-8 text-center font-bold">
          {loading ? t("جاري تحميل المنتجات") : !loadError && (isEnglish ? "No matching products" : "لا توجد منتجات مطابقة")}
        </p>
      ) : <>
        <div id="product-results" className="mt-5 flex scroll-mt-24 items-center gap-3 sm:gap-5">
          <p role="status" className="flex items-center gap-2 text-sm font-semibold text-[#704E3A]">
            {t("المنتجات")}
            <span dir="ltr" className="rounded-full bg-[#EED8C1] px-2.5 py-0.5 font-bold tabular-nums text-[#683315]">
              {position.start + 1}{position.end > position.start + 1 && "–" + position.end} / {filtered.length}
            </span>
          </p>
          {(roast || blend || size) && (
            <button type="button" onClick={reset}
              className="hidden sm:block min-h-11 rounded-xl text-sm font-semibold text-[#994519] underline underline-offset-4">
              {t("مسح الفلاتر")}
            </button>
          )}
          <span className="h-px flex-1 bg-[#AC5725]/20" aria-hidden="true" />
          <div role="group" aria-label={t("تصفّح المنتجات")} className="flex gap-2.5">
            {(["prev", "next"] as const).map((direction) => (
              <button
                key={direction}
                id={`products-${direction}`}
                type="button"
                aria-label={t(direction === "prev" ? "السابق" : "التالي")}
                className="grid size-11 place-items-center rounded-xl border border-[#43200E] bg-[#43200E] text-[#FFF5E7] enabled:hover:border-[#AC5725] enabled:hover:bg-[#AC5725] disabled:border-[#DFCBB7] disabled:bg-transparent disabled:text-[#A67B5B] sm:size-12"
              >
                <ButtonArrow direction={direction} className="size-6" />
              </button>
            ))}
          </div>
        </div>

        <Swiper
          key={dir + filters}
          initialSlide={position.filters === filters ? position.start : 0}
          onSwiper={trackPosition}
          onSlideChange={trackPosition}
          onResize={trackPosition}
          dir={dir}
          modules={[Navigation, A11y]}
          navigation={{ prevEl: "#products-prev", nextEl: "#products-next", addIcons: false }}
          a11y={{
            prevSlideMessage: t("السابق"),
            nextSlideMessage: t("التالي"),
            slideLabelMessage: t("منتج {{index}} من {{slidesLength}}"),
          }}
          slidesPerView={1}
          spaceBetween={16}
          breakpoints={{
            600: { slidesPerView: 2 },
            920: { slidesPerView: 3, spaceBetween: 20 },
            1240: { slidesPerView: 4, spaceBetween: 24 },
          }}
          speed={reducedMotion ? 0 : 350}
          centerInsufficientSlides
          watchOverflow
          grabCursor
          className="!py-6 select-none"
        >
          {filtered.map((product) => (
            <SwiperSlide key={product.id} className="!h-auto">
              <ProductCard product={product} variant={variantBySlug.get(product.slug)} config={config} />
            </SwiperSlide>
          ))}
        </Swiper>
      </>}
    </>
  );
}
