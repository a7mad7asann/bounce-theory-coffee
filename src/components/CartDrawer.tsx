import { useEffect } from "react";
import { BRAND_CONFIG, type CartItem } from "../data/catalog";
import { TRANSLATIONS, type Lang } from "../data/translations";
import Button from "./ui/Button";

interface CartDrawerProps {
  lang: Lang;
  open: boolean;
  cart: CartItem[];
  totalPrice: number;
  onClose: () => void;
  onUpdateQty: (index: number, delta: number) => void;
  onRemoveItem: (index: number) => void;
  onCheckoutWhatsApp: () => void;
}

export default function CartDrawer({
  lang,
  open,
  cart,
  totalPrice,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onCheckoutWhatsApp,
}: CartDrawerProps) {
  const t = TRANSLATIONS[lang].cart;
  const currency = lang === "ar" ? BRAND_CONFIG.currencyAr : BRAND_CONFIG.currency;

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  return (
    <>
      <div
        className={`cart-drawer-backdrop ${open ? "open" : ""}`}
        id="cartBackdrop"
        onClick={onClose}
      />
      <aside
        className={`cart-drawer ${open ? "open" : ""}`}
        id="cartDrawer"
        role="dialog"
        aria-modal="true"
        aria-label="Shopping Bag Drawer"
        aria-hidden={!open}
      >
        <div>
          <div className="cart-drawer-header">
            <h3 className="cart-drawer-title">{t.title}</h3>
            <button
              type="button"
              id="closeCartBtn"
              className="cart-close-btn"
              aria-label="Close Cart"
              onClick={onClose}
            >
              ✕
            </button>
          </div>

          <div className="cart-items" id="cartItemsContainer">
            {cart.length === 0 ? (
              <div className="cart-empty-state">
                <p>{t.empty}</p>
              </div>
            ) : (
              cart.map((item, idx) => (
                <div className="cart-item" key={item.name}>
                  <div>
                    <div className="cart-item-name">{item.name}</div>
                    <div className="cart-item-meta">
                      {item.price.toFixed(2)} {currency} {t.each} ·{" "}
                      {(item.price * item.qty).toFixed(2)} {currency}
                    </div>
                  </div>
                  <div className="cart-item-actions">
                    <div className="qty-stepper">
                      <button
                        type="button"
                        aria-label={`Decrease ${item.name}`}
                        onClick={() => onUpdateQty(idx, -1)}
                      >
                        −
                      </button>
                      <span>{item.qty}</span>
                      <button
                        type="button"
                        aria-label={`Increase ${item.name}`}
                        onClick={() => onUpdateQty(idx, 1)}
                      >
                        +
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(idx)}
                      className="cart-remove-btn"
                    >
                      {t.remove}
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="cart-drawer-footer">
          <div className="cart-total-row">
            <span>{t.total}</span>
            <span id="cartTotal">
              {totalPrice.toFixed(2)} {currency}
            </span>
          </div>
          <Button
            type="button"
            variant="primary"
            className="cart-checkout-btn"
            onClick={onCheckoutWhatsApp}
            disabled={cart.length === 0}
          >
            {t.checkout}
          </Button>
        </div>
      </aside>
    </>
  );
}
