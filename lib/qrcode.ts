import "server-only";
import QRCode from "qrcode";

/**
 * Génère un QR Code en data URI PNG, entièrement en local (aucun appel
 * réseau, aucune API tierce) — encodage déterministe d'une URL de
 * vérification (certificat ou badge).
 */
export async function generateQrCodeDataUrl(text: string): Promise<string> {
  return QRCode.toDataURL(text, {
    errorCorrectionLevel: "M",
    margin: 2,
    width: 320,
  });
}
