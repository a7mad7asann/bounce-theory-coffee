import { PRODUCTS } from "../data/products";
import { contactNumber, facebook, instagram } from "../data/contact";
import { createDefaultShippingZones } from "./egyptGovernorates";
import type {
  PageSection,
  PublicProductVariant,
  SiteDocument,
  StorefrontPayload,
} from "../types/storefront";

export function createDefaultProducts(): PublicProductVariant[] {
  return PRODUCTS.map((item, idx) => {
    const weightGrams = Number(item.size.replace(/\D/g, "")) || 0;
    const roastEn = item.roast === "فاتح" ? "Light" : item.roast === "وسط" ? "Medium" : "Dark";
    const blendEn = item.blend === "محوج" ? "Spiced" : "Plain";
    return {
      id: item.slug,
      productId: `${item.roast === "فاتح" ? "light" : item.roast === "وسط" ? "medium" : "dark"}-${
        item.blend === "محوج" ? "spiced" : "plain"
      }`,
      sku: `SKN-${item.slug.toUpperCase()}`,
      slug: item.slug,
      nameAr: item.name,
      nameEn: `${roastEn} roast · ${blendEn}`,
      descriptionAr: "",
      descriptionEn: "",
      roast: item.roast,
      blend: item.blend,
      size: item.size,
      weightGrams,
      servings: item.servings,
      packagingType: weightGrams <= 10 ? "sealed_bag" : "zip_pouch",
      pricePiastres: item.pricePiastres,
      compareAtPricePiastres: null,
      discountPricePiastres: null,
      effectivePricePiastres: item.pricePiastres,
      // Default stock is positive only for static fallback before DB sync so the live site stays usable.
      stockQty: 999,
      lowStockThreshold: 5,
      inventoryStatus: "available",
      available: true,
      featured: weightGrams === 250,
      visible: true,
      displayOrder: idx + 1,
      image: item.image,
      hasPrintedPack: item.hasPrintedPack,
    };
  });
}

export function createDefaultSections(): PageSection[] {
  return [
    {
      id: "hero",
      sectionKey: "hero",
      type: "hero",
      anchorId: "hero",
      position: 1,
      enabled: true,
      startsAt: null,
      endsAt: null,
      props: {
        showLogo: true,
        logoUrl: "/sokoon/Sokoon-Transparent.svg",
        logoAlt: { ar: "سُكون | SOKOON", en: "Sokoon" },
        showHeading: true,
        headingLine1: { ar: "لكل فنجان", en: "In every cup," },
        headingLine2: { ar: "لحظة سُكون.", en: "a quiet moment." },
        showDescription: true,
        description: {
          ar: "قهوة تركية بطابع أصيل، محمّصة بعناية علشان تلاقي المذاق اللي يشبهك.",
          en: "Authentic Turkish coffee, carefully roasted to suit your taste.",
        },
        showPrimaryButton: true,
        primaryButton: {
          enabled: true,
          label: { ar: "تسوّق الآن", en: "Shop now" },
          actionType: "section",
          target: "#products",
        },
        showSecondaryButton: true,
        secondaryButton: {
          enabled: true,
          label: { ar: "اكتشف قهوتك", en: "Find your coffee" },
          actionType: "quiz",
          target: "#coffee-finder",
        },
        showBackgroundImage: true,
        desktopImage: "/assets/coffee-tree.webp",
        mobileImage: "/assets/coffee-tree-mobile.webp",
        showBadge: false,
        badgeText: { ar: "", en: "" },
      },
    },
    {
      id: "quiz-banner",
      sectionKey: "quiz_banner",
      type: "quiz_banner",
      anchorId: "quiz-banner",
      position: 2,
      enabled: true,
      startsAt: null,
      endsAt: null,
      props: {
        showIcon: true,
        showTitle: true,
        title: { ar: "محتار تختار إيه؟", en: "Which coffee suits you?" },
        showDescription: true,
        description: {
          ar: "جاوب على ٣ أسئلة ونرشّح لك بنّ يناسب ذوقك.",
          en: "Answer 3 questions to find your blend.",
        },
        showButton: true,
        buttonLabel: { ar: "اكتشف قهوتك", en: "Find your coffee" },
      },
    },
    {
      id: "story",
      sectionKey: "coffee_story",
      type: "coffee_story",
      anchorId: "story",
      position: 3,
      enabled: true,
      startsAt: null,
      endsAt: null,
      props: {
        showTitle: true,
        sectionTitle: { ar: "رحلة البن", en: "Coffee journey" },
        showCtaButton: true,
        ctaButton: {
          enabled: true,
          label: { ar: "تسوّق الآن", en: "Shop now" },
          actionType: "section",
          target: "#products",
        },
        steps: [
          {
            id: "origin",
            tabLabel: { ar: "الأصل", en: "Origin" },
            title: { ar: "البداية حبّة خضرا", en: "It starts with a green bean" },
            description: {
              ar: "بنفرز حبوب البن الأخضر ونختار الحبوب المتقاربة في الحجم عشان تتحمّص بالتساوي.",
              en: "We sort green beans by size so they roast evenly.",
            },
            enabled: true,
          },
          {
            id: "roasting",
            tabLabel: { ar: "التحميص", en: "Roasting" },
            title: { ar: "فاتح، وسط، أو غامق", en: "Light, medium or dark" },
            description: {
              ar: "تدور الحبوب داخل المحمصة ويتغيّر لونها تدريجيًا. نوقف التحميص عند الدرجة اللي بتحبها.",
              en: "The beans deepen in colour as they turn in the drum. We stop the roast at just the right shade for your cup.",
            },
            enabled: true,
          },
          {
            id: "grinding",
            tabLabel: { ar: "الطحن", en: "Grinding" },
            title: { ar: "من الحبّة للمطحنة", en: "From bean to mill" },
            description: {
              ar: "بعد ما تبرد الحبوب، نطحنها على درجة ناعمة تناسب القهوة التركية.",
              en: "Once the beans have cooled, we grind them to the fine powder that gives Turkish coffee its texture.",
            },
            enabled: true,
          },
          {
            id: "packing",
            tabLabel: { ar: "التعبئة", en: "Packing" },
            title: { ar: "الريحة جوّه الكيس", en: "Sealing in the aroma" },
            description: {
              ar: "بنعبّي البن المطحون ونقفل الكيس بإحكام عشان تحتفظ القهوة بريحتها لحد ما تفتحه.",
              en: "We seal the freshly ground coffee in a pouch to keep its aroma inside until you open it.",
            },
            enabled: true,
          },
          {
            id: "collection",
            tabLabel: { ar: "المجموعة", en: "Collection" },
            title: { ar: "دورك تختار", en: "Your turn to choose" },
            description: {
              ar: "اختار درجة التحميص والخلطة والوزن المناسب لفنجانك.",
              en: "Choose your roast, blend and pack size.",
            },
            enabled: true,
          },
        ],
      },
    },
    {
      id: "products",
      sectionKey: "products",
      type: "products",
      anchorId: "products",
      position: 4,
      enabled: true,
      startsAt: null,
      endsAt: null,
      props: {
        showHeading: true,
        title: { ar: "اختار بنّك على مزاجك", en: "Find your coffee" },
        showDescription: true,
        description: {
          ar: "اختار درجة التحميص والخلطة والوزن المناسب لفنجانك.",
          en: "Choose your roast, blend and pack size.",
        },
        showBranchDivider: true,
        showFilters: true,
        showRoastFilter: true,
        showBlendFilter: true,
        showSizeFilter: true,
        addToCartLabel: { ar: "أضف للسلة", en: "Add to cart" },
        addedLabel: { ar: "تمت الإضافة للسلة", en: "Added to cart" },
        outOfStockLabel: { ar: "غير متوفر حاليًا", en: "Out of stock" },
        lowStockLabel: { ar: "كمية محدودة", en: "Low stock" },
        priceOnRequestLabel: { ar: "السعر عند الطلب", en: "Price on request" },
      },
    },
    {
      id: "ritual",
      sectionKey: "brewing",
      type: "brewing",
      anchorId: "ritual",
      position: 5,
      enabled: true,
      startsAt: null,
      endsAt: null,
      props: {
        showTitle: true,
        title: { ar: "طريقة التحضير", en: "How to brew" },
        showDescription: true,
        description: {
          ar: "ثلاث خطوات متأنية تمنحك فنجاناً غنياً برغوة متماسكة وعبيراً يدوم.",
          en: "Three simple steps for a rich cup with a thick layer of foam and a lasting aroma.",
        },
        showImage: true,
        imageUrl: "",
        imageAlt: {
          ar: "صبّ القهوة من كنكة نحاسية في فنجان أبيض",
          en: "Coffee being poured from a copper pot into a white cup",
        },
        showBranchBadge: true,
        steps: [
          {
            id: "step-1",
            title: { ar: "ملعقة قهوة ممتلئة", en: "A heaped teaspoon" },
            description: {
              ar: "أضف ملعقة صغيرة ممتلئة من بن سُكون الناعم لكل فنجان في الكنكة النحاسية.",
              en: "Add one heaped teaspoon of finely ground Sokoon coffee to your copper pot for each cup.",
            },
            enabled: true,
          },
          {
            id: "step-2",
            title: { ar: "ماء بارد وسكر حسب الرغبة", en: "Cold water and sugar to taste" },
            description: {
              ar: "أضف الماء البارد النقي والسكر حسب المذاق، وحرّك المزيج برفق قبل رفعه على النار.",
              en: "Add cold water and as much sugar as you like. Stir gently before placing the pot on the stove.",
            },
            enabled: true,
          },
          {
            id: "step-3",
            title: { ar: "نار هادئة حتى ترتفع الرغوة", en: "Let the foam rise" },
            description: {
              ar: "اتركها تنضج ببطء على نار هادئة حتى تتكون رغوة ذهبية كثيفة ثم اسكبها برفق.",
              en: "Warm the coffee slowly over low heat. When a thick layer of golden foam rises, remove the pot from the heat and pour gently.",
            },
            enabled: true,
          },
        ],
      },
    },
    {
      id: "why-sokoon",
      sectionKey: "why_sokoon",
      type: "why_sokoon",
      anchorId: "why-sokoon",
      position: 6,
      enabled: true,
      startsAt: null,
      endsAt: null,
      props: {
        showTitle: true,
        title: { ar: "ليه تختار سُكون؟", en: "Why choose Sokoon?" },
        features: [
          {
            id: "roasts",
            title: { ar: "ثلاث درجات تحميص", en: "Three roast levels" },
            description: {
              ar: "من الفاتح للغامق، اختار الدرجة اللي بتحبها مع كل فنجان.",
              en: "Choose a light, medium or dark roast to suit your taste.",
            },
            iconPath: "M12 21c-6 0-9-5-7-10 1 2 2 3 3 3-1-5 3-7 4-12 7 6 12 19 0 19Z",
            enabled: true,
          },
          {
            id: "blends",
            title: { ar: "سادة أو محوّج", en: "Plain or spiced" },
            description: {
              ar: "استمتع بطعم البن لوحده، أو اختار المحوّج لو بتحب ريحة الحبهان.",
              en: "Enjoy coffee on its own or try our spiced blend for a touch of cardamom.",
            },
            iconPath: "M4 20 17 7M6 18C0 7 14 4 21 3c-1 10-4 20-15 15ZM10 14h5M13 11V8",
            enabled: true,
          },
          {
            id: "sizes",
            title: { ar: "من تلقيمة لربع كيلو", en: "From 10 g to 250 g" },
            description: {
              ar: "جرّب خلطة جديدة بتلقيمة 10 جم، أو خُد عبوة أكبر من خلطتك المفضلة.",
              en: "Try a new blend with a single serving or stock up on your favourite.",
            },
            iconPath: "M4 7h16l1 14H3ZM8 9V6a4 4 0 0 1 8 0v3",
            enabled: true,
          },
        ],
        showReviews: true,
        reviewsTitle: { ar: "آراء عملائنا", en: "Customer reviews" },
        reviews: [],
      },
    },
    {
      id: "faq",
      sectionKey: "faq",
      type: "faq",
      anchorId: "faq",
      position: 7,
      enabled: true,
      startsAt: null,
      endsAt: null,
      props: {
        showTitle: true,
        title: { ar: "الأسئلة الشائعة", en: "Frequently asked questions" },
        showImage: true,
        imageUrl: "",
        imageAlt: {
          ar: "موبايل عليه علامة استفهام بجانب فنجان قهوة وطرد جاهز للشحن",
          en: "A phone showing a question mark beside a cup of coffee and a parcel ready to ship",
        },
        items: [
          {
            id: "delivery-area",
            question: { ar: "التوصيل متاح في منطقتي؟", en: "Do you deliver to my area?" },
            answer: {
              ar: "اكتب منطقتك في خانة العنوان عند الطلب، واسألنا على واتساب عن إمكانية التوصيل والموعد المتوقع.",
              en: "Enter your area in the delivery address and ask us on WhatsApp about availability and estimated delivery time.",
            },
            enabled: true,
          },
          {
            id: "shipping-cost",
            question: { ar: "الشحن بكام؟", en: "How much is shipping?" },
            answer: {
              ar: "ابعت تفاصيل طلبك ومنطقة التوصيل على واتساب علشان تعرف تكلفة الشحن والإجمالي قبل التأكيد.",
              en: "Send your order and delivery area on WhatsApp to check shipping costs and the total before confirming.",
            },
            enabled: true,
          },
          {
            id: "freshness",
            question: { ar: "إزاي أحافظ على ريحة البن؟", en: "How do I keep my coffee fresh?" },
            answer: {
              ar: "اقفل العبوة كويس بعد كل استخدام، واحفظها في مكان جاف بعيد عن الحرارة والشمس والروائح القوية.",
              en: "Seal the pack after each use and store it in a dry place away from heat, sunlight and strong smells.",
            },
            enabled: true,
          },
        ],
      },
    },
  ];
}

export function createDefaultSiteDocument(): SiteDocument {
  const now = new Date().toISOString();
  return {
    version: 1,
    revision: 1,
    status: "published",
    label: "النسخة الأساسية المعتمدة",
    updatedAt: now,
    publishedAt: now,
    scheduledPublishAt: null,
    settings: {
      siteName: { ar: "سُكون", en: "Sokoon" },
      defaultLanguage: "ar",
      whatsappNumber: contactNumber,
      contactEmail: "",
      facebookUrl: facebook ?? "",
      instagramUrl: instagram ?? "",
      tiktokUrl: "",
      youtubeUrl: "",
      businessHours: { ar: "", en: "" },
      seoTitle: {
        ar: "سُكون — قهوة تركية فاخرة | بن أصيل",
        en: "Sokoon | Premium Turkish Coffee",
      },
      metaDescription: {
        ar: "اكتشف قهوة سُكون التركية الفاخرة من مصر. اختار درجة التحميص والخلطة والوزن واطلب عبر واتساب.",
        en: "Discover Sokoon Turkish coffee from Egypt. Choose your roast, blend and pack size and order on WhatsApp.",
      },
      ogImageUrl: "/sokoon/Sokoon-Primary.png",
      maintenanceMode: false,
      maintenanceMessage: {
        ar: "الموقع في صيانة سريعة، نرجع لك بعد شوية.",
        en: "We are doing a quick maintenance update. We'll be right back.",
      },
      currency: "EGP",
      timezone: "Africa/Cairo",
      loyaltyEnabled: false,
      loyaltySpendPerPointPiastres: 1000, // 1 point per 10 EGP
      loyaltyPointValuePiastres: 50, // 0.5 EGP per point
      loyaltyMinRedeemPoints: 20,
      loyaltyMaxRedeemPoints: 500,
      loyaltyExpiryDays: null,
      allowCouponStacking: false,
    },
    navbar: {
      showLogo: true,
      logoUrl: "/sokoon/Sokoon-Header.svg",
      logoAlt: { ar: "شعار سُكون", en: "Sokoon logo" },
      showTagline: true,
      tagline: { ar: "بن تركي فاخر", en: "Premium Turkish coffee" },
      showLanguageSwitcher: true,
      showCart: true,
      showContactButton: true,
      contactLabel: { ar: "تواصل معنا", en: "Contact" },
      links: [
        {
          id: "hero",
          sectionId: "hero",
          href: "#hero",
          label: { ar: "البداية", en: "Home" },
          iconPath: "M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z",
          enabled: true,
        },
        {
          id: "story",
          sectionId: "story",
          href: "#story",
          label: { ar: "رحلة البن", en: "Coffee journey" },
          iconPath: "M19 4C11-2 0 12 5 19s20-8 14-15ZM18 4C10 7 15 15 6 19",
          enabled: true,
        },
        {
          id: "products",
          sectionId: "products",
          href: "#products",
          label: { ar: "المجموعة", en: "Collection" },
          iconPath: "M4 7h16l1 14H3ZM8 9V6a4 4 0 0 1 8 0v3",
          enabled: true,
        },
        {
          id: "ritual",
          sectionId: "ritual",
          href: "#ritual",
          label: { ar: "طريقة التحضير", en: "How to brew" },
          iconPath: "M3 8h14v6a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6ZM17 9h2a3 3 0 0 1 0 6h-2M7 5V2m5 3V2",
          enabled: true,
        },
        {
          id: "faq",
          sectionId: "faq",
          href: "#faq",
          label: { ar: "الأسئلة الشائعة", en: "Frequently asked questions" },
          iconPath: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 3c-1 .4-1 1-1 2M12 17h.01",
          enabled: true,
        },
      ],
    },
    footer: {
      showLogo: true,
      logoUrl: "/sokoon/Sokoon-Header.svg",
      description: { ar: "", en: "" },
      showLinks: true,
      links: [
        { id: "hero", sectionId: "hero", href: "#hero", label: { ar: "البداية", en: "Home" }, enabled: true },
        { id: "story", sectionId: "story", href: "#story", label: { ar: "رحلة البن", en: "Coffee journey" }, enabled: true },
        { id: "products", sectionId: "products", href: "#products", label: { ar: "المنتجات", en: "Products" }, enabled: true },
        { id: "ritual", sectionId: "ritual", href: "#ritual", label: { ar: "طريقة التحضير", en: "How to brew" }, enabled: true },
        { id: "faq", sectionId: "faq", href: "#faq", label: { ar: "الأسئلة الشائعة", en: "Frequently asked questions" }, enabled: true },
      ],
      showSocials: true,
      copyrightText: { ar: "سُكون. جميع الحقوق محفوظة.", en: "Sokoon. All rights reserved." },
      originBadge: { ar: "صُنع في مصر", en: "Made in Egypt" },
    },
    systemMessages: {
      emptyCartTitle: { ar: "السلة فاضية", en: "Your cart is empty" },
      emptyCartDescription: {
        ar: "اختار بنّك ووزن العبوة، وهتلاقي اختياراتك هنا.",
        en: "Choose your coffee and pack size to start filling your cart.",
      },
      checkoutHintWithNumber: {
        ar: "هتفتح محادثة سُكون برسالة جاهزة. راجع الطلب واضغط إرسال.",
        en: "Your message will open in WhatsApp. Review the order and tap Send.",
      },
      checkoutHintNoNumber: {
        ar: "اختار محادثة سُكون في واتساب، وراجع تفاصيل الطلب واضغط إرسال.",
        en: "Select Sokoon in WhatsApp, review your order and tap Send.",
      },
      outOfStockMessage: { ar: "غير متوفر حاليًا", en: "Out of stock" },
      loadingErrorMessage: {
        ar: "تعذّر تحميل بيانات المنتجات الآن. جرّب إعادة المحاولة.",
        en: "Could not load products right now. Please try again.",
      },
      retryLabel: { ar: "إعادة المحاولة", en: "Retry" },
      orderCreatedSuccess: {
        ar: "تم تسجيل طلبك بنجاح! جاري فتح واتساب…",
        en: "Order created! Opening WhatsApp…",
      },
      orderCreateError: {
        ar: "تعذّر تسجيل الطلب. لم يتم فتح واتساب، حاول مرة أخرى.",
        en: "Could not create the order. WhatsApp was not opened. Please try again.",
      },
      couponAppliedSuccess: { ar: "تم تطبيق كود الخصم", en: "Coupon applied" },
      couponInvalidError: { ar: "كود الخصم غير صالح أو منتهي", en: "Invalid or expired coupon" },
      shippingUnavailableError: {
        ar: "التوصيل غير متاح حاليًا لهذه المحافظة",
        en: "Shipping is currently unavailable for this governorate",
      },
      contactDialogTitle: { ar: "تواصل معنا", en: "Contact" },
      contactDialogDescription: {
        ar: "محتاج مساعدة في اختيار البن أو عندك سؤال عن التوصيل؟",
        en: "Need help choosing coffee or have a question about delivery?",
      },
      contactWhatsappCta: { ar: "استفسر على واتساب", en: "Ask us on WhatsApp" },
    },
    quiz: {
      enabled: true,
      title: { ar: "اكتشف قهوتك", en: "Find your coffee" },
      description: {
        ar: "جاوب على ٣ أسئلة ونرشّح لك بنّ يناسب ذوقك.",
        en: "Answer 3 questions to find your blend.",
      },
      resultHeading: { ar: "قهوتك المناسبة", en: "Your coffee match" },
      ctaLabel: { ar: "أضف للسلة", en: "Add to cart" },
      retryLabel: { ar: "جرّب مرة تانية", en: "Start over" },
      outOfStockNote: {
        ar: "الاختيار ده غير متوفر حاليًا — رشّحنا لك بديل متوفر قريب من ذوقك:",
        en: "This exact pack is currently out of stock — here is the closest available alternative:",
      },
      alternativeHeading: { ar: "بديل متاح الآن", en: "Available alternative" },
      questions: [
        {
          id: "q-roast",
          key: "roast",
          title: { ar: "بتحب قهوتك إزاي؟", en: "How do you like your coffee?" },
          enabled: true,
          options: [
            { id: "o-light", label: { ar: "خفيفة وناعمة", en: "Light and smooth" }, value: "فاتح", valueLabel: { ar: "فاتح", en: "Light" }, enabled: true },
            { id: "o-medium", label: { ar: "متوازنة ومظبوطة", en: "Rich and balanced" }, value: "وسط", valueLabel: { ar: "وسط", en: "Medium" }, enabled: true },
            { id: "o-dark", label: { ar: "قوية وطعمها واضح", en: "Bold and intense" }, value: "غامق", valueLabel: { ar: "غامق", en: "Dark" }, enabled: true },
          ],
        },
        {
          id: "q-blend",
          key: "blend",
          title: { ar: "بتحب ريحة الحبهان؟", en: "Do you like cardamom?" },
          enabled: true,
          options: [
            { id: "o-plain", label: { ar: "بحب طعم البن لوحده", en: "Just the coffee" }, value: "سادة", valueLabel: { ar: "سادة", en: "Plain" }, enabled: true },
            { id: "o-spiced", label: { ar: "بحب الحبهان والتوابل", en: "Cardamom and spices" }, value: "محوج", valueLabel: { ar: "محوج", en: "Spiced" }, enabled: true },
          ],
        },
        {
          id: "q-size",
          key: "size",
          title: { ar: "بتشرب قهوة قد إيه؟", en: "How often do you drink coffee?" },
          enabled: true,
          options: [
            { id: "o-10", label: { ar: "عايز أجرب الأول", en: "Just a taste" }, value: "تلقيمة 10 جم", valueLabel: { ar: "تلقيمة 10 جم", en: "10 g single serving" }, enabled: true },
            { id: "o-50", label: { ar: "من وقت للتاني", en: "Occasionally" }, value: "50 جم", valueLabel: { ar: "50 جم", en: "50 g" }, enabled: true },
            { id: "o-100", label: { ar: "فنجان كل يوم", en: "One cup a day" }, value: "100 جم", valueLabel: { ar: "100 جم", en: "100 g" }, enabled: true },
            { id: "o-125", label: { ar: "فنجانين كل يوم", en: "Two cups a day" }, value: "125 جم", valueLabel: { ar: "125 جم", en: "125 g" }, enabled: true },
            { id: "o-250", label: { ar: "القهوة أساسية عندنا في البيت", en: "Coffee for the whole household" }, value: "250 جم", valueLabel: { ar: "250 جم", en: "250 g" }, enabled: true },
          ],
        },
      ],
    },
    sections: createDefaultSections(),
  };
}

export function createDefaultStorefrontPayload(): StorefrontPayload {
  const doc = createDefaultSiteDocument();
  return {
    source: "default",
    version: doc.version,
    publishedAt: doc.publishedAt,
    serverTime: new Date().toISOString(),
    settings: doc.settings,
    navbar: doc.navbar,
    footer: doc.footer,
    systemMessages: doc.systemMessages,
    quiz: doc.quiz,
    sections: doc.sections,
    activeBanners: [],
    products: createDefaultProducts(),
    shippingZones: createDefaultShippingZones(),
  };
}
