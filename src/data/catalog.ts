import beansSackImg from "../assets/photos/beans-sack.webp";
import cezveSandImg from "../assets/photos/cezve-sand.webp";
import cezveStoveImg from "../assets/photos/cezve-stove.webp";
import datesCupImg from "../assets/photos/dates-cup.webp";
import fiveCupsImg from "../assets/photos/five-cups.webp";
import groundBowlImg from "../assets/photos/ground-bowl.webp";
import heroLifestyleImg from "../assets/photos/hero-lifestyle.webp";
import pouringImg from "../assets/photos/pouring.webp";
import readingCupImg from "../assets/photos/reading-cup.webp";
import roasterImg from "../assets/photos/roaster.webp";

import pillow100g from "../assets/products/pillow-100g.webp";
import pillow10g from "../assets/products/pillow-10g.webp";
import pillow125g from "../assets/products/pillow-125g.webp";
import pillow250g from "../assets/products/pillow-250g.webp";
import pillow50g from "../assets/products/pillow-50g.webp";
import standup100g from "../assets/products/standup-100g.webp";
import standup10g from "../assets/products/standup-10g.webp";
import standup125g from "../assets/products/standup-125g.webp";
import standup250g from "../assets/products/standup-250g.webp";
import standup50g from "../assets/products/standup-50g.webp";

export const PHOTO_ASSETS = {
  heroLifestyle: heroLifestyleImg,
  pouring: pouringImg,
  groundBowl: groundBowlImg,
  roaster: roasterImg,
  cezveSand: cezveSandImg,
  cezveStove: cezveStoveImg,
  fiveCups: fiveCupsImg,
  datesCup: datesCupImg,
  beansSack: beansSackImg,
  readingCup: readingCupImg,
} as const;

export const PACK_CUTOUTS = {
  standup: {
    10: standup10g,
    50: standup50g,
    100: standup100g,
    125: standup125g,
    250: standup250g,
  },
  pillow: {
    10: pillow10g,
    50: pillow50g,
    100: pillow100g,
    125: pillow125g,
    250: pillow250g,
  },
} as const;

export type PackKind = "standup" | "pillow";
export type WeightGrams = 10 | 50 | 100 | 125 | 250;

export const PACK_HEIGHT_RATIO: Record<WeightGrams, number> = {
  10: 0.52,
  50: 0.66,
  100: 0.78,
  125: 0.88,
  250: 1.0,
};

export interface BrandConfig {
  nameEn: string;
  nameAr: string;
  currency: "EGP";
  currencyAr: "جنيه مصري";
  whatsappNumber: string;
  instagramUrl: string;
}

export const BRAND_CONFIG: BrandConfig = {
  nameEn: "RAWNQ",
  nameAr: "رُونَق",
  currency: "EGP",
  currencyAr: "جنيه مصري",
  whatsappNumber: "",
  instagramUrl: "#contact",
};

export interface CartItem {
  name: string;
  price: number;
  qty: number;
}

export interface ProductFormat {
  id: string;
  weightGrams: WeightGrams;
  standupTitleAr: string;
  standupTitleEn: string;
  pillowTitleAr: string;
  pillowTitleEn: string;
  priceEgp: number | null;
}

/**
 * Exact pack titles as printed on the real RAWNQ packaging:
 * - Stand-up: all 5 weights -> "قهوة تركية فاخرة"
 * - Pillow: 10/100/125g -> "قهوة تركي", 50/250g -> "قهوة تركية فاخرة"
 */
export const PRODUCT_FORMATS: ProductFormat[] = [
  {
    id: "fmt-10g",
    weightGrams: 10,
    standupTitleAr: "رُونَق — قهوة تركية فاخرة",
    standupTitleEn: "RAWNQ — Luxury Turkish Coffee",
    pillowTitleAr: "رُونَق — قهوة تركي",
    pillowTitleEn: "RAWNQ — Turkish Coffee",
    priceEgp: null,
  },
  {
    id: "fmt-50g",
    weightGrams: 50,
    standupTitleAr: "رُونَق — قهوة تركية فاخرة",
    standupTitleEn: "RAWNQ — Luxury Turkish Coffee",
    pillowTitleAr: "رُونَق — قهوة تركية فاخرة",
    pillowTitleEn: "RAWNQ — Luxury Turkish Coffee",
    priceEgp: null,
  },
  {
    id: "fmt-100g",
    weightGrams: 100,
    standupTitleAr: "رُونَق — قهوة تركية فاخرة",
    standupTitleEn: "RAWNQ — Luxury Turkish Coffee",
    pillowTitleAr: "رُونَق — قهوة تركي",
    pillowTitleEn: "RAWNQ — Turkish Coffee",
    priceEgp: null,
  },
  {
    id: "fmt-125g",
    weightGrams: 125,
    standupTitleAr: "رُونَق — قهوة تركية فاخرة",
    standupTitleEn: "RAWNQ — Luxury Turkish Coffee",
    pillowTitleAr: "رُونَق — قهوة تركي",
    pillowTitleEn: "RAWNQ — Turkish Coffee",
    priceEgp: null,
  },
  {
    id: "fmt-250g",
    weightGrams: 250,
    standupTitleAr: "رُونَق — قهوة تركية فاخرة",
    standupTitleEn: "RAWNQ — Luxury Turkish Coffee",
    pillowTitleAr: "رُونَق — قهوة تركية فاخرة",
    pillowTitleEn: "RAWNQ — Luxury Turkish Coffee",
    priceEgp: null,
  },
];

export interface GalleryItem {
  gridClass: string;
  image: string;
  alt: string;
  altAr: string;
  caption: string;
  captionAr: string;
}

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    gridClass: "g1",
    image: cezveStoveImg,
    alt: "Copper cezve on the stove",
    altAr: "كنكة نحاسية على النار",
    caption: "Copper cezve on the flame",
    captionAr: "الكنكة على النار",
  },
  {
    gridClass: "g2",
    image: fiveCupsImg,
    alt: "Five Turkish coffee cups ready to serve",
    altAr: "خمسة فناجين قهوة",
    caption: "Cups ready to serve",
    captionAr: "فناجين جاهزة للتقديم",
  },
  {
    gridClass: "g3",
    image: datesCupImg,
    alt: "Turkish coffee served with dates",
    altAr: "قهوة مع تمر",
    caption: "Coffee with dates",
    captionAr: "قهوة مع تمر",
  },
  {
    gridClass: "g4",
    image: beansSackImg,
    alt: "Selected coffee beans in burlap sack",
    altAr: "حبوب بن في كيس خيش",
    caption: "Selected beans",
    captionAr: "حبوب مختارة",
  },
  {
    gridClass: "g5",
    image: readingCupImg,
    alt: "Inverted Turkish coffee cup after the last sip",
    altAr: "فنجان مقلوب بعد شرب القهوة",
    caption: "After the last sip",
    captionAr: "بعد آخر رشفة",
  },
];
