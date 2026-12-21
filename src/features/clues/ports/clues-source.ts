import type { CluesLocale, LocalizedCluesConfig } from "../domain/clues-schema";

export interface CluesSource {
  load(locale: CluesLocale): Promise<LocalizedCluesConfig>;
}
