import { useLanguage } from "../../LanguageProvider";

export default function ProductSkeleton() {
  const { t } = useLanguage();
  return (
    <div role="status" aria-busy="true">
      <span className="sr-only">{t("جاري تحميل المنتجات")}</span>
      <div aria-hidden="true" className="motion-safe:animate-pulse motion-safe:[animation-iteration-count:3]">
        <div className="mt-5 h-14 rounded-xl bg-[#EFDECC] sm:mt-6 sm:h-56 sm:rounded-3xl xl:h-32" />
        <div className="mt-5 flex h-11 items-center gap-3 sm:h-12">
          <div className="h-5 w-28 rounded-full bg-[#EAD4BF]" />
          <div className="h-px grow bg-[#EAD4BF]" />
          <div className="size-11 rounded-xl bg-[#EAD4BF]" />
          <div className="size-11 rounded-xl bg-[#EAD4BF]" />
        </div>
        <div className="grid grid-cols-1 gap-4 py-6 min-[600px]:grid-cols-2 min-[920px]:grid-cols-3 min-[920px]:gap-5 min-[1240px]:grid-cols-4 min-[1240px]:gap-6">
          {["block", "hidden min-[600px]:block", "hidden min-[920px]:block", "hidden min-[1240px]:block"].map(display => (
            <div key={display} className={`${display} rounded-3xl border border-[#E6D3C2] bg-[#FFFBF6] p-2`}>
              <div className="h-72 rounded-[18px] bg-[#EFDECC] max-sm:h-[clamp(10rem,calc(100svh-25rem),18rem)]" />
              <div data-loading-details>
                <div className="mx-auto mt-6 h-5 w-1/2 rounded-full bg-[#EAD4BF]" />
                <div className="mx-auto mt-4 h-4 w-2/3 rounded-full bg-[#EFDECC]" />
                <div className="mx-2 mt-5 mb-2 h-12 rounded-xl bg-[#D9B99B]" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
