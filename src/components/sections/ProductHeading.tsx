import { useLanguage } from "../../LanguageProvider";
import type { ProductsSectionProps } from "../../types/storefront";

export default function ProductHeading({ config }: { config?: ProductsSectionProps }) {
  const { t, isEnglish } = useLanguage();
  const showHeading = config ? config.showHeading : true;
  const showDescription = config ? config.showDescription : true;
  const showDivider = config ? config.showBranchDivider : true;
  const title = config ? (isEnglish ? config.title.en || config.title.ar : config.title.ar) : t("اختار بنّك على مزاجك");
  const desc = config
    ? (isEnglish ? config.description.en || config.description.ar : config.description.ar)
    : t("اختار درجة التحميص والخلطة والوزن المناسب لفنجانك.");

  if (!showHeading && !showDescription && !showDivider) return null;

  return (
    <header className="text-center">
      {showDivider && (
        <div aria-hidden="true" className="mb-3 flex items-center justify-center gap-4">
          <span className="h-px w-16 bg-[#AC5725]/35" />
          <img width="48" height="36" loading="lazy" src="/sokoon/Sokoon-Branch.svg" alt="" className="w-12" />
          <span className="h-px w-16 bg-[#AC5725]/35" />
        </div>
      )}
      {showHeading && (
        <h2 className="text-3xl font-bold leading-snug sm:text-5xl">
          {title}
        </h2>
      )}
      {showDescription && (
        <p className="mt-2 text-sm text-[#704E3A] sm:text-base">
          {desc}
        </p>
      )}
    </header>
  );
}
