import type { WhoPrompt } from "../domain/who-is-who";
import type { WhoIsWhoLocale } from "../domain/who-is-who-schema";

export interface WhoIsWhoSource {
  load(locale: WhoIsWhoLocale): Promise<{ readonly questions: readonly WhoPrompt[]; readonly shuffle: boolean }>;
}
