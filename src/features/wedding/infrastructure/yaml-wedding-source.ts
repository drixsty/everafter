import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { cacheLife } from "next/cache";
import { localizeWeddingConfig, parseWeddingYaml, type WeddingLocale } from "../domain/wedding-schema";
import type { WeddingSource } from "../ports/wedding-source";

const WEDDING_FILE = path.join(process.cwd(), "content", "wedding.yaml");

/** Lu au build et mis en cache : modifier `content/wedding.yaml` puis relancer/déployer suffit. */
async function loadWedding(locale: WeddingLocale) {
  "use cache";
  cacheLife("max");
  const file = parseWeddingYaml(await readFile(WEDDING_FILE, "utf8"));
  return localizeWeddingConfig(file, locale);
}

export const yamlWeddingSource: WeddingSource = { load: loadWedding };
