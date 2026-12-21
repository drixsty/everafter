import { describe, expect, it } from "vitest";
import { canAccess } from "./access-policy";

describe("access-policy", () => {
  it("autorise l'admin sur admin et scan", () => {
    expect(canAccess("admin", "admin")).toBe(true);
    expect(canAccess("admin", "scan")).toBe(true);
  });

  it("limite le rôle security au scan", () => {
    expect(canAccess("security", "scan")).toBe(true);
    expect(canAccess("security", "admin")).toBe(false);
  });

  it("refuse tout accès sans rôle", () => {
    expect(canAccess(null, "admin")).toBe(false);
    expect(canAccess(null, "scan")).toBe(false);
  });
});
