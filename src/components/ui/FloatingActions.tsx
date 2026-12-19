import { useContext, useEffect, useRef, useState } from "react";
import { useLanguage } from "../../LanguageProvider";
import { OrderContext } from "./OrderProvider";

export default function FloatingActions({ onScrollTo }: { onScrollTo: (selector: string) => void }) {
  const { t } = useLanguage();
  const openOrder = useContext(OrderContext);
  const [showTop, setShowTop] = useState(false);
  const actions = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const questions = document.querySelector("[data-faq-list]");
    const update = () => {
      setShowTop(window.scrollY > 360);
      const bar = actions.current;
      if (!bar) return;
      const top = bar.offsetTop;
      const hero = document.querySelector("[data-hero-actions]")?.getBoundingClientRect();
      const details = document.querySelector("#products .swiper-slide-active [data-product-details], #products [data-loading-details]")?.getBoundingClientRect();
      const faq = window.innerWidth < 640 ? questions?.getBoundingClientRect() : undefined;
      const protectedArea = [hero, details, faq].find(rect => rect && rect.top >= 80 + bar.offsetHeight && rect.top < top + bar.offsetHeight && rect.bottom > top);
      bar.style.translate = protectedArea ? "0 " + (protectedArea.top - top - bar.offsetHeight) + "px" : "";
    };
    const observer = new ResizeObserver(update);
    if (questions) observer.observe(questions);
    const products = document.getElementById("products");
    if (products) observer.observe(products);
    const heroSection = document.getElementById("hero");
    if (heroSection) observer.observe(heroSection);
    if (actions.current) observer.observe(actions.current);
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update);
    };
  }, []);

  const base = "grid size-12 place-items-center rounded-xl border shadow-[0_4px_16px_#32160933] sm:size-13";
  return (
    <div ref={actions} className="pointer-events-none fixed inset-x-3 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-30 flex items-end justify-end gap-2 sm:start-auto sm:end-6 sm:flex-col [&>button]:pointer-events-auto">
      {showTop && (
        <button type="button" aria-label={t("العودة للأعلى")} title={t("العودة للأعلى")}
          onClick={() => onScrollTo("#hero")}
          className={base + " max-sm:me-auto border-[#DFCBB7] bg-[#FFF9F1] text-[#43200E] hover:bg-[#F6E9D8]"}>
          <svg className="size-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 11l7-7 7 7M12 4v16" />
          </svg>
        </button>
      )}
      <button type="button" aria-label={t("اطلب عبر واتساب")} title={t("اطلب عبر واتساب")}
        aria-haspopup="dialog" onClick={() => openOrder()}
        className={base + " relative border-white/30 bg-[#15734F] text-white hover:bg-[#105B3E]"}>
        <svg className="size-7" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path fillRule="evenodd" d="M12 1.5a10.5 10.5 0 1 1-5.1 19.68l-5.6 1.5 1.52-5.46A10.5 10.5 0 0 1 12 1.5Zm0 1.8a8.7 8.7 0 0 0-7.35 13.36l.2.32-.89 3.16 3.2-.86.32.19A8.7 8.7 0 1 0 12 3.3Z" />
          <path d="M8.4 6.9c-.7 0-1.7 1.2-1.7 2.6 0 2.7 4.3 7.6 8.2 7.6 1.2 0 2.5-.9 2.5-2.3 0-.3-.1-.4-.4-.55l-2.28-1.1c-.3-.14-.5-.1-.69.16l-1 1.2c-1.7-.65-3-1.9-3.75-3.37l.86-1.06c.2-.25.22-.47.09-.78l-.9-2.12c-.13-.28-.28-.28-.93-.28Z" />
        </svg>
      </button>
    </div>
  );
}
