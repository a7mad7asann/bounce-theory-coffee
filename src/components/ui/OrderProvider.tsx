import { useLanguage } from "../../LanguageProvider";
import { createContext, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { BLENDS, PRODUCTS, PRODUCT_SIZES, ROASTS, formatPrice, type ProductItem } from "../../data/products";
import { getWhatsAppUrl, hasOrderNumber, normalizeContactNumber } from "../../data/contact";
import { useInquiryOnly, useShippingZones, useSiteSettings, useStorefront, useWebsiteContent } from "../../contexts/StorefrontProvider";
import { storefrontApi } from "../../lib/api/storefrontApi";
import { EGYPT_GOVERNORATES } from "../../lib/egyptGovernorates";
import type { CheckoutQuote } from "../../types/storefront";
import ShareProduct from "./ShareProduct";
import { reportStoreEvent } from "../../storeEvents";

type Line = { product: ProductItem; quantity: number };
const cartKey = "sokoon-cart-v1";
const emptyDetails = { name: "", phone: "", governorate: "", address: "", notes: "" };

function restoreCart(): Line[] {
  try {
    const saved = JSON.parse(localStorage.getItem(cartKey) ?? "{}");
    return PRODUCTS.flatMap(product => {
      const quantity = saved?.[product.id];
      return Number.isSafeInteger(quantity) && quantity > 0 ? [{ product, quantity }] : [];
    });
  } catch {
    return [];
  }
}
export const OrderContext = createContext<(product?: ProductItem, preview?: boolean) => void>(() => {});
export const CartContext = createContext<{
  count: number;
  openCart: () => void;
  addProduct: (product: ProductItem, quantity?: number) => void;
}>({ count: 0, openCart: () => {}, addProduct: () => {} });

export default function OrderProvider({ children, onShop }: { children: ReactNode; onShop: () => void }) {
  const [selection, setSelection] = useState<{ product: ProductItem; preview: boolean; review: boolean } | null>(null);
  const [savedLines, setLines] = useState<Line[]>([]);
  const { data: { products } } = useStorefront();
  const lines = useMemo(() => savedLines.map(({ product, quantity }) => {
    const variant = products.find(v => v.slug === product.slug && v.visible);
    return { product: { ...product, pricePiastres: variant?.effectivePricePiastres ?? null }, quantity };
  }), [savedLines, products]);
  useLayoutEffect(() => {
    const cart = restoreCart();
    if (cart.length) setLines(cart);
    const slug = new URLSearchParams(location.search).get("product");
    const product = PRODUCTS.find(item => item.slug === slug);
    if (product) setSelection({ product, preview: true, review: false });
  }, []);
  const closeOrder = () => {
    setSelection(null);
    const url = new URL(location.href);
    if (url.searchParams.has("product")) {
      url.searchParams.delete("product");
      history.replaceState(history.state, "", url);
    }
  };
  const [details, setDetails] = useState(emptyDetails);
  useEffect(() => {
    const syncCart = (event: StorageEvent) => {
      if (event.key !== cartKey && event.key !== null) return;
      const restored = restoreCart();
      setLines(restored);
      if (!restored.length) setDetails(emptyDetails);
    };
    window.addEventListener("storage", syncCart);
    return () => window.removeEventListener("storage", syncCart);
  }, []);

  const updateCart = (next: Line[]) => {
    setLines(next);
    try {
      if (!next.length) localStorage.removeItem(cartKey);
      else {
        const saved: Record<string, number> = {};
        for (const line of next) saved[line.product.id] = line.quantity;
        localStorage.setItem(cartKey, JSON.stringify(saved));
      }
    } catch {
      // The in-memory cart still works when browser storage is blocked.
    }
  };
  const addProduct = (product: ProductItem, quantity = 1) => {
    updateCart(lines.some(line => line.product.id === product.id)
      ? lines.map(line => line.product.id === product.id ? { product, quantity: line.quantity + quantity } : line)
      : [...lines, { product, quantity }]);
    reportStoreEvent("add_to_cart", [{ item_id: product.slug, quantity }]);
  };
  const openCart = () => setSelection({ product: PRODUCTS[0], preview: false, review: true });
  return (
    <OrderContext.Provider value={(product, preview = false) => setSelection({
      product: product ?? PRODUCTS[0], preview, review: !product && lines.length > 0,
    })}>
      <CartContext.Provider value={{ count: lines.reduce((sum, line) => sum + line.quantity, 0), openCart, addProduct }}>
        {children}
        {selection && <OrderDialog initial={selection.product} preview={selection.preview} review={selection.review}
          lines={lines} update={updateCart} details={details} setDetails={setDetails} onShop={onShop} onClose={closeOrder} />}
      </CartContext.Provider>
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

type Details = typeof emptyDetails;

function OrderDialog({ initial, preview, review, lines, update, details, setDetails, onShop, onClose }: {
  onShop: () => void;
  initial: ProductItem;
  preview: boolean;
  review: boolean;
  lines: Line[];
  update: (lines: Line[]) => void;
  details: Details;
  setDetails: (details: Details) => void;
  onClose: () => void;
}) {
  const { t, coffeeName, isEnglish } = useLanguage();
  const { data: storefront, isLiveBackend, loading, error: storeError, refresh } = useStorefront();
  const settings = useSiteSettings();
  const inquiryOnly = useInquiryOnly();
  const liveCheckout = isLiveBackend && !inquiryOnly;
  const shippingZones = useShippingZones();
  const { systemMessages } = useWebsiteContent();
  const dialog = useRef<HTMLDialogElement>(null);
  const [roast, setRoast] = useState(initial.roast);
  const [blend, setBlend] = useState(initial.blend);
  const [size, setSize] = useState(initial.size);
  const [quantity, setQuantity] = useState(1);
  const summary = `${coffeeName(roast, blend)} · ${t(size)} · ${isEnglish ? "Qty" : "العدد"} ${quantity}`;
  const [inCart, setInCart] = useState(review);
  const [editing, setEditing] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const { addProduct } = useContext(CartContext);
  const [zoom, setZoom] = useState(false);

  // Server checkout states (used when Supabase backend is live)
  const [govCode, setGovCode] = useState("");
  const [couponCode, setCouponCode] = useState("");
  const [loyaltyCode, setLoyaltyCode] = useState("");
  const [loyaltyPointsToRedeem, setLoyaltyPointsToRedeem] = useState(0);
  const [quoteFailed, setQuoteFailed] = useState(false);
  const [quoteRetry, setQuoteRetry] = useState(0);
  const [quote, setQuote] = useState<CheckoutQuote | null>(null);
  const [couponFeedback, setCouponFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [orderError, setOrderError] = useState<string | null>(null);
  const [requestKey, setRequestKey] = useState(() =>
    typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `req-${Date.now()}-${Math.random().toString(36).slice(2)}`
  );

  // Regenerate idempotency key when cart items change
  const cartFingerprint = lines.map((l) => `${l.product.slug}:${l.quantity}`).join("|") + `|${govCode}|${couponCode}|${loyaltyCode}|${loyaltyPointsToRedeem}`;
  const lastFingerprint = useRef(cartFingerprint);
  useEffect(() => {
    if (lastFingerprint.current !== cartFingerprint) {
      lastFingerprint.current = cartFingerprint;
      setRequestKey(typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `req-${Date.now()}-${Math.random().toString(36).slice(2)}`);
      setOrderError(null);
    }
  }, [cartFingerprint]);

  useEffect(() => {
    setQuoteFailed(false);
    if (!liveCheckout || !inCart || !lines.length || !govCode) {
      setQuote(null);
      return;
    }
    setQuote(null);
    let cancelled = false;
    storefrontApi.getQuote({
      items: lines.map((l) => ({ variantId: l.product.slug, quantity: l.quantity })),
      governorateCode: govCode,
      couponCode: couponCode.trim() || undefined,
      loyaltyCardCode: loyaltyCode.trim() || undefined,
      loyaltyPointsToRedeem,
    }).then((q) => {
      if (!cancelled) setQuote(q);
    }).catch(() => {
      if (!cancelled) setQuoteFailed(true);
    });
    return () => { cancelled = true; };
  }, [liveCheckout, inCart, lines, govCode, couponCode, loyaltyCode, loyaltyPointsToRedeem, quoteRetry]);

  const baseProduct = PRODUCTS.find(p => p.size === size && p.roast === roast && p.blend === blend)!;
  const liveVariant = storefront.products.find((v) => v.slug === baseProduct.slug);
  const product = liveVariant
    ? { ...baseProduct, pricePiastres: liveVariant.effectivePricePiastres }
    : baseProduct;
  const productOutOfStock = !liveVariant?.visible || (!inquiryOnly && (!liveVariant.available || quantity > liveVariant.stockQty));
  const invalidLine = lines.find(line => {
    const variant = storefront.products.find(v => v.slug === line.product.slug);
    if (!variant?.visible) return true;
    if (inquiryOnly) return false;
    return !variant.available || line.quantity > variant.stockQty ||
      (isLiveBackend && variant.effectivePricePiastres === null);
  });
  const blocked = storeError || loading || invalidLine || (liveCheckout && !shippingZones.length);

  const fields = { name: t("الاسم"), phone: t("رقم الموبايل"), governorate: t("المحافظة"), address: t("العنوان"), notes: t("ملاحظات") };
  const autoComplete = { name: "name", phone: "tel", governorate: "address-level1", address: "street-address", notes: "off" };
  const totalPiastres = lines.length && lines.every(line => line.product.pricePiastres !== null)
    ? lines.reduce((sum, line) => sum + (line.product.pricePiastres ?? 0) * line.quantity, 0)
    : null;
  const total = totalPiastres !== null ? formatPrice(totalPiastres, isEnglish) : null;
  const keys = (liveCheckout
    ? (["name", "phone", "address", "notes"] as const)
    : (Object.keys(fields) as (keyof Details)[]));
  const waNum = normalizeContactNumber(settings.whatsappNumber);
  const effectiveHasNumber = Boolean(waNum || hasOrderNumber);
  const message = [
    inquiryOnly ? t("أهلًا سُكون، ممكن أعرف سعر وتوفر الأصناف دي؟") : isEnglish ? "Hi Sokoon, I’d like to order Turkish coffee ☕" : "أهلاً سُكون، عايز أطلب قهوة تركية ☕",
    ...lines.map(({ product: p, quantity: qty }) =>
      `• ${coffeeName(p.roast, p.blend)} · ${t(p.size)} · ${t("عدد العبوات")}: ${qty}`),
    ...(total ? [t("الإجمالي قبل الشحن") + ": " + total] : []),
    ...keys.filter(key => details[key].trim()).map(key => fields[key] + ": " + details[key].trim()),
    isEnglish ? "Could you confirm the price and delivery details?" : "ممكن تأكيد السعر والتوصيل؟",
  ].join("\n");
  const edit = (item: ProductItem, qty: number) => {
    setEditing(item.id);
    setRoast(item.roast);
    setBlend(item.blend);
    setSize(item.size);
    setQuantity(qty);
    setZoom(false);
    setInCart(false);
  };
  const returnToCart = () => {
    setEditing(null);
    setInCart(true);
  };
  const save = () => {
    if (editing) {
      if (editing !== product.id && lines.some(line => line.product.id === product.id)) {
        update(lines.filter(line => line.product.id !== editing).map(line =>
          line.product.id === product.id ? { product, quantity: line.quantity + quantity } : line));
      } else {
        update(lines.map(line => line.product.id === editing ? { product, quantity } : line));
      }
    } else {
      addProduct(product, quantity);
    }
    returnToCart();
  };
  const clearCart = () => {
    update([]);
    setDetails(emptyDetails);
    setConfirmClear(false);
  };
  const changeQuantity = (id: string, value: number) => {
    const next = lines.map(line => line.product.id === id ? { ...line, quantity: value } : line)
      .filter(line => line.quantity > 0);
    update(next);
    if (!next.length) {
      setDetails(emptyDetails);
      dialog.current?.close();
    }
  };
  const url = waNum ? `https://wa.me/${waNum}?text=${encodeURIComponent(message)}` : getWhatsAppUrl(message);

  const applyCoupon = async () => {
    if (!couponCode.trim()) return;
    setCouponFeedback(null);
    try {
      const res = await storefrontApi.validateCoupon({
        code: couponCode.trim(),
        items: lines.map((l) => ({ variantId: l.product.slug, quantity: l.quantity })),
        governorateCode: govCode || undefined,
      });
      setCouponFeedback({
        ok: res.valid,
        text: isEnglish ? res.messageEn : res.messageAr,
      });
    } catch {
      setCouponFeedback({
        ok: false,
        text: isEnglish ? systemMessages.couponInvalidError.en : systemMessages.couponInvalidError.ar,
      });
    }
  };

  const quoteError = quote?.errors?.[0] || (couponCode.trim() && quote && !quote.couponValid
    ? (isEnglish ? quote.couponMessageEn || "Invalid coupon" : quote.couponMessageAr || "كود الخصم غير صالح")
    : null);
  const submitLiveOrder = async () => {
    if (!liveCheckout || submitting || blocked) return;
    if (!govCode) {
      setOrderError(isEnglish ? "Please select a delivery governorate first." : "اختر محافظة التوصيل أولاً.");
      return;
    }
    if (!quote || quoteError) return;
    setSubmitting(true);
    setOrderError(null);
    try {
      const result = await storefrontApi.createOrder({
        requestKey,
        items: lines.map((l) => ({ variantId: l.product.slug, quantity: l.quantity })),
        governorateCode: govCode,
        couponCode: couponCode.trim() || undefined,
        loyaltyCardCode: loyaltyCode.trim() || undefined,
        loyaltyPointsToRedeem,
        customerName: details.name.trim(),
        customerPhone: details.phone.trim(),
        deliveryAddress: details.address.trim(),
        orderNotes: details.notes.trim(),
        language: isEnglish ? "en" : "ar",
      });
      reportStoreEvent("begin_checkout", lines.map(line => ({ item_id: line.product.slug, quantity: line.quantity })));
      // Open WhatsApp ONLY AFTER order is saved in the database!
      window.open(result.whatsappUrl, "_blank", "noopener,noreferrer");
    } catch (err) {
      // NEVER open WhatsApp if order creation fails!
      setOrderError(err instanceof Error ? err.message : (isEnglish ? systemMessages.orderCreateError.en : systemMessages.orderCreateError.ar));
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    dialog.current?.showModal();
  }, []);
  useEffect(() => {
    dialog.current?.scrollTo(0, 0);
  }, [inCart, confirmClear]);
  useEffect(() => {
    if (editing && !lines.some(line => line.product.id === editing)) {
      setEditing(null);
      setInCart(true);
    }
    if (!lines.length) setConfirmClear(false);
  }, [editing, lines]);
  const shop = () => {
    dialog.current?.close();
    onShop();
  };

  const action = "flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#43200E] px-4 text-base font-bold text-[#FFF5E7] hover:bg-[#613219]";
  const counter = "grid size-11 place-items-center rounded-xl border border-[#DFCBB7] text-xl disabled:opacity-40";
  return (
    <dialog ref={dialog} id="coffee-order" aria-labelledby="order-heading" data-lenis-prevent
      onClose={onClose} onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close(); }}
      className="fixed inset-0 m-auto mb-0 max-h-[95dvh] w-full max-w-lg overflow-y-auto overscroll-contain rounded-t-3xl bg-[#FFF8EE] text-[#43200E] shadow-2xl backdrop:bg-[#261208]/60 backdrop:backdrop-blur-sm sm:mb-auto sm:rounded-3xl">
      <div>
        <div className="sticky top-0 z-10 flex items-center gap-3 border-b border-[#DFCBB7] bg-[#FFF8EE] px-5 py-4">
          <img src="/sokoon/Sokoon-Branch.svg" alt="" className="w-12" />
          <h2 id="order-heading" className="text-xl font-bold" aria-live="polite">{t(editing ? "تعديل المنتج" : inCart ? "سلة المشتريات" : preview ? "معاينة المنتج" : "طلبك من سُكون")}</h2>
          <button type="button" onClick={() => dialog.current?.close()} aria-label={t("إغلاق الطلب")}
            className="ms-auto grid size-11 shrink-0 place-items-center rounded-xl border border-[#DFCBB7]">
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path strokeLinecap="round" d="M5 5l14 14M19 5 5 19" />
            </svg>
          </button>
        </div>
        {!inCart ? <div className="space-y-5 p-5">
          {(preview || editing) && <button type="button" aria-label={t(zoom ? "تصغير الصورة" : "تكبير الصورة")} aria-pressed={zoom}
            onClick={() => setZoom(!zoom)}
            className="grid w-full place-items-center rounded-xl bg-[#F6E9D8] aria-pressed:cursor-zoom-out cursor-zoom-in">
            <img src={product.image} alt={summary} className={zoom ? "w-full" : "h-48"} />
            <span className="pb-2 text-sm">{t(zoom ? "تصغير الصورة" : "تكبير الصورة")}</span>
          </button>}
          {(preview || editing) && <ShareProduct key={product.slug} product={product} />}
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
          <div className="sticky bottom-0 -mx-5 -mb-5 space-y-2 border-t border-[#DFCBB7] bg-[#F6E9D8] px-5 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <p aria-live="polite" className="text-sm font-bold">{summary}</p>
            {product.pricePiastres !== null && <p>{formatPrice(product.pricePiastres * quantity, isEnglish)}</p>}
            <div className="flex items-center gap-3">
              {editing && <button type="button" className="min-h-12 rounded-xl px-3 font-bold" onClick={returnToCart}>{t("إلغاء")}</button>}
              <button type="button" disabled={productOutOfStock} className={`${action} disabled:cursor-not-allowed disabled:opacity-55`} onClick={save}>
                {productOutOfStock ? (isEnglish ? "Out of stock" : "غير متوفر حاليًا") : t(editing ? "حفظ التعديلات" : inquiryOnly ? "أضف للاستفسار" : "أضف للسلة")}
              </button>
            </div>
          </div>
        </div> : !lines.length ? (
          <div className="space-y-5 p-6 text-center">
            <div className="mx-auto grid size-24 place-items-center rounded-full bg-[#F6E9D8]">
              <img src="/sokoon/Sokoon-Branch.svg" alt="" className="w-16" />
            </div>
            <div>
              <p className="text-2xl font-bold">{t("السلة فاضية")}</p>
              <p className="mt-2 text-[#704E3A]">{t("اختار بنّك ووزن العبوة، وهتلاقي اختياراتك هنا.")}</p>
            </div>
            <button type="button" className={action} onClick={shop}>{t("تسوّق الآن")}</button>
          </div>
        ) : confirmClear ? (
          <div className="space-y-5 p-6 text-center">
            <p role="alert" className="font-bold">{t("تمسح كل المنتجات وبيانات الطلب؟")}</p>
            <div className="grid grid-cols-2 gap-3">
              <button type="button" className="min-h-12 rounded-xl border border-[#AC5725] font-bold" onClick={() => setConfirmClear(false)}>{t("إلغاء")}</button>
              <button type="button" className={action} onClick={clearCart}>{t("تأكيد الحذف")}</button>
            </div>
          </div>
        ) : <>
        <div className="space-y-4 p-5">
          {lines.map(({ product: p, quantity: qty }) => (
            <div key={p.id} className="flex items-center gap-2 border-b border-[#DFCBB7] pb-4">
              <img src={p.image} alt="" className="w-14" />
              <div className="grow">
                <p className="font-bold">{coffeeName(p.roast, p.blend)} · {t(p.size)}</p>
                {p.pricePiastres !== null && <p className="text-sm">{formatPrice(p.pricePiastres * qty, isEnglish)}</p>}
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <button className={counter} aria-label={t("زيادة العدد")} onClick={() => changeQuantity(p.id, qty + 1)}>+</button>
                  <output aria-live="polite">{qty}</output>
                  <button className={counter} aria-label={t("تقليل العدد")} disabled={qty === 1} onClick={() => changeQuantity(p.id, qty - 1)}>−</button>
                </div>
                <div className="flex gap-5 text-sm font-bold">
                  <button type="button" className="min-h-11 rounded-xl underline underline-offset-4" onClick={() => edit(p, qty)}>{t("تعديل")}</button>
                  <button type="button" className="min-h-11 rounded-xl text-[#91421B]" onClick={() => changeQuantity(p.id, 0)}>{t("حذف")}</button>
                </div>
              </div>
            </div>
          ))}
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" className="min-h-11 grow rounded-xl border border-[#AC5725] px-2 font-bold" onClick={shop}>{t("أضف منتج تاني")}</button>
            <button type="button" className="min-h-11 rounded-xl px-1 text-sm font-bold text-[#91421B]" onClick={() => setConfirmClear(true)}>{t("تفريغ السلة")}</button>
          </div>
          {liveCheckout && shippingZones.length > 0 && (
            <div className="space-y-3 rounded-xl border border-[#DFCBB7] bg-white/80 p-3.5">
              <label className="block text-sm font-semibold">
                {t("المحافظة")} *
                <select
                  value={govCode}
                  onChange={(e) => { setGovCode(e.target.value); setOrderError(null); }}
                  className="mt-1 min-h-11 w-full rounded-xl border border-[#DFCBB7] bg-white px-3 text-base"
                >
                  <option value="">{isEnglish ? "Select governorate…" : "اختر المحافظة…"}</option>
                  {shippingZones.filter((z) => z.enabled).map((z) => (
                    <option key={z.governorateCode} value={z.governorateCode}>
                      {isEnglish ? z.nameEn : z.nameAr} — {formatPrice(z.feePiastres, isEnglish)}
                    </option>
                  ))}
                </select>
              </label>

              <div>
                <label className="block text-sm font-semibold">
                  {isEnglish ? "Coupon code" : "كود الخصم (اختياري)"}
                  <div className="mt-1 flex gap-2">
                    <input
                      type="text"
                      dir="ltr"
                      value={couponCode}
                      maxLength={40}
                      onChange={(e) => { setCouponCode(e.target.value.toUpperCase()); setCouponFeedback(null); }}
                      placeholder="SOKOON10"
                      className="min-h-11 flex-1 rounded-xl border border-[#DFCBB7] bg-white px-3 text-sm uppercase"
                    />
                    <button
                      type="button"
                      onClick={() => void applyCoupon()}
                      className="min-h-11 rounded-xl border border-[#43200E] px-4 text-sm font-bold text-[#43200E] hover:bg-[#F6E9D8]"
                    >
                      {isEnglish ? "Apply" : "تطبيق"}
                    </button>
                  </div>
                </label>
                {couponFeedback && (
                  <p className={`mt-1 text-xs font-semibold ${couponFeedback.ok ? "text-[#15734F]" : "text-[#91421B]"}`}>
                    {couponFeedback.text}
                  </p>
                )}
              </div>

              {settings.loyaltyEnabled && loyaltyCode.trim() && (
                <label className="block text-sm font-semibold">
                  {isEnglish ? "Points to redeem (0 to earn only)" : "النقاط المراد استبدالها (صفر للتجميع فقط)"}
                  <input type="number" inputMode="numeric" min={0} step={1}
                    max={settings.loyaltyMaxRedeemPoints}
                    value={loyaltyPointsToRedeem || ""}
                    onChange={e => setLoyaltyPointsToRedeem(Math.max(0, Math.floor(Number(e.target.value) || 0)))}
                    className="mt-1 min-h-11 w-full rounded-xl border border-[#DFCBB7] bg-white px-3 text-sm" />
                </label>
              )}
              {settings.loyaltyEnabled && (
                <label className="block text-sm font-semibold">
                  {isEnglish ? "Loyalty card code (optional)" : "كود كارت الولاء (اختياري)"}
                  <input
                    type="text"
                    dir="ltr"
                    value={loyaltyCode}
                    maxLength={80}
                    onChange={(e) => { setLoyaltyCode(e.target.value); setLoyaltyPointsToRedeem(0); }}
                    className="mt-1 min-h-11 w-full rounded-xl border border-[#DFCBB7] bg-white px-3 text-sm"
                  />
                </label>
              )}
            </div>
          )}

          <div className="space-y-1.5 rounded-xl bg-[#F6E9D8] p-4 text-sm font-bold" aria-live="polite">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span>{t("الإجمالي قبل الشحن")}</span>
              <span>{quote ? formatPrice(quote.subtotalPiastres, isEnglish) : (total ?? t("السعر عند الطلب"))}</span>
            </div>
            {quote && quote.discountPiastres > 0 && (
              <div className="flex items-center justify-between text-[#15734F]">
                <span>{isEnglish ? "Discount" : "الخصم"}</span>
                <span>−{formatPrice(quote.discountPiastres, isEnglish)}</span>
              </div>
            )}
            {quote && quote.loyaltyDiscountPiastres > 0 && (
              <div className="flex items-center justify-between text-[#15734F]">
                <span>{isEnglish ? "Loyalty discount" : "خصم نقاط الولاء"}</span>
                <span>−{formatPrice(quote.loyaltyDiscountPiastres, isEnglish)}</span>
              </div>
            )}
            {quote && (
              <>
                <div className="flex items-center justify-between">
                  <span>{isEnglish ? "Shipping" : "الشحن"}</span>
                  <span>{quote.shippingFeePiastres === 0 ? (isEnglish ? "Free" : "مجاني") : formatPrice(quote.shippingFeePiastres, isEnglish)}</span>
                </div>
                <div className="flex items-center justify-between border-t border-[#DFCBB7] pt-2 text-base">
                  <span>{isEnglish ? "Total" : "الإجمالي النهائي"}</span>
                  <span>{formatPrice(quote.totalPiastres, isEnglish)}</span>
                </div>
              </>
            )}
          </div>
          <p className="text-sm">{t("بيانات اختيارية بتظهر في رسالة واتساب")}</p>
          {keys.map(key => (
            <label key={key} className="block text-sm font-semibold">
              {fields[key]}
              {key === "governorate" ? (
                <select
                  value={details.governorate}
                  autoComplete="address-level1"
                  onChange={e => setDetails({ ...details, governorate: e.target.value })}
                  className="mt-1 min-h-11 w-full rounded-xl border border-[#DFCBB7] bg-white px-3 text-base"
                >
                  <option value="">{isEnglish ? "Select governorate…" : "اختر المحافظة…"}</option>
                  {EGYPT_GOVERNORATES.map(g => {
                    const label = isEnglish ? g.nameEn : g.nameAr;
                    return (
                      <option key={g.code} value={label}>
                        {label}
                      </option>
                    );
                  })}
                </select>
              ) : (
                <input type={key === "phone" ? "tel" : "text"} value={details[key]} autoComplete={autoComplete[key]}
                  maxLength={key === "phone" ? 24 : key === "name" ? 80 : 240} dir={key === "phone" ? "ltr" : "auto"}
                  onChange={e => setDetails({ ...details, [key]: e.target.value })}
                  className="mt-1 min-h-11 w-full rounded-xl border border-[#DFCBB7] bg-white px-3 text-base" />
              )}
            </label>
          ))}
        </div>
        <div className="space-y-3 bg-[#F6E9D8] p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          {quoteFailed && (
            <button type="button" className="rounded-xl p-2 font-bold text-[#8E3524]" onClick={() => setQuoteRetry(n => n + 1)}>
              {isEnglish ? "Could not calculate total. Retry" : "تعذّر حساب الإجمالي. إعادة المحاولة"}
            </button>
          )}
          {quoteError && !orderError && <p role="alert">{quoteError}</p>}
          {orderError && (
            <p role="alert" className="rounded-xl border border-[#8E3524]/30 bg-[#FFF5E7] px-3 py-2 text-sm font-bold text-[#8E3524]">
              {orderError}
            </p>
          )}
          <p className="text-sm text-[#704E3A]">
            {inquiryOnly ? t("هنجهّز رسالة استفسار على واتساب. السعر والتوفر والتوصيل بيتأكدوا في المحادثة.") : t(effectiveHasNumber
              ? "هتفتح محادثة سُكون برسالة جاهزة. راجع الطلب واضغط إرسال."
              : "اختار محادثة سُكون في واتساب، وراجع تفاصيل الطلب واضغط إرسال.")}
          </p>
          {blocked ? (
            <div role="alert" className="text-sm font-bold text-[#8E3524]">
              {storeError ? (
                <button type="button" onClick={() => void refresh()} className="rounded-xl p-2">
                  {isEnglish ? "Unable to verify prices. Retry" : "تعذّر التحقق من الأسعار. إعادة المحاولة"}
                </button>
              ) : loading ? t("جاري تحميل المنتجات") : invalidLine ? (
                <>{coffeeName(invalidLine.product.roast, invalidLine.product.blend)} · {t(invalidLine.product.size)} — {isEnglish ? "Unavailable at this quantity or price. Edit or remove this item." : "الصنف أو الكمية أو السعر غير متاح. عدّل الصنف أو احذفه."}</>
              ) : (isEnglish ? "Delivery unavailable" : "التوصيل غير متاح حاليًا")}
            </div>
          ) : liveCheckout ? (
            <button type="button" disabled={submitting || Boolean(govCode && (!quote || quoteError))} onClick={() => void submitLiveOrder()} className={`${action} disabled:opacity-60`}>
              <svg aria-hidden="true" className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                <path d="M21 11.5A9 9 0 0 1 8 20l-5 1 1.3-4.8A9 9 0 1 1 21 11.5Z" />
                <path strokeLinecap="round" d="M8 8q1 6 7 8l1.5-2M8 8l2-1" />
              </svg>
              {submitting ? (isEnglish ? "Saving order…" : "جاري تسجيل الطلب…") : t("متابعة على واتساب")}
            </button>
          ) : (
            <a href={url} target="_blank" rel="noopener noreferrer" className={action}
              onClick={inquiryOnly ? undefined : () => reportStoreEvent("begin_checkout", lines.map(line => ({ item_id: line.product.slug, quantity: line.quantity })))}>
              <svg aria-hidden="true" className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                <path d="M21 11.5A9 9 0 0 1 8 20l-5 1 1.3-4.8A9 9 0 1 1 21 11.5Z" />
                <path strokeLinecap="round" d="M8 8q1 6 7 8l1.5-2M8 8l2-1" />
              </svg>
              {t(inquiryOnly ? "اسأل عن السعر والتوفر" : "متابعة على واتساب")}
            </a>
          )}
        </div>
        </>}
      </div>
    </dialog>
  );
}
