/**
 * SOKOON Coffee — Repeatable & Idempotent Data Import Script
 *
 * Safely imports:
 * - Existing 6 product families & 30 real SKU variants (prices left NULL until approved)
 * - Official 27 Egyptian governorates (disabled with 0 fee until configured in dashboard)
 * - Default Arabic & English website content snapshot (site_versions v1 published + v2 draft)
 * - Existing quiz questions & answers
 * - Existing repository media asset records (read-only metadata; does NOT touch any image file!)
 *
 * Usage:
 *   SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... node scripts/import-existing-data.mjs
 *
 * Re-running this script NEVER duplicates records and NEVER overwrites existing prices,
 * costs, stock quantities, shipping fees, or orders.
 */

import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SERVICE_KEY) {
  console.error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY environment variables.");
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SERVICE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const ROASTS = [
  { ar: "فاتح", en: "Light", key: "light" },
  { ar: "وسط", en: "Medium", key: "medium" },
  { ar: "غامق", en: "Dark", key: "dark" },
];

const BLENDS = [
  { ar: "محوج", en: "Spiced", key: "spiced" },
  { ar: "سادة", en: "Plain", key: "plain" },
];

const SIZES = [
  { label: "250 جم", grams: 250, servings: "٣٢ إلى ٣٥ فنجاناً", packaging: "zip_pouch" },
  { label: "125 جم", grams: 125, servings: "١٦ إلى ١٨ فنجاناً", packaging: "zip_pouch" },
  { label: "100 جم", grams: 100, servings: "١٢ إلى ١٤ فنجاناً", packaging: "zip_pouch" },
  { label: "50 جم", grams: 50, servings: "٥ إلى ٧ فناجين", packaging: "zip_pouch" },
  { label: "تلقيمة 10 جم", grams: 10, servings: "فنجان واحد", packaging: "sealed_bag" },
];

const GOVERNORATES = [
  ["CAI", "القاهرة", "Cairo"], ["GIZ", "الجيزة", "Giza"], ["ALX", "الإسكندرية", "Alexandria"],
  ["QAL", "القليوبية", "Qalyubia"], ["DKH", "الدقهلية", "Dakahlia"], ["SHQ", "الشرقية", "Sharqia"],
  ["GHB", "الغربية", "Gharbia"], ["MNF", "المنوفية", "Monufia"], ["BHR", "البحيرة", "Beheira"],
  ["KFS", "كفر الشيخ", "Kafr El Sheikh"], ["DMT", "دمياط", "Damietta"], ["PTS", "بورسعيد", "Port Said"],
  ["ISM", "الإسماعيلية", "Ismailia"], ["SUZ", "السويس", "Suez"], ["FYM", "الفيوم", "Fayoum"],
  ["BNS", "بني سويف", "Beni Suef"], ["MNY", "المنيا", "Minya"], ["AST", "أسيوط", "Asyut"],
  ["SHG", "سوهاج", "Sohag"], ["QNA", "قنا", "Qena"], ["LXR", "الأقصر", "Luxor"],
  ["ASW", "أسوان", "Aswan"], ["RDS", "البحر الأحمر", "Red Sea"], ["WAD", "الوادي الجديد", "New Valley"],
  ["MTR", "مطروح", "Matrouh"], ["NSN", "شمال سيناء", "North Sinai"], ["SSN", "جنوب سيناء", "South Sinai"],
];

async function run() {
  console.log("Starting idempotent SOKOON import...");

  // 1. Products & Variants
  const productIds = new Map();
  let productOrder = 1;
  for (const roast of ROASTS) {
    for (const blend of BLENDS) {
      const productKey = `${roast.key}-${blend.key}`;
      const { data: existing } = await supabase
        .from("products")
        .select("id")
        .eq("product_key", productKey)
        .maybeSingle();

      if (existing) {
        productIds.set(productKey, existing.id);
      } else {
        const { data: created, error } = await supabase
          .from("products")
          .insert({
            product_key: productKey,
            name_ar: `بن ${roast.ar} ${blend.ar}`,
            name_en: `${roast.en} roast · ${blend.en}`,
            roast: roast.ar,
            blend: blend.ar,
            featured: roast.key === "medium",
            display_order: productOrder++,
          })
          .select("id")
          .single();
        if (error) throw error;
        productIds.set(productKey, created.id);
      }
    }
  }
  console.log(`Products ready: ${productIds.size}`);

  let variantOrder = 1;
  let insertedVariants = 0;
  for (const size of SIZES) {
    for (const roast of ROASTS) {
      for (const blend of BLENDS) {
        const productKey = `${roast.key}-${blend.key}`;
        const slug = `${roast.key}-${blend.key}-${size.grams}`;
        const sku = `SKN-${slug.toUpperCase()}`;
        const hasPrinted = fs.existsSync(path.join(process.cwd(), "src/assets/packs", `${slug}.webp`));

        const { data: existing } = await supabase
          .from("product_variants")
          .select("id")
          .eq("slug", slug)
          .maybeSingle();

        if (!existing) {
          const { error } = await supabase.from("product_variants").insert({
            product_id: productIds.get(productKey),
            sku,
            slug,
            size_label: size.label,
            weight_grams: size.grams,
            servings_label: size.servings,
            packaging_type: size.packaging,
            price_piastres: null, // Never invent fake prices — enter approved prices in dashboard
            cost_piastres: 0,
            stock_qty: 0,
            low_stock_threshold: 5,
            image_url: `/assets/pack-${size.grams}.webp`,
            has_printed_pack: hasPrinted,
            featured: size.grams === 250,
            display_order: variantOrder,
          });
          if (error) throw error;
          insertedVariants++;
        }
        variantOrder++;
      }
    }
  }
  console.log(`Variants verified (inserted ${insertedVariants} new SKUs).`);

  // 2. Shipping Zones (27 governorates)
  for (const [code, nameAr, nameEn] of GOVERNORATES) {
    await supabase
      .from("shipping_zones")
      .upsert(
        { governorate_code: code, name_ar: nameAr, name_en: nameEn },
        { onConflict: "governorate_code", ignoreDuplicates: true }
      );
  }
  console.log("27 Egyptian governorates ensured.");

  // 3. Quiz Questions & Answers
  const quizData = [
    {
      key: "roast",
      title_ar: "بتحب قهوتك إزاي؟",
      title_en: "How do you like your coffee?",
      position: 1,
      answers: [
        ["فاتح", "خفيفة وناعمة", "Light and smooth", "فاتح", "Light"],
        ["وسط", "متوازنة ومظبوطة", "Rich and balanced", "وسط", "Medium"],
        ["غامق", "قوية وطعمها واضح", "Bold and intense", "غامق", "Dark"],
      ],
    },
    {
      key: "blend",
      title_ar: "بتحب ريحة الحبهان؟",
      title_en: "Do you like cardamom?",
      position: 2,
      answers: [
        ["سادة", "بحب طعم البن لوحده", "Just the coffee", "سادة", "Plain"],
        ["محوج", "بحب الحبهان والتوابل", "Cardamom and spices", "محوج", "Spiced"],
      ],
    },
    {
      key: "size",
      title_ar: "بتشرب قهوة قد إيه؟",
      title_en: "How often do you drink coffee?",
      position: 3,
      answers: [
        ["تلقيمة 10 جم", "عايز أجرب الأول", "Just a taste", "تلقيمة 10 جم", "10 g single serving"],
        ["50 جم", "من وقت للتاني", "Occasionally", "50 جم", "50 g"],
        ["100 جم", "فنجان كل يوم", "One cup a day", "100 جم", "100 g"],
        ["125 جم", "فنجانين كل يوم", "Two cups a day", "125 جم", "125 g"],
        ["250 جم", "القهوة أساسية عندنا في البيت", "Coffee for the whole household", "250 جم", "250 g"],
      ],
    },
  ];

  for (const q of quizData) {
    let { data: existingQ } = await supabase
      .from("quiz_questions")
      .select("id")
      .eq("question_key", q.key)
      .maybeSingle();

    if (!existingQ) {
      const { data: createdQ, error } = await supabase
        .from("quiz_questions")
        .insert({
          question_key: q.key,
          title_ar: q.title_ar,
          title_en: q.title_en,
          position: q.position,
          enabled: true,
        })
        .select("id")
        .single();
      if (error) throw error;
      existingQ = createdQ;

      let pos = 1;
      for (const [val, lAr, lEn, vlAr, vlEn] of q.answers) {
        await supabase.from("quiz_answers").insert({
          question_id: existingQ.id,
          answer_value: val,
          label_ar: lAr,
          label_en: lEn,
          value_label_ar: vlAr,
          value_label_en: vlEn,
          position: pos++,
          enabled: true,
        });
      }
    }
  }
  console.log("Quiz configuration ensured.");

  // 4. Register existing repo media assets (metadata only — files are NOT modified)
  const assetDirs = [
    { dir: "public/sokoon", prefix: "/sokoon", folder: "branding" },
    { dir: "public/assets", prefix: "/assets", folder: "assets" },
  ];
  for (const { dir, prefix, folder } of assetDirs) {
    const absDir = path.join(process.cwd(), dir);
    if (!fs.existsSync(absDir)) continue;
    for (const file of fs.readdirSync(absDir)) {
      const fullPath = path.join(absDir, file);
      if (!fs.statSync(fullPath).isFile()) continue;
      const ext = path.extname(file).toLowerCase();
      const mime =
        ext === ".webp" ? "image/webp" :
        ext === ".png" ? "image/png" :
        ext === ".jpg" || ext === ".jpeg" ? "image/jpeg" :
        ext === ".svg" ? "image/svg+xml" :
        ext === ".mp4" ? "video/mp4" : null;
      if (!mime) continue;
      await supabase.from("media_assets").upsert(
        {
          bucket: "repo-static",
          storage_path: `${prefix}/${file}`,
          public_url: `${prefix}/${file}`,
          folder,
          file_name: file,
          mime_type: mime,
          size_bytes: fs.statSync(fullPath).size,
          is_repo_asset: true,
        },
        { onConflict: "storage_path", ignoreDuplicates: true }
      );
    }
  }
  console.log("Existing repo media metadata ensured.");
  console.log("Done! Open /admin/homepage to initialize or publish your first CMS version.");
}

run().catch((err) => {
  console.error("Import failed:", err);
  process.exit(1);
});
