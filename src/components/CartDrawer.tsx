import { BRAND_CONFIG, type CartItem } from "../data/catalog";
import { TRANSLATIONS, type Lang } from "../data/translations";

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
        aria-label="Shopping Bag Drawer"
      >
        <div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              paddingBottom: "1rem",
              borderBottom: "1px solid var(--color-border)",
            }}
          >
            <h3 style={{ fontSize: "1.8rem", margin: 0, color: "var(--color-text)" }}>
              {t.title}
            </h3>
            <button
              type="button"
              id="closeCartBtn"
              style={{
                width: "36px",
                height: "36px",
                borderRadius: "50%",
                background: "transparent",
                border: "1px solid var(--color-border-strong)",
                fontSize: "1rem",
                cursor: "pointer",
                color: "var(--color-text)",
                display: "grid",
                placeItems: "center",
              }}
              aria-label="Close Cart"
              onClick={onClose}
            >
              ✕
            </button>
          </div>

          <div className="cart-items" id="cartItemsContainer">
            {cart.length === 0 ? (
              <div
                style={{
                  color: "var(--color-muted)",
                  fontSize: "0.92rem",
                  textAlign: "center",
                  marginTop: "3.5rem",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "0.85rem",
                }}
              >
                <div
                  style={{
                    width: "56px",
                    height: "56px",
                    borderRadius: "50%",
                    background: "var(--color-background)",
                    border: "1px solid var(--color-border)",
                    display: "grid",
                    placeItems: "center",
                    color: "var(--color-primary)",
                  }}
                >
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path d="M6 8h12l1 12H5L6 8Z" />
                    <path d="M9 8V6a3 3 0 0 1 6 0v2" />
                  </svg>
                </div>
                <p style={{ margin: 0 }}>{t.empty}</p>
              </div>
            ) : (
              cart.map((item, idx) => (
                <div className="cart-item" key={item.name}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: "0.92rem" }}>{item.name}</div>
                    <div style={{ fontSize: "0.78rem", color: "var(--color-muted)" }}>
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

        <div
          style={{
            paddingTop: "1.25rem",
            borderTop: "1px solid var(--color-border)",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: "1rem",
              fontWeight: 700,
              color: "var(--color-text)",
            }}
          >
            <span>{t.total}</span>
            <span id="cartTotal">
              {totalPrice.toFixed(2)} {currency}
            </span>
          </div>
          <button
            type="button"
            className="btn-primary"
            style={{ width: "100%", justifyContent: "center" }}
            onClick={onCheckoutWhatsApp}
            disabled={cart.length === 0}
          >
            {t.checkout}
          </button>
        </div>
      </aside>
    </>
  );
}
