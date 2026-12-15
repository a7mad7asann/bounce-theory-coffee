export type Lang = "en" | "ar";

export const TRANSLATIONS = {
  en: {
    nav: {
      story: "Our Story",
      shop: "Collection",
      roast: "Roasting",
      brew: "Brewing",
      orderNow: "Order Now",
      bag: "Bag",
    },
    hero: {
      title: "Luxury Turkish Coffee",
      desc: "A distinctive blend of the finest carefully roasted coffee beans, crafted to give you a rich cup with a captivating aroma.",
      cta: "Explore Collection",
      imgAlt: "RAWNQ coffee pouch with copper cezve and cup",
    },
    story: {
      title: "Light Plain, Authentic Coffee",
      desc: "100% pure ground Turkish coffee, with no cardamom, flavouring, or additives. Pure coffee taste from pouch to cezve.",
      cta: "Brewing Guide",
      pouringAlt: "Pouring Turkish coffee into the cup",
      bowlAlt: "Ground Turkish coffee in a ceramic bowl",
    },
    shop: {
      title: "Five Weights, Two Formats",
      standupTab: "Stand-Up Zipper",
      pillowTab: "Sealed Pillow",
      label: "Light Plain • Authentic Coffee",
      standupIngredients: "Zipper pouch, 100% ground Turkish coffee",
      pillowIngredients: "Sealed pouch, 100% ground Turkish coffee",
      orderPrefix: "Order",
      orderSuffix: "via WhatsApp",
    },
    roast: {
      title: "Carefully Roasted",
      desc: "Selected coffee beans are lightly roasted to preserve their aroma, then finely milled for Turkish coffee.",
      imgAlt: "Roasting coffee beans",
    },
    brew: {
      title: "Your Cup in Four Steps",
      imgAlt: "Copper cezve and cup on hot sand",
      steps: [
        { title: "Measure", desc: "One spoon of coffee per cup of water in the cezve." },
        { title: "Warm", desc: "Over gentle heat without rushing." },
        { title: "Foam", desc: "Lift the cezve just before boiling." },
        { title: "Pour", desc: "Pour slowly and let the grounds settle." },
      ],
    },
    gallery: {
      title: "From RAWNQ's Kitchen",
    },
    footer: {
      title: "Every Cup Tells a Story",
      whatsappBtn: "Contact via WhatsApp",
      rights: "© 2026 RAWNQ",
    },
    cart: {
      title: "Your RAWNQ Bag",
      empty: "Your bag is currently empty.",
      each: "each",
      remove: "Remove",
      total: "Total",
      checkout: "Complete Order via WhatsApp",
    },
  },
  ar: {
    nav: {
      story: "حكايتنا",
      shop: "المجموعة",
      roast: "التحميص",
      brew: "التحضير",
      orderNow: "اطلب الآن",
      bag: "السلة",
    },
    hero: {
      title: "قهوة تركية فاخرة",
      desc: "توليفة مميزة من أجود حبوب البُن المُحمَّصة بعناية لتمنحك فنجاناً غنياً برائحة تأسر القلوب",
      cta: "استكشف المجموعة",
      imgAlt: "عبوة قهوة رُونَق مع كنكة وفنجان",
    },
    story: {
      title: "فاتح سادة، بن أصيل",
      desc: "بن تركي مطحون 100%، بدون هيل أو منكهات أو إضافات. طعم البن كما هو، من العبوة إلى الكنكة.",
      cta: "طريقة التحضير",
      pouringAlt: "صب القهوة التركية في الفنجان",
      bowlAlt: "بن تركي مطحون في وعاء",
    },
    shop: {
      title: "خمسة أوزان، وشكلان للتغليف",
      standupTab: "أكياس بسوستة",
      pillowTab: "أكياس ملحومة",
      label: "فاتح سادة • بن أصيل",
      standupIngredients: "كيس بسوستة، بن تركي مطحون 100%",
      pillowIngredients: "كيس ملحوم، بن تركي مطحون 100%",
      orderPrefix: "اطلب",
      orderSuffix: "عبر واتساب",
    },
    roast: {
      title: "تحميص بعناية",
      desc: "حبوب بن مختارة تُحمَّص تحميصاً فاتحاً يحافظ على رائحتها، ثم تُطحن ناعمة للقهوة التركية.",
      imgAlt: "تحميص حبوب البن",
    },
    brew: {
      title: "فنجانك في أربع خطوات",
      imgAlt: "كنكة نحاسية وفنجان على رمل ساخن",
      steps: [
        { title: "القياس", desc: "ملعقة بن لكل فنجان ماء في الكنكة." },
        { title: "التسخين", desc: "على نار هادئة دون استعجال." },
        { title: "الرغوة", desc: "ارفع الكنكة قبل الغليان." },
        { title: "الصب", desc: "صب ببطء واترك البن يهدأ." },
      ],
    },
    gallery: {
      title: "من مطبخ رُونَق",
    },
    footer: {
      title: "كل فنجان يروي قصة",
      whatsappBtn: "تواصل عبر واتساب",
      rights: "© 2026 رُونَق",
    },
    cart: {
      title: "سلة رُونَق",
      empty: "سلتك فارغة حالياً.",
      each: "للقطعة",
      remove: "حذف",
      total: "الإجمالي",
      checkout: "إتمام الطلب عبر واتساب",
    },
  },
} as const;
