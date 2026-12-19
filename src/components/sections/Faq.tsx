import { useId, useState } from "react";
import { useLanguage } from "../../LanguageProvider";
import faqPhoto from "../../assets/photos/faq.webp";

const questions = [
  ["التوصيل متاح في منطقتي؟", "اكتب منطقتك في خانة العنوان عند الطلب، واسألنا على واتساب عن إمكانية التوصيل والموعد المتوقع."],
  ["الشحن بكام؟", "ابعت تفاصيل طلبك ومنطقة التوصيل على واتساب علشان تعرف تكلفة الشحن والإجمالي قبل التأكيد."],
  ["إزاي أحافظ على ريحة البن؟", "اقفل العبوة كويس بعد كل استخدام، واحفظها في مكان جاف بعيد عن الحرارة والشمس والروائح القوية."],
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

export default function Faq() {
  const { t } = useLanguage();
  const [openQuestion, setOpenQuestion] = useState<string | null>(null);
  return (
    <section id="faq" aria-labelledby="faq-title" className="bg-[#FFFAF3] px-5 pt-24 pb-16 text-[#43200E] sm:px-10 lg:pt-28 lg:pb-24">
      <div className="mx-auto grid max-w-6xl items-start gap-6 md:grid-cols-[1.1fr_1fr] md:grid-rows-[auto_1fr] md:gap-x-12 lg:gap-x-20">
        <h2 id="faq-title" className="text-center text-3xl font-bold leading-snug md:text-start md:text-4xl lg:text-5xl">{t("الأسئلة الشائعة")}</h2>
        <div className="mx-auto w-full max-w-xl rounded-[1.75rem] border border-[#AC5725]/40 p-1.5 md:col-start-2 md:row-span-2 md:row-start-1 md:p-2">
          <img src={faqPhoto} width="1080" height="720" loading="lazy" decoding="async"
            alt={t("موبايل عليه علامة استفهام بجانب فنجان قهوة وطرد جاهز للشحن")}
            className="aspect-[2/1] w-full rounded-[1.35rem] object-cover md:aspect-[3/2]" />
        </div>
        <div data-faq-list className="border-t border-[#DFC5AD]">
          {questions.map(([question, answer]) => (
            <Question key={question} question={t(question)} answer={t(answer)}
              open={openQuestion === question}
              onToggle={() => setOpenQuestion(current => current === question ? null : question)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
