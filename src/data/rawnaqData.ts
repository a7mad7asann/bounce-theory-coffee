import logoWordImg from "../assets/brand/logo-word.png";
import datesCupImg from "../assets/photos/dates-cup.webp";
import heroLifestyleImg from "../assets/photos/hero-lifestyle.webp";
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
import beansSheetImg from "../assets/textures/beans-sheet.webp";
import cezveCutoutImg from "../assets/textures/cezve-cutout.webp";
import cupSideImg from "../assets/textures/cup-side.webp";
import cupTopImg from "../assets/textures/cup-top.webp";
import patternCopperImg from "../assets/textures/pattern-copper.webp";
import pillowFrontImg from "../assets/textures/pillow-front.webp";
import pouchBackImg from "../assets/textures/pouch-back.webp";
import pouchPourSeqImg from "../assets/textures/pouch-pour-seq.webp";
import pouchSideImg from "../assets/textures/pouch-side.webp";
import powderBurstImg from "../assets/textures/powder-burst.webp";

export type WeightGrams = 10 | 50 | 100 | 125 | 250;
export type ProductLineId = "classic-turkish" | "luxury-turkish";

export interface ProductSizeOption {
  weight: WeightGrams;
  label: string;
  servings: string;
  image: string;
}

export interface ProductLine {
  id: ProductLineId;
  title: string;
  subtitle: string;
  packStyleLabel: string;
  roastLabel: string;
  description: string;
  pouchKind: "pillow" | "standup";
  frontTexture: string;
  backTexture: string;
  sideTexture: string;
  sizes: ProductSizeOption[];
}

export const TEXTURE_ASSETS = {
  logoWord: logoWordImg,
  standupFront: standup250g,
  pillowFront: pillowFrontImg,
  pouchBack: pouchBackImg,
  pouchSide: pouchSideImg,
  beansSheet: beansSheetImg,
  cezveCutout: cezveCutoutImg,
  cupTop: cupTopImg,
  cupSide: cupSideImg,
  powderBurst: powderBurstImg,
  pouchPourSeq: pouchPourSeqImg,
  patternCopper: patternCopperImg,
  roasterPhoto: roasterImg,
  datesCupPhoto: datesCupImg,
  heroLifestylePhoto: heroLifestyleImg,
  /**
   * Optional: set to "/models/rawnaq-pouch.glb" (placed in public/models/)
   * to load a Draco-compressed GLB mesh instead of the procedural curved pouch.
   */
  pouchGlbUrl: null as string | null,
};

export const BRAND_COPY = {
  name: "رُونَق",
  headline: "رُونَق",
  subtitle: "قهوة تركية فاخرة — فاتح سادة • بن أصيل",
  roastBadge: "فاتح سادة • بن أصيل",
  description:
    "توليفة مميزة من أجود حبوب البُن المُحمَّصة بعناية لتمنحك فنجاناً غنياً برائحة تأسر القلوب",
  ctaLabel: "اطلب الآن",
  whatsappNumber: "201000000000",
};

export const PRODUCT_LINES: ProductLine[] = [
  {
    id: "luxury-turkish",
    title: "قهوة تركية فاخرة",
    subtitle: "تعبئة بسوستة محكمة الإغلاق تحفظ العبق",
    packStyleLabel: "أكياس بسوستة",
    roastLabel: "فاتح سادة • بن أصيل",
    description:
      "توليفة مميزة من أجود حبوب البُن المُحمَّصة بعناية لتمنحك فنجاناً غنياً برائحة تأسر القلوب.",
    pouchKind: "standup",
    frontTexture: standup250g,
    backTexture: pouchBackImg,
    sideTexture: pouchSideImg,
    sizes: [
      { weight: 10, label: "10g", servings: "فنجان واحد", image: standup10g },
      { weight: 50, label: "50g", servings: "٥ إلى ٧ فناجين", image: standup50g },
      { weight: 100, label: "100g", servings: "١٢ إلى ١٤ فنجاناً", image: standup100g },
      { weight: 125, label: "125g", servings: "١٦ إلى ١٨ فنجاناً", image: standup125g },
      { weight: 250, label: "250g", servings: "٣٢ إلى ٣٥ فنجاناً", image: standup250g },
    ],
  },
  {
    id: "classic-turkish",
    title: "قهوة تركي",
    subtitle: "تعبئة ملحومة كلاسيكية للتحضير اليومي الأصيل",
    packStyleLabel: "أكياس ملحومة",
    roastLabel: "فاتح سادة • بن أصيل",
    description:
      "طحنة تركية ناعمة متجانسة من حبوب بن مختارة بعناية لقوام مخملي ووش ثابت في كل فنجان.",
    pouchKind: "pillow",
    frontTexture: pillowFrontImg,
    backTexture: pouchBackImg,
    sideTexture: pouchSideImg,
    sizes: [
      { weight: 10, label: "10g", servings: "فنجان واحد", image: pillow10g },
      { weight: 50, label: "50g", servings: "٥ إلى ٧ فناجين", image: pillow50g },
      { weight: 100, label: "100g", servings: "١٢ إلى ١٤ فنجاناً", image: pillow100g },
      { weight: 125, label: "125g", servings: "١٦ إلى ١٨ فنجاناً", image: pillow125g },
      { weight: 250, label: "250g", servings: "٣٢ إلى ٣٥ فنجاناً", image: pillow250g },
    ],
  },
];

export interface StoryChapter {
  id: string;
  stepNumber: string;
  kicker: string;
  title: string;
  body: string;
  detail: string;
}

export const STORY_CHAPTERS: StoryChapter[] = [
  {
    id: "story-beans",
    stepNumber: "01",
    kicker: "الحصاد والانتقاء",
    title: "من قلب العبوة تنساب حبوب البُنّ الأصيل",
    body: "تميل العبوة لتكشف عن حبوب بنّ منتقاة بعناية من المرتفعات، متجانسة الحجم واللون ومهيأة لتحميصٍ يبرز عبقها الطبيعي.",
    detail: "أرابيكا منتقاة • نقاوة عالية",
  },
  {
    id: "story-roasting",
    stepNumber: "02",
    kicker: "التحميص النحاسي",
    title: "تحوّل متدرّج من الأخضر إلى الفاتح السادة",
    body: "في محمصة نحاسية هادئة، تتقلب الحبوب بحرارة متوازنة لتتحول من اللون الأخضر إلى درجة التحميص الفاتح التي تحافظ على نعومة المذاق.",
    detail: "تحميص فاتح سادة • حرارة مضبوطة",
  },
  {
    id: "story-grinding",
    stepNumber: "03",
    kicker: "الطحن الحجري",
    title: "ذرات ناعمة كالحرير تتجمع نحو الكنكة",
    body: "تُطحن الحبوب المحمصة طحنةً تركيةً دقيقةً للغاية، تتيح استخلاصاً كاملاً للزيوت العطرية وتمنح الفنجان قوامه الغني.",
    detail: "طحنة تركية فائقة النعومة",
  },
  {
    id: "story-brewing",
    stepNumber: "04",
    kicker: "التخمير على مهل",
    title: "كنكة النحاس ترتفع برغوة ذهبية وبخار دافئ",
    body: "على نارٍ هادئة أو رملٍ ساخن، يتصاعد البخار الدافئ وتتشكّل الرغوة الكثيفة داخل الكنكة النحاسية المطروقة يدوياً.",
    detail: "كنكة نحاس مطروقة • وش كثيف",
  },
  {
    id: "story-pouring",
    stepNumber: "05",
    kicker: "طقس الضيافة",
    title: "سكبة متأنية في الفنجان مع حبات التمر",
    body: "تستقر القهوة في فنجان الخزف الأبيض المذهب على صحنه الأنيق، وإلى جانبه حبات التمر لتكتمل لحظة رُونَق الصباحية.",
    detail: "تقديم فاخر • عبق يدوم",
  },
];

export function buildWhatsAppOrderUrl(productTitle?: string, weightLabel?: string): string {
  const text = productTitle
    ? `مرحباً، أود طلب ${productTitle}${weightLabel ? ` (${weightLabel})` : ""} من رُونَق.`
    : "مرحباً، أود الاستفسار وطلب قهوة رُونَق التركية الفاخرة.";
  return `https://wa.me/${BRAND_COPY.whatsappNumber}?text=${encodeURIComponent(text)}`;
}
