import { useState } from "react";
import { useLanguage } from "../../LanguageProvider";
import type { ProductItem } from "../../data/products";

export default function ShareProduct({ product }: { product: ProductItem }) {
  const { t, coffeeName } = useLanguage();
  const [status, setStatus] = useState<"idle" | "copied" | "manual">("idle");
  const url = new URL(location.pathname, location.origin);
  url.searchParams.set("product", product.slug);
  url.hash = "products";

  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: "Sokoon · " + coffeeName(product.roast, product.blend) + " · " + t(product.size),
          url: url.href,
        });
        return;
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url.href);
      setStatus("copied");
    } catch {
      setStatus("manual");
    }
  };
  return (
    <div className="text-center">
      <button type="button" onClick={share} className="inline-flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm font-bold text-[#8F401A]">
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.7">
          <circle cx="5" cy="12" r="3" /><circle cx="18" cy="5" r="3" /><circle cx="18" cy="19" r="3" /><path d="m8 11 7-5M8 13l7 5" />
        </svg>
        <span role="status">{t(status === "copied" ? "تم نسخ الرابط" : "مشاركة المنتج")}</span>
      </button>
      {status === "manual" && <input aria-label={t("رابط المنتج")} readOnly dir="ltr" onFocus={e => e.target.select()} value={url.href} className="w-full rounded-xl border p-3" />}
    </div>
  );
}
