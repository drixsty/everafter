import type { ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { NextIntlClientProvider } from "next-intl";
import en from "@/messages/en.json";
import fr from "@/messages/fr.json";

export type TestLocale = "fr" | "en";

export function renderWithIntl(ui: ReactElement, locale: TestLocale = "fr"): string {
  const messages = locale === "fr" ? fr : en;
  return renderToStaticMarkup(
    <NextIntlClientProvider locale={locale} messages={messages} timeZone="Africa/Douala">
      {ui}
    </NextIntlClientProvider>,
  );
}
