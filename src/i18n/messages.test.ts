import { describe, expect, it } from "vitest";
import en from "@/messages/en.json";
import fr from "@/messages/fr.json";

function flatten(obj: Record<string, unknown>, prefix = ""): Map<string, string> {
  const map = new Map<string, string>();
  for (const [key, value] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === "object" && !Array.isArray(value)) {
      for (const [childKey, childVal] of flatten(value as Record<string, unknown>, path)) {
        map.set(childKey, childVal);
      }
    } else {
      map.set(path, String(value));
    }
  }
  return map;
}

const placeholdersOf = (text: string): string =>
  [...text.matchAll(/\{([a-zA-Z0-9_]+)[,}]/g)].map((m) => m[1]).sort().join(",");

describe("i18n messages (fr / en)", () => {
  const frMap = flatten(fr);
  const enMap = flatten(en);

  it("possède exactement les mêmes clés en français et en anglais", () => {
    const missingInEn = [...frMap.keys()].filter((key) => !enMap.has(key));
    const missingInFr = [...enMap.keys()].filter((key) => !frMap.has(key));
    expect(missingInEn).toEqual([]);
    expect(missingInFr).toEqual([]);
  });

  it("n'a aucune chaîne vide et conserve exactement les mêmes placeholders", () => {
    for (const [key, frValue] of frMap) {
      const enValue = enMap.get(key) ?? "";
      expect(frValue.trim().length, `FR vide : ${key}`).toBeGreaterThan(0);
      expect(enValue.trim().length, `EN vide : ${key}`).toBeGreaterThan(0);
      expect(placeholdersOf(enValue), `Placeholders divergents : ${key}`).toBe(placeholdersOf(frValue));
    }
  });
});
