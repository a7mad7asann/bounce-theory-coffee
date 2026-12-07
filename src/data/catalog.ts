export interface CartItem {
  name: string;
  price: number;
  qty: number;
}

export interface MiniBag {
  id: string;
  meta: string;
  name: string;
  notes: string;
  price: number;
  bagColor: string;
  labelColor: string;
  code: string;
}

export interface GalleryItem {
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

export const MINI_BAGS: MiniBag[] = [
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

export const GALLERY_ITEMS: GalleryItem[] = [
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
