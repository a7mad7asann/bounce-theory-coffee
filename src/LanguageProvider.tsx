import { createContext, useContext, useLayoutEffect, useState, type ReactNode } from "react";
import { english } from "./data/english";

type Language = "ar" | "en";
const storageKey = "sokoon-language";
const LanguageContext = createContext<{
  language: Language;
  setLanguage: (language: Language) => void;
} | null>(null);

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("LanguageProvider is missing");
  const isEnglish = context.language === "en";
  const t = (text: string) => isEnglish ? english[text] ?? text : text;
  const coffeeName = (roast: string, blend: string) =>
    isEnglish ? `${t(roast)} roast · ${t(blend)}` : `بن ${roast} ${blend}`;
  return { ...context, t, isEnglish, coffeeName, dir: isEnglish ? "ltr" : "rtl" };
}

export default function LanguageProvider({ children, initialLanguage }: { children: ReactNode; initialLanguage: Language }) {
  const [language, updateLanguage] = useState<Language>(initialLanguage);
  function setLanguage(next: Language) {
    updateLanguage(next);
    try {
      localStorage.setItem(storageKey, next);
    } catch { /* Keep the selection in memory. */ }
  }

  useLayoutEffect(() => {
    const en = language === "en";
    document.documentElement.lang = language;
    document.documentElement.dir = en ? "ltr" : "rtl";
    document.title = en ? "Sokoon | Premium Turkish Coffee" : "سُكون — قهوة تركية فاخرة | بن أصيل";
    const description = en
      ? "Discover Sokoon Turkish coffee from Egypt. Choose your roast, blend and pack size and order on WhatsApp."
      : "اكتشف قهوة سُكون التركية الفاخرة من مصر. اختار درجة التحميص والخلطة والوزن واطلب عبر واتساب.";
    document.querySelector('meta[name="description"]')?.setAttribute("content", description);
    document.querySelector('meta[property="og:description"]')?.setAttribute("content", description);
    document.querySelector('meta[property="og:title"]')?.setAttribute("content", document.title);
    document.querySelector('meta[property="og:locale"]')?.setAttribute("content", en ? "en_US" : "ar_EG");
  }, [language]);

  return <LanguageContext.Provider value={{ language, setLanguage }}>{children}</LanguageContext.Provider>;
}
