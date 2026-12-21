import type { LocalizedWeddingConfig, WeddingLocale } from "../domain/wedding-schema";

export interface WeddingSource {
  load(locale: WeddingLocale): Promise<LocalizedWeddingConfig>;
}
