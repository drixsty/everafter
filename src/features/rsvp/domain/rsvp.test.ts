import { describe, expect, it } from "vitest";
import { parseGameAnswers } from "@/features/games/domain/game-answers";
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

  it("valide les réponses aux jeux jointes et ignore un JSON invalide", () => {
    const answers = parseGameAnswers(
      JSON.stringify({
        quiz: { score: 6, total: 8 },
        whoIsWho: { firstMove: "first", cooksBest: "both" },
      }),
    );
    expect(answers).toEqual({
      quiz: { score: 6, total: 8 },
      whoIsWho: { firstMove: "first", cooksBest: "both" },
    });

    const parsed = rsvpSchema.parse({ ...valid, gameAnswers: answers });
    expect(parsed.gameAnswers).toEqual(answers);

    expect(parseGameAnswers("{cassé")).toBeNull();
    expect(parseGameAnswers({ quiz: { score: 9, total: 5 } })).toBeNull();
    expect(parseGameAnswers({ whoIsWho: { unknownKey: "first" } })).toBeNull();
  });
});
