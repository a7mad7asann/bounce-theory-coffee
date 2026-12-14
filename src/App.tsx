import { useEffect, useRef, useState } from "react";
import { startChoreographyLoop } from "./choreography/engine";
import AnatomySection from "./components/AnatomySection";
import BrewingRitualSection from "./components/BrewingRitualSection";
import CartDrawer from "./components/CartDrawer";
import CollectionSection from "./components/CollectionSection";
import FooterSection from "./components/FooterSection";
import GallerySection from "./components/GallerySection";
import GrinderSection from "./components/GrinderSection";
import Header from "./components/Header";
import OriginSection from "./components/OriginSection";
import PackagingSection from "./components/PackagingSection";
import RoasterSection from "./components/RoasterSection";
import type { CartItem } from "./data/catalog";
import { BRAND_CONFIG } from "./data/catalog";
import type { Lang } from "./data/translations";

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [lang, setLang] = useState<Lang>("ar");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [showTopBtn, setShowTopBtn] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTopBtn(window.scrollY > 520);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);

  useEffect(() => {
    if (!canvasRef.current) return;
    return startChoreographyLoop(canvasRef.current);
  }, []);

  const addToCart = (name: string, price: number) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.name === name);
      if (existing) {
        return prev.map((i) => (i.name === name ? { ...i, qty: i.qty + 1 } : i));
      }
      return [...prev, { name, price, qty: 1 }];
    });
    setCartOpen(true);
  };

  const updateQty = (index: number, delta: number) => {
    setCart((prev) =>
      prev
        .map((item, idx) => (idx === index ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0)
    );
  };

  const removeFromCart = (index: number) => {
    setCart((prev) => prev.filter((_, idx) => idx !== index));
  };

  const checkoutWhatsApp = () => {
    if (cart.length === 0) return;
    const brandName = lang === "ar" ? BRAND_CONFIG.nameAr : BRAND_CONFIG.nameEn;
    const currency = lang === "ar" ? BRAND_CONFIG.currencyAr : BRAND_CONFIG.currency;
    const lines = cart
      .map((i) => `• ${i.name} (x${i.qty}) — ${i.price.toFixed(2)} ${currency}`)
      .join("%0A");
    const total = cart.reduce((sum, i) => sum + i.price * i.qty, 0).toFixed(2);
    const msg =
      lang === "ar"
        ? `مرحباً ${brandName}، أود طلب:%0A${lines}%0A%0Aالإجمالي: ${total} ${currency}`
        : `Hello ${brandName}. I would like to order:%0A${lines}%0A%0ATotal: ${total} ${currency}`;
    const base = BRAND_CONFIG.whatsappNumber
      ? `https://wa.me/${BRAND_CONFIG.whatsappNumber}`
      : "https://wa.me/";
    window.open(`${base}?text=${msg}`, "_blank");
  };

  const totalQty = cart.reduce((sum, i) => sum + i.qty, 0);
  const totalPrice = cart.reduce((sum, i) => sum + i.price * i.qty, 0);

  return (
    <>
      <div className="scroll-progress-bar" id="scrollProgress" />
      <canvas id="choreography-canvas" ref={canvasRef} />

      <Header
        lang={lang}
        onToggleLang={() => setLang((prev) => (prev === "en" ? "ar" : "en"))}
        totalQty={totalQty}
        onOpenCart={() => setCartOpen(true)}
      />

      <main>
        <OriginSection lang={lang} />
        <RoasterSection lang={lang} />
        <GrinderSection lang={lang} />
        <PackagingSection lang={lang} />
        <AnatomySection lang={lang} />
        <CollectionSection lang={lang} onAddToCart={addToCart} />
        <BrewingRitualSection lang={lang} />
        <GallerySection lang={lang} />
      </main>

      <FooterSection lang={lang} />

      <CartDrawer
        lang={lang}
        open={cartOpen}
        cart={cart}
        totalPrice={totalPrice}
        onClose={() => setCartOpen(false)}
        onUpdateQty={updateQty}
        onRemoveItem={removeFromCart}
        onCheckoutWhatsApp={checkoutWhatsApp}
      />

      {showTopBtn && (
        <button
          type="button"
          className="back-to-top-btn"
          aria-label={lang === "ar" ? "العودة للأعلى" : "Back to top"}
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        >
          ↑
        </button>
      )}
    </>
  );
}
