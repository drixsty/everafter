import { describe, expect, it } from "vitest";
import { whatsappLink } from "./whatsapp-link";

describe("whatsappLink", () => {
  it("nettoie le numéro et encode le message", () => {
    expect(whatsappLink("+237 6 00-00-00-01", "Bonjour Peter & Cindy")).toBe(
      "https://wa.me/237600000001?text=Bonjour%20Peter%20%26%20Cindy",
    );
  });

  it("supprime le préfixe international 00", () => {
    expect(whatsappLink("0033 6 12 34 56 78", "Test")).toBe("https://wa.me/33612345678?text=Test");
  });
});
