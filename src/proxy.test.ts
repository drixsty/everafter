import { describe, expect, it, vi } from "vitest";
import { NextRequest, NextResponse } from "next/server";

vi.mock("next-intl/middleware", () => ({
  default: () => () => NextResponse.next(),
}));

const mockRefresh = vi.fn();
vi.mock("@/shared/supabase/refresh-session", () => ({
  refreshSupabaseSession: (...args: unknown[]) => mockRefresh(...args),
}));

import { proxy } from "./proxy";

describe("proxy (redirection admin & scan)", () => {
  it("redirige /admin, /en/admin/invitations et /scan vers login si non connecté", async () => {
    mockRefresh.mockImplementation(async (_req, res) => ({ response: res, authenticated: false }));

    const r1 = await proxy(new NextRequest("http://localhost:3000/admin"));
    expect(r1.status).toBe(307);
    expect(r1.headers.get("location")).toBe("http://localhost:3000/admin/login?next=admin");

    const r2 = await proxy(new NextRequest("http://localhost:3000/en/admin/invitations"));
    expect(r2.status).toBe(307);
    expect(r2.headers.get("location")).toBe("http://localhost:3000/en/admin/login?next=admin");

    const r3 = await proxy(new NextRequest("http://localhost:3000/scan"));
    expect(r3.status).toBe(307);
    expect(r3.headers.get("location")).toBe("http://localhost:3000/admin/login?next=scan");
  });

  it("laisse passer /admin/login et les pages publiques sans redirection", async () => {
    mockRefresh.mockImplementation(async (_req, res) => ({ response: res, authenticated: false }));

    expect((await proxy(new NextRequest("http://localhost:3000/admin/login"))).status).toBe(200);
    expect((await proxy(new NextRequest("http://localhost:3000/"))).status).toBe(200);
    expect((await proxy(new NextRequest("http://localhost:3000/programme"))).status).toBe(200);
  });

  it("laisse passer /admin et /scan quand la session est authentifiée", async () => {
    mockRefresh.mockImplementation(async (_req, res) => ({ response: res, authenticated: true }));

    expect((await proxy(new NextRequest("http://localhost:3000/admin"))).status).toBe(200);
    expect((await proxy(new NextRequest("http://localhost:3000/scan"))).status).toBe(200);
  });
});
