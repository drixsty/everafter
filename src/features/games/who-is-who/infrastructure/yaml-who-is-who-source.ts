import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { cacheLife } from "next/cache";
import { localizeWhoIsWho, parseWhoIsWhoYaml, type WhoIsWhoLocale } from "../domain/who-is-who-schema";
import type { WhoIsWhoSource } from "../ports/who-is-who-source";

const WHO_IS_WHO_FILE = path.join(process.cwd(), "content", "who-is-who.yaml");

/** Lu au build et mis en cache : modifier le YAML puis redéployer suffit. */
async function loadWhoIsWho(locale: WhoIsWhoLocale) {
  "use cache";
  cacheLife("max");
  const file = parseWhoIsWhoYaml(await readFile(WHO_IS_WHO_FILE, "utf8"));
  return { questions: localizeWhoIsWho(file, locale), shuffle: file.shuffle };
}

export const yamlWhoIsWhoSource: WhoIsWhoSource = { load: loadWhoIsWho };
