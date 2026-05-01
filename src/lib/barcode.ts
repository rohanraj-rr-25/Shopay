/**
 * barcode.ts
 * Utilities for generating EAN-13 barcodes.
 *
 * EAN-13 structure:
 *   - 3-digit GS1 company prefix  (we use "200" — reserved for internal/store use)
 *   - 9 digits of item reference  (random)
 *   - 1 check digit               (computed)
 *
 * The "2xx" prefix range (200-299) is officially reserved for in-store use,
 * so these barcodes will never collide with real retail EAN-13s.
 */

/**
 * Compute the EAN-13 check digit from the first 12 digits.
 * Standard algorithm: alternating weights of 1 and 3.
 */
function computeEan13CheckDigit(digits12: string): number {
  let sum = 0;
  for (let i = 0; i < 12; i++) {
    const d = parseInt(digits12[i], 10);
    sum += i % 2 === 0 ? d : d * 3;
  }
  return (10 - (sum % 10)) % 10;
}

/**
 * Generate a random valid EAN-13 barcode number (string, 13 digits).
 * Uses the "2xx" in-store prefix range.
 */
export function generateEan13(): string {
  // Prefix: 200-299 (in-store use range)
  const prefix = "200";
  // 9 random digits for item reference
  const randomPart = Array.from({ length: 9 }, () => Math.floor(Math.random() * 10)).join("");
  const digits12 = prefix + randomPart;
  const check = computeEan13CheckDigit(digits12);
  return digits12 + String(check);
}

/**
 * Validate that a string is a well-formed EAN-13 (13 digits, correct check digit).
 */
export function isValidEan13(barcode: string): boolean {
  if (!/^\d{13}$/.test(barcode)) return false;
  const expected = computeEan13CheckDigit(barcode.slice(0, 12));
  return parseInt(barcode[12], 10) === expected;
}

/**
 * Render an EAN-13 barcode as a PNG Buffer using bwip-js (server-side only).
 * @param barcode  - 13-digit EAN-13 string
 * @param options  - optional overrides for bwip-js rendering
 */
export async function renderEan13Png(
  barcode: string,
  options?: { scale?: number; height?: number; includetext?: boolean }
): Promise<Buffer> {
  // Dynamic import keeps bwip-js out of the client bundle
  const bwipjs = await import("bwip-js");

  const png = await bwipjs.toBuffer({
    bcid: "ean13",
    text: barcode,
    scale: options?.scale ?? 3,
    height: options?.height ?? 12,     // mm
    includetext: options?.includetext ?? true,
    textxalign: "center",
    backgroundcolor: "FFFFFF",
    paddingwidth: 4,
    paddingheight: 2,
  });

  return Buffer.from(png);
}
