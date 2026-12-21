import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { localizeWeddingConfig, parseWeddingYaml } from "./wedding-schema";

const rawYaml = readFileSync("content/wedding.yaml", "utf8");
const file = parseWeddingYaml(rawYaml);

describe("content/wedding.yaml", () => {
  it("est valide et complet dans les deux langues", () => {
    const fr = localizeWeddingConfig(file, "fr");
    const en = localizeWeddingConfig(file, "en");

    expect(fr.couple).toEqual({ first: "Peter", second: "Cindy", initials: "P·C" });
    expect(fr.city).toBe("Douala");
    expect(fr.timezone).toBe("Africa/Douala");
    expect(fr.monthBadge).toBe("04.2027");
    expect(fr.rsvpDeadline).toBe("2027-03-15");
    expect(fr.saveTheDateVideo).toBe("/media/save-the-date.mp4");
    expect(fr.studio).toEqual({ name: "Lonside Studio", url: "https://www.lonside.com" });
    expect(fr.days).toHaveLength(3);
    expect(en.days).toHaveLength(3);
    expect(fr.days.map((d) => d.id)).toEqual([1, 2, 3]);
    expect(fr.days.map((d) => d.code)).toEqual(["dot", "mairie", "eglise-soiree"]);
    expect(fr.days[2].hasSeating).toBe(true);
    expect(fr.days[0].label).not.toBe(en.days[0].label);
    expect(fr.days[0].dress).not.toBe(en.days[0].dress);
    expect(fr.days[0].venue.length).toBeGreaterThan(0);
    expect(en.days[0].venue.length).toBeGreaterThan(0);
  });

  it("applique confirmed=false par défaut et conserve une adresse renseignée", () => {
    const custom = rawYaml
      .replace("confirmed: false", "confirmed: true")
      .replace('address: ""', 'address: "Bonapriso, Rue des Palmiers"');
    const fr = localizeWeddingConfig(parseWeddingYaml(custom), "fr");
    expect(fr.days[0].confirmed).toBe(true);
    expect(fr.days[0].address).toBe("Bonapriso, Rue des Palmiers");
  });

  it("refuse une version différente de 1", () => {
    expect(() => parseWeddingYaml(rawYaml.replace("version: 1", "version: 2"))).toThrow(/version/);
  });

  it("refuse des champs vides pour les mariés ou le studio", () => {
    expect(() => parseWeddingYaml(rawYaml.replace("first: Peter", 'first: ""'))).toThrow(/couple\.first/);
    expect(() => parseWeddingYaml(rawYaml.replace("name: Lonside Studio", 'name: ""'))).toThrow(/studio\.name/);
    expect(() => parseWeddingYaml(rawYaml.replace("venue: Douala", 'venue: ""'))).toThrow(/venue/);
  });

  it("refuse une URL de studio invalide ou non http(s)", () => {
    expect(() => parseWeddingYaml(rawYaml.replace("https://www.lonside.com", "ftp://invalid-url"))).toThrow(/https:\/\//);
    expect(() => parseWeddingYaml(rawYaml.replace("https://www.lonside.com", "www.lonside.com"))).toThrow(/URL invalide/);
  });

  it("refuse une date ISO ou une échéance RSVP invalides", () => {
    expect(() =>
      parseWeddingYaml(rawYaml.replace('"2027-04-15T10:00:00+01:00"', '"pas-une-date"')),
    ).toThrow(/ISO invalide/);
    expect(() => parseWeddingYaml(rawYaml.replace('"2027-03-15"', '"15/03/2027"'))).toThrow(/AAAA-MM-JJ/);
  });

  it("refuse un chemin média ou image qui ne commence pas par /", () => {
    expect(() =>
      parseWeddingYaml(rawYaml.replace("/media/save-the-date.mp4", "media/save-the-date.mp4")),
    ).toThrow(/relatif/);
    expect(() =>
      parseWeddingYaml(rawYaml.replace("/media/cards/traditions.jpg", "https://example.com/a.jpg")),
    ).toThrow(/relatif/);
  });

  it("refuse un nombre de journées différent de 3 ou des id/code dupliqués", () => {
    expect(() => parseWeddingYaml(rawYaml.replace("id: 3", "id: 1"))).toThrow(/unique/);
    expect(() => parseWeddingYaml(rawYaml.replace("code: mairie", "code: dot"))).toThrow(/unique/);
    expect(() => parseWeddingYaml(rawYaml.replace("code: dot", "code: brunch"))).toThrow(/code/);
    const onlyTwoDays = rawYaml.slice(0, rawYaml.indexOf("  - id: 3"));
    expect(() => parseWeddingYaml(onlyTwoDays)).toThrow(/3 journées/);
  });
});
