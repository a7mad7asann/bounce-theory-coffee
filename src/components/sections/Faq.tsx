import { useId, useState } from "react";
import { useLanguage } from "../../LanguageProvider";
import faqPhoto from "../../assets/photos/faq.webp";
import type { FaqSectionProps } from "../../types/storefront";

const defaultQuestions = [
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
];

function Question({ question, answer, open, onToggle }: {
  question: string;
  answer: string;
  open: boolean;
  onToggle: () => void;
}) {
  const id = useId();
  return (
    <div className="border-b border-[#DFC5AD]">
      <h3 className="font-body">
        <button type="button" aria-expanded={open} aria-controls={id} onClick={onToggle}
          className="flex min-h-16 w-full items-center justify-between gap-4 rounded-xl py-4 text-start font-bold hover:text-[#91421B] aria-expanded:text-[#91421B] sm:text-lg">
          {question}
          <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full bg-[#F5E4D2] text-[#944015]">
            <svg viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round">
              <path d={open ? "M4 10h12" : "M4 10h12M10 4v12"} />
            </svg>
          </span>
        </button>
      </h3>
      <div id={id} aria-hidden={!open}
        className="grid grid-rows-[1fr] opacity-100 aria-hidden:grid-rows-[0fr] aria-hidden:opacity-0 motion-safe:transition-[grid-template-rows,opacity] motion-safe:duration-300 motion-safe:ease-in-out">
        <div className="min-h-0 overflow-hidden">
          <p className="pe-6 pb-5 leading-8 text-[#704E3A]">{answer}</p>
        </div>
      </div>
    </div>
  );
}

export default function Faq({ config }: { config?: FaqSectionProps }) {
  const { t, isEnglish } = useLanguage();
  const [openQuestion, setOpenQuestion] = useState<string | null>(null);
  const showTitle = config ? config.showTitle : true;
  const showImage = config ? config.showImage : true;
  const title = config ? (isEnglish ? config.title.en || config.title.ar : config.title.ar) : t("الأسئلة الشائعة");
  const imageSrc = config?.imageUrl || faqPhoto;
  const imageAlt = config
    ? (isEnglish ? config.imageAlt.en || config.imageAlt.ar : config.imageAlt.ar)
    : t("موبايل عليه علامة استفهام بجانب فنجان قهوة وطرد جاهز للشحن");
  const items = (config?.items ?? defaultQuestions).filter((item) => item.enabled);

  return (
    <section id="faq" aria-labelledby="faq-title" className="bg-[#FFFAF3] px-5 pt-24 pb-16 text-[#43200E] sm:px-10 lg:pt-28 lg:pb-24">
      <div className={`mx-auto grid max-w-6xl items-start gap-6 ${showImage ? "md:grid-cols-[1.1fr_1fr]" : "md:grid-cols-1"} md:grid-rows-[auto_1fr] md:gap-x-12 lg:gap-x-20`}>
        {showTitle && (
          <h2 id="faq-title" className="text-center text-3xl font-bold leading-snug md:text-start md:text-4xl lg:text-5xl">{title}</h2>
        )}
        {showImage && (
          <div className="mx-auto w-full max-w-xl rounded-[1.75rem] border border-[#AC5725]/40 p-1.5 md:col-start-2 md:row-span-2 md:row-start-1 md:p-2">
            <img src={imageSrc} width="1080" height="720" loading="lazy" decoding="async"
              alt={imageAlt}
              className="aspect-[2/1] w-full rounded-[1.35rem] object-cover md:aspect-[3/2]" />
          </div>
        )}
        <div data-faq-list className="border-t border-[#DFC5AD]">
          {items.map((item) => (
            <Question
              key={item.id}
              question={isEnglish ? item.question.en || item.question.ar : item.question.ar}
              answer={isEnglish ? item.answer.en || item.answer.ar : item.answer.ar}
              open={openQuestion === item.id}
              onToggle={() => setOpenQuestion(current => current === item.id ? null : item.id)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
