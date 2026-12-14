export type Lang = "en" | "ar";

export const TRANSLATIONS = {
  en: {
    nav: {
      origin: "Origin",
      roast: "Roast",
      products: "Collection",
      ritual: "Brew Ritual",
      bag: "Bag",
    },
    origin: {
      titleStart: "Luxury Turkish ",
      titleEm: "Coffee.",
      badge: "Light Plain • Authentic Coffee",
      desc: "A distinctive blend of the finest carefully roasted coffee beans, crafted to give you a rich cup with a captivating aroma.",
      cta: "Explore Collection ↓",
    },
    roaster: {
      titleStart: "Roasted with ",
      titleEm: "Quiet Precision.",
      desc: "Carefully roasted in small batches to preserve the natural oils and captivating aroma of authentic Turkish coffee.",
      phases: [
        "100% pure ground Turkish coffee",
        "Light plain roast without cardamom",
        "Consistent temperature for rich aroma",
      ],
    },
    grinder: {
      titleStart: "Milled Into a ",
      titleEm: "Silky Stream.",
      desc: "Finely ground for traditional Turkish coffee preparation—100% pure coffee with no cardamom, flavouring, or additives.",
      burrLabel: "Format",
      burrVal: "Finely Ground",
      sizeLabel: "Additives",
      sizeVal: "None",
      uniformityLabel: "Purity",
      uniformityVal: "100% Coffee",
    },
    packaging: {
      titleStart: "Three-Layer ",
      titleEm: "Barrier Protection.",
      desc: "Sealed in a 3-layer laminated metallic pouch engineered to lock out light and moisture and preserve fresh coffee oils.",
      checks: [
        "Matte BOPP / PET outer layer for a velvety finish",
        "Aluminum Foil / VMPET barrier against light and humidity",
        "Food-Grade PE inner layer for clean thermal sealing",
      ],
    },
    anatomy: {
      cards: [
        {
          title: "Blush Metallic Finish",
          desc: "Selective matte blush-beige surface paired with copper foil scale-like arch ornaments.",
        },
        {
          title: "Light Plain • Authentic",
          desc: "100% pure roasted and ground Turkish coffee with no cardamom or flavourings.",
        },
        {
          title: "Two Sealed Formats",
          desc: "Available in Stand-Up Zipper pouches and Serrated Pillow pouches across five net weights.",
        },
      ],
    },
    collection: {
      eyebrow: "RAWNQ Collection",
      titleStart: "Five Weights, ",
      titleEm: "Two Formats.",
      standupTab: "Stand-Up Zipper Pouches",
      pillowTab: "Sealed Pillow Pouches",
      compareTab: "Compare Formats",
      weightsLabel: "Net Weight: 10g, 50g, 100g, 125g, 250g",
      addBtn: "Add to Bag",
      addedBtn: "Added ✓",
      heroName: "RAWNQ",
    },
    ritual: {
      titleStart: "Pulled From Pouch, ",
      titleEm: "Simmered in Copper.",
      desc: "Four quiet steps from pouch to warm ceramic cup.",
      steps: [
        {
          num: "01",
          title: "Measure the Fresh Ground Coffee",
          desc: "Freshly milled coffee transfers cleanly from the pouch into the copper pot.",
        },
        {
          num: "02",
          title: "Slow Copper Kanaka Simmer",
          desc: "Gentle heat warms the copper vessel as the aroma opens.",
        },
        {
          num: "03",
          title: "Velvet Crema Rise",
          desc: "A cohesive, aromatic foam rises slowly to the rim without boiling over.",
        },
        {
          num: "04",
          title: "Pour Into the Ceramic Cup",
          desc: "The Kanaka tilts to pour steaming coffee into your cup.",
        },
      ],
    },
    gallery: {
      titleStart: "Inside The ",
      titleEm: "Roastery.",
      filters: [
        { id: "all", label: "All" },
        { id: "roast", label: "Roasting" },
        { id: "brew", label: "Brewing" },
      ] as const,
    },
    footer: {
      titleStart: "Every Cup Tells a ",
      titleSpan: "Complete Story.",
      subtitle:
        "A distinctive blend of the finest carefully roasted coffee beans, crafted to give you a rich cup with a captivating aroma.",
      whatsappBtn: "Order via WhatsApp",
      orderBtn: "View Collection",
      rights: "© 2026 RAWNQ. All rights reserved.",
      links: { origin: "Origin", roast: "Roast", shop: "Collection" },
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
      origin: "البداية",
      roast: "التحميص",
      products: "المجموعة",
      ritual: "التحضير",
      bag: "السلة",
    },
    origin: {
      titleStart: "قهوة تركية ",
      titleEm: "فاخرة",
      badge: "فاتح سادة • بن أصيل",
      desc: "توليفة مميزة من أجود حبوب البُن المُحمَّصة بعناية لتمنحك فنجاناً غنياً برائحة تأسر القلوب",
      cta: "استكشف المجموعة ↓",
    },
    roaster: {
      titleStart: "تحميص بـ ",
      titleEm: "دقة هادئة.",
      desc: "تُحمّص حبوب البن بعناية فائقة للحفاظ على الزيوت الطبيعية والرائحة العطرية الأصيلة للقهوة التركية.",
      phases: [
        "بن تركي مطحون 100%",
        "تحميص فاتح سادة بدون هيل",
        "ثبات حراري يحفظ نكهة الفنجان",
      ],
    },
    grinder: {
      titleStart: "طحن دقيق في ",
      titleEm: "انسياب مخملي.",
      desc: "بن محمص ومطحون جاهز للتحضير التركي، بدون هيل أو منكهات أو إضافات.",
      burrLabel: "الشكل",
      burrVal: "طحن ناعم",
      sizeLabel: "الإضافات",
      sizeVal: "لا يوجد",
      uniformityLabel: "النقاء",
      uniformityVal: "بن 100%",
    },
    packaging: {
      titleStart: "تغليف ثلاثي الطبقات ",
      titleEm: "يحفظ الطزاجة.",
      desc: "عبوات معدنية بثلاث طبقات عازلة للضوء والرطوبة لتحفظ زيوت البن الطازجة ورائحته.",
      checks: [
        "طبقة خارجية من السلوفان المطفي (Matte BOPP / PET) لملمس مخملي",
        "طبقة ألمنيوم فويل (VMPET) لعزل الضوء والرطوبة وحفظ الزيوت",
        "طبقة داخلية من البولي إيثيلين الغذائي (Food-Grade PE) للحام الحراري",
      ],
    },
    anatomy: {
      cards: [
        {
          title: "لمسة معدنية دافئة",
          desc: "سطح بلون الخوخي المطفي مع زخارف أقواس هندسية نحاسية بارزة.",
        },
        {
          title: "فاتح سادة • بن أصيل",
          desc: "قهوة تركية فاخرة من بن محمص ومطحون 100% بدون هيل أو إضافات.",
        },
        {
          title: "نظامان للتغليف",
          desc: "متوفرة بأكياس بسوستة وقاعدة بيضاوية وأكياس لحام حراري مسنن بخمسة أوزان.",
        },
      ],
    },
    collection: {
      eyebrow: "مجموعة رُونَق",
      titleStart: "خمسة أوزان، ",
      titleEm: "وشكلان للتغليف.",
      standupTab: "أكياس بسوستة",
      pillowTab: "أكياس ملحومة",
      compareTab: "مقارنة التغليف",
      weightsLabel: "الوزن الصافي: 10g, 50g, 100g, 125g, 250g",
      addBtn: "أضف للسلة",
      addedBtn: "تمت الإضافة ✓",
      heroName: "رُونَق",
    },
    ritual: {
      titleStart: "من الكيس مباشرة، ",
      titleEm: "على نار النحاس.",
      desc: "أربع خطوات هادئة من العبوة إلى الفنجان الدافئ.",
      steps: [
        {
          num: "01",
          title: "تحديد الجرعة الطازجة",
          desc: "تُغرف القهوة المطحونة من الكيس مباشرة إلى داخل الكنكة النحاسية.",
        },
        {
          num: "02",
          title: "تسخين هادئ في الكنكة",
          desc: "ترتفع حرارة النحاس برفق لتبدأ الروائح العطرية في الظهور.",
        },
        {
          num: "03",
          title: "تشكّل الرغوة المخملية",
          desc: "تصعد رغوة كثيفة ومتجانسة بهدوء نحو حافة الكنكة.",
        },
        {
          num: "04",
          title: "السكب في الفنجان",
          desc: "تميل الكنكة لتصب القهوة الساخنة في فنجانك الخزفي.",
        },
      ],
    },
    gallery: {
      titleStart: "داخل ",
      titleEm: "المحمصة.",
      filters: [
        { id: "all", label: "الكل" },
        { id: "roast", label: "التحميص" },
        { id: "brew", label: "التحضير" },
      ] as const,
    },
    footer: {
      titleStart: "كل فنجان يروي ",
      titleSpan: "قصة متكاملة.",
      subtitle:
        "توليفة مميزة من أجود حبوب البُن المُحمَّصة بعناية لتمنحك فنجاناً غنياً برائحة تأسر القلوب",
      whatsappBtn: "اطلب عبر واتساب",
      orderBtn: "تصفح المجموعة",
      rights: "© 2026 رُونَق. جميع الحقوق محفوظة.",
      links: { origin: "البداية", roast: "التحميص", shop: "المجموعة" },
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
