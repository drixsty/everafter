/** URL publique du site, utilisée dans les QR codes et les messages WhatsApp. */
export const siteUrl = (): string =>
  (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
