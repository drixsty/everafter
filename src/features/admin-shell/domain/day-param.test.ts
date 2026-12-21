import { describe, expect, it } from "vitest";
import { resolveDay } from "./day-param";

describe("resolveDay", () => {
  it("retourne le jour demandé", () => {
    expect(resolveDay("1").code).toBe("dot");
    expect(resolveDay(["2", "3"]).code).toBe("mairie");
  });

  it("retombe sur le dernier jour (plan de table) si absent ou invalide", () => {
    expect(resolveDay(undefined).code).toBe("eglise-soiree");
    expect(resolveDay("99").code).toBe("eglise-soiree");
  });
});
