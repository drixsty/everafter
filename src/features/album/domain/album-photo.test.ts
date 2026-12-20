import { describe, expect, it } from "vitest";
import { albumMetaSchema, extensionForMime, MAX_PHOTO_BYTES, validatePhotoFile } from "./album-photo";

describe("album photo validation", () => {
  it("refuse l'absence de fichier ou un fichier vide", () => {
    expect(validatePhotoFile(null)).toBe("required");
    expect(validatePhotoFile({ size: 0, type: "image/jpeg" })).toBe("required");
  });

  it("refuse les formats non autorisés", () => {
    expect(validatePhotoFile({ size: 1024, type: "image/gif" })).toBe("invalidType");
    expect(validatePhotoFile({ size: 1024, type: "application/pdf" })).toBe("invalidType");
  });

  it("refuse les fichiers dépassant 5 Mo", () => {
    expect(validatePhotoFile({ size: MAX_PHOTO_BYTES + 1, type: "image/jpeg" })).toBe("tooLarge");
  });

  it("accepte un JPEG, PNG ou WebP valide", () => {
    expect(validatePhotoFile({ size: 250_000, type: "image/jpeg" })).toBeNull();
    expect(validatePhotoFile({ size: 250_000, type: "image/png" })).toBeNull();
    expect(validatePhotoFile({ size: 250_000, type: "image/webp" })).toBeNull();
    expect(extensionForMime("image/webp")).toBe("webp");
  });

  it("normalise les métadonnées facultatives", () => {
    const parsed = albumMetaSchema.parse({ title: "  Soirée  ", uploadedByName: "", category: "guests" });
    expect(parsed).toEqual({ title: "Soirée", uploadedByName: null, category: "guests" });
  });
});
