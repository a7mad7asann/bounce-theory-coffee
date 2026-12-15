import { motion, useReducedMotion } from "framer-motion";
import RevealText from "../ui/RevealText";

const RITUAL_STEPS = [
  {
    num: "01",
    title: "ملعقة قهوة ممتلئة",
    desc: "أضف ملعقة صغيرة ممتلئة من بن رُونَق الناعم لكل فنجان في الكنكة النحاسية.",
    svg: (reduced: boolean) => (
      <svg viewBox="0 0 64 64" className="h-14 w-14 text-[#B87333]" fill="none" aria-hidden="true">
        <motion.path
          d="M14 42c6 6 16 6 22 0l14-14c4-4 4-10 0-14s-10-4-14 0L22 28c-6 6-6 14-8 14Z"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={reduced ? undefined : { pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
        />
        <motion.path
          d="M10 52h44"
          stroke="#704E3A"
          strokeWidth="2"
          strokeLinecap="round"
          initial={reduced ? undefined : { pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.8, delay: 0.25 }}
        />
      </svg>
    ),
  },
  {
    num: "02",
    title: "ماء بارد وسكر حسب الرغبة",
    desc: "أضف الماء البارد النقي والسكر حسب المذاق، وحرّك المزيج برفق قبل رفعه على النار.",
    svg: (reduced: boolean) => (
      <svg viewBox="0 0 64 64" className="h-14 w-14 text-[#B87333]" fill="none" aria-hidden="true">
        <motion.path
          d="M32 10C32 10 16 28 16 40a16 16 0 0 0 32 0C48 28 32 10 32 10Z"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={reduced ? undefined : { pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 1.1, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
        />
        <motion.path
          d="M24 41a8 8 0 0 0 8 7"
          stroke="#D9A88A"
          strokeWidth="2.2"
          strokeLinecap="round"
          initial={reduced ? undefined : { pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.7, delay: 0.4 }}
        />
      </svg>
    ),
  },
  {
    num: "03",
    title: "نار هادئة حتى ترتفع الرغوة",
    desc: "اتركها تنضج ببطء على نار هادئة حتى تتكون رغوة ذهبية كثيفة ثم اسكبها برفق.",
    svg: (reduced: boolean) => (
      <svg viewBox="0 0 64 64" className="h-14 w-14 text-[#B87333]" fill="none" aria-hidden="true">
        <motion.path
          d="M20 50h24M24 44c-6-6-4-16 4-22 2 6 8 7 8 13 2-3 4-7 2-11 6 5 8 15 2 20"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={reduced ? undefined : { pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 1.2, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
    ),
  },
];

export default function BrewingRitual() {
  const reducedMotion = Boolean(useReducedMotion());

  return (
    <section
      id="ritual"
      className="section-pad relative z-20 overflow-hidden bg-[#FFF9F1] px-4 text-[#2B140B] sm:px-8"
    >
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col items-center text-center">
          <RevealText>
            <span className="text-xs font-bold text-[#B87333]">الطقس المثالي</span>
          </RevealText>
          <RevealText mask delay={0.08}>
            <h2 className="font-display mt-2 text-4xl font-bold text-[#2B140B] sm:text-5xl">
              طريقة التحضير
            </h2>
          </RevealText>
          <RevealText delay={0.16}>
            <p className="mt-3 max-w-xl text-base text-[#704E3A]">
              ثلاث خطوات متأنية تمنحك فنجاناً غنياً برغوة متماسكة وعبيراً يدوم.
            </p>
          </RevealText>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-3">
          {RITUAL_STEPS.map((step, idx) => (
            <motion.article
              key={step.num}
              initial={reducedMotion ? undefined : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.02 }}
              transition={{ duration: 0.7, delay: idx * 0.1, ease: [0.215, 0.61, 0.355, 1] }}
              className="flex flex-col items-start rounded-sm border border-[#DFCBB7] bg-[#F3EBDD]/65 p-7 transition-colors hover:border-[#B87333]"
            >
              <div className="mb-5 flex w-full items-center justify-between">
                {step.svg(reducedMotion)}
                <span className="font-num text-2xl font-bold text-[#B87333]/65">{step.num}</span>
              </div>
              <h3 className="font-display text-2xl font-bold text-[#2B140B]">{step.title}</h3>
              <p className="mt-2.5 text-base leading-relaxed text-[#704E3A]">{step.desc}</p>
            </motion.article>
          ))}
        </div>
      </div>

      {/* Copper pattern divider */}
      <div
        className="copper-pattern-overlay pointer-events-none absolute inset-x-0 bottom-0 h-3 opacity-35"
        aria-hidden="true"
      />
    </section>
  );
}
