import { describe, expect, it, vi } from "vitest";
import { cn } from "./cn";
import { fail, ok } from "./result";
import { shuffle } from "./shuffle";
import { isSupabaseConfigured, readSupabaseEnv } from "@/shared/supabase/env";

describe("shared/lib", () => {
  it("Result ok() et fail() produisent les bonnes formes", () => {
    expect(ok(42)).toEqual({ ok: true, value: 42 });
    expect(fail("boom")).toEqual({ ok: false, error: "boom" });
  });

  it("cn() combine proprement les classes conditionnelles", () => {
    expect(cn("a", false && "b", undefined, null, ["c", "d"])).toBe("a c d");
  });

  it("shuffle() est immuable et déterministe avec un générateur injecté", () => {
    const source = [1, 2, 3, 4];
    const result = shuffle(source, () => 0);
    expect(source).toEqual([1, 2, 3, 4]);
    expect(result).toHaveLength(4);
    expect([...result].sort()).toEqual([1, 2, 3, 4]);
    expect(result).not.toEqual(source);
  });

  it("readSupabaseEnv() et isSupabaseConfigured() reflètent les variables d'env", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "");
    expect(readSupabaseEnv()).toBeNull();
    expect(isSupabaseConfigured()).toBe(false);

    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://demo.supabase.co");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "sb_publishable_demo");
    expect(readSupabaseEnv()).toEqual({
      url: "https://demo.supabase.co",
      publishableKey: "sb_publishable_demo",
    });
    expect(isSupabaseConfigured()).toBe(true);
    vi.unstubAllEnvs();
  });
});
