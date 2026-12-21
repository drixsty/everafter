import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("Favicons Everafter", () => {
  it("icon.svg est un SVG valide aux couleurs de la marque", () => {
    const svg = readFileSync("src/app/icon.svg", "utf8");
    expect(svg).toContain("<svg");
    expect(svg).toContain("#0F3D3A");
    expect(svg).toContain("#F3E3CA");
    expect(svg).toContain("#C76D45");
    expect(svg).toContain("</svg>");
  });

  it("favicon.ico est un fichier ICO valide multi-tailles (16, 32, 48)", () => {
    const buf = readFileSync("src/app/favicon.ico");
    expect(buf.readUInt16LE(0)).toBe(0);
    expect(buf.readUInt16LE(2)).toBe(1);
    const count = buf.readUInt16LE(4);
    expect(count).toBe(3);

    const widths = [0, 1, 2].map((i) => buf.readUInt8(6 + i * 16));
    expect(widths).toEqual([16, 32, 48]);
  });

  it("apple-icon.png est un PNG valide (180x180 plein bord)", () => {
    const buf = readFileSync("src/app/apple-icon.png");
    expect(buf.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
    // Largeur et hauteur dans le chunk IHDR (big-endian aux octets 16 et 20)
    expect(buf.readUInt32BE(16)).toBe(180);
    expect(buf.readUInt32BE(20)).toBe(180);
  });
});
