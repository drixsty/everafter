import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { cacheLife } from "next/cache";
import { localizeClues, parseCluesYaml, type CluesLocale } from "../domain/clues-schema";
import type { CluesSource } from "../ports/clues-source";

const CLUES_FILE = path.join(process.cwd(), "content", "clues.yaml");

/** Lu au build et mis en cache : modifier le YAML puis redéployer suffit. */
async function loadClues(locale: CluesLocale) {
  "use cache";
  cacheLife("max");
  const file = parseCluesYaml(await readFile(CLUES_FILE, "utf8"));
  return localizeClues(file, locale);
}

export const yamlCluesSource: CluesSource = { load: loadClues };
