import "@fontsource/antonio/400.css";
import "@fontsource/antonio/700.css";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/500.css";
import "../globals.css";

import type { Metadata } from "next";
import type { ReactNode } from "react";
import { NextIntlClientProvider } from "next-intl";
import { getTranslations } from "next-intl/server";
import { yamlWeddingSource } from "@/features/wedding/infrastructure/yaml-wedding-source";
import { WeddingProvider } from "@/features/wedding/ui/wedding-provider";
import { initLocale } from "@/i18n/init-page";
import { routing } from "@/i18n/routing";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata(): Promise<Metadata> {
  const locale = await initLocale();
  const [t, wedding] = await Promise.all([
    getTranslations({ locale, namespace: "meta" }),
    yamlWeddingSource.load(locale),
  ]);
  return {
    title: t("title", { first: wedding.couple.first, second: wedding.couple.second }),
    description: t("description"),
    robots: { index: false, follow: false },
  };
}

interface RootLayoutProps {
  readonly children: ReactNode;
}

export default async function RootLayout({ children }: RootLayoutProps) {
  const locale = await initLocale();
  const wedding = await yamlWeddingSource.load(locale);

  return (
    <html lang={locale}>
      <body className="flex min-h-dvh flex-col bg-cream text-ink">
        <NextIntlClientProvider>
          <WeddingProvider config={wedding}>{children}</WeddingProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
