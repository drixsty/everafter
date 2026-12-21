import { describe, expect, it, vi } from "vitest";
import { submitRsvp } from "./submit-rsvp";

const validPayload = {
  firstName: "Peter",
  lastName: "Demo",
  phone: "+237 6 99 00 00 01",
  email: "peter@example.com",
  partySize: "2",
  days: ["1", "3"],
  needsVisaLetter: true,
  dietary: "Aucun",
  message: "Hâte !",
  locale: "fr",
  gameAnswers: { quiz: { score: 6, total: 7 }, whoIsWho: { firstMove: "first" } },
};

describe("submitRsvp", () => {
  it("valide puis transmet les données nettoyées au writer", async () => {
    const submit = vi.fn().mockResolvedValue(undefined);
    const result = await submitRsvp({ submit })(validPayload);

    expect(result).toEqual({ ok: true, value: null });
    expect(submit).toHaveBeenCalledOnce();
    expect(submit).toHaveBeenCalledWith(
      expect.objectContaining({
        firstName: "Peter",
        partySize: 2,
        days: [1, 3],
        gameAnswers: validPayload.gameAnswers,
      }),
    );
  });

  it("retourne les erreurs de champ sans appeler le writer", async () => {
    const submit = vi.fn();
    const result = await submitRsvp({ submit })({ ...validPayload, firstName: "", days: [] });

    expect(submit).not.toHaveBeenCalled();
    expect(result).toMatchObject({
      status: "invalid",
      fieldErrors: { firstName: "required", days: "days" },
    });
  });

  it("renvoie une erreur serveur si le writer échoue", async () => {
    const submit = vi.fn().mockRejectedValue(new Error("db down"));
    const result = await submitRsvp({ submit })(validPayload);
    expect(result).toEqual({ ok: false, error: "server" });
  });
});
