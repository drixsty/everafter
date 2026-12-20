import "server-only";
import QRCode from "qrcode";
import type { QrRenderer } from "../ports/qr-renderer";

export const qrcodeRenderer: QrRenderer = {
  toSvg: (content) =>
    QRCode.toString(content, {
      type: "svg",
      errorCorrectionLevel: "M",
      margin: 1,
      color: { dark: "#09090b", light: "#00000000" },
    }),
};
