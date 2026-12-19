import { useContext, useEffect, useRef, useState } from "react";
import { useLanguage } from "../../LanguageProvider";
import { PRODUCTS, formatPrice } from "../../data/products";
import { CartContext } from "./OrderProvider";
import PackImage from "./PackImage";

const questions = [
  { title: "بتحب قهوتك إزاي؟", options: [
    ["خفيفة وناعمة", "فاتح"],
    ["متوازنة ومظبوطة", "وسط"],
    ["قوية وطعمها واضح", "غامق"],
  ] },
  { title: "بتحب ريحة الحبهان؟", options: [
    ["بحب طعم البن لوحده", "سادة"],
    ["بحب الحبهان والتوابل", "محوج"],
  ] },
  { title: "بتشرب قهوة قد إيه؟", options: [
    ["عايز أجرب الأول", "تلقيمة 10 جم"],
    ["من وقت للتاني", "50 جم"],
    ["فنجان كل يوم", "100 جم"],
    ["فنجانين كل يوم", "125 جم"],
    ["القهوة أساسية عندنا في البيت", "250 جم"],
  ] },
] as const;

function Cup({ index }: { index: number }) {
  return (
    <svg viewBox="0 0 64 64" className="size-14 shrink-0" aria-hidden="true">
      <circle cx="32" cy="33" r="29" fill="#F4E5D0" stroke="#D8BA94" />
      <circle cx="32" cy="33" r="25" fill="none" stroke="#D8BA94" />
      <path d="M49 26q19 5 0 12" stroke="#CBA678" strokeWidth="5" fill="none"/>
      <circle cx="31" cy="33" r="21" fill="#FFFDF8" stroke="#CCAA84"/>
      <circle cx="31" cy="33" r="17" fill={["#AC6434","#773D20","#3D1B10"][index]} stroke="#D69960" strokeWidth="2"/>
      <path d="M19 32q1-9 10-11" fill="none" stroke="#FFE1AB" strokeWidth="2" strokeLinecap="round" opacity=".65"/>
      <circle cx="37" cy="44" r="1.7" fill="#EBC28A"/><circle cx="41" cy="41" r="1" fill="#EBC28A"/>
    </svg>
  );
}

export default function CoffeeFinder({ close }: { close: () => void }) {
  const { t, isEnglish, coffeeName } = useLanguage();
  const { addProduct, openCart } = useContext(CartContext);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const heading = useRef<HTMLHeadingElement>(null);
  const question = questions[step];
  const [roast, blend, size] = answers;
  const product = PRODUCTS.find(p => p.roast === roast && p.blend === blend && p.size === size);
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    heading.current?.closest("dialog")?.scrollTo(0, 0);
  }, [step]);

  return (
    <>
      <div className="mb-5 flex items-center gap-3 text-sm font-bold text-[#90451F]">
        {questions.map(({ title }, index) => (
          <span key={title} className={`h-1 flex-1 rounded-full ${index <= step ? "bg-[#AC5725]" : "bg-[#EFDECC]"}`} />
        ))}
        <span dir="ltr">{Math.min(step + 1, 3)} / 3</span>
      </div>
      <div key={step} className="finder-step">
        <h2 tabIndex={-1} ref={heading} className="mb-5 text-center text-3xl font-bold leading-relaxed outline-none">
          {t(question?.title ?? "قهوتك المناسبة")}
        </h2>
        {question ? (
          <div className="grid gap-3">
            {question.options.map(([label, value], index) => (
              <button type="button" key={value} aria-pressed={answers[step] === value}
                onClick={() => {
                  setAnswers([...answers.slice(0, step), value, ...answers.slice(step + 1)]);
                  setStep(step + 1);
                }}
                className="flex min-h-16 items-center gap-3 rounded-xl border border-[#DFCBB7] bg-[#FFFCF7] px-3 py-2 text-start text-sm font-bold hover:border-[#AC5725] aria-pressed:border-[#AC5725] aria-pressed:bg-[#F7E7D4] sm:text-base">
                {step === 0 && <Cup index={index} />}
                <span className="grow">{t(label)}</span>
                <span className="max-w-[40%] text-end text-xs text-[#91421B] sm:text-sm">{t(value)}</span>
              </button>
            ))}
          </div>
        ) : product && (
          <div className="text-center">
            <div className="grid place-items-center rounded-2xl bg-[radial-gradient(ellipse,#fffaf1,#efdbc4)] p-4">
              {product.hasPrintedPack
                ? <img src={product.image} alt={coffeeName(roast, blend)} className="h-[clamp(8rem,25svh,14rem)] object-contain drop-shadow-lg" />
                : <PackImage src={product.image} alt={coffeeName(roast, blend)} variant={coffeeName(roast, blend)} className="h-40" />}
            </div>
            <h3 className="mt-4 text-2xl font-bold">{coffeeName(roast, blend)} · {t(size)}</h3>
            <p className="mt-2 text-sm text-[#704E3A]">
              {t(questions[0].options.find(option => option[1] === roast)![0])}{isEnglish ? ", " : "، "}{t(blend === "محوج" ? "مع لمسة حبهان" : "بطعم البن الصافي")}
            </p>
            <p className="my-3 text-sm font-semibold text-[#91421B]">{t(product.servings)} · {product.pricePiastres === null ? t("السعر عند الطلب") : formatPrice(product.pricePiastres, isEnglish)}</p>
            <button type="button" className="min-h-14 w-full rounded-xl bg-[#43200E] font-bold text-white hover:bg-[#673219]"
              onClick={() => { addProduct(product); close(); openCart(); }}>
              {t("أضف للسلة")}
            </button>
          </div>
        )}
      </div>
      {step > 0 && <div className="mt-4 flex justify-between text-sm font-bold text-[#89411C]">
        <button type="button" className="min-h-11 rounded-xl px-3" onClick={() => setStep(step - 1)}>{t("السابق")}</button>
        {!question && <button type="button" className="min-h-11 rounded-xl px-3" onClick={() => { setAnswers([]); setStep(0); }}>{t("جرّب مرة تانية")}</button>}
      </div>}
    </>
  );
}
