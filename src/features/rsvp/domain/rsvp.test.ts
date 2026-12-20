import { describe, expect, it } from "vitest";
import { rsvpSchema, toFieldErrors } from "./rsvp";

const valid = {
  firstName: "Awa",
  lastName: "Démo",
  phone: "+237 6 00 00 00 01",
  email: "",
  partySize: "2",
  days: ["1", "3"],
  needsVisaLetter: true,
  locale: "fr",
};

describe("RSVP", () => {
  it("accepte une réponse complète et convertit les nombres", () => {
    const parsed = rsvpSchema.parse(valid);
    expect(parsed.partySize).toBe(2);
    expect(parsed.days).toEqual([1, 3]);
  });

  it("renvoie un code d'erreur par champ", () => {
    const result = rsvpSchema.safeParse({ ...valid, firstName: " ", phone: "abc", days: [], partySize: "40" });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(toFieldErrors(result.error)).toMatchObject({
        firstName: "required",
        phone: "phone",
        days: "days",
        partySize: "partySize",
      });
    }
  });

  it("refuse un e-mail invalide", () => {
    const result = rsvpSchema.safeParse({ ...valid, email: "pas-un-mail" });
    expect(result.success).toBe(false);
    if (!result.success) expect(toFieldErrors(result.error).email).toBe("email");
  });
});
