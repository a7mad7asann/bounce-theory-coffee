import { useLanguage } from "../../LanguageProvider";

export default function ProductHeading() {
  const { t } = useLanguage();
  return (
    <header className="text-center">
      <div aria-hidden="true" className="mb-3 flex items-center justify-center gap-4">
        <span className="h-px w-16 bg-[#AC5725]/35" />
        <img width="48" height="36" loading="lazy" src="/sokoon/Sokoon-Branch.svg" alt="" className="w-12" />
        <span className="h-px w-16 bg-[#AC5725]/35" />
      </div>
      <h2 className="text-3xl font-bold leading-snug sm:text-5xl">
        {t("اختار بنّك على مزاجك")}
      </h2>
      <p className="mt-2 text-sm text-[#704E3A] sm:text-base">
        {t("اختار درجة التحميص والخلطة والوزن المناسب لفنجانك.")}
      </p>
    </header>
  );
}
