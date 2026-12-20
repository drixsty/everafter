export interface QrRenderer {
  /** Rend un QR code en SVG (chaîne), prêt à être injecté. */
  toSvg(content: string): Promise<string>;
}
