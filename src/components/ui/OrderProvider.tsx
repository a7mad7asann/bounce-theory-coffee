import { useLanguage } from "../../LanguageProvider";
import { createContext, useEffect, useRef, useState, type ReactNode } from "react";
import { BLENDS, PRODUCTS, PRODUCT_SIZES, ROASTS, getWhatsAppOrderUrl, hasOrderNumber, type ProductItem } from "../../data/products";

export const OrderContext = createContext<(product?: ProductItem) => void>(() => {});

export default function OrderProvider({ children }: { children: ReactNode }) {
  const [selection, setSelection] = useState<ProductItem | null>(null);
  return (
    <OrderContext.Provider value={(product = PRODUCTS[0]) => setSelection(product)}>
      {children}
      {selection && <OrderDialog initial={selection} onClose={() => setSelection(null)} />}
    </OrderContext.Provider>
  );
}

function Options<T extends string>({ title, options, value, change }: {
  title: string;
  options: readonly T[];
  value: T;
  change: (value: T) => void;
}) {
  const { t } = useLanguage();
  return (
    <fieldset className="min-w-0">
      <legend className="mb-2 text-sm font-bold">{title}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <button key={option} type="button" aria-pressed={option === value}
            onClick={() => change(option)}
            className="min-h-11 grow rounded-xl border border-[#DFCBB7] bg-white/60 px-3 text-sm font-semibold hover:border-[#AC5725] aria-pressed:border-[#43200E] aria-pressed:bg-[#43200E] aria-pressed:text-[#FFF5E7]">
            {t(option)}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function OrderDialog({ initial, onClose }: { initial: ProductItem; onClose: () => void }) {
  const { t, coffeeName, isEnglish } = useLanguage();
  const dialog = useRef<HTMLDialogElement>(null);
  const [roast, setRoast] = useState(initial.roast);
  const [blend, setBlend] = useState(initial.blend);
  const [size, setSize] = useState(initial.size);
  const [quantity, setQuantity] = useState(1);
  const summary = `${coffeeName(roast, blend)} · ${t(size)} · ${isEnglish ? "Qty" : "العدد"} ${quantity}`;
  const message = isEnglish
    ? `Hi Sokoon, I’d like to order Turkish coffee ☕\nRoast: ${t(roast)}\nBlend: ${t(blend)}\nPack size: ${t(size)}\nQuantity: ${quantity}\nCould you confirm the price and delivery details?`
    : `أهلاً سُكون، عايز أطلب قهوة تركية ☕\nالتحميص: ${roast}\nالخلطة: ${blend}\nالوزن: ${size}\nالعدد: ${quantity}\nممكن تأكيد السعر والتوصيل؟`;
  const url = getWhatsAppOrderUrl(message);

  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  const action = "flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#43200E] px-4 text-base font-bold text-[#FFF5E7] hover:bg-[#613219]";
  const counter = "grid size-11 place-items-center rounded-xl border border-[#DFCBB7] text-xl disabled:opacity-40";
  return (
    <dialog ref={dialog} id="coffee-order" aria-labelledby="order-heading" data-lenis-prevent
      onClose={onClose} onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close(); }}
      className="fixed inset-0 m-auto mb-0 max-h-[95dvh] w-full max-w-lg overflow-y-auto overscroll-contain rounded-t-3xl bg-[#FFF8EE] text-[#43200E] shadow-2xl backdrop:bg-[#261208]/60 backdrop:backdrop-blur-sm sm:mb-auto sm:rounded-3xl">
      <div>
        <div className="sticky top-0 z-10 flex items-center gap-3 border-b border-[#DFCBB7] bg-[#FFF8EE] px-5 py-4">
          <img src="/sokoon/Sokoon-Branch.svg" alt="" className="w-12" />
          <h2 id="order-heading" className="text-2xl font-bold">{t("طلبك من سُكون")}</h2>
          <button type="button" onClick={() => dialog.current?.close()} aria-label={t("إغلاق الطلب")}
            className="ms-auto grid size-11 place-items-center rounded-xl border border-[#DFCBB7] text-2xl">×</button>
        </div>
        <div className="space-y-5 p-5">
          <Options title={t("درجة التحميص")} options={ROASTS} value={roast} change={setRoast} />
          <Options title={t("الخلطة")} options={BLENDS} value={blend} change={setBlend} />
          <Options title={t("وزن العبوة")} options={PRODUCT_SIZES} value={size} change={setSize} />
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold">{t("عدد العبوات")}</span>
            <div className="flex items-center gap-3">
              <button className={counter} aria-label={t("زيادة العدد")} onClick={() => setQuantity(quantity + 1)}>+</button>
              <output className="min-w-7 text-center font-bold">{quantity}</output>
              <button className={counter} aria-label={t("تقليل العدد")} disabled={quantity === 1} onClick={() => setQuantity(quantity - 1)}>−</button>
            </div>
          </div>
        </div>
        <div className="space-y-3 bg-[#F6E9D8] p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          <p aria-live="polite" className="font-bold">{summary}</p>
          <p className="text-sm text-[#704E3A]">
            {t(hasOrderNumber
              ? "هتفتح محادثة سُكون برسالة جاهزة. راجع الطلب واضغط إرسال."
              : "اختار محادثة سُكون في واتساب، وراجع تفاصيل الطلب واضغط إرسال.")}
          </p>
          <a href={url} target="_blank" rel="noopener noreferrer" className={action}>
            <svg aria-hidden="true" className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
              <path d="M21 11.5A9 9 0 0 1 8 20l-5 1 1.3-4.8A9 9 0 1 1 21 11.5Z" />
              <path strokeLinecap="round" d="M8 8q1 6 7 8l1.5-2M8 8l2-1" />
            </svg>
            {t("متابعة على واتساب")}
          </a>
        </div>
      </div>
    </dialog>
  );
}
