import { describe, expect, it } from "vitest";
import { defaultPath, nextScene, roles } from "./roles";
import { morphName, sceneKeys, scenes } from "./scenes";
import { elapsed, formatTimecode } from "./timecode";

describe("parcours", () => {
  it("chaque profil passe par toutes les scènes, une seule fois", () => {
    roles.forEach((role) => expect([...role.path].sort()).toEqual([...sceneKeys].sort()));
    expect([...defaultPath].sort()).toEqual([...sceneKeys].sort());
  });

  it("chaque carte d'accueil mène à une scène différente (morph unique)", () => {
    const firsts = roles.map((role) => role.path[0]);
    expect(new Set(firsts).size).toBe(roles.length);
    expect(new Set(scenes.map((scene) => morphName(scene.key))).size).toBe(scenes.length);
  });

  it("propose la scène suivante du profil, puis la fin du parcours", () => {
    expect(nextScene("histoire", "story")).toBe("programme");
    expect(nextScene("jeux", "story")).toBeNull();
    expect(nextScene("histoire", null)).toBe("programme");
  });
});

describe("timecode", () => {
  it("formate minutes et secondes", () => {
    expect(formatTimecode(125)).toBe("02:05");
    expect(formatTimecode(-3)).toBe("00:00");
  });

  it("borne la progression", () => {
    expect(elapsed(0.5, 120)).toBe(60);
    expect(elapsed(4, 120)).toBe(120);
  });
});
