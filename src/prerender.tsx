import { renderToString } from "react-dom/server";
import LanguageProvider from "./LanguageProvider";
import { StorefrontProvider } from "./contexts/StorefrontProvider";
import App from "./App";

export function render(language: "ar" | "en") {
  return renderToString(
    <LanguageProvider initialLanguage={language}>
      <StorefrontProvider language={language}>
        <App />
      </StorefrontProvider>
    </LanguageProvider>
  );
}
