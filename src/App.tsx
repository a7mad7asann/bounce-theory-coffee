import { useEffect, useRef, useState } from "react";
import { drawCoffeeBag, startChoreographyLoop } from "./choreography/engine";

interface CartItem {
  name: string;
  price: number;
  qty: number;
}

interface GalleryItem {
  span: string;
  category: "origin" | "roast" | "brew";
  title: string;
  desc: string;
  tag: string;
  heading: string;
  image: string;
  alt: string;
  fallback: string;
}

const MINI_BAGS = [
  {
    id: "no2",
    meta: "Colombia Huila · 1,950m",
    name: "Theory No. 02 — Amber",
    notes: "Caramelized panela, blood orange zest, toasted almond finish.",
    price: 26,
    bagColor: "#3B281E",
    labelColor: "#E6D5BE",
    code: "NO. 02",
  },
  {
    id: "no3",
    meta: "Kenya Nyeri · 2,050m",
    name: "Theory No. 03 — Canopy",
    notes: "Blackcurrant jam, hibiscus tea, raw cane sugar, crisp acidity.",
    price: 27,
    bagColor: "#1F241D",
    labelColor: "#DCE2D5",
    code: "NO. 03",
  },
  {
    id: "no4",
    meta: "Yemen Mocha · 2,200m",
    name: "Theory No. 04 — Solstice",
    notes: "Spiced fig, wild honeycomb, Dutch cocoa, lingering velvet body.",
    price: 28,
    bagColor: "#4A2E1B",
    labelColor: "#EAD8C3",
    code: "NO. 04",
  },
];

const GALLERY_ITEMS: GalleryItem[] = [
  {
    span: "span-7",
    category: "origin",
    title: "Highland Cherry Harvest · 2,150m",
    desc: "Hand-picked ripe crimson coffee cherries sorted at peak sugar density in Guji.",
    tag: "Origin · 2,150m",
    heading: "Highland Cherry Harvest",
    image:
      "https://images.unsplash.com/photo-1511537190424-bbbab87ac5eb?auto=format&fit=crop&w=1100&q=80",
    alt: "Fresh coffee cherries on branch",
    fallback: "https://placehold.co/900x500/30251F/F3EFE6?text=Highland+Coffee+Origin",
  },
  {
    span: "span-5",
    category: "roast",
    title: "Cast-Iron Drum Roasting",
    desc: "Small-batch drum roasting at 204°C monitored second by second for clean caramelization.",
    tag: "Roastery Lab",
    heading: "204°C Drum Development",
    image:
      "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=900&q=80",
    alt: "Freshly roasted coffee beans cooling",
    fallback: "https://placehold.co/700x500/30251F/F3EFE6?text=Drum+Roaster+Batch",
  },
  {
    span: "span-4",
    category: "roast",
    title: "64mm Titanium Burr Milling",
    desc: "Precision particle distribution engineered for sweet, balanced extraction.",
    tag: "Precision Grind",
    heading: "Fresh Aromatic Milling",
    image:
      "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=800&q=80",
    alt: "Specialty coffee preparation",
    fallback: "https://placehold.co/600x500/30251F/F3EFE6?text=Precision+Burr+Grind",
  },
  {
    span: "span-4",
    category: "brew",
    title: "Copper Kanaka Slow Simmer",
    desc: "Traditional hammered copper brewing bringing out velvety crema and deep cacao notes.",
    tag: "The Ritual",
    heading: "Copper Kanaka Simmer",
    image:
      "https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=800&q=80",
    alt: "Traditional copper coffee pot brewing",
    fallback: "https://placehold.co/600x500/30251F/F3EFE6?text=Copper+Kanaka+Ritual",
  },
  {
    span: "span-4",
    category: "brew",
    title: "Velvet Cup Service · 93°C",
    desc: "Poured fresh into warmed ceramic cups for a lingering honeycomb finish.",
    tag: "Final Pour",
    heading: "Velvet Cup Service",
    image:
      "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=800&q=80",
    alt: "Artisanal ceramic cup of specialty coffee",
    fallback: "https://placehold.co/600x500/30251F/F3EFE6?text=Velvet+Cup+93C",
  },
];

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [galleryFilter, setGalleryFilter] = useState<"all" | "origin" | "roast" | "brew">("all");
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);

  // Start continuous 60fps Canvas Choreography loop
  useEffect(() => {
    if (!canvasRef.current) return;
    return startChoreographyLoop(canvasRef.current);
  }, []);

  // Render static mini bags on product cards #2, #3, #4
  useEffect(() => {
    document.querySelectorAll<HTMLElement>(".product-visual-slot[data-bag-color]").forEach((slot) => {
      const miniCanvas = slot.querySelector<HTMLCanvasElement>(".mini-bag-canvas");
      if (!miniCanvas) return;
      const mctx = miniCanvas.getContext("2d");
      if (!mctx) return;
      mctx.clearRect(0, 0, miniCanvas.width, miniCanvas.height);
      drawCoffeeBag(mctx, 100, 114, 0.84, -0.03, {
        bagColor: slot.dataset.bagColor,
        labelColor: slot.dataset.labelColor,
        code: slot.dataset.code,
      });
    });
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

  const removeFromCart = (index: number) => {
    setCart((prev) => prev.filter((_, idx) => idx !== index));
  };

  const checkoutWhatsApp = () => {
    if (cart.length === 0) return;
    const lines = cart
      .map((i) => `• ${i.name} (x${i.qty}) — $${(i.price * i.qty).toFixed(2)}`)
      .join("%0A");
    const total = cart.reduce((sum, i) => sum + i.price * i.qty, 0).toFixed(2);
    const msg = `Hello BOUNCE THEORY! I would like to order:%0A${lines}%0A%0ATotal: $${total}`;
    window.open(`https://wa.me/?text=${msg}`, "_blank");
  };

  const totalQty = cart.reduce((sum, i) => sum + i.qty, 0);
  const totalPrice = cart.reduce((sum, i) => sum + i.price * i.qty, 0);

  return (
    <>
      <div className="grain-overlay" />
      <div className="scroll-progress-bar" id="scrollProgress" />

      {/* Continuous 60fps Scroll-Driven Choreography Canvas */}
      <canvas id="choreography-canvas" ref={canvasRef} />

      {/* Live Stage Telemetry Pill */}
      <div className="stage-hud" id="stageHud">
        <span className="stage-hud-dot" id="hudDot" />
        <span id="hudText">01 · GREEN SEED DETACHING FROM COFFEE TREE BRANCH</span>
      </div>

      {/* Header */}
      <header className="site-header">
        <a href="#origin" className="brand-mark">
          <span className="brand-dot" />
          BOUNCE THEORY
        </a>
        <nav className="nav-links" aria-label="Primary Navigation">
          <a href="#origin">Origin</a>
          <a href="#roaster">Roast</a>
          <a href="#grinder">Grind</a>
          <a href="#packaging">Pack</a>
          <a href="#anatomy">Bag Benefits</a>
          <a href="#collection">Products</a>
          <a href="#brewing-ritual">Brew Ritual</a>
          <a href="#gallery">Gallery</a>
        </nav>
        <div className="header-actions">
          <button
            type="button"
            className="cart-trigger"
            id="openCartBtn"
            aria-label="Open Shopping Bag"
            onClick={() => setCartOpen(true)}
          >
            <span>Bag</span>
            <span id="cartCount">({totalQty})</span>
          </button>
        </div>
      </header>

      {/* STAGE 01: GREEN BEAN ORIGIN ON COFFEE TREE BRANCH */}
      <section className="story-stage" id="origin">
        <div className="stage-copy">
          <div className="eyebrow">01 — High-Altitude Coffee Tree</div>
          <h1 className="stage-title">
            Plucked From the <em>Living Branch.</em>
          </h1>
          <p className="stage-desc">
            High in volcanic cloud forests at 2,150 meters, a single green coffee seed ripens
            among glossy botanical leaves and crimson cherries. Scroll down to release the seed
            from the branch and guide it through roasting, milling, and brewing.
          </p>
          <div className="spec-pills">
            <span className="spec-pill">2,150m Canopy</span>
            <span className="spec-pill">11.2% Moisture</span>
            <span className="spec-pill">Heirloom Cherry</span>
          </div>
          <a href="#roaster" className="btn-primary">
            Release The Seed ↓
          </a>
        </div>
        <div className="stage-anchor-wrap">
          <div className="anchor-portal origin-pedestal" id="anchor-origin">
            <span className="portal-caption">Scroll to detach seed from the coffee branch</span>
          </div>
        </div>
      </section>

      {/* STAGE 02: ENTERING THE DRUM ROASTER */}
      <section className="story-stage reverse" id="roaster">
        <div className="stage-copy">
          <div className="eyebrow">02 — Cast-Iron Drum Roasting</div>
          <h2 className="stage-title">
            Caramelized at <em>204°C Radiant Fire.</em>
          </h2>
          <p className="stage-desc">
            The green seed drops straight into the glass viewing drum of our cast-iron roaster. Over
            amber gas flames and rotating agitator paddles, pale botanical sugars caramelize into
            glossy espresso mahogany.
          </p>
          <div className="spec-pills">
            <span className="spec-pill">204°C Drum Core</span>
            <span className="spec-pill">Agitator Paddles</span>
            <span className="spec-pill">First Crack Development</span>
          </div>
        </div>
        <div className="stage-anchor-wrap">
          <div className="anchor-portal roaster-machine" id="anchor-roaster">
            <span className="portal-caption">Cast-Iron Drum Roaster · 204°C</span>
          </div>
        </div>
      </section>

      {/* STAGE 03: ENTERING THE BURR GRINDER */}
      <section className="story-stage" id="grinder">
        <div className="stage-copy">
          <div className="eyebrow">03 — Titanium Burr Milling</div>
          <h2 className="stage-title">
            Milled Into a <em>Silky Ribbon Stream.</em>
          </h2>
          <p className="stage-desc">
            Fresh from the cooling tray, the roasted bean enters our commercial conical burr
            grinder. Serrated 64mm titanium burrs shear it into a dense, continuous ribbon of
            aromatic coffee grounds.
          </p>
          <div className="spec-pills">
            <span className="spec-pill">64mm Serrated Burrs</span>
            <span className="spec-pill">Continuous Ribbon Flow</span>
            <span className="spec-pill">420μm Precision</span>
          </div>
        </div>
        <div className="stage-anchor-wrap">
          <div className="anchor-portal grinder-machine" id="anchor-grinder">
            <span className="portal-caption">Commercial Conical Burr Grinder</span>
          </div>
        </div>
      </section>

      {/* STAGE 04: NITROGEN-FLUSHED BAG FILLING */}
      <section className="story-stage reverse" id="packaging">
        <div className="stage-copy">
          <div className="eyebrow">04 — Nitrogen-Flushed Sealing</div>
          <h2 className="stage-title">
            Sealed Inside <em>The Signature Pouch.</em>
          </h2>
          <p className="stage-desc">
            Within seconds of milling, the continuous ribbon of fresh grounds pours straight into
            our matte espresso barrier bag—flushed with pure nitrogen and sealed with a one-way
            Swiss CO₂ degassing valve.
          </p>
          <div className="spec-pills">
            <span className="spec-pill">One-Way CO₂ Valve</span>
            <span className="spec-pill">Nitrogen Flushed</span>
            <span className="spec-pill">UV Matte Barrier</span>
          </div>
        </div>
        <div className="stage-anchor-wrap">
          <div className="anchor-portal bag-station" id="anchor-bag-fill">
            <span className="portal-caption">Continuous ribbon of fresh grounds entering bag</span>
          </div>
        </div>
      </section>

      {/* STAGE 05: BAG ANATOMY & BENEFITS */}
      <section id="anatomy">
        <div className="benefit-column">
          <div className="benefit-card" data-benefit="0">
            <div className="eyebrow" style={{ marginBottom: "0.4rem" }}>
              01 · Freshness Lock
            </div>
            <h4>One-Way Swiss Degassing Valve</h4>
            <p>
              Allows freshly roasted CO₂ to escape naturally while blocking 100% of external oxygen
              from staling the volatile oils.
            </p>
          </div>
          <div className="benefit-card" data-benefit="1">
            <div className="eyebrow" style={{ marginBottom: "0.4rem" }}>
              02 · Triple-Layer Shield
            </div>
            <h4>Zero-UV Matte Foil Architecture</h4>
            <p>
              Protects delicate floral esters and cacao notes from sunlight, humidity, and
              temperature fluctuations on your counter.
            </p>
          </div>
        </div>

        <div className="bag-showcase-dock" id="anchor-bag-anatomy">
          <span className="portal-caption">Interactive Bag Architecture</span>
        </div>

        <div className="benefit-column">
          <div className="benefit-card" data-benefit="2">
            <div className="eyebrow" style={{ marginBottom: "0.4rem" }}>
              03 · Antioxidant Rich
            </div>
            <h4>High Chlorogenic &amp; Cacao Notes</h4>
            <p>
              Slow-curve roasting preserves natural polyphenols, delivering clean sustained energy
              without bitterness or crash.
            </p>
          </div>
          <div className="benefit-card" data-benefit="3">
            <div className="eyebrow" style={{ marginBottom: "0.4rem" }}>
              04 · Resealable Zip
            </div>
            <h4>Pocket-Zip Aroma Seal</h4>
            <p>
              Precision airtight zipper keeps every morning scoop tasting like the exact moment the
              bag was sealed at the roastery.
            </p>
          </div>
        </div>
      </section>

      {/* STAGE 06: PRODUCTS SLIDER */}
      <section id="collection">
        <div className="collection-header">
          <div>
            <div className="eyebrow">05 — Small-Batch Roasts</div>
            <h2 className="stage-title" style={{ marginBottom: 0 }}>
              Explore The <em>Signature Collection.</em>
            </h2>
          </div>
          <div className="slider-controls">
            <button
              type="button"
              className="slider-btn"
              id="slidePrev"
              aria-label="Previous Roast"
              onClick={() => trackRef.current?.scrollBy({ left: -320, behavior: "smooth" })}
            >
              ←
            </button>
            <button
              type="button"
              className="slider-btn"
              id="slideNext"
              aria-label="Next Roast"
              onClick={() => trackRef.current?.scrollBy({ left: 320, behavior: "smooth" })}
            >
              →
            </button>
          </div>
        </div>

        <div className="products-track" id="productsTrack" ref={trackRef}>
          {/* Card 01: Hero Docking Slot */}
          <article className="product-card hero-slot">
            <div>
              <div className="product-visual-slot" id="anchor-product-slot">
                <span className="slot-badge">Live Bag Slot</span>
              </div>
              <div className="product-meta">Ethiopia Guji · 2,150m</div>
              <h3 className="product-name">Theory No. 01 — Velvet</h3>
              <p className="product-notes">
                Dark cacao, roasted hazelnut, bergamot blossom, syrupy crema.
              </p>
            </div>
            <div className="product-footer">
              <span className="product-price">$24.00</span>
              <button
                type="button"
                className="add-btn"
                onClick={() => addToCart("Theory No. 01 — Velvet", 24)}
              >
                Add to Bag
              </button>
            </div>
          </article>

          {MINI_BAGS.map((bag) => (
            <article className="product-card" key={bag.id}>
              <div>
                <div
                  className="product-visual-slot"
                  data-bag-color={bag.bagColor}
                  data-label-color={bag.labelColor}
                  data-code={bag.code}
                >
                  <canvas className="mini-bag-canvas" width={200} height={220} />
                </div>
                <div className="product-meta">{bag.meta}</div>
                <h3 className="product-name">{bag.name}</h3>
                <p className="product-notes">{bag.notes}</p>
              </div>
              <div className="product-footer">
                <span className="product-price">${bag.price.toFixed(2)}</span>
                <button
                  type="button"
                  className="add-btn"
                  onClick={() => addToCart(bag.name, bag.price)}
                >
                  Add to Bag
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* STAGE 06: POST-PRODUCTS BREWING RITUAL */}
      <section id="brewing-ritual">
        <div>
          <div className="eyebrow">06 — The Kanaka Extraction Ritual</div>
          <h2 className="stage-title">
            Pulled From Pouch, <em>Simmered in Copper.</em>
          </h2>
          <p className="stage-desc">
            Once you choose your roast, watch the traditional extraction unfold: a cohesive velvet
            mass of ground coffee is drawn directly from the pouch into a hammered copper Kanaka,
            gently heated to a rich crema foam, and poured into your cup.
          </p>

          <div className="ritual-steps">
            <div className="ritual-step" id="rstep-1">
              <span className="step-num">01</span>
              <div>
                <strong>Cohesive Ground Mass Transfer</strong>
                <p style={{ fontSize: "0.84rem", color: "var(--taupe)" }}>
                  Rich, freshly milled coffee pulls cleanly from the pouch straight into the copper
                  pot.
                </p>
              </div>
            </div>
            <div className="ritual-step" id="rstep-2">
              <span className="step-num">02</span>
              <div>
                <strong>Slow Copper Kanaka Simmer</strong>
                <p style={{ fontSize: "0.84rem", color: "var(--taupe)" }}>
                  Amber flame warms the hammered brass vessel, rising into a velvety aromatic foam.
                </p>
              </div>
            </div>
            <div className="ritual-step" id="rstep-3">
              <span className="step-num">03</span>
              <div>
                <strong>Artisanal Pour to Ceramic Cup</strong>
                <p style={{ fontSize: "0.84rem", color: "var(--taupe)" }}>
                  The Kanaka tilts to pour steaming coffee into your cup, gliding down to rest
                  beside you.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="ritual-stage-zone" id="anchor-ritual">
          <span className="portal-caption">
            Copper Kanaka simmering &amp; pouring directly into the cup
          </span>
        </div>
      </section>

      {/* STAGE 07: ROASTERY VISUAL GALLERY */}
      <section id="gallery">
        <div className="gallery-header">
          <div>
            <div className="eyebrow">07 — Visual Journal</div>
            <h2 className="stage-title" style={{ marginBottom: 0 }}>
              Inside The <em>Roastery &amp; Origin.</em>
            </h2>
          </div>
          <div className="gallery-filters" id="galleryFilters">
            {(
              [
                { id: "all", label: "All Moments" },
                { id: "origin", label: "Origin & Harvest" },
                { id: "roast", label: "Roast & Grind" },
                { id: "brew", label: "Ritual & Pour" },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                className={`filter-pill ${galleryFilter === f.id ? "active" : ""}`}
                onClick={() => setGalleryFilter(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="gallery-grid" id="galleryGrid">
          {GALLERY_ITEMS.filter(
            (item) => galleryFilter === "all" || item.category === galleryFilter
          ).map((item) => (
            <article
              key={item.title}
              className={`gallery-item ${item.span}`}
              onClick={() => setLightboxItem(item)}
            >
              <img
                src={item.image}
                alt={item.alt}
                onError={(e) => {
                  e.currentTarget.src = item.fallback;
                }}
              />
              <div className="gallery-caption">
                <span className="gallery-tag">{item.tag}</span>
                <h4>{item.heading}</h4>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Gallery Lightbox Modal */}
      <div
        className={`lightbox-modal ${lightboxItem ? "open" : ""}`}
        id="galleryLightbox"
        aria-hidden={!lightboxItem}
        onClick={(e) => {
          if (e.target === e.currentTarget) setLightboxItem(null);
        }}
      >
        <div className="lightbox-content">
          <button
            type="button"
            className="lightbox-close"
            id="closeLightboxBtn"
            aria-label="Close Preview"
            onClick={() => setLightboxItem(null)}
          >
            ✕
          </button>
          {lightboxItem && (
            <img
              id="lightboxImg"
              src={lightboxItem.image}
              alt={lightboxItem.alt}
            />
          )}
          <div className="lightbox-info">
            <div>
              <h3 id="lightboxTitle" style={{ fontSize: "1.6rem", marginBottom: "0.25rem" }}>
                {lightboxItem?.title}
              </h3>
              <p
                id="lightboxDesc"
                style={{ fontSize: "0.88rem", color: "rgba(243,239,230,0.75)" }}
              >
                {lightboxItem?.desc}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* STAGE 08: FOOTER */}
      <footer id="contact">
        <div className="footer-hero-row">
          <div>
            <div className="eyebrow" style={{ color: "var(--gold)" }}>
              08 — Served Fresh Daily
            </div>
            <h2 className="footer-title">
              Every Cup Tells a <span>Complete Story.</span>
            </h2>
            <p className="footer-subtitle">
              From a single green seed at 2,150 meters to the warm ceramic cup resting right beside
              you—experience specialty coffee engineered with craft, science, and soul.
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem" }}>
              <a
                href="#collection"
                className="btn-primary"
                style={{ background: "var(--caramel)", color: "var(--cream)" }}
              >
                Order Your Roast
              </a>
              <a
                href="#origin"
                className="btn-primary"
                style={{
                  background: "transparent",
                  border: "1px solid rgba(243,239,230,0.3)",
                }}
              >
                Replay Journey ↑
              </a>
            </div>
          </div>

          <div className="footer-cup-dock" id="anchor-footer-cup">
            <div className="coaster-ring" />
            <span
              style={{
                fontSize: "0.68rem",
                letterSpacing: "0.18em",
                textTransform: "uppercase",
                color: "var(--gold)",
              }}
            >
              93°C · Ready to Sip
            </span>
          </div>
        </div>

        <div className="footer-bottom">
          <div>© 2026 BOUNCE THEORY ROASTERS. All rights reserved.</div>
          <div className="footer-links">
            <a href="#origin">Origin</a>
            <a href="#roaster">Roast Lab</a>
            <a href="#anatomy">Packaging</a>
            <a href="#collection">Shop</a>
          </div>
        </div>
      </footer>

      {/* Slide-out Shopping Cart Drawer */}
      <div
        className={`cart-drawer-backdrop ${cartOpen ? "open" : ""}`}
        id="cartBackdrop"
        onClick={() => setCartOpen(false)}
      />
      <aside
        className={`cart-drawer ${cartOpen ? "open" : ""}`}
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
              borderBottom: "1px solid rgba(48,37,31,0.1)",
            }}
          >
            <h3 style={{ fontSize: "1.75rem" }}>Your Roastery Bag</h3>
            <button
              type="button"
              id="closeCartBtn"
              style={{
                background: "none",
                border: "none",
                fontSize: "1.4rem",
                cursor: "pointer",
                color: "var(--espresso)",
              }}
              aria-label="Close Cart"
              onClick={() => setCartOpen(false)}
            >
              ✕
            </button>
          </div>
          <div className="cart-items" id="cartItemsContainer">
            {cart.length === 0 ? (
              <p
                style={{
                  color: "var(--taupe)",
                  fontSize: "0.9rem",
                  textAlign: "center",
                  marginTop: "3rem",
                }}
              >
                Your bag is currently empty.
              </p>
            ) : (
              cart.map((item, idx) => (
                <div className="cart-item" key={item.name}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: "0.92rem" }}>{item.name}</div>
                    <div style={{ fontSize: "0.78rem", color: "var(--taupe)" }}>
                      ${item.price.toFixed(2)} × {item.qty}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeFromCart(idx)}
                    style={{
                      background: "none",
                      border: "none",
                      color: "var(--caramel)",
                      cursor: "pointer",
                      fontSize: "0.78rem",
                      fontWeight: 600,
                    }}
                  >
                    Remove
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
        <div
          style={{
            paddingTop: "1.25rem",
            borderTop: "1px solid rgba(48,37,31,0.12)",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: "1rem",
              fontWeight: 700,
            }}
          >
            <span>Total</span>
            <span id="cartTotal">${totalPrice.toFixed(2)}</span>
          </div>
          <button
            type="button"
            className="btn-primary"
            style={{ width: "100%", justifyContent: "center" }}
            onClick={checkoutWhatsApp}
          >
            Complete Order via WhatsApp
          </button>
        </div>
      </aside>
    </>
  );
}
